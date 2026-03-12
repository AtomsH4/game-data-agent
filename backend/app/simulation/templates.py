# backend/app/simulation/templates.py
"""Decision template definitions"""

TEMPLATES = {
    "retention_activity": {
        "id": "retention_activity",
        "name": "留存活动",
        "description": "通过各类活动提升用户留存",
        "parameters": [
            {"name": "activity_type", "type": "select", "label": "活动类型",
             "options": ["签到活动", "任务系统", "排行榜", "限时活动"], "required": True},
            {"name": "reward_level", "type": "select", "label": "奖励力度",
             "options": ["低", "中低", "中等", "中高", "高"], "required": True},
            {"name": "duration_days", "type": "select", "label": "持续时间",
             "options": ["3", "7", "14", "30"], "required": True},
            {"name": "target_user", "type": "select", "label": "目标用户",
             "options": ["全用户", "新用户", "活跃用户", "流失预警用户"], "required": True},
            {"name": "budget", "type": "select", "label": "预算范围",
             "options": ["1万以下", "1-5万", "5-10万", "10万以上"], "required": False}
        ],
        "output_metrics": ["次日留存", "七日留存", "DAU", "付费率"]
    },
    "onboarding_optimization": {
        "id": "onboarding_optimization",
        "name": "新手引导优化",
        "description": "优化新手引导流程，提升初期付费转化",
        "parameters": [
            {"name": "optimization_point", "type": "select", "label": "优化点",
             "options": ["流程简化", "奖励前置", "目标明确", "情感连接"], "required": True},
            {"name": "change_scope", "type": "select", "label": "改动范围",
             "options": ["小幅优化", "中等改动", "大幅改版"], "required": True},
            {"name": "target_user", "type": "select", "label": "目标用户",
             "options": ["新增用户", "回流用户"], "required": True}
        ],
        "output_metrics": ["首日付费转化率", "七日留存率", "平均付费金额", "用户完成率"]
    },
    "monetization_activity": {
        "id": "monetization_activity",
        "name": "付费活动",
        "description": "通过各类付费活动提升收入",
        "parameters": [
            {"name": "activity_type", "type": "select", "label": "活动类型",
             "options": ["限时折扣", "礼包直购", "抽奖活动", "月卡周卡"], "required": True},
            {"name": "discount_level", "type": "select", "label": "折扣力度",
             "options": ["9折", "8折", "7折", "6折及以下"], "required": True},
            {"name": "target_payment_point", "type": "select", "label": "目标付费点",
             "options": ["首充", "礼包", "抽卡", "订阅"], "required": True},
            {"name": "target_user", "type": "select", "label": "目标用户",
             "options": ["全部付费用户", "大R", "中R", "小R", "潜在付费用户"], "required": True}
        ],
        "output_metrics": ["ARPPU", "付费率", "总收入", "付费用户数"]
    },
    "feature_launch": {
        "id": "feature_launch",
        "name": "功能上线",
        "description": "新功能发布的效果预测",
        "parameters": [
            {"name": "feature_type", "type": "select", "label": "功能类型",
             "options": ["社交功能", "战斗系统", "养成系统", "商业化功能"], "required": True},
            {"name": "promotion_level", "type": "select", "label": "推广力度",
             "options": ["轻度推广", "中度推广", "全量推广"], "required": True},
            {"name": "expected_impact", "type": "select", "label": "预期影响",
             "options": ["提升留存", "提升付费", "提升活跃", "综合"], "required": True}
        ],
        "output_metrics": ["DAU", "留存率", "付费率", "使用时长"]
    }
}
