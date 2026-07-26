/**
 * Google Maps style array for MissBean's editorial, warm aesthetic.
 * Mutes non-cafe elements: subdued roads, muted buildings, warm water tones.
 */
export const mapStyle: google.maps.MapTypeStyle[] = [
  // --- Water ---
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#dce3df" }],
  },
  {
    featureType: "water",
    elementType: "labels",
    stylers: [{ color: "#8a9b8e" }, { visibility: "off" }],
  },

  // --- Landscape ---
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [{ color: "#f5f0e8" }],
  },
  {
    featureType: "landscape.natural.terrain",
    elementType: "geometry",
    stylers: [{ color: "#ede6da" }],
  },

  // --- Roads ---
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#e6ddd1" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#d9cfc2" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#dfd6c8" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#cfc4b7" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#e6ddd1" }],
  },
  {
    featureType: "road.local",
    elementType: "geometry",
    stylers: [{ color: "#ece5da" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8b7b6c" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#f5f0e8" }, { visibility: "off" }],
  },

  // --- Buildings ---
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#e8e0d6" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#e2dcd0" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#a3917f" }, { visibility: "simplified" }],
  },
  {
    featureType: "poi.business",
    stylers: [{ visibility: "off" }],
  },

  // --- Transit ---
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#ddd7cc" }],
  },
  {
    featureType: "transit",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },

  // --- Administrative ---
  {
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [{ color: "#d5cdc0" }],
  },
  {
    featureType: "administrative",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b5d50" }],
  },
  {
    featureType: "administrative",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#f5f0e8" }, { visibility: "off" }],
  },

  // --- All labels: warm tone ---
  {
    featureType: "all",
    elementType: "labels.text.fill",
    stylers: [{ color: "#5c4a3a" }],
  },
  {
    featureType: "all",
    elementType: "labels.text.stroke",
    stylers: [{ visibility: "off" }],
  },
];
