"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import { Badge } from "@/components/ui/badge"
import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

const plans = [
  {
    name: "免费版",
    price: "¥0",
    description: "适合个人用户和小型团队",
    features: [
      { name: "基础数据分析", included: true },
      { name: "5 个数据源", included: true },
      { name: "每日报告", included: true },
      { name: "AI 智能分析", included: false },
      { name: "自定义报表", included: false },
      { name: "API 访问", included: false },
      { name: "专属客服", included: false },
    ],
    cta: "立即开始",
    popular: false,
  },
  {
    name: "专业版",
    price: "¥299",
    period: "/月",
    description: "适合成长型企业",
    features: [
      { name: "完整数据分析", included: true },
      { name: "无限数据源", included: true },
      { name: "实时报告", included: true },
      { name: "AI 智能分析", included: true },
      { name: "自定义报表", included: true },
      { name: "API 访问", included: true },
      { name: "专属客服", included: false },
    ],
    cta: "立即升级",
    popular: true,
  },
  {
    name: "企业版",
    price: "¥999",
    period: "/月",
    description: "适合大型企业",
    features: [
      { name: "完整数据分析", included: true },
      { name: "无限数据源", included: true },
      { name: "实时报告", included: true },
      { name: "AI 智能分析", included: true },
      { name: "自定义报表", included: true },
      { name: "API 访问", included: true },
      { name: "专属客服", included: true },
    ],
    cta: "联系销售",
    popular: false,
  },
]

export function PricingTable() {
  return (
    <section className="py-24 bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            价格方案
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            透明定价，按需选择
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            灵活的定价方案，满足不同规模企业的需求。所有方案均可免费试用 14 天。
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <GlassCard
              key={index}
              hover
              className={cn(
                "p-8 relative",
                plan.popular && "ring-2 ring-purple-500 scale-105 z-10"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-purple-600 text-white px-4">
                    最受欢迎
                  </Badge>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-gray-900">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-gray-500">{plan.period}</span>
                  )}
                </div>
                <p className="text-gray-600 mt-2">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    {feature.included ? (
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <X className="w-5 h-5 text-gray-300 flex-shrink-0" />
                    )}
                    <span
                      className={
                        feature.included ? "text-gray-700" : "text-gray-400"
                      }
                    >
                      {feature.name}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                className={cn(
                  "w-full",
                  plan.popular
                    ? "bg-purple-600 hover:bg-purple-700"
                    : "bg-gray-900 hover:bg-gray-800"
                )}
              >
                {plan.cta}
              </Button>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  )
}
