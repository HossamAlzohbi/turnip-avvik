"use client";

// Forhåndsvisning av avviket før det sendes inn.
// Viser det brukeren skrev i skjemaet, med to knapper:
// «Endre» (tilbake til skjemaet) og «Send inn» (lagrer avviket).

export type AvvikUtkast = {
  navn: string;
  dato: string;
  prosjekt: string;
  type: string;
  beskrivelse: string;
  sted: string;
  alvorlighetsgrad: string;
  bildeUrl: string | null;
};

export default function Forhandsvisning({
  utkast,
  venter,
  onEndre,
  onSendInn,
}: {
  utkast: AvvikUtkast;
  venter: boolean;
  onEndre: () => void;
  onSendInn: () => void;
}) {
  const erfaring = utkast.type === "erfaring";
  const rader: [string, string][] = [
    ["Registrert av", utkast.navn || "–"],
    ["Dato", utkast.dato || "–"],
    ["Prosjekt", utkast.prosjekt || "–"],
    ["Type", erfaring ? "Erfaring" : "Avvik"],
  ];
  // Erfaringer har ikke alvorlighetsgrad.
  if (!erfaring)
    rader.push([
      "Alvorlighetsgrad",
      utkast.alvorlighetsgrad
        ? utkast.alvorlighetsgrad.charAt(0).toUpperCase() +
          utkast.alvorlighetsgrad.slice(1)
        : "–",
    ]);
  rader.push(
    [erfaring ? "Hva fungerte?" : "Hva skjedde?", utkast.beskrivelse],
    ["Hvor skjedde det?", utkast.sted || "–"],
  );

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Sjekk før du sender inn</h2>

      <dl className="space-y-3 rounded border bg-white p-4">
        {rader.map(([etikett, verdi]) => (
          <div key={etikett}>
            <dt className="text-sm font-medium text-slate-500">{etikett}</dt>
            <dd className="whitespace-pre-wrap break-words">{verdi}</dd>
          </div>
        ))}
        <div>
          <dt className="text-sm font-medium text-slate-500">Bilde</dt>
          <dd>
            {utkast.bildeUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={utkast.bildeUrl}
                alt="Bildet som sendes med"
                className="mt-1 max-h-60 w-full rounded object-contain"
              />
            ) : (
              "Ingen bilde"
            )}
          </dd>
        </div>
      </dl>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onEndre}
          disabled={venter}
          className="w-full rounded border border-slate-900 px-4 py-3 font-medium disabled:opacity-50"
        >
          Endre
        </button>
        <button
          type="button"
          onClick={onSendInn}
          disabled={venter}
          className="w-full rounded bg-slate-900 px-4 py-3 font-medium text-white disabled:opacity-50"
        >
          {venter ? (utkast.bildeUrl ? "Laster opp bilde …" : "Sender …") : "Send inn"}
        </button>
      </div>

      {venter && utkast.bildeUrl && (
        <p className="text-center text-sm text-slate-600">
          Bildet lastes opp. Det kan ta noen sekunder, ikke lukk siden.
        </p>
      )}
    </div>
  );
}
