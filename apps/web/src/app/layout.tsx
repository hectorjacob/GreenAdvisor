import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenAdvisor",
  description: "Diagnóstico y seguimiento de tus plantas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: extensiones del navegador agregan atributos a <html>.
    <html lang="es" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
