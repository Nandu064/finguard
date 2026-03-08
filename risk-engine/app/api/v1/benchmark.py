import logging
from fastapi import APIRouter, HTTPException
import numpy as np
import pandas as pd
from scipy import stats
from app.schemas.requests import BenchmarkRequest
from app.schemas.responses import BenchmarkResponse, PricePoint
from app.services.price_fetcher import get_prices
from app.services.risk_calculator import build_portfolio_returns

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("", response_model=BenchmarkResponse)
async def benchmark(req: BenchmarkRequest):
    tickers = [h.ticker for h in req.holdings]
    logger.info("benchmark: tickers=%s period=%s vs %s", tickers, req.period, req.benchmark_ticker)
    try:
        portfolio_returns, prices_df, weights = build_portfolio_returns(
            req.holdings, req.period
        )
    except ValueError as e:
        logger.warning("benchmark validation error for %s: %s", tickers, e)
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.exception("benchmark unexpected error for %s: %s", tickers, e)
        raise HTTPException(status_code=500, detail="Failed to fetch market data")

    try:
        bench_prices = get_prices([req.benchmark_ticker], req.period)
    except Exception as e:
        logger.exception("benchmark failed fetching %s: %s", req.benchmark_ticker, e)
        raise HTTPException(status_code=500, detail="Failed to fetch benchmark data")

    if not bench_prices or req.benchmark_ticker not in bench_prices:
        raise HTTPException(status_code=422, detail=f"Could not fetch {req.benchmark_ticker} data")

    bench_series = bench_prices[req.benchmark_ticker]

    # Compute benchmark returns
    bench_returns = bench_series.pct_change().dropna()

    # Align dates
    common_dates = portfolio_returns.index.intersection(bench_returns.index)
    if len(common_dates) < 30:
        raise HTTPException(status_code=422, detail="Insufficient overlapping data")

    port_ret = portfolio_returns.loc[common_dates]
    bench_ret = bench_returns.loc[common_dates]

    # Compute beta and alpha via linear regression
    slope, intercept, r_value, p_value, std_err = stats.linregress(bench_ret.values, port_ret.values)
    beta = float(slope)
    # Jensen's Alpha (annualized)
    alpha = float((intercept * 252))

    # Tracking error (annualized std of excess returns)
    excess_returns = port_ret - bench_ret
    tracking_error = float(excess_returns.std() * np.sqrt(252))

    # Information ratio
    ann_excess = float(excess_returns.mean() * 252)
    information_ratio = ann_excess / tracking_error if tracking_error > 0 else 0.0

    # Normalize both series to 10,000 at start for comparison
    NORM_BASE = 10_000.0

    port_cumret = (1 + port_ret).cumprod() * NORM_BASE
    bench_cumret = (1 + bench_ret).cumprod() * NORM_BASE

    portfolio_total_return = float((port_cumret.iloc[-1] / NORM_BASE - 1) * 100)
    benchmark_total_return = float((bench_cumret.iloc[-1] / NORM_BASE - 1) * 100)

    portfolio_series = [
        PricePoint(date=str(idx.date()), value=round(float(val), 2))
        for idx, val in port_cumret.items()
    ]
    benchmark_series = [
        PricePoint(date=str(idx.date()), value=round(float(val), 2))
        for idx, val in bench_cumret.items()
    ]

    return BenchmarkResponse(
        portfolio_series=portfolio_series,
        benchmark_series=benchmark_series,
        portfolio_total_return_pct=round(portfolio_total_return, 4),
        benchmark_total_return_pct=round(benchmark_total_return, 4),
        alpha=round(alpha, 6),
        beta=round(beta, 4),
        tracking_error=round(tracking_error, 4),
        information_ratio=round(information_ratio, 4),
    )
