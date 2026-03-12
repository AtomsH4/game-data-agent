# AI 决策模拟 - 实现计划

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 AI 决策模拟功能，支持决策沙盘推演、预测分析和历史记录管理

**Architecture:** 基于 FastAPI 后端 + Next.js 前端，采用规则引擎 + LLM 增强架构

**Tech Stack:** Python/FastAPI, LangGraph, DeepSeek LLM, Next.js/React

---

## 项目结构

```
backend/
├── app/
│   ├── api/routes/
│   │   ├── simulation.py      # 决策模拟 API (新增)
│   │   └── __init__.py
│   ├── services/
│   │   ├── simulation_service.py  # 模拟引擎服务 (新增)
│   │   └── __init__.py
│   ├── simulation/            # 新增模块
│   │   ├── __init__.py
│   │   ├── engine.py          # 规则引擎
│   │   ├── templates.py      # 模板定义
│   │   └── llmEnhancer.py    # LLM 增强层
│   ├── models/
│   │   ├── schemas.py        # 扩展 Pydantic 模型
│   │   └── models.py         # 扩展 SQLAlchemy 模型
│   └── main.py               # 注册路由
├── requirements.txt
frontend/
├── app/
│   ├── simulate/              # 决策模拟页面 (新增)
│   │   ├── page.tsx
│   │   └── components/
│   │       ├── TemplateSelector.tsx
│   │       ├── ParameterForm.tsx
│   │       ├── SimulationResult.tsx
│   │       ├── HistoryList.tsx
│   │       └── ResultChart.tsx
│   ├── layout.tsx            # 添加导航项
│   └── lib/api.ts           # 添加 API 调用
└── components/               # 共享组件
```

---

## Chunk 1: 后端 - 数据模型与 Schemas

### Task 1: 扩展 SQLAlchemy 模型

**Files:**
- Modify: `backend/app/models/models.py`

- [ ] **Step 1: 添加 Simulation 模型**

```python
class Simulation(Base):
    __tablename__ = "simulations"

    id = Column(String(50), primary_key=True)  # 格式: sim_时间戳
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    template_id = Column(String(50), nullable=False)
    parameters = Column(JSON, nullable=False)
    decision_description = Column(Text)
    result = Column(JSON, nullable=False)
    confidence_level = Column(String(20), nullable=False)
    confidence_score = Column(Integer)
    risk_level = Column(String(20), nullable=False)
    created_at = Column(DateTime, server_default=func.now())
```

- [ ] **Step 2: Commit**

```bash
git add backend/app/models/models.py
git commit -m "feat(simulation): add Simulation model"
```

### Task 2: 扩展 Pydantic Schemas

**Files:**
- Modify: `backend/app/models/schemas.py`

- [ ] **Step 1: 添加 Simulation 相关 Schemas**

```python
# 模板参数定义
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

# 模拟请求/响应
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

class SimulationResult(BaseModel):
    predictions: SimulationPrediction
    analysis: SimulationAnalysis
    confidence: SimulationConfidence
    risk_level: SimulationRiskLevel

class SimulationResponse(BaseModel):
    id: str
    decision: SimulationDecision
    result: SimulationResult
    created_at: datetime
    class Config:
        from_attributes = True

class SimulationListItem(BaseModel):
    id: str
    template_name: str
    decision_summary: str
    risk_level: str
    confidence_level: str
    created_at: datetime
    class Config:
        from_attributes = True
```

- [ ] **Step 2: Commit**

```bash
git add backend/app/models/schemas.py
git commit -m "feat(simulation): add Pydantic schemas"
```

---

## Chunk 2: 后端 - 规则引擎与模拟服务

### Task 3: 创建规则引擎

**Files:**
- Create: `backend/app/simulation/__init__.py`
- Create: `backend/app/simulation/templates.py`
- Create: `backend/app/simulation/engine.py`

- [ ] **Step 1: 创建 simulation 模块**

```python
# backend/app/simulation/__init__.py
from .engine import SimulationEngine

__all__ = ["SimulationEngine"]
```

