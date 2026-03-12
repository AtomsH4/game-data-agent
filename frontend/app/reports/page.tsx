'use client'

import { useState, useEffect } from 'react'
import { reportsApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Loader2, FileText, Calendar, Plus, RefreshCw, X, Check } from 'lucide-react'

interface Report {
  id: number
  title: string
  report_type: string
  status: string
  content?: any
  created_at?: string
}

const reportTypes = [
  { value: 'revenue', label: '收入分析', icon: '💰' },
  { value: 'user', label: '用户分析', icon: '👥' },
  { value: 'retention', label: '留存分析', icon: '📈' },
  { value: 'daily', label: '日报', icon: '📅' },
  { value: 'weekly', label: '周报', icon: '📊' },
  { value: 'monthly', label: '月报', icon: '📑' },
]

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const [selectedType, setSelectedType] = useState('revenue')
  const [customTitle, setCustomTitle] = useState('')

  const loadReports = async () => {
    setLoading(true)
    try {
      const response = await reportsApi.list()
      setReports(response.data || [])
    } catch (error) {
      console.error('Failed to load reports:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  const handleGenerateReport = async () => {
    setGenerating(true)
    try {
      const title = customTitle || `${new Date().getFullYear()}年${new Date().getMonth() + 1}月${reportTypes.find(t => t.value === selectedType)?.label}`
      await reportsApi.createAndGenerate({
        title,
        report_type: selectedType
      })
      await loadReports()
      setShowDialog(false)
      setCustomTitle('')
    } catch (error) {
      console.error('Failed to generate report:', error)
    } finally {
      setGenerating(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500'
      case 'processing':
        return 'bg-yellow-500'
      case 'failed':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return '已完成'
      case 'processing':
        return '处理中'
      case 'failed':
        return '失败'
      default:
        return status
    }
  }

  const getReportTypeLabel = (type: string) => {
    return reportTypes.find(t => t.value === type)?.label || type
  }

  const getReportTypeIcon = (type: string) => {
    return reportTypes.find(t => t.value === type)?.icon || '📄'
  }

  return (
    <DashboardLayout>
      <div className="h-full">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">分析报表</h1>
                <p className="text-sm text-gray-500 mt-1">查看和管理数据分析报告</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={loadReports}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  刷新
                </button>
                <button
                  onClick={() => setShowDialog(true)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700"
                >
                  <Plus className="w-4 h-4" />
                  生成报告
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="container mx-auto px-6 py-6">
          {loading && reports.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
            </div>
          ) : reports.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reports.map((report) => (
                <Card key={report.id} className="hover:shadow-md transition-shadow cursor-pointer group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base font-medium group-hover:text-purple-600">
                        {report.title}
                      </CardTitle>
                      <span className={`w-2 h-2 rounded-full ${getStatusColor(report.status)}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {getReportTypeIcon(report.report_type)} {getReportTypeLabel(report.report_type)}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {getStatusLabel(report.status)}
                        </Badge>
                      </div>
                      {report.created_at && (
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar className="w-3 h-3" />
                          {new Date(report.created_at).toLocaleDateString('zh-CN')}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无报告</h3>
              <p className="text-gray-500 mb-6">点击"生成报告"创建新的数据分析报告</p>
              <button
                onClick={() => setShowDialog(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700"
              >
                <Plus className="w-4 h-4" />
                生成报告
              </button>
            </div>
          )}
        </div>

        {/* Generate Dialog */}
        {showDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
              <div className="flex items-center justify-between px-6 py-4 border-b">
                <h3 className="text-lg font-semibold">生成分析报告</h3>
                <button
                  onClick={() => setShowDialog(false)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    报告类型
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {reportTypes.map((type) => (
                      <button
                        key={type.value}
                        onClick={() => setSelectedType(type.value)}
                        className={`p-3 rounded-lg border-2 text-left transition-colors ${
                          selectedType === type.value
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <span className="text-lg mr-2">{type.icon}</span>
                        <span className="font-medium">{type.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    报告标题（可选）
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder={`${new Date().getFullYear()}年${new Date().getMonth() + 1}月${reportTypes.find(t => t.value === selectedType)?.label}`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50 rounded-b-xl">
                <button
                  onClick={() => setShowDialog(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  取消
                </button>
                <button
                  onClick={handleGenerateReport}
                  disabled={generating}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      生成报告
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
