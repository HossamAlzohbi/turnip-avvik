"use client";

import { usePathname, useRouter } from "next/navigation";

// Filter over lista: type, alvorlighetsgrad og status.

const FILTRE = [
  {
    navn: "type",
    etikett: "Type",
    valg: [
      ["avvik", "Avvik"],
      ["erfaring", "Erfaring"],
    ],
  },
  {
    navn: "alvorlighetsgrad",
    etikett: "Alvorlighetsgrad",
    valg: [
      ["lite", "Lite"],
      ["middels", "Middels"],
      ["alvorlig", "Alvorlig"],
    ],
  },
  {
    navn: "status",
    etikett: "Status",
    valg: [
      ["mottatt", "Mottatt"],
      ["under behandling", "Under behandling"],
      ["lukket", "Lukket"],
    ],
  },
] as const;

type Valgt = { type?: string; alvorlighetsgrad?: string; status?: string; sok?: string };

export default function Filter({ valgt }: { valgt: Valgt }) {
  const router = useRouter();
  const sti = usePathname();

  function velg(navn: keyof Valgt, verdi: string) {
    const nye = new URLSearchParams();
    for (const f of FILTRE) {
      const v = f.navn === navn ? verdi : valgt[f.navn];
      if (v) nye.set(f.navn, v);
    }
    if (valgt.sok) nye.set("sok", valgt.sok);
    const sok = nye.toString();
    router.replace(sok ? `${sti}?${sok}` : sti, { scroll: false });
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {FILTRE.map((f) => (
        <label key={f.navn} className="block">
          <span className="text-sm font-medium">{f.etikett}</span>
          <select
            value={valgt[f.navn] ?? ""}
            onChange={(e) => velg(f.navn, e.target.value)}
            className="mt-1 w-full rounded border bg-white px-3 py-2"
          >
            <option value="">Alle</option>
            {f.valg.map(([verdi, tekst]) => (
              <option key={verdi} value={verdi}>
                {tekst}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
