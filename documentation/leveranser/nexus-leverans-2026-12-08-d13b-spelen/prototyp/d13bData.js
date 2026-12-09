// d13bData.js — D13b (2026-12-08): data till spelen i Måltidens hus, lästa ur nexus-studio main (ORDER 350).
// Förloppen: src/content/forlopp/forlopp.sv.json (utkast). Vinerna: src/content/dagens-vin/vinlista.sv.json (utkast).
// Menyraderna: src/sim/balance.ts MENU_ROWS (rad 1255–1350). Ingenting här är nytt speldata utom exemplen för bildvalet
// och inspektionen, som är markerade som exempel (LEVERANSNOT §6).
window.D13B_DATA = {
  forlopp: [
    { id: 'forlopp-dekantera-aldre-rott', pavilion: 'stensota', track: 'sommellerie', level: 'brons', prompt: 'Dekantera ett äldre rött vin', critical: 5,
      steps: ['Visa flaskan och etiketten för gästen.', 'Skär kapsylen under flaskhalsens läpp och torka halsen.', 'Dra korken försiktigt och kontrollera den.', 'Smaka av vinet innan det serveras.', 'Häll långsamt över ett ljus, så att fällningen syns.', 'Sluta hälla när fällningen når flaskhalsen.', 'Servera gästen som beställde en liten mängd först.'],
      explanation: 'Dekanteringen av ett äldre vin handlar om att lämna fällningen i flaskan. Därför är ljuset under halsen och beslutet att sluta hälla i rätt stund de avgörande momenten. Att smaka av är artigt men inte strikt nödvändigt.' },
    { id: 'forlopp-servera-fran-ostvagnen', pavilion: 'stensota', track: 'sommellerie', level: 'brons', prompt: 'Servera från ostvagnen', critical: 2,
      steps: ['Presentera ostarna från mild till kraftig.', 'Låt gästen välja.', 'En ren kniv för varje ost, så att mögel och smak inte förs över.', 'Lägg upp från mild till kraftig i tallrikens ordning.', 'Lägg till tillbehören.', 'Servera med bröd och förklara ordningen.'],
      explanation: 'Hygienen (en kniv per ost) går före presentationen. Mild-till-kraftig gäller både ordningen i vagnen och på tallriken, så smakerna bygger på varandra i gästens mun.' },
    { id: 'forlopp-flambera-crepe-suzette', pavilion: 'metodkoket', track: 'kok', level: 'brons', prompt: 'Flambera crêpe Suzette vid bordet', critical: 4,
      steps: ['Karamellisera socker och smör i pannan.', 'Tillsätt apelsinjuice och skal och låt koka ihop.', 'Vänd ned crêperna i såsen.', 'Häll likören i en slev eller i pannan, bort från lågan.', 'Häll aldrig direkt från flaskan nära en öppen låga.', 'Tänd med pannan vänd bort från gästen.', 'Servera på varm tallrik med såsen.'],
      explanation: 'Säkerheten är den kritiska linjen: eld från flaskan kan följa ångan upp och ta eld. Alla andra steg handlar om ordning och smak.' },
    { id: 'forlopp-oppna-mousserande', pavilion: 'stensota', track: 'sommellerie', level: 'brons', prompt: 'Öppna mousserande vid bordet', critical: 2,
      steps: ['Visa flaskan för gästen.', 'Ta bort folien.', 'Håll tummen på korken från att buren lossas tills korken är ute.', 'Lossa buren.', 'Vrid flaskan, inte korken, med flaskan lutad bort från gästerna.', 'Låt korken glida ut med en suck, utan smäll.', 'Häll i två omgångar så att mousset inte svämmar över.'],
      explanation: 'Tummen på korken är det kritiska momentet: utan den kan korken skjutas iväg i samma stund som buren lossas. Trycket är stort nog att skada.' },
    { id: 'forlopp-hollandaise', pavilion: 'metodkoket', track: 'kok', level: 'brons', prompt: 'Hollandaise', critical: 2,
      steps: ['Reducera vinäger med schalottenlök och peppar, sila.', 'Vispa äggulor med reduktionen över vattenbad.', 'Håll värmen låg så att gulorna inte koagulerar.', 'Vispa i smält, varmt smör i en tunn stråle.', 'Smaka av med salt och citron.', 'Håll såsen varm, men under 65 °C, tills den serveras.'],
      explanation: 'Värmen är hollandaisens kritiska parameter: för hög och äggulans proteiner koagulerar, för låg och den stelnar inte. 65 °C är gränsen.' }
  ],
  guesses: 6,
  vin: [
    ['chablis', 'Chablis', 'vitt', 'chardonnay', 'Frankrike', 'Bourgogne', 'svalt', 'torrt'],
    ['sancerre', 'Sancerre', 'vitt', 'sauvignon blanc', 'Frankrike', 'Loire', 'svalt', 'torrt'],
    ['mosel-riesling-kabinett', 'Mosel Riesling Kabinett', 'vitt', 'riesling', 'Tyskland', 'Mosel', 'svalt', 'sött'],
    ['alsace-gewurztraminer', 'Alsace Gewurztraminer', 'vitt', 'gewürztraminer', 'Frankrike', 'Alsace', 'svalt', 'torrt'],
    ['wachau-gruner-veltliner', 'Wachau Grüner Veltliner', 'vitt', 'grüner veltliner', 'Österrike', 'Wachau', 'svalt', 'torrt'],
    ['rias-baixas-albarino', 'Rías Baixas Albariño', 'vitt', 'albariño', 'Spanien', 'Galicien', 'måttligt', 'torrt'],
    ['marlborough-sauvignon-blanc', 'Marlborough Sauvignon Blanc', 'vitt', 'sauvignon blanc', 'Nya Zeeland', 'Marlborough', 'svalt', 'torrt'],
    ['champagne-brut', 'Champagne Brut', 'vitt', 'chardonnay', 'Frankrike', 'Champagne', 'svalt', 'mousserande'],
    ['tokaji-aszu', 'Tokaji Aszú', 'vitt', 'furmint', 'Ungern', 'Tokaj', 'måttligt', 'sött'],
    ['fino-sherry', 'Fino sherry', 'vitt', 'palomino', 'Spanien', 'Jerez', 'varmt', 'starkvin'],
    ['beaujolais', 'Beaujolais', 'rött', 'gamay', 'Frankrike', 'Beaujolais', 'måttligt', 'torrt'],
    ['barolo', 'Barolo', 'rött', 'nebbiolo', 'Italien', 'Piemonte', 'måttligt', 'torrt'],
    ['chianti-classico', 'Chianti Classico', 'rött', 'sangiovese', 'Italien', 'Toscana', 'varmt', 'torrt'],
    ['amarone', 'Amarone della Valpolicella', 'rött', 'corvina', 'Italien', 'Veneto', 'måttligt', 'torrt'],
    ['rioja-reserva', 'Rioja Reserva', 'rött', 'tempranillo', 'Spanien', 'Rioja', 'varmt', 'torrt'],
    ['chateauneuf-du-pape', 'Châteauneuf-du-Pape', 'rött', 'grenache', 'Frankrike', 'Rhône', 'varmt', 'torrt'],
    ['barossa-shiraz', 'Barossa Shiraz', 'rött', 'shiraz', 'Australien', 'Barossa', 'varmt', 'torrt'],
    ['mendoza-malbec', 'Mendoza Malbec', 'rött', 'malbec', 'Argentina', 'Mendoza', 'varmt', 'torrt'],
    ['napa-cabernet', 'Napa Cabernet Sauvignon', 'rött', 'cabernet sauvignon', 'USA', 'Napa', 'varmt', 'torrt'],
    ['portvin-vintage', 'Portvin (vintage)', 'rött', 'touriga nacional', 'Portugal', 'Douro', 'varmt', 'starkvin']
  ].map(([id, name, farg, druva, land, region, klimat, stil]) => ({ id, name, farg, druva, land, region, klimat, stil })),
  /** dagensVin.ts LAND_INDEX: grov närhet mellan länderna. */
  landIndex: { 'Sverige': 0, 'Danmark': 1, 'Tyskland': 2, 'Österrike': 3, 'Ungern': 4, 'Frankrike': 5, 'Italien': 6, 'Spanien': 7, 'Portugal': 8, 'USA': 20, 'Argentina': 21, 'Australien': 22, 'Nya Zeeland': 23 },
  menu: {
    vagnenSlots: 3, vinbarenSlots: 4,
    vagnen: [
      { id: 'vagnen-surdeg', name: 'Surdegsbröd till korven', req: [['metodkoket', 'brons']], effect: 'Högre nota för medelgästerna, något högre kostnad', group: 'middle' },
      { id: 'vagnen-senap', name: 'Egen senap och picklad lök', req: [['metodkoket', 'brons']], effect: 'Liten höjning av notan för alla, låg kostnad', group: 'all' },
      { id: 'vagnen-rotfrukt', name: 'Rotfruktskorv (vegetarisk)', req: [['metodkoket', 'silver']], effect: 'Egen rad med lägre pris, lockar studenter', group: 'student' },
      { id: 'vagnen-bardricka', name: 'Bärdricka med strävhet (alkoholfri)', req: [['stensota', 'brons']], effect: 'Dryck till fler gäster, hög marginal', group: 'non-alcohol' },
      { id: 'vagnen-bergslagen', name: 'Korv med ursprung från Bergslagen', req: [['maltidbiblioteket', 'brons']], effect: 'Högre nota och kostnad, lockar medel- och högbetalande, ger rykte genom ursprunget', group: 'high' },
      { id: 'vagnen-allergener', name: 'Tydligt märkta allergener', req: [['kalastorget', 'brons']], effect: 'Ingen prisändring; gäster med allergi väljer vagnen oftare och allergihändelserna går bättre', group: 'allergy' }
    ],
    vinbaren: [
      { id: 'vinbaren-mousserande', name: 'Husets mousserande av traditionell metod (crémant)', req: [['maltidbiblioteket', 'brons']], effect: 'Högre intäkt per gäst i början av kvällen', group: 'high' },
      { id: 'vinbaren-glasviner', name: 'Tre glasviner med provningsanteckningar', req: [['stensota', 'brons']], effect: 'Fler dryckesbeställningar per gäst', group: 'all' },
      { id: 'vinbaren-ostbricka', name: 'Ostbricka från mild till kraftig', req: [['metodkoket', 'brons'], ['stensota', 'brons']], effect: 'Högre nota, något högre kostnad, sällskap stannar längre', group: 'middle' },
      { id: 'vinbaren-charkvin', name: 'Vin till charkbrickan', req: [['stensota', 'silver']], effect: 'Högre intäkt per sällskap', group: 'high' },
      { id: 'vinbaren-alkoholfri', name: 'Alkoholfri parning', req: [['stensota', 'silver']], effect: 'Lockar gäster som inte dricker alkohol, utan att sänka notan', group: 'non-alcohol' },
      { id: 'vinbaren-smaplock', name: 'Säsongens småplock med lokala råvaror', req: [['maltidbiblioteket', 'silver']], effect: 'Högre nota, högre kostnad, ger rykte', group: 'high' }
    ]
  },
  /** Kunskapsstegen (kunskapsstegen.ts): nio steg, säkra steg 3 och 6, STEP_LEVELS. */
  ladder: { steps: 9, safe: [3, 6], levels: ['brons', 'brons', 'brons', 'silver', 'silver', 'silver', 'guld', 'guld', 'guld'] }
};
