from pydantic import BaseModel, Field, field_validator
from typing import Literal


class HoldingInput(BaseModel):
    ticker: str = Field(..., min_length=1, max_length=10)
    shares: float = Field(..., gt=0)

    @field_validator("ticker")
    @classmethod
    def uppercase_ticker(cls, v: str) -> str:
        return v.strip().upper()


class MetricsRequest(BaseModel):
    holdings: list[HoldingInput] = Field(..., min_length=1, max_length=50)
    period: Literal["1mo", "3mo", "6mo", "1y", "2y", "5y"] = "1y"
    risk_free_rate: float = Field(default=0.04, ge=0, le=0.20)


class SimulationRequest(BaseModel):
    holdings: list[HoldingInput] = Field(..., min_length=1, max_length=50)
    period: Literal["1y", "2y", "3y", "5y"] = "2y"
    simulation_days: int = Field(default=252, ge=30, le=1260)
    n_simulations: int = Field(default=1000, ge=100, le=5000)
    confidence_levels: list[float] = Field(default=[0.05, 0.25, 0.50, 0.75, 0.95])


class BenchmarkRequest(BaseModel):
    holdings: list[HoldingInput] = Field(..., min_length=1, max_length=50)
    period: Literal["3mo", "6mo", "1y", "2y", "5y"] = "1y"
    benchmark_ticker: str = Field(default="SPY", max_length=10)


class FrontierRequest(BaseModel):
    holdings: list[HoldingInput] = Field(..., min_length=2, max_length=50)
    period: Literal["1mo", "3mo", "6mo", "1y", "2y", "5y"] = "1y"
    risk_free_rate: float = Field(default=0.04, ge=0, le=0.20)
    n_points: int = Field(default=40, ge=10, le=100)


class RebalanceRequest(BaseModel):
    holdings: list[HoldingInput] = Field(..., min_length=1, max_length=50)
    target_weights: dict[str, float] = Field(..., description="ticker -> target weight in % (0-100)")
    portfolio_value: float = Field(..., gt=0, description="Total portfolio value in USD")


class CurrentPricesRequest(BaseModel):
    tickers: list[str] = Field(..., min_length=1, max_length=50)
