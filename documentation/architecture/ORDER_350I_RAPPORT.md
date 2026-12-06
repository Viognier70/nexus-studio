# ORDER 350I — Portföljen i menyn och söndagstidningen

**Status:** Byggt och mergat till `order-350i` (commit `96a27628`).

**Beslutslogg:** se `ORDER_350_BESLUTSLOGG.md`, rad 2026-12-04 · 350I.

## Vad som gjordes

- `TopRightMenu` fick en rad **Portföljen** som öppnar `PortfolioScreen`.
- `StrategicApp` monterar `PortfolioScreen` bakom en `portfolioOpen`-state.
- Söndagstidningen (`sim/newspaper.ts`) fick en ny sektion `portfolio` som visar: verksamhetens värde, eget kapital och förändring sedan i måndags. Siffror tillåts där — övriga sektioner håller tidigare "i ord"-regel oförändrad.
- `economy.weekStartCashSek` sätts vid veckoavräkningen (`settleWeek` i `sim/economy.ts`); `portfolioValuation.changeSek = cash − weekStart`.
- Portfolio-texter flyttade till strängtabellen (`strings.portfolio.*`); mognadsnamnen (Novis → Expert) och motiveringsraderna står i `strings.portfolio.maturity` / `maturityWhy`.

## Filer

| Fil | Ändring |
|---|---|
| `frontend/src/content/nexusStrings.ts` | `portfolio.*` + `portfolio.paperLine` + `evidence.*` |
| `frontend/src/sim/newspaper.ts` | `portfolioSection()` lagd efter banken; `'portfolio'` tillagd i `NewspaperSection.id`-unionen |
| `frontend/src/sim/economy.ts` | `weekStartCashSek` på `EconomyState`; sätts vid `settleWeek` |
| `frontend/src/strategic/portfolio/portfolio.ts` | `portfolioValuation.changeSek` räknar `cash − weekStart` |
| `frontend/src/strategic/ui/TopRightMenu.tsx` | Menyrad `menu-portfolio`; `onOpenPortfolio`-prop |
| `frontend/src/strategic/ui/portfolio/PortfolioScreen.tsx` | Läser strings; `data-testid="portfolio-maturity"`, `portfolio-value`, `portfolio-col-*` |
| `frontend/src/strategic/StrategicApp.tsx` | `portfolioOpen`-state; monterar `PortfolioScreen` |

## Verifiering

- `npm run typecheck` grön.
- `src/sim/__tests__/newspaper.test.ts` — portföljsektionen "efter banken" verifierad; siffror tillåts i den.
- `src/sim/__tests__/order287aGuestTypes.test.ts` — portföljraden har siffror; andra sektioner håller i-ord-regeln.

## Bild

![Portföljen i menyn](img/order350i-portfolio.png)

Portföljvyn öppnad från menyn (foodtruck-läge, silver i Stensöta och Metodköket, brons i Kalastorget). Tre spalter (Episteme / Techne / Phronesis), mognaden "Reflekterande praktiker" överst, verksamhetens värde och förändring sedan i måndags i raden under rubriken.

## Återstår

- Söndagstidningens portfolio-sektion kan få en egen rubrik i Designs tidningsmall när D5 sidomallen uppdateras.
- `maturityLevel`-gränserna är start­värden; kalibreras när hela harnessen har körts med spelartypernas evidensraknar påslagna.
