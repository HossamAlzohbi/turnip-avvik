# turnip-avvik

Rask registrering av avvik og erfaringer for Turnip (PRO203 Smidig prosjekt, Team Terbium).

Appen ligger på https://turnip-avvik.vercel.app

## Hva appen gjør

- En ingeniør logger inn og registrerer et avvik eller en erfaring med tekst, sted, alvorlighetsgrad og valgfritt bilde.
- «Del uten navn» skjuler navnet i forhåndsvisningen og lista.
- Lista viser avvikene i eget firma, med søk og filter på type, alvorlighetsgrad og status. Trykk på et avvik for å se alle detaljene og bildet.
- En leder kommer til ledersiden fra lenken i lista, og kan endre status (mottatt, under behandling, lukket) bare i sitt eget firma.
- Et firma ser aldri data eller bilder fra et annet firma. Det styres av reglene i databasen (RLS).

## Prøve appen uten å sette den opp

Appen ligger på https://turnip-avvik.vercel.app. Innloggingen til testbrukerne står i prosjektresultatet (kapittel 2.4).

## Teknologi

- Next.js (App Router) med TypeScript og Tailwind
- Supabase: database, innlogging og lagring av bilder
- Vercel: hosting. Alt som slås sammen med main, kommer ut automatisk.

## Sette opp appen fra kildekoden

Du trenger Node.js 20 eller nyere (med npm), Git og en gratis konto i Supabase.

1. Hent koden og installer pakkene (eller pakk ut zip-filen og gå inn i mappa):
   ```
   git clone https://github.com/HossamAlzohbi/turnip-avvik.git
   cd turnip-avvik
   npm install
   ```
2. Lag et nytt prosjekt i Supabase.
3. Lag testbrukerne under Authentication → Users → Add user, med «Auto Confirm User» huket av. Velg passord selv:
   `testbruker.a@example.com`, `testbruker.b@example.com`, `testbruker.c@example.com`, `leder.a@example.com` og `leder.b@example.com`.
   Brukerne må finnes før SQL-filene kjøres, fordi testdataene kobler seg til dem.
4. Kjør SQL-filene i mappa `supabase/` i SQL Editor i Supabase, en og en i rekkefølge fra 01 til 08 (se tabellen under).
5. Kopier `.env.example` til `.env.local` og fyll inn Project URL og anon key fra Supabase (Project Settings → API). `.env.local` skal aldri lastes opp til GitHub.
6. Start appen og logg inn med en av testbrukerne:
   ```
   npm run dev
   ```
   Åpne http://localhost:3000

Før en pull request: kjør `npm run lint` og `npm run build` og sjekk at det ikke er feil.

For å publisere: koble repoet til et prosjekt i Vercel og legg inn de samme to miljøvariablene der.

## Databasen

SQL-filene ligger i mappa `supabase/` og kjøres i SQL Editor i Supabase i denne rekkefølgen:

| Fil | Hva den gjør |
|---|---|
| `01_tabeller.sql` | Tabellene organisasjoner, profiler, prosjekter og registreringer |
| `02_sikkerhetsregler.sql` | Regler (RLS) så hver bruker bare ser og registrerer i sitt eget firma |
| `03_testdata.sql` | Testfirma A og B, Prosjekt Alfa og Beta, og Testbruker A og B |
| `04_alvorlighetsgrad.sql` | Alvorlighetsgrad på avvik |
| `05_status_og_leder.sql` | Statusverdier, rollen «leder» og regelen om at bare ledere endrer status i eget firma |
| `06_bildelagring.sql` | Privat bøtte for bilder, med regler per firma |
| `07_uten_navn.sql` | Feltet for «Del uten navn» |
| `08_flere_testbrukere.sql` | Prosjekt Gamma, Testfirma C med Prosjekt Delta, Testbruker C og lederne for firma A og B |

Ny SQL må kjøres i Supabase før koden som bruker den slås sammen med main. Skriv i pull requesten hvilken fil som må kjøres.

## Testbrukere

Testbrukerne lages i Supabase under Authentication, som beskrevet over. Passordene står ikke her, fordi repoet er offentlig.

| Bruker | E-post | Firma | Rolle | Brukes til |
|---|---|---|---|---|
| Testbruker A | testbruker.a@example.com | Testfirma A (Prosjekt Alfa og Gamma) | ingeniør | Vanlig bruk, valg av prosjekt |
| Leder A | leder.a@example.com | Testfirma A | leder | Endre status |
| Testbruker B | testbruker.b@example.com | Testfirma B (Prosjekt Beta) | ingeniør | Sjekke at firma B ikke ser firma A |
| Leder B | leder.b@example.com | Testfirma B | leder | Sjekke at en leder ikke kan endre i et annet firma |
| Testbruker C | testbruker.c@example.com | Testfirma C (Prosjekt Delta) | ingeniør | Tom liste |

## Slik jobber vi

- Main er beskyttet. Lag en egen grein for hver oppgave og åpne en pull request.
- En annen i gruppa går gjennom og godkjenner før den slås sammen.
- Flytt kortet i ScrumWise og før timene samme dag.
