import logging
import time
import yfinance as yf
import pandas as pd
from app.config import settings

logger = logging.getLogger(__name__)

# Module-level TTL cache: (tickers_key, period) -> (timestamp, dict[str, pd.Series])
_price_cache: dict[tuple, tuple[float, dict]] = {}

# Static sector fallback for top 50 common tickers
SECTOR_FALLBACK: dict[str, str] = {
    "AAPL": "Technology", "MSFT": "Technology", "GOOGL": "Technology",
    "GOOG": "Technology", "AMZN": "Consumer Cyclical", "NVDA": "Technology",
    "META": "Technology", "TSLA": "Consumer Cyclical", "BRK-B": "Financials",
    "UNH": "Healthcare", "JNJ": "Healthcare", "V": "Financials",
    "MA": "Financials", "JPM": "Financials", "WMT": "Consumer Defensive",
    "PG": "Consumer Defensive", "HD": "Consumer Cyclical", "CVX": "Energy",
    "LLY": "Healthcare", "ABBV": "Healthcare", "MRK": "Healthcare",
    "PEP": "Consumer Defensive", "KO": "Consumer Defensive", "AVGO": "Technology",
    "COST": "Consumer Defensive", "ADBE": "Technology", "CRM": "Technology",
    "NFLX": "Communication Services", "AMD": "Technology", "INTC": "Technology",
    "CSCO": "Technology", "VZ": "Communication Services", "T": "Communication Services",
    "MCD": "Consumer Cyclical", "DIS": "Communication Services", "BA": "Industrials",
    "GE": "Industrials", "CAT": "Industrials", "XOM": "Energy",
    "BAC": "Financials", "WFC": "Financials", "GS": "Financials",
    "MS": "Financials", "SPY": "ETF", "QQQ": "ETF", "IWM": "ETF",
    "VOO": "ETF", "VTI": "ETF", "GLD": "Commodities", "SLV": "Commodities",
}

_sector_cache: dict[str, str] = {}


def get_prices(tickers: list[str], period: str) -> dict[str, pd.Series]:
    """Fetch adjusted close prices with TTL cache."""
    cache_key = (tuple(sorted(tickers)), period)
    now = time.time()

    if cache_key in _price_cache:
        cached_at, data = _price_cache[cache_key]
        if now - cached_at < settings.PRICE_CACHE_TTL_SECONDS:
            return data

    try:
        raw = yf.download(
            tickers=tickers if len(tickers) > 1 else tickers[0],
            period=period,
            auto_adjust=True,
            progress=False,
            threads=True,
        )
    except Exception as e:
        logger.warning("yfinance download failed for %s: %s", tickers, e)
        return {}

    result: dict[str, pd.Series] = {}

    if raw.empty:
        logger.warning("yfinance returned empty DataFrame for %s period=%s", tickers, period)
        _price_cache[cache_key] = (now, result)
        return result

    logger.debug("yfinance columns type=%s cols=%s", type(raw.columns).__name__, list(raw.columns)[:4])

    if isinstance(raw.columns, pd.MultiIndex):
        # Newer yfinance (>=0.2.38): columns are MultiIndex (Price, Ticker) for ALL downloads
        for ticker in tickers:
            try:
                series = raw["Close"][ticker].dropna()
                if isinstance(series, pd.Series) and not series.empty:
                    result[ticker] = series
                else:
                    logger.warning("No Close data for %s", ticker)
            except (KeyError, TypeError) as e:
                logger.warning("Could not extract Close for %s: %s", ticker, e)
    else:
        # Older yfinance: simple string columns
        if len(tickers) == 1:
            ticker = tickers[0]
            if "Close" in raw.columns:
                close = raw["Close"]
                # Guard: must be a Series (could be DataFrame in edge cases)
                if isinstance(close, pd.DataFrame):
                    close = close.iloc[:, 0]
                series = close.dropna()
                if not series.empty:
                    result[ticker] = series
        else:
            close = raw.get("Close")
            if close is not None:
                if isinstance(close, pd.DataFrame):
                    for ticker in tickers:
                        try:
                            series = close[ticker].dropna()
                            if not series.empty:
                                result[ticker] = series
                        except (KeyError, TypeError):
                            pass
                elif isinstance(close, pd.Series):
                    # yfinance collapsed to single series
                    result[tickers[0]] = close.dropna()

    logger.info("get_prices result: %s tickers fetched out of %s", len(result), len(tickers))
    _price_cache[cache_key] = (now, result)
    return result


def get_sector(ticker: str) -> str:
    """Get GICS sector with fallback."""
    if ticker in _sector_cache:
        return _sector_cache[ticker]

    # Try static fallback first (fast)
    if ticker in SECTOR_FALLBACK:
        _sector_cache[ticker] = SECTOR_FALLBACK[ticker]
        return SECTOR_FALLBACK[ticker]

    # Try yfinance
    try:
        info = yf.Ticker(ticker).info
        sector = info.get("sector") or "Unknown"
        _sector_cache[ticker] = sector
        return sector
    except Exception:
        _sector_cache[ticker] = "Unknown"
        return "Unknown"
