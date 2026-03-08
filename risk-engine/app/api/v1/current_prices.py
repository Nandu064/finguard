import logging
import yfinance as yf
from fastapi import APIRouter
from app.schemas.requests import CurrentPricesRequest
from app.schemas.responses import CurrentPrice

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("", response_model=list[CurrentPrice])
async def get_current_prices(req: CurrentPricesRequest):
    results: list[CurrentPrice] = []
    for raw_ticker in req.tickers:
        ticker = raw_ticker.strip().upper()
        try:
            t = yf.Ticker(ticker)
            fi = t.fast_info
            price = getattr(fi, 'last_price', None)
            price = float(price) if price is not None else None
            prev = getattr(fi, 'previous_close', None) or getattr(fi, 'regular_market_previous_close', None)
            prev = float(prev) if prev is not None else None
            change_pct = round((price - prev) / prev * 100, 4) if price and prev else None
            # yfinance uses year_high / year_low (not fifty_two_week_high)
            high_52w = getattr(fi, 'year_high', None)
            low_52w = getattr(fi, 'year_low', None)
            results.append(CurrentPrice(
                ticker=ticker,
                price=round(price, 4) if price is not None else None,
                change_pct=change_pct,
                high_52w=round(float(high_52w), 4) if high_52w is not None else None,
                low_52w=round(float(low_52w), 4) if low_52w is not None else None,
            ))
        except Exception as e:
            logger.warning("current price fetch failed for %s: %s", ticker, e)
            results.append(CurrentPrice(ticker=ticker, price=None, change_pct=None, high_52w=None, low_52w=None))
    return results
