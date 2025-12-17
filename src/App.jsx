import * as React from "react";
import { useState } from "react";
import Map, { Source, Layer } from "react-map-gl";
import VideoPlayer from "./components/VideoPlayer";
import "mapbox-gl/dist/mapbox-gl.css";

// --- TUS DATOS ---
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
  paint: { "line-color": "#333", "line-width": 4, "line-opacity": 0.9 },
};

// --- LISTA DE REPRODUCCIÓN (PLAYLIST) ---
// Aquí pones tus IDs de Cloudflare en orden secuencial
const PLAYLIST = [
  { id: "5f358c0a31b0ddf350bb7e76d93a44e5", title: "Video TV1 V1" },
  // Repito el mismo ID para probar, pero aquí iría el video del siguiente tramo
  { id: "68bc623bec8922bb032cde09012a4dff", title: "Video TV2 V2" },
  { id: "c58855bf68a1455fc22c3b2d65e6ae37", title: "Video TV1 V3" },
];

function App() {
  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

  // Estado para saber qué video estamos tocando (0, 1, 2...)
  const [currentIndex, setCurrentIndex] = useState(0);

  // Video actual basado en el índice
  const safeIndex =
    currentIndex >= 0 && currentIndex < PLAYLIST.length ? currentIndex : 0;
  const currentVideo = PLAYLIST[safeIndex];

  // Función que se ejecuta cuando termina un video
  const handleVideoEnd = () => {
    // Si es el último, volvemos a 0 (Loop)
    if (currentIndex < PLAYLIST.length - 1) {
      setCurrentIndex((prevIndex) => prevIndex + 1);
    } else {
      return;
    }
  };

  return (
    <div style={styles.layout}>
      <header style={styles.header}>
        <h4 style={{ margin: 0, color: "#555", fontFamily: "sans-serif" }}>
          TEST DE SECUENCIA
        </h4>
      </header>

      <main style={styles.mainGrid}>
        <section style={styles.videoPanel}>
          <div style={styles.videoWrapper}>
            {/* Título dinámico según el video actual */}
            <div style={styles.videoOverlay}>
              <h3 style={{ margin: 0 }}>{currentVideo.title}</h3>
              {/* Añadimos key para forzar re-render si es necesario, aunque con VideoPlayer optimizado no hace falta */}
            </div>

            <VideoPlayer videoId={currentVideo.id} onEnded={handleVideoEnd} />
          </div>
        </section>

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
  // ... (Tus estilos anteriores se mantienen igual, no hace falta cambiarlos)
  layout: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    padding: "30px",
    gap: "20px",
    boxSizing: "border-box",
    backgroundColor: "#f4f4f4",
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
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    border: "2px solid #333",
    display: "flex",
    flexDirection: "column",
    padding: "15px",
    justifyContent: "center",
  },
  videoWrapper: {
    width: "100%",
    aspectRatio: "16/9",
    backgroundColor: "#000",
    borderRadius: "4px",
    overflow: "hidden",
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
    pointerEvents: "none",
    fontFamily: "sans-serif",
    fontWeight: "bold",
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