```python
# backend/app/simulation/templates.py
"""决策模板定义"""

TEMPLATES = {
    "retention_activity": {
        "id": "retention_activity",
        "name": "留存活动",
        "description": "通过各类活动提升用户留存",
        "parameters": [
            {"name": "activity_type", "type": "select", "label": "活动类型",
             "options": ["签到活动", "任务系统", "排行榜", "限时活动"], "required": True},
            {"name": "reward_level", "type": "select", "label": "奖励力度",
             "options": ["低", "中低", "中等", "中高", "高"], "required": True},
            {"name": "duration_days", "type": "select", "label": "持续时间",
             "options": ["3", "7", "14", "30"], "required": True},
            {"name": "target_user", "type": "select", "label": "目标用户",
             "options": ["全用户", "新用户", "活跃用户", "流失预警用户"], "required": True},
            {"name": "budget", "type": "select", "label": "预算范围",
             "options": ["1万以下", "1-5万", "5-10万", "10万以上"], "required": False}
        ],
        "output_metrics": ["次日留存", "七日留存", "DAU", "付费率"]
    },
    "onboarding_optimization": {
        "id": "onboarding_optimization",
        "name": "新手引导优化",
        "description": "优化新手引导流程，提升初期付费转化",
        "parameters": [
            {"name": "optimization_point", "type": "select", "label": "优化点",
             "options": ["流程简化", "奖励前置", "目标明确", "情感连接"], "required": True},
            {"name": "change_scope", "type": "select", "label": "改动范围",
             "options": ["小幅优化", "中等改动", "大幅改版"], "required": True},
            {"name": "target_user", "type": "select", "label": "目标用户",
             "options": ["新增用户", "回流用户"], "required": True}
        ],
        "output_metrics": ["首日付费转化率", "七日留存率", "平均付费金额", "用户完成率"]
    },
    "monetization_activity": {
        "id": "monetization_activity",
        "name": "付费活动",
        "description": "通过各类付费活动提升收入",
        "parameters": [
            {"name": "activity_type", "type": "select", "label": "活动类型",
             "options": ["限时折扣", "礼包直购", "抽奖活动", "月卡周卡"], "required": True},
            {"name": "discount_level", "type": "select", "label": "折扣力度",
             "options": ["9折", "8折", "7折", "6折及以下"], "required": True},
            {"name": "target_payment_point", "type": "select", "label": "目标付费点",
             "options": ["首充", "礼包", "抽卡", "订阅"], "required": True},
            {"name": "target_user", "type": "select", "label": "目标用户",
             "options": ["全部付费用户", "大R", "中R", "小R", "潜在付费用户"], "required": True}
        ],
        "output_metrics": ["ARPPU", "付费率", "总收入", "付费用户数"]
    },
    "feature_launch": {
        "id": "feature_launch",
        "name": "功能上线",
        "description": "新功能发布的效果预测",
        "parameters": [
            {"name": "feature_type", "type": "select", "label": "功能类型",
             "options": ["社交功能", "战斗系统", "养成系统", "商业化功能"], "required": True},
            {"name": "promotion_level", "type": "select", "label": "推广力度",
             "options": ["轻度推广", "中度推广", "全量推广"], "required": True},
            {"name": "expected_impact", "type": "select", "label": "预期影响",
             "options": ["提升留存", "提升付费", "提升活跃", "综合"], "required": True}
        ],
        "output_metrics": ["DAU", "留存率", "付费率", "使用时长"]
    }
}
```

- [ ] **Step 2: 创建规则引擎**

