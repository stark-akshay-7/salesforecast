"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"
import { TrendingUp, Target, Zap, Brain } from "lucide-react"
import { formatCurrency, formatMonth } from "@/lib/formatters"
import { mockForecastData } from "@/lib/mock-data"

export default function PredictionsPage() {
  const [selectedYear, setSelectedYear] = useState(2025)
  const [forecastHorizon, setForecastHorizon] = useState("12months")

  const monthlyData = Object.entries(mockForecastData.monthly_forecast).map(([month, data]) => ({
    month: formatMonth(Number.parseInt(month)),
    monthNum: Number.parseInt(month),
    current: data.average,
    optimistic: data.confidence_high,
    pessimistic: data.confidence_low,
    trend: data.trend_adjusted,
    yoyGrowth: data.yoy_growth_rate * 100,
  }))

  const futureProjections = [
    ...monthlyData,
    { month: "Jan '26", monthNum: 13, current: 920000, optimistic: 1050000, pessimistic: 810000, trend: 966000 },
    { month: "Feb '26", monthNum: 14, current: 780000, optimistic: 890000, pessimistic: 690000, trend: 819000 },
    { month: "Mar '26", monthNum: 15, current: 1050000, optimistic: 1200000, pessimistic: 930000, trend: 1102500 },
    { month: "Apr '26", monthNum: 16, current: 990000, optimistic: 1130000, pessimistic: 870000, trend: 1039500 },
    { month: "May '26", monthNum: 17, current: 1150000, optimistic: 1310000, pessimistic: 1010000, trend: 1207500 },
    { month: "Jun '26", monthNum: 18, current: 900000, optimistic: 1030000, pessimistic: 790000, trend: 945000 },
  ]

  const quarterlyComparison = [
    { quarter: "Q1 2024", actual: 2400000, forecast: 2350000 },
    { quarter: "Q2 2024", actual: 2550000, forecast: 2600000 },
    { quarter: "Q3 2024", actual: 3050000, forecast: 2980000 },
    { quarter: "Q4 2024", actual: 3800000, forecast: 3750000 },
    { quarter: "Q1 2025", actual: null, forecast: 2550000 },
    { quarter: "Q2 2025", actual: null, forecast: 2790000 },
    { quarter: "Q3 2025", actual: null, forecast: 3120000 },
    { quarter: "Q4 2025", actual: null, forecast: 4040000 },
  ]

  const trendMetrics = [
    { metric: "Revenue Growth", value: 85, fullMark: 100 },
    { metric: "Market Share", value: 72, fullMark: 100 },
    { metric: "Customer Retention", value: 93, fullMark: 100 },
    { metric: "Product Mix", value: 68, fullMark: 100 },
    { metric: "Regional Expansion", value: 78, fullMark: 100 },
    { metric: "Seasonal Adaptability", value: 88, fullMark: 100 },
  ]

  const movingAverage = monthlyData.map((item, idx) => {
    const window = monthlyData.slice(Math.max(0, idx - 2), idx + 1)
    const avg = window.reduce((sum, d) => sum + d.current, 0) / window.length
    return {
      ...item,
      ma3: Math.round(avg),
    }
  })

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64 flex-1">
        <Header
          title="Future Sales Predictions"
          year={selectedYear}
          onYearChange={(year) => setSelectedYear(Number.parseInt(year))}
        />
        <main className="p-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-4">
            <Card className="border-t-4 border-t-primary">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Next Month</p>
                    <p className="mt-1 text-2xl font-bold">{formatCurrency(920000)}</p>
                    <Badge variant="default" className="mt-2">
                      <TrendingUp className="mr-1 h-3 w-3" /> +6.2%
                    </Badge>
                  </div>
                  <Target className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-accent">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Next Quarter</p>
                    <p className="mt-1 text-2xl font-bold">{formatCurrency(2690000)}</p>
                    <Badge variant="secondary" className="mt-2">
                      <TrendingUp className="mr-1 h-3 w-3" /> +5.8%
                    </Badge>
                  </div>
                  <Zap className="h-8 w-8 text-accent" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-success">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">6 Months Out</p>
                    <p className="mt-1 text-2xl font-bold">{formatCurrency(5810000)}</p>
                    <Badge className="mt-2 bg-success text-white">
                      <TrendingUp className="mr-1 h-3 w-3" /> +7.1%
                    </Badge>
                  </div>
                  <Brain className="h-8 w-8 text-success" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-chart-3">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Accuracy Score</p>
                    <p className="mt-1 text-2xl font-bold">94.2%</p>
                    <Badge variant="outline" className="mt-2">
                      Based on 36 months
                    </Badge>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-chart-3/20 flex items-center justify-center text-lg font-bold">
                    A+
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="extended" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="extended">Extended Forecast</TabsTrigger>
              <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
              <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
            </TabsList>

            <TabsContent value="extended" className="space-y-6">
              <Card className="border-t-4 border-t-primary">
                <CardHeader>
                  <CardTitle className="text-2xl bg-gradient-to-r from-primary via-accent to-chart-3 bg-clip-text text-transparent">
                    18-Month Sales Projection
                  </CardTitle>
                  <CardDescription>Predicted sales with confidence intervals extending into 2026</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={450}>
                    <AreaChart data={futureProjections} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="rgb(99, 179, 237)" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="rgb(99, 179, 237)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorOptimistic" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="rgb(74, 222, 128)" stopOpacity={0.6} />
                          <stop offset="95%" stopColor="rgb(74, 222, 128)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorPessimistic" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="rgb(251, 146, 60)" stopOpacity={0.6} />
                          <stop offset="95%" stopColor="rgb(251, 146, 60)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                        formatter={(value: any) => formatCurrency(value)}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="optimistic"
                        stroke="rgb(74, 222, 128)"
                        fill="url(#colorOptimistic)"
                        name="Optimistic"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="current"
                        stroke="rgb(99, 179, 237)"
                        fill="url(#colorCurrent)"
                        name="Expected"
                        strokeWidth={3}
                      />
                      <Area
                        type="monotone"
                        dataKey="pessimistic"
                        stroke="rgb(251, 146, 60)"
                        fill="url(#colorPessimistic)"
                        name="Pessimistic"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Quarterly Performance Comparison</CardTitle>
                    <CardDescription>Actual vs Forecast accuracy tracking</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart data={quarterlyComparison}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="quarter" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(value: any) => formatCurrency(value)} />
                        <Legend />
                        <Bar dataKey="actual" fill="rgb(99, 179, 237)" name="Actual" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="forecast" fill="rgb(168, 85, 247)" name="Forecast" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics Radar</CardTitle>
                    <CardDescription>Multi-dimensional business health indicators</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={trendMetrics}>
                        <PolarGrid stroke="hsl(var(--border))" />
                        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
                        <Radar
                          name="Current Score"
                          dataKey="value"
                          stroke="rgb(99, 179, 237)"
                          fill="rgb(99, 179, 237)"
                          fillOpacity={0.6}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="trends" className="space-y-6">
              <Card className="border-t-4 border-t-accent">
                <CardHeader>
                  <CardTitle className="text-2xl">Trend Lines & Moving Averages</CardTitle>
                  <CardDescription>Statistical trend analysis with 3-month moving average</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={movingAverage}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={formatCurrency} />
                      <Tooltip formatter={(value: any) => formatCurrency(value)} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="current"
                        stroke="rgb(99, 179, 237)"
                        strokeWidth={2}
                        name="Actual"
                      />
                      <Line
                        type="monotone"
                        dataKey="ma3"
                        stroke="rgb(251, 146, 60)"
                        strokeWidth={3}
                        strokeDasharray="5 5"
                        name="3-Month MA"
                      />
                      <Line
                        type="monotone"
                        dataKey="trend"
                        stroke="rgb(168, 85, 247)"
                        strokeWidth={2}
                        name="Trend Adjusted"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Year-over-Year Growth Rate</CardTitle>
                  <CardDescription>Monthly growth percentage compared to previous year</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `${value}%`} />
                      <Tooltip formatter={(value: any) => `${value.toFixed(1)}%`} />
                      <Bar dataKey="yoyGrowth" name="YoY Growth %" radius={[8, 8, 0, 0]}>
                        {monthlyData.map((entry, index) => (
                          <Bar
                            key={`bar-${index}`}
                            fill={entry.yoyGrowth > 0 ? "rgb(74, 222, 128)" : "rgb(239, 68, 68)"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="scenarios" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="border-l-4 border-l-success">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-success">
                      <TrendingUp className="h-5 w-5" />
                      Best Case
                    </CardTitle>
                    <CardDescription>Optimistic market conditions</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Annual Total</p>
                      <p className="text-2xl font-bold text-success">{formatCurrency(14200000)}</p>
                      <Badge className="mt-1 bg-success text-white">+13.6% vs forecast</Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        All contexts perform above expectations
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        Market share gains accelerate
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        No supply chain disruptions
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-primary">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                      <Target className="h-5 w-5" />
                      Expected Case
                    </CardTitle>
                    <CardDescription>Most likely scenario</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Annual Total</p>
                      <p className="text-2xl font-bold text-primary">{formatCurrency(12500000)}</p>
                      <Badge variant="default" className="mt-1">
                        Baseline forecast
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-primary" />
                        Historical patterns continue
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-primary" />
                        Contexts applied as planned
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-primary" />
                        Steady market conditions
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-destructive">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                      <TrendingUp className="h-5 w-5 rotate-180" />
                      Worst Case
                    </CardTitle>
                    <CardDescription>Conservative downturn scenario</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Annual Total</p>
                      <p className="text-2xl font-bold text-destructive">{formatCurrency(10800000)}</p>
                      <Badge variant="destructive" className="mt-1">
                        -13.6% vs forecast
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-destructive" />
                        Market headwinds intensify
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-destructive" />
                        Competitive pressures increase
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-destructive" />
                        Economic slowdown impacts demand
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Scenario Comparison</CardTitle>
                  <CardDescription>Projected outcomes across different market conditions</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart
                      data={futureProjections.map((item, idx) => ({
                        ...item,
                        worst: Math.round(item.pessimistic * 0.92),
                        best: Math.round(item.optimistic * 1.08),
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={formatCurrency} />
                      <Tooltip formatter={(value: any) => formatCurrency(value)} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="best"
                        stroke="rgb(74, 222, 128)"
                        strokeWidth={2}
                        name="Best Case"
                      />
                      <Line
                        type="monotone"
                        dataKey="current"
                        stroke="rgb(99, 179, 237)"
                        strokeWidth={3}
                        name="Expected"
                      />
                      <Line
                        type="monotone"
                        dataKey="worst"
                        stroke="rgb(239, 68, 68)"
                        strokeWidth={2}
                        name="Worst Case"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
