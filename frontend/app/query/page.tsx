'use client'
import QueryPanel from '@/components/QueryPanel'
import { DashboardLayout } from '@/components/DashboardLayout'

export default function QueryPage() {
  return (
    <DashboardLayout>
      <div className="h-full">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">智能问答</h1>
            <p className="text-sm text-gray-500 mt-1">向 AI 助手提问，获取数据分析洞察</p>
          </div>
        </header>

        {/* Content */}
        <div className="container mx-auto px-6 py-6 max-w-4xl">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <QueryPanel />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
