'use client'
import { useState } from 'react'

interface ReportBuilderProps {
  chartIds: number[]
  onComplete: () => void
}

export function ReportBuilder({ chartIds, onComplete }: ReportBuilderProps) {
  const [reportName, setReportName] = useState('我的数据报表')
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/data-agent/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: reportName,
          chart_ids: chartIds,
          layout_config: {
            title: reportName,
            charts: chartIds.map((id, idx) => ({
              chart_id: id,
              position: { x: 0, y: idx * 4, width: 12, height: 4 },
              order: idx + 1
            })),
            theme: 'light'
          }
        }),
      })
      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error_message)
      }
      alert('报表创建成功！')
      onComplete()
    } catch (error) {
      console.error(error)
      alert('保存失败: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="report-builder">
      <h3 className="text-lg font-medium mb-4">报表搭建</h3>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">报表名称</label>
        <input
          value={reportName}
          onChange={(e) => setReportName(e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2"
          placeholder="输入报表名称"
        />
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">已选择 {chartIds.length} 个图表</p>
        <div className="border border-gray-200 rounded-lg p-4 min-h-[200px] bg-gray-50">
          <div className="grid grid-cols-2 gap-4">
            {chartIds.map((id, idx) => (
              <div key={id} className="border border-gray-200 rounded p-2 bg-white">
                <div className="text-xs text-gray-500 mb-1">图表 {idx + 1}</div>
                <div className="h-20 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-sm">
                  图表预览
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={loading || chartIds.length === 0}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? '保存中...' : '保存报表'}
        </button>
      </div>
    </div>
  )
}
