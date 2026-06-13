import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SalaRoom — Instantly meet and share",
  description:
    "A lightweight meeting room for teams. Create a room in seconds, share your screen and camera.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
