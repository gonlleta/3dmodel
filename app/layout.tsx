import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "NIVEL Grupo Constructor | Estructuras de Acero y Arquitectura 3D",
  description:
    "Experiencia arquitectónica 3D interactiva de Nivel Grupo Constructor. Estructuras de acero, torres de 15 plantas y flota propia.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} bg-[#e8ecef] antialiased`}
    >
      <body className="min-h-screen bg-[#e8ecef] text-[#111827]">
        {children}
      </body>
    </html>
  );
}
