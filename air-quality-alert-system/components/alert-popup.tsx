"use client"

import { useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Shield, Wind } from "lucide-react"
import type { AqiData } from "@/lib/aqi-data"

interface AlertPopupProps {
  isOpen: boolean
  onClose: () => void
  aqiData: AqiData | null
  healthProfile: string
}

export default function AlertPopup({ isOpen, onClose, aqiData, healthProfile }: AlertPopupProps) {
  // Play alert sound when popup opens
  useEffect(() => {
    if (isOpen) {
      // Create a simple beep sound
      const audioContext = new (
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      )()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = "sine"
      gainNode.gain.value = 0.3

      oscillator.start()
      setTimeout(() => {
        oscillator.stop()
        audioContext.close()
      }, 200)
    }
  }, [isOpen])

  if (!aqiData) return null

  const getRiskLevel = (): { level: string; color: string } => {
    if (aqiData.aqi <= 100) return { level: "Low", color: "text-[#facc15]" }
    if (aqiData.aqi <= 150) return { level: "Medium", color: "text-[#f97316]" }
    return { level: "High", color: "text-[#ef4444]" }
  }

  const { level, color } = getRiskLevel()

  const getSafetyAdvice = (): string[] => {
    const advice: string[] = []

    if (aqiData.aqi > 100) {
      advice.push("Wear an N95 mask outdoors")
    }
    if (aqiData.aqi > 150) {
      advice.push("Avoid prolonged outdoor activity")
    }

    if (healthProfile === "asthma") {
      advice.push("Keep your inhaler accessible")
    } else if (healthProfile === "heart") {
      advice.push("Avoid strenuous activities")
    }

    advice.push("Close windows and use air purifiers indoors")

    return advice
  }

  const categoryBgColors: Record<string, string> = {
    Good: "border-[#22c55e]/30 bg-[#22c55e]/5",
    Moderate: "border-[#facc15]/30 bg-[#facc15]/5",
    Poor: "border-[#f97316]/30 bg-[#f97316]/5",
    "Very Poor": "border-[#ef4444]/30 bg-[#ef4444]/5",
  }

  const categoryColors: Record<string, string> = {
    Good: "text-[#22c55e]",
    Moderate: "text-[#facc15]",
    Poor: "text-[#f97316]",
    "Very Poor": "text-[#ef4444]",
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card border-destructive/50 z-[1000]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-destructive">
            <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-5 h-5" />
            </div>
            Air Quality Alert
          </DialogTitle>
          <DialogDescription>You have entered a high pollution zone</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* AQI Display */}
          <div className={`p-4 rounded-xl border ${categoryBgColors[aqiData.category]}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wind className={`w-6 h-6 ${categoryColors[aqiData.category]}`} />
                <div>
                  <p className="text-sm text-muted-foreground">Current AQI</p>
                  <p className={`text-2xl font-bold ${categoryColors[aqiData.category]}`}>{aqiData.aqi}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Status</p>
                <p className={`font-semibold ${categoryColors[aqiData.category]}`}>{aqiData.category}</p>
              </div>
            </div>
          </div>

          {/* Risk Level */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Risk Level</span>
            </div>
            <span className={`font-semibold ${color}`}>{level}</span>
          </div>

          {/* Safety Advice */}
          <div className="p-4 rounded-lg bg-secondary">
            <p className="text-sm font-medium text-foreground mb-3">Safety Recommendations</p>
            <ul className="space-y-2">
              {getSafetyAdvice().map((advice, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-primary mt-0.5">•</span>
                  {advice}
                </li>
              ))}
            </ul>
          </div>

          <Button onClick={onClose} className="w-full" size="lg">
            I Understand
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
