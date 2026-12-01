"use client";

import { useActionState } from "react";
import { lagreAvvik, type SkjemaState } from "../actions";

type Prosjekt = { id: string; navn: string };

export default function Skjema({ prosjekter }: { prosjekter: Prosjekt[] }) {
  const [state, action, venter] = useActionState<SkjemaState, FormData>(
    lagreAvvik,
    null,
  );

  // TODO (Andreas): fyll ut navn og dagens dato automatisk, og velg
  // prosjektet brukeren sist brukte. Se instruksen fra Hossam.
  const navn = "";
  const dato = "";

  return (
    <form action={action} className="space-y-4">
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
                <p className="text-xs text-slate-500">
          Avvik = noe som gikk galt. Erfaring = en løsning som funket.
        </p>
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

      <label className="block">
        <span className="text-sm font-medium">Hva skjedde?</span>
        <textarea
          name="beskrivelse"
          rows={4} 
          placeholder="Hva gikk galt, og hvorfor? F.eks. vindu satt inn feil vei fordi tegningen var gammel"
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Hvor skjedde det?</span>
        <input name="sted" placeholder="F.eks. 2. etasje, bad i leilighet 204"
          className="mt-1 w-full rounded border px-3 py-2"/>
      </label>

      {state?.feil && (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.feil}
        </p>
      )}

      {/* TODO (Sejad): i stedet for å sende inn med en gang, vis en
          forhåndsvisning med knappene «Endre» og «Send inn».
          Se instruksen fra Hossam. */}
      <button
        disabled={venter}
        className="w-full rounded bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {venter ? "Sender …" : "Send inn"}
      </button>
    </form>
  );
}
