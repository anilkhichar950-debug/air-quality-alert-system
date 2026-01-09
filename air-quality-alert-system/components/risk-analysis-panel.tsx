"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Shield } from "lucide-react"
import type { AqiData } from "@/lib/aqi-data"

interface RiskAnalysisPanelProps {
  aqiData: AqiData | null
  healthProfile: string
}

export default function RiskAnalysisPanel({ aqiData, healthProfile }: RiskAnalysisPanelProps) {
  if (!aqiData) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="py-8">
          <div className="text-center text-muted-foreground">
            <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Analyzing risk...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Calculate risk score based on AQI and health profile
  const calculateRiskScore = (): number => {
    let baseRisk = Math.min(100, (aqiData.aqi / 300) * 100)

    // Adjust based on health profile
    const healthMultipliers: Record<string, number> = {
      healthy: 1.0,
      young: 0.9,
      asthma: 1.5,
      heart: 1.4,
    }

    const multiplier = healthMultipliers[healthProfile] || 1.0
    baseRisk = Math.min(100, baseRisk * multiplier)

    // Add trend adjustment
    if (aqiData.trend === "increasing") {
      baseRisk = Math.min(100, baseRisk * 1.1)
    } else if (aqiData.trend === "decreasing") {
      baseRisk = baseRisk * 0.95
    }

    return Math.round(baseRisk)
  }

  const riskScore = calculateRiskScore()

  const getRiskLevel = (score: number): { level: string; color: string; bgColor: string } => {
    if (score < 30) return { level: "Low", color: "text-[#22c55e]", bgColor: "bg-[#22c55e]" }
    if (score < 60) return { level: "Medium", color: "text-[#facc15]", bgColor: "bg-[#facc15]" }
    return { level: "High", color: "text-[#ef4444]", bgColor: "bg-[#ef4444]" }
  }

  const { level, color, bgColor } = getRiskLevel(riskScore)

  const getRiskExplanation = (): string => {
    const healthLabels: Record<string, string> = {
      healthy: "healthy individuals",
      young: "active individuals",
      asthma: "asthma patients",
      heart: "heart patients",
    }

    const profileLabel = healthLabels[healthProfile] || "individuals"

    if (riskScore < 30) {
      return `Current conditions are safe for ${profileLabel}.`
    } else if (riskScore < 60) {
      return `${profileLabel.charAt(0).toUpperCase() + profileLabel.slice(1)} should limit prolonged outdoor exposure.`
    } else {
      return `${profileLabel.charAt(0).toUpperCase() + profileLabel.slice(1)} should avoid outdoor activities.`
    }
  }

  const healthProfileLabels: Record<string, string> = {
    healthy: "Normal / Healthy",
    asthma: "Asthma Patient",
    heart: "Heart Patient",
    young: "Young / Active",
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-foreground flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          AI Risk Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Risk Score Gauge */}
        <div className="relative">
          <div className="flex items-center justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-secondary"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${(riskScore / 100) * 352} 352`}
                  className={color}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-3xl font-bold ${color}`}>{riskScore}</span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Risk Level Badge */}
        <div className="text-center">
          <span
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${bgColor}/20 ${color} font-semibold`}
          >
            <Shield className="w-4 h-4" />
            {level} Risk
          </span>
        </div>

        {/* Health Profile */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
          <span className="text-sm text-muted-foreground">Health Profile</span>
          <span className="text-sm font-medium text-foreground">{healthProfileLabels[healthProfile]}</span>
        </div>

        {/* Explanation */}
        <div className="p-4 rounded-lg bg-secondary">
          <p className="text-sm text-foreground">{getRiskExplanation()}</p>
        </div>
      </CardContent>
    </Card>
  )
}