```python
# backend/app/simulation/engine.py
"""规则引擎 - 基于行业经验的预测计算"""
import yaml
from datetime import datetime
import uuid

# 经验系数定义
REWARD_LEVEL_COEFFICIENTS = {
    "低": 0.8, "中低": 0.9, "中等": 1.0, "中高": 1.2, "高": 1.3
}

ACTIVITY_TYPE_COEFFICIENTS = {
    "签到活动": 1.0, "任务系统": 1.1, "排行榜": 1.2, "限时活动": 1.15,
    "限时折扣": 1.1, "礼包直购": 1.0, "抽奖活动": 1.3, "月卡周卡": 1.15
}

USER_SEGMENT_COEFFICIENTS = {
    "全用户": 1.0, "新用户": 1.3, "活跃用户": 1.0, "流失预警用户": 0.8,
    "回流用户": 1.1, "全部付费用户": 1.0, "大R": 1.2, "中R": 1.0,
    "小R": 0.9, "潜在付费用户": 1.1, "新增用户": 1.2
}

CHANGE_SCOPE_COEFFICIENTS = {
    "小幅优化": 0.8, "中等改动": 1.0, "大幅改版": 1.3
}

PROMOTION_LEVEL_COEFFICIENTS = {
    "轻度推广": 0.8, "中度推广": 1.0, "全量推广": 1.3
}

# 基础预测值（行业平均值）
BASE_PREDICTIONS = {
    "retention_activity": {
        "次日留存": {"base": 2.0, "unit": "%"},
        "七日留存": {"base": 1.0, "unit": "%"},
        "DAU": {"base": 1.5, "unit": "%"},
        "付费率": {"base": 0.1, "unit": "%"}
    },
    "onboarding_optimization": {
        "首日付费转化率": {"base": 0.5, "unit": "%"},
        "七日留存率": {"base": 1.5, "unit": "%"},
        "平均付费金额": {"base": 10, "unit": "元"},
        "用户完成率": {"base": 5, "unit": "%"}
    },
    "monetization_activity": {
        "ARPPU": {"base": 5, "unit": "%"},
        "付费率": {"base": 0.2, "unit": "%"},
        "总收入": {"base": 8, "unit": "%"},
        "付费用户数": {"base": 3, "unit": "%"}
    },
    "feature_launch": {
        "DAU": {"base": 2, "unit": "%"},
        "留存率": {"base": 1.0, "unit": "%"},
        "付费率": {"base": 0.1, "unit": "%"},
        "使用时长": {"base": 5, "unit": "%"}
    }
}

class SimulationEngine:
    """规则引擎 - 计算预测值"""

    def __init__(self):
        self.reward_coeffs = REWARD_LEVEL_COEFFICIENTS
        self.activity_coeffs = ACTIVITY_TYPE_COEFFICIENTS
        self.user_coeffs = USER_SEGMENT_COEFFICIENTS
        self.change_coeffs = CHANGE_SCOPE_COEFFICIENTS
        self.promotion_coeffs = PROMOTION_LEVEL_COEFFICIENTS

    def calculate(self, template_id: str, parameters: dict) -> dict:
        """计算预测结果"""
        if template_id == "retention_activity":
            return self._calculate_retention(parameters)
        elif template_id == "onboarding_optimization":
            return self._calculate_onboarding(parameters)
        elif template_id == "monetization_activity":
            return self._calculate_monetization(parameters)
        elif template_id == "feature_launch":
            return self._calculate_feature(parameters)
        else:
            raise ValueError(f"Unknown template: {template_id}")

    def _calculate_retention(self, params: dict) -> dict:
        """计算留存活动预测"""
        reward = params.get("reward_level", "中等")
        activity = params.get("activity_type", "签到活动")
        target = params.get("target_user", "全用户")
        duration = int(params.get("duration_days", 7))

        # 计算综合系数
        coeff = (
            self.reward_coeffs.get(reward, 1.0) *
            self.activity_coeffs.get(activity, 1.0) *
            self.user_coeffs.get(target, 1.0)
        )

        # 持续时间调整
        duration_factor = 1.0 if duration <= 7 else (1.1 if duration <= 14 else 1.2)

        base_preds = BASE_PREDICTIONS["retention_activity"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff * duration_factor, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(reward, activity, target)
            })

        # 估算成本
        budget = params.get("budget", "1-5万")
        cost_map = {"1万以下": "5千-1万", "1-5万": "1-5万", "5-10万": "5-10万", "10万以上": "10万+"}
        estimated_cost = cost_map.get(budget, "1-5万")

        return {
            "metrics": metrics,
            "estimated_cost": estimated_cost,
            "roi": "预计 ROI: 1:2.5"
        }

    def _calculate_onboarding(self, params: dict) -> dict:
        """计算新手引导优化预测"""
        point = params.get("optimization_point", "流程简化")
        scope = params.get("change_scope", "中等改动")
        target = params.get("target_user", "新增用户")

        coeff = self.change_coeffs.get(scope, 1.0) * self.user_coeffs.get(target, 1.0)

        base_preds = BASE_PREDICTIONS["onboarding_optimization"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(None, point, target)
            })

        return {"metrics": metrics}

    def _calculate_monetization(self, params: dict) -> dict:
        """计算付费活动预测"""
        activity = params.get("activity_type", "限时折扣")
        discount = params.get("discount_level", "8折")
        target = params.get("target_user", "全部付费用户")

        # 折扣系数
        discount_map = {"9折": 0.8, "8折": 1.0, "7折": 1.2, "6折及以下": 1.5}
        discount_coeff = discount_map.get(discount, 1.0)

        coeff = self.activity_coeffs.get(activity, 1.0) * discount_coeff * self.user_coeffs.get(target, 1.0)

        base_preds = BASE_PREDICTIONS["monetization_activity"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(discount, activity, target)
            })

        return {"metrics": metrics}

    def _calculate_feature(self, params: dict) -> dict:
        """计算功能上线预测"""
        feature = params.get("feature_type", "社交功能")
        promotion = params.get("promotion_level", "中度推广")
        impact = params.get("expected_impact", "综合")

        coeff = self.promotion_coeffs.get(promotion, 1.0)

        base_preds = BASE_PREDICTIONS["feature_launch"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(None, feature, promotion)
            })

        return {"metrics": metrics}

    def _get_current_value(self, metric_name: str) -> str:
        """获取当前指标值（模拟数据）"""
        current_values = {
            "次日留存": "35%", "七日留存": "15%", "DAU": "50万", "付费率": "3.2%",
            "首日付费转化率": "2.5%", "七日留存率": "18%", "平均付费金额": "68元", "用户完成率": "45%",
            "ARPPU": "128元", "总收入": "850万", "付费用户数": "1.6万",
            "留存率": "35%", "使用时长": "45分钟"
        }
        return current_values.get(metric_name, "N/A")

    def _get_confidence(self, param1, param2, param3) -> str:
        """计算置信度"""
        # 简化逻辑：基于参数确定性判断
        known_params = sum([1 for p in [param1, param2, param3] if p is not None])
        if known_params >= 3:
            return "高"
        elif known_params == 2:
            return "中"
        else:
            return "低"
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/simulation/
git commit -m "feat(simulation): add rule engine and templates"
```

