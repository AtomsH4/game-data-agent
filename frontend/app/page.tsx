'use client'
import Link from 'next/link'
import Chart from '@/components/Chart'
import type { EChartsOption } from 'echarts'

export default function Home() {
  const chartOption: EChartsOption = {
    title: { text: '收入趋势' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
    yAxis: { type: 'value', name: '收入(万元)' },
    series: [{ data: [820, 932, 901, 934, 890, 850], type: 'line', smooth: true, areaStyle: { opacity: 0.3 } }]
  }

  return (
    <div className="home">
      <header><h1>🎮 AI 决策平台</h1><nav><Link href="/">经营概览</Link><Link href="/query">智能问答</Link><Link href="/reports">报告管理</Link></nav></header>
      <main>
        <section className="metrics">
          <div className="metric-card"><h3>本月收入</h3><p className="value">850万</p><p className="change down">↓ 5.2%</p></div>
          <div className="metric-card"><h3>DAU</h3><p className="value">45万</p><p className="change down">↓ 3.1%</p></div>
          <div className="metric-card"><h3>ARPPU</h3><p className="value">128元</p><p className="change up">↑ 2.1%</p></div>
          <div className="metric-card"><h3>付费率</h3><p className="value">3.2%</p><p className="change down">↓ 0.5%</p></div>
        </section>
        <section className="chart-section"><h2>收入趋势</h2><Chart options={chartOption} height={300} /></section>
        <section className="ai-insight">
          <h2>🤖 AI 智能解读</h2>
          <div className="insight-content"><p>本月收入环比下降5.2%，主要受以下因素影响：</p><ul><li>付费用户数环比下降5%（主因）</li><li>ARPPU小幅下降2.1%</li></ul></div>
        </section>
      </main>
    </div>
  )
}
