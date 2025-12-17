import React, { useEffect, useRef } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import "videojs-vr";
import "videojs-vr/dist/videojs-vr.css";

const VideoPlayer = ({ videoId, onEnded }) => {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const vrRef = useRef(null); // NUEVO: Referencia para guardar el plugin VR y su cámara

  // Referencia para solucionar el problema del "Stale Closure"
  const onEndedRef = useRef(onEnded);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  // --- LÓGICA DE CONTROLES (ZOOM + FRAMES) ---
  useEffect(() => {
    // 1. Manejo del Teclado
    const handleKeyDown = (event) => {
      const player = playerRef.current;
      if (!player) return;

      const FRAME_TIME = 1 / 30;

      // Intentamos obtener la cámara desde nuestra referencia o desde el tech interno
      // En v1.7.1 a veces la cámara está en vrRef.current.camera o en vrRef.current.threeJs.camera
      const vrPlugin = vrRef.current;
      const camera =
        vrPlugin?.camera ||
        (player.tech_ && player.tech_.vr && player.tech_.vr.camera);

      switch (event.key) {
        // --- FRAMES ---
        case "ArrowRight":
          event.preventDefault();
          player.pause();
          player.currentTime(player.currentTime() + FRAME_TIME);
          break;

        case "ArrowLeft":
          event.preventDefault();
          player.pause();
          player.currentTime(player.currentTime() - FRAME_TIME);
          break;

        // --- ZOOM (FLECHAS) ---
        case "ArrowUp": // Acercar (Zoom In)
          event.preventDefault();
          if (camera) {
            // Bajamos el FOV (Campo de visión) -> Se ve más cerca
            camera.fov = Math.max(30, camera.fov - 2);
            camera.updateProjectionMatrix(); // OBLIGATORIO para aplicar cambios
          }
          break;

        case "ArrowDown": // Alejar (Zoom Out)
          event.preventDefault();
          if (camera) {
            // Subimos el FOV -> Se ve más lejos
            camera.fov = Math.min(100, camera.fov + 2);
            camera.updateProjectionMatrix();
          }
          break;

        case " ":
          event.preventDefault();
          if (player.paused()) player.play();
          else player.pause();
          break;

        default:
          break;
      }
    };

    // 2. Manejo de la Rueda del Mouse (Zoom Manual)
    const handleWheel = (event) => {
      const player = playerRef.current;
      // Solo actuar si el mouse está sobre el video (opcional, pero recomendable)
      // Aquí asumimos que si el evento llega al documento y estamos en fullscreen o foco, lo tomamos.

      const vrPlugin = vrRef.current;
      const camera =
        vrPlugin?.camera ||
        (player && player.tech_ && player.tech_.vr && player.tech_.vr.camera);

      if (camera) {
        // deltaY > 0 es scroll abajo (Alejar), deltaY < 0 es scroll arriba (Acercar)
        const zoomSpeed = 2;
        const newFov = camera.fov + (event.deltaY > 0 ? zoomSpeed : -zoomSpeed);

        // Limitamos entre 30 (muy cerca) y 100 (muy lejos)
        camera.fov = Math.max(30, Math.min(100, newFov));
        camera.updateProjectionMatrix();
      }
    };

    // Agregamos los listeners
    document.addEventListener("keydown", handleKeyDown);
    // Usamos { passive: false } para poder detectar bien el scroll si fuera necesario prevenir default
    document.addEventListener("wheel", handleWheel, { passive: true });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("wheel", handleWheel);
    };
  }, []);

  // --- Inicialización del Reproductor ---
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
      loop: false,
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

    // Inicializar VR y CAPTURAR LA INSTANCIA
    // Guardamos lo que devuelve la función en nuestra referencia
    const vrInstance = player.vr({
      projection: "360",
      debug: false,
      forceCardboard: false,
    });

    vrRef.current = vrInstance; // <--- AQUÍ GUARDAMOS EL ACCESO A LA CÁMARA

    player.on("ended", () => {
      if (onEndedRef.current) {
        onEndedRef.current();
      }
    });

    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
        vrRef.current = null;
      }
    };
  }, []);

  // --- Carga de Video ---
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
              console.log("Autoplay esperando interacción.");
            });
          }
        }
      }, 150);
    }
  }, [videoId]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
};

export default VideoPlayer;
