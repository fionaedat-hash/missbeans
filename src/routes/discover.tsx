import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { mapStyle } from "~/data/mapStyle";
import { CafeDetailSheet, type PlaceCafe } from "~/components/CafeDetailSheet";
import { CafeBottomSheet } from "~/components/CafeBottomSheet";
import { BottomNav } from "~/components/BottomNav";
import { MissBeanHeader } from "~/components/MissBeanHeader";
import { FilterChips } from "~/components/FilterChips";
import { SearchIcon } from "~/components/icons";
import { haversineMeters, type LatLng } from "~/lib/distance";

// @ts-expect-error — Vite injects import.meta.env at build time
const GOOGLE_MAPS_API_KEY: string =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ??
  "AIzaSyAWrsTFhvrzBVU7j5ma6CdOAuA6u9DeBWg";

const DEFAULT_LOCATION: LatLng = { lat: 40.7128, lng: -74.006 };

export const Route = createFileRoute("/discover")({
  component: DiscoveryPage,
});

function DiscoveryPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-cream">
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

// ── Marker icons: small warm coffee-bean markers ───────────

function beanPath(cx: number, cy: number, rx: number, ry: number): string {
  // Coffee-bean outline centred on (cx, cy).
  return [
    `M ${cx - rx * 0.3} ${cy - ry}`,
    `C ${cx + rx * 0.55} ${cy - ry}, ${cx + rx} ${cy - ry * 0.45}, ${cx + rx} ${cy}`,
    `C ${cx + rx} ${cy + ry * 0.45}, ${cx + rx * 0.55} ${cy + ry}, ${cx - rx * 0.3} ${cy + ry}`,
    `C ${cx - rx} ${cy + ry}, ${cx - rx} ${cy + ry * 0.4}, ${cx - rx} ${cy}`,
    `C ${cx - rx} ${cy - ry * 0.4}, ${cx - rx * 0.9} ${cy - ry}, ${cx - rx * 0.3} ${cy - ry}`,
    "Z",
  ].join(" ");
}

function createMarkerSvg(selected: boolean): string {
  const size = selected ? 40 : 26;
  const h = selected ? 46 : 30;
  const cx = size / 2;
  const cy = h / 2;
  const rx = size * 0.36;
  const ry = h * 0.36;
  const scaleAnim = selected
    ? `<animateTransform attributeName="transform" type="scale" from="0.72 0.72" to="1 1" dur="0.32s" fill="freeze" calcMode="spline" keySplines="0.34 1.2 0.64 1" begin="0s"/>`
    : "";
  const halo = selected
    ? `<circle cx="${cx}" cy="${cy}" r="${size * 0.42}" fill="none" stroke="#C4A882" stroke-width="2" opacity="0.9"/>`
    : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${h}" viewBox="0 0 ${size} ${h}">
  <defs>
    <filter id="s" x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-color="#3C2415" flood-opacity="0.3"/>
    </filter>
  </defs>
  ${halo}
  <g filter="url(#s)" transform="translate(${cx} ${cy})">
    <g>${scaleAnim}
      <path d="${beanPath(0, 0, rx, ry)}" fill="${selected ? "#3C2415" : "#5C3A2E"}"/>
      <path d="M 0 ${-ry * 0.78} C ${rx * 0.42} ${-ry * 0.4}, ${rx * 0.42} ${ry * 0.4}, 0 ${ry * 0.78}" fill="none" stroke="#F4EAE2" stroke-width="${selected ? 1.8 : 1.4}" stroke-linecap="round" opacity="0.95"/>
    </g>
  </g>
</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function markerIcon(selected: boolean): google.maps.Icon {
  const size = selected ? 40 : 26;
  const h = selected ? 46 : 30;
  return {
    url: createMarkerSvg(selected),
    scaledSize: new google.maps.Size(size, h),
    anchor: new google.maps.Point(size / 2, h / 2),
  };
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
    vicinity: place.vicinity ?? place.formatted_address ?? "",
    rating: place.rating,
    userRatingsTotal: place.user_ratings_total,
    priceLevel: place.price_level,
    types: place.types,
    photoUrls,
    lat: place.geometry.location.lat(),
    lng: place.geometry.location.lng(),
    openNow: place.opening_hours?.open_now,
    phone: place.formatted_phone_number,
    website: place.website,
  };
}

