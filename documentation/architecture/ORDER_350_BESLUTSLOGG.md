# ORDER 350 — beslutslogg

**Läge:** 2026-12-03 · 350A pågår · gren `order-350a` (från `order-343` @ `44f75e87`) · senaste commit `44f75e87` · arbetet börjat på M6 del 2 (ratio ≤ 20 %) och D-filtret

---

## Väntar på Anders

Inga öppna frågor just nu. Lägger upp här om något dyker upp.

---

## Beslut som fattas i ordning

Format per rad: *datum · delorder · beslutet · skäl · källa (regel i avsnitt 1, tidigare order eller dokument) · hur det ändras tillbaka*.

### 2026-12-03 · 350A · Grenkedja börjar i `order-350a` från `order-343`
- **Skäl:** per 350:s avsnitt "Grenar och push" ska 350A ligga på en egen gren som utgår från `order-343`.
- **Källa:** ORDER 350, avsnitt 0 "Grenar och push".
- **Ändras tillbaka:** `git branch -D order-350a` om det skulle behövas.

### 2026-12-03 · 350A · ORDER 343 D bygger på en pool, osedda frågor först
- **Skäl:** Anders beslut 2026-12-03 ("bygg filtret med pavilionPracticeSeenIds som du föreslår. Banken har bara 10 frågor per paviljong, så provet kan inte undvika upprepning ännu. Ta osedda frågor först och fyll på med sedda som reserv.").
- **Källa:** ORDER 350 B6 pekar på ORDER 343 D; direkt bekräftat av Anders för denna order.
- **Ändras tillbaka:** sätt tillbaka `visitPool` + ren shuffle i `pavilionVisit.startVisit`.

(Nya rader läggs underst allt eftersom besluten tas.)

---

## Sammanfattning (fylls i vid slutleveransen)

- Byggt: (ingen slutsumma än)
- M1–M7: (mäts i 350B och 350C)
- Väntar på Anders: (sammanställs sista)
