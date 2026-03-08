from fastapi import APIRouter
from app.api.v1.prices import router as prices_router
from app.api.v1.metrics import router as metrics_router
from app.api.v1.monte_carlo import router as mc_router
from app.api.v1.benchmark import router as benchmark_router
from app.api.v1.frontier import router as frontier_router
from app.api.v1.rebalance import router as rebalance_router
from app.api.v1.current_prices import router as current_prices_router
from app.api.v1.ticker_detail import router as ticker_detail_router

router = APIRouter()
router.include_router(prices_router, prefix="/prices", tags=["prices"])
router.include_router(metrics_router, prefix="/metrics", tags=["metrics"])
router.include_router(mc_router, prefix="/simulate", tags=["simulation"])
router.include_router(benchmark_router, prefix="/benchmark", tags=["benchmark"])
router.include_router(frontier_router, prefix="/frontier", tags=["frontier"])
router.include_router(rebalance_router, prefix="/rebalance", tags=["rebalancing"])
router.include_router(current_prices_router, prefix="/current-prices", tags=["prices"])
router.include_router(ticker_detail_router, prefix="/ticker", tags=["ticker"])
