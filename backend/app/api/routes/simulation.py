# backend/app/api/routes/simulation.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
import logging

from app.models.schemas import SimulationCreate, SimulationResponse
from app.models.database import get_db
from app.services.simulation_service import SimulationService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/simulation", tags=["simulation"])

simulation_service = SimulationService()


@router.post("/simulate", response_model=SimulationResponse)
async def create_simulation(
    request: SimulationCreate,
    user_id: int = None,
    db: Session = Depends(get_db)
) -> SimulationResponse:
    """Execute decision simulation"""
    try:
        result = simulation_service.create_simulation(
            template_id=request.template_id,
            parameters=request.parameters,
            description=request.description,
            user_id=user_id,
            db=db
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Simulation failed: {e}")
        raise HTTPException(status_code=500, detail="模拟失败，请稍后重试")


@router.get("/simulations", response_model=dict)
async def list_simulations(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    user_id: int = None,
    db: Session = Depends(get_db)
):
    """Get simulation history list"""
    return simulation_service.list_simulations(page=page, limit=limit, user_id=user_id, db=db)


@router.get("/simulations/{sim_id}", response_model=SimulationResponse)
async def get_simulation(
    sim_id: str,
    db: Session = Depends(get_db)
) -> SimulationResponse:
    """Get simulation detail"""
    try:
        return simulation_service.get_simulation(sim_id, db=db)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Get simulation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/templates", response_model=dict)
async def get_templates():
    """Get available template list"""
    return {"success": True, "data": simulation_service.get_templates()}
