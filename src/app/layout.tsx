// C:\Users\sifre\Desktop\dosyasistemi\dosyasistemi\src\app\layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Menu from "../../components/Menu";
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
  title: "DosyaSistemi - PDF ve Görsel Dönüştürme Araçları",
  description: "Word'den PDF'e, PDF'den Word'e, JPG'den PDF'e dönüştürme ve PDF ayırma, küçültme araçları",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}
      >
        <Menu />
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}