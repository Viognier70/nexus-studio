/* D22 – Vägen mot stjärnan, version 2. Alla texter som { sv, en }. {amount} fylls i av spelet. */
window.D22_STR = {
  title: { sv: 'Vägen mot stjärnan', en: 'The road to the star' },
  close: { sv: 'Stäng', en: 'Close' },
  here: { sv: 'Du är här', en: 'You are here' },
  yours: { sv: 'Din', en: 'Yours' },
  next: { sv: 'Nästa steg', en: 'Next step' },
  house: { sv: 'Måltidens hus', en: 'Måltidens hus' },
  knowledge: { sv: 'Kunskapsvägen', en: 'The road of knowledge' },
  knowledgeLine: { sv: 'Bronsprovet · större lån · fler val på hjulet · bättre plats', en: 'The bronze test · bigger loan · more choices on the wheel · better spot' },
  shortcut: { sv: 'Genvägen', en: 'The shortcut' },
  shortcutLine: { sv: 'Utan medalj · litet lån · hjulet avgör · sämre plats', en: 'No medal · small loan · the wheel decides · worse spot' },
  steps: {
    foodtruck: { sv: 'Foodtruck', en: 'Food truck' },
    vinbar: { sv: 'Vinbar', en: 'Wine bar' },
    bistro: { sv: 'Bistro', en: 'Bistro' },
    restaurang: { sv: 'Restaurang', en: 'Restaurant' },
    stjarnkrog: { sv: 'Stjärnkrog', en: 'Star restaurant' }
  },
  req: {
    foodtruck: { sv: 'Via kunskapsvägen eller genvägen', en: 'By the road of knowledge or the shortcut' },
    vinbar: { sv: 'Kräver bronsmedalj i Stensöta och {amount}', en: 'Requires a bronze medal in Stensöta and {amount}' },
    bistro: { sv: 'Kräver 2 silvermedaljer och {amount}', en: 'Requires 2 silver medals and {amount}' },
    restaurang: { sv: 'Kräver 4 silvermedaljer och {amount}', en: 'Requires 4 silver medals and {amount}' },
    stjarnkrog: { sv: 'Kräver guldmedalj och {amount}', en: 'Requires a gold medal and {amount}' }
  },
  states: {
    fore: { sv: '1 · Före provet', en: '1 · Before the test' },
    foodtruck: { sv: '2 · Med foodtruck', en: '2 · With a food truck' },
    vinbar: { sv: '3 · Med vinbar', en: '3 · With a wine bar' },
    bistro: { sv: '4 · Med bistro', en: '4 · With a bistro' }
  },
  ui: {
    kicker: { sv: 'D22 · Vägen mot stjärnan, version 2', en: 'D22 · The road to the star, version 2' },
    state: { sv: 'Läge', en: 'State' }, format: { sv: 'Format', en: 'Format' }, lang: { sv: 'Språk', en: 'Language' },
    topPanel: { sv: 'Spelets övre panel', en: "The game's top panel" }, outside: { sv: 'utanför D22', en: 'outside D22' },
    menu: { sv: 'Menyraden', en: 'The menu bar' }, mapBtn: { sv: 'Kartan', en: 'Map' }
  }
};
/* Exempelbelopp i kontrollbilderna (spelet räknar de riktiga). FLAGGADE. */
window.D22_AMOUNTS = { vinbar: '30 000 kr', bistro: '60 000 kr', restaurang: '120 000 kr', stjarnkrog: '250 000 kr' };
