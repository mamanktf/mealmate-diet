import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kepalin – Takar Porsi Makan Pakai Tangan",
  description:
    "Sistem pakar forward chaining: porsi nasi, lauk, sayur, dan minyak per kali makan dalam takaran tangan untuk diet, jaga berat, atau bulking, plus program olahraga.",
};

export const viewport: Viewport = { themeColor: "#0f3d2a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
