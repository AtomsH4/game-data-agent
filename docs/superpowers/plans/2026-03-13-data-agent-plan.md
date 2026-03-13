# Data Agent 实现计划

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有的"智能问答"改造为 Data Agent，通过三步工作流（数据配置、图表生成、报表搭建）帮助用户从数据文件生成可视化报表。

**Architecture:** 嵌入现有 AI 决策平台，新增独立的数据模型和 API 路由，保持与现有 Report 功能的独立性。

**Tech Stack:** FastAPI (后端), SQLAlchemy (ORM), React + Recharts (前端), Pandas (数据处理)

---

## 文件结构

```
backend/
├── app/
│   ├── models/
│   │   ├── models.py          # 新增 DataFile, DataSourceConfig, Chart, DataReport 模型
│   │   └── schemas.py         # 新增对应的 Pydantic schemas
│   ├── api/routes/
│   │   └── data_agent.py      # 新增 Data Agent API 路由
│   └── services/
│       └── data_agent_service.py  # 新增业务逻辑服务
frontend/
├── app/
│   └── query/
│       └── page.tsx           # 改造为 Data Agent 入口
└── components/
    └── DataAgent/
        ├── DataConfigPanel.tsx     # Step 1: 数据配置
        ├── ChartGenerator.tsx      # Step 2: 图表生成
        ├── ChartLibrary.tsx       # 图表库
        └── ReportBuilder.tsx      # Step 3: 报表搭建
```

---

## Chunk 1: 后端数据模型

### Task 1.1: 添加 Pydantic Schemas

**Files:**
- Modify: `backend/app/models/schemas.py`

- [ ] **Step 1: 添加 DataFile Schemas**

```python
# 在 schemas.py 末尾添加

class DataFileBase(BaseModel):
    filename: str
    file_path: str
    columns: dict
    row_count: int

class DataFileCreate(DataFileBase):
    pass

class DataFile(DataFileBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    class Config:
        from_attributes = True
```

- [ ] **Step 2: 添加 DataSourceConfig Schemas**

```python
class DataSourceConfigBase(BaseModel):
    data_file_id: int
    python_code: str
    result_data: Optional[dict] = None

class DataSourceConfigCreate(DataSourceConfigBase):
    pass

class DataSourceConfig(DataSourceConfigBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    class Config:
        from_attributes = True
```

- [ ] **Step 3: 添加 Chart Schemas**

```python
class ChartConfig(BaseModel):
    title: str
    x_axis: str
    y_axis: str
    colors: list[str] = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444"]
    legend: bool = True
    tooltip: bool = True

class ChartBase(BaseModel):
    name: str
    chart_type: str  # line, bar, pie, scatter
    config: ChartConfig
    data_source_id: int

class ChartCreate(ChartBase):
    pass

class Chart(ChartBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True
```

- [ ] **Step 4: 添加 DataReport Schemas**

```python
class ChartPosition(BaseModel):
    x: int = 0
    y: int = 0
    width: int = 12
    height: int = 4

class ChartLayoutItem(BaseModel):
    chart_id: int
    position: ChartPosition
    order: int

class ReportLayoutConfig(BaseModel):
    title: str = "数据报表"
    charts: list[ChartLayoutItem] = []
    theme: str = "light"

class DataReportBase(BaseModel):
    name: str
    layout_config: ReportLayoutConfig

class DataReportCreate(DataReportBase):
    pass

class DataReport(DataReportBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    class Config:
        from_attributes = True
```

- [ ] **Step 5: 添加 API Request/Response Schemas**

```python
class DataAgentUploadResponse(BaseModel):
    file_id: int
    filename: str
    columns: dict
    row_count: int

class DataAgentAnalyzeRequest(BaseModel):
    data_file_id: int
    analysis_goal: str  # 用户描述的分析目标

class DataAgentAnalyzeResponse(BaseModel):
    python_code: str
    suggested_data_preview: list[dict]

class DataAgentExecuteRequest(BaseModel):
    data_source_config_id: int
    python_code: str

class DataAgentExecuteResponse(BaseModel):
    result_data: list[dict]
    columns: list[str]

class DataAgentChartRequest(BaseModel):
    data_source_id: int
    chart_type: Optional[str] = None
    analysis_goal: str

class DataAgentChartResponse(BaseModel):
    chart_id: int
    chart_config: ChartConfig

class DataAgentReportRequest(BaseModel):
    name: str
    chart_ids: list[int]
    layout_config: ReportLayoutConfig

class DataAgentReportResponse(BaseModel):
    report_id: int
    html_content: str
```

