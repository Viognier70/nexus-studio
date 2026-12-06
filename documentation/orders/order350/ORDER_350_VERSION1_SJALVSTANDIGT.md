# ORDER 350 – Version 1, självständigt

Från Anders, 2026-12-03. Skriven av Claude på Anders uppdrag utifrån projektets tidigare beslut. Underlag i `documentation/orders/order350/`: den här ordern, `PROVSPEL_2026-11-04.md` och `nya_fragor.sv.json`. Därtill konstitutionen (ORDER 100) och grundregeln om synliga val.

**Det här är en stor order som Code arbetar igenom självständigt.** Anders är inte alltid närvarande. Fatta besluten själv enligt reglerna nedan, skriv ned dem och arbeta vidare. Stanna bara vid stoppunkterna.

---

## 0. Arbetssätt

### Utan avbrott
- **Avsluta aldrig ett svar med en fråga till Anders** utom vid stoppunkterna. När en delorder är klar: pusha, skriv rapporten och börja nästa delorder i samma svar.
- **Läget överst i beslutsloggen.** Håll en rad *Läge* överst i `ORDER_350_BESLUTSLOGG.md`: senaste klara delorder, gren, commit, vad som pågår och nästa steg. Uppdatera den vid varje commit.
- **Om du har stannat** (efter en komprimering av sammanhanget, ett avbrott, en omstart eller en gräns för användningen): läs den här ordern och raden *Läge*, kontrollera `git status` och `git log --oneline -5` och fortsätt där arbetet var.
- **Långa körningar** (harnessen, hela testsviten): starta dem i bakgrunden och arbeta med annat under tiden, till exempel rapporten eller kartläggningen inför nästa delorder. Vänta inte passivt.
- **Fastnar du** på samma problem: följ stoppunkt 5 och gå vidare.

### Grenar och push
- Delordrarna heter 350A–350H och görs i ordning.
- **Kedja grenarna:** `order-350a` från `order-343` (se 350A), `order-350b` från `order-350a`, och så vidare.
- **Pusha grenen efter varje delorder** (`git push -u origin order-350x`), och innan du startar något som tar mer än en timme.
- **Slå aldrig ihop med `main`.** Det gör Anders.
- `git status --short` före varje commit och `git log --oneline -3` efter, som vanligt.

### Rapporter
- En rapport per delorder: `documentation/architecture/ORDER_350X_RAPPORT.md`, som vanligt med mätningar och bilder.
- **Beslutsloggen:** `documentation/architecture/ORDER_350_BESLUTSLOGG.md`. Varje beslut du fattar som inte står i ordern får en rad: *datum · delorder · beslutet · skälet · källan (regel i avsnitt 1, tidigare order eller dokument) · hur det ändras tillbaka*.
- Uppdatera registret och INDEX som vanligt.

### Stoppunkter – det enda som stoppar arbetet
1. Att slå ihop med `main`.
2. Allt i `web/`, grythyttan.online, Cloudflare, Brevo och utskick.
3. Texter om juridik, integritet, forskningsetik och samtycke.
4. Att ta bort data eller filer utanför det ordern ändrar.
5. Om **hela testsviten** inte kan bli grön efter tre försök på samma problem: skriv vad som är fel i rapporten, pusha och gå vidare till nästa delorder om den inte bygger på felet. Annars stanna.

Allt annat avgör du själv.

### Innehåll
- Alla nya frågor, menytexter, förlopp och viner förs in med status `utkast` och kan provspelas direkt.
- Engelsk text: skriv ett utkast själv i samma ton som den befintliga engelska texten och markera det `utkast`.
- Faktauppgifter: ändra inga sakuppgifter i Claudes utkast. Ser något fel ut, flagga det i rapporten.

---

## 1. Beslutsregler (i den här ordningen)

1. **Konstitutionen (ORDER 100):** kunskap är kapital, kompetens visas i handling, belöna förståelse, tillämpning och omdöme, inte minne ensamt. Inga poäng som går att spela till sig.
2. **Grundregeln om synliga val:** varje val och varje tal som påverkar spelaren syns och förklaras. Ingen siffra utan förklaring.
3. **Tidigare beslut i projektet** (registret, `foundation/`, Vision Owners beslut i rapporterna). Särskilt:
   - "Bistrosteget får aldrig sänka resultatet för den starka spelaren" (ORDER 340 B).
   - Riktiga företag i byn görs inte till AI-krogar med påhittade egenskaper (visionen om kvarteren, 7.4).
   - Alla tal i `balance.ts`, med en kommentar om varifrån de kommer.
