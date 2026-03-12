# backend/app/services/simulation_service.py
"""Simulation Service - Integrates rule engine and LLM"""
import uuid
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.models import Simulation
from app.simulation.engine import SimulationEngine
from app.simulation.llmEnhancer import LLMEnhancer
from app.simulation.templates import TEMPLATES


class SimulationService:
    """Simulation Service"""

    def __init__(self):
        self.engine = SimulationEngine()
        self.llm = LLMEnhancer()

    def create_simulation(self, template_id: str, parameters: dict, description: str = None, user_id: int = None, db: Session = None) -> dict:
        """Create simulation"""
        # 1. Get template info
        template = TEMPLATES.get(template_id)
        if not template:
            raise ValueError(f"Template not found: {template_id}")

        # 2. Calculate predictions using rule engine
        predictions = self.engine.calculate(template_id, parameters)

        # 3. Generate analysis using LLM
        analysis = self.llm.generate_analysis(
            template["name"], parameters, description or "", predictions
        )

        # 4. Assess confidence using LLM
        confidence = self.llm.assess_confidence(template["name"], parameters)

        # 5. Assess risk using LLM
        risk = self.llm.assess_risk(template["name"], parameters)

        # 6. Build result
        sim_id = f"sim_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        result = {
            "predictions": predictions,
            "analysis": analysis,
            "confidence": confidence,
            "risk_level": risk
        }

        # 7. Save to database
        if db:
            simulation = Simulation(
                id=sim_id,
                user_id=user_id,
                template_id=template_id,
                parameters=parameters,
                decision_description=description,
                result=result,
                confidence_level=confidence["level"],
                confidence_score=confidence["score"],
                risk_level=risk["level"]
            )
            db.add(simulation)
            db.commit()

        # 8. Build response
        return {
            "id": sim_id,
            "decision": {
                "template_name": template["name"],
                "parameters": parameters,
                "description": description or f"{template['name']} - {parameters.get('activity_type', parameters.get('optimization_point', parameters.get('feature_type', 'N/A')))}"
            },
            "result": result,
            "created_at": datetime.now().isoformat()
        }

    def get_simulation(self, sim_id: str, db: Session = None) -> dict:
        """Get simulation detail"""
        if db:
            sim = db.query(Simulation).filter(Simulation.id == sim_id).first()
            if not sim:
                raise ValueError(f"Simulation not found: {sim_id}")
            return {
                "id": sim.id,
                "decision": {
                    "template_name": TEMPLATES.get(sim.template_id, {}).get("name", sim.template_id),
                    "parameters": sim.parameters,
                    "description": sim.decision_description or ""
                },
                "result": sim.result,
                "created_at": sim.created_at.isoformat()
            }
        raise ValueError("Database required")

    def list_simulations(self, page: int = 1, limit: int = 20, user_id: int = None, db: Session = None) -> dict:
        """List simulation history"""
        if not db:
            return {"data": [], "pagination": {"page": page, "limit": limit, "total": 0}}

        query = db.query(Simulation)
        if user_id:
            query = query.filter(Simulation.user_id == user_id)

        total = query.count()
        simulations = query.order_by(Simulation.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

        data = []
        for sim in simulations:
            data.append({
                "id": sim.id,
                "template_name": TEMPLATES.get(sim.template_id, {}).get("name", sim.template_id),
                "decision_summary": sim.decision_description or f"{TEMPLATES.get(sim.template_id, {}).get('name', sim.template_id)}",
                "risk_level": sim.risk_level,
                "confidence_level": sim.confidence_level,
                "created_at": sim.created_at.isoformat()
            })

        return {
            "data": data,
            "pagination": {"page": page, "limit": limit, "total": total}
        }

    def get_templates(self) -> list:
        """Get template list"""
        return list(TEMPLATES.values())
