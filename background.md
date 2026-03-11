# 产品背景

产品定位：企业级生产系统，主要面向游戏行业，具有游戏行业沉淀经验，注重用户体验和交互，确保产品系统稳定性以及数据敏感
主要目标用户：游戏公司管理层，用于执行决策
用户需求：现在公司到底好不好？哪里出问题了？接下来该怎么做？如果不这么做，会发生什么？
可选方向：

1. AI 经营解读官
   把一堆指标 → 自动生成「老板能看懂的经营解读」
2. AI 异常侦探
   不是老板发现问题，而是 AI 提前敲警钟
3. 老板可以“用嘴看数”
   分析问题
4. AI 决策模拟
   尝试解决问题

- 决策沙盘
- 参数可调
- AI 给出结果区间（不是绝对值）

# 技术选型

LLM Agent LangChain + LangGraph
LLM DeepSeek
数据分析 Python + Pandas + Matplotlib
数据库 PostgreSQL
向量库 Chroma / PGVector
后端 FastAPI
前端 Next.js + React
图表 ECharts
Agent运行 LangServe

# 项目目录

game-data-agent/
│
├── backend
│ ├── main.py
│ ├── agent
│ │ ├── graph.py
│ │ ├── tools.py
│ │ └── prompts.py
│ │
│ ├── database
│ │ └── db.py
│ │
│ └── schemas.py
│
├── frontend
│ ├── app
│ │ ├── page.tsx
│ │ └── chat.tsx
│ │
│ └── components
│ └── Chart.tsx
│
└── docker-compose.yml

# 开发要求

开发流程明确且规范
易管理
易扩展性
模块化
明确的代码规则
可复用组件自动抽象
自动沉淀开发经验和
接口规范
高并发场景下的数据加载和显存调度
构建全链路追踪
指标监控、日志分析
监控token消耗和延迟
token成本可控
降低单次请求推理成本
优化生成速度
模型量化及压缩
高效模型微调LoRA
完整的评测体系：生成测试用例、自动化回滚
端到端模型算法
多模态数据感知
保障系统稳定性
自动化code-review

处理脏数据
检索优化
拦截大模型幻觉加速推理
多路召回、混合检索Hybrid search，接入BGE重排模型，提升TopK准确率
面对复杂的财报和知识图谱时，用GraphRAG
自动化评测流水线，引入RAGAS评测工具（改动代码或更换模型时，系统自动跑一遍上下文精度幻觉率测试，指标掉了代码拒绝git push
本地小模型的部署和工程优化（量化、压缩、蒸馏）
企业数据敏感，绝大部分场景数据不会出内网，熟练在本地跑3B到7B模型
不只是部署，更要优化推理性能和适配成本，比如要懂量化、压缩、蒸馏
vLLM结合PagedAttention技术，提升并发吞吐量，使用AWQ等格式进行模型量化和显存压缩
用Lora针对企业垂直业务数据对模型进行高效微调，**兼具模型理解&后端工程能力** 3. 大模型的运维，全链路的监控和可预测性，进行全链路追踪，包括输入的prompt，生成输出、token消耗，端到端的延迟、请求失败率
用Opentelemetry来标准采集这些trace和metrics，metrics写进Prometheus，再用Grafana做可视化
集成Phoenix或W&B专门评估幻觉率，生成质量
再把评估结果打成指标，接入到告警系统里
