import * as React from "react";
import Map, { Source, Layer } from "react-map-gl";
import VideoPlayer from "./components/VideoPlayer";
import "mapbox-gl/dist/mapbox-gl.css";

// DATOS DE RUTA
const RUTA_GEOJSON = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "LineString",
    coordinates: [
      [-77.033, -12.062],
      [-77.034, -12.064],
      [-77.035, -12.068],
      [-77.036, -12.072],
      [-77.038, -12.076],
      [-77.04, -12.08],
    ],
  },
};

const layerStyle = {
  id: "ruta-layer",
  type: "line",
  paint: {
    "line-color": "#333",
    "line-width": 4,
    "line-opacity": 0.9,
  },
};

function App() {
  const CLOUDFLARE_VIDEO_ID = "498120a1ed63c498193750ffb859f555";
  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

  return (
    <div style={styles.layout}>
      <header style={styles.header}>
        <h4
          style={{
            margin: 0,
            color: "#555",
            textTransform: "uppercase",
            fontFamily: "sans-serif",
          }}
        >
          Test de Resolución
        </h4>
      </header>

      <main style={styles.mainGrid}>
        {/* PANEL IZQUIERDO: VIDEO (Fondo Blanco) */}
        <section style={styles.videoPanel}>
          <div style={styles.videoWrapper}>
            {/* TÍTULO OVERLAY (Dentro del video) */}
            <div style={styles.videoOverlay}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700" }}>
                INTERSUR - TRAMO
              </h3>
            </div>

            {/* REPRODUCTOR VIDEO.JS */}
            <VideoPlayer videoId={CLOUDFLARE_VIDEO_ID} />
          </div>
        </section>

        {/* PANEL DERECHO: MAPA */}
        <section style={styles.mapPanel}>
          <Map
            initialViewState={{
              longitude: -77.036,
              latitude: -12.072,
              zoom: 13.5,
            }}
            mapStyle="mapbox://styles/mapbox/light-v11"
            mapboxAccessToken={MAPBOX_TOKEN}
            attributionControl={false}
          >
            <Source id="mi-ruta" type="geojson" data={RUTA_GEOJSON}>
              <Layer {...layerStyle} />
            </Source>
          </Map>
        </section>
      </main>
    </div>
  );
}

const styles = {
  layout: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    padding: "30px",
    gap: "20px",
    boxSizing: "border-box",
    backgroundColor: "#f0f0f0", // Fondo gris suave general
  },
  header: { height: "30px", display: "flex", alignItems: "center" },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "20px",
    flex: 1,
    minHeight: 0,
  },
  videoPanel: {
    backgroundColor: "#ffffff", // FONDO BLANCO
    borderRadius: "8px",
    border: "2px solid #333",
    display: "flex",
    flexDirection: "column",
    padding: "15px", // Marco blanco interno
    justifyContent: "center",
  },
  videoWrapper: {
    width: "100%",
    aspectRatio: "16/9",
    backgroundColor: "#000",
    borderRadius: "4px",
    overflow: "hidden", // Para cortar el video
    position: "relative",
  },
  videoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    padding: "15px 20px",
    background:
      "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)",
    color: "white",
    zIndex: 10,
    pointerEvents: "none", // Click-through
    fontFamily: "sans-serif",
  },
  mapPanel: {
    backgroundColor: "white",
    borderRadius: "8px",
    border: "2px solid #333",
    overflow: "hidden",
    position: "relative",
  },
};

export default App;
