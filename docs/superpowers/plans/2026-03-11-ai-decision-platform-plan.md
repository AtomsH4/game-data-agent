# AI 决策平台实现计划

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建企业级AI决策平台，实现"AI经营解读官"和"用嘴看数"两大核心功能

**Architecture:** 基于LangGraph Agent架构，使用FastAPI后端 + Next.js前端，支持多种数据源接入

**Tech Stack:** Python/FastAPI, LangGraph, DeepSeek LLM, Next.js/React, PostgreSQL, ECharts

---

## 项目结构

```
ai-decision-platform/
├── backend/
│   ├── main.py                 # FastAPI 应用入口
│   ├── requirements.txt         # Python 依赖
│   ├── app/
│   │   ├── __init__.py
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── query.py    # 智能问答 API
│   │   │   │   ├── report.py   # 报告管理 API
│   │   │   │   └── datasource.py # 数据源 API
│   │   │   └── deps.py         # 依赖注入
│   │   ├── agent/
│   │   │   ├── __init__.py
│   │   │   ├── graph.py        # LangGraph 定义
│   │   │   ├── nodes.py        # 节点实现
│   │   │   ├── tools.py        # Agent Tools
│   │   │   └── prompts.py      # Prompt 模板
│   │   ├── services/
│   │   │   ├── report_service.py
│   │   │   └── scheduler.py    # 定时任务
│   │   └── models/
│   │       ├── schemas.py      # Pydantic 模型
│   │       └── database.py     # 数据库连接
│   └── tests/
│       ├── test_agent/
│       └── test_api/
├── frontend/
│   ├── package.json
│   ├── next.config.js
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx            # 首页/经营概览
│   │   ├── query/             # 智能问答页面
│   │   └── reports/           # 报告管理页面
│   ├── components/
│   │   ├── Chart.tsx          # ECharts 图表组件
│   │   ├── QueryPanel.tsx     # 问答面板
│   │   └── ReportCard.tsx     # 报告卡片
│   └── lib/
│       └── api.ts             # API 调用封装
└── docker-compose.yml         # 容器编排
```

---

## Chunk 1: 后端基础架构搭建

### Task 1.1: 创建后端项目结构和依赖

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/main.py`
- Create: `backend/app/__init__.py`
- Create: `backend/app/api/__init__.py`

- [ ] **Step 1: 创建 requirements.txt**

```txt
fastapi==0.109.0
uvicorn[standard]==0.27.0
langgraph==0.0.20
langchain-core==0.1.10
langchain-deepseek==0.1.0
python-dotenv==1.0.0
pydantic==2.5.3
pydantic-settings==2.1.0
sqlalchemy==2.0.25
psycopg2-binary==2.9.9
asyncpg==0.29.0
pandas==2.1.4
python-multipart==0.0.6
aiofiles==23.2.1
httpx==0.26.0
sse-starlette==1.8.2
 APScheduler==3.10.4
```

- [ ] **Step 2: 创建 main.py**

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("AI Decision Platform starting up...")
    yield
    # Shutdown
    print("AI Decision Platform shutting down...")

app = FastAPI(
    title="AI Decision Platform",
    description="企业级AI决策平台 - 经营解读与智能问答",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "AI Decision Platform API", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

- [ ] **Step 3: 创建基础目录结构**

```bash
cd backend
mkdir -p app/api/routes app/agent app/services app/models tests
touch app/__init__.py app/api/__init__.py app/api/routes/__init__.py
touch app/agent/__init__.py app/services/__init__.py app/models/__init__.py
touch tests/__init__.py
```

- [ ] **Step 4: 安装依赖并验证**

```bash
cd backend
pip install -r requirements.txt
python -c "from fastapi import FastAPI; print('FastAPI OK')"
python -c "from langgraph import Graph; print('LangGraph OK')"
```

- [ ] **Step 5: Commit**

```bash
git add backend/
git commit -m "feat: 搭建后端基础架构"
```

---

### Task 1.2: 创建数据模型和数据库

**Files:**
- Create: `backend/app/models/database.py`
- Create: `backend/app/models/schemas.py`
- Modify: `backend/app/api/deps.py`

- [ ] **Step 1: 创建数据库连接模块**

```python
# backend/app/models/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool
import os

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/ai_decision"
)

