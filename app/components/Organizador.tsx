"use client";
import { useEffect, useState } from "react";

type Persona = { nombre: string; tel: string; token: string };

const telBonito = (t: string) => "+" + t.replace(/^(57)(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3 $4");

export default function Organizador() {
  const [clave, setClave] = useState("");
  const [personas, setPersonas] = useState<Persona[] | null>(null);
  const [enviados, setEnviados] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [copiado, setCopiado] = useState("");

  useEffect(() => {
    setEnviados(JSON.parse(localStorage.getItem("enviados") ?? "[]"));
  }, []);

  async function sortear(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const r = await fetch("/api/sorteo", { method: "POST", body: JSON.stringify({ clave, enviados }) });
      const datos = await r.json();
      if (r.ok) setPersonas(datos.personas);
      else setError(datos.error);
    } catch {
      setError("No hay conexión. Intenta de nuevo.");
    }
    setCargando(false);
  }

  const link = (p: Persona) => `${location.origin}/r/${p.token}`;
  const mensaje = (p: Persona) =>
    `🎄 ¡Hola ${p.nombre}! 🎅\nYa se hizo el sorteo del *Amigo Secreto* de la familia 🎁\n` +
    `Este es tu link secreto (es solo para ti, ¡no lo compartas!):\n${link(p)}\n` +
    `🔊 Sube el volumen y toca el regalo ✨`;

  // wa.me reenvía a otra dirección y en ese salto daña los emojis (salen como �).
  // api.whatsapp.com recibe el texto directo y los deja intactos.
  const enlaceWhatsApp = (tel: string, texto: string) =>
    `https://api.whatsapp.com/send?phone=${tel}&text=${encodeURIComponent(texto)}`;

  function marcar(token: string) {
    const nuevos = [...new Set([...enviados, token])];
    setEnviados(nuevos);
    localStorage.setItem("enviados", JSON.stringify(nuevos));
  }

  if (!personas)
    return (
      <section className="tarjeta">
        <h1>🔒 Organizador</h1>
        <p>Escribe la contraseña para hacer el sorteo y enviar los links.</p>
        <form onSubmit={sortear} className="formulario">
          <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} placeholder="Contraseña" aria-label="Contraseña" required />
          <button className="boton" disabled={cargando}>{cargando ? "Sorteando…" : "🎲 Hacer el sorteo"}</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    );

  return (
    <section className="tarjeta">
      <h1>🎁 Enviar los links</h1>
      <p>Enviados: <b>{personas.filter((p) => enviados.includes(p.token)).length} de {personas.length}</b>. Nadie, ni tú, ve aquí a quién le tocó quién.</p>
      <ul className="lista">
        {personas.map((p) => (
          <li key={p.nombre}>
            <div>
              <b>{enviados.includes(p.token) && "✅ "}{p.nombre}</b>
              <small>{p.tel ? telBonito(p.tel) : "Sin celular: escoge el chat en WhatsApp"}</small>
            </div>
            <div className="acciones">
              <a className="boton wa" target="_blank" rel="noreferrer" onClick={() => marcar(p.token)}
                 href={enlaceWhatsApp(p.tel, mensaje(p))}>WhatsApp</a>
              <button className="boton suave" onClick={async () => {
                await navigator.clipboard.writeText(link(p));
                setCopiado(p.token);
              }}>{copiado === p.token ? "¡Copiado!" : "Copiar link"}</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
