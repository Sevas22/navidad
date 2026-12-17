"use client";
import { useEffect, useRef, useState } from "react";
import Musica from "./Musica";

export default function Revelar({ de, para }: { de: string; para: string }) {
  const [abierto, setAbierto] = useState(false);
  const tarjeta = useRef<HTMLElement>(null);

  // Al abrir, deja el nombre a la vista en pantallas pequeñas.
  useEffect(() => {
    if (abierto) tarjeta.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [abierto]);

  return (
    <>
      <section className="tarjeta" ref={tarjeta}>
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
      <Musica />
    </>
  );
}
