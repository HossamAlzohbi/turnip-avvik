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

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profil } = await supabase
    .from("profiler")
    .select("navn")
    .eq("id", user!.id)
    .single();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Nytt avvik</h1>
      <Skjema prosjekter={prosjekter ?? []} navn={profil?.navn ?? ""} />
    </div>
  );
}
