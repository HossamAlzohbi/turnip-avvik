// Kort forklaring av statusene, så ingeniøren skjønner hva som skjer
// med avviket. Brukes i lista og på detaljsiden.
export const STATUS_FORKLARING: Record<string, string> = {
  mottatt: "Avviket er registrert, men lederen har ikke begynt på det ennå.",
  "under behandling": "Lederen har sett avviket og jobber med det.",
  lukket: "Avviket er ferdig behandlet.",
};