### Task 4: 创建模拟服务与 LLM 增强层

**Files:**
- Create: `backend/app/simulation/llmEnhancer.py`
- Create: `backend/app/services/simulation_service.py`

- [ ] **Step 1: 创建 LLM 增强层**

```python
# backend/app/simulation/llmEnhancer.py
"""LLM 增强层 - 分析、风险评估、置信度评估"""
import os
from typing import Optional

try:
    from langchain_openai import ChatOpenAI
    from langchain.prompts import PromptTemplate
    LLM_AVAILABLE = True
except ImportError:
    LLM_AVAILABLE = False

ANALYSIS_PROMPT = PromptTemplate.from_template("""
你是一位资深的游戏运营分析师。根据以下决策方案和预测结果，提供专业的分析意见。

决策方案：
- 模板：{template_name}
- 参数：{parameters}
- 描述：{description}

预测结果：
{predictions}

请提供以下分析：
1. 预测依据（basis）：基于什么给出这个预测
2. 正面因素（positive_factors）：有哪些有利的因素
3. 风险因素（risk_factors）：有哪些潜在风险
4. 建议（recommendations）：有什么可操作的建议

请用中文回复，JSON 格式：
{{
    "basis": "...",
    "positive_factors": ["...", "..."],
    "risk_factors": ["...", "..."],
    "recommendations": ["...", "..."]
}}
""")

RISK_ASSESSMENT_PROMPT = PromptTemplate.from_template("""
评估以下决策方案的风险等级。

决策方案：
- 模板：{template_name}
- 参数：{parameters}

风险等级选项：极低、低、中低、中、高、极高

请评估并给出：
1. risk_level：风险等级
2. description：风险描述

请用中文回复，JSON 格式：
{{
    "risk_level": "...",
    "description": "..."
}}
""")

class LLMEnhancer:
    """LLM 增强层"""

    def __init__(self):
        api_key = os.getenv("DEEPSEEK_API_KEY") or os.getenv("OPENAI_API_KEY")
        base_url = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com/v1")

        if LLM_AVAILABLE and api_key:
            self.llm = ChatOpenAI(
                model="deepseek-chat",
                api_key=api_key,
                base_url=base_url,
                temperature=0.7
            )
            self.enabled = True
        else:
            self.enabled = False

    def generate_analysis(self, template_name: str, parameters: dict, description: str, predictions: dict) -> dict:
        """生成分析文字"""
        if not self.enabled:
            return self._default_analysis(template_name)

        try:
            prompt = ANALYSIS_PROMPT.format(
                template_name=template_name,
                parameters=parameters,
                description=description or "无",
                predictions=predictions
            )
            response = self.llm.invoke(prompt)
            import json
            # 尝试解析 JSON
            content = response.content
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            elif "```" in content:
                content = content.split("```")[1].split("```")[0]
            return json.loads(content.strip())
        except Exception:
            return self._default_analysis(template_name)

    def assess_risk(self, template_name: str, parameters: dict) -> dict:
        """评估风险等级"""
        if not self.enabled:
            return self._default_risk(parameters)

        try:
            prompt = RISK_ASSESSMENT_PROMPT.format(
                template_name=template_name,
                parameters=parameters
            )
            response = self.llm.invoke(prompt)
            import json
            content = response.content
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            elif "```" in content:
                content = content.split("```")[1].split("```")[0]
            return json.loads(content.strip())
        except Exception:
            return self._default_risk(parameters)

    def assess_confidence(self, template_name: str, parameters: dict) -> dict:
        """评估置信度"""
        # 基于参数完整性评估
        param_count = len([v for v in parameters.values() if v])
        score = min(95, 50 + param_count * 10)

        if score >= 85:
            level = "高"
        elif score >= 70:
            level = "中高"
        elif score >= 50:
            level = "中"
        elif score >= 30:
            level = "低"
        else:
            level = "极低"

        factors = []
        if param_count >= 4:
            factors.append("参数填写完整，数据可预测性高")
        if param_count >= 3:
            factors.append("该类型活动有较多行业案例可参考")
        if template_name in ["retention_activity", "monetization_activity"]:
            factors.append("成熟运营手段，预测可靠性较高")

        return {"level": level, "score": score, "factors": factors}

    def _default_analysis(self, template_name: str) -> dict:
        """默认分析（无 LLM 时）"""
        return {
            "basis": f"基于{template_name}类型的行业经验数据",
            "positive_factors": ["运营策略符合当前市场趋势", "有明确的用户定位"],
            "risk_factors": ["实际效果可能受多种因素影响", "建议小范围测试"],
            "recommendations": ["建议先进行小规模测试", "持续监控关键指标"]
        }

    def _default_risk(self, parameters: dict) -> dict:
        """默认风险评估"""
        # 基于预算简单判断
        budget = parameters.get("budget", "")
        if "10万" in budget:
            return {"level": "中低", "description": "成本可控，风险适中"}
        return {"level": "低", "description": "风险较低，建议执行"}
