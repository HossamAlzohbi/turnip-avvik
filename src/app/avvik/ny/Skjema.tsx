"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { lagreAvvik, type SkjemaState } from "../actions";
import BildeVelger from "./BildeVelger";
import Forhandsvisning, { type AvvikUtkast } from "./Forhandsvisning";

type Prosjekt = { id: string; navn: string };

export default function Skjema({ prosjekter, navn }: { prosjekter: Prosjekt[]; navn: string }) {
  const [state, action, venter] = useActionState<SkjemaState, FormData>(
    lagreAvvik,
    null,
  );
  // Forhåndsvisning: «Neste» viser det brukeren skrev, «Endre» går
  // tilbake til skjemaet (feltene beholder teksten), «Send inn» lagrer.
  const skjemaRef = useRef<HTMLFormElement>(null);
  const [utkast, setUtkast] = useState<AvvikUtkast | null>(null);
  const [lokalFeil, setLokalFeil] = useState<string | null>(null);
  const [skjulServerFeil, setSkjulServerFeil] = useState(false);
  const [utenNavn, setUtenNavn] = useState(false);
  // Avvik og erfaring deler skjema, men får egne tekster (fra leveransetesten).
  const [type, setType] = useState<"avvik" | "erfaring">("avvik");
  const erfaring = type === "erfaring";

  // Hvis lagringen feiler, vis skjemaet igjen med feilmeldingen.
  useEffect(() => {
    if (state?.feil) setUtkast(null);
  }, [state]);

  useEffect(() => {
    setSkjulServerFeil(false);
  }, [state]);

  // Lenken til bildet i forhåndsvisningen ryddes når den ikke trengs lenger.
  useEffect(() => {
    return () => {
      if (utkast?.bildeUrl) URL.revokeObjectURL(utkast.bildeUrl);
    };
  }, [utkast]);

  function visForhandsvisning() {
    const skjema = skjemaRef.current;
    if (!skjema) return;
    const data = new FormData(skjema);
    const prosjektId = String(data.get("prosjekt_id") ?? "");
    const beskrivelse = String(data.get("beskrivelse") ?? "").trim();

    if (!prosjektId) return setLokalFeil("Velg et prosjekt.");
    if (beskrivelse.length < 3)
      return setLokalFeil(erfaring ? "Skriv kort hva som fungerte." : "Skriv kort hva som skjedde.");

    setLokalFeil(null);
    const bilde = data.get("bilde");
    setUtkast({
      navn: data.get("uten_navn") === "on" ? "Anonym" : navn,
      dato,
      prosjekt: prosjekter.find((p) => p.id === prosjektId)?.navn ?? "",
      type: String(data.get("type") ?? "avvik"),
      beskrivelse,
      sted: String(data.get("sted") ?? "").trim(),
      alvorlighetsgrad: String(data.get("alvorlighetsgrad") ?? ""),
      bildeUrl:
        bilde instanceof File && bilde.size > 0 ? URL.createObjectURL(bilde) : null,
    });
  }

  const dato = new Date().toLocaleDateString("nb-NO");

  return (
    <>
    <h1 className="text-2xl font-semibold">{erfaring ? "Ny erfaring" : "Nytt avvik"}</h1>
    <form
      ref={skjemaRef}
      action={action}
      hidden={utkast !== null}
      className="space-y-4"
      onChange={() => {
        setSkjulServerFeil(true);
        setLokalFeil(null);
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-3">
        <label className="block">
          <span className="text-sm font-medium">Registrert av</span>
          {/* Når «Del uten navn» er valgt, vises ikke navnet i feltet heller. */}
          <input
            value={utenNavn ? "Anonym" : navn}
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

      <div className="rounded border bg-white px-3 py-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="uten_navn"
            checked={utenNavn}
            onChange={(e) => setUtenNavn(e.target.checked)}
            className="h-5 w-5"
          />
          Del uten navn
        </label>
        <p className="mt-1 text-xs text-slate-500">
          {utenNavn
            ? "Navnet ditt vises ikke i appen. I lista står det «Anonym», og lederen ser ikke hvem som registrerte avviket."
            : "Huk av hvis du ikke vil at navnet ditt skal vises i lista."}
        </p>
      </div>
      
      <label className="block">
        <span className="text-sm font-medium">Prosjekt</span>
        <select
          name="prosjekt_id"
          defaultValue={prosjekter.length === 1 ? prosjekter[0].id : ""}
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
        <div className="mt-1 flex gap-3">
          <label className="flex flex-1 items-center gap-2 rounded border bg-white px-3 py-3">
            <input
              type="radio"
              name="type"
              value="avvik"
              checked={!erfaring}
              onChange={() => setType("avvik")}
              className="h-5 w-5"
            />
            Avvik
          </label>
          <label className="flex flex-1 items-center gap-2 rounded border bg-white px-3 py-3">
            <input
              type="radio"
              name="type"
              value="erfaring"
              checked={erfaring}
              onChange={() => setType("erfaring")}
              className="h-5 w-5"
            />
            Erfaring
          </label>
        </div>
      </fieldset>

      {/* Alvorlighetsgrad gjelder bare avvik, ikke erfaringer. */}
      {!erfaring && (
      <label className="block">
        <span className="text-sm font-medium">Alvorlighetsgrad</span>
        <select
          name="alvorlighetsgrad"
          defaultValue=""
          className="mt-1 w-full rounded border bg-white px-3 py-2"
        >
          <option value="">Velg alvorlighetsgrad</option>
          <option value="lite">Lite</option>
          <option value="middels">Middels</option>
          <option value="alvorlig">Alvorlig</option>
        </select>
      </label>
      )}

      <label className="block">
        <span className="text-sm font-medium">{erfaring ? "Hva fungerte?" : "Hva skjedde?"}</span>
        <textarea
          name="beskrivelse"
          rows={4} 
          placeholder={
            erfaring
              ? "Hva fungerte, og hvorfor? F.eks. sjekkliste ved overlevering gjorde at vi fant alle mangler"
              : "Hva er feil, eller hva kan gå galt? F.eks. vindu satt inn feil vei fordi tegningen var gammel"
          }
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Hvor skjedde det?</span>
        {/* autoComplete av: Safari foreslo hjemmeadressen til brukeren her. */}
        <input
          name="sted"
          placeholder="F.eks. 2. etasje, bad i leilighet 204"
          autoComplete="off"
          autoCorrect="off"
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>

      <BildeVelger />

      {state?.feil && !skjulServerFeil && (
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
        className="w-full rounded bg-slate-900 px-4 py-3 font-medium text-white"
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
