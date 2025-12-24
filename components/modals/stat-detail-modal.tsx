"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Info, Target, DollarSign } from "lucide-react"
import { formatPercent } from "@/lib/formatters"

interface StatDetailModalProps {
  open: boolean
  onClose: () => void
  stat: {
    title: string
    value: string
    description: string
    details: Array<{ label: string; value: string; trend?: number }>
    insights: string[]
  } | null
}

export function StatDetailModal({ open, onClose, stat }: StatDetailModalProps) {
  if (!stat) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-2xl">
            <div className="rounded-lg bg-primary/20 p-2">
              <Target className="h-6 w-6 text-primary" />
            </div>
            {stat.title}
          </DialogTitle>
          <DialogDescription className="text-base">{stat.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 p-6 text-center">
            <p className="text-sm font-medium text-muted-foreground">Current Value</p>
            <p className="mt-2 text-4xl font-bold text-foreground">{stat.value}</p>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <DollarSign className="h-5 w-5 text-primary" />
              Detailed Breakdown
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {stat.details.map((detail, idx) => (
                <Card key={idx} className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground">{detail.label}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-xl font-bold">{detail.value}</p>
                      {detail.trend !== undefined && (
                        <Badge variant={detail.trend > 0 ? "default" : "destructive"} className="gap-1">
                          {detail.trend > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {formatPercent(Math.abs(detail.trend))}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <Info className="h-5 w-5 text-accent" />
              Key Insights
            </h3>
            <div className="space-y-2">
              {stat.insights.map((insight, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-lg border border-border bg-card/50 p-3 backdrop-blur"
                >
                  <div className="mt-0.5 h-2 w-2 rounded-full bg-accent" />
                  <p className="text-sm text-foreground">{insight}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
