import type { Metadata, Viewport } from "next";
import { Brygada_1918, Onest } from "next/font/google";
import { Suspense } from "react";
import "../globals.css";

const display = Brygada_1918({ subsets: ["latin", "cyrillic"], weight: ["500", "600"], variable: "--font-brygada", display: "swap" });
const sans = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-onest", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Админ панел", template: "%s | Админ панел" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#1c4326" };

export default function AdminRootLayout({ children }: LayoutProps<"/adminpanel">) {
  return (
    <html lang="bg" className={`${display.variable} ${sans.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-paper-2 text-ink antialiased">
        <Suspense
          fallback={
            <div className="grid min-h-screen place-items-center text-sm text-muted" role="status">
              Зареждане
            </div>
          }
        >
          {children}
        </Suspense>
      </body>
    </html>
  );
}
