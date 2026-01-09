"use client"

import { useEffect, useRef, useCallback, useState } from "react"
import type { PollutionZone } from "@/lib/aqi-data"

type LeafletModule = typeof import("leaflet")

interface AirQualityMapProps {
  userLocation: { lat: number; lng: number } | null
  pollutionZones: PollutionZone[]
  demoMode: boolean
  onLocationChange: (location: { lat: number; lng: number }) => void
}

export default function AirQualityMap({
  userLocation,
  pollutionZones,
  demoMode,
  onLocationChange,
}: AirQualityMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const circlesRef = useRef<L.Circle[]>([])
  const isInitializedRef = useRef(false)
  const [L, setL] = useState<LeafletModule | null>(null)

  const handleDragEnd = useCallback(() => {
    const position = markerRef.current?.getLatLng()
    if (position) {
      onLocationChange({ lat: position.lat, lng: position.lng })
    }
  }, [onLocationChange])

  useEffect(() => {
    let mounted = true

    async function loadLeaflet() {
      const leaflet = await import("leaflet")
      // Import CSS
      await import("leaflet/dist/leaflet.css")
      if (mounted) {
        setL(leaflet.default)
      }
    }

    loadLeaflet()

    return () => {
      mounted = false
    }
  }, [])

  // Initialize map only once
  useEffect(() => {
    if (!L || !mapRef.current || !userLocation || isInitializedRef.current) return

    // Create map instance
    mapInstanceRef.current = L.map(mapRef.current, {
      center: [userLocation.lat, userLocation.lng],
      zoom: 14,
      zoomControl: true,
    })

    // Add dark tile layer
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(mapInstanceRef.current)

    isInitializedRef.current = true

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerRef.current = null
        circlesRef.current = []
        isInitializedRef.current = false
      }
    }
  }, [L, userLocation])

  useEffect(() => {
    if (!L || !mapInstanceRef.current || !userLocation) return

    const createIcon = (isDraggable: boolean) => {
      return L.divIcon({
        className: "custom-marker",
        html: `
          <div style="
            width: 24px;
            height: 24px;
            background: #22c55e;
            border: 3px solid #fff;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.4);
            cursor: ${isDraggable ? "grab" : "default"};
          "></div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      })
    }

    if (!markerRef.current) {
      // Create marker for the first time
      markerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: createIcon(demoMode),
        draggable: demoMode,
      }).addTo(mapInstanceRef.current)

      markerRef.current.on("dragend", handleDragEnd)
    } else {
      // Update position
      markerRef.current.setLatLng([userLocation.lat, userLocation.lng])
    }

    // Pan to location if not in demo mode
    if (!demoMode) {
      mapInstanceRef.current.panTo([userLocation.lat, userLocation.lng])
    }
  }, [L, userLocation, demoMode, handleDragEnd])

  useEffect(() => {
    if (!L || !markerRef.current || !mapInstanceRef.current) return

    const marker = markerRef.current

    // Update icon to reflect draggable state
    const newIcon = L.divIcon({
      className: "custom-marker",
      html: `
        <div style="
          width: 24px;
          height: 24px;
          background: #22c55e;
          border: 3px solid #fff;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
          cursor: ${demoMode ? "grab" : "default"};
        "></div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    })
    marker.setIcon(newIcon)

    // Safely toggle dragging
    if (demoMode) {
      if (marker.dragging) {
        marker.dragging.enable()
      }
    } else {
      if (marker.dragging) {
        marker.dragging.disable()
      }
    }
  }, [L, demoMode])

  // Draw pollution zones
  useEffect(() => {
    if (!L || !mapInstanceRef.current) return

    // Clear existing circles
    circlesRef.current.forEach((circle) => circle.remove())
    circlesRef.current = []

    // Draw new circles
    const colors: Record<string, string> = {
      good: "#22c55e",
      moderate: "#facc15",
      poor: "#f97316",
      "very-poor": "#ef4444",
    }

    pollutionZones.forEach((zone) => {
      const circle = L.circle([zone.center.lat, zone.center.lng], {
        radius: zone.radius,
        fillColor: colors[zone.level],
        fillOpacity: 0.25,
        color: colors[zone.level],
        opacity: 0.6,
        weight: 2,
      }).addTo(mapInstanceRef.current!)

      circlesRef.current.push(circle)
    })
  }, [L, pollutionZones])

  if (!userLocation || !L) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-secondary">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading map...</p>
        </div>
      </div>
    )
  }

  return <div ref={mapRef} className="w-full h-full" style={{ background: "#1a1a2e" }} />
}
