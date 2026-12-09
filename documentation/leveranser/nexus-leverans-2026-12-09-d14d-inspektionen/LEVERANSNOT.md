# Leverans 2026-12-09 · D14d – Inspektionen i Metodköket

## 0. Godkänd 2026-12-09 (Anders), med beslut
- **Fellistan** godkänd med ändringarna (*tinar* tillagd, *sprucket kakel* i stället för *sprucken skärbräda*).
- **Klarad inspektion:** alla kritiska fel hittade, minst 70 % av poängen och högst ett lockbete klickat. Då sänks inspektörens risk ett steg den veckan.
- **Portfolion (techne):** *Inspektion i Metodköket: hittade {found} av {n} fel, alla kritiska, på {seconds} sekunder.* Om alla lockbeten lämnades tillkommer en rad i **phronesis**.
- **Tid och poäng** (90 s; 3/2/1; −2 per lockbete) godkända som startvärden i `balance.ts`.
- Prototypen visar nu *Klarad* eller *Inte klarad* i facit enligt regeln.


Tillägg till D14 (`uploads/BRIEF_DESIGN_D14_TILLAGG_INSPEKTIONEN.md`). Levererad före D14a–c eftersom den bygger direkt på köket och bildstilen från D13b och D13c. Felen och förklaringarna är **utkast** tills Campus Grythyttan har granskat dem mot Livsmedelsverkets regler för egenkontroll (`"status": "utkast"` på varje post).

## Innehåll
- `svg/metodkoket-inspektion.svg`: hela köket i ett lager per sak, viewBox 1600 × 1000.
- `inspektion.json`: manifestet med 16 fel och 3 lockbeten.
- `png/`: kontrollbilder av varianterna. `00-allt-ratt`, `01-alla-fel`, tre exempelomgångar (`02`–`04`, 8–9 fel var) och `05-klickzoner` med alla zoner och id.
- `prototyp/D14d - Inspektionen.dc.html` med `inspektionData.js` och `inspektionRita.js`: tid, klick, facit med förklaringar, delpoäng och avdrag för lockbeten. Panelen har fem omgångar, vyerna *Allt rätt* och *Alla fel* och visning av klickzonerna.
- `kontrollbilder/1280x720/` och `kontrollbilder/1024x600/`: prototypen när spelaren letar, facit på svenska och facit på engelska.

## Lagren (mönstret går att återanvända för andra kök)
- `grund`: rummet, kylen, bänken, handfatet, spisen, golvet och kocken. Visas alltid.
- `fel-{id}`: felet. Tänds när det är med i omgången.
- `ratt-{id}`: det rätta läget där felet ersätter något, till exempel termometern 3 °C, kockens hårskydd, tvålen vid handfatet och de två brädorna. Släcks när felet tänds. Står som `ratt_lager` i manifestet och är `null` där felet bara läggs till.
- `lock-{id}`: lockbetena. Visas alltid.
- **Datumtexterna** (`datum-mjolk-ratt`, `datum-mjolk-fel` och `datum-tina`) är `<text>` i SVG:n och sätts av spelet utifrån omgångens datum. Exemplen gäller 9 december. Det är den enda text som finns i bilden, förutom termometerns tal.
- Ett nytt kök, till exempel foodtruckens eller vinbarens bakficka, byggs på samma sätt: en grund, par av `ratt`/`fel` och `lock`, och klickzonerna i manifestet.

## Felen (16)
| id | allvar | | id | allvar |
|---|---|---|---|---|
| termometer (10 °C) | kritisk | | ring (ring och armbandsur) | allvarlig |
| kyckling (rå ovanför färdig mat) | kritisk | | mobil (handsken på telefonen) | allvarlig |
| skarbrada (samma bräda) | kritisk | | rengoring (sprej bredvid maten) | allvarlig |
| notter (nötfritt fat oskyddat) | kritisk | | gryta (svalnar på bänken) | allvarlig |
| skadedjur (spillning på golvet) | kritisk | | datum (passerat sista förbrukningsdag) | allvarlig |
| handfat (utan tvål, fullt med disk) | allvarlig | | tinar (fryst kött i rumstemperatur) | allvarlig |
| harskydd | mindre | | lockdatum (utan lock och datum) | mindre |
| soptunna (öppen) | mindre | | kakel (sprucket) | mindre |

**Lockbeten (3):** knivar på en ren magnetlist, en märkt tina med giltigt datum i kylen och en kärntermometer i grytan på spisen.

**Klickzonerna** har en radie på minst 48 (3 % av bredden). Där zonerna överlappar räknas den zon vars mitt ligger närmast i förhållande till radien.

## Prototypen (bara för känslan)
- **Omgången:** 8–10 fel, varav minst två kritiska. Slumpen ger samma omgång för samma frö (`omgang(seed)`), så att Code kan lägga omgången i dagens frö.
- **Ett klick:**
  - på ett fel ger en grön ring med felets nummer;
  - på ett lockbete ger en röd ring med *−*;
  - där inget finns ger en kort ring utan avdrag.
- **Facit:**
  - Missade fel står streckade i mässing.
  - Lockbeten som spelaren lät bli får en prickad ring och en bock.
  - Listan har allvaret som en lapp och förklaringen till varje post.
- **Poängen i exemplet:** kritisk 3, allvarlig 2 och mindre 1 poäng, och −2 för varje lockbete. Tiden är 90 s. Alla tal ska till `balance.ts`.

## Flaggat
- **Utkast:** felen, allvarsgraderna och förklaringarna ska granskas av Campus Grythyttan. Gränserna i texten (+8 °C för kylvaror och nedkylning från +60 °C till +8 °C på högst sex timmar) bör stämmas av mot Livsmedelsverkets aktuella vägledning.
- **Tillagda utöver förslaget:** *Fryst kött tinar i rumstemperatur* är tillagt, så att det blev 16 fel. *Sprucken skärbräda* ritades inte, eftersom den liknar *Samma skärbräda* för mycket. *Sprucket kakel* finns i stället.
- **Allvaret** (kritisk, allvarlig eller mindre) är mitt förslag och styr poängen i prototypen. Hur allvaret ska påverka risken när inspektören kommer i *Byn som minns* finns inte i spelet än.
- **Portfolion:** raden för inspektionen saknas. Förslag: *Inspektion i Metodköket: {found} av {n}, {lures} lockbeten* (techne och phronesis).
