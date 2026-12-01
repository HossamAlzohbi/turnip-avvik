"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { feil: string } | null;

export async function loggInn(
  _forrige: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const epost = String(formData.get("epost") ?? "").trim();
  const passord = String(formData.get("passord") ?? "");

  if (!epost || !passord) {
    return { feil: "Skriv inn e-post og passord." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: epost,
    password: passord,
  });

  if (error) {
    return { feil: "Feil e-post eller passord." };
  }

  redirect("/avvik");
}

export async function loggUt() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