```

- [ ] **Step 2: 创建模拟服务**

```python
# backend/app/services/simulation_service.py
"""模拟服务 - 整合规则引擎和 LLM"""
import uuid
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.models import Simulation
from app.simulation.engine import SimulationEngine
from app.simulation.llmEnhancer import LLMEnhancer
from app.simulation.templates import TEMPLATES


class SimulationService:
    """模拟服务"""

    def __init__(self):
        self.engine = SimulationEngine()
        self.llm = LLMEnhancer()

    def create_simulation(self, template_id: str, parameters: dict, description: str = None, user_id: int = None, db: Session = None) -> dict:
        """创建模拟"""
        # 1. 获取模板信息
        template = TEMPLATES.get(template_id)
        if not template:
            raise ValueError(f"Template not found: {template_id}")

        # 2. 规则引擎计算预测值
        predictions = self.engine.calculate(template_id, parameters)

        # 3. LLM 生成分析
        analysis = self.llm.generate_analysis(
            template["name"], parameters, description or "", predictions
        )

        # 4. LLM 评估置信度
        confidence = self.llm.assess_confidence(template["name"], parameters)

        # 5. LLM 评估风险
        risk = self.llm.assess_risk(template["name"], parameters)

        # 6. 构建结果
        sim_id = f"sim_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        result = {
            "predictions": predictions,
            "analysis": analysis,
            "confidence": confidence,
            "risk_level": risk
        }

        # 7. 保存到数据库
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

        # 8. 构建响应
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
        """获取模拟详情"""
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
        """列出模拟历史"""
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
        """获取模板列表"""
        return list(TEMPLATES.values())
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/simulation/llmEnhancer.py backend/app/services/simulation_service.py
git commit -m "feat(simulation): add LLM enhancer and simulation service"
```

---

## Chunk 3: 后端 - API 路由

### Task 5: 创建模拟 API 路由

**Files:**
- Create: `backend/app/api/routes/simulation.py`
- Modify: `backend/app/main.py`

- [ ] **Step 1: 创建 API 路由**

```python
# backend/app/api/routes/simulation.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
import logging

from app.models.schemas import SimulationCreate, SimulationResponse, SimulationListItem
from app.models.database import get_db
from app.services.simulation_service import SimulationService

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/simulation", tags=["simulation"])

simulation_service = SimulationService()


