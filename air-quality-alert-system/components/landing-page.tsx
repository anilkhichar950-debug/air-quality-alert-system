"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { MapPin, Shield, Activity, Wind, AlertTriangle, CheckCircle2 } from "lucide-react"
import type { UserProfile } from "@/app/page"

interface LandingPageProps {
  onProfileSubmit: (profile: UserProfile) => void
  onLocationGranted: () => void
  locationGranted: boolean
  userProfile: UserProfile | null
}

export default function LandingPage({
  onProfileSubmit,
  onLocationGranted,
  locationGranted,
  userProfile,
}: LandingPageProps) {
  const [healthProfile, setHealthProfile] = useState(userProfile?.healthProfile || "")
  const [alertsEnabled, setAlertsEnabled] = useState(userProfile?.alertsEnabled ?? true)
  const [isRequestingLocation, setIsRequestingLocation] = useState(false)

  const requestLocation = async () => {
    setIsRequestingLocation(true)
    try {
      await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        })
      })
      onLocationGranted()
    } catch (error) {
      alert("Location access is required to use this app. Please enable location services and try again.")
    } finally {
      setIsRequestingLocation(false)
    }
  }

  const handleSubmit = () => {
    if (!healthProfile) {
      alert("Please select your health profile")
      return
    }
    onProfileSubmit({ healthProfile, alertsEnabled })
  }

  const canSubmit = locationGranted && healthProfile

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="container mx-auto px-4 py-16 md:py-24 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Wind className="w-4 h-4" />
              Smart Cities & Urban Intelligence
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
              Geo-Based Proactive
              <br />
              <span className="text-primary">Air Quality Alert System</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
              A smart web platform that alerts you instantly when entering high-air-pollution zones using live location,
              AQI data, and AI-assisted risk analysis.
              <span className="text-primary font-medium"> Prevention, not just awareness.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto mb-12">
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Live Location</h3>
              <p className="text-sm text-muted-foreground">Real-time GPS tracking with color-coded pollution zones</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Instant Alerts</h3>
              <p className="text-sm text-muted-foreground">Proactive notifications when entering danger zones</p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="pt-6">
              <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center mb-4">
                <Activity className="w-6 h-6 text-destructive" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">AI Risk Analysis</h3>
              <p className="text-sm text-muted-foreground">Personalized risk scores based on your health profile</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Setup Section */}
      <section className="container mx-auto px-4 py-8 pb-16">
        <Card className="max-w-lg mx-auto bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Quick Setup
            </CardTitle>
            <CardDescription>
              Enable location and set your health profile to get started. No account required.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Location Permission */}
            <div className="space-y-3">
              <Label className="text-foreground font-medium">Step 1: Enable Location</Label>
              <Button
                onClick={requestLocation}
                disabled={locationGranted || isRequestingLocation}
                className={`w-full ${locationGranted ? "bg-primary/20 text-primary" : ""}`}
                variant={locationGranted ? "outline" : "default"}
              >
                {isRequestingLocation ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                    Requesting Access...
                  </>
                ) : locationGranted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Location Enabled
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 mr-2" />
                    Allow Location Access
                  </>
                )}
              </Button>
            </div>

            {/* Health Profile */}
            <div className="space-y-3">
              <Label className="text-foreground font-medium">Step 2: Health Profile</Label>
              <Select value={healthProfile} onValueChange={setHealthProfile}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue placeholder="Select your health profile" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="healthy">Normal / Healthy</SelectItem>
                  <SelectItem value="asthma">Asthma Patient</SelectItem>
                  <SelectItem value="heart">Heart Patient</SelectItem>
                  <SelectItem value="young">Young / Active</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Alert Preference */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary">
              <div className="space-y-0.5">
                <Label className="text-foreground font-medium">Enable Alerts</Label>
                <p className="text-sm text-muted-foreground">Receive instant pollution alerts</p>
              </div>
              <Switch checked={alertsEnabled} onCheckedChange={setAlertsEnabled} />
            </div>

            {/* Submit Button */}
            <Button onClick={handleSubmit} disabled={!canSubmit} className="w-full" size="lg">
              Enter Dashboard
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
