import { NextResponse } from "next/server";
import { claveCorrecta, crearToken, leerPersonas, sortear } from "@/lib/sorteo";

export async function POST(request: Request) {
  const { clave } = await request.json().catch(() => ({ clave: "" }));
  try {
    if (!claveCorrecta(String(clave ?? ""))) {
      await new Promise((r) => setTimeout(r, 800)); // frena los intentos a la fuerza
      return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
    }
    const personas = leerPersonas();
    const res = sortear(personas);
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
