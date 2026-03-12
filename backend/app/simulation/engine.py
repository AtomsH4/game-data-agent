# backend/app/simulation/engine.py
"""Rule engine - prediction calculation based on industry experience"""

# Experience coefficients
REWARD_LEVEL_COEFFICIENTS = {
    "低": 0.8, "中低": 0.9, "中等": 1.0, "中高": 1.2, "高": 1.3
}

ACTIVITY_TYPE_COEFFICIENTS = {
    "签到活动": 1.0, "任务系统": 1.1, "排行榜": 1.2, "限时活动": 1.15,
    "限时折扣": 1.1, "礼包直购": 1.0, "抽奖活动": 1.3, "月卡周卡": 1.15
}

USER_SEGMENT_COEFFICIENTS = {
    "全用户": 1.0, "新用户": 1.3, "活跃用户": 1.0, "流失预警用户": 0.8,
    "回流用户": 1.1, "全部付费用户": 1.0, "大R": 1.2, "中R": 1.0,
    "小R": 0.9, "潜在付费用户": 1.1, "新增用户": 1.2
}

CHANGE_SCOPE_COEFFICIENTS = {
    "小幅优化": 0.8, "中等改动": 1.0, "大幅改版": 1.3
}

PROMOTION_LEVEL_COEFFICIENTS = {
    "轻度推广": 0.8, "中度推广": 1.0, "全量推广": 1.3
}

# Base predictions (industry average)
BASE_PREDICTIONS = {
    "retention_activity": {
        "次日留存": {"base": 2.0, "unit": "%"},
        "七日留存": {"base": 1.0, "unit": "%"},
        "DAU": {"base": 1.5, "unit": "%"},
        "付费率": {"base": 0.1, "unit": "%"}
    },
    "onboarding_optimization": {
        "首日付费转化率": {"base": 0.5, "unit": "%"},
        "七日留存率": {"base": 1.5, "unit": "%"},
        "平均付费金额": {"base": 10, "unit": "元"},
        "用户完成率": {"base": 5, "unit": "%"}
    },
    "monetization_activity": {
        "ARPPU": {"base": 5, "unit": "%"},
        "付费率": {"base": 0.2, "unit": "%"},
        "总收入": {"base": 8, "unit": "%"},
        "付费用户数": {"base": 3, "unit": "%"}
    },
    "feature_launch": {
        "DAU": {"base": 2, "unit": "%"},
        "留存率": {"base": 1.0, "unit": "%"},
        "付费率": {"base": 0.1, "unit": "%"},
        "使用时长": {"base": 5, "unit": "%"}
    }
}


class SimulationEngine:
    """Rule engine for calculating predictions"""

    def __init__(self):
        self.reward_coeffs = REWARD_LEVEL_COEFFICIENTS
        self.activity_coeffs = ACTIVITY_TYPE_COEFFICIENTS
        self.user_coeffs = USER_SEGMENT_COEFFICIENTS
        self.change_coeffs = CHANGE_SCOPE_COEFFICIENTS
        self.promotion_coeffs = PROMOTION_LEVEL_COEFFICIENTS

    def calculate(self, template_id: str, parameters: dict) -> dict:
        """Calculate prediction results"""
        if template_id == "retention_activity":
            return self._calculate_retention(parameters)
        elif template_id == "onboarding_optimization":
            return self._calculate_onboarding(parameters)
        elif template_id == "monetization_activity":
            return self._calculate_monetization(parameters)
        elif template_id == "feature_launch":
            return self._calculate_feature(parameters)
        else:
            raise ValueError(f"Unknown template: {template_id}")

    def _calculate_retention(self, params: dict) -> dict:
        """Calculate retention activity prediction"""
        reward = params.get("reward_level", "中等")
        activity = params.get("activity_type", "签到活动")
        target = params.get("target_user", "全用户")
        duration = int(params.get("duration_days", 7))

        # Calculate combined coefficient
        coeff = (
            self.reward_coeffs.get(reward, 1.0) *
            self.activity_coeffs.get(activity, 1.0) *
            self.user_coeffs.get(target, 1.0)
        )

        # Duration adjustment
        duration_factor = 1.0 if duration <= 7 else (1.1 if duration <= 14 else 1.2)

        base_preds = BASE_PREDICTIONS["retention_activity"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff * duration_factor, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(reward, activity, target)
            })

        # Estimate cost
        budget = params.get("budget", "1-5万")
        cost_map = {"1万以下": "5千-1万", "1-5万": "1-5万", "5-10万": "5-10万", "10万以上": "10万+"}
        estimated_cost = cost_map.get(budget, "1-5万")

        return {
            "metrics": metrics,
            "estimated_cost": estimated_cost,
            "roi": "预计 ROI: 1:2.5"
        }

    def _calculate_onboarding(self, params: dict) -> dict:
        """Calculate onboarding optimization prediction"""
        point = params.get("optimization_point", "流程简化")
        scope = params.get("change_scope", "中等改动")
        target = params.get("target_user", "新增用户")

        coeff = self.change_coeffs.get(scope, 1.0) * self.user_coeffs.get(target, 1.0)

        base_preds = BASE_PREDICTIONS["onboarding_optimization"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(None, point, target)
            })

        return {"metrics": metrics}

    def _calculate_monetization(self, params: dict) -> dict:
        """Calculate monetization activity prediction"""
        activity = params.get("activity_type", "限时折扣")
        discount = params.get("discount_level", "8折")
        target = params.get("target_user", "全部付费用户")

        # Discount coefficient
        discount_map = {"9折": 0.8, "8折": 1.0, "7折": 1.2, "6折及以下": 1.5}
        discount_coeff = discount_map.get(discount, 1.0)

        coeff = self.activity_coeffs.get(activity, 1.0) * discount_coeff * self.user_coeffs.get(target, 1.0)

        base_preds = BASE_PREDICTIONS["monetization_activity"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(discount, activity, target)
            })

        return {"metrics": metrics}

    def _calculate_feature(self, params: dict) -> dict:
        """Calculate feature launch prediction"""
        feature = params.get("feature_type", "社交功能")
        promotion = params.get("promotion_level", "中度推广")
        impact = params.get("expected_impact", "综合")

        coeff = self.promotion_coeffs.get(promotion, 1.0)

        base_preds = BASE_PREDICTIONS["feature_launch"]
        metrics = []
        for name, info in base_preds.items():
            change = round(info["base"] * coeff, 1)
            metrics.append({
                "name": name,
                "current": self._get_current_value(name),
                "change": f"+{change}{info['unit']}" if change > 0 else f"{change}{info['unit']}",
                "confidence": self._get_confidence(None, feature, promotion)
            })

        return {"metrics": metrics}

    def _get_current_value(self, metric_name: str) -> str:
        """Get current metric value (simulated data)"""
        current_values = {
            "次日留存": "35%", "七日留存": "15%", "DAU": "50万", "付费率": "3.2%",
            "首日付费转化率": "2.5%", "七日留存率": "18%", "平均付费金额": "68元", "用户完成率": "45%",
            "ARPPU": "128元", "总收入": "850万", "付费用户数": "1.6万",
            "留存率": "35%", "使用时长": "45分钟"
        }
        return current_values.get(metric_name, "N/A")

    def _get_confidence(self, param1, param2, param3) -> str:
        """Calculate confidence level"""
        # Simplified logic: determine based on parameter certainty
        known_params = sum([1 for p in [param1, param2, param3] if p is not None])
        if known_params >= 3:
            return "高"
        elif known_params == 2:
            return "中"
        else:
            return "低"
