"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { StatsCard } from "@/components/dashboard/stats-card"
import { SalesLineChart } from "@/components/charts/sales-line-chart"
import { SalesBarChart } from "@/components/charts/sales-bar-chart"
import { ContextCard } from "@/components/contexts/context-card"
import { StatDetailModal } from "@/components/modals/stat-detail-modal"
import { ContextDetailModal } from "@/components/modals/context-detail-modal"
import { TrendingUp, DollarSign, Activity, Calendar } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockForecastData, mockContexts, mockSummaryStats } from "@/lib/mock-data"
import { formatCurrency, formatPercent, formatMonth } from "@/lib/formatters"
import { useLanguage } from "@/lib/i18n/language-context"

export default function DashboardPage() {
  const [selectedYear, setSelectedYear] = useState(2025)
  const [selectedStat, setSelectedStat] = useState<any>(null)
  const [selectedContext, setSelectedContext] = useState<any>(null)
  const { t } = useLanguage()

  const chartData = Object.entries(mockForecastData.monthly_forecast).map(([month, data]) => ({
    month: formatMonth(Number.parseInt(month)),
    monthNum: Number.parseInt(month),
    average: data.average,
    low: data.confidence_low,
    high: data.confidence_high,
    hasContext: !!data.context_applied,
    contextNote: data.context_applied || null,
  }))

  const barChartData = Object.entries(mockForecastData.monthly_forecast).map(([month, data]) => ({
    month: formatMonth(Number.parseInt(month)),
    value: data.average,
  }))

  const statDetails = {
    projectedAnnual: {
      title: "Projected Annual Sales",
      value: formatCurrency(mockSummaryStats.projected_annual),
      description:
        "Total expected sales revenue for the year based on historical data, trends, and context adjustments.",
      details: [
        { label: "Q1 Projection", value: formatCurrency(2550000), trend: 5.2 },
        { label: "Q2 Projection", value: formatCurrency(2790000), trend: 6.8 },
        { label: "Q3 Projection", value: formatCurrency(3120000), trend: 9.1 },
        { label: "Q4 Projection", value: formatCurrency(4040000), trend: 12.4 },
      ],
      insights: [
        "Peak season expected in Q4 with major festivals (Diwali, year-end sales)",
        "Q2 shows moderate growth with summer promotional campaigns",
        "Overall growth trajectory is positive with 8.5% YoY increase",
        "Context factors contribute approximately 15% to the total projection",
      ],
    },
    ytdSales: {
      title: "Year-to-Date Sales",
      value: formatCurrency(mockSummaryStats.ytd_sales),
      description: "Actual sales achieved from January 1st to current date.",
      details: [
        { label: "January", value: formatCurrency(850000), trend: 5.0 },
        { label: "February", value: formatCurrency(720000), trend: -3.0 },
        { label: "March", value: formatCurrency(980000), trend: 8.0 },
        { label: "April", value: formatCurrency(650000), trend: 2.5 },
      ],
      insights: [
        "Pongal festival boosted January sales significantly",
        "February saw decline due to price increase implementation",
        "March performance exceeded expectations with strong market response",
        "Currently tracking 96% of projected target for the period",
      ],
    },
    yoyChange: {
      title: "Year-over-Year Change",
      value: formatPercent(mockSummaryStats.yoy_change),
      description: "Growth rate compared to the same period last year.",
      details: [
        { label: "Revenue Growth", value: formatPercent(8.5), trend: 8.5 },
        { label: "Volume Growth", value: formatPercent(6.2), trend: 6.2 },
        { label: "Average Order Value", value: formatPercent(2.1), trend: 2.1 },
        { label: "Customer Base", value: formatPercent(4.3), trend: 4.3 },
      ],
      insights: [
        "Healthy growth across all key metrics",
        "Revenue growth outpacing volume indicates successful pricing strategy",
        "Customer base expansion supports sustainable long-term growth",
        "Market share increased by estimated 2.5% in target segments",
      ],
    },
    activeContexts: {
      title: "Active Contexts",
      value: mockSummaryStats.active_contexts.toString(),
      description: "Number of context factors currently influencing sales forecasts.",
      details: [
        { label: "Seasonal Events", value: "2" },
        { label: "Promotions", value: "2" },
        { label: "Price Changes", value: "1" },
        { label: "Total Impact", value: "+18.5%" },
      ],
      insights: [
        "Multiple seasonal events driving significant positive impact",
        "Promotional campaigns strategically timed for maximum effect",
        "One price change factor requires monitoring for market response",
        "Combined context factors add substantial value to baseline forecast",
      ],
    },
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64 flex-1">
        <Header
          title={t("salesForecastDashboard")}
          year={selectedYear}
          onYearChange={(year) => setSelectedYear(Number.parseInt(year))}
        />
        <main className="p-6">
          <div className="mb-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div onClick={() => setSelectedStat(statDetails.projectedAnnual)} className="cursor-pointer">
              <StatsCard
                title={t("projectedAnnual")}
                value={formatCurrency(mockSummaryStats.projected_annual)}
                icon={TrendingUp}
                trend={formatPercent(mockSummaryStats.yoy_change)}
                trendUp={mockSummaryStats.yoy_change > 0}
                priority="high"
              />
            </div>
            <div onClick={() => setSelectedStat(statDetails.ytdSales)} className="cursor-pointer">
              <StatsCard
                title={t("ytdSales")}
                value={formatCurrency(mockSummaryStats.ytd_sales)}
                icon={DollarSign}
                priority="medium"
              />
            </div>
            <div onClick={() => setSelectedStat(statDetails.yoyChange)} className="cursor-pointer">
              <StatsCard
                title={t("yoyChange")}
                value={formatPercent(mockSummaryStats.yoy_change)}
                icon={Activity}
                trendUp={mockSummaryStats.yoy_change > 0}
                priority="low"
              />
            </div>
            <div onClick={() => setSelectedStat(statDetails.activeContexts)} className="cursor-pointer">
              <StatsCard
                title={t("activeContexts")}
                value={mockSummaryStats.active_contexts.toString()}
                icon={Calendar}
                priority="low"
              />
            </div>
          </div>

          <Card className="mb-6 border-t-4 border-t-primary shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                {t("monthlyForecastTrend")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SalesLineChart data={chartData} height={400} />
            </CardContent>
          </Card>

          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            <Card className="border-t-4 border-t-accent shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl">{t("salesDistribution")}</CardTitle>
              </CardHeader>
              <CardContent>
                <SalesBarChart data={barChartData} height={300} />
              </CardContent>
            </Card>

            <Card className="border-t-4 border-t-success shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl">{t("recentContexts")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockContexts.slice(0, 3).map((context) => (
                  <div key={context.id} onClick={() => setSelectedContext(context)} className="cursor-pointer">
                    <ContextCard context={context} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <StatDetailModal open={!!selectedStat} onClose={() => setSelectedStat(null)} stat={selectedStat} />
      <ContextDetailModal open={!!selectedContext} onClose={() => setSelectedContext(null)} context={selectedContext} />
    </div>
  )
}
