import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Supabase-klient for serveren (server components og server actions).
// Innloggingen lagres i cookies, så serveren vet hvem brukeren er.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Kalt fra en server component. Det er greit, middleware
            // fornyer innloggingen.
          }
        },
      },
    },
  );
}