4. **Harnessens mål** i avsnitt 3. De avgör om en delorder är klar.
5. **Det minsta som löser problemet.** Välj det som går att ändra tillbaka.

När två vägar är lika bra: välj den som spelaren förstår lättast, skriv ned valet och arbeta vidare.

---

## 2. Beslut som redan är fattade

| # | Fråga | Beslut |
|---|---|---|
| B1 | Ska Torget läsa kvaliteten? | **Ja, lågt.** Torget får kräsenheten 0,6 och studentkvarteret 0,4 (Gästgivaregården har 3). Dessutom följer stamgästerna kvaliteten (350B). Talen är startvärden som kalibreras mot målen. |
| B2 | Menyrader per kunskapsområde | Enligt listan i 350C. |
| B3 | Krediter | **Låser upp, spenderas inte.** Pengar betalar priset, kunskapen öppnar möjligheten. |
| B4 | Mognadsnivåer | Enligt reglerna i 350F. |
| B5 | Spelartypen *soigne* | Utreds i 350B. Är resultatet ett kryphål som en spelare kan använda stängs det. Är det en testtyp utan motsvarighet i spelet, märk den så i harnessen och ta ut den ur jämförelserna. |
| B6 | Krav på silver och högre | Där egna silverfrågor saknas används reserven som i 343 D, och rapporten räknar hur många som saknas. Claude skriver dem i en innehållsorder. |

---

## 3. Målen för version 1 (mäts i harnessen)

Kör ORDER 342:s mätning (`order296Karnan.test.ts`, 20 frön, alla spelartyper, vagnen och fyra lokaler) efter 350B och efter 350C, och redovisa tabellen.

- **M1.** I varje lokal och i vagnen slutar *klok, läsaren och mentorn* över *ignorerar, slarvig och halva* i eget kapital.
- **M2.** Ingen spelartyp som hoppar över Måltidens hus hamnar bland de tre bästa i någon lokal.
- **M3.** *mentornVinbar* slutar över startkapitalet vid Torget.
- **M4.** Bistrosteget sänker inte det egna kapitalet för mentorn i någon lokal (ORDER 340 B och 342).
- **M5.** De svaga (*halva, halvbra, ignorerar, slarvig*) kan fortfarande gå i konkurs, men inte alla 20 av 20 i vagnen. Målet är omkring 30–70 %.
- **M6.** Det längsta svarsalternativet är rätt i högst 30 % av frågorna per paviljong och språk, och det rätta svaret är minst 1,5 gånger så långt som snittet av felsvaren i högst 20 %.
- **M7.** En spelare som alltid väljer det längsta svaret klarar inget bronsprov i 20 försök per paviljong.

Når en kalibrering inte alla mål efter rimligt arbete: välj den variant som når flest, skriv vilka som inte nåddes och varför, och gå vidare.

---

## 350A – Frågebanken (avsluta ORDER 343)

ORDER 343 A–C är klara på grenen `order-343` (`ca00d937`). Skapa `order-350a` från `order-343`.

1. **Andra delen av M6:** efter C är det rätta svaret minst 1,5 gånger så långt som felsvaren i 40 % av frågorna på Kalastorget. Gör om felsvaren på samma sätt som i C tills alla paviljonger och båda språken klarar 20 %.
2. **343 D:** filtret med `pavilionPracticeSeenIds`, osedda frågor först och sedda som reserv, och redovisa hur ofta reserven används.
3. **För in de 40 nya bronsfrågorna** (`documentation/orders/order350/nya_fragor.sv.json`, nummer 11–20 per paviljong) i `bank.meta.json` och `bank.text.sv.draft.json`, och i källfilen `PAVILJONGFRAGOR_BRONS.md` så att paritetstesterna står kvar. Skriv den engelska texten i `bank.text.en.json`, märkt utkast enligt bankens konvention.
4. **För in utkastbankens bronsfrågor** (`drafts.meta.json`: fyra för Stensöta och tre för Måltidsbiblioteket) om de håller M6 efter samma omskrivning som i C.
5. **Silver, guld och platina:** använd utkastbankens silver- och guldfrågor där de finns (Kalastorget 10 silver och 8 guld, Måltidsbiblioteket 5 silver och 2 guld, Stensöta 5 silver). Resten fylls från reserven enligt B6.
6. M6 och M7 som tester.

---

## 350B – Kunskap lönar sig i simuleringen

