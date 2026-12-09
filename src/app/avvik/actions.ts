"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SkjemaState = { feil: string } | null;

const TYPER = ["avvik", "erfaring"] as const;

const MAKS_BILDE_BYTES = 4 * 1024 * 1024;
const BILDE_ENDELSER: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
};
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

  // Valgfritt bilde. Lagres i bøtta «avviksbilder» i mappen til eget
  // firma (se supabase/06_bildelagring.sql). I tabellen lagres stien.
  let bildeSti: string | null = null;
  const bilde = formData.get("bilde");
  if (bilde instanceof File && bilde.size > 0) {
    if (!bilde.type.startsWith("image/")) {
      return { feil: "Filen må være et bilde." };
    }
    if (bilde.size > MAKS_BILDE_BYTES) {
      return { feil: "Bildet er for stort (maks 4 MB)." };
    }
    const endelse = BILDE_ENDELSER[bilde.type] ?? "jpg";
    bildeSti = `${profil.organisasjon_id}/${crypto.randomUUID()}.${endelse}`;

    const { error: bildeFeil } = await supabase.storage
      .from("avviksbilder")
      .upload(bildeSti, bilde, { contentType: bilde.type });

    if (bildeFeil) {
      return { feil: "Kunne ikke laste opp bildet. Prøv igjen, eller send uten bilde." };
    }
  }

  const { error } = await supabase.from("registreringer").insert({
    organisasjon_id: profil.organisasjon_id,
    prosjekt_id: prosjektId,
    opprettet_av: user.id,
    type,
    beskrivelse,
    sted: sted || null,
    alvorlighetsgrad: alvorlighetsgrad || null,
    bilde_url: bildeSti,
    uten_navn: utenNavn,
  });

  if (error) {
    return { feil: "Kunne ikke lagre avviket. Prøv igjen." };
  }

  revalidatePath("/avvik");
  redirect(`/avvik?lagret=${type}`);
}
