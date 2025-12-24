"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, TrendingUp, Calendar, History, Settings, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/i18n/language-context"

const navItems = [
  { href: "/", label: "dashboard", icon: LayoutDashboard },
  { href: "/forecast", label: "forecast", icon: TrendingUp },
  { href: "/predictions", label: "predictions", icon: Sparkles },
  { href: "/contexts", label: "contexts", icon: Calendar },
  { href: "/historical", label: "historical", icon: History },
  { href: "/settings", label: "settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { t } = useLanguage()

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card">
      <div className="flex h-16 items-center border-b border-border px-6">
        <h1 className="text-xl font-semibold text-foreground">{t("salesForecast")}</h1>
      </div>
      <nav className="space-y-1 p-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {t(item.label)}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
