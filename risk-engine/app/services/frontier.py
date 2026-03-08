import logging
import numpy as np
import pandas as pd
from scipy.optimize import minimize
from app.services.price_fetcher import get_prices
from app.schemas.requests import HoldingInput

logger = logging.getLogger(__name__)


def compute_efficient_frontier(
    holdings: list[HoldingInput],
    period: str,
    risk_free_rate: float,
    n_points: int,
):
    tickers = [h.ticker for h in holdings]
    prices = get_prices(tickers, period)

    if not prices or len(prices) < 2:
        raise ValueError("Need at least 2 tickers with price data for efficient frontier")

    prices_df = pd.DataFrame(prices).dropna()
    if prices_df.empty or len(prices_df.columns) < 2:
        raise ValueError("Insufficient overlapping price data for frontier computation")

    tickers = list(prices_df.columns)
    n = len(tickers)
    returns_df = prices_df.pct_change().dropna()

    mu = returns_df.mean().values * 252       # annualised expected returns
    cov = returns_df.cov().values * 252       # annualised covariance matrix

    # Current portfolio weights by market value
    latest = prices_df.iloc[-1]
    shares_map = {h.ticker: h.shares for h in holdings}
    mv = np.array([latest[t] * shares_map.get(t, 0) for t in tickers])
    total = mv.sum()
    cur_w = mv / total if total > 0 else np.ones(n) / n

    bounds = tuple((0.0, 1.0) for _ in range(n))
    eq_sum = {"type": "eq", "fun": lambda w: np.sum(w) - 1}

    def port_vol(w):   return float(np.sqrt(w @ cov @ w))
    def port_ret(w):   return float(w @ mu)
    def neg_sharpe(w):
        v = port_vol(w)
        return -((port_ret(w) - risk_free_rate) / v) if v > 0 else 0

    # Minimum-variance portfolio
    res_mv = minimize(
        port_vol, np.ones(n) / n,
        method="SLSQP", bounds=bounds, constraints=[eq_sum],
        options={"ftol": 1e-9, "maxiter": 500},
    )
    if not res_mv.success:
        raise ValueError("Minimum-variance optimisation failed")

    min_ret = port_ret(res_mv.x)
    max_ret = float(mu.max()) * 0.95
    if max_ret <= min_ret:
        max_ret = min_ret * 1.5

    # Trace the frontier
    target_returns = np.linspace(min_ret, max_ret, n_points)
    points = []
    for target in target_returns:
        cons = [eq_sum, {"type": "eq", "fun": lambda w, t=target: port_ret(w) - t}]
        res = minimize(
            port_vol, np.ones(n) / n,
            method="SLSQP", bounds=bounds, constraints=cons,
            options={"ftol": 1e-9, "maxiter": 500},
        )
        if res.success:
            w = res.x
            v = port_vol(w)
            r = port_ret(w)
            s = (r - risk_free_rate) / v if v > 0 else 0
            points.append({
                "volatility": round(v * 100, 4),
                "expected_return": round(r * 100, 4),
                "sharpe": round(s, 4),
                "weights": {t: round(float(w[i]), 4) for i, t in enumerate(tickers)},
            })

    if not points:
        raise ValueError("Could not compute any efficient frontier points")

    max_sharpe_idx = max(range(len(points)), key=lambda i: points[i]["sharpe"])
    min_var_idx = 0  # first point == minimum variance

    # Current portfolio position on the risk-return space
    cv = port_vol(cur_w)
    cr = port_ret(cur_w)
    cs = (cr - risk_free_rate) / cv if cv > 0 else 0
    current_point = {
        "volatility": round(cv * 100, 4),
        "expected_return": round(cr * 100, 4),
        "sharpe": round(cs, 4),
        "weights": {t: round(float(cur_w[i]), 4) for i, t in enumerate(tickers)},
    }

    return points, min_var_idx, max_sharpe_idx, current_point
