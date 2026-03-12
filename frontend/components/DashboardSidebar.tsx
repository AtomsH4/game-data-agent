"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  BarChart3,
  MessageSquare,
  Target,
  Home,
  Settings,
  LogOut,
  Brain
} from "lucide-react"

interface SidebarProps {
  className?: string
}

const navItems = [
  {
    title: "分析报表",
    href: "/agent?tab=reports",
    icon: BarChart3,
  },
  {
    title: "智能问答",
    href: "/query",
    icon: MessageSquare,
  },
  {
    title: "决策模拟",
    href: "/simulate",
    icon: Target,
  },
]

const bottomNavItems = [
  {
    title: "设置",
    href: "/settings",
    icon: Settings,
  },
]

export function DashboardSidebar({ className }: SidebarProps) {
  const pathname = usePathname()

  // Check if current tab is active
  const isActive = (href: string) => {
    if (href.includes("?tab=reports") && pathname === "/agent") {
      return true
    }
    if (href.includes("?tab=chat") && pathname === "/agent") {
      return true
    }
    return pathname === href
  }

  return (
    <div className={cn("flex flex-col h-full bg-slate-900", className)}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <span className="text-lg font-bold text-white">AI 决策平台</span>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-purple-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <Icon className="w-5 h-5" />
              {item.title}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Navigation */}
      <div className="px-3 py-4 border-t border-slate-800 space-y-1">
        {bottomNavItems.map((item) => {
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Icon className="w-5 h-5" />
              {item.title}
            </Link>
          )
        })}

        {/* User Info */}
        <div className="flex items-center gap-3 px-3 py-3 mt-2 border-t border-slate-800">
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-medium">
            管
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">管理员</p>
            <p className="text-xs text-slate-400 truncate">admin@example.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
