from pydantic import BaseModel
from typing import Optional


class PricePoint(BaseModel):
    date: str
    value: float


class CorrelationMatrix(BaseModel):
    tickers: list[str]
    matrix: list[list[float]]


class MetricsResponse(BaseModel):
    total_return_pct: float
    annualized_return_pct: float
    annualized_volatility_pct: float
    max_drawdown_pct: float
    sharpe_ratio: float
    sortino_ratio: float
    calmar_ratio: float
    var_95_pct: float
    cvar_95_pct: float
    sector_allocation: dict[str, float]
    correlation_matrix: CorrelationMatrix
    risk_score: int
    portfolio_values: list[PricePoint]


class SimulationPath(BaseModel):
    day: int
    p5: float
    p25: float
    p50: float
    p75: float
    p95: float


class FinalValueStats(BaseModel):
    p5: float
    p25: float
    p50: float
    p75: float
    p95: float
    mean: float
    std: float


class SimulationResponse(BaseModel):
    initial_value: float
    simulation_paths: list[SimulationPath]
    final_value_stats: FinalValueStats
    probability_of_loss: float
    expected_annual_return: float


class BenchmarkResponse(BaseModel):
    portfolio_series: list[PricePoint]
    benchmark_series: list[PricePoint]
    portfolio_total_return_pct: float
    benchmark_total_return_pct: float
    alpha: float
    beta: float
    tracking_error: float
    information_ratio: float


# ── Efficient Frontier ──────────────────────────────────────────────────────

class FrontierPoint(BaseModel):
    volatility: float
    expected_return: float
    sharpe: float
    weights: dict[str, float]


class FrontierResponse(BaseModel):
    points: list[FrontierPoint]
    min_variance_idx: int
    max_sharpe_idx: int
    current_point: FrontierPoint


# ── Rebalancing ─────────────────────────────────────────────────────────────

class RebalanceSuggestion(BaseModel):
    ticker: str
    current_price: float
    current_shares: float
    current_value: float
    current_weight_pct: float
    target_weight_pct: float
    target_value: float
    target_shares: float
    shares_delta: float    # positive = buy, negative = sell
    trade_value: float


class RebalanceResponse(BaseModel):
    total_value: float
    suggestions: list[RebalanceSuggestion]


# ── Current Prices ───────────────────────────────────────────────────────────

class CurrentPrice(BaseModel):
    ticker: str
    price: Optional[float] = None
    change_pct: Optional[float] = None
    high_52w: Optional[float] = None
    low_52w: Optional[float] = None


# ── Ticker Detail ─────────────────────────────────────────────────────────────

class TickerDetailResponse(BaseModel):
    ticker: str
    dates: list[str]
    closes: list[float]
    opens: list[float]
    highs: list[float]
    lows: list[float]
    volumes: list[int]
    last_price: Optional[float] = None
    change_pct: Optional[float] = None
    day_high: Optional[float] = None
    day_low: Optional[float] = None
    year_high: Optional[float] = None
    year_low: Optional[float] = None
    year_change_pct: Optional[float] = None
    market_cap: Optional[float] = None
    avg_volume_3m: Optional[float] = None
    ma_50: Optional[float] = None
    ma_200: Optional[float] = None
