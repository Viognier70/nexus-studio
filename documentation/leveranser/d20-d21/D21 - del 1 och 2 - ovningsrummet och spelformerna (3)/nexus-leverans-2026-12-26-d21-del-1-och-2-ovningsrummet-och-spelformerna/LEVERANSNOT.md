# LEVERANSNOT – D21 del 1 och 2: övningsrummet och de tio spelformerna (version 3)

Datum: 2026-12-26
Underlag:
- briefen D21 "Övningsspelen och jordgloben";
- `FORSLAG_OVNINGSSPEL_PER_PAVILJONG.md`;
- `VINVARLDEN_JORDGLOBEN.md`;
- Anders svar 2026-12-26.

Del 3 (jordgloben) kommer i en egen leverans.

## Ändrat i version 3

Ändringarna följer Anders svar 2026-12-26.

**Statusreglerna:**
- **Ej påbörjad:** ingen runda spelad.
- **Övad:** efter en runda.
- **Säker:** de två senaste rundorna har 4 av 5 eller bättre.
- **Svag:** den senaste rundan har färre än 3 av 5.

**Svag** är en ny status:
- chipet är `#f4dcd3` med text i `#8a2f1f`, och kortets kant är `#e8c1b5`;
- exemplen är Etiketter och ursprung i Stensöta och Specialkost och allergener i teatern.

**Resultatet på korten:**
- Det visar de två senaste rundorna ("10 av 10 · rätt i 2 senaste rundor").
- Efter en enda runda står "4 av 5 · rätt i en runda".
- Är underkategorin svag står "2 av 5 · rätt i senaste rundan".
- Exemplens siffror är ändrade så att de stämmer med reglerna.

**Statuschipet** står under titeln på dator. På telefon står det i kortets översta rad, och spelformernas nummer är dolda där, eftersom ikonerna räcker.

**Spelreglerna** i F3, F4, F9 och F10 är oförändrade tills Anders har provspelat.

## Ändrat i version 2

- **Underkategorierna** är nu de som står i förslaget: Stensötas tio och Gastronomiska teaterns nio, med förslagets spelformer på varje kort (till exempel F6 · F8).
- **Panelerna** har Anders mått i 1200 × 650: den övre panelen är 175 px hög och sidomenyn 90 px bred. Ytan för D21 är 1110 × 475 px, och hela layouten är gjord om för den ytan.
- **Krediter:** övningen ger bara evidens i portföljen. Regeln står på översikten: "Övning ger evidens i portföljen, inga krediter. Krediter och medalj kommer bara från provet." Provet ger krediter och medalj som i dag.
- **F6 Det blinda glaset** har inga poäng längre. En mätare visar hur många ledtrådar som är använda ("Ledtrådar: 2 av 3 · tidigt svar ger ett högre resultat i rundan"). Den är ett mått inom rundan och ser inte ut som krediter.
- **F10 Dilemmat** följer förslaget: inget rätt svar visas, bara vad som hände och varför. Lägena "rätt" och "fel" är två olika val med sina följder, under rubriken "Det här hände". Prickarna räknar bara gjorda uppgifter, inte rätt och fel.
- **F4 Kartan (den enklare varianten)** har ett nytt exempel: Metodköket · Råvaror och säsong. Spelaren placerar Kalix löjrom på en karta över Sveriges län. Länen kommer från Natural Earth och är förenklade. Se flagga 7.
- **Exemplen i del 2** hör nu till förslagets underkategorier:

  | Spelform | Underkategori |
  |---|---|
  | F1 | Druvsorter |
  | F2 | Nya världen och Norden |
  | F3 | Vinservice och glas (öppna och servera) |
  | F5 | Bestick och kuvert |
  | F6 | Provning och sensorik |
  | F7 | Vinservice och glas (se flagga 8) |
  | F8 | Uppdukning och bord |
  | F9 | Servering under tryck |
  | F10 | Mat och dryck |

- **Rundorna** är fem uppgifter, som Anders bekräftade. Räknaren säger "Uppgift 3 av 5".

## Innehåll

| Mapp | Innehåll |
|---|---|
| prototyp | `D21 - Ovningsspelen.dc.html` med `support.js`, `d21Strings.js` och mappen `d21` |
| prototyp/d21 | `ovning.js` (skärmarna), `spelformer.js` (spelformerna), `bilder.js` (bilder från D20 och Sveriges län) |
| kontrollbilder | 1200×650, 1280×720 och 390×844 på svenska och engelska: 48 bilder per format och språk, 288 totalt |
| kalla | `d21gen.py` och `shoot21.py` |

