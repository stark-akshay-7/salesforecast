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
import { Upload, FileJson } from "lucide-react"
import { dataStore } from "@/lib/data-store"

export function ImportDialog() {
  const [open, setOpen] = useState(false)
  const [importing, setImporting] = useState(false)
  const [jsonInput, setJsonInput] = useState("")

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImporting(true)
    const text = await file.text()

    try {
      if (file.name.endsWith(".json")) {
        const data = JSON.parse(text)
        dataStore.importSalesData(Array.isArray(data) ? data : [data])
      } else if (file.name.endsWith(".csv")) {
        const lines = text.split("\n")
        const headers = lines[0].split(",").map((h) => h.trim())
        const salesData = lines
          .slice(1)
          .filter((line) => line.trim())
          .map((line) => {
            const values = line.split(",").map((v) => v.trim())
            const obj: any = {}
            headers.forEach((header, i) => {
              obj[header] = values[i]
            })
            return {
              date: obj.date || obj.Date,
              amount: Number.parseFloat(obj.amount || obj.Amount || obj.sales || obj.Sales),
              product: obj.product || obj.Product,
              region: obj.region || obj.Region,
            }
          })
        dataStore.importSalesData(salesData)
      }

      setOpen(false)
      window.location.reload()
    } catch (error) {
      alert("Error importing data. Please check the format.")
    } finally {
      setImporting(false)
    }
  }

  const handleJsonImport = () => {
    try {
      const data = JSON.parse(jsonInput)
      dataStore.importSalesData(Array.isArray(data) ? data : [data])
      setOpen(false)
      window.location.reload()
    } catch (error) {
      alert("Invalid JSON format")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Upload className="mr-2 h-4 w-4" />
          Import MySQL Data
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Import Sales Data</DialogTitle>
          <DialogDescription>Upload CSV/JSON file exported from MySQL or paste JSON data directly</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Upload File</Label>
            <div className="flex gap-2">
              <Input type="file" accept=".csv,.json" onChange={handleFileUpload} disabled={importing} />
            </div>
            <p className="text-xs text-muted-foreground">
              Supported: CSV (date, amount, product, region) or JSON array
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Paste JSON Data</Label>
            <Textarea
              placeholder='[{"date":"2024-01-15","amount":150000,"product":"Product A","region":"North"}]'
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={6}
              className="font-mono text-xs"
            />
            <Button onClick={handleJsonImport} disabled={!jsonInput} className="w-full">
              <FileJson className="mr-2 h-4 w-4" />
              Import JSON
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
