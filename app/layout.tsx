import type { Metadata, Viewport } from "next";
import { Great_Vibes, Nunito, Playfair_Display } from "next/font/google";
import Adornos from "./components/Adornos";
import "./globals.css";

const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--script" });
const serif = Playfair_Display({ subsets: ["latin"], variable: "--serif" });
const sans = Nunito({ subsets: ["latin"], variable: "--sans" });

const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(dominio ? `https://${dominio}` : "http://localhost:3000"),
  title: "🎁 Amigo Secreto · Navidad en Familia",
  description: "Toca el regalo y descubre tu amigo secreto",
  robots: { index: false, follow: false },
  openGraph: {
    title: "🎁 Tienes un amigo secreto",
    description: "Abre tu regalo 🎄",
    type: "website",
    locale: "es_CO",
    siteName: "Navidad en Familia",
    images: [{ url: "/familia.jpg", width: 1280, height: 960, alt: "Navidad en familia" }],
  },
};

export const viewport: Viewport = { themeColor: "#b80f22", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${script.variable} ${serif.variable} ${sans.variable}`}>
      <body>
        <Adornos />
        {children}
      </body>
    </html>
  );
}
