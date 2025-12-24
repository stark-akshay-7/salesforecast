"use client"

import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SalesBarChart } from "@/components/charts/sales-bar-chart"
import { formatCurrency } from "@/lib/formatters"

export default function HistoricalPage() {
  const historicalData = [
    { month: "Jan", value: 780000 },
    { month: "Feb", value: 720000 },
    { month: "Mar", value: 950000 },
    { month: "Apr", value: 880000 },
    { month: "May", value: 1020000 },
    { month: "Jun", value: 790000 },
    { month: "Jul", value: 860000 },
    { month: "Aug", value: 1100000 },
    { month: "Sep", value: 1050000 },
    { month: "Oct", value: 1180000 },
    { month: "Nov", value: 1350000 },
    { month: "Dec", value: 1240000 },
  ]

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64 flex-1">
        <Header title="Historical Sales Data" />
        <main className="p-6">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>2024 Sales Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <SalesBarChart data={historicalData} height={400} />
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <p className="text-sm font-medium text-muted-foreground">Total Sales 2024</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{formatCurrency(11920000)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-sm font-medium text-muted-foreground">Average Monthly</p>
                <p className="mt-2 text-3xl font-bold text-foreground">{formatCurrency(993333)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <p className="text-sm font-medium text-muted-foreground">Best Month</p>
                <p className="mt-2 text-3xl font-bold text-foreground">November</p>
                <p className="text-sm text-muted-foreground">{formatCurrency(1350000)}</p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
