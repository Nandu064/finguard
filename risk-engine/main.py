import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.router import router as v1_router
from app.config import settings


def _parse_origins(raw: str) -> list[str]:
    """Accept comma-separated or JSON-array ALLOWED_ORIGINS env var."""
    raw = raw.strip()
    if raw.startswith("["):
        origins = json.loads(raw)
    else:
        origins = [o.strip() for o in raw.split(",") if o.strip()]
    return [o.rstrip("/") for o in origins]


app = FastAPI(
    title="FinGuard Risk Engine",
    version="1.0.0",
    description="Portfolio risk analytics API — Sharpe ratio, Monte Carlo simulation, benchmark comparison",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_parse_origins(settings.ALLOWED_ORIGINS),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(v1_router, prefix="/api/v1")


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "finguard-risk-engine"}
