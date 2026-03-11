from typing import Dict, Any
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

llm_with_tools = llm.bind_tools(TOOLS)

def intent_router(state: Dict[str, Any]) -> Dict[str, str]:
    """意图路由节点"""
    from .prompts import INTENT_ROUTER_PROMPT

    question = state["question"]
    prompt = INTENT_ROUTER_PROMPT.format(question=question)

    response = llm.invoke(prompt)
    intent = response.content.strip().lower()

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
    from .prompts import SIMPLE_QUERY_PROMPT
    from .tools import execute_sql

    question = state["question"]
    sql_prompt = SIMPLE_QUERY_PROMPT.format(question=question)
    sql_response = llm.invoke(sql_prompt)
    sql = sql_response.content.strip()

    if "无法回答" in sql:
        return {
            "answer": "抱歉，我无法理解您的问题，请您重新描述或联系管理员配置数据源。",
            "tokens_used": 0
        }

    try:
        result = execute_sql.invoke(sql)
        data = json.loads(result)

        if "error" in data:
            return {"answer": f"查询出错: {data.get('error')}", "tokens_used": 0}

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
    from .prompts import COMPLEX_ANALYSIS_PROMPT, ANSWER_GENERATION_PROMPT
    from .tools import execute_sql

    question = state["question"]

    queries = [
        "SELECT * FROM daily_metrics ORDER BY 日期 DESC LIMIT 30",
        "SELECT * FROM channel_metrics ORDER BY 日期 DESC LIMIT 30"
    ]

    collected_data = []

    for sql in queries:
        try:
            result = execute_sql.invoke(sql)
            data = json.loads(result)
            collected_data.append(data)
        except:
            pass

    analysis_prompt = COMPLEX_ANALYSIS_PROMPT.format(
        question=question,
        query_results=json.dumps(collected_data)
    )

    response = llm.invoke(analysis_prompt)

    try:
        analysis = json.loads(response.content)
    except:
        analysis = {"main_reason": response.content, "details": [], "recommendations": []}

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
