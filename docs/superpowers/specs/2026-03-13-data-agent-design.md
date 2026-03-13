# Data Agent 设计文档

## 与现有系统关系

Data Agent 是嵌入 AI 决策平台的新功能模块，**独立于现有的 Report 功能**：

- 现有 `/api/reports` 路由保持不变
- 新增 `/api/data-agent/*` 路由
- 数据模型使用独立的新表，避免与现有 Report 模型冲突

## 概述

将现有的"智能问答"功能改造为 Data Agent 入口，嵌入 AI 决策平台，采用对话式工作流引导用户完成数据分析、图表生成和报表搭建。

## 功能定位

Data Agent 是嵌入在 AI 决策平台中的数据分析功能，通过三步工作流帮助用户从数据文件生成可视化报表。

## 用户交互流程

```
入口配置 → Step 1: 数据配置 → Step 2: 图表生成 → Step 3: 报表搭建
```

### 入口配置

| 配置项 | 类型 | 说明 |
|--------|------|------|
| 数据源 | 文件上传 | 支持 CSV/Excel 上传，或选择已上传的历史数据 |
| 分析需求 | 文本输入 | 用户描述想要的分析目标 |

### Step 1: 数据配置

1. 用户上传数据文件 + 描述分析需求
2. 系统生成 Python 执行计划（代码可编辑）
3. 用户确认/修改代码后执行
4. 系统展示数据预览表格
5. 生成数据源，进入下一步

### Step 2: 图表生成

1. AI 推荐图表类型，用户也可手动选择
2. 生成图表预览，支持微调（标题、颜色、坐标轴等）
3. 确认后将图表添加到图表库
4. 可继续生成更多图表，或进入下一步

### Step 3: 报表搭建

1. 图表库展示已生成的图表
2. 两种方式：AI 自动生成布局 / 用户拖拽选择
3. 预览报表，支持微调
4. 保存生成完整网页报表

## 数据模型

### Report（报表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| name | String | 报表名称 |
| user_id | Integer | 用户ID |
| layout_config | JSON | 报表布局配置 |
| created_at | DateTime | 创建时间 |

**Report.layout_config 结构**:
```json
{
  "title": "报表标题",
  "charts": [
    {
      "chart_id": 1,
      "position": {"x": 0, "y": 0, "width": 12, "height": 4},
      "order": 1
    }
  ],
  "theme": "light"
}
```

### DataFile（上传的数据文件）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| filename | String | 文件名 |
| file_path | String | 文件路径 |
| columns | JSON | 表结构 |
| row_count | Integer | 行数 |
| user_id | Integer | 用户ID |
| created_at | DateTime | 创建时间 |

### DataSourceConfig（数据源配置）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| data_file_id | Integer | 关联数据文件 |
| python_code | Text | Python 执行代码 |
| result_data | JSON | 执行结果数据 |
| user_id | Integer | 用户ID |
| created_at | DateTime | 创建时间 |

### Chart（生成的图表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| name | String | 图表名称 |
| chart_type | String | 图表类型 |
| config | JSON | 图表配置 |
| data_source_id | Integer | 关联数据源 |
| created_at | DateTime | 创建时间 |

**Chart.config 结构**:
```json
{
  "title": "图表标题",
  "xAxis": "x轴字段",
  "yAxis": "y轴字段",
  "colors": ["#color1", "#color2"],
  "legend": true,
  "tooltip": true
}
```

### ReportLayout（报表布局）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| report_id | Integer | 关联报表 |
| chart_id | Integer | 关联图表 |
| position | JSON | 位置和尺寸 |
| order | Integer | 排序 |

## API 设计

| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/data-agent/upload` | POST | 上传 CSV/Excel 文件 |
| `/api/data-agent/files` | GET | 获取用户历史上传文件列表 |
| `/api/data-agent/analyze` | POST | 生成 Python 代码 |
| `/api/data-agent/execute` | POST | 执行 Python 代码 |
| `/api/data-agent/chart` | POST | 生成图表 |
| `/api/data-agent/charts` | GET | 获取图表库列表 |
| `/api/data-agent/layout` | POST | 生成/保存报表布局 |
| `/api/data-agent/report` | POST | 生成完整报表 |
| `/api/data-agent/reports` | GET | 获取报表列表 |
| `/api/data-agent/report/{id}` | GET | 获取报表详情 |

## 图表推荐逻辑

AI 根据数据特征自动推荐图表类型：

1. **输入**: 数据列名、数据类型、目标分析意图
2. **推荐规则**:
   - 时间序列数据 → 折线图
   - 分类对比 → 柱状图
   - 占比分析 → 饼图
   - 数值分布 → 直方图/散点图

## 报表输出

生成的报表为 HTML 页面，包含：
- 报表标题
- 图表组件（嵌入 Recharts 渲染的 HTML）
- 可交互（筛选、缩放）

用户可通过链接访问或下载 HTML 文件。

## 前端路由

| 路由 | 功能 |
|------|------|
| `/query` | Data Agent 入口（改造现有页面） |

## 技术要点

1. **文件上传**:
   - 格式验证：仅允许 CSV、xlsx、xls
   - 单文件最大 10MB
   - 文件名安全处理
2. **Python 代码执行**:
   - 沙箱环境：Docker 容器隔离
   - 资源限制：执行时间 30 秒，内存 256MB
   - 可用包：pandas, numpy, matplotlib（预定义白名单）
   - 网络访问：禁用
3. **图表渲染**: 使用 Recharts（与现有前端技术栈一致）
4. **报表布局**: 支持响应式设计
5. **安全**: API 限流每人每分钟 10 次请求

## 状态管理

三步工作流通过前端状态管理，步骤数据持久化到数据库：

- Step 1 完成：保存 DataSourceConfig 到数据库，返回 data_source_id
- Step 2 完成：保存 Chart 列表到数据库，返回 chart_ids
- Step 3 完成：保存 ReportLayout 到 Report 表

**页面刷新处理**: 每步骤数据持久化，用户刷新后可从数据库恢复。

**导航**: 支持上一步/下一步切换，用户可返回修改已完成的步骤。

## 错误处理

| 场景 | 处理方式 |
|------|----------|
| 文件上传失败 | 返回错误提示，支持重试 |
| 文件格式错误 | 提示支持的格式（CSV/Excel） |
| 空数据文件 | 提示文件无有效数据 |
| 文件格式损坏 | 提示解析失败，请检查文件 |
| Python 代码执行错误 | 显示错误信息，允许用户修改代码 |
| Python 代码超时 | 提示执行超时，请优化代码 |
| 内存超限 | 提示数据量过大，请采样处理 |
| AI 生成失败 | 返回友好提示，支持重试 |
| 网络超时 | 显示超时提示 |

## API 响应格式

统一响应格式：

```json
{
  "success": true,
  "data": {},
  "error_message": null
}
```

```json
{
  "success": false,
  "data": null,
  "error_message": "错误描述"
}
```
