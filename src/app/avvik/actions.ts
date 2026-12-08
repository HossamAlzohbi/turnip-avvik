"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SkjemaState = { feil: string } | null;

const TYPER = ["avvik", "erfaring"] as const;
const ALVORLIGHETSGRADER = ["lite", "middels", "alvorlig"] as const;

// Lagrer et nytt avvik (eller en erfaring) i databasen.
// Firma (organisasjon_id) og hvem som registrerte (opprettet_av) hentes
// fra innloggingen, aldri fra skjemaet, så ingen kan lagre på vegne av
// et annet firma.
export async function lagreAvvik(
  _forrige: SkjemaState,
  formData: FormData,
): Promise<SkjemaState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profil, error: profilFeil } = await supabase
    .from("profiler")
    .select("organisasjon_id")
    .eq("id", user.id)
    .single();

  if (profilFeil || !profil) {
    return { feil: "Fant ikke profilen din. Kontakt administrator." };
  }

  const prosjektId = String(formData.get("prosjekt_id") ?? "");
  const type = String(formData.get("type") ?? "avvik");
  const beskrivelse = String(formData.get("beskrivelse") ?? "").trim();
  const sted = String(formData.get("sted") ?? "").trim();
  const alvorlighetsgrad = String(formData.get("alvorlighetsgrad") ?? "");
  const utenNavn = formData.get("uten_navn") === "on";
   
  if (!prosjektId) return { feil: "Velg et prosjekt." };
  if (!TYPER.includes(type as (typeof TYPER)[number])) {
    return { feil: "Ugyldig type." };
  }
  if (
    alvorlighetsgrad &&
    !ALVORLIGHETSGRADER.includes(
      alvorlighetsgrad as (typeof ALVORLIGHETSGRADER)[number],
    )
  ) {
    return { feil: "Ugyldig alvorlighetsgrad." };
  }
  if (beskrivelse.length < 3) {
    return { feil: "Skriv kort hva som skjedde." };
  }
  if (beskrivelse.length > 2000) {
    return { feil: "Beskrivelsen er for lang (maks 2000 tegn)." };
  }

  const { error } = await supabase.from("registreringer").insert({
    organisasjon_id: profil.organisasjon_id,
    prosjekt_id: prosjektId,
    opprettet_av: user.id,
    type,
    beskrivelse,
    sted: sted || null,
    alvorlighetsgrad: alvorlighetsgrad || null,
    uten_navn: utenNavn,
  });

  if (error) {
    return { feil: "Kunne ikke lagre avviket. Prøv igjen." };
  }

  revalidatePath("/avvik");
  redirect("/avvik?lagret=1");
}
