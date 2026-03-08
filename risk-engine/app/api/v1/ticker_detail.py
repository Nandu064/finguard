import logging
from typing import Literal
import yfinance as yf
from fastapi import APIRouter, HTTPException
from app.schemas.responses import TickerDetailResponse

logger = logging.getLogger(__name__)
router = APIRouter()

VALID_PERIODS = {"1wk", "1mo", "3mo", "6mo", "1y", "2y", "5y"}


@router.get("/{ticker}", response_model=TickerDetailResponse)
async def get_ticker_detail(ticker: str, period: str = "6mo"):
    ticker = ticker.strip().upper()
    if period not in VALID_PERIODS:
        period = "6mo"

    try:
        t = yf.Ticker(ticker)

        # Historical OHLCV
        hist = t.history(period=period, auto_adjust=True)
        if hist.empty:
            raise HTTPException(status_code=404, detail=f"No data found for {ticker}")

        dates = hist.index.strftime("%Y-%m-%d").tolist()
        closes = [round(float(v), 4) for v in hist["Close"]]
        opens  = [round(float(v), 4) for v in hist["Open"]]
        highs  = [round(float(v), 4) for v in hist["High"]]
        lows   = [round(float(v), 4) for v in hist["Low"]]
        volumes = [int(v) for v in hist["Volume"]]

        # Fast stats (no t.info to avoid rate limiting)
        fi = t.fast_info
        market_cap  = getattr(fi, "market_cap", None)
        avg_volume  = getattr(fi, "three_month_average_volume", None)
        year_high   = getattr(fi, "year_high", None)
        year_low    = getattr(fi, "year_low", None)
        year_change = getattr(fi, "year_change", None)
        ma_50       = getattr(fi, "fifty_day_average", None)
        ma_200      = getattr(fi, "two_hundred_day_average", None)
        last_price  = getattr(fi, "last_price", None)
        prev_close  = getattr(fi, "previous_close", None)
        day_high    = getattr(fi, "day_high", None)
        day_low     = getattr(fi, "day_low", None)

        change_pct = None
        if last_price and prev_close:
            change_pct = round((float(last_price) - float(prev_close)) / float(prev_close) * 100, 4)

        return TickerDetailResponse(
            ticker=ticker,
            dates=dates,
            closes=closes,
            opens=opens,
            highs=highs,
            lows=lows,
            volumes=volumes,
            last_price=round(float(last_price), 4) if last_price else None,
            change_pct=change_pct,
            day_high=round(float(day_high), 4) if day_high else None,
            day_low=round(float(day_low), 4) if day_low else None,
            year_high=round(float(year_high), 4) if year_high else None,
            year_low=round(float(year_low), 4) if year_low else None,
            year_change_pct=round(float(year_change) * 100, 4) if year_change else None,
            market_cap=float(market_cap) if market_cap else None,
            avg_volume_3m=float(avg_volume) if avg_volume else None,
            ma_50=round(float(ma_50), 4) if ma_50 else None,
            ma_200=round(float(ma_200), 4) if ma_200 else None,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("ticker_detail failed for %s: %s", ticker, e)
        raise HTTPException(status_code=500, detail=f"Failed to load data for {ticker}")
