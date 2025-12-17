import React, { useEffect, useRef } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import "videojs-vr";
import "videojs-vr/dist/videojs-vr.css";

const VideoPlayer = ({ videoId, onEnded }) => {
  const containerRef = useRef(null);
  const playerRef = useRef(null);

  // SOLUCIÓN AL BUG: Usamos una referencia para guardar la función onEnded más reciente.
  // Esto evita que el player se quede con una versión "vieja" de la función que cree que el índice sigue siendo 0.
  const onEndedRef = useRef(onEnded);

  // Mantenemos la referencia siempre actualizada
  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  // --- NUEVO: Lógica de Control por Teclado (Frame a Frame) ---
  useEffect(() => {
    const handleKeyDown = (event) => {
      const player = playerRef.current;
      if (!player) return;

      // Definimos cuánto dura un frame (aprox 1/30 segundos = 0.033s)
      // Puedes subirlo a 0.05 si sientes que el salto es muy corto.
      const FRAME_TIME = 1 / 30;

      switch (event.key) {
        case "ArrowRight":
          // Evitamos que la página haga scroll
          event.preventDefault();
          // Pausamos para poder ver el frame estático
          player.pause();
          // Avanzamos un frame
          player.currentTime(player.currentTime() + FRAME_TIME);
          break;

        case "ArrowLeft":
          event.preventDefault();
          player.pause();
          // Retrocedemos un frame
          player.currentTime(player.currentTime() - FRAME_TIME);
          break;

        case " ": // Barra espaciadora para Play/Pause (Opcional pero útil)
          event.preventDefault();
          if (player.paused()) player.play();
          else player.pause();
          break;

        default:
          break;
      }
    };

    // Agregamos el "oído" al documento entero
    document.addEventListener("keydown", handleKeyDown);

    // Limpieza: quitamos el oído cuando el componente se desmonta
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []); // Array vacío: se ejecuta al montar el componente

  // Inicialización del Reproductor (Solo una vez)
  useEffect(() => {
    if (!containerRef.current) return;
    if (playerRef.current) return;

    const videoElement = document.createElement("video");
    videoElement.classList.add("video-js", "vjs-big-play-centered");
    videoElement.crossOrigin = "anonymous";
    containerRef.current.appendChild(videoElement);

    const player = (playerRef.current = videojs(videoElement, {
      autoplay: true,
      controls: true,
      responsive: true,
      fluid: true,
      muted: true,
      preload: "auto",
      loop: false, // Correcto: no loopear el mismo video
      html5: {
        vhs: {
          overrideNative: true,
          bandwidth: 500000000,
          smoothQualityChange: false,
        },
        nativeAudioTracks: false,
        nativeVideoTracks: false,
      },
    }));

    // Inicializar VR
    player.vr({
      projection: "360",
      debug: false,
      forceCardboard: false,
    });

    // Manejo del fin del video
    player.on("ended", () => {
      console.log("Video finalizado (Evento disparado).");
      // AQUÍ ESTÁ EL TRUCO: Llamamos a la referencia .current
      if (onEndedRef.current) {
        onEndedRef.current();
      }
    });

    // Cleanup
    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  // Efecto para CAMBIAR DE VIDEO
  useEffect(() => {
    const player = playerRef.current;

    if (player && !player.isDisposed() && videoId) {
      const newSource = `https://videodelivery.net/${videoId}/manifest/video.m3u8?clientBandwidthHint=100.0`;

      player.src({ src: newSource, type: "application/x-mpegURL" });
      player.load();

      setTimeout(() => {
        if (player && !player.isDisposed()) {
          var promise = player.play();
          if (promise !== undefined) {
            promise.catch((error) => {
              console.log(`${error}: Autoplay esperando interacción.`);
            });
          }
        }
      }, 150);
    }
  }, [videoId]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
};

export default VideoPlayer;
