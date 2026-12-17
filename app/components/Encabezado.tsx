import Image from "next/image";

export default function Encabezado() {
  return (
    <header className="encabezado">
      <p className="script">Navidad en Familia</p>
      <p className="ano">AMIGO SECRETO · 2026</p>
      <figure className="marco">
        <Image src="/familia.jpg" alt="Foto de la familia" width={1280} height={960} priority sizes="(max-width: 640px) 92vw, 600px" />
        <figcaption>Lo más importante es estar juntos ❤️</figcaption>
      </figure>
    </header>
  );
}
