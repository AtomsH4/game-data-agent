import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI 决策平台 - 游戏数据分析',
  description: '智能游戏数据分析平台，提供实时数据可视化和AI驱动的决策支持',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
        {children}
      </body>
    </html>
  )
}
