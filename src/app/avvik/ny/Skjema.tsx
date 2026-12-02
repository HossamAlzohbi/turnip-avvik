"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { lagreAvvik, type SkjemaState } from "../actions";
import Forhandsvisning, { type AvvikUtkast } from "./Forhandsvisning";

type Prosjekt = { id: string; navn: string };

export default function Skjema({ prosjekter }: { prosjekter: Prosjekt[] }) {
  const [state, action, venter] = useActionState<SkjemaState, FormData>(
    lagreAvvik,
    null,
  );
  // Forhåndsvisning: «Neste» viser det brukeren skrev, «Endre» går
  // tilbake til skjemaet (feltene beholder teksten), «Send inn» lagrer.
  const skjemaRef = useRef<HTMLFormElement>(null);
  const [utkast, setUtkast] = useState<AvvikUtkast | null>(null);
  const [lokalFeil, setLokalFeil] = useState<string | null>(null);

  // Hvis lagringen feiler, vis skjemaet igjen med feilmeldingen.
  useEffect(() => {
    if (state?.feil) setUtkast(null);
  }, [state]);

  function visForhandsvisning() {
    const skjema = skjemaRef.current;
    if (!skjema) return;
    const data = new FormData(skjema);
    const prosjektId = String(data.get("prosjekt_id") ?? "");
    const beskrivelse = String(data.get("beskrivelse") ?? "").trim();

    if (!prosjektId) return setLokalFeil("Velg et prosjekt.");
    if (beskrivelse.length < 3) return setLokalFeil("Skriv kort hva som skjedde.");

    setLokalFeil(null);
    setUtkast({
      navn,
      dato,
      prosjekt: prosjekter.find((p) => p.id === prosjektId)?.navn ?? "",
      type: String(data.get("type") ?? "avvik"),
      beskrivelse,
      sted: String(data.get("sted") ?? "").trim(),
    });
  }

  // TODO (Andreas): fyll ut navn og dagens dato automatisk, og velg
  // prosjektet brukeren sist brukte. Se instruksen fra Hossam.
  const navn = "";
  const dato = "";

  return (
    <>
    <form
      ref={skjemaRef}
      action={action}
      hidden={utkast !== null}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm font-medium">Registrert av</span>
          <input
            value={navn}
            readOnly
            className="mt-1 w-full rounded border bg-slate-100 px-3 py-2"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Dato</span>
          <input
            value={dato}
            readOnly
            className="mt-1 w-full rounded border bg-slate-100 px-3 py-2"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium">Prosjekt</span>
        <select
          name="prosjekt_id"
          defaultValue=""
          className="mt-1 w-full rounded border bg-white px-3 py-2"
        >
          <option value="" disabled>
            Velg prosjekt
          </option>
          {prosjekter.map((p) => (
            <option key={p.id} value={p.id}>
              {p.navn}
            </option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className="text-sm font-medium">Type</legend>
        <div className="mt-1 flex gap-4">
          <label className="flex items-center gap-2">
            <input type="radio" name="type" value="avvik" defaultChecked />
            Avvik
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="type" value="erfaring" />
            Erfaring
          </label>
        </div>
      </fieldset>

      {/* TODO (Basem): legg inn hjelpetekstene (placeholder) i feltene
          under. Se instruksen fra Hossam. */}
      <label className="block">
        <span className="text-sm font-medium">Hva skjedde?</span>
        <textarea
          name="beskrivelse"
          rows={4}
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Hvor skjedde det?</span>
        <input name="sted" className="mt-1 w-full rounded border px-3 py-2" />
      </label>

      {state?.feil && (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.feil}
        </p>
      )}

      {lokalFeil && (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {lokalFeil}
        </p>
      )}

      <button
        type="button"
        onClick={visForhandsvisning}
        className="w-full rounded bg-slate-900 px-4 py-2 font-medium text-white"
      >
        Neste
      </button>
    </form>

    {utkast && (
      <Forhandsvisning
        utkast={utkast}
        venter={venter}
        onEndre={() => setUtkast(null)}
        onSendInn={() => skjemaRef.current?.requestSubmit()}
      />
    )}
    </>
  );
}
