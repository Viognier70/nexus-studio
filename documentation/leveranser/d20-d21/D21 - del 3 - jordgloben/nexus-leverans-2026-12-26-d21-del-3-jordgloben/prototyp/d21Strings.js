/* D21 – Övningsspelen. Alla texter i prototypen, svenska och engelska: [svenska, engelska].
   Verkliga producenter, företag och personer förekommer inte. Spelet varnar inte: efter en runda står bara fakta om vad som var rätt och varför. */
window.D21_STR = {
  ui: {
    kicker: ['D21 · Övningsspelen', 'D21 · The practice games'],
    title: ['Övningsrummet, spelformerna och jordgloben', 'The practice room, the game forms and the globe'],
    screen: ['Skärm', 'Screen'], mode: ['Läge', 'State'], format: ['Format', 'Format'], lang: ['Språk', 'Language'],
    part1: ['Del 1 · Övningsrummet', 'Part 1 · The practice room'], part2: ['Del 2 · Spelformerna', 'Part 2 · The game forms'], part3: ['Del 3 · Jordgloben', 'Part 3 · The globe'],
    fmt: { d1200: ['Dator 1200 × 650', 'Desktop 1200 × 650'], d1280: ['Dator 1280 × 720', 'Desktop 1280 × 720'], phone: ['Telefon 390 × 844', 'Phone 390 × 844'] },
    modes: { tom: ['Tom', 'Empty'], spel: ['Under spel', 'In play'], ratt: ['Rätt', 'Right'], fel: ['Fel', 'Wrong'] },
    topPanel: ['Spelets övre panel', "The game's top panel"], sideMenu: ['Sidomeny', 'Side menu'], bottomMenu: ['Spelets meny', "The game's menu"],
    outside: ['utanför D21', 'outside D21']
  },
  scr: {
    's-ov': ['Stensöta · översikt', 'Stensöta · overview'], 's-prov': ['Stensöta · provkortet', 'Stensöta · the test card'],
    's-runda': ['Stensöta · efter en runda', 'Stensöta · after a round'], 's-last': ['Stensöta · låst prov', 'Stensöta · locked test'],
    'g-ov': ['Teatern · översikt', 'Theatre · overview'], 'g-prov': ['Teatern · provkortet', 'Theatre · the test card'],
    'g-runda': ['Teatern · efter en runda', 'Theatre · after a round'], 'g-last': ['Teatern · låst prov', 'Theatre · locked test'],
    G1: ['1 · Jordgloben i vila', '1 · The globe at rest'], G2a: ['2a · Snurret: full fart', '2a · The spin: full speed'], G2b: ['2b · Snurret: saktar in', '2b · The spin: slowing'],
    G2c: ['2c · Snurret: nästan stilla', '2c · The spin: almost still'], G2d: ['2d · Stannat på ett land', '2d · Stopped on a country'],
    G3a: ['3a · Zoomen: landet', '3a · The zoom: the country'], G3b: ['3b · Distriktet tänds (brons)', '3b · The district lights up (bronze)'],
    G3c: ['3c · Underdistrikt (silver)', '3c · Sub-district (silver)'], G3d: ['3d · By eller läge (guld)', '3d · Village or site (gold)'],
    G4a: ['4a · Fråga 1', '4a · Question 1'], G4b: ['4b · Fråga 2, besvarad', '4b · Question 2, answered'], G4c: ['4c · Fråga 3, fel svar', '4c · Question 3, wrong answer'], G5: ['5 · Övningsläget', '5 · Practice mode'],
    G6: ['6 · Nivåerna', '6 · The levels'], G7: ['7 · Vinkartan i portföljen', '7 · The wine map in the portfolio']
  },
  status: {
    ny: ['Ej påbörjad', 'Not started'], ovad: ['Övad', 'Practised'], svag: ['Svag', 'Weak'], saker: ['Säker', 'Confident'], last: ['Låst', 'Locked']
  },
  form: {
    F1: ['Para ihop', 'Match'], F2: ['Sortera', 'Sort'], F3: ['Lägg i ordning', 'Put in order'], F4: ['Kartan', 'The map'],
    F5: ['Lägg på plats', 'Put in place'], F6: ['Det blinda glaset', 'The blind glass'], F7: ['Räkna', 'Calculate'],
    F8: ['Vad är fel?', "What's wrong?"], F9: ['Rusningen', 'The rush'], F10: ['Dilemmat', 'The dilemma']
  },
  common: {
    practiceRoom: ['Övningsrummet', 'The practice room'], test: ['Provet', 'The test'],
    of: ['av', 'of'], question: ['Uppgift', 'Task'], round: ['Runda', 'Round'],
    rule: ['Övning ger evidens i portföljen, inga krediter. Krediter och medalj kommer bara från provet.', 'Practice gives evidence in the portfolio, no credits. Credits and medals come only from the test.'],
    results: ['rätt i 2 senaste rundor', 'right, last 2 rounds'], results1: ['rätt i en runda', 'right in one round'], resultsWeak: ['rätt i senaste rundan', 'right in the last round'],
    noResult: ['Inget resultat än', 'No result yet'],
    practise: ['Öva', 'Practise'], again: ['En runda till', 'One more round'], back: ['Till övningsrummet', 'To the practice room'],
    start: ['Starta provet', 'Start the test'], openTest: ['Till provet', 'To the test'],
    portfolio: ['Läggs till i portföljen', 'Added to the portfolio'], right: ['Rätt', 'Right'], wrong: ['Fel', 'Wrong'],
    correct: ['Rätt svar', 'Right answer'], why: ['Därför', 'Why'], yourAnswer: ['Ditt svar', 'Your answer'],
    done: ['Klarad', 'Passed'], left: ['Kvar', 'Left'], confirm: ['Klar', 'Done'], choose: ['Välj', 'Choose'],
    globe: ['F4 är jordgloben', 'F4 is the globe'], seeGlobe: ['Öppnas som jordgloben', 'Opens as the globe']
  },
  pav: {
    stensota: {
      name: ['Stensöta', 'Stensöta'], role: ['Sommelier', 'Sommelier'],
      lead: ['Tio underkategorier. En runda är fem uppgifter.', 'Ten subcategories. A round is five tasks.'],
      subs: [
        { id: 'prov', name: ['Provning och sensorik', 'Tasting and sensory analysis'], forms: ['F6', 'F8'], res: [7, 10], st: 'ovad' },
        { id: 'druv', name: ['Druvsorter', 'Grape varieties'], forms: ['F1', 'F4'], res: [10, 10], st: 'saker', globe: true },
        { id: 'viti', name: ['Vitikultur och hållbarhet', 'Viticulture and sustainability'], forms: ['F3', 'F2'], res: [0, 0], st: 'ny' },
        { id: 'vinif', name: ['Vinifiering och mousserande', 'Winemaking and sparkling wine'], forms: ['F3'], res: [6, 10], st: 'ovad' },
        { id: 'klass', name: ['Klassiska vinländer', 'Classic wine countries'], forms: ['F4', 'F1'], res: [7, 10], st: 'ovad', globe: true, level: ['Brons', 'Bronze'] },
        { id: 'nya', name: ['Nya världen och Norden', 'The New World and the Nordics'], forms: ['F4', 'F2'], res: [7, 10], st: 'ovad', globe: true, level: ['Brons', 'Bronze'] },
        { id: 'etik', name: ['Etiketter och ursprung', 'Labels and origin'], forms: ['F8', 'F1'], res: [2, 5], st: 'svag', weak: true },
        { id: 'mat', name: ['Mat och dryck', 'Food and drink'], forms: ['F1', 'F10'], res: [4, 5], st: 'ovad' },
        { id: 'serv', name: ['Vinservice och glas', 'Wine service and glasses'], forms: ['F5', 'F3', 'F8'], res: [10, 10], st: 'saker' },
        { id: 'stark', name: ['Starkvin, sprit, öl och alkoholfritt', 'Fortified wine, spirits, beer and alcohol-free'], forms: ['F2', 'F6'], st: 'last', req: ['Kräver: krav bestäms senare', 'Requires: to be decided'] }
      ],
      test: {
        state: 'last', score: 5,
        todo: [{ id: 'nya', done: true }, { id: 'vinif', done: false }, { id: 'etik', done: false }],
        passScore: 7, medal: ['Silver', 'Silver'], credits: 12,
        report: ['Säker på druvsorter och vinservice. Två fel om vinifiering: traditionell metod och charmatmetod blandades ihop. Ett fel om etiketter: Spätlese lästes som en druva.',
                 'Confident on grape varieties and wine service. Two errors on winemaking: the traditional method and the tank method were mixed up. One error on labels: Spätlese was read as a grape.']
      },
      round: {
        sub: 'nya', score: 4,
        rows: [
          { q: ['Bourgogne', 'Burgundy'], a: ['Klassisk värld', 'Classic world'], ok: true, why: ['Bourgogne ligger i Frankrike.', 'Burgundy is in France.'] },
          { q: ['Marlborough', 'Marlborough'], a: ['Ny värld', 'New World'], ok: true, why: ['Marlborough ligger på Nya Zeelands sydö.', "Marlborough is on New Zealand's South Island."] },
          { q: ['Rioja', 'Rioja'], a: ['Klassisk värld', 'Classic world'], ok: true, why: ['Rioja ligger i norra Spanien.', 'Rioja is in northern Spain.'] },
          { q: ['Stellenbosch', 'Stellenbosch'], a: ['Klassisk värld', 'Classic world'], right: ['Ny värld', 'New World'], ok: false, why: ['Stellenbosch ligger i Sydafrika, som räknas till den nya världen. Vin har gjorts vid Kap sedan 1659.', 'Stellenbosch is in South Africa, which counts as the New World. Wine has been made at the Cape since 1659.'] },
          { q: ['Mosel', 'Mosel'], a: ['Klassisk värld', 'Classic world'], ok: true, why: ['Mosel ligger i Tyskland.', 'The Mosel is in Germany.'] }
        ],
        line: ['26 dec 2026 · Stensöta · Nya världen och Norden · 4 av 5 rätt. Rätt: Bourgogne, Marlborough, Rioja, Mosel. Fel: Stellenbosch (ny värld).',
               '26 Dec 2026 · Stensöta · The New World and the Nordics · 4 of 5 right. Right: Burgundy, Marlborough, Rioja, Mosel. Wrong: Stellenbosch (New World).']
      }
    },
    teatern: {
      name: ['Gastronomiska teatern', 'Gastronomiska teatern'], role: ['Service och värdskap', 'Service and hospitality'],
      lead: ['Nio underkategorier. En runda är fem uppgifter.', 'Nine subcategories. A round is five tasks.'],
      subs: [
        { id: 'best', name: ['Bestick och kuvert', 'Cutlery and cover'], forms: ['F5', 'F8'], res: [10, 10], st: 'saker' },
        { id: 'glas', name: ['Glas på bordet', 'Glasses on the table'], forms: ['F5'], res: [7, 10], st: 'ovad' },
        { id: 'servs', name: ['Serveringssätt', 'Service styles'], forms: ['F1', 'F3'], res: [0, 0], st: 'ny' },
        { id: 'uppd', name: ['Uppdukning och bord', 'Laying the table'], forms: ['F5', 'F8'], res: [7, 10], st: 'ovad' },
        { id: 'serv', name: ['Servettbrytning', 'Napkin folding'], forms: ['F3', 'F1'], st: 'last', req: ['Kräver: krav bestäms senare', 'Requires: to be decided'] },
        { id: 'meny', name: ['Menyns språk', 'The language of the menu'], forms: ['F1'], res: [4, 5], st: 'ovad' },
        { id: 'aller', name: ['Specialkost och allergener', 'Special diets and allergens'], forms: ['F2', 'F8'], res: [2, 5], st: 'svag', weak: true },
        { id: 'resa', name: ['Gästens resa', "The guest's journey"], forms: ['F3'], res: [0, 0], st: 'ny' },
        { id: 'tryck', name: ['Servering under tryck', 'Service under pressure'], forms: ['F9'], res: [3, 5], st: 'ovad' }
      ],
      test: {
        state: 'oppet', score: 5,
        todo: [{ id: 'uppd', done: true }, { id: 'tryck', done: false }, { id: 'aller', done: false }],
        passScore: 7, medal: ['Silver', 'Silver'], credits: 12,
        report: ['Säker på bestick, kuvert och uppdukning. Ett fel under tryck: notan lämnades före kaffet, som gästen hade bett om först.',
                 'Confident on cutlery, cover and laying the table. One error under pressure: the bill was brought before the coffee, which the guest had asked for first.']
      },
      round: {
        sub: 'uppd', score: 4,
        rows: [
          { q: ['Kuvert 1', 'Cover 1'], a: ['Knivarna, soppskeden', 'The knives, the soup spoon'], ok: true, why: ['Middagskniven ligger närmast tallriken. Soppskeden ligger ytterst till höger.', 'The dinner knife lies next to the plate. The soup spoon lies outermost on the right.'] },
          { q: ['Kuvert 2', 'Cover 2'], a: ['Dessertbesticken', 'The dessert cutlery'], ok: true, why: ['Dessertgaffelns skaft pekar åt vänster och dessertskedens åt höger.', "The dessert fork's handle points left and the dessert spoon's points right."] },
          { q: ['Kuvert 3', 'Cover 3'], a: ['Glasen', 'The glasses'], right: ['Brödtallriken', 'The bread plate'], ok: false, why: ['Glasen stod rätt. Felet var brödtallriken, som står till vänster om gafflarna.', 'The glasses were right. The error was the bread plate, which stands to the left of the forks.'] },
          { q: ['Kuvert 4', 'Cover 4'], a: ['Avståndet till kanten', 'The distance to the edge'], ok: true, why: ['Besticken ligger 1,5 cm från bordskanten.', 'The cutlery lies 1.5 cm from the edge of the table.'] },
          { q: ['Kuvert 5', 'Cover 5'], a: ['Knivens egg', "The knife's edge"], ok: true, why: ['Knivens egg är vänd mot tallriken.', "The knife's edge faces the plate."] }
        ],
        line: ['26 dec 2026 · Gastronomiska teatern · Uppdukning och bord · 4 av 5 rätt. Rätt: kuvert 1, 2, 4 och 5. Fel: kuvert 3 (brödtallriken till höger).',
               "26 Dec 2026 · Gastronomiska teatern · Laying the table · 4 of 5 right. Right: covers 1, 2, 4 and 5. Wrong: cover 3 (bread plate on the right)."]
      }
    }
  },
  ov: {
    kick: ['Övningsrummet', 'The practice room'],
    testCard: ['Provkortet', 'The test card'],
    states: { oppet: ['Öppet', 'Open'], last: ['Låst', 'Locked'], klarat: ['Klarat', 'Passed'] }
  },
  prov: {
    head: ['Provkortet i tre lägen', 'The test card in three states'],
    lead: ['Provet har 8 frågor. Godkänt är 6 av 8. Ett klarat prov kan inte göras om.', 'The test has 8 questions. The pass mark is 6 of 8. A passed test cannot be retaken.'],
    open: ['8 frågor ur alla underkategorier. Godkänt är 6 av 8.', '8 questions from all subcategories. The pass mark is 6 of 8.'],
    once: ['Ett klarat prov kan inte göras om.', 'A passed test cannot be retaken.'],
    locked: ['Du fick {n} av 8. Provet öppnar när du har klarat en övningsrunda (4 av 5) i varje underkategori där du svarade fel.', 'You scored {n} of 8. The test opens when you have passed a practice round (4 of 5) in each subcategory where you answered wrong.'],
    passed: ['Du fick {n} av 8.', 'You scored {n} of 8.'],
    medal: ['Medalj', 'Medal'], credits: ['Krediter', 'Credits'], report: ['Examinatorns rapport', "The examiner's report"]
  },
  runda: {
    head: ['Efter en runda', 'After a round'],
    lead: ['Resultatet, vad som var rätt och varför, och raden som läggs till i portföljen.', 'The result, what was right and why, and the line added to the portfolio.']
  },
  last: {
    head: ['Provet väntar på dig', 'The test is waiting for you'],
    lead: ['Du fick {n} av 8. Provet öppnar igen när du har klarat en övningsrunda, 4 av 5, i de här underkategorierna.', 'You scored {n} of 8. The test opens again when you have passed a practice round, 4 of 5, in these subcategories.'],
    progress: ['{a} av {b} klara', '{a} of {b} done']
  }
};
