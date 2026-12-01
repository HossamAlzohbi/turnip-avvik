import Link from "next/link";

// Lista over avvik.
// TODO (Mher): hent registreringene fra databasen og vis dem her,
// med beskrivelse, dato og status, nyeste øverst. Vis «Ingen avvik ennå»
// når lista er tom. Se instruksen fra Hossam.
export default async function AvvikListe({
  searchParams,
}: {
  searchParams: Promise<{ lagret?: string }>;
}) {
  const { lagret } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Avvik</h1>
        <Link
          href="/avvik/ny"
          className="rounded bg-slate-900 px-4 py-2 font-medium text-white"
        >
          Nytt avvik
        </Link>
      </div>

      {lagret && (
        <p className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          Avviket er sendt inn.
        </p>
      )}

      <p className="text-slate-500">Lista kommer her.</p>
    </div>
  );
}