- [ ] **Step 6: Commit**

```bash
git add backend/app/models/schemas.py
git commit -m "feat: add Data Agent schemas"
```

---

### Task 1.2: 添加 SQLAlchemy Models

**Files:**
- Modify: `backend/app/models/models.py`

- [ ] **Step 1: 添加 DataFile Model**

```python
class DataFile(Base):
    __tablename__ = "data_files"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    columns = Column(JSON, nullable=False)
    row_count = Column(Integer, default=0)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
```

- [ ] **Step 2: 添加 DataSourceConfig Model**

```python
class DataSourceConfig(Base):
    __tablename__ = "data_source_configs"

    id = Column(Integer, primary_key=True, index=True)
    data_file_id = Column(Integer, ForeignKey("data_files.id"))
    python_code = Column(Text)
    result_data = Column(JSON)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
```

- [ ] **Step 3: 添加 Chart Model**

```python
class Chart(Base):
    __tablename__ = "charts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    chart_type = Column(String(50), nullable=False)
    config = Column(JSON, nullable=False)
    data_source_id = Column(Integer, ForeignKey("data_source_configs.id"))
    created_at = Column(DateTime, server_default=func.now())
```

- [ ] **Step 4: 添加 DataReport Model**

```python
class DataReport(Base):
    __tablename__ = "data_reports"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    layout_config = Column(JSON)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
```

- [ ] **Step 5: Commit**

```bash
git add backend/app/models/models.py
git commit -m "feat: add Data Agent models"
```

---

## Chunk 2: 后端 API 路由

### Task 2.1: 创建 Data Agent Service

**Files:**
- Create: `backend/app/services/data_agent_service.py`

- [ ] **Step 1: 创建服务文件**

```python
import os
import json
import pandas as pd
from typing import Optional
from sqlalchemy.orm import Session
from app.models.models import DataFile, DataSourceConfig, Chart, DataReport

UPLOAD_DIR = "uploads/data_files"

class DataAgentService:
    def __init__(self, db: Session):
        self.db = db

    def upload_file(self, file, user_id: Optional[int] = None) -> DataFile:
        """上传数据文件"""
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        file.save(file_path)

        # 解析文件
        if file.filename.endswith('.csv'):
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)

        columns = {col: str(dtype) for col, dtype in df.dtypes.items()}
        row_count = len(df)

        data_file = DataFile(
            filename=file.filename,
            file_path=file_path,
            columns=columns,
            row_count=row_count,
            user_id=user_id
        )
        self.db.add(data_file)
        self.db.commit()
        self.db.refresh(data_file)
        return data_file

    def get_user_files(self, user_id: Optional[int] = None) -> list[DataFile]:
        """获取用户上传的文件列表"""
        query = self.db.query(DataFile)
        if user_id:
            query = query.filter(DataFile.user_id == user_id)
        return query.order_by(DataFile.created_at.desc()).all()

    def generate_python_code(self, data_file_id: int, analysis_goal: str) -> str:
        """生成 Python 执行代码"""
        data_file = self.db.query(DataFile).get(data_file_id)
        columns = list(data_file.columns.keys())

        code = f"""import pandas as pd
import numpy as np

# 读取数据
df = pd.read_csv('{data_file.file_path}')

# 数据列: {columns}
# 分析目标: {analysis_goal}

# 数据预处理
df.head()

# 执行分析（请根据需求修改代码）
result = df.describe()"""
        return code

    def execute_code(self, config_id: int, python_code: str) -> dict:
        """执行 Python 代码（简化版，实际需要沙箱）"""
        # 这里简化处理，实际应该用 Docker 沙箱
        data_config = self.db.query(DataSourceConfig).get(config_id)
        data_file = self.db.query(DataFile).get(data_config.data_file_id)

        try:
            # 创建本地执行环境
            local_vars = {}
            exec(python_code, {'pd': pd, 'np': np}, local_vars)

            # 获取 result 变量
            result_data = []
            if 'result' in local_vars:
                result_df = local_vars['result']
                if hasattr(result_df, 'to_dict'):
                    result_data = result_df.head(100).to_dict(orient='records')

            data_config.python_code = python_code
            data_config.result_data = result_data
            self.db.commit()

            return {
                'result_data': result_data,
                'columns': list(result_data[0].keys()) if result_data else []
            }
        except Exception as e:
            raise ValueError(f"代码执行错误: {str(e)}")

    def create_chart(self, data_source_id: int, chart_type: str, config: dict) -> Chart:
        """创建图表"""
        chart = Chart(
            name=config.get('title', '未命名图表'),
            chart_type=chart_type,
            config=config,
            data_source_id=data_source_id
        )
        self.db.add(chart)
        self.db.commit()
        self.db.refresh(chart)
        return chart

    def get_chart_library(self, data_source_id: int) -> list[Chart]:
        """获取图表库"""
        return self.db.query(Chart).filter(
            Chart.data_source_id == data_source_id
        ).all()

    def create_report(self, name: str, layout_config: dict, user_id: Optional[int] = None) -> DataReport:
        """创建报表"""
        report = DataReport(
            name=name,
            layout_config=layout_config,
            user_id=user_id
        )
        self.db.add(report)
        self.db.commit()
        self.db.refresh(report)
        return report

    def get_user_reports(self, user_id: Optional[int] = None) -> list[DataReport]:
        """获取用户报表列表"""
        query = self.db.query(DataReport)
        if user_id:
            query = query.filter(DataReport.user_id == user_id)
        return query.order_by(DataReport.created_at.desc()).all()

    def get_report(self, report_id: int) -> Optional[DataReport]:
        """获取报表详情"""
        return self.db.query(DataReport).get(report_id)
```

