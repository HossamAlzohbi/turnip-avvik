import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { STATUS_FORKLARING } from "../statuser";

function storBokstav(tekst: string) {
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}

export default async function AvvikDetaljer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: r, error } = await supabase
    .from("registreringer")
    .select("id, beskrivelse, opprettet, status, sted, alvorlighetsgrad, type, bilde_url")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
        <div className ="space-y-6">
            <Link href="/avvik" className="text-sm text-slate-600 hover:underline">
            Tilbake til avvik
            </Link>
            <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">
            Kunne ikke hente avvik: {error.message}
            </p>
        </div>
    );
  }

  if (!r) notFound();

  let bildeUrl: string | null = null;
  if (r.bilde_url) {
    const { data } = await supabase.storage.from("avviksbilder").createSignedUrl(r.bilde_url, 60 * 60);
    bildeUrl = data?.signedUrl ?? null;
  }
  
  const erErfaring = r.type === "erfaring";

  return (
    <div className="space-y-6">
        <Link href="/avvik" className="text-sm text-slate-600 hover:underline">
             Tilbake til avvik
         </Link>
            
        <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-semibold break-words">{r.beskrivelse}</h1>
            <span className="rounded bg-slate-100 px-2 py-1 text-sm">
                {storBokstav(r.status)}
            </span>
        </div>

        {STATUS_FORKLARING[r.status] && (
            <p className="rounded bg-slate-50 px-3 py-2 text-sm text-slate-600">
                {storBokstav(r.status)}: {STATUS_FORKLARING[r.status]}
            </p>
        )}

        <dl className="grid grid-cols-1 gap-y-2 text-sm">
            <dt className="text-slate-500">Type</dt>
            <dd>{erErfaring ? "Erfaring" : "Avvik"}</dd>

            <dt className="text-slate-500">Alvorlighetsgrad</dt>
            <dd>
              {r.alvorlighetsgrad
                ? r.alvorlighetsgrad.charAt(0).toUpperCase() + r.alvorlighetsgrad.slice(1)
                : "Ikke satt"}
            </dd>

            <dt className="text-slate-500">Dato</dt>
            <dd>{new Date(r.opprettet).toLocaleDateString("nb-NO")}</dd>

            <dt className="text-slate-500">Sted</dt>
            <dd>{r.sted ?? "Ikke oppgitt"}</dd>
        </dl>

        {bildeUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={bildeUrl}
                alt={erErfaring ? "Bilde av erfaringen" : "Bilde av avviket"}
                className="max-w-full rounded border"
            />
        )}
    </div>
  );
}
