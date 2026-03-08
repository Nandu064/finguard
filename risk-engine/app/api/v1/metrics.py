import logging
from fastapi import APIRouter, HTTPException
from app.schemas.requests import MetricsRequest
from app.schemas.responses import MetricsResponse, CorrelationMatrix
from app.services.risk_calculator import (
    build_portfolio_returns,
    annualized_return,
    annualized_volatility,
    max_drawdown,
    sharpe_ratio,
    sortino_ratio,
    calmar_ratio,
    value_at_risk,
    conditional_var,
    compute_risk_score,
    compute_sector_allocation,
    compute_correlation_matrix,
    build_portfolio_value_series,
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("", response_model=MetricsResponse)
async def compute_metrics(req: MetricsRequest):
    tickers = [h.ticker for h in req.holdings]
    logger.info("compute_metrics: tickers=%s period=%s", tickers, req.period)
    try:
        portfolio_returns, prices_df, weights = build_portfolio_returns(
            req.holdings, req.period
        )
    except ValueError as e:
        logger.warning("compute_metrics validation error for %s: %s", tickers, e)
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.exception("compute_metrics unexpected error for %s: %s", tickers, e)
        raise HTTPException(status_code=500, detail="Failed to fetch market data")

    try:
        # Reconstruct portfolio price series from weighted returns
        portfolio_prices = (1 + portfolio_returns).cumprod()

        ann_ret = annualized_return(portfolio_returns)
        ann_vol = annualized_volatility(portfolio_returns)
        mdd = max_drawdown(portfolio_prices)
        sharpe = sharpe_ratio(portfolio_returns, req.risk_free_rate)
        sortino = sortino_ratio(portfolio_returns, req.risk_free_rate)
        calmar = calmar_ratio(portfolio_returns, portfolio_prices)
        var_95 = value_at_risk(portfolio_returns)
        cvar_95 = conditional_var(portfolio_returns)

        total_ret = float((portfolio_prices.iloc[-1] / portfolio_prices.iloc[0] - 1) * 100)
        risk_score = compute_risk_score(ann_vol * 100, mdd, sharpe)

        sector_allocation = compute_sector_allocation(req.holdings, weights)
        corr_tickers, corr_matrix = compute_correlation_matrix(prices_df)
        portfolio_values = build_portfolio_value_series(prices_df, weights, req.holdings)
    except Exception as e:
        logger.exception("compute_metrics calculation error for %s: %s", tickers, e)
        raise HTTPException(status_code=500, detail="Failed to compute risk metrics")

    return MetricsResponse(
        total_return_pct=round(total_ret, 4),
        annualized_return_pct=round(ann_ret * 100, 4),
        annualized_volatility_pct=round(ann_vol * 100, 4),
        max_drawdown_pct=round(mdd, 4),
        sharpe_ratio=round(sharpe, 4),
        sortino_ratio=round(sortino, 4),
        calmar_ratio=round(calmar, 4),
        var_95_pct=round(var_95, 4),
        cvar_95_pct=round(cvar_95, 4),
        sector_allocation=sector_allocation,
        correlation_matrix=CorrelationMatrix(tickers=corr_tickers, matrix=corr_matrix),
        risk_score=risk_score,
        portfolio_values=portfolio_values,
    )
