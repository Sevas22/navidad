"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

const CANCION = "k9B5G6iAU9g"; // "Sueños" – Un Corazón
const DESDE = 20;

type Player = { playVideo(): void; pauseVideo(): void };
export type Control = { tocar(): void };
declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

/**
 * La canción la enciende el botón grande de la página (control.tocar).
 * Si el reproductor aún no había cargado, suena apenas cargue; y si el
 * navegador lo bloquea, cualquier toque siguiente en la página la arranca.
 */
export default function Musica({ control, visible }: { control: RefObject<Control | null>; visible: boolean }) {
  const [sonando, setSonando] = useState(false);
  const player = useRef<Player | null>(null);
  const hueco = useRef<HTMLDivElement>(null);
  const yaSono = useRef(false);
  const tocaron = useRef(false);

  control.current = {
    tocar() {
      tocaron.current = true;
      player.current?.playVideo();
    },
  };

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
        playerVars: { start: DESDE, playsinline: 1, rel: 0 },
        events: {
          onReady: (e: { target: Player }) => {
            player.current = e.target;
            // Solo si ya tocaron el botón mientras cargaba.
            if (tocaron.current) e.target.playVideo();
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
      if (!tocaron.current || yaSono.current || (e.target as Element).closest?.(".barra, .empezar")) return;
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
      {visible && <button className="barra" onClick={() => (sonando ? player.current?.pauseVideo() : player.current?.playVideo())}>
        <span className="icono" aria-hidden>{sonando ? "❚❚" : "▶"}</span>
        <span>{sonando ? "Sueños · Un Corazón" : "Escuchar la canción"}</span>
        {sonando && <span className="ondas" aria-hidden><i /><i /><i /></span>}
      </button>}
    </>
  );
}
