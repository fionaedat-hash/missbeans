import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { mapStyle } from "~/data/mapStyle";
import { CafeDetailSheet, type PlaceCafe } from "~/components/CafeDetailSheet";

// @ts-expect-error — Vite injects import.meta.env at build time
const GOOGLE_MAPS_API_KEY: string =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ??
  "AIzaSyAWrsTFhvrzBVU7j5ma6CdOAuA6u9DeBWg";

const DEFAULT_LOCATION = { lat: 40.7128, lng: -74.006 };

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

// ── Marker SVG ────────────────────────────────────────────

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

let _markerIconCache: google.maps.Icon | null = null;

function getMarkerIcon(): google.maps.Icon {
  if (!_markerIconCache) {
    _markerIconCache = {
      url: createMarkerIcon(),
      scaledSize: new google.maps.Size(28, 28),
      anchor: new google.maps.Point(14, 14),
    };
  }
  return _markerIconCache;
}

// ── Extract PlaceCafe from PlaceResult ────────────────────

function extractPlaceCafe(
  place: google.maps.places.PlaceResult,
): PlaceCafe | null {
  if (!place.place_id || !place.name || !place.geometry?.location) return null;

  const photoUrls: string[] = (place.photos ?? [])
    .slice(0, 5)
    .map((p) => p.getUrl({ maxWidth: 400, maxHeight: 300 }));

  return {
    placeId: place.place_id,
    name: place.name,
    vicinity: place.vicinity ?? "",
    rating: place.rating,
    userRatingsTotal: place.user_ratings_total,
    priceLevel: place.price_level,
    types: place.types,
    photoUrls,
    lat: place.geometry.location.lat(),
    lng: place.geometry.location.lng(),
    openNow: place.opening_hours?.open_now,
  };
}

/** Place all fields we want from getDetails in one constant. */
const DETAIL_FIELDS: (keyof google.maps.places.PlaceResult)[] = [
  "place_id",
  "name",
  "vicinity",
  "rating",
  "user_ratings_total",
  "price_level",
  "types",
  "photos",
  "geometry",
  "opening_hours",
];

// ── Main map component ────────────────────────────────────

