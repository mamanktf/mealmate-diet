import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "MealMate – Menu Harian & Olahraga untuk Cutting, Bulking, Jaga Berat",
  description: "Sistem pakar forward chaining: target kalori & protein, rencana makan 3x sehari dari bahan di rumah, dan program olahraga tanpa alat.",
};

export const viewport: Viewport = { themeColor: "#fbfaf5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
