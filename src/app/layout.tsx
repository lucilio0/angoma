import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AngoMa - Marketplace de Tete",
  description: "O marketplace da província de Tete, Moçambique",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt">
      <body style={{ backgroundColor: '#1A1A2E', margin: 0 }}>
        {children}
      </body>
    </html>
  );
}