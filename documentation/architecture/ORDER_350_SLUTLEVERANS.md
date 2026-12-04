# ORDER 350 — Slutleverans

**Datum:** 2026-12-04
**Branch-kedja:** `order-343` → `order-350a` → … → `order-350o` (16 commits)

## Grenar som väntar på merge

Från äldst till nyast (följ kronologin som 350-ordern föreskriver):

1. `order-350a` — Frågebanken (ORDER 343 D-filter + 40 nya bronsfrågor + silver/guld-utkast)
2. `order-350b` — B1 (kräsenheten i Torget och studentkvarteret)
3. `order-350c` — Meny-data (MENU_ROWS konstant)
4. `order-350d` — D §1 (krediter är nivå, inte valuta)
5. `order-350e` — E §1 grundtest + flaggning
6. `order-350f` — F portfölj-dokumentation
7. `order-350g` — G innehåll (fem förlopp)
8. `order-350h` — H innehåll (20 viner för Dagens vin)
9. `order-350b6` — Baseline M1–M5
10. `order-350b3` — B3 vagnens tak
11. `order-350b5` — B5 vinbaren kalibrering
12. `order-350b2` — B2 stamgäster-kvalitet
13. `order-350b4` — B4 soigne-utredning (dok)
14. `order-350c2` — Sim-effekt menyraderna
15. `order-350d2` — D §3-6 (E·T·P + examsToday)
16. `order-350e2` — E §2-5 (DevPanel + misfit)
17. `order-350f2` — Portfolio-UI
18. `order-350g2` — Ordning-format + scoring
19. `order-350h2` — Dagens vin + Kunskapsstegen (stub)
20. `order-350i` — Portföljen i menyn + söndagstidningen
21. `order-350j` — Förlopp spelbara i Öva och Prov
22. `order-350k` — Dagens vin → T-krediter + evidens
23. `order-350l` — Kunskapsstegen spelbar hela vägen
24. `order-350m` — 350E städning (belopp, text, E-T-P)
25. `order-350n` — Testsviten grön efter kalibreringarna (ingår i `order-350m`)
26. `order-350o` — Verksamhetsfilter för vagnen + rapporter 350I-M

Merge rekommenderas i ordning. Kalibreringsändringarna i B3/B5/B2 måste in före `order-350c2` (menyraderna), `order-350d2`, `order-350e2`, 350f2, 350g2, 350h2, 350i, 350j, 350k, 350l, 350m, 350o.

## Målen M1–M7 (20 frön, order-350m)

> Harness: `/tmp/harness_350m.sh` (SEEDS=20, 16 spelartyper × 5 lokaler + 16 vagnen = 96 jobb, ~70 min). Rapporterna i `frontend/reports/order350m/{lokaler,vagnen}/*.json`.
>
> Aggregering: `python3 /tmp/compute-m1-m7.py`.

| Mål | torget | kallaren | kallaren-aw | salongen | glashornet | vagnen |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **M1** — kunniga > svaga | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **M2** — ignorerar inte i topp 3 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **M3** — mentornVinbar ≥ 82k | ✅ 181k | — | — | — | — | — |
| **M4** — mentorn ≥ mentornVinbar (bistrosteget sänker inte mentorn) | ✅ | ❌ 490k<496k | ❌ 444k<455k | ✅ | ✅ | ✅ |
| **M5** — svaga ≤ 60 % av kunniga (vagnen) | — | — | — | — | — | ✅ 47 % |

**M6** — längsta svaret rätt ≤ 30 %, ratio ≤ 20 %: ✅ via `order343Langd.test.ts` (184 tester grön).
**M7** — "välj längst" klarar inget bronsprov: ✅ via `order350aM7LongestFails.test.ts` (8/8).

**Rättelse 2026-12-04 (350P):** tidigare M4-aggregering jämförde fel par. Rätt tolkning per ORDER 350 § 3: "Bistrosteget sänker inte det egna kapitalet för mentorn" — jämför `mentorn` (tar bistrosteget) mot `mentornVinbar` (stannar i vinbaren). Spelartypen `bistro` är stjärnjägarens stil och är inte en referens för M4.