- [ ] **Step 2: Commit**

```bash
git add backend/app/services/data_agent_service.py
git commit -m "feat: add Data Agent service"
```

---

### Task 2.2: 创建 API 路由

**Files:**
- Create: `backend/app/api/routes/data_agent.py`

- [ ] **Step 1: 创建 API 路由文件**

```python
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from app.models.database import get_db
from app.models.schemas import (
    DataAgentUploadResponse, DataAgentAnalyzeRequest, DataAgentAnalyzeResponse,
    DataAgentExecuteRequest, DataAgentExecuteResponse,
    DataAgentChartRequest, DataAgentChartResponse,
    DataAgentReportRequest, DataAgentReportResponse,
    DataFile, DataSourceConfig, Chart, DataReport
)
from app.services.data_agent_service import DataAgentService

router = APIRouter(prefix="/api/data-agent", tags=["data-agent"])

def get_service(db: Session = Depends(get_db)) -> DataAgentService:
    return DataAgentService(db)

@router.post("/upload", response_model=dict)
async def upload_file(
    file: UploadFile = File(...),
    service: DataAgentService = Depends(get_service)
):
    """上传 CSV/Excel 文件"""
    # 验证文件格式
    allowed_exts = ['.csv', '.xlsx', '.xls']
    if not any(file.filename.endswith(ext) for ext in allowed_exts):
        raise HTTPException(status_code=400, detail="仅支持 CSV/Excel 文件")

    # 验证文件大小 (10MB)
    file.file.seek(0, 2)
    size = file.file.tell()
    file.file.seek(0)
    if size > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="文件大小不能超过 10MB")

    data_file = service.upload_file(file)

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

@router.get("/files", response_model=dict)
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
                "created_at": f.created_at.isoformat()
            }
            for f in files
        ],
        "error_message": None
    }

@router.post("/analyze", response_model=dict)
async def analyze(
    request: DataAgentAnalyzeRequest,
    service: DataAgentService = Depends(get_service)
):
    """生成 Python 代码"""
    python_code = service.generate_python_code(request.data_file_id, request.analysis_goal)

    return {
        "success": True,
        "data": {
            "python_code": python_code,
            "suggested_data_preview": []
        },
        "error_message": None
    }

@router.post("/execute", response_model=dict)
async def execute(
    request: DataAgentExecuteRequest,
    service: DataAgentService = Depends(get_service)
):
    """执行 Python 代码"""
    try:
        result = service.execute_code(request.data_source_config_id, request.python_code)
        return {
            "success": True,
            "data": result,
            "error_message": None
        }
    except Exception as e:
        return {
            "success": False,
            "data": None,
            "error_message": str(e)
        }

@router.post("/chart", response_model=dict)
async def create_chart(
    request: DataAgentChartRequest,
    service: DataAgentService = Depends(get_service)
):
    """生成图表"""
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

@router.get("/charts/{data_source_id}", response_model=dict)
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

@router.post("/report", response_model=dict)
async def create_report(
    request: DataAgentReportRequest,
    service: DataAgentService = Depends(get_service)
):
    """创建报表"""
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

@router.get("/reports", response_model=dict)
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
                "created_at": r.created_at.isoformat()
            }
            for r in reports
        ],
        "error_message": None
    }

@router.get("/report/{report_id}", response_model=dict)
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
            "created_at": report.created_at.isoformat()
        },
        "error_message": None
    }
```

