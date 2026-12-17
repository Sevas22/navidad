"use client";
import { useEffect, useState } from "react";

// Nieve que cae; se genera solo en el navegador para no desajustar el render del servidor.
export default function Adornos() {
  const [copos, setCopos] = useState<React.CSSProperties[]>([]);
  useEffect(() => {
    setCopos(
      Array.from({ length: 32 }, () => ({
        left: `${Math.random() * 100}vw`,
        fontSize: `${10 + Math.random() * 16}px`,
        opacity: 0.35 + Math.random() * 0.6,
        animationDuration: `${7 + Math.random() * 9}s`,
        animationDelay: `${-Math.random() * 16}s`,
      })),
    );
  }, []);
  return (
    <div aria-hidden>
      <div className="baston" />
      {copos.map((estilo, i) => (
        <span key={i} className="copo" style={estilo}>❄</span>
      ))}
    </div>
  );
}