@router.post("/simulate", response_model=SimulationResponse)
async def create_simulation(
    request: SimulationCreate,
    user_id: int = None,
    db: Session = Depends(get_db)
) -> SimulationResponse:
    """执行决策模拟"""
    try:
        result = simulation_service.create_simulation(
            template_id=request.template_id,
            parameters=request.parameters,
            description=request.description,
            user_id=user_id,
            db=db
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Simulation failed: {e}")
        raise HTTPException(status_code=500, detail="模拟失败，请稍后重试")


@router.get("/simulations", response_model=dict)
async def list_simulations(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    user_id: int = None,
    db: Session = Depends(get_db)
):
    """获取模拟历史列表"""
    return simulation_service.list_simulations(page=page, limit=limit, user_id=user_id, db=db)


@router.get("/simulations/{sim_id}", response_model=SimulationResponse)
async def get_simulation(
    sim_id: str,
    db: Session = Depends(get_db)
) -> SimulationResponse:
    """获取模拟详情"""
    try:
        return simulation_service.get_simulation(sim_id, db=db)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Get simulation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/templates", response_model=dict)
async def get_templates():
    """获取可用模板列表"""
    return {"success": True, "data": simulation_service.get_templates()}
```

- [ ] **Step 2: 注册路由**

```python
# backend/app/main.py - 添加路由注册
from app.api.routes import query, report, datasource, simulation  # 添加 simulation
# ... existing code ...
app.include_router(query.router)
app.include_router(report.router)
app.include_router(datasource.router)
app.include_router(simulation.router)  # 添加这行
```

- [ ] **Step 3: Commit**

```bash
git add backend/app/api/routes/simulation.py backend/app/main.py
git commit -m "feat(simulation): add simulation API routes"
```

---

## Chunk 4: 前端 - 页面与组件

### Task 6: 创建前端模拟页面结构

**Files:**
- Create: `frontend/app/simulate/page.tsx`
- Create: `frontend/app/simulate/components/TemplateSelector.tsx`
- Create: `frontend/app/simulate/components/ParameterForm.tsx`

- [ ] **Step 1: 创建主页面框架**

```tsx
// frontend/app/simulate/page.tsx
"use client";

import { useState } from "react";
import TemplateSelector from "./components/TemplateSelector";
import ParameterForm from "./components/ParameterForm";
import SimulationResult from "./components/SimulationResult";
import HistoryList from "./components/HistoryList";

interface Template {
  id: string;
  name: string;
  description: string;
  parameters: any[];
}

export default function SimulatePage() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [parameters, setParameters] = useState<Record<string, string>>({});
  const [description, setDescription] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedTemplate) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/simulation/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template_id: selectedTemplate.id,
          parameters,
          description
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "模拟失败");
      }
      setResult(data);
    } catch (err: any) {
      setError(err.message || "抱歉，发生了错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedTemplate(null);
    setParameters({});
    setDescription("");
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">AI 决策模拟</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：模拟工具 */}
          <div className="lg:col-span-2 space-y-6">
            {!selectedTemplate ? (
              <TemplateSelector onSelect={setSelectedTemplate} />
            ) : result ? (
              <SimulationResult result={result} onReset={handleReset} />
            ) : (
              <ParameterForm
                template={selectedTemplate}
                parameters={parameters}
                setParameters={setParameters}
                description={description}
                setDescription={setDescription}
                onSubmit={handleSubmit}
                onBack={() => setSelectedTemplate(null)}
                loading={loading}
                error={error}
              />
            )}
          </div>

          {/* 右侧：历史记录 */}
          <div className="lg:col-span-1">
            <HistoryList />
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 创建模板选择器**

```tsx
// frontend/app/simulate/components/TemplateSelector.tsx
"use client";

import { useEffect, useState } from "react";

interface Template {
  id: string;
  name: string;
  description: string;
  parameters: any[];
}

const TEMPLATE_ICONS: Record<string, string> = {
  retention_activity: "📊",
  onboarding_optimization: "👶",
  monetization_activity: "💰",
  feature_launch: "🚀"
};

export default function TemplateSelector({ onSelect }: { onSelect: (t: Template) => void }) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/simulation/templates")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setTemplates(data.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-8">加载中...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">选择决策模板</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {templates.map(template => (
          <button
            key={template.id}
            onClick={() => onSelect(template)}
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left"
          >
            <div className="text-3xl mb-2">{TEMPLATE_ICONS[template.id] || "📋"}</div>
            <div className="font-medium">{template.name}</div>
            <div className="text-sm text-gray-500 mt-1">{template.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 创建参数表单**

```tsx
// frontend/app/simulate/components/ParameterForm.tsx
"use client";

interface ParameterFormProps {
  template: any;
  parameters: Record<string, string>;
  setParameters: (p: Record<string, string>) => void;
  description: string;
  setDescription: (d: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  loading: boolean;
  error: string | null;
}

export default function ParameterForm({
  template,
  parameters,
  setParameters,
  description,
  setDescription,
  onSubmit,
  onBack,
  loading,
  error
}: ParameterFormProps) {
  const handleParamChange = (name: string, value: string) => {
    setParameters({ ...parameters, [name]: value });
  };

  const isValid = template.parameters
    .filter((p: any) => p.required)
    .every((p: any) => parameters[p.name]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">{template.name}</h2>
        <button onClick={onBack} className="text-blue-600 hover:underline">
          返回模板选择
        </button>
      </div>

      <div className="space-y-4 mb-6">
        {template.parameters.map((param: any) => (
          <div key={param.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {param.label}
              {param.required && <span className="text-red-500">*</span>}
            </label>
            {param.type === "select" ? (
              <select
                value={parameters[param.name] || ""}
                onChange={e => handleParamChange(param.name, e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
                required={param.required}
              >
                <option value="">请选择</option>
                {param.options?.map((opt: string) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                type={param.type}
                value={parameters[param.name] || ""}
                onChange={e => handleParamChange(param.name, e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          补充说明（可选）
        </label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="可以补充描述你的决策方案..."
          className="w-full p-2 border border-gray-300 rounded-md h-24"
        />
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md">
          {error}
        </div>
      )}

      <button
        onClick={onSubmit}
        disabled={!isValid || loading}
        className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-700 transition"
      >
        {loading ? "模拟中..." : "开始模拟"}
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add frontend/app/simulate/
git commit -m "feat(frontend): add simulate page and components"
```

### Task 7: 创建结果展示与历史记录组件

**Files:**
- Create: `frontend/app/simulate/components/SimulationResult.tsx`
- Create: `frontend/app/simulate/components/HistoryList.tsx`

- [ ] **Step 1: 创建结果展示组件**

```tsx
// frontend/app/simulate/components/SimulationResult.tsx
"use client";

export default function SimulationResult({ result, onReset }: { result: any; onReset: () => void }) {
  const { decision, result: simResult, created_at } = result;

  const confidenceColors: Record<string, string> = {
    "极高": "text-green-600",
    "高": "text-green-600",
    "中高": "text-blue-600",
    "中": "text-yellow-600",
    "低": "text-orange-600",
    "极低": "text-red-600"
  };

  const riskColors: Record<string, string> = {
    "极低": "bg-green-100 text-green-800",
    "低": "bg-green-100 text-green-800",
    "中低": "bg-yellow-100 text-yellow-800",
    "中": "bg-orange-100 text-orange-800",
    "高": "bg-red-100 text-red-800",
    "极高": "bg-red-100 text-red-800"
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">模拟结果</h2>
        <button onClick={onReset} className="text-blue-600 hover:underline">
          新的模拟
        </button>
      </div>

      {/* 决策摘要 */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="text-sm text-gray-500">决策方案</div>
        <div className="font-medium">{decision.description}</div>
        <div className="text-sm text-gray-400 mt-1">
          生成时间：{new Date(created_at).toLocaleString("zh-CN")}
        </div>
      </div>

      {/* 预测指标 */}
      <div>
        <h3 className="font-medium mb-3">预测指标</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">指标</th>
                <th className="text-left py-2">当前值</th>
                <th className="text-left py-2">预测变化</th>
                <th className="text-left py-2">置信度</th>
              </tr>
            </thead>
            <tbody>
              {simResult.predictions.metrics.map((m: any, i: number) => (
                <tr key={i} className="border-b">
                  <td className="py-2">{m.name}</td>
                  <td className="py-2">{m.current}</td>
                  <td className="py-2 font-medium text-green-600">{m.change}</td>
                  <td className="py-2">
                    <span className={confidenceColors[m.confidence] || "text-gray-600"}>
                      {m.confidence}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {simResult.predictions.estimated_cost && (
          <div className="mt-3 text-sm">
            <span className="text-gray-500">预计成本：</span>
            <span className="font-medium">{simResult.predictions.estimated_cost}</span>
            {simResult.predictions.roi && (
              <span className="ml-4 text-gray-500">ROI：</span>
            )}
            {simResult.predictions.roi && (
              <span className="font-medium text-green-600">{simResult.predictions.roi}</span>
            )}
          </div>
        )}
      </div>

      {/* AI 分析 */}
      <div>
        <h3 className="font-medium mb-3">AI 分析</h3>
        <div className="space-y-3 text-sm">
          <div>
            <span className="text-gray-500">预测依据：</span>
            {simResult.analysis.basis}
          </div>
          <div>
            <span className="text-gray-500">正面因素：</span>
            <ul className="list-disc list-inside">
              {simResult.analysis.positive_factors.map((f: string, i: number) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-gray-500">风险因素：</span>
            <ul className="list-disc list-inside">
              {simResult.analysis.risk_factors.map((f: string, i: number) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="text-gray-500">建议：</span>
            <ul className="list-disc list-inside">
              {simResult.analysis.recommendations.map((r: string, i: number) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 置信度与风险 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="text-sm text-blue-600 mb-1">置信度</div>
          <div className={`text-2xl font-bold ${confidenceColors[simResult.confidence.level]}`}>
            {simResult.confidence.level}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            评分：{simResult.confidence.score}
          </div>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-600 mb-1">风险等级</div>
          <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${riskColors[simResult.risk_level.level]}`}>
            {simResult.risk_level.level}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {simResult.risk_level.description}
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 创建历史记录组件**

```tsx
// frontend/app/simulate/components/HistoryList.tsx
"use client";

import { useEffect, useState } from "react";

interface HistoryItem {
  id: string;
  template_name: string;
  decision_summary: string;
  risk_level: string;
  confidence_level: string;
  created_at: string;
}

export default function HistoryList() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/simulation/simulations")
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setItems(data.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-center py-8">加载中...</div>;
  }

  const riskColors: Record<string, string> = {
    "极低": "bg-green-100 text-green-800",
    "低": "bg-green-100 text-green-800",
    "中低": "bg-yellow-100 text-yellow-800",
    "中": "bg-orange-100 text-orange-800",
    "高": "bg-red-100 text-red-800",
    "极高": "bg-red-100 text-red-800"
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="font-semibold mb-4">历史记录</h3>
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">暂无模拟记录</p>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className="p-3 border rounded-lg hover:bg-gray-50 transition">
              <div className="font-medium text-sm">{item.decision_summary}</div>
              <div className="flex items-center justify-between mt-2">
                <span className={`text-xs px-2 py-0.5 rounded ${riskColors[item.risk_level]}`}>
                  {item.risk_level}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleDateString("zh-CN")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/app/simulate/components/
git commit -m "feat(frontend): add result and history components"
```

### Task 8: 添加导航入口

**Files:**
- Modify: `frontend/app/layout.tsx`

- [ ] **Step 1: 添加导航项**

```tsx
// frontend/app/layout.tsx - 查找 navItems 数组，添加决策模拟
const navItems = [
  { name: "经营概览", href: "/" },
  { name: "智能问答", href: "/query" },
  { name: "决策模拟", href: "/simulate" },  // 新增
  { name: "报告管理", href: "/reports" }
];
```

- [ ] **Step 2: Commit**

```bash
git add frontend/app/layout.tsx
git commit -m "feat(frontend): add simulate nav item"
```

---

## Chunk 5: 集成测试

### Task 9: 验证功能

**Files:**
- Modify: `frontend/app/simulate/page.tsx` (如果需要修复)

- [ ] **Step 1: 启动后端服务测试 API**

```bash
cd backend && python -m uvicorn main:app --reload
# 测试: curl http://localhost:8000/api/simulation/templates
# 测试: curl -X POST http://localhost:8000/api/simulation/simulate \
#   -H "Content-Type: application/json" \
#   -d '{"template_id":"retention_activity","parameters":{"activity_type":"签到活动","reward_level":"中等","duration_days":"7","target_user":"活跃用户"}}'
```

- [ ] **Step 2: 启动前端测试页面**

```bash
cd frontend && npm run dev
# 访问: http://localhost:3000/simulate
```

- [ ] **Step 3: 验证清单**

- [ ] `/api/simulation/templates` 返回模板列表
- [ ] `/api/simulation/simulate` 能创建模拟并返回结果
- [ ] `/api/simulation/simulations` 能列出历史记录
- [ ] 前端页面能选择模板
- [ ] 前端能填写参数并提交
- [ ] 前端能展示模拟结果（指标、分析、置信度、风险）
- [ ] 前端能显示历史记录

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: complete AI decision simulation feature"
```