- [ ] **Step 2: 注册路由到 main.py**

```python
# backend/main.py
from app.api.routes import query, report, datasource, simulation, auth, data_agent
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/api/routes/data_agent.py backend/main.py
git commit -m "feat: add Data Agent API routes"
```

---

## Chunk 3: 前端组件

### Task 3.1: 创建 Data Agent 前端组件

**Files:**
- Create: `frontend/components/DataAgent/DataConfigPanel.tsx`
- Create: `frontend/components/DataAgent/ChartGenerator.tsx`
- Create: `frontend/components/DataAgent/ChartLibrary.tsx`
- Create: `frontend/components/DataAgent/ReportBuilder.tsx`

- [ ] **Step 1: 创建 DataConfigPanel (Step 1: 数据配置)**

```tsx
// frontend/components/DataAgent/DataConfigPanel.tsx
'use client'
import { useState } from 'react'
import { dataAgentApi } from '@/lib/api'

interface DataConfigPanelProps {
  onComplete: (dataSourceId: number) => void
}

export function DataConfigPanel({ onComplete }: DataConfigPanelProps) {
  const [file, setFile] = useState<File | null>(null)
  const [analysisGoal, setAnalysisGoal] = useState('')
  const [pythonCode, setPythonCode] = useState('')
  const [step, setStep] = useState<'upload' | 'code' | 'preview'>('upload')
  const [loading, setLoading] = useState(false)

  const handleUpload = async () => {
    if (!file || !analysisGoal) return
    setLoading(true)

    try {
      // 1. 上传文件
      const uploadRes = await dataAgentApi.upload(file)
      const fileId = uploadRes.data.file_id

      // 2. 生成代码
      const analyzeRes = await dataAgentApi.analyze(fileId, analysisGoal)
      setPythonCode(analyzeRes.data.python_code)
      setStep('code')
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleExecute = async () => {
    setLoading(true)
    try {
      // 执行代码并获取数据源ID
      const executeRes = await dataAgentApi.execute(pythonCode)
      if (executeRes.success) {
        onComplete(1) // TODO: 返回实际的 data_source_id
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="data-config-panel">
      {step === 'upload' && (
        <div className="upload-section">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">上传数据文件</label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full border rounded p-2"
            />
            <p className="text-xs text-gray-500 mt-1">支持 CSV、Excel 文件，最大 10MB</p>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">分析目标</label>
            <textarea
              value={analysisGoal}
              onChange={(e) => setAnalysisGoal(e.target.value)}
              placeholder="例如：分析本月销售额趋势"
              className="w-full border rounded p-2 h-24"
            />
          </div>
          <button
            onClick={handleUpload}
            disabled={!file || !analysisGoal || loading}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? '处理中...' : '生成执行计划'}
          </button>
        </div>
      )}

      {step === 'code' && (
        <div className="code-section">
          <h3 className="text-lg font-medium mb-2">Python 执行代码</h3>
          <p className="text-sm text-gray-600 mb-2">请确认或修改代码后执行</p>
          <textarea
            value={pythonCode}
            onChange={(e) => setPythonCode(e.target.value)}
            className="w-full border rounded p-2 font-mono text-sm h-64"
          />
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleExecute}
              disabled={loading}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              {loading ? '执行中...' : '执行代码'}
            </button>
            <button
              onClick={() => setStep('upload')}
              className="bg-gray-200 px-4 py-2 rounded"
            >
              上一步
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 创建 ChartGenerator (Step 2: 图表生成)**

```tsx
// frontend/components/DataAgent/ChartGenerator.tsx
'use client'
import { useState } from 'react'
import { dataAgentApi } from '@/lib/api'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface ChartGeneratorProps {
  dataSourceId: number
  onAddToLibrary: (chart: any) => void
  onNext: () => void
}

