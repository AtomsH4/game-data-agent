'use client'
import { useState } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface ChartGeneratorProps {
  dataSourceId: number
  onAddToLibrary: (chart: any) => void
  onNext: () => void
}

const CHART_TYPES = [
  { type: 'line', label: '折线图', icon: '📈' },
  { type: 'bar', label: '柱状图', icon: '📊' },
  { type: 'pie', label: '饼图', icon: '🥧' },
]

// 模拟数据
const chartData = [
  { name: '1月', value: 400 },
  { name: '2月', value: 300 },
  { name: '3月', value: 600 },
  { name: '4月', value: 200 },
]

export function ChartGenerator({ dataSourceId, onAddToLibrary, onNext }: ChartGeneratorProps) {
  const [chartType, setChartType] = useState('bar')
  const [title, setTitle] = useState('')
  const [xAxis, setXAxis] = useState('')
  const [yAxis, setYAxis] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/data-agent/chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data_source_id: dataSourceId,
          chart_type: chartType,
          title: title || '未命名图表',
          x_axis: xAxis,
          y_axis: yAxis,
        }),
      })
      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error_message)
      }
      onAddToLibrary(data.data)
      alert('图表已添加到图表库')
    } catch (error) {
      console.error(error)
      alert('生成失败: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const renderPreview = () => {
    const ChartComponent = chartType === 'line' ? LineChart : chartType === 'pie' ? PieChart : BarChart
    const DataComponent = chartType === 'line' ? Line : chartType === 'pie' ? Pie : Bar

    return (
      <ResponsiveContainer width="100%" height={300}>
        <ChartComponent data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <DataComponent dataKey="value" />
        </ChartComponent>
      </ResponsiveContainer>
    )
  }

  return (
    <div className="chart-generator">
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">选择图表类型</label>
        <div className="flex gap-2">
          {CHART_TYPES.map((ct) => (
            <button
              key={ct.type}
              onClick={() => setChartType(ct.type)}
              className={`px-4 py-2 rounded-lg border ${
                chartType === ct.type
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {ct.icon} {ct.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">图表标题</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
            placeholder="输入图表标题"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">X轴字段</label>
          <input
            value={xAxis}
            onChange={(e) => setXAxis(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
            placeholder="X轴字段"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Y轴字段</label>
          <input
            value={yAxis}
            onChange={(e) => setYAxis(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
            placeholder="Y轴字段"
          />
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
        <h4 className="text-sm font-medium mb-2">图表预览</h4>
        {renderPreview()}
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? '生成中...' : '添加到图表库'}
        </button>
        <button
          onClick={onNext}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
        >
          完成图表配置
        </button>
      </div>
    </div>
  )
}
