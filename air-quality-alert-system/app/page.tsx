"use client"

import { useState, useEffect } from "react"
import LandingPage from "@/components/landing-page"
import Dashboard from "@/components/dashboard"

export interface UserProfile {
  healthProfile: string
  alertsEnabled: boolean
}

export default function Home() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [locationGranted, setLocationGranted] = useState(false)

  useEffect(() => {
    // Check for existing profile in session storage
    const savedProfile = sessionStorage.getItem("userProfile")
    const savedLocation = sessionStorage.getItem("locationGranted")

    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
    if (savedLocation === "true") {
      setLocationGranted(true)
    }
  }, [])

  const handleProfileSubmit = (profile: UserProfile) => {
    setUserProfile(profile)
    sessionStorage.setItem("userProfile", JSON.stringify(profile))
  }

  const handleLocationGranted = () => {
    setLocationGranted(true)
    sessionStorage.setItem("locationGranted", "true")
  }

  if (!userProfile || !locationGranted) {
    return (
      <LandingPage
        onProfileSubmit={handleProfileSubmit}
        onLocationGranted={handleLocationGranted}
        locationGranted={locationGranted}
        userProfile={userProfile}
      />
    )
  }

  return <Dashboard userProfile={userProfile} setUserProfile={setUserProfile} />
}
