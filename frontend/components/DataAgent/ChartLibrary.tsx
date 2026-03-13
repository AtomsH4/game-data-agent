'use client'
import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface ChartLibraryProps {
  dataSourceId: number
  onSelectCharts: (chartIds: number[]) => void
  onNext: () => void
}

// 模拟数据
const mockChartData = [
  { name: 'A', value: 400 },
  { name: 'B', value: 300 },
  { name: 'C', value: 200 },
]

export function ChartLibrary({ dataSourceId, onSelectCharts, onNext }: ChartLibraryProps) {
  const [charts, setCharts] = useState<any[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCharts()
  }, [dataSourceId])

  const loadCharts = async () => {
    try {
      const res = await fetch(`/api/data-agent/charts/${dataSourceId}`)
      const data = await res.json()
      if (data.success) {
        setCharts(data.data || [])
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSelect = (id: number) => {
    const newSelected = selectedIds.includes(id)
      ? selectedIds.filter(i => i !== id)
      : [...selectedIds, id]
    setSelectedIds(newSelected)
    onSelectCharts(newSelected)
  }

  const renderChart = (chart: any) => {
    const ChartComponent = chart.chart_type === 'line' ? LineChart :
      chart.chart_type === 'pie' ? PieChart : BarChart
    const DataComponent = chart.chart_type === 'line' ? Line :
      chart.chart_type === 'pie' ? Pie : Bar

    return (
      <ResponsiveContainer width="100%" height={150}>
        <ChartComponent data={mockChartData}>
          <DataComponent dataKey="value" />
        </ChartComponent>
      </ResponsiveContainer>
    )
  }

  return (
    <div className="chart-library">
      <h3 className="text-lg font-medium mb-4">图表库</h3>

      {loading ? (
        <p className="text-gray-500">加载中...</p>
      ) : charts.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">暂无图表，请先生成图表</p>
          <p className="text-sm text-gray-400">返回上一步生成图表</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {charts.map((chart) => (
            <div
              key={chart.chart_id}
              className={`border rounded-lg p-3 cursor-pointer transition-all ${
                selectedIds.includes(chart.chart_id)
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => toggleSelect(chart.chart_id)}
            >
              <div className="text-sm font-medium mb-2">{chart.name}</div>
              {renderChart(chart)}
            </div>
          ))}
        </div>
      )}

      <p className="text-sm text-gray-500 mt-4">点击选择图表，已选 {selectedIds.length} 个</p>

      <div className="flex gap-2 mt-4">
        <button
          onClick={onNext}
          disabled={selectedIds.length === 0}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          进入报表搭建
        </button>
      </div>
    </div>
  )
}
