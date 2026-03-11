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