Kontrollbildernas namn:
- `01`–`04` är Stensöta och `05`–`08` Gastronomiska teatern;
- `F01`–`F10` har lägena `1-tom`, `2-spel`, `3-ratt` och `4-fel`.

## Ytan

| Format | Övre panel | Sidomeny | Ytan för D21 | Skala |
|---|---|---|---|---|
| 1200 × 650 | 175 px | 90 px | 1110 × 475 | 1 |
| 1280 × 720 | 175 px | 90 px | 1190 × 545 | 1,072 |
| 390 × 844 | 52 px | 60 px (meny längst ned) | 390 × 732 | 1 |

- Panelerna är randiga platshållare med texten "utanför D21". Inget ligger under dem i någon av de 288 bilderna.
- Vid 1280 × 720 har jag antagit att panelerna är lika stora i pixlar som vid 1200 × 650, och resten skalas med 1,072. Telefonens mått är mitt antagande.
- Alla mått byts på ett ställe (`CHROME` och `AREA` i `ovning.js`) när Code skickar de exakta värdena.

## Färger och typografi

Färgerna är oförändrade sedan version 1.

| Användning | Färg |
|---|---|
| Bakgrund | `#f5ead5` |
| Kort | `#fffaf0` |
| Text | `#2a1c13`, `#5a4535`, `#8a7663` |
| Mörka paneler | `#2c1e15` |
| Guld | `#d7a24c` |
| Ej påbörjad | `#efe6d6` |
| Övad | `#f3e2cf` |
| Säker | `#e3ead8` |
| Låst | randig `#efe7da`, streckad kant `#b9a98f` |
| Rätt | `#4f6b45` |
| Fel | `#a33b28` |
| Vald | `#f3dfae` |
| Jordgloben | `#1f5aa8` |

Typsnitten är Young Serif och Figtree. Vid 1200 × 650 är rubriken 22 px, korttiteln 15 px, brödtexten 12–13 px och etiketterna 10,5 px.

## Rörelser

Inga rörelser i del 1 och 2.

## Del 1, kortfattat

- **Översikten:**
  - fem kort per rad på dator och två på telefon;
  - varje kort visar spelformerna, namnet, resultatet (till exempel "14 av 15 · rätt i 3 senaste rundor") och statusen;
  - låsta kort är silhuetter med sitt krav;
  - korten som har F4 är märkta "F4 är jordgloben".
- **Provkortet:** tre lägen (öppet, låst och klarat). Det klarade visar medalj, krediter och examinatorns rapport.
- **Efter en runda:** resultatet, fem rader med rätt och varför, och raden till portföljen.
- **Låst prov:** en vänlig panel med förlopp och en knapp till varje underkategori som är kvar.

## Flaggor (FLAGGAD: bestäms av Anders)

1. **Telefonens panel och meny:** 52 och 60 px, mitt antagande. Vid 1280 × 720 har panelerna samma pixelmått som vid 1200 × 650.
2. **Krav för att låsa upp underkategorier** är inte bestämda. De låsta korten säger "Kräver: krav bestäms senare". Exemplen på låsta kort är Starkvin, sprit, öl och alkoholfritt i Stensöta och Servettbrytning i teatern, valt för att servettbrytningarna kommer i D20 del G.
3. **Statusreglerna** är beslutade och inte längre flaggade, se "Ändrat i version 3".
4. **Medalj och krediter** på det klarade provet (silver, 12) är platshållare för "som i dag".
5. **Spelarens resultat** i exemplen är påhittade.
6. **Examinatorn** har inget namn. Rapporten är fakta om rätt och fel.
7. **F4 hör till Metodköket.** Ingen underkategori i Stensöta eller Gastronomiska teatern använder den enklare kartan: för sommelieren är F4 jordgloben, och teatern har ingen F4. Därför är exemplet hämtat ur Metodköket. Faktan: Kalix löjrom kommer från Bottenviken utanför Norrbottens kust och har skyddad ursprungsbeteckning i EU sedan 2010.
8. **F7 Räkna** finns inte bland Stensötas spelformer i förslaget. Briefens exempel, påslag på ett glas vin, står under Vinservice och glas tills vidare.
9. **Rätt svar i F2:** Sydafrika räknas till den nya världen. Vissa källor räknar landet annorlunda.
10. **Spelreglerna i F3, F4, F9 och F10** går Anders igenom senare. De gäller stegen för att öppna mousserande, numreringen av platserna, ordningen i rusningen och följderna i dilemmat.
11. **Mätaren i F6:** färre ledtrådar ger ett högre resultat i rundan. Hur mycket högre är inte bestämt.

## Nästa leverans

Del 3, jordgloben i Stensöta. Där lämnar jag en tom plats för den analogiska provningen.
