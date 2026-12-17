import Encabezado from "@/app/components/Encabezado";
import { leerToken } from "@/lib/sorteo";
import Revelar from "./Revelar";

export default async function Pagina({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const datos = leerToken(token);
  return (
    <main className="pagina">
      <Encabezado />
      {datos ? (
        <Revelar de={datos.de} para={datos.para} />
      ) : (
        <section className="tarjeta">
          <h1>Ups 🎄</h1>
          <p>Este link no es válido. Pídele a quien organizó el sorteo que te lo envíe de nuevo.</p>
        </section>
      )}
    </main>
  );
}
