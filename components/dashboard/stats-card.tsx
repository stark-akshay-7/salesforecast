import { Card, CardContent } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string
  icon: LucideIcon
  trend?: string
  trendUp?: boolean
  priority?: "high" | "medium" | "low"
}

export function StatsCard({ title, value, icon: Icon, trend, trendUp, priority }: StatsCardProps) {
  const gradientClass =
    priority === "high"
      ? "from-red-500/10 via-orange-500/10 to-pink-500/10"
      : priority === "medium"
        ? "from-orange-500/10 via-amber-500/10 to-yellow-500/10"
        : "from-teal-500/10 via-cyan-500/10 to-blue-500/10"

  const iconBgClass =
    priority === "high"
      ? "bg-gradient-to-br from-red-500 to-pink-600"
      : priority === "medium"
        ? "bg-gradient-to-br from-orange-500 to-amber-500"
        : "bg-gradient-to-br from-teal-500 to-cyan-600"

  return (
    <Card
      className={`overflow-hidden border-l-4 transition-all duration-300 hover:scale-105 hover:shadow-xl ${
        priority === "high" ? "border-l-red-500" : priority === "medium" ? "border-l-orange-500" : "border-l-teal-500"
      }`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradientClass} opacity-50`} />
      <CardContent className="relative p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
            {trend && (
              <p
                className={`mt-1 flex items-center gap-1 text-sm font-semibold ${
                  trendUp ? "text-green-500" : "text-red-500"
                }`}
              >
                {trendUp ? "↑" : "↓"} {trend}
              </p>
            )}
          </div>
          <div className={`rounded-xl ${iconBgClass} p-4 shadow-lg`}>
            <Icon className="h-7 w-7 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
