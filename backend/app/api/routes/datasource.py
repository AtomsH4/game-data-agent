from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.models.schemas import DataSource, DataSourceCreate
from app.models.database import get_db
from app.models.models import DataSource as DataSourceModel

router = APIRouter(prefix="/api/datasources", tags=["datasources"])

@router.get("", response_model=List[DataSource])
async def get_datasources(db: Session = Depends(get_db)):
    datasources = db.query(DataSourceModel).all()
    return datasources

@router.post("", response_model=DataSource)
async def create_datasource(datasource: DataSourceCreate, db: Session = Depends(get_db)):
    db_datasource = DataSourceModel(
        name=datasource.name,
        type=datasource.type,
        config=datasource.config
    )
    db.add(db_datasource)
    db.commit()
    db.refresh(db_datasource)
    return db_datasource

@router.delete("/{datasource_id}")
async def delete_datasource(datasource_id: int, db: Session = Depends(get_db)):
    datasource = db.query(DataSourceModel).filter(DataSourceModel.id == datasource_id).first()
    if not datasource:
        raise HTTPException(status_code=404, detail="DataSource not found")
    db.delete(datasource)
    db.commit()
    return {"status": "deleted", "id": datasource_id}
