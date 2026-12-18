// Solo se ejecuta en el servidor: los celulares y las asignaciones nunca van en el código del navegador.
import { createCipheriv, createDecipheriv, createHash, createHmac, timingSafeEqual } from "node:crypto";

export type Persona = { nombre: string; tel: string };

/** Lee una variable quitando las comillas que a veces quedan al pegarla en Vercel. */
function limpia(nombre: string): string {
  return (process.env[nombre] ?? "").trim().replace(/^["']+|["']+$/g, "").trim().normalize("NFC");
}

function variable(nombre: string): string {
  const v = limpia(nombre);
  if (!v) throw new Error(`Falta la variable de entorno ${nombre}`);
  return v;
}

export function claveCorrecta(clave: string): boolean {
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(clave), h(variable("CLAVE_ADMIN")));
}

function aPersonas(texto: string): Persona[] {
  return texto
    .split(";")
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) => {
      const [nombre, tel = ""] = linea.split(",").map((s) => s.trim());
      const d = tel.replace(/\D/g, "");
      return { nombre, tel: d.length === 10 && d.startsWith("3") ? `57${d}` : d };
    });
}

export const leerPersonas = () => aPersonas(variable("PARTICIPANTES"));

/**
 * Quienes se suman después de enviar los primeros links (AGREGADOS, mismo
 * formato que PARTICIPANTES; el celular es opcional). Van aparte para que el
 * sorteo de PARTICIPANTES no cambie.
 */
export const leerAgregados = () => aPersonas(limpia("AGREGADOS"));

/**
 * Suma a cada agregado sin tocar ningún link ya enviado: se elige a alguien
 * que todavía no tenga su link (X). X pasa a regalarle al agregado, y el
 * agregado recibe a quien antes tenía X. Nadie más cambia.
 */
export function sumarAgregados(base: Persona[], res: number[], agregados: Persona[], enviados: Set<string>) {
  const personas = [...base, ...agregados];
  const nuevo = [...res];
  const pareja = leerParejas(base);
  const valido = (a: number, b: number) => a !== b && !(personas[a].tel && personas[a].tel === personas[b].tel);
  const siguiente = azar(JSON.stringify(["agregados", personas, [...enviados].sort()]));

  for (let g = base.length; g < personas.length; g++) {
    if (personas.slice(0, g).some((p) => p.nombre.toLowerCase() === personas[g].nombre.toLowerCase()))
      throw new Error(`"${personas[g].nombre}" ya está en la lista`);
    const opciones = [...Array(g).keys()].filter(
      (x) => !enviados.has(personas[x].nombre) && !pareja.has(x) && valido(x, g) && valido(g, nuevo[x]),
    );
    if (!opciones.length) throw new Error(`No queda nadie sin link para sumar a ${personas[g].nombre}`);
    const x = opciones[siguiente(opciones.length)];
    nuevo[g] = nuevo[x];
    nuevo[x] = g;
  }
  return { personas, res: nuevo };
}

function leerParejas(personas: Persona[]): Map<number, number> {
  const fijo = new Map<number, number>();
  const buscar = (n: string) => {
    const i = personas.findIndex((p) => p.nombre.toLowerCase() === n.trim().toLowerCase());
    if (i < 0) throw new Error(`En PAREJAS no existe la persona "${n.trim()}"`);
    return i;
  };
  for (const par of limpia("PAREJAS").split(";").filter((s) => s.trim())) {
    const [a, b] = par.split("=").map(buscar);
    if (a === b || fijo.has(a) || fijo.has(b)) throw new Error(`Pareja inválida: ${par}`);
    fijo.set(a, b);
    fijo.set(b, a);
  }
  return fijo;
}

// Azar repetible: con el mismo SECRETO sale siempre el mismo sorteo, desde cualquier dispositivo.
function azar(semilla: string) {
  let n = 0;
  return (max: number) =>
    createHmac("sha256", variable("SECRETO")).update(`${semilla}:${n++}`).digest().readUInt32BE(0) % max;
}

/** res[i] = índice de la persona que le tocó a i */
export function sortear(personas: Persona[]): number[] {
  const n = personas.length;
  const fijo = leerParejas(personas);
  const siguiente = azar(JSON.stringify([personas, [...fijo]]));
  const mezclar = <T,>(a: T[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = siguiente(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const indices = [...Array(n).keys()];
  const res: number[] = new Array(n);
  const usado = new Set<number>();
  fijo.forEach((b, a) => {
    res[a] = b;
    usado.add(b);
  });
  const pendientes = mezclar(indices.filter((i) => !fijo.has(i)));
  // Nadie a sí mismo, ni a quien comparte su celular (vería el mensaje del otro).
  const valido = (a: number, b: number) => a !== b && personas[a].tel !== personas[b].tel;

  let pasos = 0;
  const probar = (k: number): boolean => {
    if (++pasos > 100_000) return false;
    if (k === pendientes.length) return true;
    const a = pendientes[k];
    for (const b of mezclar([...indices])) {
      if (usado.has(b) || !valido(a, b)) continue;
      usado.add(b);
      res[a] = b;
      if (probar(k + 1)) return true;
      usado.delete(b);
    }
    return false;
  };
  if (!probar(0)) throw new Error("No se puede hacer el sorteo con estas reglas");
  return res;
}

// El link secreto va cifrado (AES-256-GCM): sin el SECRETO del servidor no se puede leer.
const llave = () => createHash("sha256").update(variable("SECRETO")).digest();

export function crearToken(de: string, para: string): string {
  const texto = JSON.stringify([de, para]);
  const iv = createHmac("sha256", llave()).update(texto).digest().subarray(0, 12);
  const c = createCipheriv("aes-256-gcm", llave(), iv);
  const datos = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), datos]).toString("base64url");
}

export function leerToken(token: string): { de: string; para: string } | null {
  try {
    const b = Buffer.from(token, "base64url");
    const d = createDecipheriv("aes-256-gcm", llave(), b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    const [de, para] = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"));
    return { de, para };
  } catch {
    return null;
  }
}