function GoogleMapView() {
  const mapRef = useRef<google.maps.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const placesServiceRef = useRef<google.maps.places.PlacesService | null>(
    null,
  );
  const autocompleteServiceRef =
    useRef<google.maps.places.AutocompleteService | null>(null);
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(true);

  const [selectedCafe, setSelectedCafe] = useState<PlaceCafe | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);

  // Search bar state
  const [searchQuery, setSearchQuery] = useState("");
  const [predictions, setPredictions] = useState<
    google.maps.places.AutocompletePrediction[]
  >([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const predictionsContainerRef = useRef<HTMLDivElement>(null);

  const handleCloseSheet = useCallback(() => {
    setSelectedCafe(null);
  }, []);

  // ── Autocomplete prediction select ──

  const handlePredictionSelect = useCallback(
    (prediction: google.maps.places.AutocompletePrediction) => {
      setSearchQuery(prediction.description);
      setShowPredictions(false);
      searchInputRef.current?.blur();

      if (!placesServiceRef.current) return;

      placesServiceRef.current.getDetails(
        { placeId: prediction.place_id, fields: DETAIL_FIELDS },
        (place, status) => {
          if (
            !activeRef.current ||
            status !== google.maps.places.PlacesServiceStatus.OK ||
            !place ||
            !place.geometry?.location
          )
            return;

          // Pan to the place
          mapRef.current?.panTo(place.geometry.location);
          mapRef.current?.setZoom(15);

          const cafe = extractPlaceCafe(place);
          if (cafe) setSelectedCafe(cafe);
        },
      );
    },
    [],
  );

  // ── Search input ──

  const handleSearchInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchQuery(value);

      if (!value.trim() || !autocompleteServiceRef.current) {
        setPredictions([]);
        setShowPredictions(false);
        return;
      }

      autocompleteServiceRef.current.getPlacePredictions(
        {
          input: value,
          types: ["cafe"],
          sessionToken: sessionTokenRef.current ?? undefined,
        },
        (results, status) => {
          if (!activeRef.current) return;
          if (
            status === google.maps.places.PlacesServiceStatus.OK &&
            results
          ) {
            setPredictions(results);
            setShowPredictions(true);
          } else {
            setPredictions([]);
            setShowPredictions(false);
          }
        },
      );
    },
    [],
  );

  const handleSearchFocus = useCallback(() => {
    if (predictions.length > 0) setShowPredictions(true);
  }, [predictions]);

  // Close predictions on outside click
  useEffect(() => {
    if (!showPredictions) return;

    const handler = (e: MouseEvent) => {
      if (
        predictionsContainerRef.current &&
        !predictionsContainerRef.current.contains(e.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target as Node)
      ) {
        setShowPredictions(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showPredictions]);

  // ── Perform nearby search ──

  const doNearbySearch = useCallback(
    (map: google.maps.Map) => {
      const service = new google.maps.places.PlacesService(map);
      const center = map.getCenter();
      if (!center) return;

      service.nearbySearch(
        {
          location: center,
          radius: 5000,
          type: "cafe",
          rankBy: google.maps.places.RankBy.PROMINENCE,
        },
        (results, status) => {
          if (!activeRef.current) return;

          // Clear old markers
          for (const m of markersRef.current) {
            m.setMap(null);
          }
          markersRef.current = [];

          if (
            status === google.maps.places.PlacesServiceStatus.OK &&
            results
          ) {
            setPlacesError(null);

            for (const place of results) {
              if (!place.geometry?.location || !place.place_id) continue;

              const marker = new google.maps.Marker({
                position: place.geometry.location,
                map,
                icon: getMarkerIcon(),
                title: place.name ?? "",
                animation: google.maps.Animation.DROP,
              });

              const placeId = place.place_id;
              marker.addListener("click", () => {
                // For nearby results, fetch full details when clicked
                if (!placesServiceRef.current) return;
                placesServiceRef.current.getDetails(
                  { placeId, fields: DETAIL_FIELDS },
                  (detail, detailStatus) => {
                    if (
                      !activeRef.current ||
                      detailStatus !==
                        google.maps.places.PlacesServiceStatus.OK ||
                      !detail
                    )
                      return;
                    const cafe = extractPlaceCafe(detail);
                    if (cafe) setSelectedCafe(cafe);
                  },
                );
              });

              markersRef.current.push(marker);
            }
          } else if (
            status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS
          ) {
            setPlacesError(null);
          } else if (
            status ===
            google.maps.places.PlacesServiceStatus.REQUEST_DENIED
          ) {
            setPlacesError(
              "Places API is not enabled for this API key. Nearby cafés cannot be loaded right now.",
            );
          } else if (
            status ===
            google.maps.places.PlacesServiceStatus.OVER_QUERY_LIMIT
          ) {
            setPlacesError(
              "We're searching too fast — please wait a moment and try again.",
            );
          }
          // On unknown transient errors, just keep old markers
        },
      );
    },
    [],
  );

  // ── Initialize map ──

  useEffect(() => {
    activeRef.current = true;

    async function initMap() {
      if (!containerRef.current) return;

      const loader = new Loader({
        apiKey: GOOGLE_MAPS_API_KEY,
        version: "weekly",
        libraries: ["places"],
      });

      try {
        await loader.load();
      } catch {
        if (!activeRef.current) return;
        setPlacesError(
          "Unable to load Google Maps. Please check your connection and try again.",
        );
        return;
      }

      if (!containerRef.current || mapRef.current) return;

      // Get user location
      let center = DEFAULT_LOCATION;
      try {
        const position = await new Promise<GeolocationPosition>(
          (resolve, reject) => {
            if (!navigator.geolocation) {
              reject(new Error("Geolocation not available"));
              return;
            }
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 10000,
              maximumAge: 300000,
            });
          },
        );
        center = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
      } catch {
        // Fall back to default (NYC)
      }

      const map = new google.maps.Map(containerRef.current, {
        center,
        zoom: 14,
        styles: mapStyle,
        zoomControl: true,
        zoomControlOptions: {
          position: google.maps.ControlPosition.RIGHT_BOTTOM,
        },
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        backgroundColor: "#fbf7f4",
      });

      mapRef.current = map;
      placesServiceRef.current = new google.maps.places.PlacesService(map);
      autocompleteServiceRef.current =
        new google.maps.places.AutocompleteService();
      sessionTokenRef.current =
        new google.maps.places.AutocompleteSessionToken();

      // Initial search
      doNearbySearch(map);

      // Re-search on pan (debounced)
      map.addListener("bounds_changed", () => {
        if (!activeRef.current) return;
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
          if (activeRef.current && mapRef.current) {
            doNearbySearch(mapRef.current);
          }
        }, 800);
      });

      setMapReady(true);
    }

    initMap();

    return () => {
      activeRef.current = false;
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      for (const m of markersRef.current) {
        m.setMap(null);
      }
      markersRef.current = [];
      mapRef.current = null;
      placesServiceRef.current = null;
    };
  }, [doNearbySearch]);

  // ── Render ──

  return (
    <div className="relative h-full w-full">
      {/* Map container */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Loading overlay */}
      {!mapReady && !placesError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-cream/60">
          <p className="font-display text-lg italic text-espresso/30">
            Loading the map…
          </p>
        </div>
      )}

      {/* Places API error */}
      {placesError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-cream/80 p-8">
          <div className="max-w-sm rounded-2xl bg-cream p-6 text-center shadow-lg">
            <svg
              className="mx-auto mb-3 h-8 w-8 text-caramel"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
              />
            </svg>
            <p className="font-display text-espresso/60">{placesError}</p>
          </div>
        </div>
      )}

      {/* Search bar */}
      {mapReady && (
        <div className="absolute left-0 right-0 top-4 z-30 px-4">
          <div className="relative mx-auto max-w-md">
            {/* Input */}
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-caramel/60"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchInput}
                onFocus={handleSearchFocus}
                placeholder="Search for a café…"
                className="w-full rounded-full bg-cream/95 py-3 pl-11 pr-4 font-display text-sm text-espresso shadow-[0_2px_16px_rgba(60,36,21,0.08)] backdrop-blur-sm outline-none transition-shadow placeholder:text-caramel/50 focus:shadow-[0_4px_24px_rgba(60,36,21,0.12)]"
              />
            </div>

            {/* Predictions dropdown */}
            {showPredictions && predictions.length > 0 && (
              <div
                ref={predictionsContainerRef}
                className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl bg-cream shadow-[0_8px_32px_rgba(60,36,21,0.10)]"
              >
                {predictions.map((p) => (
                  <button
                    key={p.place_id}
                    type="button"
                    onClick={() => handlePredictionSelect(p)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-tan/30"
                  >
                    <svg
                      className="h-4 w-4 flex-shrink-0 text-caramel/50"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                      />
                    </svg>
                    <div>
                      <p className="font-medium text-espresso/80">
                        {p.structured_formatting.main_text}
                      </p>
                      <p className="text-xs text-espresso/40">
                        {p.structured_formatting.secondary_text}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detail sheet overlay */}
      <CafeDetailSheet
        cafe={selectedCafe}
        onClose={handleCloseSheet}
      />
    </div>
  );
}
