from langchain_core.tools import tool
from sqlalchemy import text
from app.models.database import SessionLocal
import json
import re

MAX_ROWS = 1000

def _strip_sql_comments(sql: str) -> str:
    """移除 SQL 注释"""
    # 移除 /* */ 注释
    sql = re.sub(r'/\*.*?\*/', '', sql, flags=re.DOTALL)
    # 移除 -- 注释
    sql = re.sub(r'--[^\n]*', '', sql)
    return sql

@tool
def execute_sql(query: str) -> str:
    """
    执行 SQL 查询从 PostgreSQL 数据库获取数据。
    用于回答关于收入、用户、付费等业务指标的问题。

    Args:
        query: SQL 查询语句
    """
    # 移除注释后检查
    clean_query = _strip_sql_comments(query).strip()
    if not clean_query.upper().startswith("SELECT"):
        return json.dumps({"error": "Only SELECT queries are allowed"})

    # 强制添加 LIMIT
    query = f"{clean_query.rstrip(';')} LIMIT {MAX_ROWS}"

    with SessionLocal() as db:
        try:
            result = db.execute(text(query))
            columns = result.keys()
            rows = result.fetchall()

            if not rows:
                return json.dumps({"columns": [], "data": []})

            data = [dict(zip(columns, row)) for row in rows]
            return json.dumps({"columns": columns, "data": data})
        except Exception as e:
            return json.dumps({"error": "Query execution failed"})

@tool
def get_table_schema(table_name: str) -> str:
    """
    获取数据库表的结构信息。
    用于了解有哪些字段可用于查询。

    Args:
        table_name: 表名
    """
    # 验证表名格式
    if not re.match(r'^[a-zA-Z_][a-zA-Z0-9_]*$', table_name):
        return json.dumps({"error": "Invalid table name format"})

    with SessionLocal() as db:
        try:
            query = text("""
                SELECT column_name, data_type
                FROM information_schema.columns
                WHERE table_name = :table_name
            """)
            result = db.execute(query, {"table_name": table_name})
            schema = [{"column": row[0], "type": row[1]} for row in result]
            return json.dumps(schema)
        except Exception as e:
            return json.dumps({"error": "Query execution failed"})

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
        return json.dumps({"error": "Analysis failed"})

TOOLS = [execute_sql, get_table_schema, analyze_data]
