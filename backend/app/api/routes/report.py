from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.models.schemas import Report, ReportCreate, ReportUpdate
from app.models.database import get_db
from app.models.models import Report as ReportModel
from app.services.report_service import ReportGenerator

router = APIRouter(prefix="/api/reports", tags=["reports"])
report_generator = ReportGenerator()


@router.get("", response_model=List[Report])
async def get_reports(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    reports = db.query(ReportModel).order_by(ReportModel.created_at.desc()).offset(skip).limit(limit).all()
    return reports


@router.post("", response_model=Report)
async def create_report(report: ReportCreate, db: Session = Depends(get_db)):
    db_report = ReportModel(
        title=report.title,
        report_type=report.report_type,
        scheduled_at=report.scheduled_at,
        status="pending"
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    return db_report


@router.post("/generate", response_model=Report)
async def create_and_generate_report(report: ReportCreate, db: Session = Depends(get_db)):
    """Create a new report and generate its content"""
    # Create report
    db_report = ReportModel(
        title=report.title,
        report_type=report.report_type,
        scheduled_at=report.scheduled_at,
        status="processing"
    )
    db.add(db_report)
    db.commit()
    db.refresh(db_report)

    try:
        # Generate content
        content = report_generator.generate(report.report_type, report.title)
        db_report.content = content
        db_report.status = "completed"
        db.commit()
        db.refresh(db_report)

        return db_report
    except Exception as e:
        db_report.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Failed to generate report: {str(e)}")


@router.get("/{report_id}", response_model=Report)
async def get_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@router.patch("/{report_id}", response_model=Report)
async def update_report(report_id: int, report_update: ReportUpdate, db: Session = Depends(get_db)):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    if report_update.title is not None:
        report.title = report_update.title
    if report_update.content is not None:
        report.content = report_update.content
    if report_update.status is not None:
        report.status = report_update.status
    db.commit()
    db.refresh(report)
    return report


@router.post("/{report_id}/generate")
async def generate_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    # Update status to generating
    report.status = "processing"
    db.commit()

    try:
        # Generate report content based on type
        content = report_generator.generate(report.report_type, report.title)

        # Update report with generated content
        report.content = content
        report.status = "completed"
        db.commit()
        db.refresh(report)

        return {"status": "completed", "report_id": report_id, "content": content}
    except Exception as e:
        report.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Failed to generate report: {str(e)}")
