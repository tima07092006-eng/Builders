import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BUILDERS — бизнес создаётся публично",
  description: "Платформа открытого развития компаний и предпринимательских проектов.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
