import logging
from fastapi import APIRouter, HTTPException
from app.schemas.requests import FrontierRequest
from app.schemas.responses import FrontierResponse, FrontierPoint
from app.services.frontier import compute_efficient_frontier

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("", response_model=FrontierResponse)
async def efficient_frontier(req: FrontierRequest):
    tickers = [h.ticker for h in req.holdings]
    logger.info("efficient_frontier: tickers=%s period=%s", tickers, req.period)
    try:
        points, min_var_idx, max_sharpe_idx, current_point = compute_efficient_frontier(
            req.holdings, req.period, req.risk_free_rate, req.n_points
        )
    except ValueError as e:
        logger.warning("frontier validation error: %s", e)
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.exception("frontier unexpected error: %s", e)
        raise HTTPException(status_code=500, detail="Frontier computation failed")

    return FrontierResponse(
        points=[FrontierPoint(**p) for p in points],
        min_variance_idx=min_var_idx,
        max_sharpe_idx=max_sharpe_idx,
        current_point=FrontierPoint(**current_point),
    )
