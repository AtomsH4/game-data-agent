'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import QueryPanel from '@/components/QueryPanel'
import { reportsApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DashboardLayout } from '@/components/DashboardLayout'
import { BarChart3, MessageSquare, Loader2 as LoaderIcon, FileText, TrendingUp, Calendar } from 'lucide-react'

type TabType = 'reports' | 'chat'

interface Report {
  id: number
  title: string
  report_type: string
  status: string
  created_at?: string
}

function AgentContent() {
  const searchParams = useSearchParams()
  const initialTab = (searchParams.get('tab') as TabType) || 'reports'
  const [activeTab, setActiveTab] = useState<TabType>(initialTab)
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(false)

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

  // Load reports when switching to reports tab
  const handleTabChange = async (tab: TabType) => {
    setActiveTab(tab)
    if (tab === 'reports' && reports.length === 0) {
      await loadReports()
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

  const getReportTypeLabel = (type: string) => {
    switch (type) {
      case 'revenue':
        return '收入分析'
      case 'user':
        return '用户分析'
      case 'retention':
        return '留存分析'
      default:
        return type
    }
  }

  return (
    <div className="h-full">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Agent 工作台</h1>
              <p className="text-sm text-gray-500">智能数据分析助手</p>
            </div>
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
              <TrendingUp className="w-3 h-3 mr-1" />
              AI Powered
            </Badge>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-6">
          <nav className="flex gap-1 -mb-px">
            <button
              onClick={() => handleTabChange('reports')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'reports'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              分析报表
            </button>
            <button
              onClick={() => handleTabChange('chat')}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'chat'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              智能问答
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-6">
        {activeTab === 'reports' ? (
          <div className="reports-section">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">数据分析报告</h2>
              <button
                onClick={loadReports}
                disabled={loading}
                className="text-sm text-purple-600 hover:text-purple-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <LoaderIcon className="w-4 h-4 inline mr-1 animate-spin" />
                    加载中...
                  </>
                ) : (
                  '刷新'
                )}
              </button>
            </div>

            {loading && reports.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <LoaderIcon className="w-8 h-8 text-purple-600 animate-spin" />
              </div>
            ) : reports.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {reports.map((report) => (
                  <Card key={report.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base font-medium">
                          {report.title}
                        </CardTitle>
                        <span className={`w-2 h-2 rounded-full ${getStatusColor(report.status)}`} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <Badge variant="secondary" className="text-xs">
                          {getReportTypeLabel(report.report_type)}
                        </Badge>
                        {report.created_at && (
                          <span className="flex items-center gap-1">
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
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">暂无报告数据</p>
                <p className="text-sm text-gray-400 mt-1">点击上方的"刷新"按钮加载数据</p>
              </div>
            )}
          </div>
        ) : (
          <div className="chat-section max-w-4xl mx-auto">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">智能问答</h2>
              <p className="text-sm text-gray-500">向 AI 助手提问，获取数据分析洞察</p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <QueryPanel />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function LoadingFallback() {
  return (
    <DashboardLayout>
      <div className="h-full flex items-center justify-center">
        <LoaderIcon className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    </DashboardLayout>
  )
}

export default function AgentPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <DashboardLayout>
        <AgentContent />
      </DashboardLayout>
    </Suspense>
  )
}
