"use client"

import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceDot,
  Area,
  ComposedChart,
} from "recharts"
import { formatCurrency } from "@/lib/formatters"

interface ChartDataPoint {
  month: string
  monthNum: number
  average: number
  low: number
  high: number
  hasContext: boolean
  contextNote: string | null
}

interface SalesLineChartProps {
  data: ChartDataPoint[]
  showConfidence?: boolean
  height?: number
}

export function SalesLineChart({ data, showConfidence = true, height = 400 }: SalesLineChartProps) {
  const primaryColor = "rgb(20, 184, 166)" // teal-500
  const accentColor = "rgb(251, 146, 60)" // orange-400
  const successColor = "rgb(74, 222, 128)" // green-400
  const highlightColor = "rgb(251, 191, 36)" // amber-400

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <defs>
          <linearGradient id="colorAverage" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={primaryColor} stopOpacity={0.4} />
            <stop offset="95%" stopColor={primaryColor} stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.2} />
        <XAxis
          dataKey="month"
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          stroke="hsl(var(--border))"
        />
        <YAxis
          tickFormatter={formatCurrency}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          stroke="hsl(var(--border))"
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />

        {showConfidence && (
          <>
            <Line
              type="monotone"
              dataKey="high"
              stroke={accentColor}
              strokeDasharray="5 5"
              strokeOpacity={0.6}
              strokeWidth={2}
              dot={false}
              name="Upper Bound"
            />
            <Line
              type="monotone"
              dataKey="low"
              stroke={successColor}
              strokeDasharray="5 5"
              strokeOpacity={0.6}
              strokeWidth={2}
              dot={false}
              name="Lower Bound"
            />
          </>
        )}

        <Area type="monotone" dataKey="average" fill="url(#colorAverage)" stroke="none" />

        <Line
          type="monotone"
          dataKey="average"
          stroke={primaryColor}
          strokeWidth={3}
          dot={{ fill: primaryColor, strokeWidth: 2, r: 5 }}
          activeDot={{ r: 8, fill: accentColor, stroke: "#fff", strokeWidth: 2 }}
          name="Forecast"
        />

        {data
          .filter((d) => d.hasContext)
          .map((point, idx) => (
            <ReferenceDot
              key={idx}
              x={point.month}
              y={point.average}
              r={8}
              fill={highlightColor}
              stroke="#fff"
              strokeWidth={2}
            />
          ))}
      </ComposedChart>
    </ResponsiveContainer>
  )
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null

  const data = payload[0].payload

  return (
    <div className="rounded-xl border-2 border-primary/30 bg-card/95 p-4 shadow-2xl backdrop-blur-sm">
      <p className="mb-2 text-lg font-bold text-card-foreground">{data.month}</p>
      <div className="space-y-1.5 text-sm">
        <p className="flex items-center gap-2 font-semibold text-primary">
          <span className="h-3 w-3 rounded-full bg-primary"></span>
          Forecast: {formatCurrency(data.average)}
        </p>
        <p className="flex items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-muted-foreground"></span>
          Range: {formatCurrency(data.low)} - {formatCurrency(data.high)}
        </p>
        {data.hasContext && (
          <div className="mt-3 rounded-lg bg-accent/20 p-2 border-l-4 border-accent">
            <p className="flex items-center gap-2 text-accent-foreground font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-accent animate-pulse"></span>
              {data.contextNote}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
