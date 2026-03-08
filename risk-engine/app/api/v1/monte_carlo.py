from fastapi import APIRouter, HTTPException
from app.schemas.requests import SimulationRequest
from app.schemas.responses import SimulationResponse
from app.services.monte_carlo import run_simulation

router = APIRouter()


@router.post("", response_model=SimulationResponse)
async def simulate(req: SimulationRequest):
    try:
        return run_simulation(req)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Simulation failed: {str(e)}")
