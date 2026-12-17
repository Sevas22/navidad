"use client";
import { useEffect, useRef, useState } from "react";

const CANCION = "k9B5G6iAU9g"; // "Sueños" – Un Corazón
const DESDE = 20;

type Player = { playVideo(): void; pauseVideo(): void; seekTo(s: number, a: boolean): void };
declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

export default function Revelar({ de, para }: { de: string; para: string }) {
  const [abierto, setAbierto] = useState(false);
  const [listo, setListo] = useState(false);
  const [sonando, setSonando] = useState(false);
  const player = useRef<Player | null>(null);
  const hueco = useRef<HTMLDivElement>(null);
  const quiereSonar = useRef(false);
  const tarjeta = useRef<HTMLElement>(null);

  // Al abrir, deja el nombre a la vista en pantallas pequeñas.
  useEffect(() => {
    if (abierto) tarjeta.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [abierto]);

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
            setListo(true);
            if (quiereSonar.current) e.target.playVideo();
          },
          onStateChange: (e: { data: number }) => setSonando(e.data === 1),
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
    // Si YouTube tarda o está bloqueado, el regalo se puede abrir igual.
    const t = setTimeout(() => setListo(true), 4000);
    return () => { vivo = false; clearTimeout(t); };
  }, []);

  // Los navegadores solo dejan sonar música después de un toque: por eso arranca al abrir el regalo.
  function abrir() {
    setAbierto(true);
    quiereSonar.current = true;
    player.current?.seekTo(DESDE, true);
    player.current?.playVideo();
  }

  return (
    <>
      <section className="tarjeta" ref={tarjeta}>
        <h1>¡Hola, {de}!</h1>
        <p>Ya se hizo el sorteo del <b>Amigo Secreto</b> de la familia.</p>
        {!abierto ? (
          <>
            <button className="regalo" onClick={abrir} disabled={!listo} aria-label="Abrir el regalo">
              <span className="caja" /><span className="tapa"><span className="lazo" /></span>
            </button>
            <p className="pista">{listo ? "🔊 Sube el volumen y toca el regalo" : "Preparando tu sorpresa…"}</p>
          </>
        ) : (
          <div className="revelado" aria-live="polite">
            <p>Tu amigo secreto es</p>
            <p className="amigo">{para}</p>
            <p>🤫 <b>¡Shhh!</b> Es un secreto.</p>
            <div className="confeti" aria-hidden>
              {Array.from({ length: 48 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}
            </div>
          </div>
        )}
      </section>
      <section className={abierto ? "musica" : "musica oculta"}>
        <p>🎵 Nuestra canción</p>
        <div className="video" ref={hueco} />
        {abierto && (
          <button className="boton suave" onClick={() => (sonando ? player.current?.pauseVideo() : player.current?.playVideo())}>
            {sonando ? "⏸ Pausar" : "▶ Reproducir"}
          </button>
        )}
      </section>
    </>
  );
}
