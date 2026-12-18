import { NextResponse } from "next/server";
import { claveCorrecta, crearToken, leerAgregados, leerPersonas, leerToken, sortear, sumarAgregados } from "@/lib/sorteo";

export async function POST(request: Request) {
  const { clave, enviados } = await request.json().catch(() => ({ clave: "", enviados: [] }));
  try {
    if (!claveCorrecta(String(clave ?? ""))) {
      await new Promise((r) => setTimeout(r, 800)); // frena los intentos a la fuerza
      return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
    }
    const base = leerPersonas();
    let personas = base;
    let res = sortear(base);

    const agregados = leerAgregados();
    if (agregados.length) {
      // Los links ya enviados llegan cifrados desde este navegador: dicen quién ya tiene el suyo.
      const yaTienen = new Set(
        (Array.isArray(enviados) ? enviados : [])
          .map((t) => leerToken(String(t))?.de)
          .filter((de): de is string => Boolean(de)),
      );
      if (!yaTienen.size)
        return NextResponse.json(
          { error: "Abre esta página en el celular o computador desde donde enviaste los primeros links." },
          { status: 409 },
        );
      ({ personas, res } = sumarAgregados(base, res, agregados, yaTienen));
    }
    // Solo se devuelve el token cifrado: ni el organizador ve a quién le tocó quién.
    return NextResponse.json({
      personas: personas.map((p, i) => ({
        nombre: p.nombre,
        tel: p.tel,
        token: crearToken(p.nombre, personas[res[i]].nombre),
      })),
    });
  } catch (e) {
    console.error(e);
    // Solo llega aquí quien ya puso la contraseña correcta (o si falta CLAVE_ADMIN): el motivo ayuda a corregirlo.
    const motivo = e instanceof Error ? e.message : "error desconocido";
    return NextResponse.json({ error: `Revisa las variables en Vercel: ${motivo}` }, { status: 500 });
  }
}