/** All fields we want from getDetails in one constant. */
const DETAIL_FIELDS: (keyof google.maps.places.PlaceResult)[] = [
  "place_id",
  "name",
  "vicinity",
  "formatted_address",
  "formatted_phone_number",
  "website",
  "rating",
  "user_ratings_total",
  "price_level",
  "types",
  "photos",
  "geometry",
  "opening_hours",
];

// ── Editorial client-side filter (mirrors AI heuristics) ──

function matchesFilter(cafe: PlaceCafe, filter: string): boolean {
  if (filter === "All") return true;
  const types = cafe.types ?? [];
  const t = (k: string) => types.some((x) => x.toLowerCase().includes(k));
  const total = cafe.userRatingsTotal ?? 0;
  switch (filter) {
    case "Work":
      return total > 20 && total < 800;
    case "Quiet":
      return total < 150;
    case "Aesthetic":
      return cafe.photoUrls.length >= 4 && (cafe.rating ?? 0) >= 4.1;
    case "Pastries":
      return (
        t("bakery") ||
        t("meal_takeaway") ||
        t("breakfast") ||
        t("restaurant") ||
        t("food")
      );
    default:
      return true;
  }
}

// ── Main map component ────────────────────────────────────

function GoogleMapView() {
  const navigate = useNavigate();
  const mapRef = useRef<google.maps.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<
    Array<{ marker: google.maps.Marker; placeId: string }>
  >([]);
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
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [nearbyCafes, setNearbyCafes] = useState<PlaceCafe[]>([]);
  const [filter, setFilter] = useState("All");
  const [mapReady, setMapReady] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);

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

  const requireAuth = useCallback(() => {
    navigate({ to: "/signin" });
  }, [navigate]);

  // ── Distances to user ──
  const distances = useMemo(() => {
    const map: Record<string, number> = {};
    if (!userLocation) return map;
    for (const c of nearbyCafes) {
      map[c.placeId] = haversineMeters(userLocation, {
        lat: c.lat,
        lng: c.lng,
      });
    }
    return map;
  }, [nearbyCafes, userLocation]);

  // ── Filtered, ranked results ──
  const filteredCafes = useMemo(() => {
    const list =
      filter === "All"
        ? nearbyCafes
        : nearbyCafes.filter((c) => matchesFilter(c, filter));
    return [...list]
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0, 8);
  }, [nearbyCafes, filter]);

  // ── Open the detail sheet for a café ──
  const openCafe = useCallback((cafe: PlaceCafe) => {
    setSelectedCafe(cafe);
    setSelectedPlaceId(cafe.placeId);
  }, []);

  // ── Marker refresh (selection styling) ──
  const refreshMarkerIcons = useCallback((activePlaceId: string | null) => {
    for (const { marker, placeId } of markersRef.current) {
      marker.setIcon(markerIcon(placeId === activePlaceId));
    }
  }, []);

  // Grow the selected marker (gentle scale)
  useEffect(() => {
    refreshMarkerIcons(selectedPlaceId);
  }, [selectedPlaceId, refreshMarkerIcons]);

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
          if (cafe) openCafe(cafe);
        },
      );
    },
    [openCafe],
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
  const doNearbySearch = useCallback((map: google.maps.Map) => {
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
        for (const { marker } of markersRef.current) {
          marker.setMap(null);
        }
        markersRef.current = [];

        if (
          status === google.maps.places.PlacesServiceStatus.OK &&
          results
        ) {
          setPlacesError(null);
          const extracted = results
            .map(extractPlaceCafe)
            .filter((c): c is PlaceCafe => !!c);
          setNearbyCafes(extracted);

          for (const place of results) {
            if (!place.geometry?.location || !place.place_id) continue;

            const marker = new google.maps.Marker({
              position: place.geometry.location,
              map,
              icon: markerIcon(false),
              title: place.name ?? "",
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
                  if (cafe) openCafe(cafe);
                },
              );
            });

            markersRef.current.push({ marker, placeId });
          }
        } else if (
          status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS
        ) {
          setPlacesError(null);
        } else if (
          status === google.maps.places.PlacesServiceStatus.REQUEST_DENIED
        ) {
          setPlacesError(
            "Places API is not enabled for this API key. Nearby cafés cannot be loaded right now.",
          );
        } else if (
          status === google.maps.places.PlacesServiceStatus.OVER_QUERY_LIMIT
        ) {
          setPlacesError(
            "We're searching too fast — please wait a moment and try again.",
          );
        }
      },
    );
  }, []);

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
      let center: LatLng = DEFAULT_LOCATION;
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
        setUserLocation(center);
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
        backgroundColor: "#FBF7F4",
        disableDefaultUI: true,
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
      for (const { marker } of markersRef.current) {
        marker.setMap(null);
      }
      markersRef.current = [];
      mapRef.current = null;
      placesServiceRef.current = null;
    };
  }, [doNearbySearch]);

  // ── Render ──
  return (
    <>
      {/* MAP — visual backdrop */}
      <div
        ref={containerRef}
        className="absolute inset-x-0 top-0 h-[45vh] w-full lg:bottom-0 lg:right-auto lg:h-full lg:w-[52%]"
      />

      {/* Loading overlay */}
      {!mapReady && !placesError && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-[45vh] items-center justify-center lg:bottom-0 lg:right-auto lg:h-full lg:w-[52%]">
          <p className="font-display text-base italic text-espresso/30">
            Finding beautiful cafés…
          </p>
        </div>
      )}

      {/* Places API error */}
      {placesError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-cream/85 p-8 lg:bottom-auto lg:right-auto lg:w-[52%]">
          <div className="max-w-sm rounded-3xl bg-cream p-6 text-center shadow-sheet">
            <p className="font-display text-sm leading-relaxed text-espresso/70">
              {placesError}
            </p>
          </div>
        </div>
      )}

      {/* HEADER + FILTER CHIPS — overlay over the map (mobile) */}
      <div className="absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-cream via-cream/80 to-transparent px-5 pb-6 pt-[max(env(safe-area-inset-top),20px)] lg:hidden">
        <MissBeanHeader />
        <div className="mt-4">
          <FilterChips active={filter} onChange={setFilter} />
        </div>
      </div>

      {/* SEARCH — floating pill over the map */}
      {mapReady && (
        <div className="absolute left-4 right-4 top-[calc(45vh-64px)] z-30 lg:bottom-5 lg:left-5 lg:right-auto lg:top-auto lg:w-[calc(52%-2.5rem)]">
          <div className="relative">
            <div className="relative">
              <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso/40" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={handleSearchInput}
                onFocus={handleSearchFocus}
                placeholder="Search for a café…"
                className="w-full rounded-full bg-cream/95 py-2.5 pl-11 pr-4 text-sm text-espresso shadow-soft backdrop-blur-sm outline-none transition-shadow duration-200 placeholder:text-espresso/40 focus:shadow-[0_4px_24px_rgba(60,36,21,0.12)]"
              />
            </div>

            {/* Predictions dropdown */}
            {showPredictions && predictions.length > 0 && (
              <div
                ref={predictionsContainerRef}
                className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl bg-cream shadow-sheet"
              >
                {predictions.map((p) => (
                  <button
                    key={p.place_id}
                    type="button"
                    onClick={() => handlePredictionSelect(p)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-tan/40"
                  >
                    <SearchIcon className="h-4 w-4 flex-shrink-0 text-espresso/40" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-espresso/85">
                        {p.structured_formatting.main_text}
                      </p>
                      <p className="truncate text-xs text-taupe">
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

      {/* BOTTOM SHEET — results floating over the map (mobile) */}
      <CafeBottomSheet
        cafes={filteredCafes}
        distances={distances}
        onOpen={openCafe}
        onInsight={openCafe}
        onAuthRequired={requireAuth}
        className="absolute inset-x-0 bottom-0 top-[calc(45vh-36px)] z-20 lg:hidden"
      />

      {/* DESKTOP RIGHT PANE — header, chips, results (refined split) */}
      <div className="absolute bottom-0 right-0 top-0 z-30 hidden w-[48%] flex-col overflow-hidden bg-cream lg:flex">
        <div className="px-7 pb-2 pt-7">
          <MissBeanHeader />
          <div className="mt-4">
            <FilterChips active={filter} onChange={setFilter} />
          </div>
        </div>
        <CafeBottomSheet
          cafes={filteredCafes}
          distances={distances}
          onOpen={openCafe}
          onInsight={openCafe}
          onAuthRequired={requireAuth}
          className="min-h-0 flex-1 rounded-none shadow-none"
        />
      </div>

      <BottomNav />

      {/* Detail sheet overlay — all café interaction lives here, never map popups */}
      <CafeDetailSheet
        cafe={selectedCafe}
        onClose={handleCloseSheet}
        onAuthRequired={requireAuth}
        walkMeters={
          selectedCafe ? distances[selectedCafe.placeId] : undefined
        }
      />
    </>
  );
}
