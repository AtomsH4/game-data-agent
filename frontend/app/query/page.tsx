'use client'
import { useState } from 'react'
import { DashboardLayout } from '@/components/DashboardLayout'
import { DataConfigPanel } from '@/components/DataAgent/DataConfigPanel'
import { ChartGenerator } from '@/components/DataAgent/ChartGenerator'
import { ChartLibrary } from '@/components/DataAgent/ChartLibrary'
import { ReportBuilder } from '@/components/DataAgent/ReportBuilder'

type Step = 'config' | 'charts' | 'library' | 'report'

export default function QueryPage() {
  const [currentStep, setCurrentStep] = useState<Step>('config')
  const [dataSourceId, setDataSourceId] = useState<number | null>(null)
  const [fileId, setFileId] = useState<number | null>(null)
  const [chartLibrary, setChartLibrary] = useState<any[]>([])
  const [selectedChartIds, setSelectedChartIds] = useState<number[]>([])

  const steps = [
    { key: 'config', label: '数据配置' },
    { key: 'charts', label: '图表生成' },
    { key: 'library', label: '图表库' },
    { key: 'report', label: '报表搭建' },
  ]

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">Data Agent</h1>
            <p className="text-sm text-gray-500 mt-1">智能数据分析助手</p>
          </div>
        </header>

        {/* Step Indicator */}
        <div className="bg-white border-b px-6 py-3">
          <div className="flex items-center gap-2">
            {steps.map((step, idx) => (
              <div key={step.key} className="flex items-center">
                <div className={`px-3 py-1 rounded text-sm ${
                  currentStep === step.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {idx + 1}. {step.label}
                </div>
                {idx < steps.length - 1 && <span className="mx-2 text-gray-400">→</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 container mx-auto px-6 py-6 overflow-auto">
          {currentStep === 'config' && (
            <DataConfigPanel
              onComplete={(dsId, fId) => {
                setDataSourceId(dsId)
                setFileId(fId)
                setCurrentStep('charts')
              }}
            />
          )}

          {currentStep === 'charts' && dataSourceId && (
            <ChartGenerator
              dataSourceId={dataSourceId}
              onAddToLibrary={(chart) => {
                setChartLibrary([...chartLibrary, chart])
              }}
              onNext={() => setCurrentStep('library')}
            />
          )}

          {currentStep === 'library' && dataSourceId && (
            <ChartLibrary
              dataSourceId={dataSourceId}
              onSelectCharts={setSelectedChartIds}
              onNext={() => setCurrentStep('report')}
            />
          )}

          {currentStep === 'report' && (
            <ReportBuilder
              chartIds={selectedChartIds}
              onComplete={() => alert('报表创建成功！')}
            />
          )}
        </div>

        {/* Navigation */}
        {currentStep !== 'config' && (
          <div className="bg-white border-t px-6 py-3">
            <button
              onClick={() => {
                const idx = steps.findIndex(s => s.key === currentStep)
                if (idx > 0) setCurrentStep(steps[idx - 1].key as Step)
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              上一步
            </button>
            {currentStep !== 'report' && currentStep !== 'charts' && (
              <button
                onClick={() => {
                  const idx = steps.findIndex(s => s.key === currentStep)
                  if (idx < steps.length - 1) setCurrentStep(steps[idx + 1].key as Step)
                }}
                className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                下一步
              </button>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
