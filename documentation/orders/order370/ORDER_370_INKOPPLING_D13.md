# ORDER 370 – Koppla in D13a och D13b

Från Anders, 2026-12-09. Görs **efter ORDER 360** (när de fyra sista punkterna är klara), på en gren från den sista 360-grenen.

**Arbetssätt, stoppunkter och beslutsregler som i ORDER 350 och 360:** en gren per delorder i en kedja, push efter varje, beslutsloggen `ORDER_370_BESLUTSLOGG.md` med raden *Läge*, ingen sammanslagning med `main`, inga frågor mellan delordrarna. Något som är byggt men inte går att använda i spelarens flöde räknas inte som klart. Varje delorder har en rapport med bilder från `#playtest=1`, jämförda med Designs kontrollbilder.

**Underlag:**
- D13a: `D13a - Rummen i Maltidens hus (fristaende) (1).html` (Anders lägger den i `documentation/leveranser/`).
- D13b: `documentation/leveranser/nexus-leverans-2026-12-08-d13b-spelen/`, med LEVERANSNOT och kontrollbilder.

Läs LEVERANSNOT för båda först. Där Designs leverans och koden skiljer sig följer du leveransen för utseendet och koden för reglerna, utom där besluten nedan säger annat.

---

## Beslut (Anders, 2026-12-09)

1. **Kunskapsstegen – att stanna:** den som stannar behåller belöningen för det högsta steg hon har nått. Ett fel svar faller tillbaka till senaste säkra steg (3 eller 6). Valet Stanna eller Gå vidare erbjuds efter varje rätt svar.
2. **Kunskapsstegens topp:** stegen slutar på guld i version 1 (3 brons, 3 silver, 3 guld). Platina läggs till när det finns platinafrågor.
3. **Dagens vin:** när två länder ligger lika långt bort står det "lika långt", inte "samma".

---

## 370A – Rummen i Måltidens hus (D13a)

1. De fem rummen som scener bakom dialogen: Måltidsbiblioteket, Metodköket, Stensöta, Kalastorget och Gastronomiska teatern.
2. Lägena Öva och Prov med sitt ljus.
3. De fem talarna med porträtt och repliker.
4. Frågan i rutan längst ned, så att rummet syns.

## 370B – Spelen (D13b)

1. **Ordna förloppet** med Designs kort och dra och släpp. Det kritiska steget får sitt eget utseende först när svaret visas.
2. **Dagens vin** med Designs rad för en gissning, tecknen (grönt, rött kryss, mässing för närmare) och resultatet som går att dela utan att vinet syns.
3. **Kunskapsstegen** på Teaterns scen enligt beslut 1 och 2. Stegen blir aldrig röd; ett fel markeras bara på kortet.
4. **Menyvalet:** griffeltavlan vid vagnen, menykortet i vinbaren och en rad per menyrad i kvällens resultat ("Surdeg: 34 sålda, +340 kr").
5. **Portföljen** som ett personligt dokument, med mognadsnivån överst och en ny evidensrad som glider in med "Ny".

## 370C – Det som saknas i koden

1. **Bildval som frågeformat:** en eller flera bilder i ett rutnät, namnen visas först efter svaret, delpoäng och avdrag för fel markering när flera är rätt. Använd Designs bilder och frågeexemplen, märkta utkast.
2. **Inspektionen som frågeformat** i Metodköket: köksbilden, spelaren klickar på felen, tid och facit. När den klaras minskar risken för inspektören i 360 (Byn som minns), och utfallet syns i portföljen.
3. **Evidensrad för förloppen** i portföljen ("Klarade 3 av 4 förlopp i Metodköket vid första försöket").
4. **Raden per menyrad** i kvällens resultat (370B punkt 4).

## Leverans

Kedjan pushad, rapporter med bilder bredvid Designs kontrollbilder, och en lista över det som avviker från leveransen och varför. Testsviten och typecheck gröna.
