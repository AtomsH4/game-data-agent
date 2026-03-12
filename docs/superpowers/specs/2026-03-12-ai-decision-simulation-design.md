# AI 决策模拟 - 产品设计文档

**版本**: 1.0
**日期**: 2026-03-12
**状态**: 草稿

---

## 1. 功能概述

### 1.1 产品定位

"AI 决策模拟"是 AI 经营解读官平台的扩展功能，面向游戏产品运营场景，支持运营决策前的沙盘推演。通过内置的行业经验规则库结合 LLM 推理，帮助管理层预测不同决策方案可能带来的业务影响。

### 1.2 核心价值

- **降低决策风险**：在实装前预判决策效果
- **可解释性强**：清晰展示预测依据和逻辑
- **历史可追溯**：保存每次模拟记录供复盘

---

## 2. 用户交互流程

```
┌─────────────────────────────────────────────────────────────────┐
│                       用户交互流程                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐     │
│  │  1. 选择模板  │ →  │  2. 填写参数  │ →  │  3. 提交模拟 │     │
│  └──────────────┘    └──────────────┘    └──────────────┘     │
│                                                      │          │
│                                                      ▼          │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐     │
│  │  6. 保存记录  │ ←  │  5. 查看结果  │ ←  │  4. AI 模拟  │     │
│  └──────────────┘    └──────────────┘    └──────────────┘     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.1 步骤详解

**步骤 1: 选择模板**
- 用户从预设的决策模板列表中选择
- 展示每个模板的适用场景和预期效果

**步骤 2: 填写参数**
- 根据模板显示对应的参数表单
- 支持补充自然语言说明

**步骤 3: 提交模拟**
- 用户确认参数后提交
- 显示加载状态

**步骤 4: AI 模拟**
- 后端规则引擎计算基础预测值
- LLM 补充分析、风险评估、置信度判断

**步骤 5: 查看结果**
- 展示完整的模拟报告
- 包含指标预测、图表、分析文字

**步骤 6: 保存记录**
- 自动保存到历史记录
- 支持后续查看和对比

---

## 3. 决策模板设计

### 3.1 模板列表

| 模板 ID | 模板名称 | 适用场景 | 核心参数 |
|---------|----------|----------|----------|
| retention_activity | 留存活动 | 提升用户留存 | 活动类型、奖励力度、持续时间、目标用户 |
| onboarding_optimization | 新手引导优化 | 提升初期付费转化 | 优化点、预期改动、目标用户 |
| monetization_activity | 付费活动 | 提升收入 | 活动类型、折扣力度、目标付费点 |
| feature_launch | 功能上线 | 新功能发布 | 功能类型、推广力度、预期影响 |

### 3.2 模板参数详情

#### 模板 A: 留存活动

```
参数:
- activity_type: 签到活动 / 任务系统 / 排行榜 / 限时活动
- reward_level: 低 / 中低 / 中等 / 中高 / 高
- duration_days: 3 / 7 / 14 / 30
- target_user: 全用户 / 新用户 / 活跃用户 / 流失预警用户
- budget: 预算范围（影响奖励发放量）

输出指标:
- 次日留存变化率
- 七日留存变化率
- DAU 变化率
- 付费率变化率
- 预计成本
```

#### 模板 B: 新手引导优化

```
参数:
- optimization_point: 流程简化 / 奖励前置 / 目标明确 / 情感连接
- change_scope: 小幅优化 / 中等改动 / 大幅改版
- target_user: 新增用户 / 回流用户

输出指标:
- 首日付费转化率
- 七日留存率
- 平均付费金额
- 用户完成率
```

#### 模板 C: 付费活动

```
参数:
- activity_type: 限时折扣 / 礼包直购 / 抽奖活动 / 月卡周卡
- discount_level: 9折 / 8折 / 7折 / 6折及以下
- target_payment_point: 首充 / 礼包 / 抽卡 / 订阅
- target_user: 全部付费用户 / 大R / 中R / 小R / 潜在付费用户

输出指标:
- ARPPU 变化率
- 付费率变化率
- 总收入变化率
- 付费用户数变化
```

#### 模板 D: 功能上线

```
参数:
- feature_type: 社交功能 / 战斗系统 / 养成系统 / 商业化功能
- promotion_level: 轻度推广 / 中度推广 / 全量推广
- expected_impact: 提升留存 / 提升付费 / 提升活跃 / 综合