1. **Kräsenheten** enligt B1 (`DISTRICTS` i `balance.ts`).
2. **Stamgästerna följer kvaliteten.** En gäst som fick en bra kväll (nöjdheten över en gräns) har större chans att komma tillbaka nästa vecka. En dålig kväll sänker chansen. Gäller alla kvarter och vagnen. Bygg på det som finns (Magasinsgatans stamgäster, ORDER 333–336, och bokningarna framåt). Kvällens resultat visar raden "N stamgäster kom tillbaka efter förra veckan" och varför.
3. **Vagnens tak.** En grill och en lucka: högst ett antal serverade gäster per kväll. Sätt startvärdet nära det som de skickliga spelartyperna serverar i dag (se `reports/order342/lokaler.json`) och kalibrera. Kön syns när taket nås, som i dag.
4. **Soigne** enligt B5.
5. **Vinbaren ska bära sig** för den kunnige (M3). Justera bara vinbarens tal, och redovisa varje ändring.
6. Mät M1–M5.

---

## 350C – Kunskap blir meny

**Regeln:** kunskap öppnar en menyrad, pengar betalar råvarorna, och spelaren väljer vilka rader som står på menyn. Vagnen har plats för **tre** valbara rader, vinbaren för **fyra**. Det är ett val med följder, inte en samling.

Varje rad visar i menyvalet: pris, råvarukostnad, vilken gästgrupp den lockar och vilken kunskap som öppnade den. I kvällens resultat syns vad raden sålde.

### Vagnen

| Rad | Öppnas av | Effekt |
|---|---|---|
| Surdegsbröd till korven | Metodköket brons | Högre nota för medelgästerna, något högre kostnad |
| Egen senap och picklad lök | Metodköket brons | Liten höjning av notan för alla, låg kostnad |
| Rotfruktskorv (vegetarisk) | Metodköket silver | Egen rad med lägre pris, lockar studenter |
| Bärdricka med strävhet (alkoholfri) | Stensöta brons | Dryck till fler gäster, hög marginal |
| Korv med ursprung från Bergslagen | Måltidsbiblioteket brons | Högre nota och kostnad, lockar medel- och högbetalande, ger rykte genom ursprunget |
| Tydligt märkta allergener | Kalastorget brons | Ingen prisändring; gäster med allergi väljer vagnen oftare och allergihändelserna går bättre |

### Vinbaren

| Rad | Öppnas av | Effekt |
|---|---|---|
| Husets mousserande av traditionell metod (crémant) | Måltidsbiblioteket brons | Högre intäkt per gäst i början av kvällen |
| Tre glasviner med provningsanteckningar | Stensöta brons | Fler dryckesbeställningar per gäst |
| Ostbricka från mild till kraftig | Metodköket brons och Stensöta brons | Högre nota, något högre kostnad, sällskap stannar längre |
| Vin till charkbrickan | Stensöta silver | Högre intäkt per sällskap |
| Alkoholfri parning | Stensöta silver | Lockar gäster som inte dricker alkohol, utan att sänka notan |
| Säsongens småplock med lokala råvaror | Måltidsbiblioteket silver | Högre nota, högre kostnad, ger rykte |

- Talen sätts i `balance.ts` och kalibreras mot M1–M5. Effekterna ska vara märkbara: en kunnig spelare med tre väl valda rader ska tjäna tydligt mer än med grundmenyn.
- Raderna är utkast. Namnen och texterna kan ändras utan att talen ändras.
- Mät M1–M5 igen.

---

## 350D – Krediterna låser upp, och E/T/P syns

1. Butikens förmågor och utrustning kräver en **nivå** av krediter i en kunskapsform (till exempel T ≥ 20) i stället för att dra av krediter. Krediterna minskar aldrig.
2. Priset i kronor står kvar.
3. Krediterna visas överallt som **E · T · P** var för sig, aldrig bara som summa.
4. **Krediter bara första gången:** en fråga som redan har besvarats rätt ger förklaringen men inga krediter.
5. Ett provförsök per nivå och paviljong per dag.
6. Gamla sparfiler: räkna om så att ingen förlorar något som redan är köpt.

---

## 350E – Städning efter provspelet

Fynden i `documentation/orders/order350/PROVSPEL_2026-11-04.md`:
1. **Verksamhetsfiltret** (fynd 4–8): händelser, recensionsfraser, satsningar, roller och köns texter per verksamhetstyp. Test: i vagnen nämner ingen spelartext kuvert, matsal, bord(ning), vinbar, värd eller servitör.
2. **Synliga belopp** (fynd 9–13): pris på satsningar, Torgets veckoavgift, förklaring till ryktets fall varje kväll, knappen Till inköpen.
3. **Text och logik** (fynd 18–23).
4. **Gränssnittet** (fynd 24–30): DEV-panelen och siktet dolda i `#playtest=1`, kamerans knapprad och vyn Rummet, rutan som kommer tillbaka, kvällsbokslutet väntar på spelaren även i 4×.
5. **Raden om lokalen** (ORDER 342 fråga 1): kommer bara när kvällens resultat faller eller hyran inte täcks, inte när kvarterets största grupp väljer en annan krog medan spelaren tjänar bra.
6. `package-lock.json` i synk så att `npm ci` fungerar.

