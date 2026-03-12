"use client"

import React from "react"
import { GlassCard } from "@/components/GlassCard"
import { Badge } from "@/components/ui/badge"
import { Shield, Lock, Award, Users, Star } from "lucide-react"

const stats = [
  { icon: Users, value: "500+", label: "企业客户" },
  { icon: Award, value: "99.9%", label: "客户满意度" },
  { icon: Shield, value: "SOC2", label: "安全认证" },
]

const testimonials = [
  {
    name: "张总监",
    role: "某游戏公司数据负责人",
    content: "AI 决策平台帮助我们大幅提升了数据分析效率，报表生成时间从 2 天缩短到 2 小时。",
    rating: 5,
  },
  {
    name: "李经理",
    role: "某互联网公司运营总监",
    content: "实时数据监控功能让我们能够第一时间发现并解决问题，ROI 提升了 30%。",
    rating: 5,
  },
  {
    name: "王 CTO",
    role: "某科技公司技术负责人",
    content: "系统稳定可靠，API 响应速度快，技术支持团队响应也非常及时。",
    rating: 5,
  },
]

const partners = [
  "腾讯游戏",
  "网易游戏",
  "米哈游",
  "完美世界",
  "游族网络",
]

export function TrustBadges() {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {stats.map((stat, index) => (
            <GlassCard key={index} className="p-8 text-center">
              <stat.icon className="w-10 h-10 mx-auto mb-4 text-purple-600" />
              <div className="text-4xl font-bold text-gray-900 mb-2">
                {stat.value}
              </div>
              <div className="text-gray-600">{stat.label}</div>
            </GlassCard>
          ))}
        </div>

        {/* Partners */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            合作伙伴
          </Badge>
          <p className="text-gray-600 mb-8">众多知名企业信赖的选择</p>
          <div className="flex flex-wrap justify-center gap-8 items-center opacity-60">
            {partners.map((partner, index) => (
              <span
                key={index}
                className="text-xl font-semibold text-gray-400"
              >
                {partner}
              </span>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            客户评价
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            来自客户的真实反馈
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <GlassCard key={index} hover className="p-6">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-5 h-5 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>
              <div className="border-t pt-4">
                <div className="font-semibold text-gray-900">
                  {testimonial.name}
                </div>
                <div className="text-sm text-gray-500">{testimonial.role}</div>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Trust badges */}
        <div className="mt-16 flex flex-wrap justify-center gap-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-200">
            <Shield className="w-5 h-5 text-green-600" />
            <span className="text-green-700 font-medium">SOC2 认证</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200">
            <Lock className="w-5 h-5 text-blue-600" />
            <span className="text-blue-700 font-medium">数据加密</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-200">
            <Award className="w-5 h-5 text-purple-600" />
            <span className="text-purple-700 font-medium">ISO 27001</span>
          </div>
        </div>
      </div>
    </section>
  )
}
