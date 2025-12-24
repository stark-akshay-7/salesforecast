"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, Package, Pencil, Trash2 } from "lucide-react"
import { getContextColor } from "@/lib/formatters"
import { CONTEXT_TYPES } from "@/lib/constants"

interface ContextCardProps {
  context: {
    id: number
    start_date: string
    end_date: string
    context_type: string
    description: string
    impact_percentage: number
    affected_products: number[]
    affected_regions: string[]
  }
  onEdit?: (id: number) => void
  onDelete?: (id: number) => void
}

export function ContextCard({ context, onEdit, onDelete }: ContextCardProps) {
  const contextType = CONTEXT_TYPES.find((t) => t.value === context.context_type)
  const color = getContextColor(context.context_type)

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
              <Badge variant="secondary">{contextType?.label || context.context_type}</Badge>
              <span className="text-sm text-muted-foreground">
                <Calendar className="mr-1 inline h-3 w-3" />
                {new Date(context.start_date).toLocaleDateString()} - {new Date(context.end_date).toLocaleDateString()}
              </span>
            </div>
            <p className="mb-3 text-sm text-foreground">{context.description}</p>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className={context.impact_percentage > 0 ? "text-green-500" : "text-red-500"}>
                Impact: {context.impact_percentage > 0 ? "+" : ""}
                {context.impact_percentage}%
              </span>
              <span>
                <MapPin className="mr-1 inline h-3 w-3" />
                Regions: {context.affected_regions.join(", ")}
              </span>
              <span>
                <Package className="mr-1 inline h-3 w-3" />
                Products: {context.affected_products.length}
              </span>
            </div>
          </div>
          <div className="ml-4 flex gap-2">
            {onEdit && (
              <Button variant="ghost" size="icon" onClick={() => onEdit(context.id)}>
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button variant="ghost" size="icon" onClick={() => onDelete(context.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
