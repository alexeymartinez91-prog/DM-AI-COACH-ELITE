import type { Metadata } from "next";
import "./globals.css";
import Shell from "@/components/Shell";

export const metadata: Metadata = {
  title: "DARK MUSCLE AI COACH",
  description: "Sistema inteligente de preparación física y culturismo natural: entrenamiento, nutrición, recuperación y seguimiento de atletas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