---

## 350F – Portföljen, mognaden och värdet

1. **Portföljen** som en vy i menyn: tre spalter, *Episteme · Techne · Phronesis*, med **evidensrader räknade ur det som redan sparas** (`types.ts` portfolion, svaren, kvällarna, medaljerna). Inga omdömen, bara evidens med tal. Exempel:
   - "Hanterade 4 av 5 allergifrågor vid luckan rätt."
   - "Höll täckningsgraden över 60 % sju kvällar i rad."
   - "Silver i Måltidsbiblioteket."
   - "Klarade 3 av 4 förlopp i Metodköket vid första försöket."
2. **Mognadsnivån** visas överst med en mening som förklarar varför:
   - **Novis:** start.
   - **Praktiker:** evidens i minst två av tre kunskapsformer.
   - **Reflekterande praktiker:** samma förmåga visad i minst två olika verksamheter eller lokaler.
   - **Professionell:** goda beslut under press (en kollaps undviken, en kris eller allergihändelse hanterad, en vecka räddad efter en förlust).
   - **Expert:** goda beslut där målen står emot varandra (ekonomin mot laget, ekonomin mot ursprung eller svinn), upprepat.
   Gränserna sätts i `balance.ts` och kontrolleras mot harnessens spelartyper: mentorn och läsaren ska nå minst *Reflekterande praktiker* på en säsong, *ignorerar* ska stanna på *Novis* eller *Praktiker*.
3. **Värderingen syns** i bankens samtal och i söndagstidningen: "Din verksamhet är värd …, eget kapital …, förändring sedan i måndags …", med delarna på en rad.
4. Bilder från spelarens flöde i rapporten.

---

## 350G – Måltidens hus: Ordna förloppet

1. Använd formatet för rangordning (`situation` i `questionFormats.ts`) eller ett eget format `ordning`, det som blir enklast.
2. Spelaren drar stegen i rätt ordning. **Delpoäng** för steg som ligger rätt efter varandra. **Kritiska steg:** hamnar ett sådant fel blir hela uppgiften underkänd, och förklaringen säger varför.
3. Förloppen visas i Metodköket och Stensöta både i Öva och i Prov.
4. Innehållet: de fem förloppen nedan, märkta utkast.

### Förloppen (utkast)

**Dekantera ett äldre rött vin (Stensöta)**
1. Visa flaskan och etiketten för gästen.
2. Skär kapsylen under flaskhalsens läpp och torka halsen.
3. Dra korken försiktigt och kontrollera den.
4. Smaka av vinet innan det serveras.
5. Häll långsamt över ett ljus, så att fällningen syns.
6. **Kritiskt:** sluta hälla när fällningen når flaskhalsen.
7. Servera gästen som beställde en liten mängd först.

**Servera från ostvagnen (Stensöta)**
1. Presentera ostarna från mild till kraftig.
2. Låt gästen välja.
3. **Kritiskt:** en ren kniv för varje ost, så att mögel och smak inte förs över.
4. Lägg upp från mild till kraftig i tallrikens ordning.
5. Lägg till tillbehören.
6. Servera med bröd och förklara ordningen.

**Flambera crêpe Suzette vid bordet (Metodköket)**
1. Karamellisera socker och smör i pannan.
2. Tillsätt apelsinjuice och skal och låt koka ihop.
3. Vänd ned crêperna i såsen.
4. Häll likören i en slev eller i pannan, **bort från lågan**.
5. **Kritiskt:** häll aldrig direkt från flaskan nära en öppen låga.
6. Tänd med pannan vänd bort från gästen.
7. Servera på varm tallrik med såsen.

**Öppna mousserande vid bordet (Stensöta)**
1. Visa flaskan för gästen.
2. Ta bort folien.
3. **Kritiskt:** håll tummen på korken från att buren lossas tills korken är ute.
4. Lossa buren.
5. Vrid flaskan, inte korken, med flaskan lutad bort från gästerna.
6. Låt korken glida ut med en suck, utan smäll.
7. Häll i två omgångar så att mousset inte svämmar över.

