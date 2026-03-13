from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: str
    role: str = "viewer"

class UserCreate(UserBase):
    pass

class User(UserBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class DataSourceBase(BaseModel):
    name: str
    type: str
    config: dict

class DataSourceCreate(DataSourceBase):
    pass

class DataSource(DataSourceBase):
    id: int
    enabled: bool
    created_at: datetime
    class Config:
        from_attributes = True

class ReportBase(BaseModel):
    title: str
    report_type: str
    scheduled_at: Optional[datetime] = None

class ReportCreate(ReportBase):
    pass

class ReportUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[dict] = None
    status: Optional[str] = None

class Report(ReportBase):
    id: int
    content: Optional[dict] = None
    status: str
    created_by: Optional[int] = None
    created_at: datetime
    class Config:
        from_attributes = True

class QueryCreate(BaseModel):
    question: str

class QueryResult(BaseModel):
    answer: str
    visualization: Optional[dict] = None
    reasoning: Optional[list] = None
    sources: Optional[list] = None

class QueryResponse(BaseModel):
    id: int
    question: str
    intent: str
    result: Optional[QueryResult] = None
    tokens_used: int
    created_at: datetime
    class Config:
        from_attributes = True

class Query(BaseModel):
    id: int
    user_id: Optional[int] = None
    question: str
    intent: Optional[str] = None
    result: Optional[dict] = None
    tokens_used: int = 0
    created_at: datetime
    class Config:
        from_attributes = True

class AgentRequest(BaseModel):
    question: str
    user_id: Optional[int] = None
    stream: bool = False

class AgentResponse(BaseModel):
    answer: str
    visualization: Optional[dict] = None
    reasoning: Optional[list] = None
    intent: str
    tokens_used: int


# ============ Simulation Schemas ============

class SimulationTemplateParameter(BaseModel):
    name: str
    type: str  # select, text, number
    label: str
    options: Optional[list] = None
    required: bool = True
    default: Optional[str] = None


class SimulationTemplate(BaseModel):
    id: str
    name: str
    description: str
    parameters: list[SimulationTemplateParameter]
    output_metrics: list[str]


class SimulationCreate(BaseModel):
    template_id: str
    parameters: dict
    description: Optional[str] = None


class SimulationPredictionMetric(BaseModel):
    name: str
    current: str
    change: str
    confidence: str


class SimulationPrediction(BaseModel):
    metrics: list[SimulationPredictionMetric]
    estimated_cost: Optional[str] = None
    roi: Optional[str] = None


class SimulationAnalysis(BaseModel):
    basis: str
    positive_factors: list[str]
    risk_factors: list[str]
    recommendations: list[str]


class SimulationConfidence(BaseModel):
    level: str
    score: int
    factors: list[str]


class SimulationRiskLevel(BaseModel):
    level: str
    description: str


class SimulationDecision(BaseModel):
    template_name: str
    parameters: dict
    description: str


class SimulationResultData(BaseModel):
    predictions: SimulationPrediction
    analysis: SimulationAnalysis
    confidence: SimulationConfidence
    risk_level: SimulationRiskLevel


class SimulationResponse(BaseModel):
    id: str
    decision: SimulationDecision
    result: SimulationResultData
    created_at: str
    class Config:
        from_attributes = True


class SimulationListItem(BaseModel):
    id: str
    template_name: str
    decision_summary: str
    risk_level: str
    confidence_level: str
    created_at: str
    class Config:
        from_attributes = True


# ============ Data Agent Schemas ============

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


# ============ Data Agent API Schemas ============

class DataAgentUploadResponse(BaseModel):
    file_id: int
    filename: str
    columns: dict
    row_count: int


class DataAgentAnalyzeRequest(BaseModel):
    data_file_id: int
    analysis_goal: str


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
