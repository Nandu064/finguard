from fastapi import APIRouter, Query
from app.services.price_fetcher import get_prices
from typing import Literal

router = APIRouter()


@router.get("")
async def fetch_prices(
    tickers: str = Query(..., description="Comma-separated tickers, e.g. AAPL,MSFT"),
    period: Literal["1mo", "3mo", "6mo", "1y", "2y", "5y"] = "1y",
):
    ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
    prices = get_prices(ticker_list, period)

    result = {}
    for ticker, series in prices.items():
        result[ticker] = [
            {"date": str(idx.date()), "close": round(float(val), 4)}
            for idx, val in series.items()
        ]

    return {
        "data": result,
        "meta": {
            "tickers": ticker_list,
            "period": period,
            "returned": list(result.keys()),
        },
    }
