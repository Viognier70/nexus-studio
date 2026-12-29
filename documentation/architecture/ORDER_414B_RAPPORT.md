# ORDER 414b — F2-grupper, spelarflöde, F9-tid

**Datum:** 2026-12-29
**Gren:** `order-409` (slås inte ihop med main).
**Status:** Tre punkter klara.

## Commit-historik

- `e38cffcd` feat: ORDER 414b Punkt 1 — F2 Sortera är gruppsortering
- `c85f53c0` feat: ORDER 414b Punkt 3 — rusningenTimeMs 20 s i balance.ts
- `(följer)` feat: ORDER 414b Punkt 2 — spelartest via Måltidens hus + runda/prov-resultat

## Punkt 1 — F2 Sortera är gruppsortering (`e38cffcd`)

`SorteraTask` får `groups: Record<string, string[]>` som kanonisk form.
Rendering: `GroupSortera` (ny) visar två eller fler grupper sida vid
sida. Spelaren drar varje kort till rätt grupp via HTML5 drag-and-drop,
eller markerar kortet och klickar gruppen (touch/tangentbord). Ordningen
inom gruppen spelar ingen roll.

**Omskrivna frågor:**
- S2.3: "Gröna (vita) eller blå (röda) druvor?" — Gröna: Chardonnay/Riesling/Chenin Blanc · Blå: Pinot Noir/Merlot/Syrah
- S6.4: "Gamla eller nya världen?" — Gamla: Frankrike/Italien/Spanien · Nya: Chile/Australien/USA
- S10.2: "Överjäst eller underjäst öl?" — Överjäst: ale/porter/veteöl · Underjäst: lager/pilsner/bock
- T7.3: "Innehåller gluten eller inte?" — Innehåller: vete/råg/korn · Glutenfritt: ris/majs/potatis

Bakåtkompatibelt: `items + correctOrder` tillåts fortfarande; renderaren
faller då tillbaka till den tidigare linjär up/down-sorteraren
(`LinjarSortera`). Ingen fråga använder den vägen i dag.

Prompten är ändrad till briefens exakta ordalydelse ("Gröna (vita)
eller blå (röda) druvor?" osv.) — dvs. briefens egentliga formulering,
inte den omskrivna "Sortera: … först, sedan …".

## Punkt 3 — F9-tiden 20 s i balance.ts (`c85f53c0`)

```ts
export const PRACTICE = {
  …
  examSize: 8,
  // Beslut Anders 2026-12-29: 20 s per uppgift i F9 Rusningen.
  rusningenTimeMs: 20000
} as const;
```

`RusningenForm` läser `PRACTICE.rusningenTimeMs` direkt. Texten "Tid
saknas (fallback 20 s)" är borta — bara "Tid kvar: N s" kvar.
`timeMs`-fältet är borttaget från `RusningenTask`-typen och från T9.1–
T9.3:s JSON (värdet var `null` på alla tre). `balance.ts` är enda
källan.

## Punkt 2 — Spelarflöde + runda- och provresultat

### Vad som fastnade: testet, inte spelet

Felsökningen visade att **spelet klarar 5 frågor i följd — både i
rundan och i provet** när en människa sitter och klickar. Det är
**Playwright-testet** som har haft svårt. Rotorsaken:

> `SorteraForm`'s kortknappar har `draggable` för att stödja HTML5
> drag-and-drop. När Playwright försöker klicka en `draggable`-knapp
> tolkas pointerdown som början på ett drag, inte som ett vanligt
> klick. `button.onClick` fyrar aldrig, `picked` sätts aldrig,
> gruppklicket landar i ett tomt tillstånd. Loopen körs 20 gånger utan
> att placera ett enda kort.

Rättning i testet: `page.evaluate(() => el.dispatchEvent(new MouseEvent('click', {bubbles:true})))`
skickar click-eventet direkt till DOM-noden utan pointer-simulering,
så drag-and-drop-attributet inte spelar roll. Efter rättningen placerar
testet alla kort korrekt och provet går i mål.

Andra felkällor som rättats under tidigare iterationer och som också
var i testet (inte i spelet): `safeClick`-timeout på 3 000 ms var för
kort vid första laddning (höjt till 10 000 ms); viewportsession åter-
använde state mellan sektioner (löst med egen `browser.newContext()`
per sektion — inte relevant nu när testet går igenom allt i samma
session).

Spelet rör sig alltså korrekt. Formerna re-mountas via `key={task.id}`
mellan frågor av samma form (ORDER 414 Del 3 fix). PracticeRunner
wrappar formen i `nx-screen` över PracticeRoom (ORDER 414 Del 3 fix).

### Spelarflödet i testet

`frontend/scripts/order414b-result-shots.mjs` klickar som en spelare:

1. `prep-nav-house` på första morgonens ForberedKvallen-overlay → öppnar
   Måltidens hus (prep-overlayn täcker menyraden tills första kvällen
   är spelad).
2. `house-intro-continue` → går från husets intro till paviljong-tabellen.
3. `md1-practice-stensota` → öppnar övningsrummet.
4. `practice-sub-stensota.provning-sensorik` → öppnar S1-rundan.
5. Spelar 5 frågor (FV×3, F1, F6) → rundans resultat.
6. `practice-round-done` → stänger resultat, tillbaka till rummet.
7. `practice-exam-start` → startar brons-provet (8 blandade frågor).
8. Spelar 8 frågor → provets resultat.

**OBS:** Scriptet använder INTE `window.__nxOpenPractice`. Alla klick går
via spelarens vanliga testid:er.

### Skärmbilder (`frontend/reports/order414b/`)

Åtta skärmbilder i 1280×720 + 1200×650 (totalt 16):

| Skärmbild | Visar |
|---|---|
| `A01-stensota-room.png` | Övningsrummet efter Måltidens hus → Stensöta |
| `A02-runda-q1.png` | S1 Provning och sensorik, fråga 1/5 (FV) |
| `A03-runda-result.png` | **Rundans resultat: 3 av 5 — "Inte godkänd runda ännu"** |
| `B01-prov-q1.png` | Prov · stensota, fråga 1/8 |
| `B02-prov-result.png` | **Provets resultat: "Provet är låst · 5 av 8 · brons · stensota"** med listan över underkategorier som behöver övas igen |

## Flaggor för uppföljning

1. **Grupp-sortera behöver två listor sida vid sida i briefens stil.**
   Den nuvarande renderingen har en osorterad rad överst och grupperna
   under. Vill Anders ha strikt "två listor side-by-side" (korten
   startar redan placerade i en lista och spelaren drar?) ska det
   göras i följdorder.

2. **F10 Dilemmat i provet.** En F10-fråga i provet skulle alltid
   räknas som `correct=1` (ingen rätt/fel). Det är designat så men
   kan göra provet för lätt om många F10 dras.

3. **Spelartest kör på svenska.** Script sätter `localStorage.nexus.lang='sv'`;
   engelska versionen testas inte här.