**Hollandaise (Metodköket)**
1. Reducera vinäger med schalottenlök och peppar, sila.
2. Vispa äggulor med reduktionen över vattenbad.
3. **Kritiskt:** håll värmen låg så att gulorna inte koagulerar.
4. Vispa i smält, varmt smör i en tunn stråle.
5. Smaka av med salt och citron.
6. Håll såsen varm, men under 65 °C, tills den serveras.

---

## 350H – Måltidens hus: Dagens vin och Kunskapsstegen

### Dagens vin (Stensöta)
- Ett vin per speldag, samma för alla med samma frö. Spelaren har **sex gissningar**.
- Varje gissning görs genom att välja ett vin ur listan. Efter varje gissning visas för varje egenskap om den stämmer: **färg, druva, land, region, klimat (svalt · måttligt · varmt), stil (torrt · sött · mousserande · starkvin)**, och för landet om det ligger närmare eller längre bort.
- Lösningen ger krediter på T första gången och en evidensrad i portföljen ("Löste Dagens vin på 3 gissningar i snitt").
- Ett försök per dag, ingen schemaplats.

Listan (utkast):

| Vin | Färg | Druva | Land | Region | Klimat | Stil |
|---|---|---|---|---|---|---|
| Chablis | vitt | chardonnay | Frankrike | Bourgogne | svalt | torrt |
| Sancerre | vitt | sauvignon blanc | Frankrike | Loire | svalt | torrt |
| Mosel Riesling Kabinett | vitt | riesling | Tyskland | Mosel | svalt | sött |
| Alsace Gewurztraminer | vitt | gewürztraminer | Frankrike | Alsace | svalt | torrt |
| Wachau Grüner Veltliner | vitt | grüner veltliner | Österrike | Wachau | svalt | torrt |
| Rías Baixas Albariño | vitt | albariño | Spanien | Galicien | måttligt | torrt |
| Marlborough Sauvignon Blanc | vitt | sauvignon blanc | Nya Zeeland | Marlborough | svalt | torrt |
| Champagne Brut | vitt | chardonnay | Frankrike | Champagne | svalt | mousserande |
| Tokaji Aszú | vitt | furmint | Ungern | Tokaj | måttligt | sött |
| Fino sherry | vitt | palomino | Spanien | Jerez | varmt | starkvin |
| Beaujolais | rött | gamay | Frankrike | Beaujolais | måttligt | torrt |
| Barolo | rött | nebbiolo | Italien | Piemonte | måttligt | torrt |
| Chianti Classico | rött | sangiovese | Italien | Toscana | varmt | torrt |
| Amarone della Valpolicella | rött | corvina | Italien | Veneto | måttligt | torrt |
| Rioja Reserva | rött | tempranillo | Spanien | Rioja | varmt | torrt |
| Châteauneuf-du-Pape | rött | grenache | Frankrike | Rhône | varmt | torrt |
| Barossa Shiraz | rött | shiraz | Australien | Barossa | varmt | torrt |
| Mendoza Malbec | rött | malbec | Argentina | Mendoza | varmt | torrt |
| Napa Cabernet Sauvignon | rött | cabernet sauvignon | USA | Napa | varmt | torrt |
| Portvin (vintage) | rött | touriga nacional | Portugal | Douro | varmt | starkvin |

Champagne och Chablis har flera möjliga druvor eller tolkningar; använd den angivna för spelet och nämn de andra i förklaringen.

### Kunskapsstegen (Gastronomiska teatern)
- Öppnas som i dag (silver i två paviljonger).
- **En körning i veckan.** Frågorna stiger från brons till platina och blandar paviljonger och format (flerval och förlopp).
- Efter varje rätt svar: **Stanna och säkra** eller **Gå vidare**. Fel svar: tillbaka till senaste säkra steg. Säkra steg vid steg 3 och 6 av 9.
- **Belöningen är inte krediter.** Den ger rykte och publicitet för spelarens verksamhet (fler gäster de närmaste kvällarna, i förhållande till steget) och en evidensrad i portföljen, till exempel "Nådde steg 7 i Kunskapsstegen och valde att stanna".
- Kvällens resultat visar effekten: "N gäster kom efter din kväll på Teatern."
- Ett eget namn och formspråk; inget från tv-programmet.

---

## Slutleverans

- Alla delordrar pushade som en kedja av grenar, med rapporter och beslutslogg.
- En sammanfattning överst i `ORDER_350_BESLUTSLOGG.md`: vad som är byggt, målen M1–M7 med resultat, vad som väntar på Anders.
- Provspelsbart med `npm run dev` och `#playtest=1` på grenen `order-350h`.
- En lista med rekommenderad ordning för sammanslagning till `main`.
