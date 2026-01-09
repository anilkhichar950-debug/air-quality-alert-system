"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wind, TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { AqiData } from "@/lib/aqi-data"

interface AqiStatusPanelProps {
  aqiData: AqiData | null
}

export default function AqiStatusPanel({ aqiData }: AqiStatusPanelProps) {
  if (!aqiData) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="py-8">
          <div className="text-center text-muted-foreground">
            <Wind className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Loading air quality data...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const categoryColors: Record<string, string> = {
    Good: "text-[#22c55e]",
    Moderate: "text-[#facc15]",
    Poor: "text-[#f97316]",
    "Very Poor": "text-[#ef4444]",
  }

  const categoryBgColors: Record<string, string> = {
    Good: "bg-[#22c55e]/10 border-[#22c55e]/30",
    Moderate: "bg-[#facc15]/10 border-[#facc15]/30",
    Poor: "bg-[#f97316]/10 border-[#f97316]/30",
    "Very Poor": "bg-[#ef4444]/10 border-[#ef4444]/30",
  }

  const TrendIcon = aqiData.trend === "increasing" ? TrendingUp : aqiData.trend === "decreasing" ? TrendingDown : Minus

  const trendLabel = aqiData.trend === "increasing" ? "Rising" : aqiData.trend === "decreasing" ? "Falling" : "Stable"

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-foreground flex items-center gap-2">
          <Wind className="w-5 h-5 text-primary" />
          Air Quality Index
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* AQI Value */}
        <div className={`p-6 rounded-xl border ${categoryBgColors[aqiData.category]} text-center`}>
          <div className={`text-5xl font-bold ${categoryColors[aqiData.category]}`}>{aqiData.aqi}</div>
          <div className={`text-lg font-semibold mt-2 ${categoryColors[aqiData.category]}`}>{aqiData.category}</div>
        </div>

        {/* Trend */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
          <span className="text-sm text-muted-foreground">Trend</span>
          <div className="flex items-center gap-2">
            <TrendIcon
              className={`w-4 h-4 ${
                aqiData.trend === "increasing"
                  ? "text-destructive"
                  : aqiData.trend === "decreasing"
                    ? "text-primary"
                    : "text-muted-foreground"
              }`}
            />
            <span className="text-sm font-medium text-foreground">{trendLabel}</span>
          </div>
        </div>

        {/* Advisory */}
        <div className="p-4 rounded-lg bg-secondary">
          <p className="text-sm text-muted-foreground font-medium mb-1">Advisory</p>
          <p className="text-sm text-foreground">{aqiData.advisory}</p>
        </div>

        {/* Pollutants */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-3 rounded-lg bg-secondary">
            <p className="text-xs text-muted-foreground">PM2.5</p>
            <p className="text-lg font-semibold text-foreground">{aqiData.pm25} µg/m³</p>
          </div>
          <div className="p-3 rounded-lg bg-secondary">
            <p className="text-xs text-muted-foreground">PM10</p>
            <p className="text-lg font-semibold text-foreground">{aqiData.pm10} µg/m³</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
