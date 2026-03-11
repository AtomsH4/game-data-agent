'use client'
import React, { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface ChartProps {
  options: echarts.EChartsOption
  height?: number | string
}

export default function Chart({ options, height = 400 }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return
    chartInstance.current = echarts.init(chartRef.current)
    return () => chartInstance.current?.dispose()
  }, [])

  useEffect(() => {
    if (!chartInstance.current) return
    chartInstance.current.setOption(options)
  }, [options])

  return <div ref={chartRef} style={{ width: '100%', height }} />
}
