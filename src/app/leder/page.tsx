import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { endreStatus } from "./actions";

const STATUSER = [
  { verdi: "mottatt", tekst: "Mottatt" },
  { verdi: "under behandling", tekst: "Under behandling" },
  { verdi: "lukket", tekst: "Lukket" },
];

// Siden der en leder følger opp avvikene i firmaet og endrer status.
export default async function LederSide({
  searchParams,
}: {
  searchParams: Promise<{ lagret?: string; feil?: string }>;
}) {
  const { lagret, feil } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Bare ledere får se siden. Databasen stopper ikke dette selv,
  // så vi sjekker rollen her og sender alle andre tilbake til lista.
  const { data: profil } = await supabase
    .from("profiler")
    .select("rolle")
    .eq("id", user.id)
    .single();

  if (profil?.rolle !== "leder") redirect("/avvik");

  // RLS sørger for at lederen bare ser avvik fra sitt eget firma.
  const { data: registreringer, error } = await supabase
    .from("registreringer")
    .select("id, beskrivelse, opprettet, status, type, sist_endret")
    .order("opprettet", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Oppfølging av avvik</h1>
        <Link href="/avvik" className="text-sm underline">
          Til lista
        </Link>
      </div>

      {lagret && (
        <p className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          Statusen ble lagret.
        </p>
      )}
      {feil && (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">
          Statusen ble ikke lagret. Prøv igjen.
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
            <li key={r.id} className={`space-y-2 p-4 ${r.id === lagret ? "bg-green-50" : ""}`}>
              <p className="font-medium break-words">{r.beskrivelse}</p>
              <p className="text-sm text-slate-500">
                {new Date(r.opprettet).toLocaleDateString("nb-NO")}
                {` · ${r.type === "erfaring" ? "Erfaring" : "Avvik"}`}
                {r.sist_endret &&
                  ` · Sist endret ${new Date(r.sist_endret).toLocaleDateString("nb-NO")}`}
              </p>
              {/* key gjør at valget viser den lagrede statusen etter «Lagre». */}
              <form key={`${r.id}-${r.status}`} action={endreStatus} className="flex gap-2">
                <input type="hidden" name="id" value={r.id} />
                <select
                  name="status"
                  defaultValue={r.status}
                  aria-label="Status"
                  className="rounded border px-2 py-2"
                >
                  {STATUSER.map((s) => (
                    <option key={s.verdi} value={s.verdi}>
                      {s.tekst}
                    </option>
                  ))}
                </select>
                <button className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
                  Lagre
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
