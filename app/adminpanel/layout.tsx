import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Suspense } from "react";
import "../globals.css";

const display = Cormorant_Garamond({ subsets: ["latin", "cyrillic"], weight: ["500", "600"], variable: "--font-cormorant", display: "swap" });
const sans = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Админ панел", template: "%s | Админ панел" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#122318" };

export default function AdminRootLayout({ children }: LayoutProps<"/adminpanel">) {
  return (
    <html lang="bg" className={`${display.variable} ${sans.variable}`}>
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
