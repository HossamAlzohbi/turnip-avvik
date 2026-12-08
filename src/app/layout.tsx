import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { loggUt } from "@/app/login/actions";
import "./globals.css";

export const metadata: Metadata = {
  title: "Turnip – avvik",
  description: "Rask registrering av avvik og erfaringer",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="nb">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
            <span className="font-semibold">Turnip avvik</span>
            {user && (
              <form action={loggUt}>
                <button className="-mr-2 px-2 py-2 text-sm text-slate-600 underline">
                  Logg ut
                </button>
              </form>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
