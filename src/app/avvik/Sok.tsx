"use client";

import { usePathname, useRouter } from "next/navigation";

// Søkefelt over lista. Søker i beskrivelse og sted.
// Søket legges i adressen (?sok=...) sammen med filtrene, så de virker sammen.

type Valgt = {
  type?: string;
  alvorlighetsgrad?: string;
  status?: string;
  sok?: string;
};

export default function Sok({ valgt }: { valgt: Valgt }) {
  const router = useRouter();
  const sti = usePathname();

  function sok(tekst: string) {
    const nye = new URLSearchParams();
    for (const [navn, verdi] of Object.entries({ ...valgt, sok: tekst.trim() })) {
      if (verdi) nye.set(navn, verdi);
    }
    const s = nye.toString();
    router.replace(s ? `${sti}?${s}` : sti, { scroll: false });
  }

  return (
    <label className="block">
      <span className="text-sm font-medium">Søk</span>
      <input
        type="search"
        defaultValue={valgt.sok ?? ""}
        onChange={(e) => sok(e.target.value)}
        placeholder="Søk i beskrivelse og sted"
        autoComplete="off"
        autoCorrect="off"
        className="mt-1 w-full rounded border bg-white px-3 py-2"
      />
    </label>
  );
}
