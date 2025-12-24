"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus } from "lucide-react"
import { dataStore } from "@/lib/data-store"
import { CONTEXT_TYPES } from "@/lib/constants"

interface ContextFormDialogProps {
  context?: any
  onSave?: () => void
  trigger?: React.ReactNode
}

export function ContextFormDialog({ context, onSave, trigger }: ContextFormDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    start_date: context?.start_date || "",
    end_date: context?.end_date || "",
    context_type: context?.context_type || "seasonal",
    description: context?.description || "",
    impact_percentage: context?.impact_percentage?.toString() || "0",
    affected_regions: context?.affected_regions?.join(", ") || "All",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const contextData = {
      ...formData,
      impact_percentage: Number.parseFloat(formData.impact_percentage),
      affected_products: [],
      affected_regions: formData.affected_regions.split(",").map((r) => r.trim()),
    }

    if (context?.id) {
      dataStore.updateContext(context.id, contextData)
    } else {
      dataStore.addContext(contextData)
    }

    setOpen(false)
    onSave?.()
    window.location.reload()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Context
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{context ? "Edit Context" : "Add New Context"}</DialogTitle>
          <DialogDescription>Define sales context factors that impact forecasting</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Context Type</Label>
            <Select
              value={formData.context_type}
              onValueChange={(val) => setFormData({ ...formData, context_type: val })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONTEXT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe the context and its expected impact..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Impact Percentage</Label>
            <Input
              type="number"
              step="0.1"
              value={formData.impact_percentage}
              onChange={(e) => setFormData({ ...formData, impact_percentage: e.target.value })}
              placeholder="e.g., 15.5 for 15.5% increase, -8 for 8% decrease"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Affected Regions</Label>
            <Input
              value={formData.affected_regions}
              onChange={(e) => setFormData({ ...formData, affected_regions: e.target.value })}
              placeholder="e.g., Tamil Nadu, Karnataka or All"
            />
          </div>

          <Button type="submit" className="w-full">
            {context ? "Update Context" : "Add Context"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
