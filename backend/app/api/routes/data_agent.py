from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.models.database import get_db
from app.models.schemas import (
    DataAgentAnalyzeRequest,
    DataAgentChartRequest,
    DataAgentReportRequest,
)
from app.services.data_agent_service import DataAgentService

router = APIRouter(prefix="/api/data-agent", tags=["data-agent"])


def get_service(db: Session = Depends(get_db)) -> DataAgentService:
    return DataAgentService(db)


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    service: DataAgentService = Depends(get_service)
):
    """上传 CSV/Excel 文件"""
    # 验证文件格式
    allowed_exts = ['.csv', '.xlsx', '.xls']
    if not any(file.filename.endswith(ext) for ext in allowed_exts):
        raise HTTPException(status_code=400, detail="仅支持 CSV/Excel 文件")

    # 读取文件内容（异步）
    content = await file.read()

    # 验证文件大小 (10MB)
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="文件大小不能超过 10MB")

    data_file = service.upload_file(file.filename, content)

    return {
        "success": True,
        "data": {
            "file_id": data_file.id,
            "filename": data_file.filename,
            "columns": data_file.columns,
            "row_count": data_file.row_count
        },
        "error_message": None
    }


@router.get("/files")
async def get_files(
    user_id: Optional[int] = None,
    service: DataAgentService = Depends(get_service)
):
    """获取用户上传的文件列表"""
    files = service.get_user_files(user_id)
    return {
        "success": True,
        "data": [
            {
                "file_id": f.id,
                "filename": f.filename,
                "columns": f.columns,
                "row_count": f.row_count,
                "created_at": f.created_at.isoformat() if f.created_at else None
            }
            for f in files
        ],
        "error_message": None
    }


@router.post("/analyze")
async def analyze(
    request: DataAgentAnalyzeRequest,
    service: DataAgentService = Depends(get_service)
):
    """生成 Python 代码"""
    try:
        python_code = service.generate_python_code(request.data_file_id, request.analysis_goal)
        return {
            "success": True,
            "data": {
                "python_code": python_code,
                "suggested_data_preview": []
            },
            "error_message": None
        }
    except Exception as e:
        return {
            "success": False,
            "data": None,
            "error_message": str(e)
        }


@router.post("/execute")
async def execute(
    data_file_id: int = Query(...),
    python_code: str = Query(...),
    service: DataAgentService = Depends(get_service)
):
    """执行 Python 代码"""
    try:
        # 先创建数据源配置
        config = service.create_data_source_config(data_file_id)
        # 执行代码
        result = service.execute_code(config.id, python_code)
        return {
            "success": True,
            "data": {
                "data_source_config_id": config.id,
                "result_data": result.get('result_data', []),
                "columns": result.get('columns', [])
            },
            "error_message": None
        }
    except Exception as e:
        return {
            "success": False,
            "data": None,
            "error_message": str(e)
        }


@router.post("/chart")
async def create_chart(
    request: DataAgentChartRequest,
    service: DataAgentService = Depends(get_service)
):
    """生成图表"""
    try:
        chart = service.create_chart(
            request.data_source_id,
            request.chart_type or "bar",
            request.dict()
        )
        return {
            "success": True,
            "data": {
                "chart_id": chart.id,
                "chart_config": chart.config
            },
            "error_message": None
        }
    except Exception as e:
        return {
            "success": False,
            "data": None,
            "error_message": str(e)
        }


@router.get("/charts/{data_source_id}")
async def get_charts(
    data_source_id: int,
    service: DataAgentService = Depends(get_service)
):
    """获取图表库"""
    charts = service.get_chart_library(data_source_id)
    return {
        "success": True,
        "data": [
            {
                "chart_id": c.id,
                "name": c.name,
                "chart_type": c.chart_type,
                "config": c.config
            }
            for c in charts
        ],
        "error_message": None
    }


@router.post("/report")
async def create_report(
    request: DataAgentReportRequest,
    service: DataAgentService = Depends(get_service)
):
    """创建报表"""
    try:
        report = service.create_report(
            request.name,
            request.layout_config.dict()
        )
        return {
            "success": True,
            "data": {
                "report_id": report.id,
                "name": report.name
            },
            "error_message": None
        }
    except Exception as e:
        return {
            "success": False,
            "data": None,
            "error_message": str(e)
        }


@router.get("/reports")
async def get_reports(
    user_id: Optional[int] = None,
    service: DataAgentService = Depends(get_service)
):
    """获取报表列表"""
    reports = service.get_user_reports(user_id)
    return {
        "success": True,
        "data": [
            {
                "report_id": r.id,
                "name": r.name,
                "created_at": r.created_at.isoformat() if r.created_at else None
            }
            for r in reports
        ],
        "error_message": None
    }


@router.get("/report/{report_id}")
async def get_report(
    report_id: int,
    service: DataAgentService = Depends(get_service)
):
    """获取报表详情"""
    report = service.get_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="报表不存在")

    return {
        "success": True,
        "data": {
            "report_id": report.id,
            "name": report.name,
            "layout_config": report.layout_config,
            "created_at": report.created_at.isoformat() if report.created_at else None
        },
        "error_message": None
    }
