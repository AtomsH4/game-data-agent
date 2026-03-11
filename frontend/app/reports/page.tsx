'use client'
import { useState, useEffect } from 'react'
import { reportsApi } from '@/lib/api'

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => { loadReports() }, [])
  const loadReports = async () => { try { const r = await reportsApi.list(); setReports(r.data) } catch (e) { console.error(e) } }

  return (
    <div className="reports-page">
      <header><h1>📊 报告管理</h1></header>
      <main>
        <div className="reports-list">
          {reports.map(r => (
            <div key={r.id} className="report-card"><h3>{r.title}</h3><p>类型: {r.report_type}</p><p>状态: <span className={`status ${r.status}`}>{r.status}</span></p></div>
          ))}
          {reports.length === 0 && <p className="empty">暂无报告</p>}
        </div>
      </main>
    </div>
  )
}
