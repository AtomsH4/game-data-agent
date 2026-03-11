from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import logging

from app.models.schemas import AgentRequest, AgentResponse
from app.models.database import get_db
from app.models.models import Query
from app.agent.graph import run_agent

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["query"])


@router.post("/query", response_model=AgentResponse)
async def create_query(
    request: AgentRequest,
    db: Session = Depends(get_db)
) -> AgentResponse:
    """智能问答 - 非流式"""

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

        return AgentResponse(
            answer=result.get("answer", ""),
            visualization=result.get("data"),
            reasoning=result.get("reasoning", []),
            intent=result.get("intent", "unknown"),
            tokens_used=result.get("tokens_used", 0)
        )
    except Exception as e:
        logger.error(f"Query failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
