# ORDER 350L — Kunskapsstegen spelbar från start till slut

**Status:** Byggt och mergat till `order-350l` (commit `0aaa7d89`).

**Beslutslogg:** se `ORDER_350_BESLUTSLOGG.md`, rad 2026-12-04 · 350L.

## Vad som gjordes

Kunskapsstegen är spelbar hela vägen från start till belöning. Nio steg (brons × 3 → silver × 3 → guld × 3), förlopp (`OrdningQuestion`) inkluderas på brons-stegen när Metodköket/Stensöta har sådana i poolen.

- `drawKunskapsstegenQuestions(state)` plockar nio frågor från en nivåvis pool; fallback till lägre nivå om silver/guld saknas. Deterministiskt per `rngState`.
- Reducer-actions `KUNSKAPSSTEGEN_START/ANSWER/CONTINUE/STAY/CLOSE`:
  - **START** — villkor via `canStartKunskapsstegen` (silver i ≥ 2 paviljonger + en körning per vecka).
  - **ANSWER** — accepterar `chosenIndex` eller `ordering`; sätter `lastCorrect: true | false`.
  - **CONTINUE** — efter rätt flyttar `step += 1`; efter fel går tillbaka till `safeStep`. Vid steg 9: belöning.
  - **STAY** — avslutar vid aktuellt steg; belöningen räknas via `nextSafeStep(step+1)`, så bara säkrade steg räknas.
- `rewardKunskapsstegen` höjer `reputation` (clamp 1,0, `STEG_REWARD.reputationPerStep × safe`) och lägger en `guestBuzz`-rad med `nameIndex: -1` över de närmaste `STEG_REWARD.guestBuzzDays` servicedagarna.
- `KunskapsstegenScreen`: startskärm, frågekort (`OrdningCard` eller flerval), förklaring + Stanna/Gå vidare, Tillbaka-knapp vid fel, slutskärm med `lastRun`-rad.
- Portfolio-evidensrad på phronesis: `Nådde steg N i Kunskapsstegen och valde att stanna.`
- Alla texter i `strings.kunskapsstegen` (sv/en).

## Filer

| Fil | Ändring |
|---|---|
| `frontend/src/strategic/stensota/kunskapsstegen.ts` | `drawKunskapsstegenQuestions`, `STEP_LEVELS`; befintliga helpers oförändrade |
| `frontend/src/strategic/simulation/reducer.ts` | Fem nya reducer-grenar; `rewardKunskapsstegen` + `nextServiceDays`-helpers |
| `frontend/src/strategic/types.ts` | `kunskapsstegen.questionIds/lastCorrect/stepReached`; fem nya action-typer |
| `frontend/src/strategic/ui/stensota/KunskapsstegenScreen.tsx` | Hela flödet |
| `frontend/src/strategic/ui/TopRightMenu.tsx` | Menyrad `menu-kunskapsstegen` |
| `frontend/src/strategic/StrategicApp.tsx` | `kunskapsstegenOpen`-state |
| `frontend/src/strategic/portfolio/portfolio.ts` | Evidensrad |
| `frontend/src/content/nexusStrings.ts` | `kunskapsstegen.*` med 20 nycklar på sv/en |
| `frontend/src/strategic/__tests__/order350lKunskapsstegen.test.ts` | **Ny**: 5 tester (start, villkor, gå vidare, fel-till-säkra, stanna-belöning) |

## Verifiering

- `npm run typecheck` grön.
- `src/strategic/__tests__/order350lKunskapsstegen.test.ts` — 5/5 pass.

Testerna verifierar:
- Utan silver i två paviljonger: start blockeras.
- Med silver × 2: nio frågor dras.
- Rätt + CONTINUE: step +1, `lastCorrect` nollas.
- Fel + CONTINUE: step → safeStep.
- Stay vid säkert steg (3): körningen avslutas, rykte stiger, buzz-rad med `nameIndex = -1` läggs till.

## Bild

![Kunskapsstegen — start](img/order350l-kunskapsstegen.png)

Startskärmen med medaljkraven uppfyllda (silver i Stensöta och Metodköket): rubriken, ledartexten, "Starta körningen"-knappen och "Stäng". Efter klick på Starta drar reducern nio frågor och visar steg 1.

## Återstår

- Kunskapsstegen-tillgänglig från Teaterns rad i Måltidens hus (inte bara menyn).
- Bild / sound för belöningen (fler gäster "efter din kväll på Teatern"); läses redan ur `guestBuzz` i dailyGuestCap.
- Kvällens resultat-rad: "N gäster kom efter din kväll på Teatern." — behöver läggas till i evening-report.
- Innehållsorder: engelska översättningar av menytexter och av stegen (strings redan tvåspråkiga).