输出指标:
- DAU 变化率
- 留存率变化
- 付费率变化
- 使用时长变化
```

---

## 4. 模拟结果结构

### 4.1 完整报告

```json
{
  "id": "sim_20260312153000",
  "decision": {
    "template_name": "留存活动",
    "parameters": {
      "activity_type": "签到活动",
      "reward_level": "中等",
      "duration_days": 7,
      "target_user": "活跃用户"
    },
    "description": "春节连续签到活动，中等奖励力度，持续7天，面向活跃用户"
  },
  "predictions": {
    "metrics": [
      {"name": "次日留存", "current": "35%", "change": "+3.5%", "confidence": "高"},
      {"name": "七日留存", "current": "15%", "change": "+1.2%", "confidence": "中"},
      {"name": "DAU", "current": "50万", "change": "+2.5%", "confidence": "中"},
      {"name": "付费率", "current": "3.2%", "change": "+0.1%", "confidence": "低"}
    ],
    "estimated_cost": "5-8万元",
    "roi": "预计 ROI: 1:2.5"
  },
  "charts": [
    {
      "type": "line",
      "title": "留存率预测趋势",
      "data": [...]
    }
  ],
  "analysis": {
    "basis": "基于春节期间用户活跃度较高的行业经验，结合中等奖励力度的历史活动数据",
    "positive_factors": [
      "签到奖励能有效刺激用户每日登录",
      "7天周期适中，既能形成习惯又不会过度疲劳",
      "面向活跃用户群体，参与度通常较高"
    ],
    "risk_factors": [
      "中等奖励力度可能不足以吸引低活跃用户",
      "春节期间用户可能被其他游戏分流",
      "连续签到可能产生奖励疲劳"
    ],
    "recommendations": [
      "建议配合消息推送提醒",
      "可考虑设置签到补签机制提升体验",
      "活动结束后做好用户预期管理"
    ]
  },
  "confidence": {
    "level": "中高",
    "score": 75,
    "factors": [
      "行业有较多类似活动案例可参考",
      "中等奖励力度属于成熟运营手段",
      "目标用户画像明确，数据可预测性较高"
    ]
  },
  "risk_level": {
    "level": "中低",
    "description": "活动风险可控，建议小范围测试后推广"
  },
  "created_at": "2026-03-12T15:30:00Z"
}
```

---

## 5. 规则引擎设计

### 5.1 规则库结构

```
rules/
├── templates/           # 模板定义
│   ├── retention_activity.yaml
│   ├── onboarding_optimization.yaml
│   ├── monetization_activity.yaml
│   └── feature_launch.yaml
├── models/             # 经验模型
│   ├── retention_model.yaml
│   ├── monetization_model.yaml
│   └── engagement_model.yaml
└── factors/            # 影响因素
    ├── seasonal.yaml
    ├── user_segment.yaml
    └── activity_type.yaml
```

### 5.2 预测计算公式（示例）

**留存活动预测**:
```
预测留存提升 = 基础系数 × 奖励力度系数 × 活动类型系数 × 用户群体系数 × 季节系数

其中:
- 基础系数 = 0.02 (行业平均值)
- 奖励力度系数: 低=0.8, 中等=1.0, 高=1.3
- 活动类型系数: 签到=1.0, 任务=1.1, 排行榜=1.2
- 用户群体系数: 新用户=1.3, 活跃用户=1.0, 流失预警=0.8
- 季节系数: 春节=1.2, 暑假=1.1, 普通=1.0
```

### 5.3 LLM 增强层

在规则引擎计算的基础上，LLM 负责：

1. **结果解读**：将数值结果转化为易懂的分析文字
2. **风险识别**：基于场景识别潜在风险点
3. **置信度评估**：根据数据完整度和场景复杂度评估可信度
4. **建议生成**：提供可操作的优化建议

---

## 6. API 接口设计

### 6.1 决策模拟

```
POST /api/simulate

Request:
{
  "template_id": "retention_activity",
  "parameters": {
    "activity_type": "签到活动",
    "reward_level": "中等",
    "duration_days": 7,
    "target_user": "活跃用户"
  },
  "description": "春节连续签到活动"
}

Response:
{
  "success": true,
  "data": {
    "id": "sim_xxx",
    "predictions": {...},
    "analysis": {...},
    "confidence": {...},
    "risk_level": {...}
  }
}
```

### 6.2 模拟历史

```
GET /api/simulations?page=1&limit=20

