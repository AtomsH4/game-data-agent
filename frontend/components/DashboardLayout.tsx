"use client"

import { ReactNode } from "react"
import { DashboardSidebar } from "@/components/DashboardSidebar"

interface DashboardLayoutProps {
  children: ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Fixed Sidebar */}
      <aside className="w-64 flex-shrink-0">
        <DashboardSidebar />
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
