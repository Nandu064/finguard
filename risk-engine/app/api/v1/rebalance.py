import logging
from fastapi import APIRouter, HTTPException
from app.schemas.requests import RebalanceRequest
from app.schemas.responses import RebalanceResponse, RebalanceSuggestion
from app.services.price_fetcher import get_prices

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("", response_model=RebalanceResponse)
async def rebalance(req: RebalanceRequest):
    tickers = [h.ticker for h in req.holdings]
    logger.info("rebalance: tickers=%s portfolio_value=%.2f", tickers, req.portfolio_value)

    total_target = sum(req.target_weights.values())
    if abs(total_target - 100) > 0.5:
        raise HTTPException(
            status_code=422,
            detail=f"Target weights must sum to 100% (got {total_target:.1f}%)",
        )

    try:
        prices = get_prices(tickers, "1mo")
    except Exception as e:
        logger.exception("rebalance price fetch error: %s", e)
        raise HTTPException(status_code=500, detail="Failed to fetch current prices")

    if not prices:
        raise HTTPException(status_code=422, detail="Could not fetch price data for holdings")

    shares_map = {h.ticker: h.shares for h in req.holdings}
    suggestions = []

    for ticker in tickers:
        if ticker not in prices:
            continue
        current_price = float(prices[ticker].iloc[-1])
        current_shares = shares_map.get(ticker, 0)
        current_value = current_shares * current_price
        current_weight = (current_value / req.portfolio_value) * 100

        target_weight = req.target_weights.get(ticker, 0.0)
        target_value = (target_weight / 100) * req.portfolio_value
        target_shares = target_value / current_price if current_price > 0 else 0
        shares_delta = target_shares - current_shares
        trade_value = abs(shares_delta) * current_price

        suggestions.append(RebalanceSuggestion(
            ticker=ticker,
            current_price=round(current_price, 4),
            current_shares=round(current_shares, 4),
            current_value=round(current_value, 2),
            current_weight_pct=round(current_weight, 2),
            target_weight_pct=round(target_weight, 2),
            target_value=round(target_value, 2),
            target_shares=round(target_shares, 4),
            shares_delta=round(shares_delta, 4),
            trade_value=round(trade_value, 2),
        ))

    return RebalanceResponse(
        total_value=round(req.portfolio_value, 2),
        suggestions=sorted(suggestions, key=lambda s: s.ticker),
    )
