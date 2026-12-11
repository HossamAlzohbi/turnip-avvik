# turnip-avvik

Rask registrering av avvik og erfaringer for Turnip (PRO203 Smidig prosjekt, Team Terbium).

Appen ligger på https://turnip-avvik.vercel.app

## Hva appen gjør

- En ingeniør logger inn og registrerer et avvik eller en erfaring med tekst, sted, alvorlighetsgrad og valgfritt bilde.
- «Del uten navn» skjuler navnet i forhåndsvisningen og lista.
- Lista viser avvikene i eget firma, med søk og filter på type, alvorlighetsgrad og status. Trykk på et avvik for å se alle detaljene og bildet.
- En leder kan endre status (mottatt, under behandling, lukket) på /leder, bare i sitt eget firma.
- Et firma ser aldri data eller bilder fra et annet firma. Det styres av reglene i databasen (RLS).

## Teknologi

- Next.js (App Router) med TypeScript og Tailwind
- Supabase: database, innlogging og lagring av bilder
- Vercel: hosting. Alt som slås sammen med main, kommer ut automatisk.

## Kjøre appen lokalt

1. Installer Node.js 20 eller nyere.
2. Hent koden og installer pakkene:
   ```
   git clone https://github.com/HossamAlzohbi/turnip-avvik.git
   cd turnip-avvik
   npm install
   ```
3. Kopier `.env.example` til `.env.local` og fyll inn Project URL og anon key fra Supabase (Project Settings → API). `.env.local` skal aldri lastes opp til GitHub.
4. Start appen:
   ```
   npm run dev
   ```
   Åpne http://localhost:3000

Før en pull request: kjør `npm run lint` og `npm run build` og sjekk at det ikke er feil.

## Databasen

SQL-filene ligger i mappa `supabase/` og kjøres i SQL Editor i Supabase i denne rekkefølgen:

| Fil | Hva den gjør |
|---|---|
| `01_tabeller.sql` | Tabellene organisasjoner, profiler, prosjekter og registreringer |
| `02_sikkerhetsregler.sql` | Regler (RLS) så hver bruker bare ser og registrerer i sitt eget firma |
| `03_testdata.sql` | Testfirma, prosjekter og kobling til testbrukerne |
| `04_alvorlighetsgrad.sql` | Alvorlighetsgrad på avvik |
| `05_status_og_leder.sql` | Statusverdier, rollen «leder» og regelen om at bare ledere endrer status i eget firma |
| `06_bildelagring.sql` | Privat bøtte for bilder, med regler per firma |
| `07_uten_navn.sql` | Feltet for «Del uten navn» |

Ny SQL må kjøres i Supabase før koden som bruker den slås sammen med main. Skriv i pull requesten hvilken fil som må kjøres.

## Testbrukere

Testbrukerne lages i Supabase under Authentication (huk av «Auto Confirm User»). Passordene deles i gruppa, ikke her.

| Bruker | Firma | Rolle | Brukes til |
|---|---|---|---|
| Testbruker A | Testfirma A (Prosjekt Alfa og Gamma) | ingeniør | Vanlig bruk, valg av prosjekt |
| Leder A | Testfirma A | leder | Endre status |
| Testbruker B | Testfirma B (Prosjekt Beta) | ingeniør | Sjekke at firma B ikke ser firma A |
| Leder B | Testfirma B | leder | Sjekke at en leder ikke kan endre i et annet firma |
| Testbruker C | Testfirma C (Prosjekt Delta) | ingeniør | Tom liste |

## Slik jobber vi

- Main er beskyttet. Lag en egen grein for hver oppgave og åpne en pull request.
- En annen i gruppa går gjennom og godkjenner før den slås sammen.
- Flytt kortet i ScrumWise og før timene samme dag.
