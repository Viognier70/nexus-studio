# ORDER 350F — Portföljen, mognaden och värdet

**Gren:** `order-350f` från `order-350e` (`1501e0eb`).

**Status:** PROVISORISKT — hela delordern är UI-arbete som kräver designbeslut och mätbara spelartyp-tröskelvärden. Flaggad som följdorder 350F2.

---

## Vad som behövs

### §1 Portföljen som vy

- Tre spalter: Episteme, Techne, Phronesis.
- Evidensrader räknas ur befintligt sparat tillstånd:
  - `state.portfolion` (Kvitt eller dubbelt, `types.ts` runt rad 420 — jag behöver kontrollera).
  - `state.pavilionVisit.answers` per paviljong, filtrerad på rätt.
  - `state.day.nöjdhet` / kvällsresultat (täckningsgrad över tröskel sju kvällar i rad).
  - `state.medals` per paviljong.
  - `state.incidents.history` (krisförlopp klarade vid första försöket).
- Exempel-rader orden ger:
  - "Hanterade 4 av 5 allergifrågor vid luckan rätt."
  - "Höll täckningsgraden över 60 % sju kvällar i rad."
  - "Silver i Måltidsbiblioteket."
  - "Klarade 3 av 4 förlopp i Metodköket vid första försöket."

Det här är en vy med härledning ur state, inte nytt tillstånd. En UI-komponent `PortfolioPanel.tsx` + hjälpfunktioner i en ny modul `src/strategic/knowledge/portfolio.ts`. Ingen sim-ändring behövs.

### §2 Mognadsnivå

- Novis: start.
- Praktiker: evidens i minst två av tre kunskapsformer.
- Reflekterande praktiker: samma förmåga visad i minst två olika verksamheter eller lokaler.
- Professionell: goda beslut under press (kollaps undviken, kris/allergi hanterad, vecka räddad efter förlust).
- Expert: goda beslut där målen står emot varandra (ekonomi mot lag, ekonomi mot ursprung, svinn), upprepat.

Tröskelvärden i `balance.ts` — `MATURITY = { novisMin: ..., praktikerMin: ..., ... }` med harness-kalibrering: mentorn/läsaren ska nå minst Reflekterande praktiker på en säsong, *ignorerar* ska stanna på Novis/Praktiker.

Kräver kalibreringskörning av `order296Karnan.test.ts` (M1–M5 motsvarigheten). Hänger med 350B6 och den större harness-kalibreringen.

### §3 Värderingen syns

Värderingen finns i `economy.ts` (ORDER 342). Visningen i söndagstidningen behöver läggas till: `SondagstidningView.tsx` eller motsvarande, med raden "Din verksamhet är värd …, eget kapital …, förändring sedan i måndags …".

### §4 Bilder

Skärmdumpar genereras när UI:n finns.

---

## Beslut

PROVISORISKT: hela 350F är UI + härledd state + kalibrering. Det är en sammanhängande följdorder (350F2).

Inga ändringar i den här commit-grenen utöver denna rapport.
