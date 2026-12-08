"use client";

import { useEffect, useRef, useState } from "react";

// Valgfritt bilde i skjemaet.
// På mobil kan brukeren ta et bilde med kameraet eller velge fra galleriet.
// Store bilder gjøres mindre i nettleseren før de sendes (maks 1600 px,
// JPEG), så opplastingen går raskt også på dårlig dekning på byggeplassen.

const MAKS_SIDE = 1600;
const MAKS_BYTES = 4 * 1024 * 1024; // samme grense som på serveren

async function gjorMindre(fil: File): Promise<File> {
  try {
    const bilde = await createImageBitmap(fil);
    const skala = Math.min(1, MAKS_SIDE / Math.max(bilde.width, bilde.height));
    const lerret = document.createElement("canvas");
    lerret.width = Math.round(bilde.width * skala);
    lerret.height = Math.round(bilde.height * skala);
    lerret.getContext("2d")?.drawImage(bilde, 0, 0, lerret.width, lerret.height);
    bilde.close();

    const blob = await new Promise<Blob | null>((ok) =>
      lerret.toBlob(ok, "image/jpeg", 0.8),
    );
    if (!blob || blob.size >= fil.size) return fil;
    const navn = fil.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], navn, { type: "image/jpeg" });
  } catch {
    // Nettleseren klarte ikke å lese bildet (f.eks. HEIC på PC).
    // Da sendes originalen, så lenge den ikke er for stor.
    return fil;
  }
}

export default function BildeVelger() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [visning, setVisning] = useState<string | null>(null);
  const [feil, setFeil] = useState<string | null>(null);
  const [jobber, setJobber] = useState(false);

  // Rydd opp forhåndsvisningen av bildet når den byttes ut.
  useEffect(() => {
    return () => {
      if (visning) URL.revokeObjectURL(visning);
    };
  }, [visning]);

  // Hvis skjemaet nullstilles (f.eks. etter at React har sendt det),
  // skal også forhåndsvisningen av bildet forsvinne.
  useEffect(() => {
    const skjema = inputRef.current?.form;
    if (!skjema) return;
    const nullstill = () => {
      setVisning(null);
      setFeil(null);
    };
    skjema.addEventListener("reset", nullstill);
    return () => skjema.removeEventListener("reset", nullstill);
  }, []);

  function fjern() {
    if (inputRef.current) inputRef.current.value = "";
    setVisning(null);
    setFeil(null);
  }

  async function valgt(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const fil = input.files?.[0];
    setFeil(null);
    if (!fil) return setVisning(null);

    if (!fil.type.startsWith("image/")) {
      fjern();
      return setFeil("Filen må være et bilde.");
    }

    setJobber(true);
    const mindre = await gjorMindre(fil);
    setJobber(false);

    if (mindre.size > MAKS_BYTES) {
      fjern();
      return setFeil("Bildet er for stort (maks 4 MB). Prøv et annet bilde.");
    }

    // Bytt ut filen i feltet med den mindre versjonen.
    const overforing = new DataTransfer();
    overforing.items.add(mindre);
    input.files = overforing.files;
    setVisning(URL.createObjectURL(mindre));
  }

  return (
    <div>
      <span className="text-sm font-medium">
        Bilde <span className="font-normal text-slate-500">(valgfritt)</span>
      </span>
      <p className="text-xs text-slate-500">
        Ta et bilde eller velg fra galleriet. Du kan sende inn uten bilde.
      </p>

      <input
        ref={inputRef}
        id="bilde"
        type="file"
        name="bilde"
        accept="image/*"
        onChange={valgt}
        className="sr-only"
      />

      {visning ? (
        <div className="mt-2 flex items-center gap-3 rounded border bg-white p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={visning}
            alt="Valgt bilde"
            className="h-20 w-20 rounded object-cover"
          />
          <div className="flex flex-1 flex-col gap-2">
            <label
              htmlFor="bilde"
              className="cursor-pointer text-sm font-medium underline"
            >
              Bytt bilde
            </label>
            <button
              type="button"
              onClick={fjern}
              className="self-start text-sm text-red-700 underline"
            >
              Fjern bilde
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor="bilde"
          className="mt-1 flex w-full cursor-pointer items-center justify-center rounded border border-dashed bg-white px-3 py-3 font-medium"
        >
          {jobber ? "Klargjør bilde …" : "Legg til bilde"}
        </label>
      )}

      {feil && (
        <p className="mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {feil}
        </p>
      )}
    </div>
  );
}
