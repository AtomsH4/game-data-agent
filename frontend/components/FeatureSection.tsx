"use client"

import React from "react"
import { GlassCard } from "@/components/GlassCard"
import { Badge } from "@/components/ui/badge"
import {
  Brain,
  BarChart3,
  Zap,
  Shield,
  Users,
  Clock,
  ArrowRight,
} from "lucide-react"

const features = [
  {
    icon: Brain,
    title: "AI 智能分析",
    description: "基于深度学习算法，自动识别数据中的关键趋势和异常，提供精准的业务洞察。",
    badge: "核心功能",
    badgeVariant: "default" as const,
  },
  {
    icon: BarChart3,
    title: "可视化报表",
    description: "丰富的图表组件，支持多种数据可视化方式，让数据报告更加直观易懂。",
    badge: "数据展示",
    badgeVariant: "secondary" as const,
  },
  {
    icon: Zap,
    title: "实时数据",
    description: "毫秒级数据同步，实时监控关键指标，第一时间发现业务问题。",
    badge: "高性能",
    badgeVariant: "warning" as const,
  },
  {
    icon: Shield,
    title: "企业级安全",
    description: "数据加密传输，多层权限控制，满足企业级安全合规要求。",
    badge: "安全可靠",
    badgeVariant: "success" as const,
  },
  {
    icon: Users,
    title: "团队协作",
    description: "支持多用户协作，灵活的权限管理，满足团队多样化需求。",
    badge: "协作",
    badgeVariant: "secondary" as const,
  },
  {
    icon: Clock,
    title: "定时报告",
    description: "自动生成日报、周报、月报，定时推送至指定渠道，省时省力。",
    badge: "自动化",
    badgeVariant: "secondary" as const,
  },
]

export function FeatureSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-white to-purple-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            功能特点
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            强大的数据分析能力
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            我们提供一站式的数据分析解决方案，帮助企业快速洞察业务数据，做出更明智的决策。
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <GlassCard
              key={index}
              hover
              className="p-6 group"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-xl font-semibold text-gray-900">
                  {feature.title}
                </h3>
                <Badge variant={feature.badgeVariant} className="text-xs">
                  {feature.badge}
                </Badge>
              </div>
              <p className="text-gray-600 mb-4">{feature.description}</p>
              <div className="flex items-center text-purple-600 font-medium text-sm group-hover:gap-2 transition-all">
                了解更多 <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  )
}
