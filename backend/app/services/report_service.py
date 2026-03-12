# backend/app/services/report_service.py
"""Report generation service"""
import random
from datetime import datetime, timedelta
from typing import Dict, Any


class ReportGenerator:
    """Generate realistic report data based on report type"""

    def __init__(self):
        self.months = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"]

    def generate(self, report_type: str, title: str) -> Dict[str, Any]:
        """Generate report content based on type"""
        generators = {
            "revenue": self._generate_revenue_report,
            "user": self._generate_user_report,
            "retention": self._generate_retention_report,
            "daily": self._generate_daily_report,
            "weekly": self._generate_weekly_report,
            "monthly": self._generate_monthly_report,
        }
        generator = generators.get(report_type, self._generate_general_report)
        return generator(title)

    def _generate_revenue_report(self, title: str) -> Dict[str, Any]:
        """Generate revenue analysis report"""
        base_revenue = 8500000
        return {
            "type": "revenue",
            "title": title,
            "summary": {
                "total_revenue": base_revenue,
                "revenue_change": f"{random.uniform(-10, 20):.1f}%",
                "arpu": 128,
                "arpu_change": f"{random.uniform(-5, 15):.1f}%",
            },
            "metrics": {
                "daily_revenue": [
                    {"date": f"2024-03-{i:02d}", "value": random.randint(200000, 350000)}
                    for i in range(1, 32)
                ],
                "revenue_by_channel": [
                    {"channel": "iOS", "revenue": base_revenue * 0.45, "percentage": "45%"},
                    {"channel": "Android", "revenue": base_revenue * 0.35, "percentage": "35%"},
                    {"channel": "PC", "revenue": base_revenue * 0.20, "percentage": "20%"},
                ],
                "top_products": [
                    {"name": "首充礼包", "revenue": 1200000},
                    {"name": "月卡", "revenue": 850000},
                    {"name": "抽卡", "revenue": 2100000},
                    {"name": "战令", "revenue": 650000},
                ],
            },
            "insights": [
                "本月收入环比增长12%，主要来自春节活动收入",
                "iOS渠道收入占比最高，达到45%",
                "抽卡收入贡献最大，占总收入25%",
            ],
            "recommendations": [
                "建议增加iOS渠道广告投放",
                "建议优化首充礼包性价比",
                "建议推出限时返利活动刺激消费",
            ],
        }

    def _generate_user_report(self, title: str) -> Dict[str, Any]:
        """Generate user analysis report"""
        return {
            "type": "user",
            "title": title,
            "summary": {
                "total_users": 5200000,
                "daily_active": 485000,
                "monthly_active": 2100000,
                "new_users": 85000,
            },
            "metrics": {
                "dau_trend": [
                    {"date": f"2024-03-{i:02d}", "value": random.randint(400000, 550000)}
                    for i in range(1, 32)
                ],
                "user_distribution": [
                    {"segment": " whale", "count": 5200, "percentage": "1%", "revenue": 2550000},
                    {"segment": " dolphin", "count": 52000, "percentage": "10%", "revenue": 2975000},
                    {"segment": " minnow", "count": 208000, "percentage": "40%", "revenue": 1664000},
                    {"segment": "免费用户", "count": 2600000, "percentage": "50%", "revenue": 0},
                ],
                "user_source": [
                    {"source": "自然流量", "users": 35000, "percentage": "41%"},
                    {"source": "广告投放", "users": 30000, "percentage": "35%"},
                    {"source": "社交推荐", "users": 15000, "percentage": "18%"},
                    {"source": "其他", "users": 5000, "percentage": "6%"},
                ],
            },
            "insights": [
                "DAU稳中有升，本月峰值达到55万",
                "新增用户85%来自iOS平台",
                "用户留存率达到行业平均水平",
            ],
            "recommendations": [
                "建议优化Android端安装转化率",
                "建议增加社交裂变活动",
                "建议针对免费用户设计转化活动",
            ],
        }

    def _generate_retention_report(self, title: str) -> Dict[str, Any]:
        """Generate retention analysis report"""
        return {
            "type": "retention",
            "title": title,
            "summary": {
                "d1_retention": "38%",
                "d7_retention": "15%",
                "d30_retention": "5.2%",
                "retention_trend": "+2.1%",
            },
            "metrics": {
                "retention_curve": [
                    {"day": 1, "rate": 38},
                    {"day": 2, "rate": 28},
                    {"day": 3, "rate": 23},
                    {"day": 7, "rate": 15},
                    {"day": 14, "rate": 8.5},
                    {"day": 30, "rate": 5.2},
                ],
                "cohort_analysis": [
                    {"cohort": "2024-02", "d1": "40%", "d7": "16%", "d30": "5.8%"},
                    {"cohort": "2024-01", "d1": "38%", "d7": "15%", "d30": "5.2%"},
                    {"cohort": "2023-12", "d1": "36%", "d7": "14%", "d30": "4.9%"},
                ],
                "by_channel": [
                    {"channel": "iOS", "d1": "42%", "d7": "18%"},
                    {"channel": "Android", "d1": "35%", "d7": "13%"},
                    {"channel": "PC", "d1": "45%", "d7": "20%"},
                ],
            },
            "insights": [
                "次留率达到38%，超过行业均值35%",
                "PC端用户留存表现最佳",
                "Android端留存相对较低，需重点优化",
            ],
            "recommendations": [
                "建议针对Android端优化新手引导流程",
                "建议增加首日登录奖励",
                "建议关注流失用户特征进行召回",
            ],
        }

    def _generate_daily_report(self, title: str) -> Dict[str, Any]:
        """Generate daily report"""
        return {
            "type": "daily",
            "title": title,
            "date": datetime.now().strftime("%Y-%m-%d"),
            "summary": {
                "revenue": random.randint(250000, 350000),
                "dau": random.randint(450000, 520000),
                "new_users": random.randint(2000, 5000),
                "paying_users": random.randint(12000, 18000),
            },
            "metrics": {
                "realtime": {
                    "online": random.randint(80000, 150000),
                    "payment_count": random.randint(500, 1500),
                },
            },
            "alerts": [
                {"type": "warning", "message": "DAU较昨日下降5%"},
                {"type": "info", "message": "当前正在进行春节活动"},
            ],
        }

    def _generate_weekly_report(self, title: str) -> Dict[str, Any]:
        """Generate weekly report"""
        return {
            "type": "weekly",
            "title": title,
            "week": f"第{((datetime.now() - datetime(2024, 1, 1)).days // 7) + 1}周",
            "summary": {
                "revenue": random.randint(2000000, 3000000),
                "dau_avg": random.randint(450000, 520000),
                "new_users": random.randint(30000, 50000),
            },
            "highlights": [
                "本周收入环比增长8%",
                "新增用户达到预期目标",
                "付费转化率提升至3.5%",
            ],
        }

    def _generate_monthly_report(self, title: str) -> Dict[str, Any]:
        """Generate monthly report"""
        month = self.months[datetime.now().month - 1]
        return {
            "type": "monthly",
            "title": title,
            "month": month,
            "summary": {
                "revenue": 8500000,
                "revenue_yoy": "+15%",
                "revenue_mom": "+8%",
                "dau_avg": 485000,
                "new_users": 85000,
                "arpu": 128,
            },
            "metrics": {
                "revenue_trend": [
                    {"month": self.months[i - 1], "value": random.randint(6000000, 9000000)}
                    for i in range(1, datetime.now().month + 1)
                ],
            },
            "insights": [
                f"{month}收入创年内新高",
                "春节活动带来显著增量",
                "用户活跃度整体稳定",
            ],
            "recommendations": [
                "建议持续优化付费转化漏斗",
                "建议加强用户召回机制",
                "建议准备下月运营活动",
            ],
        }

    def _generate_general_report(self, title: str) -> Dict[str, Any]:
        """Generate general report"""
        return {
            "type": "general",
            "title": title,
            "generated_at": datetime.now().isoformat(),
            "data": "Report data placeholder",
        }
