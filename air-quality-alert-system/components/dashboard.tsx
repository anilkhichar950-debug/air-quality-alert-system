"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Wind, AlertTriangle, Heart, Settings, Play } from "lucide-react"
import AirQualityMap from "@/components/air-quality-map"
import AqiStatusPanel from "@/components/aqi-status-panel"
import RiskAnalysisPanel from "@/components/risk-analysis-panel"
import AlertPopup from "@/components/alert-popup"
import type { UserProfile } from "@/app/page"
import { getAqiData, getPollutionZones, type AqiData, type PollutionZone } from "@/lib/aqi-data"

interface DashboardProps {
  userProfile: UserProfile
  setUserProfile: (profile: UserProfile) => void
}

export default function Dashboard({ userProfile, setUserProfile }: DashboardProps) {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [demoMode, setDemoMode] = useState(false)
  const [aqiData, setAqiData] = useState<AqiData | null>(null)
  const [showAlert, setShowAlert] = useState(false)
  const [alertData, setAlertData] = useState<AqiData | null>(null)
  const [pollutionZones, setPollutionZones] = useState<PollutionZone[]>([])
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Get user's real location
  useEffect(() => {
    if (!demoMode) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        () => {
          // Default to San Francisco if location fails
          setUserLocation({ lat: 37.7749, lng: -122.4194 })
        },
      )
    }
  }, [demoMode])

  // Initialize pollution zones when location is set
  useEffect(() => {
    if (userLocation) {
      setPollutionZones(getPollutionZones(userLocation))
    }
  }, [userLocation])

  // Update AQI data when location changes
  useEffect(() => {
    if (userLocation && pollutionZones.length > 0) {
      const newAqiData = getAqiData(userLocation, pollutionZones)
      setAqiData(newAqiData)

      // Check if entering a high pollution zone
      if (userProfile.alertsEnabled && newAqiData.category !== "Good" && newAqiData.aqi > 100) {
        setAlertData(newAqiData)
        setShowAlert(true)
      }
    }
  }, [userLocation, pollutionZones, userProfile.alertsEnabled])

  const handleDemoLocationChange = useCallback((location: { lat: number; lng: number }) => {
    setUserLocation(location)
  }, [])

  const handleUpdateProfile = (key: keyof UserProfile, value: string | boolean) => {
    const newProfile = { ...userProfile, [key]: value }
    setUserProfile(newProfile)
    sessionStorage.setItem("userProfile", JSON.stringify(newProfile))
  }

  const healthProfileLabels: Record<string, string> = {
    healthy: "Normal / Healthy",
    asthma: "Asthma Patient",
    heart: "Heart Patient",
    young: "Young / Active",
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Wind className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-bold text-foreground">AirGuard</h1>
                <p className="text-xs text-muted-foreground">Real-time Air Quality Monitoring</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Demo Mode Toggle */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary">
                <Label htmlFor="demo-mode" className="text-sm text-muted-foreground cursor-pointer">
                  Demo Mode
                </Label>
                <Switch id="demo-mode" checked={demoMode} onCheckedChange={setDemoMode} />
                {demoMode && (
                  <Badge variant="secondary" className="bg-accent/20 text-accent">
                    <Play className="w-3 h-3 mr-1" />
                    Active
                  </Badge>
                )}
              </div>
              {/* Settings Toggle */}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={settingsOpen ? "bg-primary/10 text-primary" : ""}
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Settings Panel */}
      {settingsOpen && (
        <div className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <Select
                  value={userProfile.healthProfile}
                  onValueChange={(value) => handleUpdateProfile("healthProfile", value)}
                >
                  <SelectTrigger className="w-[180px] bg-secondary border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="healthy">Normal / Healthy</SelectItem>
                    <SelectItem value="asthma">Asthma Patient</SelectItem>
                    <SelectItem value="heart">Heart Patient</SelectItem>
                    <SelectItem value="young">Young / Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                <Label htmlFor="alerts-toggle" className="text-sm text-muted-foreground">
                  Alerts
                </Label>
                <Switch
                  id="alerts-toggle"
                  checked={userProfile.alertsEnabled}
                  onCheckedChange={(value) => handleUpdateProfile("alertsEnabled", value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section - Takes 2 columns on large screens */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Live Location Map
                  </CardTitle>
                  {userLocation && (
                    <Badge variant="outline" className="text-muted-foreground">
                      {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                    </Badge>
                  )}
                </div>
                {demoMode && (
                  <p className="text-sm text-accent">
                    Click and drag the marker to simulate movement through different zones
                  </p>
                )}
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[400px] md:h-[500px]">
                  <AirQualityMap
                    userLocation={userLocation}
                    pollutionZones={pollutionZones}
                    demoMode={demoMode}
                    onLocationChange={handleDemoLocationChange}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Map Legend */}
            <Card className="bg-card border-border">
              <CardContent className="py-4">
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[#22c55e]" />
                    <span className="text-sm text-muted-foreground">Good (0-50)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[#facc15]" />
                    <span className="text-sm text-muted-foreground">Moderate (51-100)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[#f97316]" />
                    <span className="text-sm text-muted-foreground">Poor (101-150)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[#ef4444]" />
                    <span className="text-sm text-muted-foreground">Very Poor (151+)</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Panels */}
          <div className="space-y-6">
            <AqiStatusPanel aqiData={aqiData} />
            <RiskAnalysisPanel aqiData={aqiData} healthProfile={userProfile.healthProfile} />
          </div>
        </div>
      </main>

      {/* Alert Popup */}
      <AlertPopup
        isOpen={showAlert}
        onClose={() => setShowAlert(false)}
        aqiData={alertData}
        healthProfile={userProfile.healthProfile}
      />
    </div>
  )
}