Response:
{
  "success": true,
  "data": [
    {
      "id": "sim_xxx",
      "template_name": "留存活动",
      "decision_summary": "春节签到活动 - 中等奖励",
      "risk_level": "中低",
      "created_at": "2026-03-12T15:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15
  }
}
```

### 6.3 模拟详情

```
GET /api/simulations/{id}

Response:
{
  "success": true,
  "data": { /* 完整报告结构 */ }
}
```

### 6.4 模板列表

```
GET /api/simulation/templates

Response:
{
  "success": true,
  "data": [
    {
      "id": "retention_activity",
      "name": "留存活动",
      "description": "通过各类活动提升用户留存",
      "parameters": [
        {"name": "activity_type", "type": "select", "options": [...]},
        {"name": "reward_level", "type": "select", "options": [...]}
      ]
    }
  ]
}
```

---

## 7. 前端页面设计

### 7.1 页面结构

```
/app/simulate/
├── page.tsx              # 主页面
├── components/
│   ├── TemplateSelector.tsx    # 模板选择器
│   ├── ParameterForm.tsx        # 参数表单
│   ├── SimulationResult.tsx     # 结果展示
│   ├── HistoryList.tsx          # 历史记录
│   └── ResultChart.tsx         # 图表组件
```

### 7.2 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│  Header: Logo | 经营解读 | 智能问答 | 决策模拟 | 报告管理        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────┐  ┌─────────────────────────────┐  │
│  │    决策模拟工具          │  │     历史记录                │  │
│  │                         │  │                             │  │
│  │  [选择模板]              │  │  1. 春节签到活动 - 03-12   │  │
│  │  ┌───────────────────┐  │  │  2. 新手引导优化 - 03-10   │  │
│  │  │  留存活动          │  │  3. 付费活动 - 03-08         │  │
│  │  │  新手引导优化      │  │  ...                        │  │
│  │  │  付费活动          │  │                             │  │
│  │  │  功能上线          │  │                             │  │
│  │  └───────────────────┘  │  │                             │  │
│  │                         │  │                             │  │
│  │  [参数表单区域]         │  │                             │  │
│  │  - 活动类型: [选择]    │  │                             │  │
│  │  - 奖励力度: [选择]    │  │                             │  │
│  │  - 持续时间: [选择]    │  │                             │  │
│  │  - 目标用户: [选择]    │  │                             │  │
│  │                         │  │                             │  │
│  │  [补充说明（可选）]     │  │                             │  │
│  │  [                    ]│  │                             │  │
│  │                         │  │                             │  │
│  │     [开始模拟]          │  │                             │  │
│  └─────────────────────────┘  └─────────────────────────────┘  │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    模拟结果报告                          │   │
│  │  [预测指标表格] [趋势图表] [AI分析] [置信度] [风险等级]  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.3 交互设计

- **模板选择**：卡片式布局，展示模板图标和适用场景
- **参数填写**：表单式布局，必填项高亮，可选参数折叠
- **结果展示**：分块展示，指标用颜色区分升降，图表支持交互
- **加载状态**：骨架屏 + 进度提示
- **错误处理**：友好提示 + 重试按钮

---

## 8. 数据模型

### 8.1 数据库表

```sql
-- 模拟记录表
CREATE TABLE simulations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id INTEGER REFERENCES users(id),
    template_id VARCHAR(50) NOT NULL,
    parameters JSONB NOT NULL,
    decision_description TEXT,
    result JSONB NOT NULL,
    confidence_level VARCHAR(20) NOT NULL,
    confidence_score INTEGER,
    risk_level VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 模板配置表（可动态扩展）
CREATE TABLE simulation_templates (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    parameters_schema JSONB NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 8.2 Pydantic Schema

```python
class SimulationCreate(BaseModel):
    template_id: str
    parameters: dict
    description: Optional[str] = None

class SimulationResponse(BaseModel):
    id: str
    template_id: str
    decision_summary: str
    risk_level: str
    confidence_level: str
    created_at: datetime
```

---

## 9. 置信度与风险评估

### 9.1 置信度等级

| 等级 | 分数范围 | 含义 |
|------|----------|------|
| 极高 | 90-100 | 有大量历史数据支撑 |
| 高 | 75-89 | 有较多类似案例参考 |
| 中 | 50-74 | 行业经验支持，预测较可靠 |
| 低 | 25-49 | 缺乏直接参考，预测不确定性较大 |
| 极低 | 0-24 | 全新的决策场景 |

### 9.2 风险等级

| 等级 | 颜色 | 含义 |
|------|------|------|
| 极低 | 🟢 绿色 | 可直接执行 |
| 低 | 🟢 绿色 | 建议小范围测试 |
| 中低 | 🟡 黄色 | 风险可控，建议测试 |
| 中 | 🟠 橙色 | 需要谨慎评估 |
| 高 | 🔴 红色 | 风险较高，不建议执行 |
| 极高 | 🔴 红色 | 风险极高，禁止执行 |

---

## 10. 后续迭代

### Phase 2 (可选)

- **多方案对比**：同时模拟多个方案并排对比
- **参数敏感性分析**：展示不同参数下的结果变化区间
- **导出报告**：支持导出 PDF/PPT 格式
- **团队协作**：支持评论和分享模拟结果

---

## 11. 验收标准

- [ ] 用户能选择决策模板并填写参数
- [ ] 能提交模拟请求并获得结果
- [ ] 结果包含预测指标、图表、分析、置信度、风险等级
- [ ] 模拟记录能保存到历史记录
- [ ] 用户能查看历史模拟记录
- [ ] 模拟响应时间 < 5秒
- [ ] 规则引擎能正确计算预测值
- [ ] LLM 能生成合理的分析和风险提示
