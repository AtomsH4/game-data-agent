from typing import Any
from langchain_core.tools import tool
from sqlalchemy import text
from app.models.database import SessionLocal
import json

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
