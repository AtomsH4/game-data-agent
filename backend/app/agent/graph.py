from typing import Dict, Any, TypedDict, Optional
from langgraph.graph import StateGraph, END
from .nodes import (
    intent_router,
    simple_query_node,
    complex_analysis_node,
    report_generation_node
)

class AgentState(TypedDict):
    """Agent 状态"""
    question: str
    intent: str
    sql: str
    data: Any
    analysis: Any
    report: Any
    answer: str
    reasoning: list
    tokens_used: int
    error: Optional[str]

def create_agent_graph() -> StateGraph:
    """创建 Agent 图"""

    # 创建图
    workflow = StateGraph(AgentState)

    # 添加节点
    workflow.add_node("router", intent_router)
    workflow.add_node("simple_query", simple_query_node)
    workflow.add_node("complex_analysis", complex_analysis_node)
    workflow.add_node("report_generation", report_generation_node)

    # 设置入口
    workflow.set_entry_point("router")

    # 添加条件边 - 包含默认路由
    def route_intent(state: Dict[str, Any]) -> str:
        intent = state.get("intent", "simple_query")
        valid_routes = {
            "simple_query": "simple_query",
            "complex_analysis": "complex_analysis",
            "report": "report_generation"
        }
        return valid_routes.get(intent, "simple_query")

    workflow.add_conditional_edges(
        "router",
        route_intent,
        {
            "simple_query": "simple_query",
            "complex_analysis": "complex_analysis",
            "report": "report_generation"
        }
    )

    # 所有分支直接连接到 END
    workflow.add_edge("simple_query", END)
    workflow.add_edge("complex_analysis", END)
    workflow.add_edge("report_generation", END)

    return workflow.compile()

# 懒加载 - 延迟初始化
_agent_graph = None

def get_agent_graph():
    """获取 Agent 图实例（懒加载）"""
    global _agent_graph
    if _agent_graph is None:
        _agent_graph = create_agent_graph()
    return _agent_graph

def run_agent(question: str) -> Dict[str, Any]:
    """运行 Agent"""
    if not question or not question.strip():
        return {"answer": "问题不能为空", "tokens_used": 0}

    initial_state = {"question": question}
    agent_graph = get_agent_graph()
    result = agent_graph.invoke(initial_state)
    return result
