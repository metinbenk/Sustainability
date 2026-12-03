import type { Metadata } from "next";
import { Syne, Sora } from "next/font/google";
import "./globals.css";

const display = Syne({
  subsets: ["latin"],
  variable: "--font-display",
});

const sans = Sora({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "ESRS ESG Olgunluk — Görsel Prototip",
  description:
    "İş birimi demosu: görsel tıklanabilir ESRS olgunluk akışı (canlı motor değil). GO-153 / TY-149336.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className={`${display.variable} ${sans.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
