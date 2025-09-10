"use client"

import { useEffect, useRef } from "react"
import type { Property } from "@/lib/types"

type PropertyMapProps = {
  properties: Property[]
}

export function PropertyMap({ properties }: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null)
  const leafletRef = useRef<any>(null)
  const mapInstanceRef = useRef<any>(null)

  useEffect(() => {
    let cleanup = () => {}
    const init = async () => {
      const { default: L } = await import("leaflet")
      leafletRef.current = L

      // Ensure CSS is loaded
      const existing = document.querySelector('link[data-leaflet]') as HTMLLinkElement | null
      if (!existing) {
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        link.setAttribute("data-leaflet", "true")
        document.head.appendChild(link)
      }

      if (!mapRef.current) return

      // If a map instance already exists (Fast Refresh or rerender), remove it first
      if (mapInstanceRef.current) {
        try { mapInstanceRef.current.remove() } catch {}
        mapInstanceRef.current = null
      }

      // Constrain map to India bounds
      const indiaBounds = L.latLngBounds(
        [6.5546079, 68.1113787], // SW
        [35.6745457, 97.395561]  // NE
      )

      const map = L.map(mapRef.current as HTMLDivElement, {
        zoomControl: true,
        maxBounds: indiaBounds,
        maxBoundsViscosity: 1.0,
        minZoom: 4,
        worldCopyJump: false,
      })
      map.fitBounds(indiaBounds)

      mapInstanceRef.current = map

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 12,
      }).addTo(map)

      const neonIcon = L.divIcon({
        className: "",
        html: `<div style="width:14px;height:14px;border-radius:6px;border:1px solid #00ffff;box-shadow:0 0 10px #00ffff, inset 0 0 6px #00ffff;background:rgba(0,255,255,0.15)"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      })

      const markers: any[] = []
      properties.forEach((p) => {
        const lat = p.location.coordinates?.lat
        const lng = p.location.coordinates?.lng
        if (typeof lat === "number" && typeof lng === "number") {
          const m = L.marker([lat, lng], { icon: neonIcon }).addTo(map)
          m.bindPopup(`<strong>${p.title}</strong><br/>₹${p.price.toLocaleString("en-IN")}<br/>${p.location.city}, ${p.location.state}`)
          markers.push(m)
        }
      })

      if (markers.length > 0) {
        const group = L.featureGroup(markers)
        map.fitBounds(group.getBounds().pad(0.2))
      }

      cleanup = () => {
        try { map.remove() } catch {}
        mapInstanceRef.current = null
      }
    }

    init()
    return () => cleanup()
  }, [properties])

  return <div ref={mapRef} className="w-full h-full aspect-square rounded-xl border glow-blue" />
}


