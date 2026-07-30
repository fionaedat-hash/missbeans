import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMapType } from "leaflet";
import { cafes } from "~/data/cafes";

export const Route = createFileRoute("/map")({
  component: MapPage,
});

function MapPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="relative h-[calc(100vh-73px)] w-full bg-cream overflow-hidden">
    
    {/* MAP */}
    {mounted ? <LeafletMap /> : <MapPlaceholder />}

    {/* TOP OVERLAY */}
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-6 pt-6">
      
      <div className="pointer-events-auto max-w-5xl mx-auto">
        
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl text-espresso">
              MissBean
            </h1>
            <p className="text-sm text-espresso/60">
              Find your next coffee ritual
            </p>
          </div>

          <div className="flex gap-3">
            <div className="h-10 w-10 rounded-full bg-white/80 backdrop-blur flex items-center justify-center shadow-sm">
              ♡
            </div>
            <div className="h-10 w-10 rounded-full bg-white/80 backdrop-blur shadow-sm" />
          </div>
        </div>

        {/* FILTER CHIPS */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {["All", "Work", "Quiet", "Aesthetic", "Pastries"].map((f, i) => (
            <button
              key={f}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition
                ${i === 0 
                  ? "bg-espresso text-cream" 
                  : "bg-white/80 text-espresso/80 backdrop-blur"}`}
            >
              {f}
            </button>
          ))}
        </div>

      </div>
    </div>

  </div>
  );
}

function LeafletMap() {
  const mapRef = useRef<LeafletMapType | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: LeafletMapType | null = null;

    async function initMap() {
      // Dynamic import — Leaflet only works in the browser
      const L = (await import("leaflet")).default;
      // Import Leaflet CSS
      await import("leaflet/dist/leaflet.css");

      if (!containerRef.current || mapRef.current) return;

      // Create the map
      map = L.map(containerRef.current, {
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: true,
        dragging: true,
      });

      // CartoDB Positron — light, minimal, editorial tiles
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        {
          maxZoom: 19,
        },
      ).addTo(map);

      // Move zoom control to bottom-right with custom styling
      L.control
        .zoom({ position: "bottomright" })
        .addTo(map);

      // Small attribution at bottom-left
      L.control
        .attribution({
          position: "bottomleft",
          prefix: "",
        })
        .addAttribution(
          '&copy; <a href="https://carto.com/">CARTO</a>',
        )
        .addTo(map);

      // Custom warm-toned marker icon
      const markerHtml = `
        <div class="map-marker">
          <div class="map-marker-dot"></div>
        </div>
      `;

      const markerIcon = L.divIcon({
        html: markerHtml,
        className: "map-marker-wrapper",
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const bounds = L.latLngBounds([]);

      for (const cafe of cafes) {
        const marker = L.marker([cafe.lat, cafe.lng], {
          icon: markerIcon,
        }).addTo(map!);

        // Create a styled popup
        const popupContent = `
          <div class="map-popup">
            <h3 class="map-popup-name">${cafe.name}</h3>
            <p class="map-popup-neighborhood">${cafe.neighborhood}, ${cafe.city}</p>
            <a class="map-popup-link" href="/cafes/${cafe.id}">View Details →</a>
          </div>
        `;

        marker.bindPopup(popupContent, {
          className: "map-popup-container",
          closeButton: false,
          maxWidth: 240,
          offset: [0, -14],
        });

        bounds.extend([cafe.lat, cafe.lng]);
      }

      // Fit all markers with padding
      map.fitBounds(bounds, { padding: [40, 40] });

      mapRef.current = map;
    }

    initMap();

    return () => {
      if (map) {
        map.remove();
        map = null;
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <style>{`
        /* Marker styles */
        .map-marker-wrapper {
          background: none !important;
          border: none !important;
        }
        .map-marker {
          position: relative;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .map-marker-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #8b6914;
          box-shadow:
            0 0 0 4px rgba(139, 105, 20, 0.15),
            0 1px 3px rgba(60, 36, 21, 0.3);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .map-marker:hover .map-marker-dot {
          transform: scale(1.3);
          box-shadow:
            0 0 0 6px rgba(139, 105, 20, 0.2),
            0 2px 6px rgba(60, 36, 21, 0.4);
        }

        /* Popup styles */
        .map-popup-container {
          border-radius: 12px !important;
          box-shadow: 0 4px 20px rgba(60, 36, 21, 0.15) !important;
          border: 1px solid #e8d5c4 !important;
          padding: 0 !important;
        }
        .map-popup-container .leaflet-popup-content-wrapper {
          border-radius: 12px;
          background: #fbf7f4;
          padding: 0;
          box-shadow: none;
        }
        .map-popup-container .leaflet-popup-content {
          margin: 0;
          padding: 14px 16px;
        }
        .map-popup-container .leaflet-popup-tip {
          background: #fbf7f4;
          border: 1px solid #e8d5c4;
          box-shadow: none;
        }
        .map-popup {
          font-family: "Inter", ui-sans-serif, system-ui, sans-serif;
        }
        .map-popup-name {
          font-family: "Playfair Display", serif;
          font-size: 15px;
          font-weight: 600;
          color: #3c2415;
          margin: 0 0 4px;
          line-height: 1.3;
        }
        .map-popup-neighborhood {
          font-size: 12px;
          color: #c4a882;
          margin: 0 0 10px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .map-popup-link {
          display: inline-block;
          font-size: 12px;
          font-weight: 500;
          color: #8b6914;
          text-decoration: none;
          border-bottom: 1px solid rgba(139, 105, 20, 0.3);
          padding-bottom: 1px;
          transition: border-color 0.2s ease, color 0.2s ease;
        }
        .map-popup-link:hover {
          color: #5c3a2e;
          border-color: #5c3a2e;
        }

        /* Hide Leaflet's default close button (we don't need it for this UX) */
        .map-popup-container .leaflet-popup-close-button {
          display: none;
        }

        /* Mobile tweaks */
        @media (max-width: 640px) {
          .map-popup-container {
            max-width: 200px !important;
          }
          .map-popup-container .leaflet-popup-content {
            padding: 12px 14px;
          }
        }
      `}</style>
      <div ref={containerRef} className="h-full w-full" />
    </>
  );
}
