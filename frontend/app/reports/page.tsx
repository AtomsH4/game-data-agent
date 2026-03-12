'use client'

import { useState, useEffect } from 'react'
import { reportsApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Loader2, FileText, Calendar, Plus, RefreshCw } from 'lucide-react'

interface Report {
  id: number
  title: string
  report_type: string
  status: string
  created_at?: string
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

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
    switch (type) {
      case 'revenue':
        return '收入分析'
      case 'user':
        return '用户分析'
      case 'retention':
        return '留存分析'
      case 'daily':
        return '日报'
      case 'weekly':
        return '周报'
      case 'monthly':
        return '月报'
      default:
        return type
    }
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
                <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700">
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
                          {getReportTypeLabel(report.report_type)}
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
              <button className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700">
                <Plus className="w-4 h-4" />
                生成报告
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
