import Link from "next/link";
import { createClient } from "@/lib/supabase/server"; 
import Filter from "./Filter";
import Sok from "./Sok";
import { STATUS_FORKLARING } from "./statuser";

// Lista over avvik.
export default async function AvvikListe({
  searchParams,
}: {
  searchParams: Promise<{
    lagret?: string;
    type?: string;
    alvorlighetsgrad?: string;
    status?: string;
    sok?: string;
  }>;
}) {
  const { lagret, type, alvorlighetsgrad, status, sok } = await searchParams;
  const filter = { type, alvorlighetsgrad, status, sok };

  const supabase = await createClient();

  // Ledere får en lenke til ledersiden.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profil } = user
    ? await supabase.from("profiler").select("rolle").eq("id", user.id).single()
    : { data: null };
  const erLeder = profil?.rolle === "leder";

  const { data: registreringer, error } = await supabase
    .from("registreringer")
    .select("id, beskrivelse, opprettet, status, sted, alvorlighetsgrad, type, uten_navn, profiler(navn), prosjekter(navn), sist_endret, bilde_url")
    .order("opprettet", { ascending: false }); // nyeste øverst

  // Bildene ligger i en privat bøtte, så vi lager signerte lenker som
  // varer en time. Alle lenkene hentes i en forespørsel.
  const stier = (registreringer ?? [])
    .map((r) => r.bilde_url)
    .filter((sti): sti is string => Boolean(sti));
  const bildelenker = new Map<string, string>();
  if (stier.length > 0) {
    const { data: lenker } = await supabase.storage
      .from("avviksbilder")
      .createSignedUrls(stier, 60 * 60);
    for (const lenke of lenker ?? []) {
      if (lenke.path && lenke.signedUrl) bildelenker.set(lenke.path, lenke.signedUrl);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Avvik</h1>
        <Link
          href="/avvik/ny"
          className="rounded bg-slate-900 px-4 py-3 font-medium text-white"
        >
          Nytt avvik
        </Link>
      </div>

      {erLeder && (
        <Link
          href="/leder"
          className="block rounded border bg-white px-3 py-3 text-center font-medium"
        >
          Til ledersiden: endre status på avvik
        </Link>
      )}

      {lagret && (
        <p className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          {lagret === "erfaring"
            ? "Erfaringen ble lagret."
            : "Avviket ble lagret."}
        </p>
      )}

      <Sok valgt={filter} />
      <Filter valgt={filter} />

      <details className="rounded border bg-white px-3 py-2 text-sm">
        <summary className="cursor-pointer font-medium">Hva betyr statusene?</summary>
        <dl className="mt-2 space-y-1">
          {Object.entries(STATUS_FORKLARING).map(([status, forklaring]) => (
            <div key={status}>
              <dt className="inline font-medium">
                {status.charAt(0).toUpperCase() + status.slice(1)}:
              </dt>{" "}
              <dd className="inline text-slate-600">{forklaring}</dd>
            </div>
          ))}
        </dl>
      </details>

      {error ? (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">
          Kunne ikke hente avvik: {error.message}
        </p>
      ) : !registreringer || registreringer.length === 0 ? (
        <p className="text-slate-500">Ingen avvik ennå</p>
          ) : !registreringer.some((r) => passerFilter(r, filter)) ? (
            <p className="text-slate-500">Ingen treff. Prøv et annet søk eller filter.</p>
      ) : (
        <ul className="divide-y rounded border">
          {registreringer.filter((r) => passerFilter(r, filter)).map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0">
                <Link href={`/avvik/${r.id}`} className="font-medium break-words hover:underline">
                  {r.beskrivelse}
                </Link>
                <p className="text-sm text-slate-500 break-words">
                  {new Date(r.opprettet).toLocaleDateString("nb-NO")}
                  {` · ${r.type === "erfaring" ? "Erfaring" : "Avvik"}`}
                  {(r.prosjekter as unknown as { navn: string } | null)?.navn &&
                    ` · ${(r.prosjekter as unknown as { navn: string }).navn}`}
                  {` · ${
                    r.uten_navn
                      ? "Anonym"
                      : (r.profiler as unknown as { navn: string } | null)?.navn ?? "Ukjent"
                  }`}
                  {r.sted && ` · ${r.sted}`}
                </p>
                {r.alvorlighetsgrad && (
                  <span
                    className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-medium ${
                      r.alvorlighetsgrad === "alvorlig"
                        ? "bg-red-100 text-red-800"
                        : r.alvorlighetsgrad === "middels"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {r.alvorlighetsgrad.charAt(0).toUpperCase() +
                      r.alvorlighetsgrad.slice(1)}
                  </span>
                )}
                {r.bilde_url && bildelenker.has(r.bilde_url) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={bildelenker.get(r.bilde_url)}
                    alt="Bilde av avviket"
                    loading="lazy"
                    className="mt-2 h-20 w-28 rounded object-cover"
                  />
                )}
              </div>
             <div className="shrink-0 text-right">
                <span className="whitespace-nowrap rounded bg-slate-100 px-2 py-1 text-sm">
                  {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                </span>
                {r.sist_endret && (
                  <p className="mt-1 whitespace-nowrap text-xs text-slate-500">
                    Sist endret {new Date(r.sist_endret).toLocaleDateString("nb-NO")}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Sjekker om et avvik passer filteret. Tomt valg betyr «Alle».
function passerFilter(
  r: { type: string; alvorlighetsgrad: string | null; status: string; beskrivelse: string; sted: string | null },
  f: { type?: string; alvorlighetsgrad?: string; status?: string; sok?: string },
) {
  return (
    (!f.type || r.type === f.type) &&
    (!f.alvorlighetsgrad || r.alvorlighetsgrad === f.alvorlighetsgrad) &&
    (!f.status || r.status === f.status) &&
    (!f.sok ||
      `${r.beskrivelse} ${r.sted ?? ""}`.toLowerCase().includes(f.sok.toLowerCase()))
  );
}
