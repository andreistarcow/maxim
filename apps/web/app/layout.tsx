import type { Metadata } from "next";
import "@fontsource-variable/hanken-grotesk";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_ORIGIN || "http://localhost:3000"),
  title: {
    default: "Maxim Presnov — Graphic designer",
    template: "%s — Maxim Presnov",
  },
  description:
    "Visual identities, 3D imagery, pixel art, and digital design. Selected work by Maxim Presnov.",
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
