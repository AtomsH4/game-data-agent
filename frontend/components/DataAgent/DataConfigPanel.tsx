'use client'
import { useState } from 'react'

interface DataConfigPanelProps {
  onComplete: (dataSourceId: number, fileId: number) => void
}

export function DataConfigPanel({ onComplete }: DataConfigPanelProps) {
  const [file, setFile] = useState<File | null>(null)
  const [analysisGoal, setAnalysisGoal] = useState('')
  const [pythonCode, setPythonCode] = useState('')
  const [step, setStep] = useState<'upload' | 'code'>('upload')
  const [loading, setLoading] = useState(false)
  const [fileId, setFileId] = useState<number | null>(null)
  const [configId, setConfigId] = useState<number | null>(null)

  const handleUpload = async () => {
    if (!file || !analysisGoal) return
    setLoading(true)

    try {
      // 1. 上传文件
      const formData = new FormData()
      formData.append('file', file)
      const uploadRes = await fetch('/api/data-agent/upload', {
        method: 'POST',
        body: formData,
      })
      const uploadData = await uploadRes.json()
      if (!uploadData.success) {
        throw new Error(uploadData.error_message)
      }
      const fid = uploadData.data.file_id
      setFileId(fid)

      // 2. 生成代码
      const analyzeRes = await fetch('/api/data-agent/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data_file_id: fid, analysis_goal: analysisGoal }),
      })
      const analyzeData = await analyzeRes.json()
      if (!analyzeData.success) {
        throw new Error(analyzeData.error_message)
      }
      setPythonCode(analyzeData.data.python_code)
      setStep('code')
    } catch (error) {
      console.error(error)
      alert('操作失败: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleExecute = async () => {
    if (!fileId) return
    setLoading(true)
    try {
      // 执行代码
      const executeRes = await fetch('/api/data-agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data_file_id: fileId,
          python_code: pythonCode,
        }),
      })
      const executeData = await executeRes.json()
      if (!executeData.success) {
        throw new Error(executeData.error_message)
      }
      const cid = executeData.data.data_source_config_id
      setConfigId(cid)
      onComplete(cid, fileId)
    } catch (error) {
      console.error(error)
      alert('执行失败: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="data-config-panel">
      {step === 'upload' && (
        <div className="upload-section">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">上传数据文件</label>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full border border-gray-300 rounded-lg p-2"
            />
            <p className="text-xs text-gray-500 mt-1">支持 CSV、Excel 文件，最大 10MB</p>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">分析目标</label>
            <textarea
              value={analysisGoal}
              onChange={(e) => setAnalysisGoal(e.target.value)}
              placeholder="例如：分析本月销售额趋势"
              className="w-full border border-gray-300 rounded-lg p-2 h-24"
            />
          </div>
          <button
            onClick={handleUpload}
            disabled={!file || !analysisGoal || loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50 hover:bg-blue-700"
          >
            {loading ? '处理中...' : '生成执行计划'}
          </button>
        </div>
      )}

      {step === 'code' && (
        <div className="code-section">
          <h3 className="text-lg font-medium mb-2">Python 执行代码</h3>
          <p className="text-sm text-gray-600 mb-2">请确认或修改代码后执行</p>
          <textarea
            value={pythonCode}
            onChange={(e) => setPythonCode(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 font-mono text-sm h-64 bg-gray-50"
          />
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleExecute}
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              {loading ? '执行中...' : '执行代码'}
            </button>
            <button
              onClick={() => setStep('upload')}
              className="bg-gray-200 px-6 py-2 rounded-lg hover:bg-gray-300"
            >
              上一步
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
