import { createClient } from "@/lib/supabase/server";
import Skjema from "./Skjema";

// Siden for å registrere et nytt avvik.
// Henter prosjektene til firmaet brukeren tilhører (RLS sørger for at
// bare eget firma sine prosjekter kommer med).
export default async function NyttAvvik() {
  const supabase = await createClient();
  const { data: prosjekter } = await supabase
    .from("prosjekter")
    .select("id, navn")
    .order("navn");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Nytt avvik</h1>
      <Skjema prosjekter={prosjekter ?? []} />
    </div>
  );
}