# 使用 NullPool 用于测试或开发环境
engine = create_engine(
    DATABASE_URL,
    poolclass=NullPool,
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """初始化数据库表"""
    from app.models import models
    Base.metadata.create_all(bind=engine)
```

- [ ] **Step 2: 创建数据模型定义**

```python
# backend/app/models/models.py
from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, Boolean, ForeignKey
from sqlalchemy.sql import func
from app.models.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    role = Column(String(50), default="viewer")
    created_at = Column(DateTime, server_default=func.now())

class DataSource(Base):
    __tablename__ = "datasources"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    type = Column(String(50), nullable=False)  # postgres, csv, api
    config = Column(JSON, nullable=False)
    enabled = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    report_type = Column(String(50), nullable=False)  # daily, weekly, monthly, custom
    content = Column(JSON)
    status = Column(String(50), default="pending")  # pending, generating, completed, failed
    scheduled_at = Column(DateTime, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

class Query(Base):
    __tablename__ = "queries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    question = Column(Text, nullable=False)
    intent = Column(String(50))  # simple_query, complex_analysis, report
    result = Column(JSON)
    tokens_used = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())
```

- [ ] **Step 3: 创建 Pydantic Schemas**

```python
# backend/app/models/schemas.py
from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime

# User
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

# DataSource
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

# Report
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

# Query
class QueryCreate(BaseModel):
    question: str

class QueryResult(BaseModel):
    answer: str
    visualization: Optional[dict] = None
    reasoning: Optional[List[str]] = None
    sources: Optional[List[dict]] = None

class QueryResponse(BaseModel):
    id: int
    question: str
    intent: str
    result: Optional[QueryResult] = None
    tokens_used: int
    created_at: datetime

    class Config:
        from_attributes = True

# Agent
class AgentRequest(BaseModel):
    question: str
    user_id: Optional[int] = None
    stream: bool = False

class AgentResponse(BaseModel):
    answer: str
    visualization: Optional[dict] = None
    reasoning: Optional[List[str]] = None
    intent: str
    tokens_used: int
```

- [ ] **Step 4: 创建依赖注入**

```python
# backend/app/api/deps.py
from typing import Generator
from sqlalchemy.orm import Session
from app.models.database import get_db

def get_database() -> Generator[Session, None, None]:
    yield from get_db()
```

- [ ] **Step 5: Commit**

```bash
git add backend/app/models/
git commit -m "feat: 添加数据模型和数据库层"
```

---

## Chunk 2: LangGraph Agent 实现

### Task 2.1: 定义 Agent Tools

**Files:**
- Create: `backend/app/agent/tools.py`

- [ ] **Step 1: 创建 Tool 基类和 SQL 查询工具**

```python
# backend/app/agent/tools.py
from typing import Any, Callable
from langchain_core.tools import tool
from sqlalchemy import text
from app.models.database import SessionLocal
import json
import pandas as pd

class BaseTool:
    """Tool 基类"""
    name: str
    description: str

    def execute(self, **kwargs) -> Any:
        raise NotImplementedError

@tool
def execute_sql(query: str) -> str:
    """
    执行 SQL 查询从 PostgreSQL 数据库获取数据。
    用于回答关于收入、用户、付费等业务指标的问题。

    Args:
        query: SQL 查询语句
    """
    db = SessionLocal()
    try:
        result = db.execute(text(query))
        columns = result.keys()
        rows = result.fetchall()

        if not rows:
            return json.dumps({"columns": [], "data": []})

        data = [dict(zip(columns, row)) for row in rows]
        return json.dumps({"columns": columns, "data": data})
    except Exception as e:
        return json.dumps({"error": str(e)})
    finally:
        db.close()

@tool
def get_table_schema(table_name: str) -> str:
    """
    获取数据库表的结构信息。
    用于了解有哪些字段可用于查询。

    Args:
        table_name: 表名
    """
    db = SessionLocal()
    try:
        query = f"""
            SELECT column_name, data_type
            FROM information_schema.columns
            WHERE table_name = '{table_name}'
        """
        result = db.execute(text(query))
        schema = [{"column": row[0], "type": row[1]} for row in result]
        return json.dumps(schema)
    except Exception as e:
        return json.dumps({"error": str(e)})
    finally:
        db.close()

@tool
def analyze_data(data: str, analysis_type: str = "summary") -> str:
    """
    分析数据并生成统计信息。

    Args:
        data: JSON 格式的数据
        analysis_type: 分析类型 (summary, trend, comparison)
    """
    import pandas as pd

    try:
        df = pd.read_json(data)

        if analysis_type == "summary":
            summary = df.describe().to_dict()
            return json.dumps(summary)
        elif analysis_type == "trend":
            # 简单的趋势分析
            numeric_cols = df.select_dtypes(include=['number']).columns
            trends = {}
            for col in numeric_cols:
                if len(df) > 1:
                    trends[col] = {
                        "change": float(df[col].iloc[-1] - df[col].iloc[0]),
                        "change_pct": float((df[col].iloc[-1] - df[col].iloc[0]) / df[col].iloc[0] * 100) if df[col].iloc[0] != 0 else 0
                    }
            return json.dumps(trends)
        else:
            return json.dumps({"error": "Unknown analysis type"})
    except Exception as e:
        return json.dumps({"error": str(e)})

# 工具列表
TOOLS = [execute_sql, get_table_schema, analyze_data]
```

- [ ] **Step 2: Commit**

```bash
git add backend/app/agent/tools.py
git commit -m "feat: 添加 Agent Tools (SQL查询、数据分析)"
```

---

### Task 2.2: 实现 Agent 节点

**Files:**
- Create: `backend/app/agent/prompts.py`
- Create: `backend/app/agent/nodes.py`

- [ ] **Step 1: 创建 Prompt 模板**

```python
# backend/app/agent/prompts.py

# 意图识别 Prompt
INTENT_ROUTER_PROMPT = """你是一个意图分类器。根据用户的问题，判断用户的意图。

可选意图:
- simple_query: 简单指标查询，如"收入是多少"、"DAU多少"
- complex_analysis: 复杂分析，需要多步推理，如"为什么收入下降"
- report: 生成报告，如"生成月度报告"

用户问题: {question}

请直接输出意图类型，不要有其他内容。"""

# 简单查询 Prompt
SIMPLE_QUERY_PROMPT = """你是一个 SQL 查询生成器。根据用户问题生成 SQL 查询语句。

已知表结构:
- daily_metrics: 日期, 收入, dau, arpu, arppu, 付费率, 新增用户, 留存率
- user_metrics: 日期, 用户类型, 活跃用户数, 付费用户数
- channel_metrics: 日期, 渠道, 收入, 新增用户, 活跃用户

用户问题: {question}

请直接输出 SQL 语句，不要有其他内容。如果无法生成 SQL，请输出"无法回答"。"""

# 复杂分析 Prompt
COMPLEX_ANALYSIS_PROMPT = """你是一个业务分析师。根据查询结果分析问题原因。

用户问题: {question}

查询结果:
{query_results}

请分析原因，给出结构化的分析结果。包含:
1. 主要原因 (main_reason)
2. 详细分析 (details) - 列表形式
3. 建议 (recommendations) - 列表形式

请以 JSON 格式输出。"""

# 结果生成 Prompt
ANSWER_GENERATION_PROMPT = """你是一个业务分析师。根据分析结果生成易懂的回复。

用户问题: {question}

分析结果:
{analysis_result}

数据详情:
{data_details}

请生成简洁、易懂的回复。包含关键数据和洞察。"""

# 报告生成 Prompt
REPORT_GENERATION_PROMPT = """你是一个经营报告生成器。根据数据生成月度经营报告。

数据:
{data}

请生成结构化的经营报告，包含:
1. 核心指标 (metrics)
2. 趋势分析 (trends)
3. 风险预警 (risks)
4. 建议 (recommendations)

请以 JSON 格式输出。"""
```

- [ ] **Step 2: 创建节点实现**

```python
# backend/app/agent/nodes.py
from typing import Dict, Any, List
from langchain_core.messages import HumanMessage, AIMessage
from langchain_deepseek import ChatDeepSeek
import json
import os
from .tools import TOOLS

# 初始化 LLM
llm = ChatDeepSeek(
    model=os.getenv("LLM_MODEL", "deepseek-chat"),
    temperature=0.7,
    api_key=os.getenv("DEEPSEEK_API_KEY")
)

# 绑定工具
llm_with_tools = llm.bind_tools(TOOLS)

def intent_router(state: Dict[str, Any]) -> Dict[str, str]:
    """意图路由节点"""
    question = state["question"]

    prompt = f"""你是一个意图分类器。根据用户的问题，判断用户的意图。

可选意图:
- simple_query: 简单指标查询，如"收入是多少"、"DAU多少"
- complex_analysis: 复杂分析，需要多步推理，如"为什么收入下降"
- report: 生成报告，如"生成月度报告"

用户问题: {question}

请直接输出意图类型，不要有其他内容。"""

    response = llm.invoke(prompt)
    intent = response.content.strip().lower()

    # 简单映射
    if "simple" in intent:
        intent = "simple_query"
    elif "complex" in intent or "分析" in question:
        intent = "complex_analysis"
    elif "报告" in question or "report" in intent:
        intent = "report"
    else:
        intent = "simple_query"

    return {"intent": intent}

def simple_query_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """简单查询节点"""
    question = state["question"]

    # 生成 SQL
    from .prompts import SIMPLE_QUERY_PROMPT
    sql_prompt = SIMPLE_QUERY_PROMPT.format(question=question)
    sql_response = llm.invoke(sql_prompt)
    sql = sql_response.content.strip()

    # 如果无法生成 SQL，返回错误
    if "无法回答" in sql:
        return {
            "answer": "抱歉，我无法理解您的问题，请您重新描述或联系管理员配置数据源。",
            "tokens_used": 0
        }

    # 执行 SQL
    from .tools import execute_sql
    try:
        result = execute_sql.invoke(sql)
        data = json.loads(result)

        if "error" in data:
            return {"answer": f"查询出错: {data['error']}", "tokens_used": 0}

        return {
            "sql": sql,
            "data": data,
            "answer": f"查询结果: 共 {len(data.get('data', []))} 条记录",
            "tokens_used": 0
        }
    except Exception as e:
        return {"answer": f"执行出错: {str(e)}", "tokens_used": 0}

def complex_analysis_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """复杂分析节点"""
    question = state["question"]

    # 第一步：收集相关数据
    from .prompts import SIMPLE_QUERY_PROMPT

    # 生成多个查询
    queries = [
        f"SELECT * FROM daily_metrics ORDER BY 日期 DESC LIMIT 30",
        f"SELECT * FROM channel_metrics ORDER BY 日期 DESC LIMIT 30"
    ]

    collected_data = []
    from .tools import execute_sql

    for sql in queries:
        try:
            result = execute_sql.invoke(sql)
            data = json.loads(result)
            collected_data.append(data)
        except:
            pass

    # 第二步：分析原因
    from .prompts import COMPLEX_ANALYSIS_PROMPT
    analysis_prompt = COMPLEX_ANALYSIS_PROMPT.format(
        question=question,
        query_results=json.dumps(collected_data)
    )

    response = llm.invoke(analysis_prompt)

    # 尝试解析 JSON
    try:
        analysis = json.loads(response.content)
    except:
        analysis = {"main_reason": response.content, "details": [], "recommendations": []}

    # 第三步：生成答案
    from .prompts import ANSWER_GENERATION_PROMPT
    answer_prompt = ANSWER_GENERATION_PROMPT.format(
        question=question,
        analysis_result=json.dumps(analysis),
        data_details=json.dumps(collected_data)
    )

    answer_response = llm.invoke(answer_prompt)

    return {
        "answer": answer_response.content,
        "analysis": analysis,
        "data": collected_data,
        "reasoning": analysis.get("details", []),
        "tokens_used": 0
    }

def report_generation_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """报告生成节点"""
    from .prompts import REPORT_GENERATION_PROMPT
    from .tools import execute_sql

    # 收集本月数据
    queries = {
        "monthly_metrics": "SELECT * FROM daily_metrics ORDER BY 日期 DESC LIMIT 30",
        "channel_data": "SELECT * FROM channel_metrics ORDER BY 日期 DESC LIMIT 30"
    }

    data = {}
    for key, sql in queries.items():
        try:
            result = execute_sql.invoke(sql)
            data[key] = json.loads(result)
        except:
            data[key] = {"data": []}

    # 生成报告
    report_prompt = REPORT_GENERATION_PROMPT.format(data=json.dumps(data))
    response = llm.invoke(report_prompt)

    try:
        report_content = json.loads(response.content)
    except:
        report_content = {"content": response.content}

    return {
        "answer": "报告已生成",
        "report": report_content,
        "tokens_used": 0
    }

def answer_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """最终答案节点"""
    return {"answer": state.get("answer", "处理完成")}
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/agent/prompts.py backend/app/agent/nodes.py
git commit -m "feat: 实现 Agent 节点 (意图路由、查询、分析、报告)"
```

---

### Task 2.3: 构建 LangGraph

**Files:**
- Create: `backend/app/agent/graph.py`

- [ ] **Step 1: 创建 LangGraph 定义**

```python
# backend/app/agent/graph.py
from typing import Dict, Any
from langgraph.graph import StateGraph, END
from .nodes import (
    intent_router,
    simple_query_node,
    complex_analysis_node,
    report_generation_node,
    answer_node
)

# 定义状态类型
class AgentState(dict):
    """Agent 状态"""
    question: str
    intent: str = "simple_query"
    sql: str = ""
    data: Any = None
    analysis: Any = None
    report: Any = None
    answer: str = ""
    reasoning: list = []
    tokens_used: int = 0

def create_agent_graph() -> StateGraph:
    """创建 Agent 图"""

    # 创建图
    workflow = StateGraph(AgentState)

    # 添加节点
    workflow.add_node("router", intent_router)
    workflow.add_node("simple_query", simple_query_node)
    workflow.add_node("complex_analysis", complex_analysis_node)
    workflow.add_node("report_generation", report_generation_node)
    workflow.add_node("answer", answer_node)

    # 设置入口
    workflow.set_entry_point("router")

    # 添加条件边
    workflow.add_conditional_edges(
        "router",
        lambda x: x["intent"],
        {
            "simple_query": "simple_query",
            "complex_analysis": "complex_analysis",
            "report": "report_generation"
        }
    )

    # 所有分支都汇聚到 answer 节点
    workflow.add_edge("simple_query", "answer")
    workflow.add_edge("complex_analysis", "answer")
    workflow.add_edge("report_generation", "answer")

    # 结束
    workflow.add_edge("answer", END)

    return workflow.compile()

# 创建全局 graph 实例
agent_graph = create_agent_graph()

def run_agent(question: str) -> Dict[str, Any]:
    """运行 Agent"""
    initial_state = {"question": question}
    result = agent_graph.invoke(initial_state)
    return result
```

- [ ] **Step 2: Commit**

```bash
git add backend/app/agent/graph.py
git commit -m "feat: 构建 LangGraph Agent 工作流"
```

---

## Chunk 3: API 接口实现

### Task 3.1: 智能问答 API

**Files:**
- Create: `backend/app/api/routes/query.py`

- [ ] **Step 1: 创建问答 API**

```python
# backend/app/api/routes/query.py
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import Generator
import json

from app.models.schemas import AgentRequest, AgentResponse, QueryResult
from app.models.database import get_db
from app.models.models import Query
from app.agent.graph import run_agent

router = APIRouter(prefix="/api", tags=["query"])

def generate_response(request: AgentRequest, db: Session) -> Generator[str, None, None]:
    """流式响应生成器"""
    try:
        # 运行 Agent
        result = run_agent(request.question)

        # 保存查询记录
        query = Query(
            question=request.question,
            intent=result.get("intent", "unknown"),
            result={
                "answer": result.get("answer", ""),
                "visualization": result.get("data"),
                "reasoning": result.get("reasoning", [])
            },
            tokens_used=result.get("tokens_used", 0),
            user_id=request.user_id
        )
        db.add(query)
        db.commit()
        db.refresh(query)

        # 流式输出
        answer = result.get("answer", "")

        # SSE 格式
        yield "data: " + json.dumps({"type": "start"}) + "\n\n"

        for chunk in answer.split("\n"):
            if chunk:
                yield "data: " + json.dumps({"type": "chunk", "content": chunk}) + "\n\n"

        yield "data: " + json.dumps({
            "type": "end",
            "query_id": query.id,
            "intent": result.get("intent", "unknown")
        }) + "\n\n"

    except Exception as e:
        yield "data: " + json.dumps({"type": "error", "message": str(e)}) + "\n\n"

@router.post("/query")
async def create_query(
    request: AgentRequest,
    db: Session = Depends(get_db)
) -> AgentResponse:
    """智能问答 - 非流式"""

    # 运行 Agent
    result = run_agent(request.question)

    # 保存查询记录
    query = Query(
        question=request.question,
        intent=result.get("intent", "unknown"),
        result={
            "answer": result.get("answer", ""),
            "visualization": result.get("data"),
            "reasoning": result.get("reasoning", [])
        },
        tokens_used=result.get("tokens_used", 0),
        user_id=request.user_id
    )
    db.add(query)
    db.commit()
    db.refresh(query)

    return AgentResponse(
        id=query.id,
        question=query.question,
        intent=query.intent or "unknown",
        result=QueryResult(
            answer=result.get("answer", ""),
            visualization=result.get("data"),
            reasoning=result.get("reasoning", [])
        ),
        tokens_used=query.tokens_used or 0,
        created_at=query.created_at
    )

@router.post("/query/stream")
async def stream_query(
    request: AgentRequest,
    db: Session = Depends(get_db)
):
    """智能问答 - 流式响应"""

    return StreamingResponse(
        generate_response(request, db),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
```

- [ ] **Step 2: 注册路由到 main.py**

```python
# backend/main.py 添加
from app.api.routes import query

app.include_router(query.router)
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/api/routes/query.py backend/main.py
git commit -m "feat: 添加智能问答 API (支持流式响应)"
```

---

### Task 3.2: 报告管理 API

**Files:**
- Create: `backend/app/api/routes/report.py`

- [ ] **Step 1: 创建报告 API**

```python
# backend/app/api/routes/report.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.models.schemas import Report, ReportCreate, ReportUpdate
from app.models.database import get_db
from app.models.models import Report as ReportModel

router = APIRouter(prefix="/api/reports", tags=["reports"])

@router.get("", response_model=List[Report])
async def get_reports(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """获取报告列表"""
    reports = db.query(ReportModel).offset(skip).limit(limit).all()
    return reports

@router.post("", response_model=Report)
async def create_report(
    report: ReportCreate,
    db: Session = Depends(get_db)
):
    """创建新报告"""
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
async def get_report(
    report_id: int,
    db: Session = Depends(get_db)
):
    """获取报告详情"""
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report

@router.patch("/{report_id}", response_model=Report)
async def update_report(
    report_id: int,
    report_update: ReportUpdate,
    db: Session = Depends(get_db)
):
    """更新报告"""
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
async def generate_report(
    report_id: int,
    db: Session = Depends(get_db)
):
    """触发生成报告"""
    report = db.query(ReportModel).filter(ReportModel.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    # 更新状态
    report.status = "generating"
    db.commit()

    # TODO: 调用 Agent 生成报告
    # 这里简化处理
    report.status = "completed"
    report.content = {
        "metrics": {"revenue": 850000, "dau": 450000},
        "trends": "收入环比下降5.2%",
        "risks": ["次留率下降", "A服务器活跃度下滑"],
        "recommendations": ["排查付费转化漏斗", "增加新用户激励"]
    }
    db.commit()

    return {"status": "completed", "report_id": report_id}
```

- [ ] **Step 2: 注册路由**

```python
# backend/main.py 添加
from app.api.routes import report

app.include_router(report.router)
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/api/routes/report.py backend/main.py
git commit -m "feat: 添加报告管理 API"
```

---

### Task 3.3: 数据源管理 API

**Files:**
- Create: `backend/app/api/routes/datasource.py`

- [ ] **Step 1: 创建数据源 API**

```python
# backend/app/api/routes/datasource.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.models.schemas import DataSource, DataSourceCreate
from app.models.database import get_db
from app.models.models import DataSource as DataSourceModel

router = APIRouter(prefix="/api/datasources", tags=["datasources"])

@router.get("", response_model=List[DataSource])
async def get_datasources(
    db: Session = Depends(get_db)
):
    """获取数据源列表"""
    datasources = db.query(DataSourceModel).all()
    return datasources

@router.post("", response_model=DataSource)
async def create_datasource(
    datasource: DataSourceCreate,
    db: Session = Depends(get_db)
):
    """创建数据源"""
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
async def delete_datasource(
    datasource_id: int,
    db: Session = Depends(get_db)
):
    """删除数据源"""
    datasource = db.query(DataSourceModel).filter(
        DataSourceModel.id == datasource_id
    ).first()

    if not datasource:
        raise HTTPException(status_code=404, detail="DataSource not found")

    db.delete(datasource)
    db.commit()

    return {"status": "deleted", "id": datasource_id}
```

- [ ] **Step 2: 注册路由**

```python
# backend/main.py 添加
from app.api.routes import datasource

app.include_router(datasource.router)
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/api/routes/datasource.py backend/main.py
git commit -m "feat: 添加数据源管理 API"
```

---

## Chunk 4: 前端实现

### Task 4.1: 创建 Next.js 项目

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/next.config.js`
- Create: `frontend/tsconfig.json`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "ai-decision-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "echarts": "^5.5.0",
    "echarts-for-react": "^3.0.2",
    "axios": "^1.6.7",
    "dayjs": "^1.11.10"
  },
  "devDependencies": {
    "@types/node": "^20.11.16",
    "@types/react": "^18.2.52",
    "@types/react-dom": "^18.2.18",
    "typescript": "^5.3.3"
  }
}
```

- [ ] **Step 2: 创建 next.config.js**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/:path*'
      }
    ]
  }
}

module.exports = nextConfig
```

- [ ] **Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": }
    ],
    "paths": {
 "next"
           "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: 安装依赖**

```bash
cd frontend
npm install
```

- [ ] **Step 5: Commit**

```bash
git add frontend/package.json frontend/next.config.js frontend/tsconfig.json
git commit -m "feat: 搭建 Next.js 前端项目"
```

---

### Task 4.2: 创建前端页面和组件

**Files:**
- Create: `frontend/app/layout.tsx`
- Create: `frontend/app/page.tsx`
- Create: `frontend/app/query/page.tsx`
- Create: `frontend/app/reports/page.tsx`
- Create: `frontend/components/Chart.tsx`
- Create: `frontend/components/QueryPanel.tsx`
- Create: `frontend/lib/api.ts`

- [ ] **Step 1: 创建 API 封装**

```typescript
// frontend/lib/api.ts
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
})

export interface QueryRequest {
  question: string
  stream?: boolean
}

export interface QueryResponse {
  id: number
  question: string
  intent: string
  result: {
    answer: string
    visualization?: any
    reasoning?: string[]
  }
  tokens_used: number
}

export const queryApi = {
  ask: (data: QueryRequest) => api.post<QueryResponse>('/query', data),
  askStream: (data: QueryRequest) => {
    return new EventSource(`/api/query/stream?question=${encodeURIComponent(data.question)}`)
  }
}

export const reportsApi = {
  list: () => api.get('/reports'),
  get: (id: number) => api.get(`/reports/${id}`),
  create: (data: any) => api.post('/reports', data),
  generate: (id: number) => api.post(`/reports/${id}/generate`)
}

export const datasourcesApi = {
  list: () => api.get('/datasources'),
  create: (data: any) => api.post('/datasources', data)
}
```

- [ ] **Step 2: 创建 ECharts 图表组件**

```typescript
// frontend/components/Chart.tsx
'use client'

import React, { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface ChartProps {
  options: echarts.EChartsOption
  height?: number | string
}

export default function Chart({ options, height = 400 }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    chartInstance.current = echarts.init(chartRef.current)

    return () => {
      chartInstance.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (!chartInstance.current) return
    chartInstance.current.setOption(options)
  }, [options])

  return <div ref={chartRef} style={{ width: '100%', height }} />
}
```

- [ ] **Step 3: 创建问答面板组件**

```typescript
// frontend/components/QueryPanel.tsx
'use client'

import { useState } from 'react'
import { queryApi } from '@/lib/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function QueryPanel() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!question.trim() || loading) return

    const userMessage: Message = { role: 'user', content: question }
    setMessages(prev => [...prev, userMessage])
    setQuestion('')
    setLoading(true)

    try {
      const response = await queryApi.ask({ question })
      const aiMessage: Message = {
        role: 'assistant',
        content: response.data.result.answer
      }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '抱歉，发生了错误，请稍后重试。'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="query-panel">
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="avatar">{msg.role === 'user' ? '👤' : '🤖'}</div>
            <div className="content">{msg.content}</div>
          </div>
        ))}
        {loading && <div className="loading">AI 正在思考...</div>}
      </div>

      <div className="input-area">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="请输入您的问题，如：为什么收入下降了？"
          disabled={loading}
        />
        <button onClick={handleSubmit} disabled={loading || !question.trim()}>
          发送
        </button>
      </div>

      <style jsx>{`
        .query-panel { display: flex; flex-direction: column; height: 100%; }
        .messages { flex: 1; overflow-y: auto; padding: 16px; }
        .message { display: flex; gap: 12px; margin-bottom: 16px; }
        .message.user { flex-direction: row-reverse; }
        .avatar { font-size: 24px; }
        .content {
          background: #f5f5f5; padding: 12px 16px; border-radius: 8px;
          max-width: 70%; white-space: pre-wrap;
        }
        .message.assistant .content { background: #e3f2fd; }
        .input-area { display: flex; gap: 8px; padding: 16px; border-top: 1px solid #eee; }
        input { flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 8px; }
        button { padding: 12px 24px; background: #1976d2; color: white;
          border: none; border-radius: 8px; cursor: pointer; }
        button:disabled { background: #ccc; }
        .loading { color: #666; font-style: italic; }
      `}</style>
    </div>
  )
}
```

- [ ] **Step 4: 创建首页（经营概览）**

```typescript
// frontend/app/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Chart from '@/components/Chart'

export default function Home() {
  const [metrics, setMetrics] = useState<any>(null)

  useEffect(() => {
    // 模拟数据
    setMetrics({
      revenue: { current: 850000, change: -5.2, trend: 'down' },
      dau: { current: 450000, change: -3.1, trend: 'down' },
      arppu: { current: 128, change: 2.1, trend: 'up' },
      payRate: { current: 3.2, change: -0.5, trend: 'down' }
    })
  }, [])

  const chartOption = {
    title: { text: '收入趋势' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
    yAxis: { type: 'value', name: '收入(万元)' },
    series: [{
      data: [820, 932, 901, 934, 890, 850],
      type: 'line',
      smooth: true,
      areaStyle: { opacity: 0.3 }
    }]
  }

  return (
    <div className="home">
      <header>
        <h1>🎮 AI 决策平台</h1>
        <nav>
          <Link href="/">经营概览</Link>
          <Link href="/query">智能问答</Link>
          <Link href="/reports">报告管理</Link>
        </nav>
      </header>

      <main>
        <section className="metrics">
          <div className="metric-card">
            <h3>本月收入</h3>
            <p className="value">850万</p>
            <p className="change down">↓ 5.2%</p>
          </div>
          <div className="metric-card">
            <h3>DAU</h3>
            <p className="value">45万</p>
            <p className="change down">↓ 3.1%</p>
          </div>
          <div className="metric-card">
            <h3>ARPPU</h3>
            <p className="value">128元</p>
            <p className="change up">↑ 2.1%</p>
          </div>
          <div className="metric-card">
            <h3>付费率</h3>
            <p className="value">3.2%</p>
            <p className="change down">↓ 0.5%</p>
          </div>
        </section>

        <section className="chart-section">
          <h2>收入趋势</h2>
          <Chart options={chartOption} height={300} />
        </section>

        <section className="ai-insight">
          <h2>🤖 AI 智能解读</h2>
          <div className="insight-content">
            <p>本月收入环比下降5.2%，主要受以下因素影响：</p>
            <ul>
              <li>付费用户数环比下降5%（主因）</li>
              <li>ARPPU小幅下降2.1%</li>
              <li>新增用户同比增速放缓</li>
            </ul>
            <p className="warning">⚠️ 风险预警：次留率下降至32%，低于行业均值35%</p>
          </div>
        </section>
      </main>

      <style jsx>{`
        .home { min-height: 100vh; background: #f8f9fa; }
        header { background: white; padding: 16px 32px;
          display: flex; justify-content: space-between; align-items: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        nav { display: flex; gap: 24px; }
        nav a { color: #333; text-decoration: none; padding: 8px 16px;
          border-radius: 4px; }
        nav a:hover { background: #f5f5f5; }
        main { padding: 32px; max-width: 1400px; margin: 0 auto; }
        .metrics { display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 24px; margin-bottom: 32px; }
        .metric-card { background: white; padding: 24px; border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .metric-card h3 { margin: 0 0 8px; color: #666; font-size: 14px; }
        .value { font-size: 32px; font-weight: bold; margin: 0; }
        .change { margin: 8px 0 0; font-size: 14px; }
        .change.up { color: #4caf50; }
        .change.down { color: #f44336; }
        .chart-section { background: white; padding: 24px; border-radius: 12px;
          margin-bottom: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .ai-insight { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 24px; border-radius: 12px; color: white; }
        .insight-content { background: rgba(255,255,255,0.1);
          padding: 20px; border-radius: 8px; margin-top: 16px; }
        .warning { background: rgba(255,193,7,0.2); padding: 12px;
          border-radius: 8px; margin-top: 16px; }
      `}</style>
    </div>
  )
}
```

- [ ] **Step 5: 创建智能问答页面**

```typescript
// frontend/app/query/page.tsx
'use client'

import QueryPanel from '@/components/QueryPanel'

export default function QueryPage() {
  return (
    <div className="query-page">
      <header>
        <h1>💬 智能问答</h1>
      </header>
      <main>
        <QueryPanel />
      </main>
      <style jsx>{`
        .query-page { height: 100vh; display: flex; flex-direction: column; }
        header { background: white; padding: 16px 32px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        main { flex: 1; overflow: hidden; }
      `}</style>
    </div>
  )
}
```

- [ ] **Step 6: 创建报告管理页面**

```typescript
// frontend/app/reports/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { reportsApi } from '@/lib/api'

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      const response = await reportsApi.list()
      setReports(response.data)
    } catch (error) {
      console.error('Failed to load reports:', error)
    }
  }

  const handleGenerate = async (id: number) => {
    try {
      await reportsApi.generate(id)
      loadReports()
    } catch (error) {
      console.error('Failed to generate report:', error)
    }
  }

  return (
    <div className="reports-page">
      <header>
        <h1>📊 报告管理</h1>
        <button className="create-btn">+ 新建报告</button>
      </header>
      <main>
        <div className="reports-list">
          {reports.map(report => (
            <div key={report.id} className="report-card">
              <h3>{report.title}</h3>
              <p>类型: {report.report_type}</p>
              <p>状态: <span className={`status ${report.status}`}>{report.status}</span></p>
              <button onClick={() => handleGenerate(report.id)}>生成</button>
            </div>
          ))}
          {reports.length === 0 && <p className="empty">暂无报告，点击上方按钮创建</p>}
        </div>
      </main>
      <style jsx>{`
        .reports-page { min-height: 100vh; background: #f8f9fa; }
        header { background: white; padding: 16px 32px;
          display: flex; justify-content: space-between; align-items: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .create-btn { padding: 10px 20px; background: #1976d2; color: white;
          border: none; border-radius: 8px; cursor: pointer; }
        main { padding: 32px; max-width: 1200px; margin: 0 auto; }
        .reports-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .report-card { background: white; padding: 24px; border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .status.pending { color: #ff9800; }
        .status.completed { color: #4caf50; }
        .status.failed { color: #f44336; }
        .empty { text-align: center; color: #999; grid-column: 1/-1; }
      `}</style>
    </div>
  )
}
```

- [ ] **Step 7: Commit**

```bash
git add frontend/app/ frontend/components/ frontend/lib/
git commit -m "feat: 实现前端页面和组件"
```

---

## Chunk 5: Docker 和部署

### Task 5.1: 创建 Docker Compose

**Files:**
- Create: `docker-compose.yml`

- [ ] **Step 1: 创建 docker-compose.yml**

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    container_name: ai-decision-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: ai_decision
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: ai-decision-backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@postgres:5432/ai_decision
      - DEEPSEEK_API_KEY=${DEEPSEEK_API_KEY}
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - ./backend:/app

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: ai-decision-frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  postgres_data:
```

- [ ] **Step 2: 创建 backend Dockerfile**

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

- [ ] **Step 3: 创建 frontend Dockerfile**

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

- [ ] **Step 4: Commit**

```bash
git add docker-compose.yml backend/Dockerfile frontend/Dockerfile
git commit -m "feat: 添加 Docker 配置"
```

---

## Chunk 6: 集成测试

### Task 6.1: 验证系统

- [ ] **Step 1: 启动服务**

```bash
# 方式一：Docker Compose
docker-compose up -d

# 方式二：本地开发
# 终端1: cd backend && uvicorn main:app --reload
# 终端2: cd frontend && npm run dev
```

- [ ] **Step 2: 测试健康检查**

```bash
curl http://localhost:8000/api/health
# 预期: {"status":"healthy"}
```

- [ ] **Step 3: 测试智能问答**

```bash
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{"question": "本月收入是多少？"}'
```

- [ ] **Step 4: 测试前端**

```bash
# 打开浏览器访问
open http://localhost:3000
```

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: 完成 AI 决策平台 v1.0"
```

---

## 验收标准

- [ ] Agent 能正确路由简单查询和复杂分析
- [ ] 简单查询响应时间 < 3秒
- [ ] 复杂分析能展示推理过程
- [ ] 报告能手动触发生成
- [ ] 前端页面完整，数据可视化正常
- [ ] Docker Compose 能正常启动所有服务
