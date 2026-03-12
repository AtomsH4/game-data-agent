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
