/**
 * Google Maps style array for MissBean's editorial, warm aesthetic.
 * The map is a VISUAL BACKDROP — very light, desaturated, low contrast.
 * Non-cafe elements are muted so the cream canvas and bean markers lead.
 */
export const mapStyle: google.maps.MapTypeStyle[] = [
  // --- Water ---
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#e2e6e1" }],
  },
  {
    featureType: "water",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },

  // --- Landscape ---
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [{ color: "#f8f3ec" }],
  },
  {
    featureType: "landscape.natural.terrain",
    elementType: "geometry",
    stylers: [{ color: "#f1eadf" }],
  },
  {
    featureType: "landscape.man_made",
    elementType: "geometry",
    stylers: [{ color: "#f6f0e8" }],
  },

  // --- Roads: soft hairlines, barely there ---
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#efe6da" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#e3d8ca" }, { weight: 0.6 }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#e9ded0" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#d9ccbc" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#a39484" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.stroke",
    stylers: [{ visibility: "off" }],
  },

  // --- POI: quiet, business labels off ---
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#efe7dc" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#e9e2d6" }],
  },
  {
    featureType: "poi.business",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#b3a493" }, { visibility: "simplified" }],
  },

  // --- Transit ---
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#e5ded3" }],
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
    stylers: [{ color: "#ddd2c4" }],
  },
  {
    featureType: "administrative",
    elementType: "labels.text.fill",
    stylers: [{ color: "#8b7b6a" }],
  },
  {
    featureType: "administrative",
    elementType: "labels.text.stroke",
    stylers: [{ visibility: "off" }],
  },

  // --- All labels: warm, sparse ---
  {
    featureType: "all",
    elementType: "labels.text.fill",
    stylers: [{ color: "#7d6d63" }],
  },
  {
    featureType: "all",
    elementType: "labels.text.stroke",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "all",
    elementType: "labels.icon",
    stylers: [{ visibility: "off" }],
  },
];
