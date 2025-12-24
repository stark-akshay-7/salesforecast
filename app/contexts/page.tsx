"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { ContextCard } from "@/components/contexts/context-card"
import { ContextFormDialog } from "@/components/contexts/context-form-dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search } from "lucide-react"
import { mockContexts } from "@/lib/mock-data"
import { CONTEXT_TYPES } from "@/lib/constants"

export default function ContextsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")

  const filteredContexts = mockContexts.filter((context) => {
    const matchesSearch = context.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || context.context_type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64 flex-1">
        <Header title="Context Annotations" />
        <main className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search contexts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 pl-9"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {CONTEXT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <ContextFormDialog />
          </div>

          <div className="space-y-4">
            {filteredContexts.map((context) => (
              <ContextCard
                key={context.id}
                context={context}
                onEdit={(id) => console.log("Edit context:", id)}
                onDelete={(id) => console.log("Delete context:", id)}
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
