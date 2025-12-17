import React, { useEffect, useRef } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";

const VideoPlayer = ({ videoId }) => {
  const containerRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    // 1. Si no hay contenedor, no hacemos nada
    if (!containerRef.current) return;

    // 2. Si el reproductor NO existe, lo creamos desde cero
    if (!playerRef.current) {
      // Creamos el elemento <video> manualmente para evitar errores de React StrictMode
      const videoElement = document.createElement("video");
      videoElement.classList.add("video-js", "vjs-big-play-centered");

      // Lo añadimos al contenedor div
      containerRef.current.appendChild(videoElement);

      // Inicializamos Video.js
      const player = (playerRef.current = videojs(videoElement, {
        autoplay: true,
        controls: true,
        responsive: true,
        fluid: true,
        muted: true, // IMPORTANTE: Autoplay requiere mute en la mayoría de navegadores
        loop: true,
        preload: "auto",
        sources: [
          {
            src: `https://videodelivery.net/${videoId}/manifest/video.m3u8?clientBandwidthHint=50.0`,
            type: "application/x-mpegURL",
          },
        ],
        html5: {
          vhs: {
            // Intentar ser agresivo con la calidad (buffer más grande)
            bandWith: 50000000,
            overrideNative: true,
            enableLowInitialPlaylist: false,
            smoothQualityChange: false,
          },
        },
      }));

      // Evento: Cuando el video esté listo, intentamos forzar calidad alta
      player.on("loadedmetadata", () => {
        console.log("Video cargado y listo");
        // Aquí podríamos forzar niveles si usamos plugins de calidad
      });
    }
  }, [videoId]);

  // 3. Limpieza al desmontar (evita fugas de memoria)
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  // Renderizamos solo un DIV vacío donde inyectaremos el video
  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
};

export default VideoPlayer;
