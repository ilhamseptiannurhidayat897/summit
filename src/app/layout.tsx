import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SUMMIT — Your Journey, Better Prepared.",
  description: "Pendamping perjalanan untuk komunitas pendaki SUMMIT.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
