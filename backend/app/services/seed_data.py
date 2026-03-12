# backend/app/services/seed_data.py
"""Seed sample data for demo"""
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.models.models import Report, Simulation, Query, User, DataSource
from app.services.report_service import ReportGenerator


def seed_reports(db: Session):
    """Seed sample reports"""
    generator = ReportGenerator()

    report_templates = [
        {"title": "2024年2月收入分析报告", "report_type": "revenue"},
        {"title": "2024年2月用户分析报告", "report_type": "user"},
        {"title": "2024年2月留存分析报告", "report_type": "retention"},
        {"title": "2024年2月运营周报", "report_type": "weekly"},
        {"title": "2024年1月收入分析报告", "report_type": "revenue"},
        {"title": "2024年1月用户分析报告", "report_type": "user"},
        {"title": "2024年1月留存分析报告", "report_type": "retention"},
        {"title": "2024年1月运营月报", "report_type": "monthly"},
    ]

    for i, template in enumerate(report_templates):
        # Generate content
        content = generator.generate(template["report_type"], template["title"])

        created_at = datetime.now() - timedelta(days=random.randint(1, 60))

        report = Report(
            title=template["title"],
            report_type=template["report_type"],
            content=content,
            status="completed",
            created_at=created_at
        )
        db.add(report)

    # Add a processing report
    report = Report(
        title="2024年3月收入分析报告",
        report_type="revenue",
        status="processing"
    )
    db.add(report)

    db.commit()
    print(f"Seeded {len(report_templates) + 1} reports")


def seed_simulations(db: Session):
    """Seed sample simulations"""
    simulation_templates = [
        {
            "template_id": "retention_activity",
            "description": "春节签到活动 - 中等奖励",
            "parameters": {
                "activity_type": "签到活动",
                "reward_level": "中等",
                "duration_days": "7",
                "target_user": "活跃用户"
            }
        },
        {
            "template_id": "monetization_activity",
            "description": "春节限时折扣活动",
            "parameters": {
                "activity_type": "限时折扣",
                "discount_level": "8折",
                "target_payment_point": "首充",
                "target_user": "潜在付费用户"
            }
        },
        {
            "template_id": "onboarding_optimization",
            "description": "新手引导流程简化",
            "parameters": {
                "optimization_point": "流程简化",
                "change_scope": "中等改动",
                "target_user": "新增用户"
            }
        },
        {
            "template_id": "feature_launch",
            "description": "社交功能上线",
            "parameters": {
                "feature_type": "社交功能",
                "promotion_level": "中度推广",
                "expected_impact": "综合"
            }
        },
    ]

    from app.simulation.templates import TEMPLATES

    for i, sim_data in enumerate(simulation_templates):
        template = TEMPLATES.get(sim_data["template_id"])
        if not template:
            continue

        # Generate mock result
        from app.simulation.engine import SimulationEngine
        from app.simulation.llmEnhancer import LLMEnhancer

        engine = SimulationEngine()
        enhancer = LLMEnhancer()

        predictions = engine.calculate(sim_data["template_id"], sim_data["parameters"])
        analysis = enhancer.generate_analysis(template["name"], sim_data["parameters"], sim_data["description"], predictions)
        confidence = enhancer.assess_confidence(template["name"], sim_data["parameters"])
        risk = enhancer.assess_risk(template["name"], sim_data["parameters"])

        created_at = datetime.now() - timedelta(days=random.randint(1, 30))

        simulation = Simulation(
            id=f"sim_{created_at.strftime('%Y%m%d%H%M%S')}",
            template_id=sim_data["template_id"],
            parameters=sim_data["parameters"],
            decision_description=sim_data["description"],
            result={
                "predictions": predictions,
                "analysis": analysis,
                "confidence": confidence,
                "risk_level": risk
            },
            confidence_level=confidence["level"],
            confidence_score=confidence["score"],
            risk_level=risk["level"],
            created_at=created_at
        )
        db.add(simulation)

    db.commit()
    print(f"Seeded {len(simulation_templates)} simulations")


def seed_all(db: Session):
    """Seed all sample data"""
    print("Seeding sample data...")

    # Check if data already exists
    existing_reports = db.query(Report).count()
    if existing_reports > 0:
        print(f"Reports already exist ({existing_reports}), skipping seed")
    else:
        seed_reports(db)

    existing_sims = db.query(Simulation).count()
    if existing_sims > 0:
        print(f"Simulations already exist ({existing_sims}), skipping seed")
    else:
        seed_simulations(db)

    print("Seed complete!")


if __name__ == "__main__":
    from app.models.database import SessionLocal, init_db

    init_db()
    db = SessionLocal()
    try:
        seed_all(db)
    finally:
        db.close()
