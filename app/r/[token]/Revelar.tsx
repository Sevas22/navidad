"use client";
import { useEffect, useRef, useState } from "react";
import Musica, { type Control } from "./Musica";

/**
 * Tres momentos: un botón grande que enciende la canción, el regalo, y el nombre.
 * La canción arranca dentro del toque del botón: los celulares solo dejan sonar
 * audio si nace de un toque de la persona.
 */
export default function Revelar({ de, para }: { de: string; para: string }) {
  const [empezo, setEmpezo] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const tarjeta = useRef<HTMLElement>(null);
  const musica = useRef<Control | null>(null);

  // Deja a la vista lo que acaba de aparecer, también en pantallas pequeñas.
  useEffect(() => {
    if (empezo) tarjeta.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [empezo, abierto]);

  function empezar() {
    musica.current?.tocar();
    setEmpezo(true);
  }

  return (
    <>
      {!empezo ? (
        <section className="inicio">
          <button className="empezar" onClick={empezar}>
            <span className="empezar-icono" aria-hidden>🎁</span>
            <span className="empezar-texto">
              <b>Ver quién me tocó</b>
              <small>🔊 Sube el volumen</small>
            </span>
          </button>
        </section>
      ) : (
        <section className="tarjeta aparecer" ref={tarjeta}>
          <h1>¡Hola, {de}!</h1>
          <p>Ya se hizo el sorteo del <b>Amigo Secreto</b> de la familia.</p>
          {!abierto ? (
            <>
              <button className="regalo" onClick={() => setAbierto(true)} aria-label="Abrir el regalo">
                <span className="caja" /><span className="tapa"><span className="lazo" /></span>
              </button>
              <p className="pista">Toca el regalo ✨</p>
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
      )}
      <Musica control={musica} visible={empezo} />
    </>
  );
}
