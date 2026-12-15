import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Study Sprint | Bootcamp Coach",
  description: "A small AI study coach for focused bootcamp practice.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
