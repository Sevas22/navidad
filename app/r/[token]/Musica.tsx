"use client";
import { useEffect, useRef, useState } from "react";

const CANCION = "k9B5G6iAU9g"; // "Sueños" – Un Corazón
const DESDE = 20;

type Player = { playVideo(): void; pauseVideo(): void };
declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

/**
 * Intenta sonar sola; si el navegador lo bloquea (casi todos los celulares),
 * arranca con el primer toque en cualquier parte de la página.
 */
export default function Musica() {
  const [sonando, setSonando] = useState(false);
  const player = useRef<Player | null>(null);
  const hueco = useRef<HTMLDivElement>(null);
  const yaSono = useRef(false);
  const tocaron = useRef(false);

  useEffect(() => {
    let vivo = true;
    const crear = () => {
      if (!vivo || !hueco.current) return;
      const nodo = document.createElement("div");
      hueco.current.replaceChildren(nodo);
      new window.YT.Player(nodo, {
        videoId: CANCION,
        width: "100%",
        height: "100%",
        playerVars: { start: DESDE, autoplay: 1, playsinline: 1, rel: 0 },
        events: {
          onReady: (e: { target: Player }) => {
            player.current = e.target;
            e.target.playVideo();
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === 1) yaSono.current = true;
            setSonando(e.data === 1);
          },
        },
      });
    };
    if (window.YT?.Player) crear();
    else {
      window.onYouTubeIframeAPIReady = crear;
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(s);
    }

    const primerToque = (e: Event) => {
      // El botón del reproductor ya maneja su propio toque; después de sonar una vez, se respeta la pausa.
      if (yaSono.current || (e.target as Element).closest?.(".barra")) return;
      tocaron.current = true;
      player.current?.playVideo();
    };
    document.addEventListener("click", primerToque);
    return () => {
      vivo = false;
      document.removeEventListener("click", primerToque);
    };
  }, []);

  return (
    <>
      {/* Solo se escucha: el video queda invisible y se controla con la barra. */}
      <div className="solo-audio" ref={hueco} aria-hidden inert />
      <button className="barra" onClick={() => (sonando ? player.current?.pauseVideo() : player.current?.playVideo())}>
        <span className="icono" aria-hidden>{sonando ? "❚❚" : "▶"}</span>
        <span>{sonando ? "Sueños · Un Corazón" : "Escuchar la canción"}</span>
        {sonando && <span className="ondas" aria-hidden><i /><i /><i /></span>}
      </button>
    </>
  );
}
