"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { SalesLineChart } from "@/components/charts/sales-line-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { mockForecastData } from "@/lib/mock-data"
import { formatCurrency, formatPercent, formatMonth, getContextColor } from "@/lib/formatters"

export default function ForecastPage() {
  const [selectedYear, setSelectedYear] = useState(2025)

  const chartData = Object.entries(mockForecastData.monthly_forecast).map(([month, data]) => ({
    month: formatMonth(Number.parseInt(month)),
    monthNum: Number.parseInt(month),
    average: data.average,
    low: data.confidence_low,
    high: data.confidence_high,
    hasContext: !!data.context_applied,
    contextNote: data.context_applied || null,
  }))

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64 flex-1">
        <Header
          title="Forecast Analysis"
          year={selectedYear}
          onYearChange={(year) => setSelectedYear(Number.parseInt(year))}
        />
        <main className="p-6">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Forecast vs Historical Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <SalesLineChart data={chartData} height={450} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Forecast</TableHead>
                    <TableHead>Confidence Range</TableHead>
                    <TableHead>YoY %</TableHead>
                    <TableHead>Context</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(mockForecastData.monthly_forecast).map(([month, data]) => (
                    <TableRow key={month}>
                      <TableCell className="font-medium">{formatMonth(Number.parseInt(month))}</TableCell>
                      <TableCell>{formatCurrency(data.average)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatCurrency(data.confidence_low)} - {formatCurrency(data.confidence_high)}
                      </TableCell>
                      <TableCell>
                        <span className={data.yoy_growth_rate > 0 ? "text-green-500" : "text-red-500"}>
                          {formatPercent(data.yoy_growth_rate * 100)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {data.context_applied ? (
                          <Badge
                            variant="secondary"
                            style={{
                              backgroundColor: `${getContextColor(data.adjustment_reason || "seasonal")}20`,
                              color: getContextColor(data.adjustment_reason || "seasonal"),
                            }}
                          >
                            {data.context_applied}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
