"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Package, TrendingUp, TrendingDown, Clock } from "lucide-react"
import { getContextColor } from "@/lib/formatters"
import { CONTEXT_TYPES } from "@/lib/constants"

interface ContextDetailModalProps {
  open: boolean
  onClose: () => void
  context: {
    id: number
    start_date: string
    end_date: string
    context_type: string
    description: string
    impact_percentage: number
    affected_products: number[]
    affected_regions: string[]
    created_at: string
  } | null
}

export function ContextDetailModal({ open, onClose, context }: ContextDetailModalProps) {
  if (!context) return null

  const contextType = CONTEXT_TYPES.find((t) => t.value === context.context_type)
  const color = getContextColor(context.context_type)
  const isPositive = context.impact_percentage > 0

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-2xl">
            <div className="h-4 w-4 rounded-full animate-pulse" style={{ backgroundColor: color }} />
            {contextType?.label || context.context_type}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div
            className="rounded-xl border-l-4 bg-gradient-to-r from-card to-muted/20 p-6"
            style={{ borderLeftColor: color }}
          >
            <p className="text-lg font-medium leading-relaxed text-foreground">{context.description}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-t-4 border-t-primary">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm font-medium">Duration</span>
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {new Date(context.start_date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="text-xs text-muted-foreground">to</p>
                <p className="text-sm font-semibold text-foreground">
                  {new Date(context.end_date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </CardContent>
            </Card>

            <Card className={`border-t-4 ${isPositive ? "border-t-success" : "border-t-destructive"}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  <span className="text-sm font-medium">Sales Impact</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <p className={`text-3xl font-bold ${isPositive ? "text-success" : "text-destructive"}`}>
                    {isPositive ? "+" : ""}
                    {context.impact_percentage}%
                  </p>
                  <Badge variant={isPositive ? "default" : "destructive"}>{isPositive ? "Increase" : "Decrease"}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4 text-accent" />
                  <span className="text-sm font-semibold">Affected Regions</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {context.affected_regions.map((region, idx) => (
                    <Badge key={idx} variant="secondary" className="text-sm">
                      {region}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Package className="h-4 w-4 text-accent" />
                  <span className="text-sm font-semibold">Affected Products</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {context.affected_products.length > 0 ? (
                    context.affected_products.map((product, idx) => (
                      <Badge key={idx} variant="outline" className="text-sm">
                        Product #{product}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">All products</span>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                Created on{" "}
                {new Date(context.created_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
