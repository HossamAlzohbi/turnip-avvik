import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

// Lista over avvik.
export default async function AvvikListe({
  searchParams,
}: {
  searchParams: Promise<{ lagret?: string }>;
}) {
  const { lagret } = await searchParams;

  const supabase = await createClient();
  const { data: registreringer, error } = await supabase
    .from("registreringer")
    .select("id, beskrivelse, opprettet, status, sted, alvorlighetsgrad, type, bilde_url")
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

      {lagret && (
        <p className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          {lagret === "erfaring"
            ? "Erfaringen ble lagret."
            : "Avviket ble lagret."}
        </p>
      )}

      {error ? (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">
          Kunne ikke hente avvik: {error.message}
        </p>
      ) : !registreringer || registreringer.length === 0 ? (
        <p className="text-slate-500">Ingen avvik ennå</p>
      ) : (
        <ul className="divide-y rounded border">
          {registreringer.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="font-medium break-words">{r.beskrivelse}</p>
                <p className="text-sm text-slate-500 break-words">
                  {new Date(r.opprettet).toLocaleDateString("nb-NO")}
                  {` · ${r.type === "erfaring" ? "Erfaring" : "Avvik"}`}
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
              <span className="shrink-0 whitespace-nowrap rounded bg-slate-100 px-2 py-1 text-sm">
                {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
