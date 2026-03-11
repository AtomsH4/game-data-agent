from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.models.schemas import Report, ReportCreate, ReportUpdate
from app.models.database import get_db
from app.models.models import Report as ReportModel

router = APIRouter(prefix="/api/reports", tags=["reports"])

@router.get("", response_model=List[Report])
async def get_reports(skip: int = 0, limit: int = 10, db: Session = Depends(get_db)):
    reports = db.query(ReportModel).offset(skip).limit(limit).all()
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
    report.status = "generating"
    db.commit()
    # TODO: 调用 Agent 生成报告
    report.status = "completed"
    report.content = {"metrics": {"revenue": 850000}, "status": "completed"}
    db.commit()
    return {"status": "completed", "report_id": report_id}
