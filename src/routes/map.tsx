import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { cafes, type Cafe } from "~/data/cafes";
import { mapStyle } from "~/data/mapStyle";
import { CafeDetailSheet } from "~/components/CafeDetailSheet";

// @ts-expect-error — Vite injects import.meta.env at build time
const GOOGLE_MAPS_API_KEY: string =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ??
  "AIzaSyAWrsTFhvrzBVU7j5ma6CdOAuA6u9DeBWg";

export const Route = createFileRoute("/map")({
  component: MapPage,
});

function MapPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="h-[calc(100vh-73px)] w-full bg-cream">
      {mounted ? <GoogleMapView /> : <MapPlaceholder />}
    </div>
  );
}

function MapPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <p className="font-display text-lg italic text-espresso/30">
        Loading the map…
      </p>
    </div>
  );
}

/**
 * Creates an inline SVG data URI for the marker dot.
 * A small golden/espresso circle with a subtle glow ring.
 */
function createMarkerIcon(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
  <defs>
    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#3c2415" flood-opacity="0.35"/>
    </filter>
  </defs>
  <circle cx="14" cy="14" r="6" fill="#8b6914" filter="url(#shadow)"/>
  <circle cx="14" cy="14" r="9" fill="none" stroke="rgba(139,105,20,0.18)" stroke-width="3"/>
</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function GoogleMapView() {
  const mapRef = useRef<google.maps.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [selectedCafe, setSelectedCafe] = useState<Cafe | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const handleMarkerClick = useCallback((cafe: Cafe) => {
    setSelectedCafe(cafe);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setSelectedCafe(null);
  }, []);

  useEffect(() => {
    let map: google.maps.Map | null = null;
    const markers: google.maps.Marker[] = [];

    async function initMap() {
      if (!containerRef.current) return;

      const loader = new Loader({
        apiKey: GOOGLE_MAPS_API_KEY,
        version: "weekly",
      });

      try {
        await loader.load();
      } catch {
        // If loading fails (e.g. bad API key), show placeholder
        return;
      }

      if (!containerRef.current || mapRef.current) return;

      map = new google.maps.Map(containerRef.current, {
        center: { lat: 48.8566, lng: 2.3522 }, // Paris as default center
        zoom: 3,
        styles: mapStyle,
        zoomControl: true,
        zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_BOTTOM },
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        backgroundColor: "#fbf7f4",
      });

      const markerIcon = {
        url: createMarkerIcon(),
        scaledSize: new google.maps.Size(28, 28),
        anchor: new google.maps.Point(14, 14),
      };

      const bounds = new google.maps.LatLngBounds();

      for (const cafe of cafes) {
        const marker = new google.maps.Marker({
          position: { lat: cafe.lat, lng: cafe.lng },
          map,
          icon: markerIcon,
          title: cafe.name,
          animation: google.maps.Animation.DROP,
        });

        marker.addListener("click", () => {
          handleMarkerClick(cafe);
        });

        markers.push(marker);
        bounds.extend({ lat: cafe.lat, lng: cafe.lng });
      }

      // Fit all markers with comfortable padding
      map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });

      // If only one marker or all markers at same point, set a reasonable zoom
      const listener = google.maps.event.addListenerOnce(map, "idle", () => {
        const zoom = map!.getZoom();
        if (zoom !== undefined && zoom > 16) {
          map!.setZoom(14);
        }
      });

      mapRef.current = map;
      markersRef.current = markers;
      setMapReady(true);
    }

    initMap();

    return () => {
      // Clean up markers
      for (const marker of markers) {
        marker.setMap(null);
      }
      markersRef.current = [];
      if (map) {
        // Remove all listeners by setting map to null doesn't clean up everything,
        // but for our purposes this is sufficient
        map = null;
        mapRef.current = null;
      }
    };
  }, [handleMarkerClick]);

  return (
    <div className="relative h-full w-full">
      {/* Map container */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Loading overlay (shown until map is ready) */}
      {!mapReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-cream/60">
          <p className="font-display text-lg italic text-espresso/30">
            Loading the map…
          </p>
        </div>
      )}

      {/* Detail sheet overlay */}
      <CafeDetailSheet cafe={selectedCafe} onClose={handleCloseSheet} />
    </div>
  );
}