const CHART_TYPES = [
  { type: 'line', label: '折线图', icon: '📈' },
  { type: 'bar', label: '柱状图', icon: '📊' },
  { type: 'pie', label: '饼图', icon: '🥧' },
]

export function ChartGenerator({ dataSourceId, onAddToLibrary, onNext }: ChartGeneratorProps) {
  const [chartType, setChartType] = useState('bar')
  const [title, setTitle] = useState('')
  const [xAxis, setXAxis] = useState('')
  const [yAxis, setYAxis] = useState('')
  const [loading, setLoading] = useState(false)

  // 模拟数据
  const chartData = [
    { name: '1月', value: 400 },
    { name: '2月', value: 300 },
    { name: '3月', value: 600 },
    { name: '4月', value: 200 },
  ]

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const res = await dataAgentApi.createChart(dataSourceId, chartType, {
        title,
        x_axis: xAxis,
        y_axis: yAxis
      })
      onAddToLibrary(res.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const renderPreview = () => {
    const ChartComponent = chartType === 'line' ? LineChart : chartType === 'pie' ? PieChart : BarChart
    const DataComponent = chartType === 'line' ? Line : chartType === 'pie' ? Pie : Bar

    return (
      <ResponsiveContainer width="100%" height={300}>
        <ChartComponent data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <DataComponent dataKey="value" />
        </ChartComponent>
      </ResponsiveContainer>
    )
  }

  return (
    <div className="chart-generator">
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">选择图表类型</label>
        <div className="flex gap-2">
          {CHART_TYPES.map((ct) => (
            <button
              key={ct.type}
              onClick={() => setChartType(ct.type)}
              className={`px-4 py-2 rounded border ${chartType === ct.type ? 'bg-blue-600 text-white' : 'bg-white'}`}
            >
              {ct.icon} {ct.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">图表标题</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="输入图表标题"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">X轴字段</label>
          <input
            value={xAxis}
            onChange={(e) => setXAxis(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="X轴字段"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Y轴字段</label>
          <input
            value={yAxis}
            onChange={(e) => setYAxis(e.target.value)}
            className="w-full border rounded p-2"
            placeholder="Y轴字段"
          />
        </div>
      </div>

      <div className="border rounded p-4 mb-4 bg-gray-50">
        <h4 className="text-sm font-medium mb-2">图表预览</h4>
        {renderPreview()}
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {loading ? '生成中...' : '添加到图表库'}
        </button>
        <button
          onClick={onNext}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          完成图表配置
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 ChartLibrary (图表库)**

```tsx
// frontend/components/DataAgent/ChartLibrary.tsx
'use client'
import { useState, useEffect } from 'react'
import { dataAgentApi } from '@/lib/api'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface ChartLibraryProps {
  dataSourceId: number
  onSelectCharts: (chartIds: number[]) => void
}

export function ChartLibrary({ dataSourceId, onSelectCharts }: ChartLibraryProps) {
  const [charts, setCharts] = useState<any[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  useEffect(() => {
    loadCharts()
  }, [dataSourceId])

  const loadCharts = async () => {
    try {
      const res = await dataAgentApi.getCharts(dataSourceId)
      setCharts(res.data || [])
    } catch (error) {
      console.error(error)
    }
  }

  const toggleSelect = (id: number) => {
    const newSelected = selectedIds.includes(id)
      ? selectedIds.filter(i => i !== id)
      : [...selectedIds, id]
    setSelectedIds(newSelected)
    onSelectCharts(newSelected)
  }

  const renderChart = (chart: any) => {
    const chartData = [
      { name: 'A', value: 400 },
      { name: 'B', value: 300 },
      { name: 'C', value: 200 },
    ]

    const ChartComponent = chart.chart_type === 'line' ? LineChart :
      chart.chart_type === 'pie' ? PieChart : BarChart
    const DataComponent = chart.chart_type === 'line' ? Line :
      chart.chart_type === 'pie' ? Pie : Bar

    return (
      <ResponsiveContainer width="100%" height={150}>
        <ChartComponent data={chartData}>
          <DataComponent dataKey="value" />
        </ChartComponent>
      </ResponsiveContainer>
    )
  }

  return (
    <div className="chart-library">
      <h3 className="text-lg font-medium mb-4">图表库</h3>
      {charts.length === 0 ? (
        <p className="text-gray-500">暂无图表，请先生成图表</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {charts.map((chart) => (
            <div
              key={chart.chart_id}
              className={`border rounded p-3 cursor-pointer ${selectedIds.includes(chart.chart_id) ? 'border-blue-600 bg-blue-50' : ''}`}
              onClick={() => toggleSelect(chart.chart_id)}
            >
              <div className="text-sm font-medium mb-2">{chart.name}</div>
              {renderChart(chart)}
            </div>
          ))}
        </div>
      )}
      <p className="text-sm text-gray-500 mt-2">点击选择图表，已选 {selectedIds.length} 个</p>
    </div>
  )
}
```

- [ ] **Step 4: 创建 ReportBuilder (Step 3: 报表搭建)**

```tsx
// frontend/components/DataAgent/ReportBuilder.tsx
'use client'
import { useState } from 'react'
import { dataAgentApi } from '@/lib/api'

interface ReportBuilderProps {
  chartIds: number[]
  onComplete: () => void
}

export function ReportBuilder({ chartIds, onComplete }: ReportBuilderProps) {
  const [reportName, setReportName] = useState('我的数据报表')
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    try {
      await dataAgentApi.createReport(reportName, {
        title: reportName,
        charts: chartIds.map((id, idx) => ({
          chart_id: id,
          position: { x: 0, y: idx * 4, width: 12, height: 4 },
          order: idx + 1
        })),
        theme: 'light'
      })
      onComplete()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="report-builder">
      <h3 className="text-lg font-medium mb-4">报表搭建</h3>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">报表名称</label>
        <input
          value={reportName}
          onChange={(e) => setReportName(e.target.value)}
          className="w-full border rounded p-2"
          placeholder="输入报表名称"
        />
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">已选择 {chartIds.length} 个图表</p>
        <div className="border rounded p-4 min-h-[200px] bg-gray-50">
          <p className="text-gray-400 text-center">报表预览区域</p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={loading || chartIds.length === 0}
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? '保存中...' : '保存报表'}
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add frontend/components/DataAgent/
git commit -m "feat: add Data Agent frontend components"
```

---

### Task 3.2: 改造 Query 页面

**Files:**
- Modify: `frontend/app/query/page.tsx`
- Modify: `frontend/lib/api.ts`

- [ ] **Step 1: 改造 Query 页面为 Data Agent 入口**

```tsx
// frontend/app/query/page.tsx
'use client'
import { useState } from 'react'
import { DashboardLayout } from '@/components/DashboardLayout'
import { DataConfigPanel } from '@/components/DataAgent/DataConfigPanel'
import { ChartGenerator } from '@/components/DataAgent/ChartGenerator'
import { ChartLibrary } from '@/components/DataAgent/ChartLibrary'
import { ReportBuilder } from '@/components/DataAgent/ReportBuilder'

type Step = 'config' | 'charts' | 'library' | 'report'

export default function QueryPage() {
  const [currentStep, setCurrentStep] = useState<Step>('config')
  const [dataSourceId, setDataSourceId] = useState<number | null>(null)
  const [chartLibrary, setChartLibrary] = useState<any[]>([])
  const [selectedChartIds, setSelectedChartIds] = useState<number[]>([])

  const steps = [
    { key: 'config', label: '数据配置' },
    { key: 'charts', label: '图表生成' },
    { key: 'library', label: '图表库' },
    { key: 'report', label: '报表搭建' },
  ]

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">Data Agent</h1>
            <p className="text-sm text-gray-500 mt-1">智能数据分析助手</p>
          </div>
        </header>

        {/* Step Indicator */}
        <div className="bg-white border-b px-6 py-3">
          <div className="flex items-center gap-2">
            {steps.map((step, idx) => (
              <div key={step.key} className="flex items-center">
                <div className={`px-3 py-1 rounded text-sm ${
                  currentStep === step.key ? 'bg-blue-600 text-white' : 'bg-gray-100'
                }`}>
                  {idx + 1}. {step.label}
                </div>
                {idx < steps.length - 1 && <span className="mx-2 text-gray-400">→</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 container mx-auto px-6 py-6 overflow-auto">
          {currentStep === 'config' && (
            <DataConfigPanel
              onComplete={(dsId) => {
                setDataSourceId(dsId)
                setCurrentStep('charts')
              }}
            />
          )}

          {currentStep === 'charts' && dataSourceId && (
            <ChartGenerator
              dataSourceId={dataSourceId}
              onAddToLibrary={(chart) => {
                setChartLibrary([...chartLibrary, chart])
              }}
              onNext={() => setCurrentStep('library')}
            />
          )}

          {currentStep === 'library' && dataSourceId && (
            <ChartLibrary
              dataSourceId={dataSourceId}
              onSelectCharts={setSelectedChartIds}
            />
          )}

          {currentStep === 'report' && (
            <ReportBuilder
              chartIds={selectedChartIds}
              onComplete={() => alert('报表创建成功！')}
            />
          )}
        </div>

        {/* Navigation */}
        {currentStep !== 'config' && (
          <div className="bg-white border-t px-6 py-3">
            <button
              onClick={() => {
                const idx = steps.findIndex(s => s.key === currentStep)
                if (idx > 0) setCurrentStep(steps[idx - 1].key as Step)
              }}
              className="px-4 py-2 border rounded"
            >
              上一步
            </button>
            {currentStep !== 'report' && (
              <button
                onClick={() => {
                  const idx = steps.findIndex(s => s.key === currentStep)
                  if (idx < steps.length - 1) setCurrentStep(steps[idx + 1].key as Step)
                }}
                className="ml-2 px-4 py-2 bg-blue-600 text-white rounded"
              >
                下一步
              </button>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
```

- [ ] **Step 2: 添加 API 调用**

```typescript
// frontend/lib/api.ts - 添加 dataAgentApi
export const dataAgentApi = {
  upload: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/data-agent/upload', {
      method: 'POST',
      body: formData,
    })
    return res.json()
  },

  getFiles: async () => {
    const res = await fetch('/api/data-agent/files')
    return res.json()
  },

  analyze: async (fileId: number, goal: string) => {
    const res = await fetch('/api/data-agent/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data_file_id: fileId, analysis_goal: goal }),
    })
    return res.json()
  },

  execute: async (configId: number, code: string) => {
    const res = await fetch('/api/data-agent/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data_source_config_id: configId, python_code: code }),
    })
    return res.json()
  },

  createChart: async (dataSourceId: number, chartType: string, config: any) => {
    const res = await fetch('/api/data-agent/chart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data_source_id: dataSourceId, chart_type: chartType, ...config }),
    })
    return res.json()
  },

  getCharts: async (dataSourceId: number) => {
    const res = await fetch(`/api/data-agent/charts/${dataSourceId}`)
    return res.json()
  },

  createReport: async (name: string, layoutConfig: any) => {
    const res = await fetch('/api/data-agent/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, layout_config: layoutConfig }),
    })
    return res.json()
  },

  getReports: async () => {
    const res = await fetch('/api/data-agent/reports')
    return res.json()
  },

  getReport: async (reportId: number) => {
    const res = await fetch(`/api/data-agent/report/${reportId}`)
    return res.json()
  },
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/app/query/page.tsx frontend/lib/api.ts
git commit -m "feat: transform query page to Data Agent"
```

---

## Chunk 4: 集成测试

### Task 4.1: 验证功能

- [ ] **Step 1: 启动后端服务**

```bash
cd backend
export $(cat .env | grep -v '^#' | xargs)
/opt/homebrew/bin/python3.11 main.py &
```

- [ ] **Step 2: 启动前端服务**

```bash
cd frontend
npm run dev
```

- [ ] **Step 3: 测试上传文件**

```bash
curl -X POST -F "file=@test.csv" http://localhost:8000/api/data-agent/upload
```

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "test: verify Data Agent integration"
```

---

## 实现顺序

1. **Chunk 1**: 后端数据模型 → schemas + models
2. **Chunk 2**: 后端 API 路由 → service + routes
3. **Chunk 3**: 前端组件 → components + query page
4. **Chunk 4**: 集成测试

---

**Plan complete and saved to `docs/superpowers/plans/2026-03-13-data-agent-plan.md`. Ready to execute?**