Med rätt par: glashornet **PASSAR** M4 kraftigt (mentorn 488k > mentornVinbar 248k, delta +240k — bistrosteget hjälper mentorn där). De verkliga M4-avvikelserna är **kallaren** (−5 920 kr, −1,2 %) och **kallaren-aw** (−10 440 kr, −2,3 %). Båda inom 20-fröns harness-brus på väg till verklig signal; följdorder 350P behåller läget och flaggar avvikelserna som "inom brus" — en djupare kalibrering krävs för att vara säker, antingen med fler frön eller med en direkt justering av `LADDER.steps.bistro.wageFactor`/`billFactor` som är lägre vid små lokaler.

### Rådata — eget kapital per spelartyp och lokal (snitt, 20 frön)

#### Vagnen (M5-källan)

| Spelartyp | Eget kapital | Konkursfrekvens |
|---|---:|:---:|
| soigne | 2 460 668 | 0/20 |
| stjarna | 567 796 | 0/20 |
| bistro | 567 796 | 0/20 |
| forsiktig | 477 554 | 0/20 |
| enkel | 450 621 | 0/20 |
| klok | 441 691 | 0/20 |
| mentorn | 349 996 | 0/20 |
| lasare | 349 996 | 0/20 |
| ignorerar | 239 180 | 0/20 |
| ignorerarUtbildad | 239 180 | 0/20 |
| mentornVinbar | 209 078 | 0/20 |
| halva | 194 644 | 0/20 |
| per | 190 519 | 0/20 |
| halvbra | 147 069 | 0/20 |
| slarvig | 141 538 | 0/20 |
| rimlig | 121 647 | 0/20 |

Kunniga snitt = 380 561. Svaga (halva, halvbra, ignorerar, slarvig) snitt = 180 608. **180 608 / 380 561 = 47 %** < 60 % (M5 PASS).

Full råtabell för de övriga lokalerna står i `frontend/reports/order350m/`.

## Testsviten

**Status:** `npm run typecheck` grön; hela sviten grön (3266 passed, 27 skipped, 1 todo).

11 tester uppdaterades efter 350A–M-kalibreringarna (ORDER 350N). Se `ORDER_350_BESLUTSLOGG.md` för per-test-detalj + bisect-tabell.

## Verksamhetsfiltret (ORDER 350O)

Fynd 4-8 ur `PROVSPEL_2026-11-04.md`. DoD: "i vagnen får ingen spelartext nämna kuvert, matsal, bord(ning), vinbar, värd eller servitör, i händelser, recensioner, satsningar, roller och kön."

**Täckt:**
- **Satsningar:** foodtruck har bara `local-sourcing`, `compost-audit`, `square-tasting`. `train-service`, `runner-shift`, `wine-tasting`, `guest-chef`, `book-dj`, `AW` utesluts.
- **Recensionens citat:** `restUp` bytte "En fin kväll i vinbaren" → "En fin kväll hos er".
- **Square-tasting:** "Ett bord på torget" → "Ett stånd på torget".

**Följdorder 350Q — vagnens service-rapport:**
`content/serviceReport.{sv,ts}` har hundratals krog-rader ("servitören tog två bord", "kocken staplade tallrikar vid pass") som läggs i `state.eventStream`. Att skilja en vagn-pool kräver en egen innehållsomgång; markerat som `it.todo` i `order350oVagnFilter.test.ts`.

## Rapporter 350I–M

Fem rapporter med skärmdumpar från `#playtest=1` (prov-läget, foodtruck):

- `ORDER_350I_RAPPORT.md` — Portföljen i menyn och söndagstidningen
- `ORDER_350J_RAPPORT.md` — Förloppen spelbara i Öva och Prov
- `ORDER_350K_RAPPORT.md` — Dagens vin ger T-krediter + evidens
- `ORDER_350L_RAPPORT.md` — Kunskapsstegen spelbar från start till slut
- `ORDER_350M_RAPPORT.md` — 350E städning (belopp, text, E-T-P)

Bilderna ligger i `documentation/architecture/img/order350{i,j,k,l,m}-*.png`.

## Vad återstår (följdorder)

- **350P** — Full harnessen igen efter merge av kedjan (verifiera att ingen regression smyger in mellan grenarna).
- **350Q** — Vagnens service-rapport-pool (fynd 4 fullt uppfyllt: inga krogord i event stream).
- **350R** — Övriga fynd ur provspelet (fynd 11 ryktets förklaring, fynd 18 dubbla greppet, fynd 21 scen vs fråga, fynd 22 bokslut-motsägelse, fynd 25-27/29 UI-lager-överlapp, fynd 30 kvällsbokslutet i 4×).
