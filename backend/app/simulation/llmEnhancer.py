# backend/app/simulation/llmEnhancer.py
"""LLM Enhancement Layer - Analysis, Risk Assessment, Confidence Evaluation"""
import os
import json
from typing import Optional

try:
    from langchain_openai import ChatOpenAI
    from langchain.prompts import PromptTemplate
    LLM_AVAILABLE = True
except ImportError:
    LLM_AVAILABLE = False
    PromptTemplate = None

if LLM_AVAILABLE:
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
    """LLM Enhancement Layer"""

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
        """Generate analysis text"""
        if not self.enabled or not LLM_AVAILABLE:
            return self._default_analysis(template_name)

        try:
            prompt = ANALYSIS_PROMPT.format(
                template_name=template_name,
                parameters=parameters,
                description=description or "无",
                predictions=predictions
            )
            response = self.llm.invoke(prompt)
            # Try to parse JSON
            content = response.content
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            elif "```" in content:
                content = content.split("```")[1].split("```")[0]
            return json.loads(content.strip())
        except Exception:
            return self._default_analysis(template_name)

    def assess_risk(self, template_name: str, parameters: dict) -> dict:
        """Assess risk level"""
        if not self.enabled or not LLM_AVAILABLE:
            return self._default_risk(parameters)

        try:
            prompt = RISK_ASSESSMENT_PROMPT.format(
                template_name=template_name,
                parameters=parameters
            )
            response = self.llm.invoke(prompt)
            content = response.content
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            elif "```" in content:
                content = content.split("```")[1].split("```")[0]
            return json.loads(content.strip())
        except Exception:
            return self._default_risk(parameters)

    def assess_confidence(self, template_name: str, parameters: dict) -> dict:
        """Assess confidence level"""
        # Evaluate based on parameter completeness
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
        if template_name in ["留存活动", "付费活动"]:
            factors.append("成熟运营手段，预测可靠性较高")

        return {"level": level, "score": score, "factors": factors}

    def _default_analysis(self, template_name: str) -> dict:
        """Default analysis (when LLM is unavailable)"""
        return {
            "basis": f"基于{template_name}类型的行业经验数据",
            "positive_factors": ["运营策略符合当前市场趋势", "有明确的用户定位"],
            "risk_factors": ["实际效果可能受多种因素影响", "建议小范围测试"],
            "recommendations": ["建议先进行小规模测试", "持续监控关键指标"]
        }

    def _default_risk(self, parameters: dict) -> dict:
        """Default risk assessment"""
        # Simple judgment based on budget
        budget = parameters.get("budget", "")
        if "10万" in budget:
            return {"level": "中低", "description": "成本可控，风险适中"}
        return {"level": "低", "description": "风险较低，建议执行"}
