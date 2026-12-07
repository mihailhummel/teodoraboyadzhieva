import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | Психолог Теодора Бояджиева",
  robots: { index: false },
};

/** Rendered for URLs that match no route at all (outside the site layouts). */
export default function GlobalNotFound() {
  return (
    <html lang="bg">
      <body className="grid min-h-screen place-items-center bg-forest-900 px-6 text-paper">
        <main className="max-w-xl text-center">
          <p className="text-[2.5rem] leading-none text-honey-soft" style={{ fontFamily: "Georgia, serif" }}>404</p>
          <h1 className="mt-6 text-5xl" style={{ fontFamily: "Georgia, serif" }}>
            Тази страница не съществува
          </h1>
          <p className="mt-6 text-sage-200">The page you are looking for does not exist.</p>
          <a href="/" className="mt-10 inline-block border-b border-sage-300 pb-1 text-paper">
            Към началото / Home
          </a>
        </main>
      </body>
    </html>
  );
}
