import numpy as np
import pandas as pd
from app.schemas.requests import HoldingInput, SimulationRequest
from app.schemas.responses import SimulationPath, FinalValueStats, SimulationResponse
from app.services.price_fetcher import get_prices


def run_simulation(req: SimulationRequest) -> SimulationResponse:
    tickers = [h.ticker for h in req.holdings]
    prices = get_prices(tickers, req.period)

    if not prices:
        raise ValueError("No price data available")

    prices_df = pd.DataFrame(prices).dropna()
    if prices_df.empty or prices_df.shape[0] < 30:
        raise ValueError("Insufficient historical data")

    # Compute returns matrix
    returns_df = prices_df.pct_change().dropna()

    # Current market values and weights
    latest = prices_df.iloc[-1]
    shares_map = {h.ticker: h.shares for h in req.holdings}
    market_values = {t: latest[t] * shares_map[t] for t in prices_df.columns if t in shares_map}
    total_value = sum(market_values.values())
    weights = np.array([market_values.get(t, 0) / total_value for t in prices_df.columns])

    # Parameters for GBM
    mu = returns_df.mean().values          # Daily mean returns
    cov = returns_df.cov().values          # Covariance matrix
    n_assets = len(tickers)
    dt = 1.0 / 252

    # Cholesky decomposition for correlated random draws
    try:
        L = np.linalg.cholesky(cov + np.eye(n_assets) * 1e-8)  # Regularize
    except np.linalg.LinAlgError:
        L = np.diag(np.sqrt(np.diag(cov)))

    n_days = req.simulation_days
    n_sims = req.n_simulations

    # Run simulations
    # Shape: (n_sims, n_days, n_assets)
    portfolio_values = np.zeros((n_sims, n_days))
    sigma = np.sqrt(np.diag(cov))

    for sim in range(n_sims):
        S = np.ones(n_assets)  # Normalized to 1 at start
        for day in range(n_days):
            Z = np.random.standard_normal(n_assets)
            correlated_Z = L @ Z
            drift = (mu - 0.5 * sigma**2) * dt
            diffusion = sigma * np.sqrt(dt) * correlated_Z
            S = S * np.exp(drift + diffusion)
            portfolio_values[sim, day] = np.dot(S, weights)

    # Scale to actual dollar values
    portfolio_values *= total_value

    # Compute percentile bands at each day
    confidence_levels = req.confidence_levels
    percentiles = [p * 100 for p in confidence_levels]
    bands = np.percentile(portfolio_values, percentiles, axis=0)  # (5, n_days)

    simulation_paths = [
        SimulationPath(
            day=day + 1,
            p5=round(float(bands[0, day]), 2),
            p25=round(float(bands[1, day]), 2),
            p50=round(float(bands[2, day]), 2),
            p75=round(float(bands[3, day]), 2),
            p95=round(float(bands[4, day]), 2),
        )
        for day in range(n_days)
    ]

    # Final value stats
    final_vals = portfolio_values[:, -1]
    final_stats = FinalValueStats(
        p5=round(float(np.percentile(final_vals, 5)), 2),
        p25=round(float(np.percentile(final_vals, 25)), 2),
        p50=round(float(np.percentile(final_vals, 50)), 2),
        p75=round(float(np.percentile(final_vals, 75)), 2),
        p95=round(float(np.percentile(final_vals, 95)), 2),
        mean=round(float(np.mean(final_vals)), 2),
        std=round(float(np.std(final_vals)), 2),
    )

    prob_of_loss = float(np.mean(final_vals < total_value))
    expected_annual_return = float(np.dot(mu, weights) * 252)

    return SimulationResponse(
        initial_value=round(total_value, 2),
        simulation_paths=simulation_paths,
        final_value_stats=final_stats,
        probability_of_loss=round(prob_of_loss, 4),
        expected_annual_return=round(expected_annual_return, 4),
    )
