// d14bStrings.js — D14b (2026-12-14): från medalj till foodtruck och förberedelsen av kvällen (ORDER D14 avsnitt 3–4).
// Nycklar { sv, en } (brittisk engelska). Platshållare i {klamrar} är värden ur balance.ts eller tillståndet, aldrig text.
// Kökens namn (cz.*) och hjulets lägen (wheel.*) finns i d15Strings.js.
window.D14B_STR = {
  // medaljsidan
  'medal.kicker': { sv: 'Inträdesprovet · Måltidens hus', en: 'Entrance exam · Måltidens Hus' },
  'medal.bronze': { sv: 'Brons', en: 'Bronze' },
  'medal.score': { sv: '{n} av {m} rätt', en: '{n} of {m} correct' },
  'medal.areas': { sv: 'Så gick det per område', en: 'How it went, area by area' },
  'medal.good': { sv: 'Gick bra', en: 'Went well' }, 'medal.weak': { sv: 'Öva mer', en: 'Practise more' },
  'area.servering': { sv: 'Servering', en: 'Service' }, 'area.vin': { sv: 'Vinkunskap', en: 'Wine knowledge' }, 'area.temp': { sv: 'Temperatur', en: 'Temperature' },
  'area.hygien': { sv: 'Hygien', en: 'Hygiene' }, 'area.gast': { sv: 'Bemötande', en: 'Hospitality' },
  'medal.gives': { sv: 'Det här ger resultatet', en: 'What the result gives you' },
  // {loan} = bankens lån efter provet, värde ur balance.ts. Prototypen visar 10 000 / 15 000 / 20 000 kr för 6 / 7 / 8 rätt som exempel.
  'medal.loan': { sv: 'Banken lånar ut {loan} kr', en: 'The bank lends you SEK {loan}' },
  'medal.wheel': { sv: 'Lyckohjulet: {mode}', en: 'The wheel: {mode}' },
  'medal.pitch': { sv: 'Platsen: Torget', en: 'The pitch: Torget' },
  'medal.next': { sv: 'Du har klarat inträdet. En foodtruck står ledig vid Torget.', en: 'You have passed the entrance exam. A food truck stands free at Torget.' },
  'medal.take': { sv: 'Ta foodtrucken', en: 'Take the food truck' }, 'medal.practise': { sv: 'Öva mer i Måltidens hus', en: 'Practise more at Måltidens Hus' },
  'medal.nextStep': { sv: 'Nästa steg: Vinbar · kräver {medals} och {cost} kr', en: 'Next step: wine bar · requires {medals} and SEK {cost}' },
  // hjulet
  'wheel.kicker': { sv: 'Vilket kök blir din foodtruck?', en: 'Which cuisine will your food truck serve?' },
  'wheel.spinning': { sv: 'Hjulet snurrar …', en: 'The wheel is spinning …' },
  'wheel.or': { sv: 'eller', en: 'or' }, 'wheel.choose': { sv: 'Välj', en: 'Choose' }, 'wheel.pickList': { sv: 'Välj ett kök i listan', en: 'Choose a cuisine from the list' },
  'wheel.why.decide': { sv: '6 av 8 rätt: hjulet avgör köket.', en: '6 of 8 correct: the wheel decides the cuisine.' },
  'wheel.why.two': { sv: '7 av 8 rätt: snurra en gång till eller välj mellan de två.', en: '7 of 8 correct: spin once more or choose between the two.' },
  'wheel.why.free': { sv: '8 av 8 rätt: du väljer fritt bland de spelbara köken.', en: '8 of 8 correct: you choose freely among the playable cuisines.' },
  // namnsidan
  'name.line1': { sv: 'Din foodtruck: {cuisine}.', en: 'Your food truck: {cuisine}.' },
  'name.line2': { sv: 'Den står vid Torget.', en: 'It stands at Torget.' },
  'name.q': { sv: 'Vad ska den heta?', en: 'What shall it be called?' },
  'name.placeholder': { sv: 'Skriv ett namn', en: 'Type a name' },
  'name.ideas': { sv: 'Förslag', en: 'Ideas' },
  'name.sign': { sv: 'Så här ser skylten ut', en: 'This is how the sign looks' },
  'name.ok': { sv: 'Det blir namnet', en: 'That’s the name' },
  'name.note': { sv: 'Namnet står på skylten, i Byn i kväll och i lokaltidningen.', en: 'The name appears on the sign, in The village tonight and in the local paper.' },
  // förberedelsen
  'prep.title': { sv: 'Förbered kvällen', en: 'Prepare the evening' },
  'prep.tab.lager': { sv: 'Lagret', en: 'Stock' }, 'prep.tab.inkop': { sv: 'Inköp', en: 'Buying in' }, 'prep.tab.pris': { sv: 'Priset', en: 'Prices' },
  'prep.tab.meny': { sv: 'Meny och satsningar', en: 'Menu and ventures' }, 'prep.tab.plats': { sv: 'Platsen', en: 'The pitch' },
  'prep.cash': { sv: 'Kassan', en: 'Cash' }, 'prep.spend': { sv: 'Kvällens kostnad hittills', en: 'Tonight’s costs so far' }, 'prep.portions': { sv: 'Räcker till', en: 'Enough for' },
  'prep.portionsN': { sv: '≈ {n} portioner', en: '≈ {n} portions' }, 'prep.expected': { sv: 'Väntade gäster i kväll', en: 'Guests expected tonight' },
  'prep.open': { sv: 'Öppna för kvällen', en: 'Open for the evening' }, 'prep.openSub': { sv: 'Luckan öppnar {time}', en: 'The hatch opens at {time}' },
  'stock.left': { sv: 'Kvar', en: 'Left' }, 'stock.keeps': { sv: 'Håller', en: 'Keeps' }, 'stock.days': { sv: '{n} dagar', en: '{n} days' }, 'stock.day1': { sv: 'i dag', en: 'today' },
  'stock.enough': { sv: 'räcker till {n}', en: 'enough for {n}' }, 'stock.short': { sv: 'Det som tar slut först sätter gränsen för kvällen.', en: 'Whatever runs out first sets the limit for the evening.' },
  'buy.big': { sv: 'Storpack', en: 'Bulk pack' }, 'buy.small': { sv: 'Småpack', en: 'Small pack' }, 'buy.each': { sv: '{p} kr/st', en: 'SEK {p} each' },
  'buy.bigSub': { sv: 'Billigare per styck, för flera dagar', en: 'Cheaper each, for several days' }, 'buy.smallSub': { sv: 'Dyrare per styck, bara för i kväll', en: 'Dearer each, just for tonight' },
  'buy.total': { sv: 'Inköpet i dag', en: 'Today’s purchase' }, 'buy.waste': { sv: 'Det som inte säljs innan det blir för gammalt blir svinn.', en: 'Whatever isn’t sold before it gets too old becomes waste.' },
  'price.range': { sv: 'Spann {lo}–{hi} kr', en: 'Range SEK {lo}–{hi}' }, 'price.raw': { sv: 'Råvara', en: 'Ingredients' }, 'price.margin': { sv: 'Marginal', en: 'Margin' },
  'price.rivals': { sv: 'Konkurrenterna i kväll', en: 'Competitors tonight' }, 'price.you': { sv: 'Du', en: 'You' },
  'menu.slots': { sv: 'Menyn i vagnen · {n} platser', en: 'Menu in the van · {n} places' }, 'menu.opened': { sv: 'öppnad av {medal}', en: 'opened by {medal}' },
  'menu.draws': { sv: 'lockar {group}', en: 'draws {group}' }, 'menu.on': { sv: 'På menyn', en: 'On the menu' }, 'menu.add': { sv: 'Lägg till', en: 'Add' },
  'ven.title': { sv: 'Satsningar i kväll', en: 'Ventures tonight' }, 'ven.req': { sv: 'Kräver {req}', en: 'Requires {req}' },
  'pitch.permit': { sv: 'Tillståndet {fee} kr i veckan omfattar Torget', en: 'The permit, SEK {fee} a week, covers Torget' },
  'pitch.fee': { sv: '{fee} kr för kvällen', en: 'SEK {fee} for the evening' }, 'pitch.included': { sv: 'Ingår', en: 'Included' }, 'pitch.tonight': { sv: 'I kväll', en: 'Tonight' },
  'pitch.gives': { sv: 'Ger', en: 'Gives' },
  // prototypen
  'ui.kicker': { sv: 'D14b · spelets flöde', en: 'D14b · the game flow' }, 'ui.title': { sv: 'Från medalj till foodtruck', en: 'From medal to food truck' },
  'ui.screen': { sv: 'Skärmen', en: 'Screen' }, 'ui.size': { sv: 'Storlek · språk', en: 'Size · language' }, 'ui.score': { sv: 'Provresultatet', en: 'Exam result' }, 'ui.tab': { sv: 'Fliken', en: 'Tab' },
  'scr.medal': { sv: 'Medaljsidan', en: 'Medal page' }, 'scr.wheel': { sv: 'Lyckohjulet', en: 'The wheel' }, 'scr.name': { sv: 'Namnsidan', en: 'Name page' }, 'scr.prep': { sv: 'Förbered kvällen', en: 'Prepare the evening' }
};
