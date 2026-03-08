import numpy as np
import pandas as pd
from app.services.price_fetcher import get_prices, get_sector
from app.schemas.requests import HoldingInput


def build_portfolio_returns(
    holdings: list[HoldingInput],
    period: str,
) -> tuple[pd.Series, pd.DataFrame, dict[str, float]]:
    """
    Returns:
        portfolio_returns: weighted daily return series
        prices_df: DataFrame of adjusted close prices (date x ticker)
        weights: dict of ticker -> weight by current market value
    """
    tickers = [h.ticker for h in holdings]
    prices = get_prices(tickers, period)

    if not prices:
        raise ValueError("Could not fetch price data for any ticker")

    # Align on common dates
    prices_df = pd.DataFrame(prices).dropna()
    if prices_df.empty:
        raise ValueError("No overlapping price data found")

    # Compute market value weights based on LATEST prices
    latest = prices_df.iloc[-1]
    shares_map = {h.ticker: h.shares for h in holdings}

    market_values = {
        ticker: latest[ticker] * shares_map[ticker]
        for ticker in prices_df.columns
        if ticker in shares_map
    }
    total_value = sum(market_values.values())
    weights = {t: v / total_value for t, v in market_values.items()}

    # Daily returns
    returns_df = prices_df.pct_change().dropna()

    # Weighted portfolio returns
    weight_series = pd.Series(weights)
    common = returns_df.columns.intersection(weight_series.index)
    portfolio_returns = (returns_df[common] * weight_series[common]).sum(axis=1)

    return portfolio_returns, prices_df, weights


def annualized_return(returns: pd.Series) -> float:
    return float(returns.mean() * 252)


def annualized_volatility(returns: pd.Series) -> float:
    return float(returns.std() * np.sqrt(252))


def max_drawdown(prices: pd.Series) -> float:
    """Returns max drawdown as a negative percentage."""
    cummax = prices.cummax()
    dd = (prices - cummax) / cummax
    return float(dd.min() * 100)


def sharpe_ratio(returns: pd.Series, risk_free: float = 0.04) -> float:
    ann_ret = annualized_return(returns)
    ann_vol = annualized_volatility(returns)
    if ann_vol == 0:
        return 0.0
    return float((ann_ret - risk_free) / ann_vol)


def sortino_ratio(returns: pd.Series, risk_free: float = 0.04) -> float:
    ann_ret = annualized_return(returns)
    downside = returns[returns < 0].std() * np.sqrt(252)
    if downside == 0:
        return 0.0
    return float((ann_ret - risk_free) / downside)


def calmar_ratio(returns: pd.Series, prices: pd.Series) -> float:
    ann_ret = annualized_return(returns)
    mdd = abs(max_drawdown(prices) / 100)
    if mdd == 0:
        return 0.0
    return float(ann_ret / mdd)


def value_at_risk(returns: pd.Series, confidence: float = 0.95) -> float:
    """Returns VaR as a negative percentage (daily)."""
    return float(np.percentile(returns, (1 - confidence) * 100) * 100)


def conditional_var(returns: pd.Series, confidence: float = 0.95) -> float:
    """CVaR / Expected Shortfall as a negative percentage (daily)."""
    var = np.percentile(returns, (1 - confidence) * 100)
    cvar = returns[returns <= var].mean()
    return float(cvar * 100)


def compute_risk_score(
    vol_pct: float,
    drawdown_pct: float,
    sharpe: float,
) -> int:
    """
    Composite risk score 0-100 (higher = riskier).
    Weights: volatility 40%, max drawdown 35%, Sharpe inverse 25%.
    """
    vol_score = min(vol_pct / 40.0, 1.0) * 100         # 40% vol = max
    dd_score = min(abs(drawdown_pct) / 50.0, 1.0) * 100  # 50% dd = max
    sharpe_score = max(0.0, (2.0 - sharpe) / 2.0) * 100  # Sharpe >= 2 = min risk

    composite = 0.40 * vol_score + 0.35 * dd_score + 0.25 * sharpe_score
    return int(min(max(composite, 0), 100))


def compute_sector_allocation(
    holdings: list[HoldingInput],
    weights: dict[str, float],
) -> dict[str, float]:
    sector_weights: dict[str, float] = {}
    for h in holdings:
        if h.ticker not in weights:
            continue
        sector = get_sector(h.ticker)
        sector_weights[sector] = sector_weights.get(sector, 0) + weights[h.ticker] * 100
    return {k: round(v, 2) for k, v in sorted(sector_weights.items(), key=lambda x: -x[1])}


def compute_correlation_matrix(
    prices_df: pd.DataFrame,
) -> tuple[list[str], list[list[float]]]:
    if prices_df.shape[1] < 2:
        ticker = prices_df.columns[0]
        return [ticker], [[1.0]]
    corr = prices_df.pct_change().dropna().corr()
    tickers = list(corr.columns)
    matrix = [[round(corr.loc[t1, t2], 4) for t2 in tickers] for t1 in tickers]
    return tickers, matrix


def build_portfolio_value_series(
    prices_df: pd.DataFrame,
    weights: dict[str, float],
    holdings: list[HoldingInput],
) -> list[dict]:
    """Compute portfolio value series based on actual share counts."""
    shares_map = {h.ticker: h.shares for h in holdings}
    # Start from initial investment (value at first date)
    value_series = pd.Series(0.0, index=prices_df.index)
    for ticker in prices_df.columns:
        if ticker in shares_map:
            value_series += prices_df[ticker] * shares_map[ticker]

    return [
        {"date": str(idx.date()), "value": round(float(val), 2)}
        for idx, val in value_series.items()
    ]
