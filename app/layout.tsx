import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Generrtor Video — Roteiro para Vídeo Autônomo",
  description:
    "Crie vídeos animados sozinho: coloque o roteiro, a IA gera imagens, áudio, monta o vídeo, capa, legenda e hashtags e agenda a publicação no Instagram e no YouTube.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
