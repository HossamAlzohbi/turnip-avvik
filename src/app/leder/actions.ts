"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Statusverdiene må være nøyaktig like som i databasen
// (se supabase/05_status_og_leder.sql).
const STATUSER = ["mottatt", "under behandling", "lukket"] as const;

// Endrer status på ett avvik. Databasen (RLS) sørger i tillegg for at
// bare ledere kan endre, og bare i sitt eget firma.
export async function endreStatus(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!id) return;
  if (!STATUSER.includes(status as (typeof STATUSER)[number])) return;

  const { error } = await supabase.from("registreringer").update({ status }).eq("id", id);

  revalidatePath("/leder");
  revalidatePath("/avvik");

  // Lederen får en bekreftelse (eller feilmelding) øverst på siden.
  redirect(error ? "/leder?feil=1" : `/leder?lagret=${id}`);
}
