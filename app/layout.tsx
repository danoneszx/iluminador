import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Iluminador - Plataforma de Design de Iluminação",
  description: "Sistema profissional para design, cálculo e análise de iluminação 3D",
  keywords: ["iluminação", "design", "3D", "lighting", "engenharia"],
  authors: [{ name: "Iluminador" }],
  creator: "Iluminador",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Iluminador - Plataforma de Design de Iluminação",
    description: "Sistema profissional para design, cálculo e análise de iluminação 3D",
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Iluminador",
    description: "Plataforma de Design de Iluminação",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
