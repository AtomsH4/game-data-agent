"use client"

import React, { useEffect, useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/GlassCard"
import * as echarts from "echarts"
import { ArrowRight, Zap, TrendingUp, Brain } from "lucide-react"

export function Hero() {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    chartInstance.current = echarts.init(chartRef.current)

    const option: echarts.EChartsOption = {
      backgroundColor: "transparent",
      grid: {
        top: 20,
        right: 20,
        bottom: 30,
        left: 50,
      },
      xAxis: {
        type: "category",
        data: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
        axisLine: { lineStyle: { color: "rgba(255,255,255,0.3)" } },
        axisLabel: { color: "rgba(255,255,255,0.7)" },
      },
      yAxis: {
        type: "value",
        axisLine: { lineStyle: { color: "rgba(255,255,255,0.3)" } },
        axisLabel: { color: "rgba(255,255,255,0.7)" },
        splitLine: { lineStyle: { color: "rgba(255,255,255,0.1)" } },
      },
      series: [
        {
          data: [820, 932, 901, 934, 1290, 1330, 1320],
          type: "line",
          smooth: true,
          lineStyle: {
            color: "#8b5cf6",
            width: 3,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(139, 92, 246, 0.5)" },
              { offset: 1, color: "rgba(139, 92, 246, 0)" },
            ]),
          },
          itemStyle: {
            color: "#8b5cf6",
          },
        },
        {
          data: [420, 532, 601, 634, 790, 830, 820],
          type: "line",
          smooth: true,
          lineStyle: {
            color: "#06b6d4",
            width: 3,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(6, 182, 212, 0.5)" },
              { offset: 1, color: "rgba(6, 182, 212, 0)" },
            ]),
          },
          itemStyle: {
            color: "#06b6d4",
          },
        },
      ],
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(0,0,0,0.7)",
        borderColor: "rgba(255,255,255,0.2)",
        textStyle: { color: "#fff" },
      },
    }

    chartInstance.current.setOption(option)

    const handleResize = () => chartInstance.current?.resize()
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      chartInstance.current?.dispose()
    }
  }, [])

  return (
    <section className="relative min-h-[90vh] flex items-center hero-gradient overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm mb-6">
              <Zap className="w-4 h-4 text-yellow-400" />
              AI-Powered Analytics
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              智能游戏数据分析
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                驱动业务增长
              </span>
            </h1>

            <p className="text-lg text-gray-300 mb-8 max-w-xl mx-auto lg:mx-0">
              利用先进的 AI 技术，自动分析游戏数据，生成深度洞察报告，
              帮助您做出更明智的决策。
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white">
                免费试用
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Link href="/agent">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  查看演示
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-8 mt-12 justify-center lg:justify-start">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">500+</div>
                <div className="text-sm text-gray-400">企业用户</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">99.9%</div>
                <div className="text-sm text-gray-400">可用性</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">24/7</div>
                <div className="text-sm text-gray-400">技术支持</div>
              </div>
            </div>
          </div>

          {/* Right: Chart visualization */}
          <GlassCard className="p-6" variant="dark">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <span className="text-white font-medium">实时数据展示</span>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-gray-400 text-sm">Live</span>
              </div>
            </div>
            <div ref={chartRef} className="w-full h-[300px]" />
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
