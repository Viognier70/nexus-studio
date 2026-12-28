// ORDER 273 — strängtabellen: svenska och engelska sida vid sida.
//
// GENERERAD av scripts/order273-strings-table.mjs (kan köras om, se skriptets
// huvud). Vision Owner 2026-09-28: Designs nexusStrings.ts är grunden, spelets
// egna strängar är sammanslagna in, och Designs ordval gäller där de skiljer sig.
//
// Filen har två delar:
//   1. Designs tabell (leveransen nexus-leverans-2026-09-28/nexusStrings.ts)
//      ordagrant: STRINGS (platt, { sv, en } per nyckel), t(lang, key, vars),
//      Lang och serviceClock(lang, min).
//   2. Spelets tabell TABLE med samma nästlade form som de tidigare
//      strings.sv.ts / strings.en.ts; varje löv är { sv, en }. Funktioner,
//      tupler och `{…} as Record`-objekt är löv i sin helhet.
// pickLang(TABLE, lang) ger tabellen för ett språk; content/strings.ts
// exporterar `strings` för det aktuella språket (content/language.ts).
//
// Egennamn på platser och paviljonger står kvar på svenska också i de
// engelska löven (CLAUDE.md regel 7); "Måltidens hus" heter på engelska
// "the House of the Meal" (Designs house.name).

// ───────────────────────────────────────────────────────────────────
// 1. Designs tabell (leveransen 2026-09-28, ordagrant)
// ───────────────────────────────────────────────────────────────────

// nexusStrings — every string the designed screens use, Swedish and English
// side by side. Provspel 2026-09-28: the game is now in English, and it can
// switch language. One key per string; `t(lang, key, vars)` fills {vars}.
//
// Names follow SVAR §26: the game's own words ("the Mentor", "The Grythyttan
// Local"), no invented people or banks. Rocket content is sample text — the
// real bank is frontend/src/content/incidents/vinbar.*.json.
//
// Merge target: frontend/src/content/strings.sv.ts. Keys here are new; where
// the repo already has a string for the same place, keep the repo's key and
// add the `en` value from here.

import { SERVICE_MODE_STRINGS } from './design/serviceModeStrings';
import { PYRAMID_STRINGS } from './design/pyramidStrings';
import { STAFF_RING_STRINGS } from './design/staffRingStrings';
import { EVENT_STRINGS } from './design/eventStrings';
import { THEATRE_STRINGS } from './design/theatreStrings';
import { EVERYDAY_STRINGS } from './design/everydayStrings';
// ORDER 299 — Designs leverans D1 (stämningen), oförändrad.
import { MOOD_STRINGS } from './design/moodStrings';
// ORDER 297 — Designs leverans Byn i kvällsljus (andra omtaget), oförändrad.
import { VILLAGE_EVENING_STRINGS } from './design/villageEveningStrings';
// ORDER 317 — Designs D6 del 2 (avsändarna, teckenförklaringen, kurskortet, Byn just nu, det låsta), oförändrad.
import { D6_STRINGS } from './design/d6Strings';
import { DIN_VAG_STRINGS } from './design/dinVagStrings';
// ORDER 316 — fikat efter stängning (dilemmana).
import { FIKA_TEXT } from './fikaStrings';
import { VAGNEN_STRINGS } from './vagnenStrings';
import { D8_STRINGS } from './d8Strings';
import { LUCKAN_STRINGS } from './luckanStrings';
import { PROV_STRINGS } from './provStrings';

export type Lang = 'sv' | 'en';
// ORDER 289 — singular eller plural efter antalet ("1 bottles" skulle vara
// "1 bottle", provspel av 285). Används i alla texter med antal.
// Talet kan vara skrivet som ord ("one", "en", "ett").
const pl = (n: number | string, one: string, many: string): string =>
  (n === 1 || (typeof n === 'string' && /^(1|one|en|ett)$/i.test(n.trim())) ? one : many);
type Entry = { sv: string; en: string };

export const STRINGS = {
  // ORDER 317 — D6 del 2 först: spelets befintliga nycklar går före (role.* står
  // med stor bokstav i spelet; personalens avsändare läser rollen ur fika.roles).
  ...D6_STRINGS,
  // ORDER 315b del 2 — Designs D7 med tillägget (vagnen, Din väg, Åsas erbjudande, ombyggnaden, fikat, nivåerna).
  ...DIN_VAG_STRINGS,
  // ORDER 315c — vinbarens krav på klarade situationer i foodtrucken (FOODTRUCK.offerMinSituations).
  'path.req.situations': { sv: 'Situationer', en: 'Situations' },
  'path.req.evenings': { sv: 'Kvällar i vagnen', en: 'Evenings at the truck' },
  // CLAUDE.md regel 7: Måltidens hus heter "the House of the Meal" på engelska.
  'sender.house': { sv: 'Måltidens hus', en: 'The House of the Meal' },
  'course.kicker': { sv: 'Kurs i Måltidens hus', en: 'Course at the House of the Meal' },
  'start.practise': { sv: 'Öva i Måltidens hus', en: 'Practise at the House of the Meal' },
  // ── HUD ───────────────────────────────────────────────────────
  // ORDER 317 — Designs D6 (nexus-leverans-2026-10-07-d6-asa/asaStrings.ts): pratbubblans namn,
  // etikett och knapp. Replikerna står i introduction och mentor (Åsas repliker utan banken, ORDER 315b).
  // ORDER 360L §3 — lyckohjulet som avgör foodtruckens kök (TRUCK_CUISINES).
  'wheel.kicker': { sv: 'Foodtruckens kök', en: 'Food truck cuisine' },
  'wheel.title': { sv: 'Lyckohjulet avgör', en: 'The wheel decides' },
  'wheel.choicesOne': {
    sv: 'Hjulet avgör. Flera medaljer eller högre resultat ger fler val nästa gång.',
    en: 'The wheel decides. More medals or a higher result give more choices next time.'
  },
  'wheel.choicesTwo': { sv: 'Två val: snurra igen eller ta ett av två kök.', en: 'Two choices: spin again or pick one of two cuisines.' },
  'wheel.choicesFree': { sv: 'Fritt val bland de spelbara köken.', en: 'Free pick among the playable cuisines.' },
  'wheel.landedOn': { sv: 'Hjulet landade på', en: 'The wheel landed on' },
  'wheel.accept': { sv: 'Ta det köket', en: 'Take this cuisine' },
  'wheel.pickFree': { sv: 'Välj det du vill ha:', en: 'Pick what you want:' },
  // ORDER 384A §10 (Anders 2026-12-11) — fulltextlistan bredvid hjulet tills D15 kommer.
  'wheel.listLabel': { sv: 'Alla kök', en: 'All cuisines' },
  'asa.name': { sv: 'Intendent Åsa', en: 'Curator Åsa' },
  // ORDER 403 Del 2 punkt 6 (Anders 2026-12-20) — Åsa sitter högst upp i
  // Måltidens hus (D18 inledningens bild 01). Tidigare "Campus" var osäkert
  // mot hennes roll som intendent över hela huset. Byt till Måltidens hus.
  'asa.from': { sv: 'Måltidens hus', en: 'House of the Meal' },
  'asa.next': { sv: 'Vidare', en: 'Continue' },
  'hud.day': { sv: '{weekday} · vecka {week}', en: '{weekday} · week {week}' },
  'hud.phase.service': { sv: 'Service', en: 'Service' },
  'hud.phase.morning': { sv: 'Morgon', en: 'Morning' },
  'hud.cash': { sv: 'Kassa', en: 'Cash' },
  'hud.cash.value': { sv: '{k} tkr', en: 'SEK {k}k' },
  'hud.speed': { sv: 'Tempo', en: 'Speed' },
  'hud.back': { sv: 'Tillbaka', en: 'Back' },
  'hud.menu': { sv: 'Meny', en: 'Menu' },
  'hud.clock.label': { sv: 'Servicen', en: 'Service' },
  'hud.clock.start': { sv: '18.00', en: '18:00' },
  'hud.clock.ends': { sv: 'Stänger 23.00', en: 'Closes 23:00' },
  'hud.clock.left': { sv: '{h} h {m} min kvar', en: '{h} h {m} min left' },
  'hud.clock.leftMin': { sv: '{m} min kvar', en: '{m} min left' },
  'hud.clock.last': { sv: 'Sista beställningen', en: 'Last orders' },
  'hud.meter.cash': { sv: 'Kassa', en: 'Cash' },
  'hud.meter.guests': { sv: 'Gästerna', en: 'Guests' },
  'hud.meter.staff': { sv: 'Personalen', en: 'Staff' },
  'hud.feed': { sv: 'Kvällen', en: 'Tonight' },
  'hud.feed.open': { sv: 'Dörrarna öppnas, servicen börjar.', en: 'Doors open. Service begins.' },
  'hud.feed.cold': { sv: 'Kylkedjan höll från lastbilen till kylrummet.', en: 'The cold chain held from the lorry to the cold room.' },
  'hud.feed.lamps': { sv: 'Lamporna i baren och över borden tänds samtidigt.', en: 'The lamps over the bar and tables go on together.' },
  'hud.mise': { sv: 'Mise en place', en: 'Mise en place' },
  'hud.mise.ice': { sv: 'Is', en: 'Ice' },
  'hud.mise.napkins': { sv: 'Servetter', en: 'Napkins' },
  'hud.mise.cutlery': { sv: 'Bestick', en: 'Cutlery' },
  'hud.mise.stations': { sv: 'Stationer', en: 'Stations' },
  'hud.mise.garnish': { sv: 'Garnityr', en: 'Garnish' },
  'hud.portions': { sv: 'Portioner kvar', en: 'Portions left' },

  // ── Roles (shown under a figure on hover) ─────────────────────
  'role.maitre': { sv: 'Hovmästare', en: 'Maître d’' },
  'role.waiter': { sv: 'Servitör', en: 'Waiter' },
  'role.runner': { sv: 'Runner', en: 'Runner' },
  'role.sommelier': { sv: 'Sommelier', en: 'Sommelier' },
  'role.bartender': { sv: 'Bartender', en: 'Bartender' },
  'role.cook': { sv: 'Kock', en: 'Chef' },
  'role.dish': { sv: 'Diskare', en: 'Kitchen porter' },
  // ORDER 313 §1 — mentorn heter Intendent Åsa.
  'role.mentor': { sv: 'Intendent Åsa', en: 'Curator Åsa' },

  // ── Rocket ───────────────────────────────────────────────────
  'rocket.no': { sv: 'Situation {n} av {of}', en: 'Situation {n} of {of}' },
  'rocket.episteme': { sv: 'Episteme', en: 'Episteme' },
  'rocket.techne': { sv: 'Techne', en: 'Techne' },
  'rocket.phronesis': { sv: 'Phronesis', en: 'Phronesis' },
  'rocket.ask.episteme': { sv: 'Vad', en: 'What' },
  'rocket.ask.techne': { sv: 'Hur', en: 'How' },
  'rocket.ask.phronesis': { sv: 'När och varför', en: 'When and why' },
  'rocket.state.done': { sv: 'klar', en: 'done' },
  'rocket.state.now': { sv: 'pågår', en: 'now' },
  'rocket.state.wrong': { sv: 'fel', en: 'wrong' },
  'rocket.state.locked': { sv: 'nås inte', en: 'locked' },
  'rocket.right': { sv: 'Rätt · vidare till {step}', en: 'Right · on to {step}' },
  'rocket.rightDone': { sv: 'Rätt · situationen klar', en: 'Right · situation complete' },
  'rocket.wrong': { sv: 'Fel · {role} tar över', en: 'Wrong · the {role} takes over' },
  'rocket.timeout': { sv: 'Tiden gick ut · {role} tar över', en: 'Out of time · the {role} takes over' },
  'rocket.foot': { sv: 'Rummet väntar inte. Går tiden ut tar personalen över.', en: 'The room won’t wait. If time runs out, the staff take over.' },
  'rocket.keys': { sv: 'Välj med 1–4', en: 'Choose with 1–4' },

  // ── Evening lesson ───────────────────────────────────────────
  'lesson.kicker': { sv: 'Stängt 23.00 · kvällens lärdom', en: 'Closed 23:00 · tonight’s lesson' },
  'lesson.wrong': { sv: 'Det som gick fel', en: 'What went wrong' },
  'lesson.also': { sv: 'Också', en: 'Also' },
  'lesson.grid': { sv: 'Kvällens situationer', en: 'Tonight’s situations' },
  'lesson.legend.done': { sv: 'klarat', en: 'passed' },
  'lesson.legend.wrong': { sv: 'fel, personalen tog över', en: 'wrong, staff took over' },
  'lesson.legend.locked': { sv: 'nåddes inte', en: 'not reached' },
  'lesson.practise': { sv: 'Öva i {pavilion} i morgon', en: 'Practise in {pavilion} tomorrow' },
  'lesson.next': { sv: 'Till kvällsberättelsen', en: 'Tonight’s story' },

  // ── Practice (Måltidens hus) ─────────────────────────────────
  // D19b v4 (Anders 2026-12-21 18:24): "Måltidens hus, campus" — campus är Måltidens hus,
  // ingen separat byggnad finns.
  'house.name': { sv: 'Måltidens hus, campus', en: 'The House of the Meal, campus' },
  'practice.kicker': { sv: 'Övning · ingen medalj står på spel', en: 'Practice · no medal at stake' },
  'practice.exam': { sv: 'Prov', en: 'Exam' },
  'practice.again': { sv: 'Frågan kommer tillbaka senare i övningen.', en: 'This question comes back later in the practice.' },
  'practice.next': { sv: 'Nästa fråga', en: 'Next question' },
  'practice.yours': { sv: 'Ditt svar', en: 'Your answer' },
  'practice.almost': { sv: 'Nästan.', en: 'Almost.' },

  // ── Bank ─────────────────────────────────────────────────────
  'bank.kicker': { sv: 'Söndag 11.00 · banken', en: 'Sunday 11:00 · the bank' },
  'bank.title': { sv: 'Samtal med banken', en: 'A word with the bank' },
  'bank.banker': { sv: 'Hyttebanken', en: 'Hyttebanken' },
  'bank.you': { sv: 'Du', en: 'You' },
  'bank.diagnosis': { sv: 'Bankens diagnos', en: 'The bank’s view' },
  'bank.offer': { sv: 'Banken kan erbjuda', en: 'The bank can offer' },
  'bank.notNow': { sv: 'Inte nu', en: 'Not now' },
  'bank.toAccount': { sv: 'Ta med till avräkningen', en: 'Take it to the weekly account' },
  'bank.firstRule': { sv: 'Brons i Stensöta öppnar den första vinbaren.', en: 'Bronze in Stensöta opens your first wine bar.' },

  // ── Schedule ─────────────────────────────────────────────────
  'plan.kicker': { sv: '{weekday} morgon · vecka {week}', en: '{weekday} morning · week {week}' },
  'plan.title': { sv: 'Vad gör du i dag?', en: 'What will you do today?' },
  'plan.slots': { sv: '{n} platser att fylla före kvällen', en: '{n} slots to fill before tonight' },
  'plan.slot': { sv: 'Plats {n}', en: 'Slot {n}' },
  'plan.slotEmpty': { sv: 'Välj satsning eller paviljong', en: 'Choose an initiative or a pavilion' },
  'plan.initiatives': { sv: 'Satsningar', en: 'Initiatives' },
  'plan.pavilions': { sv: 'Paviljonger i Måltidens hus', en: 'Pavilions in the House of the Meal' },
  'plan.menu': { sv: 'Kvällens meny', en: 'Tonight’s menu' },
  'plan.buy': { sv: 'Inköp', en: 'Purchasing' },
  'plan.order': { sv: 'Beställ', en: 'Order' },
  'plan.enough': { sv: 'Räcker', en: 'Enough' },
  'plan.selected': { sv: 'Vald', en: 'Chosen' },
  'plan.locked': { sv: 'Låst', en: 'Locked' },
  'plan.open': { sv: 'Öppna för kvällen', en: 'Open for the evening' },

  // ── Newspaper ────────────────────────────────────────────────
  'paper.name': { sv: 'Grythyttans Dagblad', en: 'Grythyttan Daily' },
  'paper.date': { sv: 'Söndag 5 oktober · vecka 40', en: 'Sunday 5 October · week 40' },
  'paper.review': { sv: 'Recension', en: 'Review' },
  'paper.market': { sv: 'Marknaden', en: 'The market' },
  'paper.bankWord': { sv: 'Bankens ord', en: 'From the bank' },
  'paper.nextFeast': { sv: 'Nästa högtid', en: 'Coming up' },
  'paper.effect': { sv: 'Recensionen påverkar vem som kommer nästa vecka.', en: 'The review shapes who comes next week.' },
  'paper.toBank': { sv: 'Till banken', en: 'To the bank' },

  // ── Without business and money (X1) ──────────────────────────
  'stranded.kicker': { sv: 'Ingen verksamhet · ingen kassa', en: 'No business · no cash' },
  'stranded.title': { sv: 'Banken lånar inte ut i dag.', en: 'The bank won’t lend today.' },
  'stranded.body': { sv: 'Kassan räcker inte till en ny insats. Det som öppnar en ny lokal är det du kan: en vecka i Måltidens hus med minst ett prov, så lyssnar banken igen.', en: 'Your cash won’t cover a new stake. What opens a new venue is what you know: a week in the House of the Meal with at least one exam, and the bank will listen again.' },
  'stranded.medals': { sv: 'Dina medaljer finns kvar. Det du har lärt dig tas aldrig ifrån dig.', en: 'Your medals stay. What you have learned is never taken from you.' },
  'stranded.go': { sv: 'Gå till Måltidens hus', en: 'Go to the House of the Meal' },
  'stranded.bank': { sv: 'Gå till banken', en: 'Go to the bank' },
  // ORDER 296 (punkt 6) — vid förlust dras beloppet från kontot, det förs inte över.
  'settle.loss.do': { sv: 'Dras från kontot {n}', en: 'Deduct from the account {n}' },
  // ORDER 296 (punkt 6) — frågan innan dörrarna öppnas med för lite i lagret.
  'open.short.title': { sv: 'Lagret räcker inte', en: 'The stock won’t last' },
  'open.short.body': { sv: 'Lagret räcker till {covers} av {guests} väntade gäster. De andra får gå utan mat, och ryktet faller. Vill du öppna ändå?', en: 'The stock covers {covers} of {guests} expected guests. The others will leave without food, and your reputation will fall. Open anyway?' },
  'open.short.buy': { sv: 'Köp råvaror', en: 'Buy stock' },
  'open.short.open': { sv: 'Öppna ändå', en: 'Open anyway' },
  'open.short.cancel': { sv: 'Inte än', en: 'Not yet' },
  'settle.loss.done': { sv: 'Draget från kontot {time}', en: 'Deducted from the account at {time}' },
  // ORDER 296 (punkt 2) — risken: bankens villkor, veckomålet och stängningen.
  'risk.bank.terms': { sv: 'Under säsongen betalar du bara ränta på lånet. Banken vill se en intäkt på minst {target} i veckan. Missar du målet två veckor i rad förhandlar vi om lånet, och räntan blir dubbel. Står kassan under noll vid tre avräkningar i rad stänger krogen.', en: 'During the season you only pay interest on the loan. The bank wants to see at least {target} in takings each week. Miss the target two weeks running and we renegotiate the loan, at double the interest. If the account is below zero at three settlements in a row, the restaurant closes.' },
  'risk.week.progress': { sv: 'Veckans intäkt hittills: {n} av bankens mål {target}.', en: 'Takings this week so far: {n} of the bank’s target of {target}.' },
  'risk.settle.hit': { sv: 'Veckomålet är nått: {n} av {target}.', en: 'The weekly target is met: {n} of {target}.' },
  'risk.settle.miss': { sv: 'Veckomålet är missat: {n} av {target}.', en: 'The weekly target is missed: {n} of {target}.' },
  'risk.settle.renegotiated': { sv: 'Två missade veckor i rad. Banken har förhandlat om lånet, och räntan är dubbel resten av säsongen.', en: 'Two missed weeks running. The bank has renegotiated the loan, and the interest is doubled for the rest of the season.' },
  'risk.settle.below': { sv: 'Kassan är under noll efter avräkningen, {weeks} av {max} veckor i rad. Vid {max} stänger krogen.', en: 'Your cash is below zero after the settlement, {weeks} of {max} weeks in a row. At {max} the restaurant closes.' },
  // ORDER 318 (Anders 2026-10-07) — Bankens varning efter första och andra bokslutet under noll.
  'risk.bank.twoLeft': { sv: 'Kassan är under noll. Två bokslut till i rad, så stänger krogen.', en: 'Your cash is below zero. Two more settlements in a row, and the restaurant closes.' },
  'risk.bank.oneLeft': { sv: 'Ett bokslut till under noll, så stänger vi.', en: 'One more settlement below zero, and we close you down.' },
  'risk.closed.kicker': { sv: 'Säsongen är slut', en: 'The season is over' },
  'risk.closed.title': { sv: 'Krogen stänger', en: 'The restaurant closes' },
  'risk.closed.body': { sv: 'Kassan har stått under noll vid tre veckoavräkningar i rad. Banken säger upp lånet efter vecka {week}, och dörren förblir stängd.', en: 'Your cash has been below zero at three weekly settlements in a row. The bank calls in the loan after week {week}, and the door stays shut.' },
  'risk.closed.bodySeasonEnd': { sv: 'Kassan står under noll i säsongens sista bokslut. Det är konkurs: banken säger upp lånet efter vecka {week}, och dörren förblir stängd.', en: 'Your cash is below zero at the season\'s last settlement. That is bankruptcy: the bank calls in the loan after week {week}, and the door stays closed.' },
  'risk.closed.medals': { sv: 'Dina medaljer och det du lärt dig är kvar. En ny säsong börjar med samma kunskap.', en: 'Your medals and what you have learned remain. A new season starts with the same knowledge.' },
  // ORDER 410 Del 4.1 (Anders 2026-12-26) — Hyttebankens besked när verksamheten stängt.
  'risk.closed.bankRevansch': {
    sv: 'Visa mig något nytt i Måltidens hus, så pratar vi.',
    en: 'Show me something new in the House of the Meal, and we\'ll talk.'
  },
  'risk.closed.bankSender': { sv: 'Hyttebanken', en: 'Hyttebanken' },
  // ORDER 411 Del A (Anders 2026-12-27) — omstartslånet. Beloppen bestämda:
  // 5000 bas + 5000 per nytt godkänt prov sedan konkursen, tak 15000 kr.
  'risk.restartLoan.offered': {
    sv: 'Nytt godkänt prov. Hyttebanken erbjuder ett omstartslån.',
    en: 'New exam passed. Hyttebanken offers a restart loan.'
  },
  'risk.restartLoan.amountHeading': {
    sv: 'Omstartslån',
    en: 'Restart loan'
  },
  // {base} + {extra} × {newMedals} = {amount}
  'risk.restartLoan.breakdown': {
    sv: '{base} kr i grunden + {newMedals} nya prov × {extra} kr = {amount} kr.',
    en: '{base} kr base + {newMedals} new exams × {extra} kr = {amount} kr.'
  },
  'risk.restartLoan.cappedNote': {
    sv: 'Taket är {max} kr.',
    en: 'The cap is {max} kr.'
  },
  'risk.restartLoan.waitingLine': {
    sv: 'Visa mig något nytt i Måltidens hus, så pratar vi.',
    en: 'Show me something new in the House of the Meal, and we\'ll talk.'
  },
  'risk.restartLoan.goToHouse': {
    sv: 'Till Måltidens hus',
    en: 'To the House of the Meal'
  },
  // ORDER 412 Del 1 Punkt 3 (Anders 2026-12-27) — ingen intern text för spelaren.
  // Tidigare stod "bestäms av Anders (FLAGGAD)" i spelartexten. Platshållartext
  // tills riktig evidenstext kommer.
  'risk.restartLoan.evidenceFlagged': {
    sv: 'Texten kommer snart.',
    en: 'Text coming soon.'
  },
  // ORDER 411b Punkt 1 (Anders 2026-12-27) — knapp för att ta omstartslånet.
  'risk.restartLoan.takeLoan': {
    sv: 'Ta omstartslånet',
    en: 'Take the restart loan'
  },
  'risk.restartLoan.taken': {
    sv: 'Du tog omstartslånet på {amount} kr. Hyttebanken har bokfört det.',
    en: 'You took the restart loan of {amount} kr. Hyttebanken has booked it.'
  },
  // ORDER 411c Punkt 4 (Anders 2026-12-27, väg A) — gamla skulden följer med
  // vid konkurs och betalas av som förut. Omstartslånet läggs ovanpå.
  'risk.restartLoan.carriedDebt': {
    sv: 'Kvar på det gamla lånet: {amount} kr.',
    en: 'Remaining on the old loan: {amount} kr.'
  },
  // ORDER 296 (punkt 3) — recensionen i morgonens tidning, förvarningen och
  // gästen med socialt kapital som går till en rival.
  'review.paper.good': { sv: 'I dagens tidning: recensenten skriver gott om kvällen hos er. Ryktet stiger.', en: 'In today’s paper: the reviewer writes warmly about the evening at your place. Your reputation rises.' },
  'review.paper.bad': { sv: 'I dagens tidning: recensenten skriver om en kväll som inte höll ihop. Ryktet sjunker.', en: 'In today’s paper: the reviewer writes about an evening that didn’t hold together. Your reputation falls.' },
  'review.paper.mixed': { sv: 'I dagens tidning: recensenten skriver om både det som fungerade och det som inte gjorde det.', en: 'In today’s paper: the reviewer writes about both what worked and what didn’t.' },
  'review.warning': { sv: 'Förvarning: recensenten kommer i kväll. Ingen vet när.', en: 'A word in your ear: the reviewer is coming tonight. Nobody knows when.' },
  'social.walkout': { sv: '{name} går missnöjd till {rival}.', en: '{name} leaves unhappy for {rival}.' },
  'social.cancellations': { sv: '{name} talade illa om er: {n} avbokningar i kväll.', en: '{name} spoke badly of you: {n} cancellations tonight.' },
  'rep.label': { sv: 'Ryktet', en: 'Reputation' },
  // ORDER 296 (punkt 1) — nålarnas frågor med tal och bord (Designs exempel
  // pin.door.q och pin.wine.q gäller en bestämd kväll), och nålen för gästen
  // som väntat länge.
  'pin.door.qn': { sv: '{n} sällskap i kön, och rummet är nästan fullt.', en: '{n} parties in the queue, and the room is nearly full.' },
  'pin.door.a1n': { sv: 'Ge dem bord nu, på det som är ledigt', en: 'Seat them now, wherever there is room' },
  'pin.wine.qn': { sv: 'Bord {table} har tittat länge på vinlistan.', en: 'Table {table} has been studying the wine list for a while.' },
  'pin.wine.done1n': { sv: 'Sommeliern går till bord {table}.', en: 'The sommelier goes to table {table}.' },
  'pin.where.tableN': { sv: 'Bord {table}', en: 'Table {table}' },
  'pin.where.queue': { sv: 'I kön', en: 'In the queue' },
  'pin.waited.q': { sv: 'En gäst i kön har väntat länge och börjar bli otålig.', en: 'A guest in the queue has waited a long time and is getting restless.' },
  'pin.waited.a1': { sv: 'Bjud på ett glas medan hen väntar', en: 'Offer a glass on the house while they wait' },
  'pin.waited.a2': { sv: 'Be om ursäkt och lova bord snart', en: 'Apologise and promise a table soon' },
  'pin.waited.done1': { sv: 'Ett glas på huset i kön.', en: 'A glass on the house in the queue.' },
  'pin.waited.done2': { sv: 'Per ber om ursäkt vid dörren.', en: 'Per apologises at the door.' },
  'host.zone.floor': { sv: 'Till golvet', en: 'To the floor' },
  'host.zone.lounge': { sv: 'Till loungerna', en: 'To the lounges' },
  'host.place.table': { sv: 'Bord {table}', en: 'Table {table}' },
  'host.state.menu': { sv: 'Läser menyn', en: 'Reading the menu' },
  'host.state.paying': { sv: 'Betalar', en: 'Paying' },
  // ORDER 296c — stjärnan i söndagstidningen.
  'star.heading': { sv: 'Stjärnan', en: 'The star' },
  'star.earned.title': { sv: '{name} får en stjärna', en: '{name} earns a star' },
  'star.earned.body': { sv: 'Tre veckor i rad med högt rykte och gott omdöme i servicen. Stjärnan ger en tredje plats i facket.', en: 'Three weeks in a row of a high reputation and sound judgement in service. The star adds a third slot for tomorrow.' },
  'star.lost.title': { sv: '{name} förlorar stjärnan', en: '{name} loses its star' },
  'star.lost.body': { sv: 'Nivån sjönk i veckan: ryktet {rep} av 100, och {judgement} % av situationerna klarades.', en: 'The level slipped this week: reputation {rep} out of 100, and {judgement}% of the situations were cleared.' },
  'star.kept': { sv: '{name} behåller sin stjärna en vecka till.', en: '{name} keeps its star for another week.' },
  'star.close': { sv: '{n} veckor till på samma nivå, och {name} får en stjärna.', en: '{n} more weeks at this level, and {name} earns a star.' },
  // ORDER 296 (punkt 1) — hovmästarens kaffe på huset i kassaboken.
  'host.coffeeLedger': { sv: 'Kaffe på huset', en: 'Coffee on the house' },
  // ORDER 296 (punkt 5) — förberedelsen på morgonen.
  'prep.label': { sv: 'Förberedelsen', en: 'The prep' },
  'prep.minutes': { sv: '{need} min · personalen hinner {capacity}', en: '{need} min · the team manages {capacity}' },
  'prep.ready': { sv: 'Allt hinns före öppning.', en: 'Everything is ready before opening.' },
  'prep.backlog': { sv: '{n} minuter görs efter öppning, och gästerna får vänta längre tills det är klart.', en: '{n} minutes are done after opening, and the guests wait longer until it is finished.' },
  'prep.hand': { sv: 'Ta in en extra hand · {price} · +{n} min', en: 'Bring in an extra pair of hands · {price} · +{n} min' },
  'prep.handHired': { sv: 'En extra hand förbereder med laget.', en: 'An extra pair of hands is prepping with the team.' },
  // ORDER 330 G — vid vagnen är den extra handen Jonas: han grillar, och Nils tar beställningarna längs kön.
  'prep.handTruck': { sv: 'Ta in Jonas vid grillen · {price} · Nils tar beställningar i kön', en: 'Bring in Jonas at the grill · {price} · Nils takes orders in the queue' },
  // ORDER 331 B — den extra handen från fikats svar, redan betald.
  'prep.handFromFika': { sv: 'En extra hand förbereder med laget i kväll, som ni bestämde vid fikat.', en: 'An extra pair of hands is prepping with the team tonight, as agreed over coffee.' },
  'prep.handFromFikaTruck': { sv: 'Jonas står vid grillen i kväll, som ni bestämde vid fikat, och Nils går längs kön och tar beställningarna.', en: 'Jonas is at the grill tonight, as agreed over coffee, and Nils walks the queue taking orders.' },
  'prep.handHiredTruck': { sv: 'Jonas står vid grillen i kväll, och Nils går längs kön och tar beställningarna.', en: 'Jonas is at the grill tonight, and Nils walks the queue taking orders.' },
  'risk.closed.again': { sv: 'Börja om', en: 'Start again' },
  // ORDER 296 — Designs leverans hovmästaren och butiken (hostShopStrings.ts,
  // 128 nycklar). role.* heter shop.role.* här: role.sommelier finns redan
  // (personalens ringar) med ett annat ord.
  // Nålarna
  'pin.per': { sv: 'Väljer du inte, tar Per det säkra', en: 'If you don’t choose, Per plays it safe' },
  'pin.safeNote': { sv: 'Det säkra går aldrig fel, men det ger sällan mest.', en: 'The safe choice never goes wrong, but it rarely gives the most.' },
  'pin.perTag': { sv: 'Per · säkert', en: 'Per · safe' },
  'pin.keys': { sv: '1 eller 2', en: '1 or 2' },
  'pin.where.door': { sv: 'Vid dörren', en: 'At the door' },
  'pin.where.table2': { sv: 'Bord 2', en: 'Table 2' },
  'pin.where.bar': { sv: 'Baren', en: 'The bar' },
  'pin.door.q': { sv: 'Fyra vid dörren, och bara två små bord är lediga.', en: 'Four at the door, and only two small tables are free.' },
  'pin.door.a1': { sv: 'Ställ ihop de två små borden', en: 'Push the two small tables together' },
  'pin.door.a2': { sv: 'Be dem vänta i baren en stund', en: 'Ask them to wait at the bar a while' },
  'pin.door.done1': { sv: 'Per och servitören ställer ihop borden.', en: 'Per and the waiter push the tables together.' },
  'pin.door.done2': { sv: 'Per visar dem till baren.', en: 'Per shows them to the bar.' },
  'pin.wine.q': { sv: 'Bord 2 har tittat länge på vinlistan.', en: 'Table 2 has been studying the wine list for a while.' },
  'pin.wine.a1': { sv: 'Skicka sommeliern till bordet', en: 'Send the sommelier to the table' },
  'pin.wine.a2': { sv: 'Föreslå husets vin själv', en: 'Suggest the house wine yourself' },
  'pin.wine.done1': { sv: 'Sommeliern går till bord 2.', en: 'The sommelier goes to table 2.' },
  'pin.wine.done2': { sv: 'Per föreslår husets vin.', en: 'Per suggests the house wine.' },
  'pin.bar.q': { sv: 'Baren hinner inte med beställningarna.', en: 'The bar can’t keep up with the orders.' },
  'pin.bar.a1': { sv: 'Flytta servitören till baren', en: 'Move the waiter to the bar' },
  'pin.bar.a2': { sv: 'Låt baren ta det i sin takt', en: 'Let the bar work at its own pace' },
  'pin.bar.done1': { sv: 'Servitören går in bakom baren.', en: 'The waiter goes behind the bar.' },
  'pin.bar.done2': { sv: 'Bartendern tar en beställning i taget.', en: 'The bartender takes one order at a time.' },

  // Handgreppen
  'host.party': { sv: 'Sällskap på {n}', en: 'Party of {n}' },
  'host.inQueue': { sv: 'I kön', en: 'In the queue' },
  'host.seat': { sv: 'Ge bord', en: 'Seat them' },
  'host.fits': { sv: 'Passar här', en: 'Fits here' },
  'host.comp': { sv: 'Bjud', en: 'On the house' },
  'host.upsell': { sv: 'Sälj in', en: 'Suggest' },
  'host.comp.glass': { sv: 'Ett glas', en: 'A glass' },
  'host.comp.coffee': { sv: 'Kaffe', en: 'Coffee' },
  'host.upsell.dessert': { sv: 'Dessert', en: 'Pudding' },
  'host.upsell.wine': { sv: 'Ett glas till', en: 'Another glass' },
  'host.move': { sv: 'Flytta', en: 'Move' },
  'host.zone.bar': { sv: 'Till baren', en: 'To the bar' },
  'host.state.eating': { sv: 'Äter', en: 'Eating' },
  'host.place.loungeA': { sv: 'Lounge A', en: 'Lounge A' },
  'host.done.seat': { sv: 'Per visar dem till bordet.', en: 'Per shows them to the table.' },
  'host.done.verb': { sv: 'Servitören går till {place}.', en: 'The waiter goes to {place}.' },
  'host.done.move': { sv: 'Servitören går till baren.', en: 'The waiter goes to the bar.' },

  // Bandet
  'rival.title': { sv: 'Byn i kväll', en: 'The village tonight' },
  'rival.rank': { sv: '{rank} i byn', en: '{rank} in the village' },
  'rival.guests': { sv: '{n} gäster', en: '{n} guests' },
  // ORDER 298 — vad placeringen mäter, ingen placering utan gäster, och före öppning.
  // ORDER 303 B — placeringen räknas på kvällens nöjda gäster vid bord.
  'rival.measures': { sv: 'Placering efter kvällens nöjda gäster vid bord', en: 'Ranked by tonight’s satisfied seated guests' },
  'rival.noGuests': { sv: 'Väntar på gäster', en: 'Waiting for guests' },
  // ORDER 318 — {rank} är hela placeringen: "3:e av 7 efter nöjda gäster".
  'rival.yesterday': { sv: 'I går: {rank}', en: 'Yesterday: {rank}' },
  'rival.opens': { sv: 'Byn öppnar {time}', en: 'The village opens at {time}' },
  // ORDER 298b — när ryktet håller nere gästerna (arrivals.ts reputationHoldsGuests),
  // och provsmakningens sällskap med spelarens medaljer.
  'calm.evening': { sv: 'Lugn kväll: ryktet är ännu lågt i byn', en: 'A quiet evening: your reputation in the village is still low' },
  // ORDER 299 — kamerans knappar.
  'cam.group': { sv: 'Kameran', en: 'Camera' },
  'cam.left': { sv: 'Vrid åt vänster (Q)', en: 'Turn left (Q)' },
  'cam.right': { sv: 'Vrid åt höger (E)', en: 'Turn right (E)' },
  'cam.in': { sv: 'Zooma in', en: 'Zoom in' },
  'cam.out': { sv: 'Zooma ut', en: 'Zoom out' },
  'cam.reset': { sv: 'Återställ kameran', en: 'Reset the camera' },
  // ORDER 299 — raden som binder ihop svaret med gästens reaktion (konsekvensögonblicket).
  'consequence.line': { sv: 'Du valde {choice} → {reaction}', en: 'You chose {choice} → {reaction}' },
  'consequence.timeout': { sv: 'Tiden gick ut → {reaction}', en: 'Time ran out → {reaction}' },
  'consequence.glass': { sv: 'bord {t} beställer ett glas till', en: 'table {t} orders another glass' },
  'consequence.more': { sv: 'bord {t} beställer mer', en: 'table {t} orders more' },
  'consequence.moreRoom': { sv: 'gästerna nickar', en: 'the guests nod' },
  'consequence.leaves': { sv: 'en gäst vid bord {t} går utan att betala', en: 'a guest at table {t} leaves without paying' },
  'consequence.less': { sv: 'bord {t} beställer mindre', en: 'table {t} orders less' },
  'consequence.queue': { sv: '{n} i kön går', en: '{n} in the queue leave' },
  'consequence.queueStays': { sv: 'kön väntar kvar', en: 'the queue waits on' },
  'consequence.in': { sv: '{n} ny gäst in', en: '{n} new guest comes in' },
  'consequence.inMany': { sv: '{n} nya gäster in', en: '{n} new guests come in' },
  'consequence.witnessUp': { sv: 'grannarna nickar', en: 'the neighbours nod' },
  'consequence.witnessDown': { sv: 'grannarna suckar', en: 'the neighbours sigh' },
  'tasting.parties': { sv: '{n} sällskap till i kväll. Fler med medaljer i Stensöta och Kalastorget.', en: '{n} more parties tonight. More with medals in Stensöta and Kalastorget.' },
  // ORDER 298 — kvällskassans prognos.
  'till.forecast': { sv: 'I den här takten: {n}', en: 'At this pace: {n}' },
  'rival.overtake': { sv: 'Förbi {name}', en: 'Overtook {name}' },
  // ORDER 323 §7 — etiketten efter krogens namn i Byn i kväll (förut "Vi" / "Us").
  'rival.us': { sv: 'Din krog', en: 'Your place' },
  // Namnen är desamma som byk.venue.* och byTruckar.js. {company} är företagets namn i liggaren.
  'venue.ours': { sv: '{company}', en: '{company}' },
  'venue.torg': { sv: 'Torgkrogen', en: 'Torgkrogen' },
  'venue.pizza': { sv: 'Pizzeria Grytan', en: 'Pizzeria Grytan' },
  'venue.hotel': { sv: 'Hotellets matsal', en: 'The hotel dining room' },
  // Engelska namn som spelets (strings.village.venues), inte Designs.
  'venue.sjo': { sv: 'Sjöboden', en: 'The Boathouse' },
  'venue.grill': { sv: 'Grillvagnen', en: 'The grill truck' },
  'venue.taco': { sv: 'Tacovagnen', en: 'The taco truck' },

  // Jämförelsen efter kvällen
  'cmp.kicker': { sv: 'Efter kvällen', en: 'After the evening' },
  'cmp.title': { sv: 'Byn i kväll', en: 'The village tonight' },
  // ORDER 323 §7 — "bandet" (raden Byn i kväll) blev "the band" på engelska; det är byn som räknar.
  'cmp.note': { sv: 'Byn räknar gästerna under kvällen. Här syns också vad varje gäst och varje stol gav.', en: 'The village counts the guests during the evening. Here you can also see what each guest and each seat brought in.' },
  'cmp.guests': { sv: 'Gäster', en: 'Guests' },
  'cmp.perGuest': { sv: 'Per gäst', en: 'Per guest' },
  'cmp.perSeat': { sv: 'Per stol', en: 'Per seat' },
  'cmp.noSeats': { sv: 'Inga stolar', en: 'No seats' },
  'cmp.van': { sv: 'Vagn', en: 'Truck' },
  'cmp.next': { sv: 'Till butiken', en: 'On to the shop' },

  // Butiken
  'shop.kicker': { sv: 'Mellan kvällarna', en: 'Between evenings' },
  'shop.title': { sv: 'Butiken', en: 'The shop' },
  'shop.road': { sv: 'Vägen mot stjärnan', en: 'The road to the star' },
  'shop.today': { sv: 'I dag', en: 'Today' },
  'shop.star': { sv: 'Stjärnan', en: 'The star' },
  'shop.credits': { sv: '{n} krediter', en: '{n} credits' },
  // ORDER 350D §3 (Anders 2026-12-03) — krediterna visas som E · T · P separat.
  'shop.creditsSplit': { sv: 'E {e} · T {t} · P {p}', en: 'E {e} · T {t} · P {p}' },
  'shop.price': { sv: '{n} krediter', en: '{n} credits' },
  'shop.medals': { sv: 'Medaljerna', en: 'Medals' },
  'shop.needs': { sv: 'Kräver {medal} i {pavilion}', en: 'Needs {medal} in {pavilion}' },
  'shop.needsShort': { sv: 'Kräver {medal}', en: 'Needs {medal}' },
  'shop.inSlot': { sv: 'I facket', en: 'Set for tomorrow' },
  'shop.have': { sv: 'Du har {medal}', en: 'You have {medal}' },
  'shop.noMedal': { sv: 'Ingen medalj än', en: 'No medal yet' },
  'shop.tomorrow': { sv: 'I morgon', en: 'Tomorrow' },
  'shop.course': { sv: 'Kurs i Måltidens hus i morgon bitti', en: 'A course at the House of the Meal tomorrow morning' },
  'shop.buy': { sv: 'Köp för {price}', en: 'Buy for {price}' },
  'shop.short': { sv: 'Krediterna räcker inte', en: 'Not enough credits' },
  'shop.locked': { sv: 'Medaljen öppnar den', en: 'The medal opens it' },
  'shop.owned': { sv: 'Köpt', en: 'Bought' },
  'shop.toSlot': { sv: 'Lägg i facket', en: 'Add to tomorrow' },
  'shop.fromSlot': { sv: 'Ta ur facket', en: 'Leave out tomorrow' },
  'shop.slot.title': { sv: 'Med till i morgon', en: 'Into tomorrow' },
  'shop.slot.empty': { sv: 'Tom plats', en: 'Empty slot' },
  'shop.slot.full': { sv: 'Facket är fullt. Ta ur något först.', en: 'Tomorrow is full. Take something out first.' },
  'shop.slot.note': { sv: 'Köpta förmågor behålls. Bara det som ligger i facket gäller nästa kväll.', en: 'Abilities you buy are kept. Only what you add to tomorrow applies next evening.' },
  'shop.slot.star': { sv: 'Fler platser vid stjärnan', en: 'More slots at the star' },
  'shop.slot.count': { sv: '{used} av {n}', en: '{used} of {n}' },
  'shop.done': { sv: 'Till morgonen', en: 'On to the morning' },
  // ORDER 313 §6 — kurskortets fyra rader: vad, ger, när, kräver och kostar.
  'shop.row.teaches': { sv: 'Vad kursen lär ut', en: 'What it teaches' },
  'shop.row.gives': { sv: 'Vad den ger', en: 'What it gives' },
  'shop.row.when': { sv: 'När den gäller', en: 'When it applies' },
  'shop.row.needs': { sv: 'Vad den kräver', en: 'What it needs' },
  'shop.when': { sv: 'Från i morgon kväll.', en: 'From tomorrow evening.' },
  'shop.cost': { sv: 'Kostar {price} krediter · du har {have}', en: 'Costs {price} credits · you have {have}' },
  'shop.shortBy': { sv: 'Du behöver {n} krediter till', en: 'You need {n} more credits' },
  'shop.shortByOne': { sv: 'Du behöver 1 kredit till', en: 'You need 1 more credit' },
  'shop.lockedStart': { sv: 'Öppnas när du klarat ditt första prov', en: 'Opens when you have passed your first exam' },

  'medal.bronze': { sv: 'brons', en: 'bronze' },
  'medal.silver': { sv: 'silver', en: 'silver' },
  'medal.gold': { sv: 'guld', en: 'gold' },
  'medal.platinum': { sv: 'platina', en: 'platinum' },
  'pav.stensota': { sv: 'Stensöta', en: 'Stensöta' },
  'pav.method': { sv: 'Metodköket', en: 'Metodköket' },
  'pav.library': { sv: 'Måltidsbiblioteket', en: 'Måltidsbiblioteket' },
  'pav.party': { sv: 'Kalastorget', en: 'Kalastorget' },
  'pav.theatre': { sv: 'Gastronomiska Teatern', en: 'Gastronomiska Teatern' },
  'shop.role.sommelier': { sv: 'Sommeliern', en: 'The sommelier' },
  'shop.role.chef': { sv: 'Kocken', en: 'The chef' },
  'shop.role.floor': { sv: 'Servitörerna och bartendern', en: 'The waiters and the bartender' },

  // Förmågorna. Ett startförslag per paviljong (Vision Owner 2026-10-02).
  'ab.sommBottle.name': { sv: 'Sommeliern säljer in en flaska', en: 'The sommelier suggests a bottle' },
  'ab.sommBottle.teaches': { sv: 'Sommeliern lär sig sälja in en hel flaska.', en: 'The sommelier learns to suggest a whole bottle.' },
  // ORDER 313 §6 — kurskortets andra rad, vad den ger.
  'ab.sommBottle.fx': { sv: 'Vid loungerna säger fler ja till en flaska i stället för glas.', en: 'At the lounges more guests say yes to a bottle instead of glasses.' },
  'ab.wineTasting.name': { sv: 'Vinprovning för personalen', en: 'Wine tasting for the staff' },
  'ab.wineTasting.teaches': { sv: 'Servitörerna provar vinlistan tillsammans med sommeliern.', en: 'The waiters taste the wine list together with the sommelier.' },
  'ab.wineTasting.fx': { sv: 'Servitörerna svarar själva på frågor om vinlistan, så sommeliern hinner till fler bord.', en: 'The waiters answer questions about the wine list themselves, so the sommelier reaches more tables.' },
  'ab.fastPass.name': { sv: 'Snabbare pass', en: 'A quicker pass' },
  'ab.fastPass.teaches': { sv: 'Köket lär sig skicka varmrätterna i jämn takt.', en: 'The kitchen learns to send out the mains at an even pace.' },
  'ab.fastPass.fx': { sv: 'Köket skickar varmrätterna tätare när det är fullt, och väntan på maten blir kortare.', en: 'The kitchen sends mains out closer together when it is full, and the wait for food is shorter.' },
  'ab.leftovers.name': { sv: 'Dagens rätt av gårdagens rester', en: 'Today’s dish from yesterday’s leftovers' },
  'ab.leftovers.teaches': { sv: 'Kocken lär sig göra en dagens rätt av det som blev över.', en: 'The chef learns to make a dish of the day from what was left over.' },
  'ab.leftovers.fx': { sv: 'Det som blev över i går blir en dagens rätt. Mindre svinn och ett mindre inköp på morgonen.', en: 'What was left over yesterday becomes a dish of the day. Less waste and a smaller order in the morning.' },
  'ab.mise.name': { sv: 'Mise en place-rutin', en: 'A mise en place routine' },
  'ab.mise.teaches': { sv: 'Kocken lär sig en rutin för att ha allt framme i tid.', en: 'The chef learns a routine for having everything ready in time.' },
  'ab.mise.fx': { sv: 'Kocken har allt framme innan dörren öppnar, och den första timmen går fortare.', en: 'The chef has everything ready before the door opens, and the first hour runs faster.' },
  'ab.menuStory.name': { sv: 'Menyns berättelse', en: 'The story of the menu' },
  'ab.menuStory.teaches': { sv: 'Menyn skrivs om så att den berättar var råvarorna kommer ifrån.', en: 'The menu is rewritten to tell where the produce comes from.' },
  'ab.menuStory.fx': { sv: 'Menyn berättar var råvarorna kommer ifrån. Gästerna läser längre och väljer oftare det som kostar mer.', en: 'The menu tells guests where the produce comes from. They read for longer and more often choose what costs more.' },
  'ab.allergen.name': { sv: 'Allergenkort', en: 'Allergen cards' },
  'ab.allergen.teaches': { sv: 'Varje rätt får ett kort med sina allergener.', en: 'Every dish gets a card listing its allergens.' },
  'ab.allergen.fx': { sv: 'Varje rätt har ett kort med allergenerna, så servitören behöver inte fråga köket.', en: 'Every dish has a card listing its allergens, so the waiter need not ask the kitchen.' },
  'ab.critic.name': { sv: 'Förvarning om recensenten', en: 'Word of the critic' },
  'ab.critic.teaches': { sv: 'Du får en kontakt som vet när recensenten är i trakten.', en: 'You get a contact who knows when the critic is in the area.' },
  'ab.critic.fx': { sv: 'På morgonen får du veta om recensenten kommer i kväll, men inte när.', en: 'In the morning you learn whether the critic is coming tonight, but not when.' },
  'ab.regulars.name': { sv: 'Stamgästboken', en: 'The regulars’ book' },
  'ab.regulars.teaches': { sv: 'Per börjar föra bok över stamgästerna.', en: 'Per starts keeping a book of the regulars.' },
  'ab.regulars.fx': { sv: 'Per känner igen stamgästerna vid dörren. De kommer tillbaka oftare och har mer tålamod i kön.', en: 'Per knows the regulars at the door. They come back more often and are more patient in the queue.' },
  'ab.birthday.name': { sv: 'Födelsedagspaket', en: 'Birthday package' },
  'ab.birthday.teaches': { sv: 'Krogen tar fram ett paket för sällskap som firar.', en: 'The house puts together a package for parties who are celebrating.' },
  'ab.birthday.fx': { sv: 'Sällskap som firar kan boka tårta och bubbel i förväg, så att köket vet i tid.', en: 'Parties who are celebrating can book cake and fizz in advance, so the kitchen knows in good time.' },
  'ab.lova.name': { sv: 'Lovas nätverk', en: 'Lova’s network' },
  'ab.lova.teaches': { sv: 'Lova blir krogens kontakt i byn.', en: 'Lova becomes your venue’s contact in the village.' },
  'ab.lova.fx': { sv: 'Lova tipsar sina vänner, och fler gäster med socialt kapital söker sig till vinbaren.', en: 'Lova tells her friends, and more guests with social capital find their way to the wine bar.' },
  'ab.chefsTable.name': { sv: 'Kockens bord', en: 'The chef’s table' },
  'ab.chefsTable.teaches': { sv: 'Kocken lär sig servera ett bord själv vid köket.', en: 'The chef learns to serve a table in person by the kitchen.' },
  'ab.chefsTable.fx': { sv: 'Ett bord vid köket där kocken serverar själv. Ett sällskap per kväll kan få det.', en: 'A table by the kitchen where the chef serves in person. One party each evening can have it.' },
  'ab.signature.name': { sv: 'Signaturrätten', en: 'The signature dish' },
  'ab.signature.teaches': { sv: 'Kocken tar fram en rätt som bara finns hos dig.', en: 'The chef creates a dish found only at your place.' },
  'ab.signature.fx': { sv: 'En rätt som bara finns hos dig. Recensenten frågar efter den.', en: 'A dish found only at your place. The critic asks for it.' },
  // ORDER 290 — Designs leveranser 2026-09-30 (serviceläget, rätt och fel med
  // pyramiden, ringen), inslagna oförändrade.
  ...SERVICE_MODE_STRINGS,
  ...PYRAMID_STRINGS,
  ...STAFF_RING_STRINGS,
  // ORDER 293 — Designs leverans 3 (händelserna, teaterns namn) och vardagens
  // koreografi, inslagna oförändrade.
  ...THEATRE_STRINGS,
  ...EVENT_STRINGS,
  ...EVERYDAY_STRINGS,
  ...MOOD_STRINGS,
  ...VILLAGE_EVENING_STRINGS,
  // ORDER 319b — Designs D9 och tillägget (livet vid luckan), inslagna oförändrade.
  ...LUCKAN_STRINGS,
  ...PROV_STRINGS,
  // ORDER 322 A3 — teckenförklaringen i statusläget är stängd från början och öppnas med tangenten.
  'legend.keyHint': { sv: '{key} öppnar och stänger', en: '{key} opens and closes' },
  // ORDER 319b — medhjälparen vid foodtruckens lucka (line.sender). Anders 2026-10-08: inte Elin, som
  // finns i vinbarens personal.
  'truck.assistant.name': { sv: 'Nils', en: 'Nils' },
  // ORDER 319b del 2 — de nyfiknas egna frågor (NYFIKNA_FRAGOR_319.md): vad spelaren ser när gästen ser på
  // priset eller kommer med barn, och vem som talar när det inte är gästen själv.
  'curious.moment.price': { sv: 'Tittar på priserna på skylten.', en: 'Looking at the prices on the board.' },
  'curious.moment.child': { sv: 'Kommer fram med ett barn i handen.', en: 'Coming over with a child by the hand.' },
  'curious.speaker.parent': { sv: 'Föräldern', en: 'The parent' },
  'curious.speaker.child': { sv: 'Barnet pekar på grillen', en: 'The child points at the grill' },
  // ORDER 320 — Designs D10: skyltens nya rader och HUD-nålarna vid vagnen.
  ...VAGNEN_STRINGS,
  // ORDER 306b — Designs D8: ordningskorten, greppen, kostnaden och tiden ute.
  ...D8_STRINGS,
  'cost.aria': { sv: 'Kostar {cost}', en: 'Costs {cost}' },
  'order.sequenceAria': { sv: 'Kort {n}: {card}', en: 'Card {n}: {card}' },
  // ORDER 320 / 306b A1 — ledtråden efter ett fel steg, och lagtext som väntar på granskning (⚖).
  'incident.unclear.analysis': { sv: 'Analys: (oklart)', en: 'Analysis: (unclear)' },
  'incident.unclear.experience': { sv: 'Upplevelse: (oklart)', en: 'Experience: (unclear)' },
  'incident.legalPending': { sv: 'Förklaringen granskas och visas senare.', en: 'The explanation is being reviewed and will be shown later.' },
  // ORDER 319c — priset på skylten (menu.* {price}) och kvällens väder vid vagnen på morgonen (weather.*).
  'menu.price': { sv: '{n} kr', en: 'SEK {n}' },
  // ORDER 332 G — foodtruckens fem platser (Designs D15). Spelaren väljer plats i vagnens morgonruta.
  'spot.label': { sv: 'Platsen i kväll', en: 'Tonight’s pitch' },
  'spot.name.torget': { sv: 'Torget', en: 'The square' },
  'spot.name.prastgatan': { sv: 'Prästgatan', en: 'Prästgatan' },
  'spot.name.gastgivaregarden': { sv: 'Gästgivaregården', en: 'Gästgivaregården' },
  'spot.name.campus': { sv: 'Campus', en: 'Campus' },
  'spot.name.sjon': { sv: 'Sjön', en: 'The lake' },
  // ORDER 333 B — vagnens sjätte plats.
  'spot.name.magasinsgatan': { sv: 'Magasinsgatan', en: 'Magasinsgatan' },
  'spot.fee': { sv: '{price} per kväll', en: '{price} an evening' },
  // ORDER 350M (Anders 2026-12-04, provspel fynd 10) — Torgets veckoavgift syns.
  'spot.feeTorget': { sv: 'Ingår i veckans tillstånd ({price}/vecka)', en: 'Included in the weekly permit ({price}/week)' },
  // ORDER 360N §12 — avgifterna förklaras: tillstånd + plats per kväll utöver.
  'spot.feesExplained': {
    sv: 'Tillståndet är {fee} i veckan och omfattar Torget. Övriga platser kostar en avgift per kväll utöver tillståndet. Varje plats visar vad du får för pengarna.',
    en: 'The permit is {fee} a week and covers Torget. Other spots cost a fee per evening on top of the permit. Each spot shows what you get for the money.'
  },
  'spot.closed': { sv: 'Badsäsongen är slut', en: 'The bathing season is over' },
  'spot.chosen': { sv: 'Vagnen står vid {spot} i kväll.', en: 'The truck stands at {spot} tonight.' },
  'spot.who.torget': { sv: 'Bybor, förbipasserande och marknadsbesökare. Plånbok och kräsenhet i mitten.', en: 'Villagers, passers-by and market-goers. Middling wallets, middling standards.' },
  'spot.who.student': { sv: 'Studenter och unga. Liten plånbok, nyfikna, kommer i mängd.', en: 'Students and young people. Small wallets, curious, they come in numbers.' },
  'spot.who.gastgivaregarden': { sv: 'Kulturturister och hotellets gäster. Stor plånbok; de väger rätten och servicen och förlåter minst.', en: 'Cultural tourists and hotel guests. Deep pockets; they weigh the food and the service and forgive least.' },
  'spot.who.campus': { sv: 'Lärare, konferenser och besökare. God plånbok; de väger medaljerna från Måltidens hus.', en: 'Teachers, conferences and visitors. Good wallets; they weigh the medals from Måltidens hus.' },
  'spot.who.sjon': { sv: 'Familjer, badgäster och båtfolk. Kommer på sommardagar och när vädret är fint.', en: 'Families, bathers and boat people. They come on summer days and when the weather is fine.' },
  'spot.tonight.term': { sv: 'Terminen har börjat.', en: 'Term has started.' },
  'spot.tonight.outOfTerm': { sv: 'Studenterna är lediga.', en: 'The students are off for the summer.' },
  'spot.tonight.conference': { sv: 'Konferens på campus.', en: 'A conference on campus.' },
  'spot.tonight.market': { sv: 'Marknad på torget.', en: 'Market day on the square.' },
  // ORDER 333 D — vinbarens lokal, vald när vinbaren tas över (Designs D15: källaren, salongen, Flygeln).
  // ORDER 334 A — AW i källaren (morgonens satsning).
  'afterWork.guests': { sv: '{n} bybor kommer efter jobbet', en: '{n} villagers come after work' },
  'afterWork.came': { sv: 'AW i källaren: {n} bybor bokade efter jobbet.', en: 'After work in the cellar: {n} villagers booked after work.' },
  // ORDER 334 B — stamgästerna på Magasinsgatan i kvällens resultat.
  // ORDER 339 C — ett halvtomt rum i kvällens resultat.
  'result.emptyRoom': { sv: 'Rummet kändes tomt: i snitt var {pct} % av platserna upptagna, och stämningen sjönk.', en: 'The room felt empty: on average {pct} % of the seats were taken, and the mood fell.' },
  // ORDER 341 C — flytta krogen under säsongen (samma lokalval som vid övertagandet) och varför lokalen inte passar.
  'move.label': { sv: 'Lokalen', en: 'The premises' },
  'move.here': { sv: 'Krogen står i {name}.', en: 'The place is in {name}.' },
  'move.open': { sv: 'Flytta krogen', en: 'Move the place' },
  'move.confirm': { sv: 'Flytta hit', en: 'Move here' },
  'move.cancel': { sv: 'Avbryt', en: 'Cancel' },
  'move.note': { sv: 'Flytten görs i dag, före kvällen. Inredningen betalas som vid övertagandet.', en: 'The move happens today, before the evening. The fitting out is paid as at the takeover.' },
  'move.moved': { sv: 'Krogen flyttade hit i dag.', en: 'The place moved here today.' },
  'misfit.group.student': { sv: 'Studenterna', en: 'The students' },
  'misfit.group.middle': { sv: 'Gästerna med vanlig plånbok', en: 'The guests with an ordinary wallet' },
  'misfit.group.high': { sv: 'Gästerna med stor plånbok', en: 'The guests with a big wallet' },
  'misfit.price': { sv: '{group} tyckte notan var för hög: {pct} % valde dig.', en: '{group} thought the bill was too high: {pct} % chose you.' },
  'misfit.stars': { sv: '{group} gick dit ryktet var bättre: {pct} % valde dig.', en: '{group} went where the reputation was better: {pct} % chose you.' },
  'misfit.taste': { sv: '{group} ville ha annan mat än din: {pct} % valde dig.', en: '{group} wanted other food than yours: {pct} % chose you.' },
  'misfit.medals': { sv: '{group} frågade efter fler medaljer: {pct} % valde dig.', en: '{group} asked for more medals: {pct} % chose you.' },
  'misfit.whole': { sv: '{group} tyckte inte att rätten, vinet och servicen höll: {pct} % valde dig.', en: '{group} did not think the food, the wine and the service held up: {pct} % chose you.' },
  // ORDER 342 C — varför raden kommer: veckan före täckte kvällarna inte hyran, eller samma grupp tre kvällar i rad.
  'misfit.rent': { sv: 'Förra veckan gav kvällarna {evenings}, och hyran var {rent}.', en: 'Last week the evenings brought in {evenings}, and the rent was {rent}.' },
  'misfit.streak': { sv: '{group} valde en annan krog {n} kvällar i rad.', en: '{group} chose another place {n} evenings in a row.' },
  'misfit.hint': { sv: 'Lokalen passar inte kvarterets gäster. Du kan flytta krogen på morgonen.', en: "The premises do not suit the quarter's guests. You can move the place in the morning." },
  // ORDER 340 B — bistrons högre nota syns på menyn om morgonen och i kvällens resultat.
  'buy.bistroPrices': { sv: 'Bistrons priser: allt säljs för {pct} % mer än i vinbaren.', en: "The bistro's prices: everything sells for {pct} % more than in the wine bar." },
  'result.bistroBill': { sv: 'Notan i bistron var {pct} % högre än i vinbaren.', en: 'The bill in the bistro was {pct} % higher than in the wine bar.' },
  // ORDER 336 C — stamgästerna från Magasinsgatan som följde med till krogen.
  'spot.regularsFollowed': { sv: '{n} stamgäster från Magasinsgatan kom med sin kopp.', en: '{n} regulars from Magasinsgatan came with their cup.' },
  'spot.regularsCame': { sv: '{n} stamgäster kom med egen kopp. Vagnen har stått här {nights} kvällar.', en: '{n} regulars came with their own cup. The truck has stood here {nights} evenings.' },
  'premises.label': { sv: 'Lokalen', en: 'The premises' },
  // ORDER 334 D — banken frågar efter namnet när lokalen är vald; hyran står vid varje lokal (ORDER 334 A).
  'premises.rent': { sv: 'Hyran {rent} kr i veckan', en: 'Rent {rent} kr a week' },
  // ORDER 340 A — flytten kostar inredning; Torget är inrett och har genomströmningen och marknadsdagarna.
  'premises.fitOut.loan': { sv: 'Inredningen {sek} kr, på lånet', en: 'Fitting out {sek} kr, added to the loan' },
  'premises.fitOut.cash': { sv: 'Inredningen {sek} kr, ur kassan', en: 'Fitting out {sek} kr, from your cash' },
  'premises.fitted': { sv: 'Redan inrett', en: 'Already fitted out' },
  'premises.walkIns': { sv: 'Folk på torget går in: omkring {n} gäster en vanlig kväll, dubbelt så många på marknadsdagarna', en: 'People on the square walk in: about {n} guests on an ordinary evening, twice as many on market days' },
  'premises.toBank': { sv: 'Till banken', en: 'To the bank' },
  'premises.back': { sv: 'Tillbaka', en: 'Back' },
  'premises.bankKicker': { sv: 'Hyttebanken', en: 'Hyttebanken' },
  'premises.bankAsk': { sv: 'Banken lånar ut till en vinbar {at}. Vad ska den heta?', en: 'The bank will lend you enough for a wine bar {at}. What should it be called?' },
  'premises.namePlaceholder': { sv: 'Krogens namn', en: 'Name of the place' },
  'premises.at.torget': { sv: 'vid torget', en: 'on the square' },
  'premises.at.kallaren': { sv: 'i källaren på Prästgatan', en: 'in the cellar on Prästgatan' },
  'premises.at.salongen': { sv: 'i salongen nära Gästgivaregården', en: 'in the salon near Gästgivaregården' },
  'premises.at.glashornet': { sv: 'i Flygeln på campus', en: 'in Flygeln on campus' },
  'premises.name.torget': { sv: 'Torget', en: 'The square' },
  'premises.name.kallaren': { sv: 'Källaren', en: 'The cellar' },
  'premises.name.salongen': { sv: 'Salongen', en: 'The salon' },
  'premises.name.glashornet': { sv: 'Flygeln', en: 'Flygeln' },
  'premises.where.torget': { sv: 'Huset vid torget, som i dag', en: 'The house on the square, as today' },
  'premises.where.kallaren': { sv: 'Under ett hus vid Prästgatan, i studentkvarteret', en: 'Under a house on Prästgatan, in the student quarter' },
  'premises.where.salongen': { sv: 'Ett långt hus nära Gästgivaregården och kyrkan', en: 'A long house near Gästgivaregården and the church' },
  'premises.where.glashornet': { sv: 'Kärnhusets östra flygel på campus', en: 'The east wing of Kärnhuset on campus' },
  'truck.forecast': { sv: 'Vädret i kväll vid vagnen: {weather}.', en: 'Tonight’s weather at the truck: {weather}.' },
  'truck.forecastRain': { sv: 'Regnet kommer en bit in i kvällen.', en: 'The rain comes a while into the evening.' }
} satisfies Record<string, Entry>;

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey, vars?: Record<string, string | number>): string {
  let s = STRINGS[key][lang];
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}

/** Clock for the service bar: 18:00–23:00 mapped from sim minutes. */
export function serviceClock(lang: Lang, minutesSince18: number) {
  const left = Math.max(0, 300 - minutesSince18);
  const h = Math.floor(left / 60), m = Math.round(left % 60);
  const now = 18 * 60 + minutesSince18;
  const hh = String(Math.floor(now / 60)).padStart(2, '0'), mm = String(Math.floor(now % 60)).padStart(2, '0');
  return {
    now: lang === 'en' ? hh + ':' + mm : hh + '.' + mm,
    left: h > 0 ? t(lang, 'hud.clock.left', { h, m }) : t(lang, 'hud.clock.leftMin', { m }),
    share: left / 300,
    lastOrders: left <= 30
  };
}

// ───────────────────────────────────────────────────────────────────
// 2. Spelets tabell
// ───────────────────────────────────────────────────────────────────

export const TABLE = {
  // ORDER 316 — fikat efter stängning (content/fikaStrings.ts).
  fika: FIKA_TEXT,
  // ORDER 315a — karriärstegen: Åsas erbjudande om nästa steg (sim/ladder.ts).
  // Åsa äger inte huset; hon förmedlar erbjudandet och har nycklarna.
  ladder: {
    // ORDER 315b del 2 — ombyggnadens dagar på morgonen.
    refitDay: { sv: (day: number, of: number) => `Stängt för ombyggnad, dag ${day} av ${of}:`, en: (day: number, of: number) => `Closed for the refit, day ${day} of ${of}:` },
    title: {
      // ORDER 337 C — vinbaren utan plats i rubriken: lokalen väljs i kortet (business/PremisesTakeSteps.tsx).
      sv: { foodtruck: 'Foodtrucken vid Torget', vinbar: 'Vinbaren', bistro: 'Bistron i samma hus' } as Record<string, string>,
      en: { foodtruck: 'The food truck on the square', vinbar: 'The wine bar', bistro: 'The bistro in the same house' } as Record<string, string>
    },
    line: {
      sv: {
        // ORDER 315b — ordagrant ur ORDRAR_314-316_D7.md, ORDER 315 Flödet punkt 2.
        foodtruck: 'Du har klarat inträdet. Det står en foodtruck ledig vid Torget. Den är din, om du vill.',
        // Ordagrant ur ORDRAR_314-316_D7.md, ORDER 315 Flödet punkt 4.
        vinbar: 'Grattis! Du har ett gott rykte i byn, och jag har hört att du fått in pengar. Nu kan du, helt frivilligt, ta över vinbaren.',
        bistro: 'Du har det som krävs för en bistro. Ägaren låter dig bygga om huset, och banken lånar ut till ombyggnaden. Stjärnan delas bara ut till en bistro.'
      } as Record<string, string>,
      en: {
        foodtruck: 'You have passed the entrance exam. There is a food truck free on the square. It is yours, if you want it.',
        vinbar: 'Congratulations! You have a good name in the village, and I hear the money has been coming in. Now, entirely of your own free will, you can take over the wine bar.',
        bistro: 'You have what it takes for a bistro. The owner will let you rebuild the house, and the bank lends for the work. The star is only awarded to a bistro.'
      } as Record<string, string>
    },
    price: {
      sv: (deposit: string, loan: string) => `Insats ur kassan: ${deposit} kr · Lån: ${loan} kr`,
      en: (deposit: string, loan: string) => `Deposit from your cash: SEK ${deposit} · Loan: SEK ${loan}`
    },
    cashShort: {
      sv: (deposit: string) => `Insatsen är ${deposit} kr, och kassan räcker inte än.`,
      en: (deposit: string) => `The deposit is SEK ${deposit}, and the till does not cover it yet.`
    },
    bankIntro: {
      sv: 'Åsa har nycklarna till foodtrucken vid Torget, och den behöver inget lån. När du vill ta över vinbaren kan vi prata om lånet till köpet.',
      en: 'Åsa has the keys to the food truck on the square, and it needs no loan. When you want to take over the wine bar, we can talk about a loan for the purchase.'
    },
    truckMenuLabel: { sv: 'Kvällens meny vid luckan', en: 'Tonight’s menu at the hatch' },
    truckMenu: {
      sv: 'Grillkorv med bröd, vegokorv från en egen del av grillen, tunnbrödsrulle med räksallad och mos, senap (skånsk och mild) och ketchup, läsk och kaffe. Varorna köps in efter hur kön går.',
      en: 'Grilled sausage in a bun, veggie sausage from its own part of the grill, a flatbread roll with prawn salad and mash, mustard (Scanian and mild) and ketchup, fizzy drinks and coffee. Stock is bought in to match the queue.'
    },
    truckPrice: { sv: 'Ingen insats och inget lån. Platsen vid Torget kostar en avgift i veckan.', en: 'No deposit and no loan. The pitch on the square costs a weekly fee.' },
    take: { sv: 'Ta över', en: 'Take over' },
    notYet: { sv: 'Inte än', en: 'Not yet' },
    notYetNote: { sv: 'Erbjudandet står kvar. Det kostar inget att vänta.', en: 'The offer stands. Waiting costs nothing.' },
    standing: { sv: (t: string) => `Åsas erbjudande står kvar: ${t}`, en: (t: string) => `Åsa’s offer still stands: ${t}` },
    // ORDER 403 Del 7 punkt 2 (Anders 2026-12-20) — "Stjärnan" ska bara visas
    // en gång i Förmågor-vyn. Rubriken "Stjärnan" står ovanför; subtexten
    // behöver inte upprepa ordet.
    starInBistro: { sv: 'Delas ut i bistron.', en: 'Awarded in the bistro.' },
    yourWay: { sv: 'Din väg', en: 'Your way' },
    steps: {
      sv: { foodtruck: 'Foodtruck', kvarterskrog: 'Kvarterskrog', vinbar: 'Vinbar', olhall: 'Ölhall', bistro: 'Bistro', nattklubb: 'Nattklubb med matsal och dans', soigne: 'Soigné', gastgiveri: 'Gästgiveri med hotell' } as Record<string, string>,
      en: { foodtruck: 'Food truck', kvarterskrog: 'Neighbourhood restaurant', vinbar: 'Wine bar', olhall: 'Beer hall', bistro: 'Bistro', nattklubb: 'Nightclub with dining and dancing', soigne: 'Soigné', gastgiveri: 'Inn with hotel' } as Record<string, string>
    },
    youAreHere: { sv: 'Du är här', en: 'You are here' },
    comingLater: { sv: 'Kommer senare', en: 'Coming later' },
    nextNeeds: { sv: (step: string) => `För ${step.toLowerCase()} behövs`, en: (step: string) => `For the ${step.toLowerCase()} you need` },
    reqCash: { sv: (need: string, have: string) => `Kassan minst ${need} kr vid dagens slut (nu ${have} kr)`, en: (need: string, have: string) => `At least SEK ${need} in cash at the end of the day (now SEK ${have})` },
    reqReputation: { sv: (need: string, have: string) => `Ryktet minst ${need} av 100 (nu ${have})`, en: (need: string, have: string) => `A reputation of at least ${need} out of 100 (now ${have})` },
    reqMedals: { sv: (m: string) => `Medaljer: ${m}`, en: (m: string) => `Medals: ${m}` },
    open: { sv: 'Din väg', en: 'Your way' },
    close: { sv: 'Stäng', en: 'Close' }
  },
  title: { sv: 'NEXUS', en: 'NEXUS' },
  subtitle: { sv: 'Grythyttan — The Origin', en: 'Grythyttan — The Origin' },
  busText: {
    sv: 'Alla kommer hit med drömmar.\nIngen vet ännu vem de kommer att bli.',
    en: 'Everyone comes here with dreams.\nNo one knows yet who they will become.'
  },
  npc: {
    prompt: { sv: 'Är du också här för antagningen?', en: 'Are you here for admissions too?' },
    choices: {
      A: {
        sv: 'Ja. Jag vet bara inte riktigt vad jag kan bli.',
        en: "Yes. I just don't really know what I could become."
      },
      B: { sv: 'Ja. Jag har drömt om att arbeta med gastronomi.', en: "Yes. I've dreamt of working with gastronomy." },
      C: {
        sv: 'Jag är mest nyfiken på varför den här platsen betyder så mycket.',
        en: "I'm mostly curious why this place means so much."
      }
    },
    responses: {
      A: {
        sv: 'Det är fler än du tror som säger så. Kanske är det just därför vi kommit hit.',
        en: 'More people say that than you think. Maybe that is exactly why we came here.'
      },
      B: {
        sv: 'Många vägar leder in i gastronomin. Se först vad platsen gör med dig.',
        en: 'Many paths lead into gastronomy. First, see what the place does to you.'
      },
      C: {
        sv: 'Det märks. Var uppmärksam idag — Grythyttan brukar svara den som frågar.',
        en: 'It shows. Pay attention today — Grythyttan tends to answer those who ask.'
      }
    }
  },
  objective: { sv: 'Hitta registreringen vid Sevillapaviljongen.', en: 'Find registration at the Sevilla Pavilion.' },
  end: {
    heading: { sv: 'Din initiation börjar här.', en: 'Your initiation begins here.' },
    continueButton: { sv: 'Utforska vidare', en: 'Explore further' },
    restartButton: { sv: 'Börja om', en: 'Start again' }
  },
  pause: {
    title: { sv: 'Paus', en: 'Pause' },
    resume: { sv: 'Fortsätt', en: 'Continue' },
    restart: { sv: 'Börja om', en: 'Start again' },
    muteOn: { sv: 'Ljud på', en: 'Sound on' },
    muteOff: { sv: 'Ljud av', en: 'Sound off' },
    controlsHeading: { sv: 'Kontroller', en: 'Controls' },
    aboutHeading: { sv: 'Om denna prototyp', en: 'About this prototype' },
    disclaimer: {
      sv: 'Vertikal skiva 001. Alla platser, byggnader och personer i denna prototyp är stiliserade platshållare. Inget anspråk görs på arkitektonisk trohet eller rättigheter. Grythyttan och Sevillapaviljongen är verkliga platser som här används enbart som narrativ inspiration.',
      en: 'Vertical slice 001. All places, buildings and people in this prototype are stylised placeholders. No claim is made to architectural accuracy or rights. Grythyttan and the Sevilla Pavilion are real places, used here purely as narrative inspiration.'
    }
  },
  controls: {
    desktop: {
      sv: [
          'W A S D eller pilar — gå',
          'Mus — se dig omkring',
          'Shift — gå fortare',
          'E — interagera',
          'Esc — paus'
        ],
      en: [
          'W A S D or arrows — walk',
          'Mouse — look around',
          'Shift — walk faster',
          'E — interact',
          'Esc — pause'
        ]
    },
    mobile: {
      sv: [
          'Vänster styrspak — gå',
          'Dra på skärmen — se dig omkring',
          'Knapp — interagera'
        ],
      en: [
          'Left joystick — walk',
          'Drag on the screen — look around',
          'Button — interact'
        ]
    }
  },
  prompts: {
    talkTo: { sv: 'Prata', en: 'Talk' },
    register: { sv: 'Registrera dig', en: 'Register' }
  },
  hud: {
    muteAria: { sv: 'Slå av ljudet', en: 'Mute sound' },
    unmuteAria: { sv: 'Slå på ljudet', en: 'Unmute sound' },
    pauseLabel: { sv: 'Paus', en: 'Pause' },
    soundLabel: { sv: 'Ljud', en: 'Sound' },
    beginPlay: { sv: 'Fortsätt', en: 'Continue' },
    speed: { sv: 'Tempo', en: 'Speed' },
    speedOption: { sv: (n: number) => `${n}× tempo`, en: (n: number) => `${n}× speed` }
  },
  webglFallback: {
    title: { sv: 'Grafiken kan inte visas', en: 'The graphics cannot be shown' },
    body: {
      sv: 'Din webbläsare eller enhet stöder inte WebGL. Prototypen kräver hårdvaruaccelererad 3D-grafik.',
      en: 'Your browser or device does not support WebGL. The prototype needs hardware-accelerated 3D graphics.'
    },
    quote: {
      sv: 'Alla kommer hit med drömmar. Ingen vet ännu vem de kommer att bli.',
      en: 'Everyone comes here with dreams. No one knows yet who they will become.'
    },
    restart: { sv: 'Försök igen', en: 'Try again' }
  },
  business: {
    firstRunHeading: { sv: 'Din verksamhet', en: 'Your business' },
    firstRunBody: {
      sv: 'Du äger en restaurang i Grythyttans historiska kärna. Vad heter den?',
      en: "You own a restaurant in Grythyttan's historic centre. What is it called?"
    },
    firstRunPlaceholder: { sv: 'Restaurangens namn', en: 'Name of the restaurant' },
    firstRunSubmit: { sv: 'Öppna verksamheten', en: 'Open the business' },
    firstRunHint: { sv: 'Namnet kan du inte ändra senare.', en: 'You cannot change the name later.' },
    labelPrefix: { sv: 'Restaurang', en: 'Restaurant' }
  },
  // ORDER 267 (Nexus v1 etapp 5) — söndagstidningen (sim/newspaper.ts).
  newspaper: {
    // ORDER 285 — bildtexten till tidningens foto (spelets egen rendering).
    photoCaption: { sv: 'Vår krog, fotograferad på söndagsmorgonen.', en: 'Our place, photographed on Sunday morning.' },
    masthead: { sv: 'Grythyttans Dagblad', en: 'Grythyttan Daily' },
    subhead: { sv: (week: number) => `Söndag · vecka ${week}`, en: (week: number) => `Sunday · week ${week}` },
    open: { sv: 'Söndagsnumret', en: 'The Sunday Edition' },
    close: { sv: 'Lägg ifrån dig tidningen', en: 'Put the paper down' },
    reviewHeading: { sv: 'Recension', en: 'Review' },
    marketHeading: { sv: 'Marknaden', en: 'The market' },
    bankHeading: { sv: 'Bankens ord', en: 'From the bank' },
    holidayHeading: { sv: 'Nästa högtid', en: 'Coming up' },
    reviewTitleGood: {
      sv: (weekday: string, name: string) => `En ${weekday}kväll hos ${name}`,
      en: (weekday: string, name: string) => `A ${weekday} evening at ${name}`
    },
    reviewTitleBad: {
      sv: (weekday: string, name: string) => `En ${weekday}kväll hos ${name} som inte höll`,
      en: (weekday: string, name: string) => `A ${weekday} evening at ${name} that fell apart`
    },
    reviewFull: {
      sv: 'Det var fullt, och kön ringlade ut mot torget.',
      en: 'It was full, and the queue wound out towards the square.'
    },
    reviewGaveUp: {
      sv: 'Några tröttnade i kön och gick innan de fick plats.',
      en: 'Some grew tired of the queue and left before they got a seat.'
    },
    reviewSparse: {
      sv: 'Rummet var glest, och det märktes i stämningen.',
      en: 'The room was sparse, and you could feel it in the mood.'
    },
    reviewSteady: { sv: 'Rummet fylldes i jämn takt.', en: 'The room filled at a steady pace.' },
    reviewUp: {
      sv: 'De som satt där talade gott om kvällen efteråt.',
      en: 'Those who were there spoke well of the evening afterwards.'
    },
    reviewDown: { sv: 'Ryktet fick sig en törn.', en: 'The reputation took a knock.' },
    reviewFlat: {
      sv: 'Kvällen gick som kvällar gör, utan att någon talade om den efteråt.',
      en: 'The evening went the way evenings do, and no one talked about it afterwards.'
    },
    noEvenings: {
      sv: (name: string) => `${name} höll stängt hela veckan. Tidningen har ingen kväll att recensera.`,
      en: (name: string) => `${name} was closed all week. The paper has no evening to review.`
    },
    market: {
      full: {
        sv: (cls: string) => `${cls} tog nästan varje gäst som marknaden gav den den här veckan.`,
        en: (cls: string) => `${cls} took almost every guest the market gave it this week.`
      },
      most: {
        sv: (cls: string) => `${cls} fick de flesta av gästerna den kunde få den här veckan.`,
        en: (cls: string) => `${cls} got most of the guests it could get this week.`
      },
      half: {
        sv: (cls: string) => `${cls} fick ungefär hälften av gästerna den kunde få den här veckan.`,
        en: (cls: string) => `${cls} got about half of the guests it could get this week.`
      },
      few: {
        sv: (cls: string) => `${cls} fick få av gästerna den kunde få den här veckan.`,
        en: (cls: string) => `${cls} got few of the guests it could get this week.`
      }
    },
    marketNoBusiness: {
      sv: 'Du hade ingen verksamhet den här veckan, och inga gäster att räkna.',
      en: 'You had no business this week, and no guests to count.'
    },
    bankNext: {
      sv: (missing: string) => `Banken om nästa steg: ${missing.charAt(0).toLowerCase()}${missing.slice(1)}`,
      en: (missing: string) => `The bank on the next step: ${missing.charAt(0).toLowerCase()}${missing.slice(1)}`
    },
    holidayNextWeek: { sv: (name: string) => `${name} nästa vecka.`, en: (name: string) => `${name} next week.` },
    holidayInWeeks: {
      sv: (name: string, weeks: string) => `${name} om ${weeks} ${pl(weeks, 'vecka', 'veckor')}.`,
      en: (name: string, weeks: string) => `${name} in ${weeks} ${pl(weeks, 'week', 'weeks')}.`
    },
    holidayNone: { sv: 'Ingen högtid före säsongens slut.', en: 'No holiday before the end of the season.' },
    weekdaysLower: {
      mon: { sv: 'måndags', en: 'Monday' },
      tue: { sv: 'tisdags', en: 'Tuesday' },
      wed: { sv: 'onsdags', en: 'Wednesday' },
      thu: { sv: 'torsdags', en: 'Thursday' },
      fri: { sv: 'fredags', en: 'Friday' },
      sat: { sv: 'lördags', en: 'Saturday' },
      sun: { sv: 'söndags', en: 'Sunday' }
    }
  },
  // ORDER 267 (Nexus v1 etapp 5) — startrutan, mentorn i introduktionen
  // och namnet på den första verksamheten.
  introduction: {
    startHeading: { sv: 'Nexus', en: 'Nexus' },
    startSubtitle: { sv: 'Grythyttan', en: 'Grythyttan' },
    newGame: { sv: 'Nytt spel', en: 'New game' },
    // ORDER 360B (Anders 2026-12-07) — startsidans inramning. Markerad utkast
    // tills Anders godkänner. Konstitutionen ORDER 100: episteme, techne, phronesis;
    // kunskap är kapital, kompetens visas i handling.
    framing: {
      draftLabel: { sv: 'utkast', en: 'draft' },
      kicker: { sv: 'Grythyttan · digital tvilling', en: 'Grythyttan · digital twin' },
      tagline: {
        sv: 'En säsong i Grythyttan. Du lär dig, prövar och driver en krog på en digital tvilling av byn. Kunskapen är ditt kapital.',
        en: 'A season in Grythyttan. You learn, you test and you run a kitchen in a digital twin of the village. Knowledge is your capital.'
      },
      whatHeading: { sv: 'Vad spelet är', en: 'What the game is' },
      // ORDER 384C (Anders 2026-12-11, A6) — spelets kortform först; de grekiska
      // orden som underetikett.
      whatBody: {
        sv: 'Ett spel om kunskapen som krävs för att bli professionell inom gastronomi och måltid — Veta (episteme), Göra (techne) och Bedöma (phronesis) i stunden som gäller. Kunskapen används i din verksamhet och syns i din portfölj.',
        en: 'A game about the knowledge needed to become a professional in gastronomy and the meal — Know (episteme), Do (techne), and Judge (phronesis) in the moment that matters. The knowledge shows up in your business and in your portfolio.'
      },
      whyHeading: { sv: 'Vad du lär dig', en: 'What you learn' },
      whyBody: {
        sv: 'Råvaror, dryck, matsäkerhet, ekonomi, bemötande, hållbarhet och omdöme. Varje prov du klarar öppnar nya möjligheter i verksamheten och nya rader i menyn.',
        en: 'Ingredients, drink, food safety, economy, hospitality, sustainability, and judgment. Every exam you pass opens new tools in your business and new rows on your menu.'
      },
      howHeading: { sv: 'Så spelar du', en: 'How you play' },
      howBody: {
        sv: 'Måltidens hus för kunskap och prov → verksamheten (foodtruck → vinbar → bistro) → kvällen med gästerna → bokslutet.',
        en: 'The House of the Meal for knowledge and exams → your business (food truck → wine bar → bistro) → the evening with guests → the night report.'
      },
      winHeading: { sv: 'Vad du kan vinna', en: 'What you can win' },
      winBody: {
        sv: 'Att växa från foodtruck till krog, bygga rykte i byn och en portfölj som visar vad du har visat.',
        en: 'To grow from food truck to kitchen, build reputation in the village, and a portfolio that shows what you have shown.'
      },
      bgHeading: { sv: 'Platsen', en: 'The place' },
      bgBody: {
        sv: 'Grythyttan är en by i Bergslagen med gastronomisk tradition. Måltidens hus i Sevillapaviljongen och Campus Grythyttan (Örebro universitet) lär sedan 1993 ut yrket — i spelet är de dina läromästare.',
        en: 'Grythyttan is a village in Bergslagen with a gastronomic tradition. The House of the Meal in the Seville pavilion and Campus Grythyttan (Örebro University) have taught the craft since 1993 — in the game they are your teachers.'
      },
      modesHeading: { sv: 'Spellägen', en: 'Game modes' },
      modeLocal: { sv: 'Spela mot byn', en: 'Play against the village' },
      modeLocalBody: { sv: 'lokalt mot AI-gäster (öppet)', en: 'local, against AI guests (open)' },
      modeCampaign: { sv: 'Kampanj', en: 'Campaign' },
      modeComing: { sv: 'kommande', en: 'coming' },
      modeOnline: { sv: 'Online på grythyttan.online', en: 'Online at grythyttan.online' },
      continueSaved: { sv: 'Fortsätt sparat spel', en: 'Continue saved game' }
    },
    // ORDER 300 §4 — registreringen efter startskärmen: namnet och
    // samtycket. Texten om liggaren är Designs (leveransen början i
    // Grythyttan, arrivalStrings.ts arrival.ingrid.1, arrival.ingrid.3 och
    // arrival.ledger.sign), utan Ingrid och Noor, som ännu inte finns i spelet.
    register: {
      kicker: { sv: 'Måltidens hus · Liggaren', en: 'The House of the Meal · The ledger' },
      heading: { sv: 'Alla som bor här skriver in sig.', en: 'Everyone who lives here signs in.' },
      nameLabel: { sv: 'Ditt namn', en: 'Your name' },
      // ORDER 400 Del 5 (Anders 2026-12-18) — Skriv inga samtyckestexter.
      // ORDER 412 Del 1 Punkt 3 (Anders 2026-12-27) — ingen intern text för spelaren.
      // Spelet är spelbart med ett nej, och ingen data skickas vid vare sig ja
      // eller nej förrän den riktiga samtyckestexten finns.
      consentBody: {
        sv: 'Samtyckestexten kommer snart.',
        en: 'The consent text is coming soon.'
      },
      draftMarker: { sv: 'Utkast', en: 'Draft' },
      researchBody: {
        sv: 'Texten om studien kommer snart.',
        en: 'The text about the study is coming soon.'
      },
      researchYes: { sv: 'Ja, jag vill delta i studien', en: 'Yes, I want to take part in the study' },
      researchNo: { sv: 'Nej tack, jag vill bara spela', en: 'No thanks, I just want to play' },
      researchMenu: { sv: 'Studien', en: 'The study' },
      sign: { sv: 'Spara och fortsätt', en: 'Save and continue' },
      withoutSigning: { sv: 'Fortsätt utan att skriva under', en: 'Continue without signing' },
      back: { sv: 'Tillbaka', en: 'Back' }
    },
    mentor: { sv: 'Intendent Åsa', en: 'Curator Åsa' },
    // ORDER 313 §2 — det som är låst tills första provet är klarat, och
    // Åsas replik när det öppnas.
    lockedUntilExam: { sv: 'Öppnas när du klarat ditt första prov', en: 'Opens when you have passed your first exam' },
    // ORDER 315b — utan banken (Åsa erbjuder foodtrucken; banken lånar vid köpet av vinbaren).
    unlocked: { sv: 'Nu har du visat vad du kan, och du kan börja satsa.', en: 'Now you have shown what you can do, and you can start to invest.' },
    steps: {
      practice: {
        // Fallback (focus null/undefined): Åsa nämner alla platser i Måltidens hus
        // och vad de prövar. ORDER 400 Del 4.3 (Anders 2026-12-18).
        /* ORDER 408 Del 4 (Anders 2026-12-26) — Åsas kanoniska formulering
         * enligt ORDER 400: paviljongerna grupperade efter kunskapsform
         * (Veta/Göra/Bedöma), inte efter "teori/hantverk/omdöme". */
        sv: 'Välkommen till Grythyttan. Jag sitter högst upp i Måltidens hus och följer dig i dag. Ingen lämnar över en verksamhet förrän du har visat vad du kan, så vi börjar med att öva. Öppna Måltidens hus — Måltidsbiblioteket och Gastronomiska teatern för att veta, Metodköket och Stensöta för att göra, Kalastorget för att bedöma. Inget står på spel.',
        en: "Welcome to Grythyttan. I sit at the top of the House of the Meal and I'll be with you today. No one will hand you a business until you have shown what you can do, so we start by practising. Open the House of the Meal — Måltidsbiblioteket and Gastronomiska teatern for knowing, Metodköket and Stensöta for doing, Kalastorget for judging. Nothing is at stake."
      },
      exam: {
        sv: 'Bra. Nu inträdesprovet i samma paviljong: åtta frågor, och sex rätt ger brons. Går det inte, gör om det. I dag räknas besöken inte bland dagens val.',
        en: "Good. Now the entrance exam in the same pavilion: eight questions, and six correct answers earn bronze. If it doesn't work, try again. Today the visits don't use up any of today's choices."
      },
      // ORDER 313 §2 — Åsas replik när första provet är klarat.
      // ORDER 315b — foodtrucken (ORDRAR_314-316_D7.md, ORDER 315 Flödet punkt 2).
      bank: {
        sv: 'Du har klarat inträdet. Det står en foodtruck ledig vid Torget. Den är din, om du vill.',
        en: "You have passed the entrance exam. There is a food truck free on the square. It is yours, if you want it."
      }
    },
    // ORDER 400 Del 4.3 (Anders 2026-12-18, beslut avsnitt 5) — Åsas råd
    // efter inriktning. Kock/måltidskreatör → Metodköket. Sommelier → Stensöta.
    // Har spelaren inte valt: `steps.practice` (ovan) nämner alla platser.
    practiceByFocus: {
      kock: {
        sv: 'Välkommen till Grythyttan. Jag sitter högst upp i Måltidens hus och följer dig i dag. Ingen lämnar över en verksamhet förrän du har visat vad du kan, så vi börjar med att öva. Öppna Måltidens hus och öva i Metodköket, där kockarna håller till. Inget står på spel.',
        en: "Welcome to Grythyttan. I sit at the top of the House of the Meal and I'll be with you today. No one will hand you a business until you have shown what you can do, so we start by practising. Open the House of the Meal and practise in Metodköket, where the chefs are. Nothing is at stake."
      },
      maltidskreator: {
        sv: 'Välkommen till Grythyttan. Jag sitter högst upp i Måltidens hus och följer dig i dag. Ingen lämnar över en verksamhet förrän du har visat vad du kan, så vi börjar med att öva. Öppna Måltidens hus och öva i Metodköket, där måltidskreatörerna håller till. Inget står på spel.',
        en: "Welcome to Grythyttan. I sit at the top of the House of the Meal and I'll be with you today. No one will hand you a business until you have shown what you can do, so we start by practising. Open the House of the Meal and practise in Metodköket, where the meal creators are. Nothing is at stake."
      },
      sommelier: {
        sv: 'Välkommen till Grythyttan. Jag sitter högst upp i Måltidens hus och följer dig i dag. Ingen lämnar över en verksamhet förrän du har visat vad du kan, så vi börjar med att öva. Öppna Måltidens hus och öva i Stensöta, där sommelierna håller till. Inget står på spel.',
        en: "Welcome to Grythyttan. I sit at the top of the House of the Meal and I'll be with you today. No one will hand you a business until you have shown what you can do, so we start by practising. Open the House of the Meal and practise in Stensöta, where the sommeliers are. Nothing is at stake."
      }
    },
    farewell: {
      sv: 'Nu är den din. I kväll öppnar du för första gången. Den här veckan kommer färre gäster än vanligt, så du hinner lära dig rummet. Jag finns på Campus om det går illa.',
      en: "Now it's yours. Tonight you open for the first time. This week fewer guests than usual will come, so you have time to learn the room. I'm at Campus if things go badly."
    },
    farewellClose: { sv: 'Tack', en: 'Thank you' },
    classesIndefinite: {
      vinbar: { sv: 'en vinbar', en: 'a wine bar' },
      foodtruck: { sv: 'en food truck', en: 'a food truck' },
      restaurang: { sv: 'en restaurang', en: 'a restaurant' },
      olkrog: { sv: 'en ölkrog', en: 'a brewpub' },
      gastgiveri: { sv: 'ett gästgiveri', en: 'an inn' },
      nattklubb: { sv: 'en nattklubb', en: 'a nightclub' }
    },
    chooseFirst: { sv: (cls: string) => `Öppna ${cls}`, en: (cls: string) => `Open ${cls}` },
    // ORDER 350M (fynd 19) — foodtrucken får inget lån (truckPrice: 'Ingen insats och inget lån');
    // texten här använde dock "Banken lånar ut till ...". Ändrat till neutral ägarfras.
    nameBody: {
      sv: (cls: string) => `Din ${cls} står vid torget. Vad ska den heta?`,
      en: (cls: string) => `Your ${cls} stands by the square. What should it be called?`
    },
    // ORDER 360E §4 — vid namngivningen står köket: "Din foodtruck: svensk grill".
    nameBodyTruck: {
      sv: (cuisine: string) => `Din foodtruck: ${cuisine}. Den står vid Torget. Vad ska den heta?`,
      en: (cuisine: string) => `Your food truck: ${cuisine}. It stands by Torget. What should it be called?`
    },
    namePlaceholder: { sv: 'Verksamhetens namn', en: 'Name of the business' },
    endContinue: { sv: 'Fortsätt', en: 'Continue' }
  },
  // ORDER 385 (Anders 2026-12-14, D14a) — startsida, morgonen och kartan över vägen.
  // Alla belopp fyller spelet ur balance.ts/businessValue; {cost}, {have}, {value},
  // {loss}, {medals} får aldrig synas som platshållare för spelaren.
  d14a: {
    start: {
      kicker: { sv: 'Grythyttan · en säsong', en: 'Grythyttan · one season' },
      enter: { sv: 'Börja säsongen', en: 'Start the season' },
      continueLabel: { sv: 'Fortsätt', en: 'Continue' },
      about: { sv: 'Om spelets kunskapsgrund', en: 'About the knowledge behind the game' },
      draft: { sv: 'Utkast · texten väntar på godkännande', en: 'Draft · the text awaits approval' },
      modesHeading: { sv: 'Spellägen', en: 'Game modes' },
      modeByn: { sv: 'Spela mot byn', en: 'Play against the village' },
      modeKampanj: { sv: 'Kampanj', en: 'Campaign' },
      modeOnline: { sv: 'Online', en: 'Online' },
      modeOpen: { sv: 'Öppet', en: 'Open' },
      modeSoon: { sv: 'Kommer', en: 'Coming' }
    },
    // ORDER 400 Del 3 (Anders 2026-12-18) — vetaLine/goraLine/bedomaLine
    // speglar nu beslutets beskrivningar (TABLE.treSattAttKunna). Konkreta
    // vin-exempel flyttade tills Design levererar start-kortet (D18).
    forms: {
      heading: { sv: 'Vad spelet är', en: 'What the game is' },
      intro: { sv: 'Tre sätt att kunna, som en krögare behöver varje kväll:', en: 'Three ways of knowing that a restaurateur needs every evening:' },
      vetaLine: {
        sv: 'Du förstår, kan förklara och resonera, även om du inte har gjort det själv.',
        en: 'You understand, can explain and reason, even if you have not done it yourself.'
      },
      goraLine: {
        sv: 'Du kan utföra det i ditt yrke, med händer och sinnen, så att det håller varje gång.',
        en: 'You can perform it in your craft, with hands and senses, so it holds every time.'
      },
      bedomaLine: {
        sv: 'I den konkreta situationen väger du samman det du vet och kan, och fattar ett klokt beslut. Här sätts omdömet på prov.',
        en: 'In the concrete situation you weigh together what you know and can do, and reach a wise decision. Here judgement is put to the test.'
      }
    },
    // Morgonen: målraden ovanför dagens val. Belopp fylls från sim/economy.ts
    // (upgradeDepositSek, weeklyTargetSek, sim.cash) och businessValue(state).
    goal: {
      row: {
        sv: (next: string, cost: string, have: string, value: string) =>
          `Nästa: ${next} · ${cost} kr · du har ${have} kr · värdet på din verksamhet är ${value} kr`,
        en: (next: string, cost: string, have: string, value: string) =>
          `Next: ${next} · SEK ${cost} · you have SEK ${have} · your business is worth SEK ${value}`
      },
      // ORDER 388 F §4 (Anders 2026-12-18) — stegets pris + banken + kassa + värde.
      // "Vinbaren: 72 000 kr · banken lånar 36 000 kr · du har 21 300 kr ·
      //  din foodtruck är värd 9 800 kr · kvar: 4 900 kr"
      rowWithBank: {
        sv: (next: string, price: string, bank: string, have: string, value: string) =>
          `${next}: ${price} kr · banken lånar ${bank} kr · du har ${have} kr · din foodtruck är värd ${value} kr`,
        en: (next: string, price: string, bank: string, have: string, value: string) =>
          `${next}: SEK ${price} · the bank lends SEK ${bank} · you have SEK ${have} · your food truck is worth SEK ${value}`
      },
      // Samma rad utan {cost}-värde när spelaren är på stjärnans sista steg.
      // ORDER 413 tillägg (Anders 2026-12-28) — tre fall för slutet av stegen:
      //   atStar       : spelaren ÄR vid stjärnkrogen (soigne) — gratulation.
      //   nextTbd      : nästa steg finns i D22-kartan (restaurang/stjärnkrog)
      //                  men kraven är null (FLAGGAD i LADDER) — "kommer senare".
      //   outsideLadder: spelaren har en businessClass som inte ligger i stegen
      //                  (t.ex. ölkrog, gästgiveri) — tekniskt "mål-okänt".
      // Tidigare visades "Du är vid stjärnan" för ALLA dessa tre fall, också
      // för en bistro-spelare som bara är på steg 3 av 5.
      final: {
        sv: (have: string, value: string) => `Du är vid stjärnan · du har ${have} kr · värdet på din verksamhet är ${value} kr`,
        en: (have: string, value: string) => `You are at the star · you have SEK ${have} · your business is worth SEK ${value}`
      },
      nextTbd: {
        sv: (currentName: string, nextName: string, have: string, value: string) =>
          `Du driver ${currentName} · nästa steg är ${nextName} (krav kommer senare) · du har ${have} kr · värdet på din verksamhet är ${value} kr`,
        en: (currentName: string, nextName: string, have: string, value: string) =>
          `You run ${currentName} · next step is ${nextName} (requirements coming later) · you have SEK ${have} · your business is worth SEK ${value}`
      },
      // ORDER 386 v12 (Anders 2026-12-14) — "Kvar"-raden under målraden:
      // cost − have − value = det som saknas för att nå nästa steg.
      left: {
        sv: (left: string) => `Kvar: ${left} kr`,
        en: (left: string) => `Left: SEK ${left}`
      },
      done: { sv: 'Du kan ta steget', en: 'You can step up' }
    },
    // Kartan över vägen: nycklar för Kunskapsvägen (med medalj) och Genvägen
    // (utan). Reglerna ligger i progressionRules.ts.
    map: {
      title: { sv: 'Vägen mot stjärnan', en: 'The road to the star' },
      sub: { sv: 'Det du kan nu syns fullt ut. Nästa steg står i skuggan med sitt krav. Längre fram vet ingen än.', en: 'What you can do now is shown in full. The next step stands in shadow with its requirement. Beyond that, nobody knows yet.' },
      knowledge: { sv: 'Kunskapsvägen', en: 'The knowledge road' },
      knowledgeLine: { sv: 'Klara bronsprovet: större lån, fler val på hjulet och en bättre plats.', en: 'Pass the bronze exam: a bigger loan, more choices on the wheel and a better pitch.' },
      shortcut: { sv: 'Genvägen', en: 'The shortcut' },
      shortcutLine: { sv: 'Starta utan medalj: ett litet lån, hjulet avgör köket och platsen blir sämre.', en: 'Start without a medal: a small loan, the wheel decides the cuisine and the pitch is worse.' },
      here: { sv: 'Du är här', en: 'You are here' },
      truck: { sv: 'Foodtruck', en: 'Food truck' },
      vinbar: { sv: 'Vinbar', en: 'Wine bar' },
      bistro: { sv: 'Bistro', en: 'Bistro' },
      unknown: { sv: '?', en: '?' },
      unknownLine: { sv: 'Okänt än', en: 'Unknown yet' },
      yours: { sv: 'Din verksamhet', en: 'Your business' },
      nextStep: { sv: 'Nästa steg', en: 'Next step' },
      close: { sv: 'Tillbaka till dagens val', en: 'Back to today\'s choices' },
      toolsHeading: { sv: 'Längs vägen', en: 'Along the way' },
      // "Kräver {medals} och {cost} kr" — sim fyller båda; vid saknad data står strängen "snart"
      req: {
        sv: (medals: string, cost: string) => `Kräver ${medals} och ${cost} kr`,
        en: (medals: string, cost: string) => `Requires ${medals} and SEK ${cost}`
      },
      starTarget: { sv: 'Stjärnan', en: 'The star' }
    },
    // Morgonen: strängar för "Före provet"-läget (A1).
    beforeExam: {
      title: { sv: 'Före inträdesprovet', en: 'Before the entrance exam' },
      line: { sv: 'Du har ingen verksamhet än. Öva i Måltidens hus, gör inträdesprovet, eller ta genvägen och starta utan medalj.', en: 'You have no business yet. Practise in Måltidens Hus, sit the entrance exam, or take the shortcut and start without a medal.' },
      bankBefore: { sv: 'Banken lånar ut när du har klarat inträdesprovet. Utan medalj blir lånet mindre.', en: 'The bank lends once you have passed the entrance exam. Without a medal the loan is smaller.' }
    },
    // Morgonen: förlustkväll.
    loss: {
      line: {
        sv: (loss: string) => `Gårdagen gick med förlust: ${loss} kr`,
        en: (loss: string) => `Yesterday ran at a loss: SEK ${loss}`
      },
      body: { sv: 'Du kan skala ner kvällen för att hålla kostnaderna nere medan du hämtar dig.', en: 'You can scale down tonight to keep costs down while you recover.' }
    }
  },
  // ORDER 412 Del 8 (Anders 2026-12-27, D22) — Vägen mot stjärnan, version 2.
  // Ersätter D15 C2. Tecknad karta med Måltidens hus på sjöns östra strand, fem
  // steg (foodtruck → vinbar → bistro → restaurang → stjärnkrog) med egna hus,
  // Kunskapsvägen (guld) och Genvägen (prickad) som båda slutar vid foodtrucken.
  // Kraven hämtas ur sim/balance.ts LADDER.requirements (vinbar, bistro); belopp
  // för restaurang/stjärnkrog är exempel — FLAGGADE tills orderstegen finns i spelet.
  d22: {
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
    // {medals} och {amount} fylls i av spelet; för foodtrucken står villkoren vid stigarna.
    // ORDER 412 Del 9 — stegen utan krav (restaurang, stjärnkrog) visar
    // "Krav kommer senare" tills Anders bestämmer dem (FLAGGAD i LADDER).
    req: {
      foodtruck: { sv: 'Via kunskapsvägen eller genvägen', en: 'By the road of knowledge or the shortcut' },
      withMedalsAndAmount: {
        sv: (medals: string, amount: string) => `Kräver ${medals} och ${amount}`,
        en: (medals: string, amount: string) => `Requires ${medals} and ${amount}`
      },
      pending: { sv: 'Krav kommer senare', en: 'Requirements coming later' }
    }
  },
  // ORDER 386 (Anders 2026-12-14, D15) — resan uppåt. C1 menyraden, C2 kartan,
  // C3 målraden och verksamhetskorten med bankens tre val, C4 lyckohjulet,
  // C6 Byn i kväll, C7 kunskapsformerna + Om kunskapsgrunden, C8 kvällens prov.
  // Alla belopp kommer från balance.ts/businessValue — inga {cost}-platshållare
  // syns för spelaren.
  d15: {
    // C1 menyraden — fasta raden med fem knappar
    rail: {
      karta: { sv: 'Kartan', en: 'Map' },
      hus: { sv: 'Måltidens hus', en: 'Måltidens Hus' },
      verk: { sv: 'Din verksamhet', en: 'Your business' },
      byn: { sv: 'Byn', en: 'Village' },
      port: { sv: 'Portfolion', en: 'Portfolio' },
      close: { sv: 'Stäng', en: 'Close' },
      hint: { sv: 'En panel i taget. Ett nytt val ersätter den öppna, och Stäng tar dig tillbaka till kvällen.', en: 'One panel at a time. A new choice replaces the open one, and Close takes you back to the evening.' }
    },
    // ORDER 386 (Anders 2026-12-14, D15 §C2) — Kartan i tecknad form.
    // Måltidens hus vid sjön, Kunskapsvägen (guld), Genvägen (prickad),
    // foodtrucken, vinbaren och stjärnan bakom bergen.
    map: {
      title: { sv: 'Vägen mot stjärnan', en: 'The road to the star' },
      hus: { sv: 'Måltidens hus', en: 'Måltidens Hus' },
      star: { sv: 'Stjärnkrogen', en: 'The starred restaurant' },
      know: { sv: 'Kunskapsvägen', en: 'The knowledge road' },
      knowLine: { sv: 'Bronsprovet · större lån · fler val på hjulet · bättre plats', en: 'Bronze exam · bigger loan · more choices on the wheel · better pitch' },
      shortcut: { sv: 'Genvägen', en: 'The shortcut' },
      shortcutLine: { sv: 'Utan medalj · litet lån · hjulet avgör · sämre plats', en: 'No medal · small loan · the wheel decides · worse pitch' },
      youHere: { sv: 'Du är här', en: 'You are here' }
    },
    // ORDER 386 (Anders 2026-12-14, D15 §C3 forts.) — Din verksamhet-panelen
    // med fyra flikar: Värde och nästa steg, Laget, Platsen, Utrustningen.
    verk: {
      title: { sv: 'Din verksamhet', en: 'Your business' },
      tabValue: { sv: 'Värde och nästa steg', en: 'Value and the next step' },
      tabTeam: { sv: 'Laget', en: 'The team' },
      tabPlace: { sv: 'Platsen', en: 'The pitch' },
      tabEquip: { sv: 'Utrustningen', en: 'Equipment' },
      valueHeading: { sv: 'Din verksamhet, nästa steg och det som ligger efter', en: 'Your business, the next step and what lies beyond' },
      teamHeading: { sv: 'Laget', en: 'The team' },
      teamLine: { sv: 'Besättningen vid luckan, och de som ringats in. Hela panelen finns under morgonens rum.', en: 'The crew at the hatch and those called in. The full panel is under the morning room.' },
      placeHeading: { sv: 'Platsen', en: 'The pitch' },
      placeLine: { sv: 'Spelarens plats i byn och de övriga valen. Platserna visas i Byn-panelen.', en: 'Your pitch in the village and the other choices. The pitches are shown in the Village panel.' },
      equipHeading: { sv: 'Utrustningen', en: 'Equipment' },
      equipLine: { sv: 'Inredning och tillägg som spelet skaffar fram när de köps.', en: 'Fittings and add-ons that appear when bought.' }
    },
    // C3 korten (Monopol-stil per verksamhetsklass)
    card: {
      price: { sv: 'Pris', en: 'Price' },
      fixed: { sv: 'Fasta kostnader per vecka', en: 'Fixed costs per week' },
      seats: { sv: 'Platser', en: 'Seats' },
      income: { sv: 'Möjlig intäkt per kväll', en: 'Possible takings per evening' },
      req: { sv: 'Kräver', en: 'Requires' },
      owned: { sv: 'Din', en: 'Yours' },
      next: { sv: 'Nästa steg', en: 'Next step' },
      hidden: { sv: 'Syns när vinbaren är din', en: 'Revealed once the wine bar is yours' },
      valueRule: {
        sv: (mult: string) => `Värdet = utrustning och lager + snittvinsten de sju senaste kvällarna × ${mult}`,
        en: (mult: string) => `Value = equipment and stock + average profit over the last seven evenings × ${mult}`
      },
      mult: {
        sv: (min: string, max: string) => `Multipeln (${min}–${max}) följer rykte, kunskapsmognad, lagets trivsel och hållbarhet.`,
        en: (min: string, max: string) => `The multiple (${min}–${max}) follows reputation, knowledge maturity, team wellbeing and sustainability.`
      }
    },
    // C3 bankens tre val
    bank: {
      title: { sv: 'Banken efter veckan', en: 'The bank after the week' },
      sell: { sv: 'Sälj och ta steget', en: 'Sell and step up' },
      sellSub: { sv: 'Värdet och kassan räcker', en: 'Value and cash are enough' },
      // ORDER 386 v12 (Anders 2026-12-14) — när kassa + värde inte räcker:
      // visa vad som saknas.
      sellMissing: {
        sv: (missing: string) => `${missing} kr kvar innan steget räcker`,
        en: (missing: string) => `SEK ${missing} short of taking the step`
      },
      loan: { sv: 'Låna', en: 'Borrow' },
      loanSub: {
        sv: (loan: string) => `Lån upp till ${loan} kr`,
        en: (loan: string) => `Loan up to SEK ${loan}`
      },
      wait: { sv: 'Vänta en vecka', en: 'Wait a week' },
      waitSub: { sv: 'Bygg värdet en vecka till', en: 'Build value one more week' }
    },
    // C4 lyckohjulet
    wheel: {
      title: { sv: 'Lyckohjulet', en: 'The wheel' },
      landed: { sv: 'Hjulet stannade på', en: 'The wheel stopped at' },
      soon: { sv: 'kommer', en: 'coming' },
      take: { sv: 'Ta köket', en: 'Take the cuisine' },
      again: { sv: 'Snurra igen', en: 'Spin again' },
      modeDecide: { sv: 'Hjulet avgör', en: 'The wheel decides' },
      modeTwo: { sv: 'Snurra igen eller välj mellan två', en: 'Spin again or choose between two' },
      modeFree: { sv: 'Välj fritt', en: 'Choose freely' },
      modeNote: { sv: 'Valfriheten följer medaljerna och provresultatet.', en: 'The freedom follows your medals and exam result.' },
      // ORDER 401 Del 3 — D18 bild 11-13: tre lägen (vila/snurrar/resultat).
      spinStart: { sv: 'Snurra hjulet', en: 'Spin the wheel' },
      spinning: { sv: 'Hjulet snurrar …', en: 'The wheel is spinning …' },
      centerIdle: { sv: 'Snurra', en: 'Spin' },
      pickThis: { sv: (name: string) => `Välj ${name}`, en: (name: string) => `Choose ${name}` },
      spinOnceMore: { sv: 'Snurra en gång till', en: 'Spin one more time' }
    },
    // C6 Byn i kväll — panelen uppe till höger med gäst/intäkt/dricks/betyg per krog
    byn: {
      title: { sv: 'Byn i kväll', en: 'The village tonight' },
      live: { sv: 'uppdateras under kvällen', en: 'updates during the evening' },
      guests: { sv: 'Gäster', en: 'Guests' },
      take: { sv: 'Intäkt ≈', en: 'Takings ≈' },
      tips: { sv: 'Dricks', en: 'Tips' },
      rating: { sv: 'Betyg', en: 'Rating' },
      you: { sv: 'Du', en: 'You' },
      note: { sv: 'Dricksen följer servicens kvalitet, hos dig och hos de andra.', en: 'Tips follow the quality of service, yours and theirs.' }
    },
    // C7 kunskapsformerna — tre kort med ikon + mening + exempel.
    // ORDER 400 Del 3 — texten ska matcha TABLE.treSattAttKunna (beslut 2026-12-18).
    forms: {
      title: { sv: 'Tre sätt att kunna', en: 'Three ways of knowing' },
      vetaLine: {
        sv: 'Du förstår, kan förklara och resonera, även om du inte har gjort det själv.',
        en: 'You understand, can explain and reason, even if you have not done it yourself.'
      },
      goraLine: {
        sv: 'Du kan utföra det i ditt yrke, med händer och sinnen, så att det håller varje gång.',
        en: 'You can perform it in your craft, with hands and senses, so it holds every time.'
      },
      bedomaLine: {
        sv: 'I den konkreta situationen väger du samman det du vet och kan, och fattar ett klokt beslut. Här sätts omdömet på prov.',
        en: 'In the concrete situation you weigh together what you know and can do, and reach a wise decision. Here judgement is put to the test.'
      },
      vetaEx: { sv: 'I spelet: du vet att Barolo behöver ett stort glas och varför.', en: 'In the game: you know Barolo needs a large glass, and why.' },
      goraEx: { sv: 'I spelet: du dekanterar och slutar hälla när fällningen når halsen.', en: 'In the game: you decant and stop pouring when the sediment reaches the neck.' },
      bedomaEx: { sv: 'I spelet: gästen vill ha bord fast det är fullt, och du hittar en väg.', en: 'In the game: the guest wants a table though you are full, and you find a way.' },
      more: { sv: 'Om spelets kunskapsgrund', en: 'About the knowledge behind the game' }
    },
    // C7 "Om kunskapsgrunden" — fyra avsnitt
    about: {
      title: { sv: 'Om spelets kunskapsgrund', en: 'About the knowledge behind the game' },
      draft: { sv: 'Utkast · texten väntar på godkännande', en: 'Draft · the text awaits approval' },
      back: { sv: 'Tillbaka till spelet', en: 'Back to the game' },
      h1: { sv: 'Tre sätt att kunna', en: 'Three ways of knowing' },
      // ORDER 400 Del 3 — p1 använder beslutets rubriker (Att kunna teoretiskt /
      // i kroppen / i stunden) via TABLE.treSattAttKunna.
      p1: {
        sv: 'Spelet bygger på tre sätt att kunna: Veta (epistêmê) — att kunna teoretiskt. Göra (technê) — att kunna i kroppen. Bedöma (phronêsis) — att kunna i stunden.',
        en: 'The game builds on three ways of knowing: Know (epistêmê) — to know in theory. Do (technê) — to know in the body. Judge (phronêsis) — to know in the moment.'
      },
      h2: { sv: 'Det dubbla greppet', en: 'The double grip' },
      p2: { sv: 'En situation är klarad med helt grepp när både analysen och upplevelsen håller: du förstår vad som händer och gästen får det hon behöver. Håller bara det ena är greppet halvt.', en: 'A situation is handled with a full grip when both the analysis and the experience hold: you understand what is happening and the guest gets what she needs. If only one holds, the grip is half.' },
      h3: { sv: 'Hur spelet använder modellen', en: 'How the game uses the model' },
      p3: { sv: 'Proven i Måltidens hus prövar framför allt Veta och Göra. Kvällen prövar Bedöma, och varje svar i portfolion visar vilken form det byggde på.', en: 'The exams in Måltidens Hus mainly test Know and Do. The evening tests Judge, and every answer in the portfolio shows which form it built on.' },
      h4: { sv: 'Referenser', en: 'References' },
      // ORDER 400 Del 6.5 (Anders 2026-12-18) — namnen på verkliga personer
      // borttagna. r1 kvar (antiken, inte en nutida person). Övriga rader
      // är platshållare tills Anders text landar.
      r1: { sv: 'Aristoteles, Nikomachiska etiken, bok VI.', en: 'Aristotle, Nicomachean Ethics, Book VI.' },
      r2: { sv: '[Anders text: referens 2]', en: '[Anders text: reference 2]' },
      r3: { sv: '[Anders text: referens 3]', en: '[Anders text: reference 3]' },
      r4: { sv: '[Anders text: referens 4]', en: '[Anders text: reference 4]' },
      r5: { sv: '[Anders text: referens 5]', en: '[Anders text: reference 5]' }
    },
    // C8 kvällens prov — bandet överst med orsaken och strålkastaren
    test: {
      kicker: { sv: 'Kvällens prov', en: 'Tonight\'s test' },
      // orsak-nycklar: läses från sim-signaler (hygien/rykte/väder/personal)
      whyRep: { sv: 'Ryktet har stigit i veckan', en: 'Your reputation rose this week' },
      whyHygiene: { sv: 'Sophöjningen igår', en: 'Yesterday\'s waste fee' },
      whyStaff: { sv: 'Laget är inte fullt tränat', en: 'The team is not fully trained' },
      whyLate: { sv: 'Säsongens sista veckor', en: 'The season\'s last weeks' }
    }
  },
  // ORDER 387 (Anders 2026-12-14, D14b) — från medalj till foodtruck och förberedelsen
  // av kvällen (ORDER D14 avsnitt 3–4). Strängarna från Designs d14bStrings.js,
  // förbundna med spelets data (balance.ts, sim) för löften om platshållare.
  d14b: {
    medal: {
      kicker: { sv: 'Inträdesprovet · Måltidens hus', en: 'Entrance exam · Måltidens Hus' },
      bronze: { sv: 'Brons', en: 'Bronze' },
      score: { sv: (n: number, m: number) => `${n} av ${m} rätt`, en: (n: number, m: number) => `${n} of ${m} correct` },
      areas: { sv: 'Så gick det per område', en: 'How it went, area by area' },
      good: { sv: 'Gick bra', en: 'Went well' },
      weak: { sv: 'Öva mer', en: 'Practise more' },
      gives: { sv: 'Det här ger resultatet', en: 'What the result gives you' },
      loan: { sv: (loan: string) => `Banken lånar ut ${loan} kr`, en: (loan: string) => `The bank lends you SEK ${loan}` },
      wheel: { sv: (mode: string) => `Lyckohjulet: ${mode}`, en: (mode: string) => `The wheel: ${mode}` },
      pitch: { sv: 'Platsen: Torget', en: 'The pitch: Torget' },
      next: { sv: 'Du har klarat inträdet. En foodtruck står ledig vid Torget.', en: 'You have passed the entrance exam. A food truck stands free at Torget.' },
      take: { sv: 'Ta foodtrucken', en: 'Take the food truck' },
      practise: { sv: 'Öva mer i Måltidens hus', en: 'Practise more at Måltidens Hus' },
      nextStep: { sv: (medals: string, cost: string) => `Nästa steg: Vinbar · kräver ${medals} och ${cost} kr`, en: (medals: string, cost: string) => `Next step: wine bar · requires ${medals} and SEK ${cost}` }
    },
    area: {
      servering: { sv: 'Servering', en: 'Service' },
      vin: { sv: 'Vinkunskap', en: 'Wine knowledge' },
      temp: { sv: 'Temperatur', en: 'Temperature' },
      hygien: { sv: 'Hygien', en: 'Hygiene' },
      gast: { sv: 'Bemötande', en: 'Hospitality' }
    },
    // ORDER 400 Del 3 (Anders 2026-12-18) — grekiska orden följer
    // TABLE.treSattAttKunna (epistêmê/technê/phronêsis med circumflex).
    form: {
      veta: { sv: 'Veta', en: 'Know' },
      gora: { sv: 'Göra', en: 'Do' },
      bedoma: { sv: 'Bedöma', en: 'Judge' },
      vetaGr: { sv: '(epistêmê)', en: '(epistêmê)' },
      goraGr: { sv: '(technê)', en: '(technê)' },
      bedomaGr: { sv: '(phronêsis)', en: '(phronêsis)' }
    },
    name: {
      line1: { sv: (cuisine: string) => `Din foodtruck: ${cuisine}.`, en: (cuisine: string) => `Your food truck: ${cuisine}.` },
      line2: { sv: 'Den står vid Torget.', en: 'It stands at Torget.' },
      q: { sv: 'Vad ska den heta?', en: 'What shall it be called?' },
      placeholder: { sv: 'Skriv ett namn', en: 'Type a name' },
      ideas: { sv: 'Förslag', en: 'Ideas' },
      sign: { sv: 'Så här ser skylten ut', en: 'This is how the sign looks' },
      ok: { sv: 'Det blir namnet', en: 'That\'s the name' },
      note: { sv: 'Namnet står på skylten, i Byn i kväll och i Grythyttans Dagblad.', en: 'The name appears on the sign, in The village tonight and in Grythyttan Daily.' }
    },
    prep: {
      title: { sv: 'Förbered kvällen', en: 'Prepare the evening' },
      tabLager: { sv: 'Lagret', en: 'Stock' },
      tabInkop: { sv: 'Inköp', en: 'Buying in' },
      tabPris: { sv: 'Priset', en: 'Prices' },
      tabMeny: { sv: 'Meny och satsningar', en: 'Menu and ventures' },
      tabPlats: { sv: 'Platsen', en: 'The pitch' },
      cash: { sv: 'Kassan', en: 'Cash' },
      spend: { sv: 'Kvällens kostnad hittills', en: 'Tonight\'s costs so far' },
      portions: { sv: 'Räcker till', en: 'Enough for' },
      portionsN: { sv: (n: number) => `≈ ${n} portioner`, en: (n: number) => `≈ ${n} portions` },
      expected: { sv: 'Väntade gäster i kväll', en: 'Guests expected tonight' },
      open: { sv: 'Öppna för kvällen', en: 'Open for the evening' },
      openSub: { sv: (time: string) => `Luckan öppnar ${time}`, en: (time: string) => `The hatch opens at ${time}` },
      stockLeft: { sv: 'Kvar', en: 'Left' },
      stockKeeps: { sv: 'Håller', en: 'Keeps' },
      stockDays: { sv: (n: number) => `${n} dagar`, en: (n: number) => `${n} days` },
      stockDay1: { sv: 'i dag', en: 'today' },
      stockEnough: { sv: (n: number) => `räcker till ${n}`, en: (n: number) => `enough for ${n}` },
      stockShort: { sv: 'Det som tar slut först sätter gränsen för kvällen.', en: 'Whatever runs out first sets the limit for the evening.' },
      stockLimit: { sv: (item: string, n: number) => `${item} sätter gränsen: ≈ ${n} portioner`, en: (item: string, n: number) => `${item} sets the limit: ≈ ${n} portions` },
      buyBig: { sv: 'Storpack', en: 'Bulk pack' },
      buySmall: { sv: 'Småpack', en: 'Small pack' },
      buyEach: { sv: (p: string) => `${p} kr/st`, en: (p: string) => `SEK ${p} each` },
      buyBigSub: { sv: 'Billigare per styck, för flera dagar', en: 'Cheaper each, for several days' },
      buySmallSub: { sv: 'Dyrare per styck, bara för i kväll', en: 'Dearer each, just for tonight' },
      buyTotal: { sv: 'Inköpet i dag', en: 'Today\'s purchase' },
      buyWaste: { sv: 'Det som inte säljs innan det blir för gammalt blir svinn.', en: 'Whatever isn\'t sold before it gets too old becomes waste.' },
      priceRange: { sv: (lo: string, hi: string) => `Spann ${lo}–${hi} kr`, en: (lo: string, hi: string) => `Range SEK ${lo}–${hi}` },
      priceRaw: { sv: 'Råvara', en: 'Ingredients' },
      priceMargin: { sv: 'Marginal', en: 'Margin' },
      priceRivals: { sv: 'Konkurrenterna i kväll', en: 'Competitors tonight' },
      priceYou: { sv: 'Du', en: 'You' },
      menuSlots: { sv: (n: number) => `Menyn i vagnen · ${n} platser`, en: (n: number) => `Menu in the van · ${n} places` },
      menuOpened: { sv: (medal: string) => `öppnad av ${medal}`, en: (medal: string) => `opened by ${medal}` },
      menuDraws: { sv: (group: string) => `lockar ${group}`, en: (group: string) => `draws ${group}` },
      venTitle: { sv: 'Satsningar i kväll', en: 'Ventures tonight' },
      venReq: { sv: (req: string) => `Kräver ${req}`, en: (req: string) => `Requires ${req}` },
      pitchPermit: { sv: (fee: string) => `Tillståndet ${fee} kr i veckan omfattar Torget`, en: (fee: string) => `The permit, SEK ${fee} a week, covers Torget` },
      pitchFee: { sv: (fee: string) => `${fee} kr för kvällen`, en: (fee: string) => `SEK ${fee} for the evening` },
      pitchIncluded: { sv: 'Ingår', en: 'Included' },
      pitchTonight: { sv: 'I kväll', en: 'Tonight' }
    }
  },
  // ORDER 390 (Anders 2026-12-16) — kylen, torrförrådet och korta datum.
  // ORDER 391A + ORDER 393 Del 4 (Anders 2026-12-17) — satsnings-panelen i
  // förberedelsen (D17 bild 01). Minimal funktionell panel, pixel-match D17
  // är flaggad som senare arbete.
  d17: {
    tab: { sv: 'Satsningar', en: 'Ventures' },
    heading: { sv: 'Satsa på kvällen', en: 'Bet on tonight' },
    cols: {
      small: { sv: 'Små', en: 'Small' },
      medium: { sv: 'Medelstora', en: 'Medium' },
      large: { sv: 'Stora', en: 'Large' }
    },
    marketing: {
      heading: { sv: 'Marknadsföring', en: 'Marketing' },
      sub: { sv: 'Fyra kanaler. Större belopp ger allt mindre.', en: 'Four channels. Bigger spending yields diminishing returns.' },
      channels: {
        posters: { sv: 'Affischer i byn', en: 'Posters in the village' },
        shortVideo: { sv: 'Korta videor', en: 'Short videos' },
        imageFeed: { sv: 'Bildflödet', en: 'Image feed' },
        dagbladet: { sv: 'Grythyttans Dagblad', en: 'Grythyttan Daily' }
      },
      spend: {
        sv: (sek: string) => `Spendera ${sek} kr`,
        en: (sek: string) => `Spend SEK ${sek}`
      },
      spendDone: {
        sv: (sek: string) => `Spenderat ${sek} kr i kväll`,
        en: (sek: string) => `Spent SEK ${sek} tonight`
      }
    },
    guestChef: {
      heading: { sv: 'Gästspel', en: 'Guest chef' },
      sub: { sv: 'Bokas tre kvällar framåt. Arvodet dras på gästspelskvällen.', en: 'Booked three evenings ahead. The fee is drawn on the guest chef night.' },
      bookCampus: {
        sv: (sek: string, day: number) => `Boka campus-gästkock till dag ${day} · ${sek} kr`,
        en: (sek: string, day: number) => `Book campus guest chef for day ${day} · SEK ${sek}`
      },
      bookStar: {
        sv: (sek: string, day: number) => `Boka stjärnkock till dag ${day} · ${sek} kr`,
        en: (sek: string, day: number) => `Book star chef for day ${day} · SEK ${sek}`
      },
      starLocked: {
        sv: (rep: string) => `Stjärnkock öppnas vid rykte ≥ ${rep}`,
        en: (rep: string) => `Star chef opens at reputation ≥ ${rep}`
      },
      booked: {
        sv: (name: string, day: number) => `Bokat: ${name} till dag ${day}`,
        en: (name: string, day: number) => `Booked: ${name} for day ${day}`
      },
      cancel: { sv: 'Avboka (halva arvodet)', en: 'Cancel (half fee)' }
    },
    noPrognosis: {
      sv: 'Kostnad visas. Följderna syns efteråt.',
      en: 'Cost shown. Consequences appear afterwards.'
    }
  },
  // Designs D16 (nexus-leverans-2026-12-16-d16-kylen-och-korta-datum).
  // BESLUT_SPELET_VARNAR_INTE: fakta i samma ton för alla varor.
  d16: {
    screens: {
      prep: { sv: 'Förbered kvällen', en: 'Prepare the evening' },
      kyl: { sv: 'Kylen och förrådet', en: 'Fridge and store' },
      offer: { sv: 'Erbjudandet', en: 'The offer' },
      bokslut: { sv: 'Bokslutet', en: 'The accounts' },
      historik: { sv: 'Historiken', en: 'History' }
    },
    items: {
      korv: { sv: 'Korv', en: 'Sausages' },
      brod: { sv: 'Bröd', en: 'Bread' },
      till: { sv: 'Tillbehör', en: 'Sides' }
    },
    state: {
      fresh: { sv: 'Färskt', en: 'Fresh' },
      tomorrow: { sv: 'Går ut i morgon', en: 'Expires tomorrow' },
      tonight: { sv: 'Går ut i kväll', en: 'Expires tonight' },
      shortDate: { sv: 'Kort datum', en: 'Short date' }
    },
    prep: {
      heading: { sv: 'Lagret', en: 'Stock' },
      enough: { sv: (n: number) => `Räcker till ${n} portioner`, en: (n: number) => `Enough for ${n} portions` },
      first: { sv: (v: string) => `${v} tar slut först`, en: (v: string) => `${v} run out first` },
      line: {
        tonight: { sv: (n: number) => `${n} går ut i kväll`, en: (n: number) => `${n} expire tonight` },
        tomorrow: { sv: (n: number) => `${n} går ut i morgon`, en: (n: number) => `${n} expire tomorrow` },
        week: { sv: 'håller veckan ut', en: 'keeps all week' },
        fresh: { sv: 'allt är färskt', en: 'all fresh' }
      },
      refill: { sv: 'Fyll på', en: 'Restock' },
      open: { sv: 'Öppna kylen och förrådet', en: 'Open the fridge and the store' },
      never: {
        sv: 'Behövs inte för att öppna. Spelet tar alltid det som går ut först.',
        en: 'Not needed to open. The game always uses what expires first.'
      }
    },
    kyl: {
      kicker: { sv: 'Kylen och torrförrådet', en: 'The fridge and the dry store' },
      back: { sv: 'Tillbaka till förberedelsen', en: 'Back to preparation' },
      again: { sv: 'Fyll på som i går', en: 'Restock as yesterday' },
      againSub: {
        sv: (korv: number, brod: number) => `korv ${korv} · bröd ${brod}`,
        en: (korv: number, brod: number) => `sausages ${korv} · bread ${brod}`
      },
      againLocked: { sv: 'Visas efter första veckan', en: 'Appears after the first week' },
      fridge: { sv: 'Kylen', en: 'The fridge' },
      dry: { sv: 'Torrförrådet', en: 'The dry store' },
      front: { sv: 'Längst fram · säljs först', en: 'At the front · sold first' },
      bought: { sv: (d: string) => `köpt ${d}`, en: (d: string) => `bought ${d}` },
      keeps: { sv: (n: number) => `håller ${n} kvällar`, en: (n: number) => `keeps ${n} evenings` },
      keeps1: { sv: 'håller 1 kväll', en: 'keeps 1 evening' },
      big: { sv: 'Storpack', en: 'Large pack' },
      small: { sv: 'Småpack', en: 'Small pack' },
      dairy: { sv: 'Mejeri', en: 'Dairy' },
      meat: { sv: 'Kött', en: 'Meat' },
      locked: {
        sv: 'Öppnas när menyn får en rätt som behöver det',
        en: 'Opens when the menu gets a dish that needs it'
      },
      rule: {
        sv: 'Spelet tar alltid det som går ut först. Det som står längst fram säljs först.',
        en: 'The game always uses what expires first. What stands at the front is sold first.'
      },
      empty: { sv: 'Tomt', en: 'Empty' },
      // ORDER 394 Del 2 (Anders 2026-12-17) — valet att slänga ett parti
      // (t.ex. gårdagens bröd). Slängt blir svinn med miljöavgift.
      discard: { sv: 'Slänga', en: 'Throw away' },
      discardFee: {
        sv: (n: number) => `Miljöavgift ${n} kr`,
        en: (n: number) => `Waste fee SEK ${n}`
      }
    },
    offer: {
      kicker: { sv: 'Erbjudande från leverantören', en: 'Offer from the supplier' },
      supplier: { sv: 'Hyttängens Chark', en: 'Hyttängens Chark' },
      when: {
        sv: (day: string) => `${day} morgon · gäller till 12.00`,
        en: (day: string) => `${day} morning · valid until 12.00`
      },
      title: { sv: 'Grillkorv med kort datum', en: 'Grilled sausages, short date' },
      amount: { sv: 'Mängd', en: 'Quantity' },
      amountN: { sv: (n: number) => `${n} st`, en: (n: number) => `${n} pcs` },
      price: { sv: 'Pris', en: 'Price' },
      priceV: {
        sv: (p: string) => `${p} kr/st`,
        en: (p: string) => `SEK ${p} each`
      },
      priceOrd: {
        sv: (p: string) => `ordinarie ${p} kr/st`,
        en: (p: string) => `normally SEK ${p} each`
      },
      off: {
        sv: (n: number) => `${n} % rabatt`,
        en: (n: number) => `${n} % off`
      },
      keeps: { sv: 'Håller', en: 'Keeps' },
      keepsV: { sv: '1 kväll', en: '1 evening' },
      keepsSub: { sv: 'går ut i kväll', en: 'expires tonight' },
      sold: { sv: 'Om partiet säljs', en: 'If the batch sells' },
      soldMargin: {
        sv: (d: string) => `Högre marginal · ${d} kr mer per portion`,
        en: (d: string) => `Higher margin · SEK ${d} more per portion`
      },
      soldEco: { sv: 'Räddad mat · ekologiskt +', en: 'Food saved · ecological +' },
      waste: { sv: 'Om det blir över', en: 'If some is left' },
      wasteFee: {
        sv: (f: string) => `Svinn · miljöavgift ${f} kr per portion`,
        en: (f: string) => `Waste · environmental fee SEK ${f} per portion`
      },
      wasteEco: { sv: 'Ekologiskt −', en: 'Ecological −' },
      skip: { sv: 'Avstå', en: 'Decline' },
      buy: {
        sv: (t: string) => `Köp partiet · ${t} kr`,
        en: (t: string) => `Buy the batch · SEK ${t}`
      },
      stays: {
        sv: 'Erbjudandet står kvar tills du har valt.',
        en: 'The offer stays until you choose.'
      }
    },
    bokslut: {
      shortDate: { sv: 'Kort datum', en: 'Short date' },
      shortDateSold: {
        sv: (a: number, b: number, e: string) => `${a} av ${b} sålda · räddad mat · ekologiskt +${e}`,
        en: (a: number, b: number, e: string) => `${a} of ${b} sold · food saved · ecological +${e}`
      },
      shortDateSoldSub: {
        sv: (p: string) => `Köpt i morse för ${p} kr/st. Gick åt före 21.00.`,
        en: (p: string) => `Bought this morning at SEK ${p} each. Gone before 21.00.`
      },
      shortDateWaste: {
        sv: (n: number, f: string, e: string) => `${n} slängda · miljöavgift ${f} kr · ekologiskt −${e}`,
        en: (n: number, f: string, e: string) => `${n} thrown away · environmental fee SEK ${f} · ecological −${e}`
      },
      shortDateWasteSub: {
        sv: (sold: number, waste: number, p: string) => `Köpt i morse för ${p} kr/st. ${sold} såldes, ${waste} gick ut vid stängning.`,
        en: (sold: number, waste: number, p: string) => `Bought this morning at SEK ${p} each. ${sold} sold, ${waste} expired at closing.`
      },
      kitchen: { sv: 'Köksprocent', en: 'Kitchen percentage' },
      kitchenSub: { sv: 'varor delat med intäkt', en: 'goods divided by income' },
      kitchenOver: { sv: 'över målet', en: 'above target' },
      kitchenUnder: { sv: 'under målet', en: 'under target' },
      fee: { sv: 'Miljöavgift · svinn', en: 'Environmental fee · waste' },
      stale: {
        sv: (n: number) => `${n} portioner med gårdagens bröd`,
        en: (n: number) => `${n} portions with yesterday's bread`
      }
    }
  },
  day: {
    // ORDER 043 v3 §2 — day-period player-facing text. Cycle-1 scope:
    // morning + afternoon are the two picker phases; lunch/dinner/
    // evening are running or transitional.
    morning: {
      heading: { sv: 'Morgon', en: 'Morning' },
      body: { sv: 'Öppna lunch eller hoppa över.', en: 'Open for lunch or skip it.' },
      openLunch: { sv: 'Öppna lunch', en: 'Open for lunch' },
      skipLunch: { sv: 'Hoppa över lunch', en: 'Skip lunch' }
    },
    afternoon: {
      heading: { sv: 'Eftermiddag', en: 'Afternoon' },
      body: { sv: 'Öppna middag.', en: 'Open for dinner.' },
      openDinner: { sv: 'Öppna middag', en: 'Open for dinner' }
    },
    minutesSuffix: { sv: 'min', en: 'min' }
  },
  // ORDER 400 Del 3 (Anders 2026-12-18) — Tre sätt att kunna, EN ENDA FÖRLAGA.
  // Enligt BESLUT_PROVSPEL_2026-12-18.md avsnitt 1. Används överallt i spelet
  // (inledningen, Åsa, Måltidens hus, banken, portfolion, bokslutet, frågekorten).
  // Engelska föreslagna översättningar — markera som förslag till Anders innan lansering.
  treSattAttKunna: {
    heading: { sv: 'Tre sätt att kunna', en: 'Three ways of knowing' },
    greekNote: { sv: 'De grekiska orden står i liten text.', en: 'The Greek words appear in small type.' },
    veta: {
      name: { sv: 'Veta', en: 'Know' },
      greek: { sv: 'epistêmê', en: 'epistêmê' },
      headline: { sv: 'Att kunna teoretiskt', en: 'To know in theory' },
      description: {
        sv: 'Du förstår, kan förklara och resonera, även om du inte har gjort det själv.',
        en: 'You understand, can explain and reason, even if you have not done it yourself.'
      }
    },
    gora: {
      name: { sv: 'Göra', en: 'Do' },
      greek: { sv: 'technê', en: 'technê' },
      headline: { sv: 'Att kunna i kroppen', en: 'To know in the body' },
      description: {
        sv: 'Du kan utföra det i ditt yrke, med händer och sinnen, så att det håller varje gång.',
        en: 'You can perform it in your craft, with hands and senses, so it holds every time.'
      }
    },
    bedoma: {
      name: { sv: 'Bedöma', en: 'Judge' },
      greek: { sv: 'phronêsis', en: 'phronêsis' },
      headline: { sv: 'Att kunna i stunden', en: 'To know in the moment' },
      description: {
        sv: 'I den konkreta situationen väger du samman det du vet och kan, och fattar ett klokt beslut. Här sätts omdömet på prov.',
        en: 'In the concrete situation you weigh together what you know and can do, and reach a wise decision. Here judgement is put to the test.'
      }
    }
  },
  // ORDER 263 (Nexus v1 etapp 1) — tiden och sparandet. Svenska enligt
  // speldesignen > Språk och målgrupp (CLAUDE.md regel 7, F9).
  calendar: {
    weekdays: {
      mon: { sv: 'Måndag', en: 'Monday' },
      tue: { sv: 'Tisdag', en: 'Tuesday' },
      wed: { sv: 'Onsdag', en: 'Wednesday' },
      thu: { sv: 'Torsdag', en: 'Thursday' },
      fri: { sv: 'Fredag', en: 'Friday' },
      sat: { sv: 'Lördag', en: 'Saturday' },
      sun: { sv: 'Söndag', en: 'Sunday' }
    },
    weekdaysShort: {
      mon: { sv: 'Mån', en: 'Mon' },
      tue: { sv: 'Tis', en: 'Tue' },
      wed: { sv: 'Ons', en: 'Wed' },
      thu: { sv: 'Tor', en: 'Thu' },
      fri: { sv: 'Fre', en: 'Fri' },
      sat: { sv: 'Lör', en: 'Sat' },
      sun: { sv: 'Sön', en: 'Sun' }
    },
    week: {
      // ORDER 400 Del 4.1 — ingen fast speltid. "av N" borttaget, argumentet
      // behålls i signaturen för bakåtkompabilitet (ignoreras).
      sv: (week: number, _weeks: number) => `Vecka ${week}`,
      en: (week: number, _weeks: number) => `Week ${week}`
    },
    weekShort: { sv: (week: number) => `v. ${week}`, en: (week: number) => `wk ${week}` },
    season: { sv: (season: number) => `Säsong ${season}`, en: (season: number) => `Season ${season}` },
    holidays: {
      midsommar: { sv: 'Midsommar', en: 'Midsummer' },
      grythyttedagarna: { sv: 'Grythyttedagarna', en: 'Grythyttan Days' },
      vinprovning: { sv: 'Vinprovning i Stensöta', en: 'Wine tasting in Stensöta' },
      kraftskiva: { sv: 'Kräftskiva', en: 'Crayfish party' }
    },
    holidayToday: { sv: (name: string) => `${name} i dag`, en: (name: string) => `${name} today` },
    holidayThisWeek: { sv: (name: string) => `${name} den här veckan`, en: (name: string) => `${name} this week` },
    phases: {
      morning: { sv: 'Morgon', en: 'Morning' },
      service: { sv: 'Service', en: 'Service' },
      evening: { sv: 'Kväll', en: 'Evening' }
    },
    closed: { sv: 'Stängt', en: 'Closed' }
  },
  morning: {
    heading: { sv: 'Morgon', en: 'Morning' },
    serviceDayBody: {
      sv: 'Gör dagens val och öppna för kvällen.',
      en: "Make today's choices and open for the evening."
    },
    sundayBody: {
      // ORDER 300 (Anders 2026-10-04): ordet "schemat" ersatt med dagens val.
      sv: 'Söndag. Krogen är stängd, och du har fyra val i dag.',
      en: 'Sunday. The restaurant is closed, and you have four choices today.'
    },
    // ORDER 300 §3 (Anders 2026-10-04): "Dagens val: 0 av 2".
    slots: {
      sv: (used: number, total: number) => `Dagens val: ${used} av ${total}`,
      en: (used: number, total: number) => `Today’s choices: ${used} of ${total}`
    },
    startService: { sv: 'Öppna för kvällen', en: 'Open for the evening' },
    closeSunday: { sv: 'Avsluta söndagen', en: 'End Sunday' },
    closeDay: { sv: 'Avsluta dagen utan service', en: 'End the day without service' },
    activitiesHeading: { sv: 'Satsningar i dag', en: 'Today’s initiatives' },
    weekly: { sv: 'en gång i veckan', en: 'once a week' }
  },
  // ORDER 264 (Nexus v1 etapp 2) — Måltidens hus, prov och kvällsquiz.
  knowledge: {
    houseButton: { sv: 'Måltidens hus', en: 'The House of the Meal' },
    houseHeading: { sv: 'Måltidens hus', en: 'The House of the Meal' },
    houseBody: {
      sv: 'Ett besök är ett av dagens val. Öva för att lära, gör prov för nästa medalj.',
      en: 'A visit is one of today’s choices. Practise to learn, take an exam for the next medal.'
    },
    close: { sv: 'Stäng', en: 'Close' },
    pavilions: {
      maltidbiblioteket: { sv: 'Måltidsbiblioteket', en: 'Måltidsbiblioteket' },
      kalastorget: { sv: 'Kalastorget', en: 'Kalastorget' },
      stensota: { sv: 'Stensöta', en: 'Stensöta' },
      metodkoket: { sv: 'Metodköket', en: 'Metodköket' },
      gastronomiskateatern: { sv: 'Gastronomiska Teatern', en: 'Gastronomiska Teatern' }
    },
    axes: {
      // ORDER 384A §11 (Anders 2026-12-11) — stavningen ska vara densamma överallt;
      // "phronesis" är den vedertagna svensk-internationella stavningen. Provspelet
      // 2026-12-11 fann "fronesis" här men "phronesis" på andra ställen.
      episteme: { sv: 'episteme', en: 'episteme' },
      techne: { sv: 'techne', en: 'techne' },
      phronesis: { sv: 'phronesis', en: 'phronesis' }
    },
    // ORDER 384A §9 + 384C (Anders 2026-12-11, A6) — spelets kortform av de tre
    // kunskapsformerna står först, de grekiska orden som underetikett. Spelaren
    // möter "Veta/Göra/Bedöma" i kunskapsstegen, provet och portföljen; hela
    // teorin flyttar till Om spelets kunskapsgrund.
    axesShort: {
      episteme: { sv: 'Veta', en: 'Know' },
      techne: { sv: 'Göra', en: 'Do' },
      phronesis: { sv: 'Bedöma', en: 'Judge' }
    },
    medals: {
      brons: { sv: 'brons', en: 'bronze' },
      silver: { sv: 'silver', en: 'silver' },
      guld: { sv: 'guld', en: 'gold' },
      platina: { sv: 'platina', en: 'platinum' }
    },
    noMedal: { sv: 'Ingen medalj ännu', en: 'No medal yet' },
    medalLine: { sv: (medal: string) => `Medalj: ${medal}`, en: (medal: string) => `Medal: ${medal}` },
    medalsHeading: { sv: 'Medaljer', en: 'Medals' },
    noMedalsYet: { sv: 'Inga medaljer ännu', en: 'No medals yet' },
    practice: { sv: 'Öva', en: 'Practise' },
    exam: { sv: (level: string) => `Prov: ${level}`, en: (level: string) => `Exam: ${level}` },
    examDone: { sv: 'Platina är taget', en: 'Platinum earned' },
    theatreLocked: {
      sv: 'Öppnas när du har silver i två paviljonger',
      en: 'Opens when you have silver in two pavilions'
    },
    noSlotsLeft: { sv: 'Dagens val är gjorda', en: "Today's choices are made" },
    // ORDER 350J — rubrik i vänsterspalten när frågan är ett förlopp (ordning-formatet).
    forloppKicker: { sv: 'Förlopp', en: 'Sequence' },
    // ORDER 350M — texter i OrdningCard (tidigare hårdkodade).
    ordning: {
      submit: { sv: 'Lämna in', en: 'Submit' },
      scoreLabel: { sv: 'Poäng', en: 'Score' },
      moveUp: { sv: 'Flytta upp', en: 'Move up' },
      moveDown: { sv: 'Flytta ner', en: 'Move down' },
      criticalWrong: {
        sv: 'Det kritiska steget ligger fel — hela uppgiften underkänd.',
        en: 'The critical step is in the wrong place — the whole task fails.'
      },
      // ORDER 360M §1 — tips som förklarar att man drar stegen (fungerar med mus eller tangentbord).
      dragHint: {
        sv: 'Dra stegen i rätt ordning. Tangentbord: Tab för att växla, Enter väljer och Enter igen släpper.',
        en: 'Drag the steps into the right order. Keyboard: Tab to focus, Enter picks and Enter drops.'
      },
      // ORDER 370B.3 (Anders 2026-12-09) — "Det kritiska steget får sitt eget utseende först när
      // svaret visas." Brickan står bredvid steget när det är rätt besvarat eller fel besvarat.
      criticalBadge: { sv: 'Kritiskt', en: 'Critical' }
    },
    // ORDER 377 §2 (Anders 2026-12-09, D14d) — Inspektionen i Metodköket.
    inspektion: {
      heading: { sv: 'Metodköket', en: 'Metodköket' },
      subheading: { sv: 'Inspektionen', en: 'The inspection' },
      hint: { sv: 'Klicka på det som är fel. Vad som ser rätt ut, låt vara.', en: 'Click what is wrong. Leave what looks right alone.' },
      stop: { sv: 'Lämna in', en: 'Submit' },
      close: { sv: 'Stäng', en: 'Close' },
      loading: { sv: 'Köket laddas …', en: 'Loading the kitchen …' },
      passed: { sv: 'Klarad inspektion.', en: 'Inspection passed.' },
      failed: { sv: 'Inte klarad.', en: 'Not passed.' },
      progress: {
        sv: (found: number, total: number) => `${found} av ${total} fel hittade`,
        en: (found: number, total: number) => `${found} of ${total} faults found`
      },
      summary: {
        sv: (found: number, total: number, score: number, max: number) =>
          `Du hittade ${found} av ${total} fel och fick ${score} av ${max} poäng.`,
        en: (found: number, total: number, score: number, max: number) =>
          `You found ${found} of ${total} faults and scored ${score} of ${max} points.`
      },
      luresClicked: {
        sv: (n: number) => n === 1 ? '− 2 poäng för ett klickat lockbete.' : `− ${n * 2} poäng för ${n} klickade lockbeten.`,
        en: (n: number) => n === 1 ? '− 2 points for clicking a lure.' : `− ${n * 2} points for clicking ${n} lures.`
      },
      enter: { sv: 'Inspektion', en: 'Inspection' }
    },
    // ORDER 377 (Anders 2026-12-09) — texter i BildvalCard. Namnen under bilderna visas först
    // efter svaret, så spelaren inte känner igen svaret på etiketten.
    bildval: {
      submit: { sv: 'Lämna in', en: 'Submit' },
      scoreLabel: { sv: 'Poäng', en: 'Score' },
      hintSingle: { sv: 'Välj den bild som stämmer.', en: 'Pick the image that matches.' },
      hintMulti: { sv: 'Välj alla bilder som stämmer.', en: 'Pick all images that match.' },
      correctBadge: { sv: 'Rätt', en: 'Correct' },
      wrongBadge: { sv: 'Fel', en: 'Wrong' },
      // D13b §4 (Anders 2026-12-08): "det som borde ha valts får en streckad grön kant med
      // 'Hörde också dit', eller 'Det rätta glaset' när frågan har ett svar."
      missedSingleBadge: { sv: 'Det rätta valet', en: 'The right pick' },
      missedMultiBadge: { sv: 'Hörde också dit', en: 'Belonged here too' }
    },
    askers: {
      kock: { sv: 'Kocken', en: 'The chef' },
      sommelier: { sv: 'Sommelieren', en: 'The sommelier' },
      gäst: { sv: 'Gästen', en: 'The guest' },
      värd: { sv: 'Värden', en: 'The host' },
      servitör: { sv: 'Servitören', en: 'The waiter' },
      lärling: { sv: 'Lärlingen', en: 'The apprentice' }
    },
    questionOf: {
      sv: (n: number, total: number) => `Fråga ${n} av ${total}`,
      en: (n: number, total: number) => `Question ${n} of ${total}`
    },
    right: { sv: 'Rätt.', en: 'Right.' },
    wrong: { sv: 'Inte riktigt.', en: 'Not quite.' },
    // ORDER 270 — provet på tid och referensen med förklaringen.
    timedOut: { sv: 'Tiden gick ut. Det räknas som fel.', en: 'Time ran out. It counts as wrong.' },
    secondsLeft: { sv: (sec: string) => `${sec} s`, en: (sec: string) => `${sec} s` },
    referenceLabel: { sv: 'Läs mer:', en: 'Read more:' },
    next: { sv: 'Nästa', en: 'Next' },
    seeResult: { sv: 'Se resultatet', en: 'See the result' },
    practiceResult: {
      sv: (correct: number, total: number) => `${correct} av ${total} rätt. Varje rätt svar gav en kredit.`,
      en: (correct: number, total: number) => `${correct} of ${total} right. Each right answer gave one credit.`
    },
    examPassed: {
      sv: (medal: string, pavilion: string, correct: number, total: number) =>
        `${correct} av ${total} rätt. Du har tagit ${medal} i ${pavilion}.`,
      en: (medal: string, pavilion: string, correct: number, total: number) =>
        `${correct} of ${total} right. You have taken ${medal} in ${pavilion}.`
    },
    examFailed: {
      sv: (correct: number, total: number, need: number) =>
        `${correct} av ${total} rätt. Det behövs ${need}. Ett nytt prov drar nya frågor.`,
      en: (correct: number, total: number, need: number) =>
        `${correct} of ${total} right. You need ${need}. A new exam draws new questions.`
    },
    back: { sv: 'Tillbaka', en: 'Back' },
    placeholderNote: {
      sv: 'Frågorna på den här nivån är tillfälliga tills de riktiga är skrivna.',
      en: 'The questions at this level are temporary until the real ones are written.'
    },
    nextQuestion: { sv: 'Nästa fråga', en: 'Next question' }
  },
  // ORDER 270 — kvällens lärdom ersätter quizen efter servicen.
  lesson: {
    heading: { sv: 'Kvällens lärdom', en: "Tonight's lesson" },
    eveningHeading: { sv: 'Kvällen', en: 'The evening' },
    intro: { sv: 'Det här gick fel i kväll, och varför.', en: 'This is what went wrong tonight, and why.' },
    none: {
      sv: 'Inga fel beslut i kväll. Varje situation höll hela vägen.',
      en: 'No wrong decisions tonight. Every situation held all the way.'
    },
    noIncidents: { sv: 'Kvällen hade inga händelser att lära av.', en: 'The evening had no incidents to learn from.' },
    // ORDER 270 — raketen föll på ett steg.
    fellOn: {
      sv: (step: string, question: string) => `${step}: ${question}`,
      en: (step: string, question: string) => `${step}: ${question}`
    },
    youChose: { sv: (label: string) => `Du valde: ${label}`, en: (label: string) => `You chose: ${label}` },
    staffDecided: {
      sv: (outcome: string) => `Du svarade inte, och personalen beslutade själv. ${outcome}`,
      en: (outcome: string) => `You did not answer, and the staff decided for themselves. ${outcome}`
    },
    better: { sv: (label: string) => `Bättre: ${label}`, en: (label: string) => `Better: ${label}` },
    nextMorning: { sv: 'Till nästa morgon', en: 'On to the next morning' }
  },
  // ORDER 313 §9 — panelen Byn just nu.
  villageNow: {
    title: { sv: 'Byn just nu', en: 'The village right now' },
    guests: { sv: (n: number) => `${n} ${pl(n, 'gäst', 'gäster')}`, en: (n: number) => `${n} ${pl(n, 'guest', 'guests')}` },
    up: { sv: 'drar fler', en: 'drawing more' },
    down: { sv: 'drar färre', en: 'drawing fewer' },
    you: { sv: 'Du', en: 'You' },
    // ORDER 318 — ett mått för placeringen (nöjda gäster), två kolumner, och
    // sammanfattningen som följer placeringen.
    place: { sv: (rank: string, of: number) => `${rank} av ${of} efter nöjda gäster`, en: (rank: string, of: number) => `${rank} of ${of} by satisfied guests` },
    venue: { sv: 'Krog', en: 'Venue' },
    noContentYet: { sv: 'Inga nöjda gäster än', en: 'No satisfied guests yet' },
    noContent: { sv: 'Ingen krog i byn har nöjda gäster än.', en: 'No venue in the village has satisfied guests yet.' },
    noContentMostGuests: { sv: 'Du har flest gäster, men ingen krog har nöjda gäster än.', en: 'You have the most guests, but no venue has satisfied guests yet.' },
    colGuests: { sv: 'Gäster', en: 'Guests' },
    colContent: { sv: 'Nöjda', en: 'Satisfied' },
    open: { sv: 'Visa hela byn (B)', en: 'Show the whole village (B)' },
    close: { sv: 'Fäll ihop (B)', en: 'Collapse (B)' },
    youLead: {
      sv: (second: string | null) => (second ? `Du har flest nöjda gäster i kväll. ${second} är tvåa.` : 'Du har flest nöjda gäster i kväll.'),
      en: (second: string | null) => (second ? `You have the most satisfied guests tonight. ${second} is second.` : 'You have the most satisfied guests tonight.')
    },
    mostGuests: {
      sv: (leader: string) => `Du drar flest gäster, men få är nöjda. ${leader} leder.`,
      en: (leader: string) => `You draw the most guests, but few are satisfied. ${leader} leads.`
    },
    leads: { sv: (name: string) => `${name} har flest nöjda gäster i kväll.`, en: (name: string) => `${name} has the most satisfied guests tonight.` },
    youAre: {
      sv: (n: number) => `Du är ${['etta', 'tvåa', 'trea', 'fyra', 'femma', 'sexa', 'sjua', 'åtta'][n - 1] ?? `nummer ${n}`}.`,
      en: (n: number) => `You are ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][n - 1] ?? `number ${n}`}.`
    },
    quiet: { sv: 'Byn väntar på kvällens gäster.', en: 'The village is waiting for tonight’s guests.' }
  },
  // ORDER 313 §7 — teckenförklaringen (statusläget och Spelets regler).
  legend: {
    heading: { sv: 'Teckenförklaring', en: 'Key' },
    staff: { sv: 'Personalen: ringen i rollens färg', en: 'Staff: the ring in the role’s colour' },
    ork: { sv: 'Orken: fylld ring orkar, streckad ring är trött', en: 'Stamina: a filled ring has stamina left, a dashed ring is tired' },
    wellbeing: { sv: 'Trivseln: hel låga, liten låga, släckt veke', en: 'Morale: full flame, small flame, snuffed wick' },
    guests: { sv: 'Gästernas stämning', en: 'The guests’ mood' }
  },
  // ORDER 313 §3 — avsändarna på meddelandena till spelaren.
  senders: {
    asa: { sv: 'Åsa', en: 'Åsa' },
    bank: { sv: 'Hyttebanken', en: 'Hyttebanken' },
    per: { sv: 'Per', en: 'Per' },
    byn: { sv: 'Byn', en: 'The village' },
    house: { sv: 'Måltidens hus', en: 'The House of the Meal' }
  },
  // ORDER 271 — skärmarna i paket 1 (mentorn M1/M2, morgonens schema
  // S1/S2, banken B0/B1, tidningen T1, Måltidens hus O1/O2/MD1/MD2).
  // Speldesignens text där den finns; övrigt är skärmarnas egna rader.
  screens: {
    mentor: {
      // ORDER 403 Del 2 punkt 6 (Anders 2026-12-20) — Åsa sitter i Måltidens hus.
      label: { sv: 'Intendent Åsa · Måltidens hus', en: 'Curator Åsa · House of the Meal' },
      campus: { sv: 'Måltidens hus', en: 'House of the Meal' },
      stepOf: {
        sv: (n: number, total: number) => `Steg ${n} av ${total}`,
        en: (n: number, total: number) => `Step ${n} of ${total}`
      },
      skip: { sv: 'Jag klarar mig — hoppa över guiden', en: "I'll manage — skip the guide" },
      understood: { sv: 'Uppfattat', en: 'Understood' },
      service: {
        sv: 'Nu öppnar du. När något händer i rummet kommer ett kort upp: vad, hur och när, ett steg i taget och på tid. Svarar du inte tar personalen över. Mätarna visar kassan, gästerna och personalen, i riktning, inte i belopp.',
        en: 'Now you open. When something happens in the room, a card comes up: what, how and when, one step at a time and against the clock. If you do not answer, the staff take over. The meters show the cash, the guests and the staff, as direction, not as amounts.'
      }
    },
    morning: {
      label: {
        // ORDER 400 Del 4.1 — "av N" borttaget (ingen fast speltid).
        sv: (weekday: string, week: number, _weeks: number) => `${weekday} morgon · vecka ${week}`,
        en: (weekday: string, week: number, _weeks: number) => `${weekday} morning · week ${week}`
      },
      // ORDER 360C §5 — tiden syns alltid: dagens service står på morgonens radrubrik.
      labelService: {
        sv: (serviceDay: boolean) => serviceDay ? ' · kvällsservice i kväll' : ' · söndagsstängt',
        en: (serviceDay: boolean) => serviceDay ? ' · evening service tonight' : ' · Sunday closed'
      },
      // ORDER 360K §4 — "Din väg": karta över stegen och kraven, syns alltid på morgonen.
      pathTitle: { sv: 'Din väg', en: 'Your path' },
      // ORDER 360K §2 — "Till dagens val"-knappen som tar spelaren tillbaka från rummet.
      backToDay: { sv: 'Till dagens val', en: 'Back to day choices' },
      // ORDER 360C §1 — morgonen som orientering. En mening var om Måltidens hus och verksamheten.
      orientationHeading: { sv: 'Två vägar varje dag', en: 'Two paths each day' },
      orientationHouse: {
        sv: 'Måltidens hus är där du övar och gör prov — kunskapen öppnar menyn, satsningarna och vägen uppåt.',
        en: 'The House of the Meal is where you practise and take exams — knowledge opens the menu, the initiatives, and the path upward.'
      },
      orientationBusiness: {
        sv: 'Verksamheten är där du använder kunskapen: välj plats och satsningar, öppna för kvällen och sälj.',
        en: 'The business is where you use the knowledge: pick spot and initiatives, open for the evening and serve.'
      },
      heading: { sv: 'Vad gör du i dag?', en: 'What will you do today?' },
      sundayHeading: { sv: 'Söndag. Fyra platser, en lång dag.', en: 'Sunday. Four slots, a long day.' },
      slot: { sv: (n: number) => `Plats ${n}`, en: (n: number) => `Slot ${n}` },
      slotPavilion: { sv: 'Paviljong', en: 'Pavilion' },
      slotActivity: { sv: 'Satsning', en: 'Initiative' },
      slotEmpty: { sv: 'Välj satsning eller paviljong', en: 'Choose an initiative or a pavilion' },
      newspaperArrived: { sv: 'Söndagstidningen har kommit', en: 'The Sunday paper has arrived' },
      newspaperBody: {
        sv: 'Recensionen, marknaden, banken och det som kommer.',
        en: 'The review, the market, the bank and what is coming.'
      },
      activities: { sv: 'Satsningar', en: 'Initiatives' },
      pavilions: { sv: 'Paviljonger i Måltidens hus', en: 'Pavilions in the House of the Meal' },
      picked: { sv: 'Vald', en: 'Chosen' },
      aside: { sv: 'Rummet och personalen', en: 'The room and the staff' },
      backToSchedule: { sv: 'Tillbaka till dagens val', en: 'Back to today’s choices' }
    },
    bank: {
      speaker: { sv: 'Hyttebanken', en: 'Hyttebanken' },
      diagnosis: { sv: 'Bankens diagnos', en: 'The bank’s view' },
      seen: { sv: 'Det banken ser', en: 'What the bank sees' },
      none: { sv: 'ingen än', en: 'none yet' },
      startLoan: { sv: 'Startlån', en: 'Start-up loan' },
      queue: { sv: 'Kö i stället för platser.', en: 'A queue instead of seats.' },
      seats: { sv: (n: number) => `${n} ${pl(n, 'plats', 'platser')}.`, en: (n: number) => `${n} ${pl(n, 'seat', 'seats')}.` },
      // Speldesign > Verksamhetsklasserna, kolumnen Särdrag.
      traits: {
        vinbar: { sv: 'Smårätter, lounger, DJ, vinlista.', en: 'Small plates, lounges, DJ, wine list.' },
        foodtruck: {
          sv: 'Lucka mot gatan, kö, väder, gatuläge, snabb omsättning.',
          en: 'Hatch onto the street, queue, weather, street location, fast turnover.'
        },
        restaurang: {
          sv: 'Matsal och bar, mise en place, flera rätter.',
          en: 'Dining room and bar, mise en place, several courses.'
        },
        olkrog: { sv: 'Bryggeri i lokalen, rejäl mat, få rätter.', en: 'Brewery on site, hearty food, few dishes.' },
        gastgiveri: {
          sv: 'Övernattning, frukost, soignée servering, dygnsstruktur.',
          en: 'Overnight stays, breakfast, soignée service, a round-the-clock rhythm.'
        },
        nattklubb: {
          sv: 'Flera barer, dans, volym och flöde, sena kvällar.',
          en: 'Several bars, dancing, volume and flow, late nights.'
        }
      },
      firstLabel: {
        sv: (weekday: string) => `${weekday} · dag 1 · banken`,
        en: (weekday: string) => `${weekday} · day 1 · the bank`
      },
      firstHeading: { sv: 'Första mötet med banken', en: 'First meeting with the bank' },
      firstOpening: {
        sv: 'Åsa sa att du gjorde provet i dag. Låt mig se.',
        en: 'Åsa said you took the exam today. Let me see.'
      },
      // ORDER 289 — repliken efter vad spelaren har gjort (provspel av 285).
      firstOpeningNoMedal: {
        sv: 'Åsa sa att du gjorde ett prov i dag, men det räckte inte till en medalj. Låt mig se vad du har.',
        en: 'Åsa said you took an exam today, but it did not earn a medal. Let me see what you have.'
      },
      firstOpeningNoExam: {
        sv: 'Du har inte gjort något prov än. Banken lånar ut på det du har visat, så låt mig se vad som finns.',
        en: 'You have not taken an exam yet. The bank lends on what you have shown, so let me see what there is.'
      },
      firstVerdict: {
        vinbar: {
          sv: 'Det räcker för ett rum med bord. Banken vågar vinbaren.',
          en: 'It is enough for a room with tables. The bank will risk the wine bar.'
        },
        foodtruck: {
          sv: 'Det räcker för att börja, men inte för ett rum med bord.',
          en: 'It is enough to start, but not for a room with tables.'
        },
        restaurang: { sv: 'Det räcker för att börja.', en: 'It is enough to start.' },
        olkrog: {
          sv: 'Det räcker för ett rum med bord. Banken vågar ölkrogen.',
          en: 'It is enough for a room with tables. The bank will risk the brewpub.'
        },
        gastgiveri: { sv: 'Det räcker för att börja.', en: 'It is enough to start.' },
        nattklubb: { sv: 'Det räcker för att börja.', en: 'It is enough to start.' }
      },
      firstNoteVinbar: {
        sv: 'Undantaget gäller bara första dagen. Därefter styr medaljerna, som för alla.',
        en: 'The exception only applies on the first day. After that, the medals decide, as for everyone.'
      },
      firstNoteLater: {
        sv: 'Banken ser på det vid varje veckoavräkning.',
        en: 'The bank looks at it at every weekly settlement.'
      },
      heading: { sv: 'Samtal med banken', en: 'A word with the bank' },
      canChange: { sv: 'Går att byta till nu', en: 'Can switch to now' },
      missing: { sv: 'Det som saknas', en: 'What is missing' },
      stay: { sv: (cls: string) => `Stanna i ${cls}`, en: (cls: string) => `Stay with ${cls}` }
    },
    newspaper: {
      toBank: { sv: 'Till banken', en: 'To the bank' }
    },
    house: {
      medals: { sv: 'Medaljerna', en: 'The medals' },
      today: { sv: (level: string) => `${level} i dag`, en: (level: string) => `${level} today` },
      practiceLabel: { sv: 'Övning · ingen medalj står på spel', en: 'Practice · no medal at stake' },
      yourAnswer: { sv: 'Ditt svar', en: 'Your answer' },
      practiceHeading: { sv: 'Övningen är klar', en: 'Practice is done' },
      examHeading: { sv: 'Provet är klart', en: 'The exam is done' },
      practiceDone: { sv: 'Bra övat.', en: 'Well practised.' },
      practiceCredits: { sv: 'Varje rätt svar gav en kredit.', en: 'Each right answer gave one credit.' },
      passed: {
        sv: (level: string, pavilion: string) => `Godkänt. ${level} i ${pavilion}.`,
        en: (level: string, pavilion: string) => `Passed. ${level} in ${pavilion}.`
      },
      almost: { sv: 'Nästan.', en: 'Almost.' },
      waited: {
        sv: (n: number, word: string) => `${word} ${n === 1 ? 'fråga fick' : 'frågor fick'} vänta.`,
        en: (n: number, word: string) => `${word} ${n === 1 ? 'question had' : 'questions had'} to wait.`
      },
      need: {
        sv: (need: string, total: string) => `Det behövs ${need} rätt av ${total}. Ett nytt prov drar nya frågor.`,
        en: (need: string, total: string) => `You need ${need} right out of ${total}. A new exam draws new questions.`
      },
      boxesAria: {
        sv: (correct: number, total: number) => `${correct} av ${total} rätt`,
        en: (correct: number, total: number) => `${correct} of ${total} right`
      },
      toMedals: { sv: 'Till medaljerna', en: 'To the medals' },
      // ORDER 360L §1 — direkt väg från medaljsidan till foodtrucken.
      toTruck: { sv: 'Till foodtrucken', en: 'To the food truck' },
      // ORDER 360M §4 — summering per kunskapsaxel efter provet.
      axisSummary: {
        heading: { sv: 'Så gick det per område', en: 'How each area went' }
      },
      // ORDER 360M §3 — övningens ämnesval och bakgrund innan frågorna.
      practiceStart: {
        heading: { sv: 'Öva och läs bakgrunden', en: 'Practise and read the background' },
        intro: {
          sv: (pavilion: string) => `${pavilion} öppnar tre områden. Läs raderna nedan en gång, så att frågorna blir enklare att förstå.`,
          en: (pavilion: string) => `${pavilion} opens three areas. Read the lines below once so the questions make more sense.`
        },
        axesHeading: { sv: 'De tre områdena', en: 'The three areas' },
        axisBodies: {
          episteme: { sv: 'att veta — fakta, referenser, kunskapen bakom.', en: 'to know — facts, references, the knowledge behind.' },
          techne: { sv: 'att kunna — handgreppen, verktygen, hur man gör.', en: 'to be able — the craft, the tools, how things are done.' },
          phronesis: { sv: 'att välja rätt när det gäller — omdömet i stunden.', en: 'to choose well when it matters — judgment in the moment.' }
        },
        begin: { sv: 'Börja öva', en: 'Start practising' }
      },
      newMedal: { sv: 'Ny medalj', en: 'New medal' },
      medalTitle: {
        sv: (level: string, pavilion: string) => `${level} i ${pavilion}`,
        en: (level: string, pavilion: string) => `${level} in ${pavilion}`
      },
      medalCaption: {
        sv: (level: string, pavilion: string) => `${level} · ${pavilion}`,
        en: (level: string, pavilion: string) => `${level} · ${pavilion}`
      },
      continue: { sv: 'Fortsätt', en: 'Continue' }
    },
    // ORDER 360Q (Anders 2026-12-08) — byn som minns: en vy med alla sex punkter.
    villageMemory: {
      kicker: { sv: 'Byn som minns', en: 'The village remembers' },
      heading: { sv: 'Byn minns dig', en: 'The village remembers you' },
      regularsHeading: { sv: 'Stamgäster', en: 'Regulars' },
      regularsBody: {
        sv: 'Några gäster har namn och minns hur det var sist. De berättar för andra, åt båda hållen.',
        en: 'A few guests have names and remember how it was last time. They tell others, either way.'
      },
      regularHome: {
        sv: (home: string) => `från ${home}`,
        en: (home: string) => `from ${home}`
      },
      kinds: {
        wine: { sv: 'kommer för vinet', en: 'comes for the wine' },
        food: { sv: 'kommer för maten', en: 'comes for the food' },
        coffee: { sv: 'kommer för kaffet', en: 'comes for the coffee' }
      },
      calendarHeading: { sv: 'Nästa i byn', en: "What's next in the village" },
      calendarNone: { sv: 'Inget planerat de närmaste veckorna.', en: 'Nothing planned in the coming weeks.' },
      weekLabel: {
        sv: (week: number, weekday: string) => `vecka ${week} · ${weekday}`,
        en: (week: number, weekday: string) => `week ${week} · ${weekday}`
      },
      staffHeading: { sv: 'Personalen växer', en: 'The staff is learning' },
      staffBody: {
        sv: (n: number) => `Efter ${n} rätta svar på ett område lär sig medhjälparen att klara det själv.`,
        en: (n: number) => `After ${n} right answers in an area, the assistant learns to handle it alone.`
      },
      inspectorHeading: { sv: 'Inspektören', en: 'The inspector' },
      inspectorBody: {
        sv: (pct: number) => `Risken att inspektionen kommer den här veckan: ${pct} %. Svinn och slarv höjer den.`,
        en: (pct: number) => `Risk of an inspection this week: ${pct}%. Waste and shortcuts raise it.`
      },
      signatureHeading: { sv: 'Signaturrätten', en: 'The signature dish' },
      signatureLocked: {
        sv: (n: number) => `Öppnas efter ${n} rätta svar i vagnens egen bank.`,
        en: (n: number) => `Unlocks after ${n} right answers in the truck's own bank.`
      },
      signatureUnlocked: { sv: 'Signaturrätten är upplåst. Bara du kan sälja den, till ett högre pris.', en: "The signature dish is unlocked. Only you can sell it, at a higher price." },
      momentsHeading: { sv: 'Åsa berättar säsongen', en: 'Åsa narrates the season' },
      momentsNone: { sv: 'Inga vändpunkter än.', en: 'No turning points yet.' },
      close: { sv: 'Stäng', en: 'Close' },
      // Kalendertext per id (villageMemory.ts VILLAGE_CALENDAR).
      calendarLabels: {
        cal01: { sv: 'Fredagsmarknad på Torget', en: 'Friday market at Torget' },
        cal02: { sv: 'Konsert i kyrkan',          en: 'Concert at the church' },
        cal03: { sv: 'Regn i luften',             en: 'Rain in the air' },
        cal04: { sv: 'Konferens på Campus',       en: 'Conference at Campus' },
        cal05: { sv: 'Marknadsdag',               en: 'Market day' },
        cal06: { sv: 'Livemusik på byfesten',     en: 'Live music at the town festival' },
        cal07: { sv: 'Varmt och klart',           en: 'Warm and clear' },
        cal08: { sv: 'Kräftskiva vid sjön',       en: 'Crayfish party by the lake' }
      },
      // Veckodagar som visas i kalenderraden.
      weekdays: {
        mon: { sv: 'måndag', en: 'Monday' },
        tue: { sv: 'tisdag', en: 'Tuesday' },
        wed: { sv: 'onsdag', en: 'Wednesday' },
        thu: { sv: 'torsdag', en: 'Thursday' },
        fri: { sv: 'fredag', en: 'Friday' },
        sat: { sv: 'lördag', en: 'Saturday' },
        sun: { sv: 'söndag', en: 'Sunday' }
      },
      // Åsa-vändpunkter.
      moments: {
        firstProfit: { sv: 'Första gången du gick plus. Det var kvällen jag väntade på.', en: 'First time you ran a profit. That was the evening I was waiting for.' },
        firstLoss:   { sv: 'Första förlusten. Alla har sin. Vi lär av den.',               en: 'First loss. Everyone has one. We learn from it.' },
        newMedal:    { sv: 'Ny medalj. Byn börjar läsa dig annorlunda.',                   en: 'A new medal. The village is starting to read you differently.' },
        newPremises: { sv: 'Du har tagit nästa steg. Min plats är på Campus — ring om det går illa.', en: "You've taken the next step. I'm at Campus — call if things go badly." }
      }
    },
    // ORDER 360O §3/§5 — historikvy med veckans bästa/sämsta ögonblick.
    history: {
      kicker: { sv: 'Historik', en: 'History' },
      heading: { sv: 'Vad har varit', en: 'What has been' },
      weekHeading: {
        sv: (week: number) => `Vecka ${week} just nu`,
        en: (week: number) => `Week ${week} so far`
      },
      bestLabel: { sv: 'Veckans bästa kväll', en: "Week's best evening" },
      worstLabel: { sv: 'Veckans sämsta kväll', en: "Week's worst evening" },
      allEvenings: { sv: 'Varje kväll', en: 'Every evening' },
      dayLabel: {
        sv: (weekday: string, week: number, season: number) => `${weekday} · vecka ${week}${season > 1 ? ` · säsong ${season}` : ''}`,
        en: (weekday: string, week: number, season: number) => `${weekday} · week ${week}${season > 1 ? ` · season ${season}` : ''}`
      },
      noneYet: { sv: 'Inga kvällar har gått än.', en: 'No evenings have passed yet.' },
      close: { sv: 'Stäng', en: 'Close' },
      // ORDER 390 k5 §5 (Anders 2026-12-16) — fliken Köksprocent (D16 bild 08).
      tabResult: { sv: 'Resultat', en: 'Result' },
      tabKitchen: { sv: 'Köksprocent', en: 'Kitchen %' },
      kitchenKicker: {
        sv: 'Köksprocent per kväll · varor delat med intäkt',
        en: 'Kitchen percentage per evening · goods divided by income'
      },
      kitchenTarget: { sv: 'Mål', en: 'Target' },
      kitchenShortDate: { sv: 'Kväll med kort datum', en: 'Evening with short date' },
      kitchenNoData: { sv: 'Ingen köksprocent har räknats än.', en: 'No kitchen percentage calculated yet.' },
      kitchenSold: { sv: (n: number) => `${n} sålda`, en: (n: number) => `${n} sold` },
      kitchenWaste: { sv: (n: number) => `${n} slängda`, en: (n: number) => `${n} thrown` }
    },
    // ORDER 360S — lokaltidningen (inkorgen): gamla recensioner samlas, spelaren
    // öppnar själv; knappen "lyser" tills inkorgen öppnas.
    reviews: {
      kicker: { sv: 'Dagbladet', en: 'The Daily' },
      heading: { sv: 'Grythyttans Dagblad', en: 'Grythyttan Daily' },
      menuItem: { sv: 'Dagbladet', en: 'The Daily' },
      buttonLabel: { sv: 'Öppna Dagbladet', en: 'Open The Daily' },
      newBadge: {
        sv: (n: number) => n === 1 ? 'Nytt' : `${n} nya`,
        en: (n: number) => n === 1 ? 'New' : `${n} new`
      },
      noneYet: { sv: 'Ingen kväll har recenserats än.', en: 'No evening has been reviewed yet.' },
      weekdayLabel: {
        sv: (weekday: string, week: number, season: number) => `${weekday} · vecka ${week}${season > 1 ? ` · säsong ${season}` : ''}`,
        en: (weekday: string, week: number, season: number) => `${weekday} · week ${week}${season > 1 ? ` · season ${season}` : ''}`
      },
      change: {
        sv: (n: number) => n > 0 ? `Ryktet +${n}` : n < 0 ? `Ryktet −${-n}` : 'Ryktet står',
        en: (n: number) => n > 0 ? `Reputation +${n}` : n < 0 ? `Reputation −${-n}` : 'Reputation steady'
      },
      quiet: { sv: 'En lugn kväll.', en: 'A quiet evening.' },
      close: { sv: 'Stäng', en: 'Close' },
      // ORDER 391 (D17b, Anders 2026-12-16) — tidningen Grythyttans Dagblad.
      byn: { sv: 'BYN', en: 'VILLAGE' },
      kort: { sv: 'KORT', en: 'IN BRIEF' },
      annons: { sv: 'ANNONS', en: 'ADVERT' },
      numren: { sv: 'NUMREN', en: 'ISSUES' },
      masthead: {
        sv: (weekday: string, day: number, month: string) => `${weekday} ${day} ${month} · Kvällarna i byn · Nyheter från byn och bygden`,
        en: (weekday: string, day: number, month: string) => `${weekday} ${day} ${month} · Evenings in the village · News from village and countryside`
      },
      olderIssues: { sv: 'Gamla nummer finns kvar här.', en: 'Older issues stay here.' },
      // Annonsen spelaren själv köpt (via campaignsToday 'dagbladet').
      adHeading: { sv: 'GRILLSTUGAN VID TORGET', en: 'THE GRILL AT THE SQUARE' },
      adTagline: {
        sv: (chef: string, dish: string) => `${chef} lagar ${dish} vid vagnen`,
        en: (chef: string, dish: string) => `${chef} cooks ${dish} at the truck`
      },
      adNoBooking: {
        sv: 'Vagnens annons: god mat vid luckan, varje kväll.',
        en: 'The truck advert: good food at the hatch, every evening.'
      },
      adNoCampaign: { sv: 'Ingen annons i dag.', en: 'No advert today.' }
    }
  },
  // ORDER 265 (Nexus v1 etapp 3) — ekonomin och banken.
  economy: {
    // ORDER 384D (Anders 2026-12-11, A2) — "Verksamhetens värde = tillgångar
    // + affärens värde (7-dagars snitt × 2–6 multiplikator)". Banken visar
    // raden alltid när spelaren har en verksamhet; målraden visar veckans
    // mål så spelaren ser både nu-värde och vad säsongen går mot.
    kr: { sv: 'kr', en: 'SEK' },
    // ORDER 384D del 2 (Anders 2026-12-12, A2) — bankens "Sälj verksamheten".
    sellBusiness: { sv: 'Sälj verksamheten', en: 'Sell the business' },
    value: {
      heading: { sv: 'Verksamhetens värde', en: 'Value of the business' },
      assets: { sv: 'Tillgångar (kassa − skuld)', en: 'Assets (cash − debt)' },
      goodwill: {
        sv: (mult: string) => `Affärens värde (7-dagars snitt × ${mult})`,
        en: (mult: string) => `Going-concern value (7-day avg × ${mult})`
      },
      total: { sv: 'Verksamhetens värde', en: 'Value of the business' },
      target: { sv: 'Veckans mål', en: 'This week’s target' }
    },
    ledger: {
      interest: { sv: 'Ränta på lånet', en: 'Interest on the loan' },
      floor: { sv: 'Golvet fyllde på veckan', en: 'The income floor topped up the week' },
      amortisation: { sv: 'Amortering på lånet', en: 'Repayment on the loan' },
      rent: { sv: 'Veckohyra för lokalen', en: "The week's rent for the premises" },
      sale: { sv: 'Lokalen såld till banken', en: 'Premises sold to the bank' },
      deposit: { sv: 'Kontantinsats för den nya lokalen', en: 'Cash deposit for the new premises' },
      // ORDER 340 A — inredningen i en annan lokal än Torget, när den betalas ur kassan.
      fitOut: { sv: 'Inredningen av lokalen', en: 'Fitting out the premises' },
      // ORDER 296 — den extra handen till förberedelsen.
      prepHand: { sv: 'En extra hand till förberedelsen', en: 'An extra pair of hands for the prep' },
      // ORDER 332 G — platsavgiften när vagnen står på en annan plats än Torget.
      spotFee: { sv: 'Platsavgift för vagnen', en: 'Pitch fee for the truck' }
    },
    classes: {
      vinbar: { sv: 'Vinbar', en: 'Wine bar' },
      foodtruck: { sv: 'Food truck', en: 'Food truck' },
      restaurang: { sv: 'Restaurang', en: 'Restaurant' },
      olkrog: { sv: 'Ölkrog', en: 'Brewpub' },
      gastgiveri: { sv: 'Gästgiveri', en: 'Inn' },
      nattklubb: { sv: 'Nattklubb', en: 'Nightclub' }
    },
    classesDefinite: {
      vinbar: { sv: 'vinbaren', en: 'the wine bar' },
      foodtruck: { sv: 'food trucken', en: 'the food truck' },
      restaurang: { sv: 'restaurangen', en: 'the restaurant' },
      olkrog: { sv: 'ölkrogen', en: 'the brewpub' },
      gastgiveri: { sv: 'gästgiveriet', en: 'the inn' },
      nattklubb: { sv: 'nattklubben', en: 'the nightclub' }
    },
    warnings: {
      first: {
        sv: 'Kassan är under det banken lånar ut mot ditt golv i kväll. Om den är det tre kvällar i rad tar banken lokalen vid veckoavräkningen.',
        en: 'Tonight your cash is below what the bank lends against your income floor. If it stays there three evenings in a row, the bank takes the premises at the weekly settlement.'
      },
      second: {
        sv: 'Andra kvällen i rad under det banken lånar ut mot. En kväll till, och banken tar lokalen vid söndagens avräkning.',
        en: 'Second evening in a row below what the bank lends against. One more evening, and the bank takes the premises at Sunday\'s settlement.'
      },
      downgrade: {
        sv: 'Tredje kvällen i rad under det banken lånar ut mot. Vid söndagens avräkning går verksamheten ner en klass. Det du kan följer med.',
        en: 'Third evening in a row below what the bank lends against. At Sunday\'s settlement the business goes down one class. What you know comes with you.'
      }
    },
    noBusinessBody: {
      sv: 'Du har ingen verksamhet just nu. Öva och gör prov i Måltidens hus, och gå sedan till banken.',
      en: 'You have no business right now. Practise and take exams in the House of the Meal, then go to the bank.'
    },
    // ORDER 270 — rutan mitt på skärmen utan verksamhet och utan pengar.
    stranded: {
      heading: { sv: 'Du står utan verksamhet', en: 'You are without a business' },
      body: {
        sv: 'Det som öppnar en ny lokal är det du kan: en vecka i Måltidens hus med minst ett prov, så lyssnar banken igen.',
        en: 'What opens a new venue is what you know: a week in the House of the Meal with at least one exam, and the bank will listen again.'
      },
      readyBody: {
        sv: 'Du har visat vad du kan. Banken är beredd att pröva ett nytt lån.',
        en: 'You have shown what you can do. The bank is ready to try a new loan.'
      },
      progress: {
        sv: (days: number, of: number, exams: number, need: number) =>
          `Dag ${days} av ${of} i Måltidens hus · ${exams} av ${need} ${need === 1 ? 'prov' : 'prov'}`,
        en: (days: number, of: number, exams: number, need: number) =>
          `Day ${days} of ${of} in the House of the Meal · ${exams} of ${need} ${need === 1 ? 'exam' : 'exams'}`
      },
      toHouse: { sv: 'Till Måltidens hus', en: 'To the House of the Meal' },
      toBank: { sv: 'Gå till banken', en: 'Go to the bank' }
    },
    bankButton: { sv: 'Hyttebanken', en: 'Hyttebanken' },
    bankHeading: { sv: 'Hyttebanken', en: 'Hyttebanken' },
    bankCurrent: { sv: (name: string) => `Du driver ${name}.`, en: (name: string) => `You run ${name}.` },
    // ORDER 294 — introduktionshyran de första veckorna. ORDER 303c — antalet
    // veckor ur balance.ts (RENT.introWeeks) och ingen hyra när den är 0.
    introRent: {
      sv: (weeks: string, firstFullWeek: string, intro: string, full: string) => `De ${weeks} första veckorna har du introduktionshyra: ${intro} kr i veckan. Från vecka ${firstFullWeek} är hyran ${full} kr.`,
      en: (weeks: string, firstFullWeek: string, intro: string, full: string) => `For your first ${weeks} weeks you pay an introductory rent of SEK ${intro} a week. From week ${firstFullWeek} the rent is SEK ${full}.`
    },
    introRentFree: {
      sv: (weeks: string, firstFullWeek: string, full: string) => `De ${weeks} första veckorna betalar du ingen hyra. Från vecka ${firstFullWeek} är hyran ${full} kr i veckan.`,
      en: (weeks: string, firstFullWeek: string, full: string) => `For your first ${weeks} weeks you pay no rent. From week ${firstFullWeek} the rent is SEK ${full} a week.`
    },
    bankNone: { sv: 'Du har ingen verksamhet.', en: 'You have no business.' },
    bankNoLoan: {
      sv: 'Banken ger inget lån utan en medalj. Gå och öva.',
      en: 'The bank gives no loan without a medal. Go and practise.'
    },
    shown: {
      sv: (topics: string) => `Du har visat att du kan ${topics}.`,
      en: (topics: string) => `You have shown that you know ${topics}.`
    },
    shownNothing: {
      sv: 'Du har inte visat något i Måltidens hus ännu.',
      en: 'You have not shown anything in the House of the Meal yet.'
    },
    // ORDER 330 C — bankens diagnos dag 1, när spelaren inte har gjort något ännu.
    bankDayOne: {
      sv: 'Du har inte börjat än. När du har visat vad du kan i Måltidens hus, till exempel med en medalj, kan vi prata om lån.',
      en: 'You haven’t started yet. Once you have shown what you can do in the House of the Meal, with a medal for example, we can talk about a loan.'
    },
    missing: {
      sv: (cls: string, req: string) => `För ${cls} saknas ${req}.`,
      en: (cls: string, req: string) => `For ${cls}, you still need ${req}.`
    },
    reqLevelIn: {
      sv: (level: string, count: string) => `${level} i ${count}`,
      en: (level: string, count: string) => `${level} in ${count}`
    },
    reqIncluding: { sv: (names: string) => `, varav ${names}`, en: (names: string) => `, including ${names}` },
    cashShort: {
      sv: (cls: string) => `Kassan räcker inte till kontantinsatsen för ${cls}.`,
      en: (cls: string) => `There is not enough cash for the deposit for ${cls}.`
    },
    bankWait: {
      sv: 'Banken lånar ut igen när du har ägnat en hel vecka åt Måltidens hus och gjort minst ett prov.',
      en: 'The bank will lend again once you have spent a whole week in the House of the Meal and taken at least one exam.'
    },
    upgradeOnly: {
      sv: 'Nås bara genom att växa från en annan verksamhet.',
      en: 'Only reached by growing from another business.'
    },
    // ORDER 291 — ölkrogen byggs i etapp 8; den första verksamheten är vinbar eller food truck.
    notBuilt: { sv: 'Öppnar senare i säsongen.', en: 'Opens later in the season.' },
    notFirst: { sv: 'Den första verksamheten är en vinbar eller en food truck.', en: 'Your first business is a wine bar or a food truck.' },
    choose: {
      sv: (cls: string) => `Byt till ${cls.toLowerCase()}`,
      en: (cls: string) => `Switch to ${cls.toLowerCase()}`
    },
    current: { sv: 'Din verksamhet', en: 'Your business' },
    onlySunday: {
      sv: 'Byte av verksamhet görs på söndagen, vid veckoavräkningen.',
      en: 'Changing business happens on Sunday, at the weekly settlement.'
    },
    topics: {
      maltidbiblioteket: { sv: 'måltidens historia och begrepp', en: 'the history and concepts of the meal' },
      metodkoket: { sv: 'köket', en: 'the kitchen' },
      stensota: { sv: 'vin och dryck', en: 'wine and drinks' },
      kalastorget: { sv: 'bemötande och omdöme', en: 'hospitality and judgement' },
      gastronomiskateatern: { sv: 'helheten', en: 'the meal as a whole' }
    },
    counts: { sv: ['ingen', 'en', 'två', 'tre', 'fyra', 'fem'], en: ['no', 'one', 'two', 'three', 'four', 'five'] },
    pavilionOne: { sv: 'paviljong', en: 'pavilion' },
    pavilionMany: { sv: 'paviljonger', en: 'pavilions' },
    and: { sv: 'och', en: 'and' },
    settlement: {
      heading: { sv: 'Veckoavräkningen', en: 'The weekly settlement' },
      aboveFloor: { sv: 'Veckan gav mer än golvet.', en: 'The week gave more than the income floor.' },
      topUp: {
        sv: 'Veckan blev svag, och golvet fyllde på skillnaden.',
        en: 'The week was weak, and the income floor topped up the difference.'
      },
      noFloor: {
        sv: 'Du har inget golv ännu. Det växer med dina medaljer.',
        en: 'You have no income floor yet. It grows with your medals.'
      },
      amortised: { sv: 'Banken drog veckans amortering.', en: "The bank took this week's repayment." },
      // ORDER 280 — hyran och veckans löner.
      rent: {
        sv: (sek: string) => `Veckans hyra för lokalen, ${sek}, är betald.`,
        en: (sek: string) => `The week's rent for the premises, ${sek}, has been paid.`
      },
      wages: {
        sv: (sek: string) => `Lönerna för veckan blev ${sek}.`,
        en: (sek: string) => `Wages for the week came to ${sek}.`
      },
      // ORDER 303 E — dricksen och den sociala hållbarheten.
      social: {
        sv: (tips: string, stamina: number, wellbeing: number) => `Personalen fick ${tips} i dricks. Den sociala hållbarheten: orken ${stamina} %, trivseln ${wellbeing} %.`,
        en: (tips: string, stamina: number, wellbeing: number) => `The staff received ${tips} in tips. Social sustainability: stamina ${stamina}%, morale ${wellbeing}%.`
      },
      // ORDER 291 — kurserna är investeringar, inte kvällens kostnad.
      courses: {
        sv: (sek: string) => `Kurserna för laget kostade ${sek}, en investering i vad laget kan.`,
        en: (sek: string) => `Courses for the team cost ${sek}, an investment in what the team knows.`
      },
      downgraded: {
        sv: (from: string, to: string) => `Banken tog ${from} och köpte inventarierna. Det blir din kassa när du fortsätter med ${to}.`,
        en: (from: string, to: string) => `The bank took ${from} and bought the fittings. That becomes your cash as you carry on with ${to}.`
      },
      downgradedToNothing: {
        sv: (from: string) => `Banken tog ${from}. Nu gäller det att öva och komma tillbaka.`,
        en: (from: string) => `The bank took ${from}. Now it is time to practise and come back.`
      }
    }
  },
  // ORDER 266 (Nexus v1 etapp 4) — servicen: action-knappen, ryktet,
  // lagret och händelserna.
  service: {
    // ORDER 384E (Anders 2026-12-11, A3) — Kvällens prov: ett avgörande ögonblick
    // per kväll. Märket över den första planerade situationen gör det tydligt
    // vilken som är kvällens egentliga prov.
    kvallensProv: {
      badge: { sv: 'Kvällens prov', en: "This evening's test" }
    },
    // ORDER 270 — händelserna i servicen och de tre mätarna.
    incident: {
      countdown: { sv: (sec: string) => `${sec} s`, en: (sec: string) => `${sec} s` },
      clock: { sv: (hhmm: string) => `Kl. ${hhmm}`, en: (hhmm: string) => `At ${hhmm}` },
      ongoingLabel: { sv: 'Pågår tills nästa händelse', en: 'Ongoing until the next incident' },
      struck: { sv: 'Strukits av dina kunskaper', en: 'Struck out by what you know' },
      medalTime: {
        sv: (pavilion: string) => `Mer tid tack vare ${pavilion}`,
        en: (pavilion: string) => `More time thanks to ${pavilion}`
      },
      staffDecides: {
        sv: 'Svarar du fel eller inte alls tar personalen över resten.',
        en: 'If you answer wrong or not at all, the staff take over the rest.'
      },
      // ORDER 270 (Vision Owner 2026-09-27) — raketens tre steg.
      // ORDER 384C (Anders 2026-12-11, A6) — spelets kortform först.
      stepName: {
        sv: { episteme: 'Veta', techne: 'Göra', phronesis: 'Bedöma' } as Record<string, string>,
        en: { episteme: 'Know', techne: 'Do', phronesis: 'Judge' } as Record<string, string>
      },
      stepAsks: {
        sv: { episteme: 'vad', techne: 'hur', phronesis: 'när och varför' } as Record<string, string>,
        en: { episteme: 'what', techne: 'how', phronesis: 'when and why' } as Record<string, string>
      },
      stepOf: {
        sv: (n: string, total: string) => `Steg ${n} av ${total}`,
        en: (n: string, total: string) => `Step ${n} of ${total}`
      },
      stepCleared: { sv: 'Klarat', en: 'Cleared' },
      staffDecided: { sv: 'Personalen beslutade själv.', en: 'The staff decided for themselves.' },
      chained: { sv: 'Följden av ett tidigare val', en: 'The result of an earlier choice' },
      phase: {
        sv: { opening: 'Öppning', rush: 'Rusning', crisis: 'Kris', closing: 'Avslut' } as Record<string, string>,
        en: { opening: 'Opening', rush: 'Rush', crisis: 'Crisis', closing: 'Closing' } as Record<string, string>
      },
      guests: {
        sv: ['ett par', 'en stamgäst', 'ett sällskap från Örebro', 'två kollegor från Campus', 'en turist från Hamburg', 'en gäst i ljus kavaj', 'ett par på bröllopsresa', 'en ensam gäst med en bok'],
        en: ['a couple', 'a regular', 'a party from Örebro', 'two colleagues from Campus', 'a tourist from Hamburg', 'a guest in a light jacket', 'a honeymooning couple', 'a lone guest with a book']
      },
      wines: {
        sv: ['Chablis', 'Sancerre', 'Barolo', 'Rioja Reserva', 'Riesling från Mosel', 'Côtes du Rhône', 'Grüner Veltliner'],
        en: ['Chablis', 'Sancerre', 'Barolo', 'Rioja Reserva', 'Riesling from the Mosel', 'Côtes du Rhône', 'Grüner Veltliner']
      },
      staffRoles: {
        sv: { värd: 'värden', servitör: 'servitören', kock: 'kocken', lärling: 'lärlingen' } as Record<string, string>,
        en: { värd: 'the host', servitör: 'the waiter', kock: 'the cook', lärling: 'the apprentice' } as Record<string, string>
      },
      staffFallback: { sv: 'servitören', en: 'the waiter' },
      ledger: { sv: (title: string) => `Händelse: ${title}`, en: (title: string) => `Incident: ${title}` }
    },
    meters: {
      heading: { sv: 'Kvällen', en: 'The evening' },
      cash: { sv: 'Kassa', en: 'Cash' },
      satisfaction: { sv: 'Gästernas nöjdhet', en: 'Guest satisfaction' },
      stamina: { sv: 'Personalens ork', en: 'Staff stamina' },
      noGuests: { sv: 'inga gäster', en: 'no guests' },
      // ORDER 280 — Designs money.kr: "SEK n" på engelska.
      sek: { sv: (amount: string) => `${amount} kr`, en: (amount: string) => `SEK ${amount}` }
    },
    // ORDER 274 — tiden kvar av servicen, hela kvällen.
    clock: {
      label: { sv: 'Servicen', en: 'Service' },
      now: { sv: (hhmm: string) => hhmm, en: (hhmm: string) => hhmm },
      left: {
        sv: (h: number, m: number) => (h > 0 ? `${h} h ${m} min kvar` : `${m} min kvar`),
        en: (h: number, m: number) => (h > 0 ? `${h} h ${m} min left` : `${m} min left`)
      },
      closes: { sv: (hhmm: string) => `Stänger ${hhmm}`, en: (hhmm: string) => `Closes ${hhmm}` },
      closed: { sv: 'Stänger', en: 'Closing' },
      aria: {
        sv: (left: string, closes: string) => `${left}. ${closes}.`,
        en: (left: string, closes: string) => `${left}. ${closes}.`
      },
      lastOrders: { sv: 'Sista beställningen', en: 'Last orders' },
      hhmm: { sv: (h: string, m: string) => `${h}.${m}`, en: (h: string, m: string) => `${h}:${m}` }
    },
    events: {
      reviewerBooked: {
        sv: 'En recensent har bokat bord i kväll. Ryktet har nått ut.',
        en: 'A reviewer has booked a table tonight. Word has got out.'
      },
      reviewGood: {
        sv: 'Recensenten gick nöjd. Kvällen höll, och det kommer att stå i tidningen.',
        en: 'The reviewer left happy. The evening held, and it will be in the paper.'
      },
      reviewBad: {
        sv: 'Recensenten såg en kväll som inte höll ihop. Det kommer att märkas i ryktet.',
        en: 'The reviewer saw an evening that did not hold together. It will show in the reputation.'
      },
      reviewMixed: {
        sv: 'Recensenten skrev ner både det som fungerade och det som inte gjorde det.',
        en: 'The reviewer wrote down both what worked and what did not.'
      },
      cleanEvening: {
        sv: 'Ingen gick ifrån i kväll. Det pratas om det, och ryktet hämtar sig.',
        en: 'No one walked out tonight. People are talking about it, and the reputation recovers.'
      },
      slowRecovery: {
        sv: 'Ryktet hämtar sig sakta. Gästerna minns inte längre den sämsta kvällen.',
        en: 'The reputation is slowly recovering. The guests no longer remember the worst evening.'
      },
      inspection: {
        sv: 'Miljöinspektören kom i morse. Stationerna hade inte hållits rena under gårdagens kväll.',
        en: "The environmental health inspector came this morning. The stations had not been kept clean during last night's service."
      },
      inspectionLedger: { sv: 'Avgift efter inspektionen', en: 'Fee after the inspection' },
      bankCall: {
        sv: 'Banken ringde i morse. Kassan var under noll när dagen tog slut.',
        en: 'The bank called this morning. Cash was below zero when the day ended.'
      }
    },
    stock: {
      forecast: {
        sv: (covers: string) => `Råvaror till ungefär ${covers} kuvert.`,
        en: (covers: string) => `Ingredients for about ${covers} ${pl(covers, 'cover', 'covers')}.`
      },
      none: {
        sv: 'Inga råvaror i lager. Du kan ändå öppna, men köket har inget att laga.',
        en: 'No ingredients in stock. You can still open, but the kitchen has nothing to cook.'
      },
      noMenu: { sv: 'Ingen meny satt i dag.', en: 'No menu set today.' }
    },
    morningEvents: { sv: 'I morse', en: 'This morning' },
    wentWell: {
      happy: { sv: (n: string) => `${n} gick härifrån nöjda.`, en: (n: string) => `${n} ${pl(n, 'guest', 'guests')} left happy.` },
      happyOne: { sv: 'En gäst gick härifrån nöjd.', en: 'One guest left happy.' },
      clean: { sv: 'Ingen gav upp i kön.', en: 'No one gave up in the queue.' },
      turned: {
        sv: 'När kvällen ställdes på sin spets tog du rätt beslut.',
        en: 'When the evening came to a head, you made the right decision.'
      }
    },
    // ORDER 360J §8 / 360O §4 — kvällens största orsak (biggestCause).
    biggestCause: {
      ranOut: {
        sv: (n: number) => `Varorna tog slut — ${n} ${pl(n, 'gäst', 'gäster')} blev utan.`,
        en: (n: number) => `The stock ran out — ${n} ${pl(n, 'guest', 'guests')} went away.`
      },
      ranOutNone: { sv: 'Varorna tog slut mitt i kvällen.', en: 'The stock ran out mid-service.' },
      collapsed: { sv: 'Servicen kollapsade i kväll.', en: 'Service collapsed tonight.' },
      manyFailed: {
        sv: (n: number) => `${n} situationer gick inte i mål.`,
        en: (n: number) => `${n} situations did not reach their mark.`
      },
      reputationFell: { sv: 'Ryktet föll i kväll.', en: 'Reputation fell tonight.' },
      // ORDER 390 beslut efter D16 §11 (Anders 2026-12-16) — nya nycklar för
      // kvällens största orsak när inköpet stämde eller när vädret gav över.
      purchaseMatched: { sv: 'Inköpet stämde – inget svinn.', en: 'The purchase matched — no waste.' },
      weatherLeftOver: {
        sv: (n: number, left: number) => `Regnet — ${n} gäster och ${left} korv över.`,
        en: (n: number, left: number) => `The rain — ${n} guests and ${left} sausages left.`
      }
    },
    numberWords: {
      sv: ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton', 'tjugo'],
      en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
    },
    manyWord: { sv: 'fler än tjugo', en: 'more than twenty' }
  },
  // ORDER 275 — lagret är insatsen.
  stock: {
    heading: { sv: 'Kvällens lager', en: "Tonight's stock" },
    intro: {
      sv: 'Köp lagret innan du öppnar. Pengarna går ur kassan direkt. Portionerna säljs ur lagret under servicen, och osåld mat blir svinn i kväll.',
      en: 'Buy the stock before you open. The money leaves your cash at once. Portions are sold from the stock during service, and unsold food goes to waste tonight.'
    },
    base: { sv: 'Baspaket', en: 'Base package' },
    addOns: { sv: 'Köp till', en: 'Add more' },
    buy: { sv: (price: string) => `Köp · ${price}`, en: (price: string) => `Buy · ${price}` },
    boughtTimes: {
      sv: (n: number) => (n === 1 ? 'Köpt i dag' : `Köpt ${n}× i dag`),
      en: (n: number) => (n === 1 ? 'Bought today' : `Bought ${n}× today`)
    },
    inStock: { sv: 'I lager nu', en: 'In stock now' },
    empty: {
      sv: 'Inget i lager. Gäster som kommer in hittar inget att beställa.',
      en: 'Nothing in stock. Guests who come in will find nothing to order.'
    },
    // Rätterna delar ingredienser: talet är taket om inget annat säljs.
    portions: {
      sv: (n: number) => `upp till ${n} ${n === 1 ? 'portion' : 'portioner'}`,
      en: (n: number) => `up to ${n} ${n === 1 ? 'portion' : 'portions'}`
    },
    covers: {
      sv: (n: number) => `Räcker till ungefär ${n} ${n === 1 ? 'gäst' : 'gäster'}.`,
      en: (n: number) => `Enough for about ${n} ${n === 1 ? 'guest' : 'guests'}.`
    },
    drinksKeep: {
      sv: 'Drycken står sig till i morgon. Maten gör det inte.',
      en: 'Drinks keep until tomorrow. Food does not.'
    },
    lastWaste: {
      sv: (sek: string) => `Gårdagens osålda mat blev svinn: ${sek}.`,
      en: (sek: string) => `Yesterday's unsold food went to waste: ${sek}.`
    },
    wasteEvent: {
      sv: (sek: string) => `Osåld mat blev svinn vid stängning: ${sek}.`,
      en: (sek: string) => `Unsold food went to waste at closing: ${sek}.`
    },
    packageLedger: { sv: (name: string) => `Lager: ${name}`, en: (name: string) => `Stock: ${name}` },
    // ORDER 277 — morgonen är insatsen: menyn, dryckeslistan och mängderna.
    sheetHeading: { sv: 'Kvällens meny och dryckeslista', en: "Tonight's menu and drinks list" },
    sheetIntro: {
      sv: 'Välj vad som står på menyn och dryckeslistan, och hur mycket. Du kan inte öppna förrän minst en rätt och en dryck finns i lager. Gäster som inte hittar något för sin kost eller plånbok går, och ryktet sjunker.',
      en: 'Choose what goes on the menu and the drinks list, and how much. You cannot open until at least one dish and one drink are in stock. Guests who find nothing for their diet or their wallet leave, and the reputation drops.'
    },
    sheetDishes: { sv: 'Menyn', en: 'The menu' },
    sheetDrinks: { sv: 'Dryckeslistan', en: 'The drinks list' },
    drinkGroups: {
      sv: { 'wine-glass': 'Vin på glas', 'wine-bottle': 'Vin på flaska', beer: 'Öl', 'alcohol-free': 'Alkoholfritt' } as Record<string, string>,
      en: { 'wine-glass': 'Wine by the glass', 'wine-bottle': 'Wine by the bottle', beer: 'Beer', 'alcohol-free': 'Alcohol-free' } as Record<string, string>
    },
    tags: {
      sv: { vegan: 'vegansk', vegetarian: 'vegetarisk', fish: 'fisk', meat: 'kött', lactose: 'laktos', gluten: 'gluten' } as Record<string, string>,
      en: { vegan: 'vegan', vegetarian: 'vegetarian', fish: 'fish', meat: 'meat', lactose: 'lactose', gluten: 'gluten' } as Record<string, string>
    },
    priceAndCost: {
      sv: (price: string, cost: string) => `Gästen betalar ${price} · kostar ${cost}`,
      en: (price: string, cost: string) => `Guest pays ${price} · costs ${cost}`
    },
    bottleNote: { sv: (n: number) => `${n} glas, ett bord delar`, en: (n: number) => `${n} ${pl(n, 'glass', 'glasses')}, one table shares it` },
    haveNow: { sv: (n: number) => `${n} i lager`, en: (n: number) => `${n} in stock` },
    less: { sv: (name: string) => `Färre ${name}`, en: (name: string) => `Fewer ${name}` },
    more: { sv: (name: string) => `Fler ${name}`, en: (name: string) => `More ${name}` },
    fillHeading: { sv: 'Fyll på listan', en: 'Fill the list' },
    fillWith: { sv: (name: string) => `+ ${name}`, en: (name: string) => `+ ${name}` },
    clear: { sv: 'Töm listan', en: 'Clear the list' },
    buySheet: { sv: (price: string) => `Köp listan · ${price}`, en: (price: string) => `Buy the list · ${price}` },
    sheetEmpty: { sv: 'Listan är tom.', en: 'The list is empty.' },
    sheetLedger: { sv: 'Lager: morgonens inköpslista', en: "Stock: the morning's order" },
    returnLedger: { sv: 'Lager: inköp tillbaka', en: 'Stock: purchase returned' },
    ranOut: {
      sv: (name: string) => `${name} är slut — köket har inga råvaror kvar.`,
      en: (name: string) => `${name} has run out — the kitchen has no ingredients left.`
    },
    notReady: {
      sv: (dishes: number, drinks: number) => dishes === 0 && drinks === 0
        ? 'Sätt menyn och dryckeslistan innan du öppnar: minst en rätt och en dryck i lager.'
        : dishes === 0 ? 'Menyn är tom. Köp minst en rätt innan du öppnar.' : 'Dryckeslistan är tom. Köp minst en dryck innan du öppnar.',
      en: (dishes: number, drinks: number) => dishes === 0 && drinks === 0
        ? 'Set the menu and the drinks list before you open: at least one dish and one drink in stock.'
        : dishes === 0 ? 'The menu is empty. Buy at least one dish before you open.' : 'The drinks list is empty. Buy at least one drink before you open.'
    },
    item: {
      sv: (portions: number, name: string) => `${portions} × ${name}`,
      en: (portions: number, name: string) => `${portions} × ${name}`
    },
    packages: {
      sv: {
          'vinbar-base': { name: 'Baspaket', description: 'En vanlig vardagskväll: soppa, kyckling, fläsk, en vegansk rätt och desserter, med husets vin på glas och flaska, lokal öl och alkoholfritt.' },
          'vinbar-green': { name: 'Grönt', description: 'Linser med rostade rotfrukter (vegansk) och kantareller på toast (vegetarisk).' },
          'vinbar-alcohol-free': { name: 'Mer alkoholfritt', description: 'Alkoholfri lingondricka, till gäster som inte dricker vin eller öl.' },
          'vinbar-char': { name: 'Röding från fiskaren', description: 'Rökt röding från sjön. Kräver fiskaren.' },
          'vinbar-wine-merchant': { name: 'Vinhandlarens viner', description: 'Chablis och Riesling på glas, och en flaska Priorat. Kräver vinhandlaren.' },
          'vinbar-cheese': { name: 'Ostaffinörens ostar', description: 'Brie de Meaux, Munster och Västerbottensost. Kräver ostaffinören.' },
          'vinbar-jamon': { name: 'Jamón från charkuteristen', description: 'Jamón ibérico de bellota. Kräver charkuteristen.' },
          'vinbar-extra-covers': { name: 'Fler kuvert', description: 'Kyckling, fläsk och husets vin till en livligare kväll.' },
          'vinbar-fish': { name: 'Insjöfisk', description: 'Pocherad gös från Hjälmaren, till gäster som vill ha något lättare.' },
          'vinbar-lamb': { name: 'Lamm', description: 'Lamm med rotfrukter, en dyrare tallrik.' },
          'vinbar-game': { name: 'Vilt', description: 'Hjort från Bergslagen, menyns dyraste tallrik.' },
          'vinbar-fine-wine': { name: 'Finare vin', description: 'Pinot Noir på glas och flaska, till ett högre pris.' },
          'vinbar-house-wine': { name: 'Mer husets vin', description: 'Grüner Veltliner på glas och flaska, till en törstig kväll.' }
        } as Record<string, { name: string; description: string }>,
      en: {
          'vinbar-base': { name: 'Base package', description: 'An ordinary weekday evening: soup, chicken, pork, a vegan plate and desserts, with house wine by the glass and bottle, local beer and alcohol-free.' },
          'vinbar-green': { name: 'Green', description: 'Roast roots with lentils (vegan) and chanterelles on toast (vegetarian).' },
          'vinbar-alcohol-free': { name: 'More alcohol-free', description: 'An alcohol-free sparkling lingonberry drink, for guests who drink neither wine nor beer.' },
          'vinbar-char': { name: 'Arctic char from the fisherman', description: 'Smoked Arctic char from the lake. Needs the fisherman.' },
          'vinbar-wine-merchant': { name: 'The wine merchant’s wines', description: 'Chablis and Riesling by the glass, and a bottle of Priorat. Needs the wine merchant.' },
          'vinbar-cheese': { name: 'The cheese affineur’s cheeses', description: 'Brie de Meaux, Munster and Västerbotten cheese. Needs the cheese affineur.' },
          'vinbar-jamon': { name: 'Jamón from the charcutier', description: 'Jamón ibérico de bellota. Needs the charcutier.' },
          'vinbar-extra-covers': { name: 'More covers', description: 'Chicken, pork and house wine for a busier evening.' },
          'vinbar-fish': { name: 'Lake fish', description: 'Poached pike-perch from Hjälmaren, for guests who want something lighter.' },
          'vinbar-lamb': { name: 'Lamb', description: 'Lamb with root vegetables, a dearer plate.' },
          'vinbar-game': { name: 'Game', description: 'Deer from Bergslagen, the dearest plate on the menu.' },
          'vinbar-fine-wine': { name: 'Fine wine', description: 'Pinot Noir by the glass and bottle, at a higher price.' },
          'vinbar-house-wine': { name: 'More house wine', description: 'Grüner Veltliner by the glass and bottle, for a thirsty evening.' }
        } as Record<string, { name: string; description: string }>
    }
  },
  // ORDER 278 — slumpens händelser i servicen, lagret under servicen och
  // svinnet efter kvällen.
  chance: {
    glassBroken: { sv: 'Ett glas vin välte vid baren. Ett glas ur lagret är borta.', en: 'A glass of wine was knocked over at the bar. One glass from the stock is gone.' },
    regularRound: {
      sv: (n: number, sek: string) => `En stamgäst bjuder baren på en runda: ${n} glas, ${sek}.`,
      en: (n: number, sek: string) => `A regular buys the bar a round: ${n} ${pl(n, 'glass', 'glasses')}, ${sek}.`
    },
    birthday: {
      sv: (name: string, sek: string) => `Ett sällskap firar en födelsedag och beställer en flaska ${name.replace(/, bottle$/, '')}: ${sek}.`,
      en: (name: string, sek: string) => `A party is celebrating a birthday and orders a bottle of ${name.replace(/, bottle$/, '')}: ${sek}.`
    },
    walkIns: { sv: (n: number) => `${n} ${pl(n, 'gäst', 'gäster')} kommer in utan att ha bokat.`, en: (n: number) => `${n} ${pl(n, 'guest', 'guests')} walk in without a booking.` },
    neighbour: { sv: 'Grannen klagar på ljudet. Gästerna märker det.', en: 'The neighbour complains about the noise. The guests notice.' },
    goodWord: { sv: 'En gäst säger högt att det här är ortens bästa vinbar. Rummet ler.', en: 'A guest says out loud that this is the best wine bar in town. The room smiles.' }
  },
  serviceStock: {
    heading: { sv: 'Lagret i kväll', en: 'Stock tonight' },
    portions: { sv: (n: number) => `${n}`, en: (n: number) => `${n}` },
    glasses: { sv: (n: number) => `${n} glas`, en: (n: number) => `${n} gl.` },
    bottles: { sv: (n: number) => `${n} fl.`, en: (n: number) => `${n} btl.` },
    out: { sv: 'SLUT', en: 'OUT' },
    aria: { sv: 'Lagret under servicen: portioner och flaskor per artikel', en: 'Stock during service: portions and bottles per item' }
  },
  waste: {
    event: {
      sv: (kept: number, units: number, fee: string) => `Efter kvällen: ${kept} ${pl(kept, 'portion', 'portioner')} går att använda i morgon. Sopbilen hämtade ${units} ${pl(units, 'portion', 'portioner')}, miljöavgift ${fee}.`,
      en: (kept: number, units: number, fee: string) => `After the evening: ${kept} ${pl(kept, 'portion', 'portions')} can be used tomorrow. The bin lorry took ${units} ${pl(units, 'portion', 'portions')}, environmental fee ${fee}.`
    },
    keptOnly: {
      sv: (kept: number) => `Efter kvällen: ${kept} ${pl(kept, 'portion', 'portioner')} går att använda i morgon. Inget svinn.`,
      en: (kept: number) => `After the evening: ${kept} ${pl(kept, 'portion', 'portions')} can be used tomorrow. No waste.`
    },
    morning: {
      sv: (kept: number, units: number, value: string, fee: string) => `I går: ${kept} ${pl(kept, 'portion', 'portioner')} sparades till i dag. ${units} ${pl(units, 'portion', 'portioner')} blev svinn (${value}), och sopbilen tog ${fee} i miljöavgift.`,
      en: (kept: number, units: number, value: string, fee: string) => `Yesterday: ${kept} ${pl(kept, 'portion', 'portions')} were kept for today. ${units} ${pl(units, 'portion', 'portions')} went to waste (${value}), and the bin lorry charged ${fee} as an environmental fee.`
    },
    ledger: { sv: 'Sopbilen: miljöavgift för svinnet', en: 'Bin lorry: environmental fee for the waste' }
  },
  // ORDER 285 — gårdagens rester: en fråga om hur råvaran tas tillvara. Rätt
  // svar gör resterna säljbara i dag; annars går de till sopbilen.
  salvage: {
    kicker: { sv: 'Gårdagens rester', en: "Yesterday's leftovers" },
    title: { sv: (n: number, dish: string) => `${n} ${pl(n, 'portion', 'portioner')} ${dish} står kvar i kylrummet`, en: (n: number, dish: string) => `${n} ${pl(n, 'portion', 'portions')} of ${dish} ${pl(n, 'is', 'are')} left in the cold room` },
    right: { sv: (n: number) => `Rätt. ${n} ${pl(n, 'portion', 'portioner')} går att sälja i kväll.`, en: (n: number) => `Right. ${n} ${pl(n, 'portion', 'portions')} can be sold tonight.` },
    wrong: { sv: (fee: string) => `Inte så. Resterna går till sopbilen (${fee}).`, en: (fee: string) => `Not like that. The leftovers go to the bin lorry (${fee}).` },
    done: { sv: 'Vidare', en: 'Continue' },
    ledger: { sv: 'Sopbilen: gårdagens rester', en: "Bin lorry: yesterday's leftovers" },
    discarded: { sv: (n: number, fee: string) => `Gårdagens rester, ${n} ${pl(n, 'portion', 'portioner')}, gick till sopbilen (${fee}).`, en: (n: number, fee: string) => `Yesterday's leftovers, ${n} ${pl(n, 'portion', 'portions')}, went to the bin lorry (${fee}).` },
    questions: {
      'root-veg': {
        question: { sv: 'Rostade rotfrukter från i går. Vad gör du av dem?', en: "Roasted root vegetables from yesterday. What do you make of them?" },
        options: {
          a: { sv: 'Mixar dem i dagens soppa och smakar av saltet på nytt', en: "Blend them into today's soup and taste for salt again" },
          b: { sv: 'Serverar dem som de är, till fullt pris', en: 'Serve them as they are, at full price' },
          c: { sv: 'Låter dem stå framme så att de är klara till kvällen', en: 'Leave them out so they are ready for the evening' }
        },
        why: { sv: 'Rester som kylts snabbt och stått kallt går att laga om. En soppa tar vara på smaken, och den kokas upp ordentligt innan den serveras.', en: 'Leftovers that were cooled quickly and kept cold can be cooked again. A soup keeps the flavour, and it is brought to the boil before it is served.' }
      },
      chicken: {
        question: { sv: 'Tillagad kyckling från i går, kyld över natten. Hur används den?', en: 'Cooked chicken from yesterday, chilled overnight. How is it used?' },
        options: {
          a: { sv: 'Samma tallrik igen, uppvärmd lite lätt', en: 'The same plate again, lightly warmed' },
          b: { sv: 'Rivs till en paj eller gratäng som värms genom till minst 70 °C', en: 'Pulled into a pie or gratin that is heated through to at least 70 °C' },
          c: { sv: 'Står i rumstemperatur till lunch, så går den fortare att värma', en: 'Kept at room temperature until lunch, so it warms faster' }
        },
        why: { sv: 'Kyckling som värms om ska bli genomvarm, minst 70 °C i mitten. En ny rätt ger också en ny tallrik, inte gårdagens.', en: 'Reheated chicken must be hot all the way through, at least 70 °C in the centre. A new dish also gives a new plate, not yesterday\'s.' }
      },
      pork: {
        question: { sv: 'Stekt fläsk från i går. Vilken rätt tar vara på det?', en: 'Fried pork from yesterday. Which dish makes use of it?' },
        options: {
          a: { sv: 'Pytt i panna med potatis och lök, stekt het', en: 'Pytt i panna, a hash with potato and onion, fried hot' },
          b: { sv: 'Kallt på tallrik som i går', en: 'Served cold on the plate, as yesterday' },
          c: { sv: 'Fryses och tinas igen till i kväll', en: 'Frozen and thawed again for tonight' }
        },
        why: { sv: 'Pytt i panna är en klassisk resträtt: köttet tärnas och steks hett tillsammans med potatis och lök.', en: 'Pytt i panna is a classic leftover dish: the meat is diced and fried hot with potato and onion.' }
      },
      'lake-fish': {
        question: { sv: 'Pocherad gös från i går, kyld direkt efter servicen. Vad gör du?', en: 'Poached pike-perch from yesterday, chilled right after service. What do you do?' },
        options: {
          a: { sv: 'Serverar den kall som varmrätt', en: 'Serve it cold as a main course' },
          b: { sv: 'Sparar den en vecka till', en: 'Keep it another week' },
          c: { sv: 'Gör fiskbiffar som steks genom i dag', en: 'Make fish cakes that are fried through today' }
        },
        why: { sv: 'Tillagad fisk håller kort. Den används nästa dag, och fiskbiffar som steks genom är ett sätt att ta vara på den.', en: 'Cooked fish keeps only a short time. It is used the next day, and fish cakes fried through are one way to make use of it.' }
      },
      dairy: {
        question: { sv: 'Gräddig efterrätt från i går. Hur hanteras den?', en: 'A cream dessert from yesterday. How is it handled?' },
        options: {
          a: { sv: 'Står framme vid kassan så att den är redo', en: 'Kept out by the till so it is ready' },
          b: { sv: 'Hålls kall hela tiden och serveras i dag', en: 'Kept cold the whole time and served today' },
          c: { sv: 'Fryses och tinas till kvällen', en: 'Frozen and thawed for the evening' }
        },
        why: { sv: 'Gräddiga efterrätter ska stå kallt hela tiden. Frysta och tinade separerar de ofta och blir grynig.', en: 'Cream desserts must be kept cold the whole time. Frozen and thawed, they often split and turn grainy.' }
      },
      lentils: {
        question: { sv: 'Kokta linser från i går. Vad gäller?', en: 'Cooked lentils from yesterday. What applies?' },
        options: {
          a: { sv: 'De håller i kylen några dagar och går till soppa eller sallad', en: 'They keep in the fridge for a few days and go into a soup or a salad' },
          b: { sv: 'Kokta linser måste kastas samma kväll', en: 'Cooked lentils must be thrown away the same evening' },
          c: { sv: 'De ska blötläggas igen innan de används', en: 'They must be soaked again before use' }
        },
        why: { sv: 'Kokta linser som kylts snabbt håller några dagar i kylen. De passar i soppa och sallad.', en: 'Cooked lentils cooled quickly keep a few days in the fridge. They suit a soup or a salad.' }
      },
      mushrooms: {
        question: { sv: 'Stekta kantareller från i går. Hur används de?', en: 'Fried chanterelles from yesterday. How are they used?' },
        options: {
          a: { sv: 'I en omelett eller sås, värmda ordentligt', en: 'In an omelette or a sauce, heated well' },
          b: { sv: 'Läggs i vatten över natten så att de håller sig fräscha', en: 'Put in water overnight to keep them fresh' },
          c: { sv: 'Serveras råa på toast', en: 'Served raw on toast' }
        },
        why: { sv: 'Stekta svampar går att använda nästa dag i en varm rätt. Kantareller äts tillagade, och vatten gör dem sladdriga.', en: 'Fried mushrooms can be used the next day in a hot dish. Chanterelles are eaten cooked, and water makes them soggy.' }
      },
      berries: {
        question: { sv: 'Lingonsorbet som stod i frysen hela natten. Vad gäller?', en: 'Lingonberry sorbet that stayed in the freezer all night. What applies?' },
        options: {
          a: { sv: 'Den ska kastas efter en natt', en: 'It must be thrown away after one night' },
          b: { sv: 'Om den aldrig tinat går den att servera i dag', en: 'If it never thawed, it can be served today' },
          c: { sv: 'Den tinas och fryses om så att den blir mjukare', en: 'It is thawed and refrozen to make it softer' }
        },
        why: { sv: 'En sorbet som stått fryst hela tiden går att servera. Tinad och omfryst får den iskristaller och blir sämre.', en: 'A sorbet kept frozen the whole time can be served. Thawed and refrozen, it forms ice crystals and gets worse.' }
      },
      meat: {
        question: { sv: 'Långkokt kött från i går. Vilken rätt tar vara på det?', en: 'Slow-cooked meat from yesterday. Which dish makes use of it?' },
        options: {
          a: { sv: 'En ragu eller gryta som kokas upp i dag', en: 'A ragù or a stew brought to the boil today' },
          b: { sv: 'Kallt på tallrik som i går', en: 'Served cold on the plate, as yesterday' },
          c: { sv: 'Står framme så att köttet mjuknar', en: 'Left out so the meat softens' }
        },
        why: { sv: 'Långkokt kött blir ofta bättre dagen efter i en ragu eller gryta. Den kokas upp ordentligt innan den serveras.', en: 'Slow-cooked meat is often better the next day in a ragù or a stew. It is brought to the boil before it is served.' }
      }
    }
  },
  // ORDER 285 — kvällens resultat (R1): vad spelaren vann och förlorade.
  result: {
    // ORDER 285 — texterna ur Designs leverans 2026-09-29 (evening.*), utan
    // premiärens namngivna gäster och personal (de kommer med 286–288).
    kicker: { sv: (day: string) => `${day} · kvällens resultat`, en: (day: string) => `${day} · tonight's result` },
    title: { sv: 'Så gick kvällen', en: 'How the evening went' },
    stream: { sv: 'Kvällen, i den ordning det hände', en: 'The evening, in the order it happened' },
    gains: { sv: 'Det kvällen gav', en: 'What the evening gave' },
    stepsOf: { sv: (c: number, n: number) => `${c} av ${n} steg`, en: (c: number, n: number) => `${c} of ${n} ${pl(n, 'step', 'steps')}` },
    truck: { sv: 'Sopbilen', en: 'The bin lorry' },
    truckLine: { sv: (kg: string) => `${kg} till sopbilen`, en: (kg: string) => `${kg} to the bin lorry` },
    chance: { sv: 'I rummet', en: 'In the room' },
    guests: { sv: (n: number) => `${n} ${pl(n, 'gäst', 'gäster')} in`, en: (n: number) => `${n} ${pl(n, 'guest', 'guests')} in` },
    none: { sv: 'Inga situationer eller händelser i kväll.', en: 'No situations or events tonight.' },
    waste: { sv: 'Svinn', en: 'Waste' },
    wasteNote: { sv: 'Till sopbilen efter stängning', en: 'To the bin lorry after closing' },
    // ORDER 318 — vad som drog ned kvällen.
    drags: {
      title: { sv: 'Det här drog ned kvällen', en: 'What pulled the evening down' },
      waste: {
        sv: (thrown: string, fee: string) => `Svinn: ${thrown} i mat och dryck som slängdes, och ${fee} till sopbilen`,
        en: (thrown: string, fee: string) => `Waste: ${thrown} of food and drink thrown away, and ${fee} to the bin lorry`
      },
      wrong: {
        sv: (n: number, kr: string) => `Fel svar: ${n} ${n === 1 ? 'situation' : 'situationer'}, ${kr} i kassan`,
        en: (n: number, kr: string) => `Wrong answers: ${n} ${n === 1 ? 'situation' : 'situations'}, ${kr} from your cash`
      },
      stock: { sv: (kr: string) => `Inköp i dag: ${kr}`, en: (kr: string) => `Bought today: ${kr}` },
      note: { sv: 'Svinnets värde ingår i inköpen.', en: 'The value of the waste is part of the purchases.' }
    },
    won: { sv: 'Vann', en: 'Won' },
    lost: { sv: 'Förlorade', en: 'Lost' },
    even: { sv: 'Oförändrat', en: 'Unchanged' },
    rows: {
      money: { sv: 'Pengar', en: 'Money' },
      credits: { sv: 'Krediter', en: 'Credits' },
      reputation: { sv: 'Rykte', en: 'Reputation' },
      knowledge: { sv: 'Kunskap', en: 'Knowledge' },
      experience: { sv: 'Erfarenhet', en: 'Experience' },
      social: { sv: 'Social hållbarhet', en: 'Social sustainability' },
      economic: { sv: 'Ekonomisk hållbarhet', en: 'Economic sustainability' },
      ecological: { sv: 'Ekologisk hållbarhet', en: 'Ecological sustainability' }
    },
    notes: {
      money: { sv: (rev: string, cost: string) => `Intäkter ${rev} minus inköp, löner och avgifter ${cost}`, en: (rev: string, cost: string) => `Takings ${rev} minus purchases, wages and fees ${cost}` },
      // ORDER 314 — Stå för ditt svar är borttagen; krediterna kommer ur situationerna.
      credits: { sv: 'Rätta svar i kvällens situationer', en: 'Right answers in tonight’s situations' },
      reputation: { sv: 'Nöjda gäster höjer, gäster som går sänker', en: 'Happy guests raise it, guests who leave lower it' },
      knowledge: { sv: (r: number, n: number) => `${r} av ${n} steg rätt i kvällens situationer`, en: (r: number, n: number) => `${r} of ${n} ${pl(n, 'step', 'steps')} right in tonight's situations` },
      experience: { sv: (g: number, rk: number) => `${g} ${pl(g, 'gäst', 'gäster')} serverade, ${rk} ${pl(rk, 'situation', 'situationer')} tagna`, en: (g: number, rk: number) => `${g} ${pl(g, 'guest', 'guests')} served, ${rk} ${pl(rk, 'situation', 'situations')} handled` },
      social: { sv: 'Gästerna och laget: nöjdhet, köer och ork', en: 'The guests and the team: satisfaction, queues and stamina' },
      economic: { sv: (m: string) => `Marginal ${m} av kvällens intäkt`, en: (m: string) => `Margin ${m} of tonight's takings` },
      ecological: { sv: (kg: string) => `Råvarorna och svinnet: ${kg} till sopbilen`, en: (kg: string) => `Ingredients and waste: ${kg} to the bin lorry` }
    },
    continue: { sv: 'Till kvällens lärdom', en: "To tonight's lesson" },
    points: { sv: (v: string) => `${v} poäng`, en: (v: string) => `${v} pts` },
    // ORDER 287a — hållbarheterna som nivåer 0–10 med förra kvällens nivå.
    level: { sv: (n: number, max: number) => `${n} av ${max}`, en: (n: number, max: number) => `${n} of ${max}` },
    previousLevel: { sv: (n: number) => `Förra kvällen ${n}`, en: (n: number) => `Last evening ${n}` },
    kg: { sv: (v: string) => `${v} kg`, en: (v: string) => `${v} kg` }
  },
  // ORDER 290 — ljudet i menyn.
  sound: {
    label: { sv: 'Ljud', en: 'Sound' },
    on: { sv: 'På', en: 'On' },
    off: { sv: 'Av', en: 'Off' },
    volume: { sv: 'Volym', en: 'Volume' }
  },
  // ORDER 290 — kunskapspyramiden i raketkortet och kvällens resultat.
  pyramid: {
    aria: { sv: (n: number, of: number) => `Kunskapspyramiden: ${n} av ${of} våningar`, en: (n: number, of: number) => `Knowledge pyramid: ${n} of ${of} ${pl(of, 'level', 'levels')}` },
    full: { sv: 'Hela pyramiden!', en: 'The whole pyramid!' },
    tonight: { sv: 'Kvällens pyramider', en: "Tonight's pyramids" }
  },
  // ORDER 290 — byn och tillbaka.
  // ORDER 290 — serviceläget: panelerna fälls ihop under servicen.
  drawer: {
    show: { sv: 'Visa panelerna', en: 'Show panels' },
    hide: { sv: 'Fäll ihop panelerna', en: 'Hide panels' },
    amountsOn: { sv: 'Visa belopp', en: 'Show amounts' },
    amountsOff: { sv: 'Dölj belopp', en: 'Hide amounts' }
  },
  // ORDER 290 — kvällens insats när dörrarna öppnas, och överföringen.
  stake: {
    kicker: { sv: 'Kvällens insats', en: "Tonight's stake" },
    lines: {
      ingredients: { sv: 'Råvaror', en: 'Ingredients' },
      staff: { sv: 'Personal', en: 'Staff' },
      dj: { sv: 'DJ', en: 'DJ' },
      investments: { sv: 'Satsningar', en: 'Initiatives' },
      competence: { sv: 'Kompetens', en: 'Training' },
      interest: { sv: 'Räntan', en: 'Interest' }
    },
    total: { sv: 'Break-even', en: 'Break-even' },
    note: { sv: 'Kvällskassan ska fylla linjen innan kvällen går plus.', en: 'Tonight’s takings have to reach the line before the evening makes money.' }
  },
  transfer: {
    kicker: { sv: 'Efter servicen', en: 'After service' },
    title: { sv: 'Kvällens resultat till kontot', en: "Tonight's result to the account" },
    revenue: { sv: 'Kvällskassan', en: "Tonight's takings" },
    variable: { sv: 'Råvaror och sopbilen', en: 'Ingredients and the bin lorry' },
    contribution: { sv: 'Täckningsbidrag', en: 'Contribution margin' },
    ratio: { sv: 'Täckningsgrad', en: 'Contribution ratio' },
    fixed: { sv: 'Personal, DJ, satsningar, kompetens och ränta', en: 'Staff, DJ, initiatives, training and interest' },
    result: { sv: 'Kvällens resultat', en: "Tonight's result" },
    till: { sv: 'Kvällskassan', en: "Tonight's takings" },
    account: { sv: 'Företagskontot', en: 'Company account' },
    breakEven: { sv: (be: string) => `Break-even ${be}`, en: (be: string) => `Break-even ${be}` },
    toAccount: { sv: 'Förs till kontot', en: 'Transferred to the account' },
    fromAccount: { sv: 'Dras från kontot', en: 'Taken from the account' },
    morningNote: { sv: 'Råvarorna och satsningarna betalades i morse. Lönerna och räntan dras i kväll.', en: 'The ingredients and initiatives were paid this morning. Wages and interest are paid tonight.' },
    forecastWeeks: {
      sv: (w: number) => `Med det här konceptet klarar du dig ${w} ${pl(w, 'vecka', 'veckor')}.`,
      en: (w: number) => `With this concept you last ${w} ${pl(w, 'week', 'weeks')}.`
    },
    forecastSeason: { sv: 'Med det här konceptet klarar du dig resten av säsongen.', en: 'With this concept you last the rest of the season.' },
    continue: { sv: 'Till kvällens resultat', en: "To tonight's result" },
    // Raketernas kassa i kväll (negativt belopp = en intäkt).
    incidents: { sv: 'Kvällens händelser', en: "Tonight's events" },
    // ORDER 291 — sopbilen i resten, och kurserna som investering.
    waste: { sv: 'Sopbilen', en: 'The bin lorry' },
    courses: { sv: 'Kurser', en: 'Courses' },
    coursesSub: { sv: 'En investering, inte kvällens kostnad', en: "An investment, not tonight's cost" }
  },
  // Satsningarna (activities.ts ACTIVITY_CATALOGUE). ORDER 291: alla på
  // båda språken, inte bara DJ:n.
  activityText: {
    'train-service': {
      name: { sv: 'Utbilda matsalspersonalen', en: 'Train the floor staff' },
      description: { sv: 'En halvtimmes genomgång av tempot vid passet och rytmen vid borden.', en: 'A half-hour run-through of the pace at the pass and the rhythm at the tables.' }
    },
    'runner-shift': {
      name: { sv: 'Ta in en springare', en: 'Bring in a runner' },
      description: { sv: 'Ett par extra händer som bär ut tallrikar och dukar av.', en: 'An extra pair of hands to carry out plates and clear tables.' }
    },
    'local-sourcing': {
      name: { sv: 'Lokala råvaror i kväll', en: 'Local ingredients tonight' },
      description: { sv: 'Små gårdar i närheten: högre styckpris, kortare kedja.', en: 'Small farms nearby: a higher unit price, a shorter supply chain.' }
    },
    'wine-tasting': {
      name: { sv: 'Vinprovning med laget', en: 'Wine tasting with the team' },
      description: { sv: 'Laget kan vinlistan, och merförsäljningen kommer av sig själv.', en: 'The team knows the wine list, and the extra sales come on their own.' }
    },
    'guest-chef': {
      name: { sv: 'Gästkock för kvällen', en: 'Guest chef for the evening' },
      description: { sv: 'En vän till huset lagar maten, och passet skickar ut något gästerna pratar om.', en: 'A friend of the house cooks, and the pass sends out something the guests talk about.' }
    },
    'compost-audit': {
      name: { sv: 'Genomgång av kökets kompost', en: 'Review of the kitchen compost' },
      description: { sv: 'Gå igenom kärlen och flödet i förberedelsen. Små ändringar håller när någon har ett öga på dem.', en: 'Go through the bins and the flow in the prep. Small changes hold when someone keeps an eye on them.' }
    },
    'after-work': {
      name: { sv: 'AW i källaren', en: 'After work in the cellar' },
      description: { sv: 'En skylt på Prästgatan och ett billigare glas från fem. Byborna kommer efter jobbet.', en: 'A sign on Prästgatan and a cheaper glass from five. The villagers come after work.' }
    },
    // ORDER 350O (fynd 4-8, verksamhetsfilter) — "Ett bord på torget" bytt till "Ett stånd på torget"
    // så raden passar också vagnens spelgång (ordet "bord" väcker restaurang-föreställning).
    'square-tasting': {
      name: { sv: 'Provsmakning på torget', en: 'A tasting on the square' },
      description: { sv: 'Ett stånd på torget med vinet och något att äta till. Den som smakar kommer in i kväll.', en: 'A stand on the square with the wine and a bite to go with it. Those who taste come in tonight.' }
    },
    'book-dj': {
      name: { sv: 'DJ i kväll', en: 'A DJ tonight' },
      description: { sv: 'Musik från nio, och alla som sitter tar ett glas till. Köp vin till. Lönar sig en full kväll, och mest när det inte är varje kväll.', en: 'Music from nine o’clock, and everyone seated orders another glass. Stock up on wine. It pays on a full evening, and most when it isn’t every evening.' }
    }
  },
  // ORDER 291 — rätter, råvaror och leverantörer (m4Catalogue.ts) på
  // spelarens språk. Katalogens `name` läser härifrån.
  catalogue: {
    dish: {
      'root-soup': { sv: 'Rotfruktssoppa', en: 'Root vegetable soup' },
      'chicken-plate': { sv: 'Kyckling med rotfrukter', en: 'Chicken with root veg' },
      'pork-plate': { sv: 'Fläsk med rotfrukter', en: 'Pork with root veg' },
      'lamb-plate': { sv: 'Lamm med rotfrukter', en: 'Lamb with root veg' },
      'game-plate': { sv: 'Vilt med rotfrukter', en: 'Game with root veg' },
      'fish-plate': { sv: 'Pocherad gös', en: 'Poached pike-perch' },
      'dairy-dessert': { sv: 'Gräddessert', en: 'Cream dessert' },
      'lentil-plate': { sv: 'Rostade rotfrukter med linser', en: 'Roast roots with lentils' },
      'chanterelle-toast': { sv: 'Kantareller på toast', en: 'Chanterelles on toast' },
      'lingon-sorbet': { sv: 'Lingonsorbet', en: 'Lingonberry sorbet' },
      'beer-pairing': { sv: 'Lokal öl till maten', en: 'Local beer with the meal' },
      'house-wine-glass': { sv: 'Grüner Veltliner, per glas', en: 'Grüner Veltliner, by the glass' },
      'fine-wine-glass': { sv: 'Pinot Noir, per glas', en: 'Pinot Noir, by the glass' },
      'house-wine-bottle': { sv: 'Grüner Veltliner, flaska', en: 'Grüner Veltliner, bottle' },
      'fine-wine-bottle': { sv: 'Pinot Noir, flaska', en: 'Pinot Noir, bottle' },
      'alcohol-free-glass': { sv: 'Alkoholfritt mousserande lingon', en: 'Alcohol-free sparkling lingonberry' },
      // ORDER 307 — varorna från krogens leverantörer.
      'char-plate': { sv: 'Rökt röding', en: 'Smoked Arctic char' },
      'brie-plate': { sv: 'Brie de Meaux med honung', en: 'Brie de Meaux with honey' },
      'munster-plate': { sv: 'Munster med kumminbröd', en: 'Munster with cumin bread' },
      'vasterbotten-plate': { sv: 'Västerbottensost med hjortron', en: 'Västerbotten cheese with cloudberries' },
      'jamon-plate': { sv: 'Jamón ibérico de bellota', en: 'Jamón ibérico de bellota' },
      'chablis-glass': { sv: 'Chablis, per glas', en: 'Chablis, by the glass' },
      'riesling-glass': { sv: 'Riesling från Mosel, per glas', en: 'Mosel Riesling, by the glass' },
      'priorat-bottle': { sv: 'Priorat, flaska', en: 'Priorat, bottle' }
    },
    ingredient: {
      'root-veg': { sv: 'rotfrukter', en: 'root vegetables' },
      'leaf-veg': { sv: 'bladgrönt', en: 'leafy greens' },
      herbs: { sv: 'färska örter', en: 'fresh herbs' },
      chicken: { sv: 'kyckling', en: 'chicken' },
      pork: { sv: 'fläsk', en: 'pork' },
      lamb: { sv: 'lamm', en: 'lamb' },
      game: { sv: 'vilt (hjort)', en: 'game (deer)' },
      'lake-fish': { sv: 'gös', en: 'pike-perch' },
      eggs: { sv: 'ägg', en: 'eggs' },
      dairy: { sv: 'mejeri', en: 'dairy' },
      flour: { sv: 'mjöl', en: 'flour' },
      lentils: { sv: 'linser', en: 'lentils' },
      mushrooms: { sv: 'kantareller', en: 'chanterelles' },
      berries: { sv: 'lingon', en: 'lingonberries' },
      beer: { sv: 'öl (dryck)', en: 'beer (drink)' },
      'house-wine': { sv: 'husets vin', en: 'house wine' },
      'fine-wine': { sv: 'fint vin', en: 'fine wine' },
      'alcohol-free': { sv: 'alkoholfritt mousserande', en: 'alcohol-free sparkling' },
      char: { sv: 'röding', en: 'Arctic char' },
      chablis: { sv: 'Chablis', en: 'Chablis' },
      riesling: { sv: 'Riesling från Mosel', en: 'Mosel Riesling' },
      priorat: { sv: 'Priorat', en: 'Priorat' },
      brie: { sv: 'Brie de Meaux', en: 'Brie de Meaux' },
      munster: { sv: 'Munster', en: 'Munster' },
      vasterbotten: { sv: 'Västerbottensost', en: 'Västerbotten cheese' },
      jamon: { sv: 'jamón ibérico', en: 'jamón ibérico' }
    },
    supplier: {
      wholesaler: { sv: 'Bergslagens grossist', en: 'Bergslagen wholesaler' },
      'local-veg': { sv: 'Grythyttans odlare', en: 'Grythyttan growers' },
      organic: { sv: 'Örebros ekogårdar', en: 'Örebro organic farms' },
      'meat-game': { sv: 'Bergslagens kött & vilt', en: 'Bergslagen meat & game' },
      'lake-fish': { sv: 'Hjälmarens insjöfisk', en: 'Hjälmaren lake fish' },
      brewery: { sv: 'Nora bryggeri', en: 'Nora brewery' },
      'wine-merchant': { sv: 'Bergslagens vinhandlare', en: 'Bergslagen wine merchant' }
    }
  },
  // ORDER 291 — händelseloggens rader ur reducer.ts på spelarens språk.
  simEvent: {
    shortDelivery: { sv: (s: string, r: number, u: number, i: string) => `Kort leverans: ${s} levererade ${r} av ${u} ${i}.`, en: (s: string, r: number, u: number, i: string) => `Short delivery: ${s} delivered ${r} of ${u} ${i}.` },
    ranOut: { sv: (d: string) => `${d} är slut — köket har inga råvaror kvar.`, en: (d: string) => `${d} has run out — the kitchen has no ingredients left.` },
    guestLeftMissing: { sv: (d: string) => `En gäst gick — ${d} fanns inte i kväll.`, en: (d: string) => `A guest left — ${d} was not available tonight.` },
    substituted: { sv: (want: string, got: string) => `En gäst ville ha ${want}; köket serverade ${got} i stället.`, en: (want: string, got: string) => `A guest wanted ${want}; the kitchen served ${got} instead.` },
    agencyIn: { sv: 'Bemanning inringd — laget växer för kvällen.', en: 'Agency staff called in — the team grows for the evening.' },
    agencyDeclined: { sv: 'Bemanningen tackades nej till — laget märker att ingen hjälp kom.', en: 'Declined agency staff — the team notices that no help came.' },
    hired: { sv: (r: string, d: number) => `Anställde ${r} — kontrakt till dag ${d}.`, en: (r: string, d: number) => `Hired ${r} — contract until day ${d}.` },
    terrace: { sv: 'Uteplatsen öppnade. Ståbord ute på gatan.', en: 'Terrace opened. Standing tables out on the street.' },
    cutShort: {
      sv: (where: 'kitchen' | 'room' | 'house') => `Kvällen tog slut i förtid — ${where === 'kitchen' ? 'köket' : where === 'room' ? 'matsalspersonalen' : 'huset'} höll inte.`,
      en: (where: 'kitchen' | 'room' | 'house') => `The evening was cut short — ${where === 'kitchen' ? 'the kitchen' : where === 'room' ? 'the room' : 'the house'} could not keep up.`
    },
    mentor: { sv: (c: string) => `Åsa: ${c}`, en: (c: string) => `Åsa: ${c}` },
    scenarioChose: { sv: (c: string) => `Scenario: valde ${c}`, en: (c: string) => `Scenario: chose ${c}` }
  },
  // ORDER 291 — kassabokens rader (EveningAccountPanel) på spelarens språk.
  ledgerCause: {
    investment: { sv: (n: string) => `Satsning: ${n}`, en: (n: string) => `Initiative: ${n}` },
    investmentRefunded: { sv: (n: string) => `Satsning återbetald: ${n}`, en: (n: string) => `Initiative refunded: ${n}` },
    investmentEffect: { sv: (n: string) => `Satsningens följd: ${n}`, en: (n: string) => `Initiative effect: ${n}` },
    purchase: { sv: (u: number, i: string, s: string) => `Inköp ${u}× ${i} från ${s}`, en: (u: number, i: string, s: string) => `Purchase ${u}× ${i} from ${s}` },
    bankLoan: { sv: (tier: string) => `Banklån (${tier})`, en: (tier: string) => `Bank loan (${tier})` },
    latePayment: { sv: 'Sen betalning från en gäst', en: 'Late payment from a guest' },
    wage: { sv: (r: string) => `Lön: ${r}`, en: (r: string) => `Wage: ${r}` },
    idleStaff: { sv: (d: number) => `Personal utanför servicen (dag ${d})`, en: (d: number) => `Staff cost outside service (day ${d})` },
    agency: { sv: (r: string) => `Bemanning: ${r} i kväll`, en: (r: string) => `Agency staff: ${r} tonight` },
    // ORDER 316 — fikat: kostnaden för ett svar (varor som kastas, en extra hand).
    fika: { sv: 'Fikat efter stängning: följden av beslutet', en: 'Coffee after closing: the decision’s cost' },
    severance: { sv: (r: string, d: number) => `Avgångsvederlag: ${r} (${d} ${d === 1 ? 'dag' : 'dagar'} kvar)`, en: (r: string, d: number) => `Severance pay: ${r} (${d} ${d === 1 ? 'day' : 'days'} left)` },
    revenue: {
      sv: (lunch: boolean, covers: number) => `Försäljning ${lunch ? 'lunch' : 'middag'}${covers > 0 ? ` (${covers} kuvert)` : ''}`,
      en: (lunch: boolean, covers: number) => `Revenue ${lunch ? 'lunch' : 'dinner'}${covers > 0 ? ` (${covers} covers)` : ''}`
    },
    ingredients: {
      sv: (lunch: boolean, covers: number) => `Råvaror — ${lunch ? 'lunch' : 'middag'}${covers > 0 ? ` — ${covers} kuvert` : ''}`,
      en: (lunch: boolean, covers: number) => `Ingredients — ${lunch ? 'lunch' : 'dinner'}${covers > 0 ? ` — ${covers} covers` : ''}`
    }
  },
  // ORDER 291 — morgonens ändringar i kvällsberättelsen (reducer.ts
  // observerVoiceForPolicyChange) och i händelseloggen.
  policyVoice: {
    trainingUp: { sv: 'Du höjde utbildningsnivån för i dag', en: 'You raised the training level for today' },
    trainingDown: { sv: 'Du sänkte utbildningsnivån för i dag', en: 'You lowered the training level for today' },
    pricesLow: { sv: 'Du sänkte priserna för i dag', en: 'You lowered prices for today' },
    pricesMid: { sv: 'Du satte priserna på mellannivå för i dag', en: 'You set prices to medium for today' },
    pricesHigh: { sv: 'Du höjde priserna för i dag', en: 'You raised prices for today' },
    supplyBasic: { sv: 'Du gick ner till grundleverantören för i dag', en: 'You went down to the basic supplier for today' },
    supplySelected: { sv: 'Du valde utvalda leverantörer för i dag', en: 'You chose selected suppliers for today' },
    supplyPremium: { sv: 'Du gick över till premiumleveranser för i dag', en: 'You moved to premium supply for today' },
    changed: { sv: (parts: string) => `Ändrat: ${parts}`, en: (parts: string) => `Changed: ${parts}` }
  },
  // ORDER 291 — platsnamnet överst i byn (ui/ViewLabel.tsx).
  viewLabel: {
    grythyttan: { sv: 'Grythyttan', en: 'Grythyttan' },
    kvarteret: { sv: 'Kvarteret', en: 'The Block' },
    vinbaren: { sv: 'Vinbaren', en: 'The Wine Bar' }
  },
  // ORDER 291 — kvällsberättelsens första mening om morgonens val.
  activityChosen: {
    sv: (list: string) => `I dag valde du: ${list}.`,
    en: (list: string) => `Today you chose: ${list}.`
  },
  // ORDER 350Q — kvällens resultat listar de rader som stod på menyn och deras samlade effekt.
  menuRowsChosen: {
    sv: (list: string, pct: number) => `På menyn: ${list}. Notan var ${pct >= 0 ? '+' : ''}${pct}% mot grundmenyn.`,
    en: (list: string, pct: number) => `On the menu: ${list}. The bill was ${pct >= 0 ? '+' : ''}${pct}% versus the base menu.`
  },
  listAnd: { sv: 'och', en: 'and' },
  // ORDER 290 — svarens följd som händelser i rummet, över bordet.
  // ORDER 292 — följder nästa dag i bokningsboken (sim/nextDay.ts).
  nextDay: {
    what: {
      sommellerie: { sv: 'vin', en: 'wine' },
      kok: { sv: 'mat', en: 'food' },
      service: { sv: 'service', en: 'service' }
    },
    thanks: {
      sv: (n: number, what: string) => `${n} ${pl(n, 'bokning', 'bokningar')} tack vare gårdagens ${what}`,
      en: (n: number, what: string) => `${n} ${pl(n, 'booking', 'bookings')} thanks to yesterday's ${what}`
    },
    lost: {
      sv: (n: number, what: string) => `${n} ${pl(n, 'avbokning', 'avbokningar')} efter gårdagens ${what}`,
      en: (n: number, what: string) => `${n} ${pl(n, 'cancellation', 'cancellations')} after yesterday's ${what}`
    },
    note: { sv: 'Gårdagens svar', en: "Yesterday's answers" }
  },
  // ORDER 292 — rusningarna: vågorna, kön vid dörren och spelarens val.
  rush: {
    waves: {
      cars: { sv: 'Bilarna från Örebro och Karlstad', en: 'The cars from Örebro and Karlstad' },
      bus: { sv: 'Bussen', en: 'The coach' }
    },
    arrives: {
      sv: (label: string, n: number) => `${label} kommer: ${n} ${pl(n, 'gäst', 'gäster')} på väg till dörren.`,
      en: (label: string, n: number) => `${label} ${label.startsWith('The cars') ? 'arrive' : 'arrives'}: ${n} ${pl(n, 'guest', 'guests')} on the way to the door.`
    },
    notice: {
      sv: (label: string, n: number, parties: number) => `${label} är här · ${n} ${pl(n, 'gäst', 'gäster')} i ${parties} ${pl(parties, 'sällskap', 'sällskap')}`,
      en: (label: string, n: number, parties: number) => `${label} ${label.startsWith('The cars') ? 'are' : 'is'} here · ${n} ${pl(n, 'guest', 'guests')} in ${parties} ${pl(parties, 'party', 'parties')}`
    },
    queueTitle: { sv: 'Kön vid dörren', en: 'The queue at the door' },
    queueHint: { sv: 'Den som kom först får bord först. Välj ett sällskap för att ge det nästa lediga bord.', en: 'First come, first seated. Pick a party to give it the next free table.' },
    party: {
      sv: (n: number, who: string) => `${n === 1 ? 'En gäst' : `${n} gäster`} · ${who}`,
      en: (n: number, who: string) => `${n === 1 ? 'One guest' : `${n} guests`} · ${who}`
    },
    waited: { sv: (sec: number) => `väntat ${sec} s`, en: (sec: number) => `waited ${sec} s` },
    impatient: { sv: 'otålig', en: 'impatient' },
    seatFirst: { sv: 'Bord först', en: 'Seat first' },
    chosen: { sv: 'Får nästa bord', en: 'Gets the next table' },
    patienceAria: { sv: (pct: number) => `Tålamod ${pct} %`, en: (pct: number) => `Patience ${pct}%` },
    walkIn: { sv: 'utan bokning', en: 'walk-in' }
  },
  // ORDER 288 — byn och konkurrensen: rivalerna, nivåerna, aviseringarna,
  // jämförelsen efter kvällen och tidningens rankning.
  village: {
    // ORDER 290 — knappen till byn och tillbaka.
    out: { sv: 'Byn', en: 'Village' },
    back: { sv: 'Tillbaka till krogen', en: 'Back to your place' },
    keyHint: { sv: 'Tangenten V', en: 'Key V' },
    // ORDER 300 §7 — "Tannin, din krog".
    playerNamed: { sv: (name: string) => `${name}, din krog`, en: (name: string) => `${name}, your place` },
    venues: {
      player: { sv: 'Din krog', en: 'Your place' },
      torgkrogen: { sv: 'Torgkrogen', en: 'Torgkrogen' },
      'pizzeria-grytan': { sv: 'Pizzeria Grytan', en: 'Pizzeria Grytan' },
      sjoboden: { sv: 'Sjöboden', en: 'The Boathouse' },
      'hotellets-matsal': { sv: 'Hotellets matsal', en: 'The hotel dining room' },
      grillvagnen: { sv: 'Grillvagnen', en: 'The grill truck' },
      tacovagnen: { sv: 'Tacovagnen', en: 'The taco truck' }
    } as Record<string, { sv: string; en: string }>,
    food: {
      torgkrogen: { sv: 'Husmanskost och dagens rätt', en: 'Home cooking and a dish of the day' },
      'pizzeria-grytan': { sv: 'Pizza och kebab, stora portioner', en: 'Pizza and kebab, large portions' },
      sjoboden: { sv: 'Fisk och skaldjur från sjöarna', en: 'Fish from the lakes' },
      'hotellets-matsal': { sv: 'Vita dukar och ett stort vinkort', en: 'White tablecloths and a long wine list' },
      grillvagnen: { sv: 'Burgare från vagnen', en: 'Burgers from the truck' },
      tacovagnen: { sv: 'Tacos och lemonad', en: 'Tacos and lemonade' }
    } as Record<string, { sv: string; en: string }>,
    spots: {
      torget: { sv: 'på torget', en: 'on the square' },
      'maltidens-hus': { sv: 'vid Måltidens hus', en: 'by the House of the Meal' },
      sjon: { sv: 'vid sjön', en: 'by the lake' }
    } as Record<string, { sv: string; en: string }>,
    // ORDER 332 D — kvarterens namn på nivån Byn (Designs D15 d15Strings.js quarter.*; Måltidens hus heter the House of the Meal på engelska, CLAUDE.md regel 7).
    districts: {
      torget: { sv: 'Torget', en: 'The square' },
      student: { sv: 'Studentkvarteret', en: 'The student quarter' },
      gastgivaregarden: { sv: 'Gästgivaregården och kyrkan', en: 'Gästgivaregården and the church' },
      campus: { sv: 'Campus och Måltidens hus', en: 'Campus and the House of the Meal' },
      sjon: { sv: 'Vid sjön', en: 'By the lake' }
    } as Record<string, { sv: string; en: string }>,
    // ORDER 388 D (D14c, Anders 2026-12-14 rev 2) — genvägens sida.
    // Strängarna gv.* ur documentation/leveranser/.../d14cStrings.js.
    genvag: {
      kicker: { sv: 'Start utan medalj', en: 'Starting without a medal' },
      title: { sv: 'Genvägen till foodtrucken', en: 'The shortcut to the food truck' },
      asaName: { sv: 'Åsa', en: 'Åsa' },
      asaRole: { sv: 'Din mentor i Måltidens hus', en: 'Your mentor at Måltidens Hus' },
      asaLine1: { sv: 'Du kan öppna redan nu, utan medalj. Men då lånar banken bara ut lite, hjulet bestämmer vad du ska laga, och du får inte stå på Torget. Magasinsgatan ger trogna gäster om du står kvar, och studenterna på Prästgatan pratar om dig.', en: 'You can open right now, without a medal. But then the bank lends only a little, the wheel decides what you cook, and you may not stand at Torget. Magasinsgatan gives you loyal guests if you stay, and the students on Prästgatan will talk about you.' },
      asaLine2: { sv: 'Klarar du bronsprovet först får du ett större lån, fler val på hjulet och Torget. Jag skulle börja i Måltidens hus.', en: 'Pass the bronze exam first and you get a bigger loan, more choices on the wheel and Torget. I would start at Måltidens Hus.' },
      shortcut: { sv: 'Genvägen', en: 'The shortcut' },
      shortcutSub: { sv: 'Utan medalj', en: 'No medal' },
      knowledge: { sv: 'Kunskapsvägen', en: 'The knowledge road' },
      knowledgeSub: { sv: 'Klara bronsprovet först', en: 'Pass the bronze exam first' },
      betterStart: { sv: 'Bättre start', en: 'Better start' },
      rowLoan: { sv: 'Lånet', en: 'The loan' },
      rowWheel: { sv: 'Köket', en: 'The cuisine' },
      rowPitch: { sv: 'Platserna', en: 'The pitches' },
      rowVillage: { sv: 'Byn ser', en: 'The village sees' },
      shortLoan: { sv: (sek: number) => `${sek} kr`, en: (sek: number) => `SEK ${sek}` },
      shortLoanSub: { sv: 'ett litet lån', en: 'a small loan' },
      knowLoan: { sv: (lo: number, hi: number) => `${lo}–${hi} kr`, en: (lo: number, hi: number) => `SEK ${lo}–${hi}` },
      knowLoanSub: { sv: 'efter provet och medaljerna · minst dubbelt så mycket', en: 'depending on the exam and your medals · at least twice as much' },
      shortWheel: { sv: 'Hjulet avgör', en: 'The wheel decides' },
      shortWheelSub: { sv: 'ett snurr, inget val', en: 'one spin, no choice' },
      knowWheel: { sv: 'Fler val', en: 'More choices' },
      knowWheelSub: { sv: 'snurra igen eller välj mellan två', en: 'spin again or choose between two' },
      shortPitch: { sv: 'Magasinsgatan eller Prästgatan', en: 'Magasinsgatan or Prästgatan' },
      shortPitchSub: { sv: 'trofasta bybor eller studenter som pratar · Torget kräver bronsmedalj', en: 'loyal villagers or students who talk · Torget requires a bronze medal' },
      knowPitch: { sv: 'Torget och mer', en: 'Torget and more' },
      knowPitchSub: { sv: (permit: number) => `Torget ingår i tillståndet, ${permit} kr i veckan · campus och sjön · Gästgivaregården med silver`, en: (permit: number) => `Torget included in the permit, SEK ${permit} a week · campus and the lake · Gästgivaregården with silver` },
      shortVillage: { sv: 'Ingen medalj', en: 'No medal' },
      shortVillageSub: { sv: 'gäster som läser medaljer går förbi', en: 'guests who read medals walk past' },
      knowVillage: { sv: 'Bronsmedalj', en: 'Bronze medal' },
      knowVillageSub: { sv: 'syns vid luckan', en: 'shown at the hatch' },
      btnKnow: { sv: 'Gå till Måltidens hus', en: 'Go to Måltidens Hus' },
      btnShort: { sv: 'Ta genvägen ändå', en: 'Take the shortcut anyway' },
      note: { sv: 'Genvägen går inte att ångra. Bronsprovet kan du göra när du vill, och då lånar banken ut mellanskillnaden.', en: 'The shortcut cannot be undone. You can sit the bronze exam whenever you like, and then the bank lends you the difference.' }
    },
    // ORDER 388 C (Anders 2026-12-18) — kvarterens kapital och vad som växer där.
    districtsCapital: {
      torget: { sv: 'Här växer kassan: flest gäster och flödet genom byn.', en: 'The till grows here: the most guests and the flow through the village.' },
      magasinsgatan: { sv: 'Här växer trofastheten: stamgäster som kommer tillbaka och följer med dig uppåt.', en: 'Loyalty grows here: regulars who come back and follow you upwards.' },
      prastgatan: { sv: 'Här sprids ryktet: studenterna pratar, om det som är bra och om det som inte är det.', en: 'Word spreads here: the students talk, about the good and the not so good.' },
      campus: { sv: 'Här växer meriten: kunniga gäster ger evidens i portfolion.', en: 'Merit grows here: knowledgeable guests add evidence to your portfolio.' },
      gastgivaregarden: { sv: 'Här väger recensionerna tyngst: kulturgästerna märker allt.', en: 'Reviews weigh most here: the cultural guests notice everything.' },
      sjon: { sv: 'Här belönas omsorg om naturen: lite svinn ger fler gäster vid vattnet.', en: 'Care for nature pays here: little waste brings more guests to the water.' },
      locked: { sv: (spot: string) => `${spot} · kräver bronsmedalj`, en: (spot: string) => `${spot} · requires a bronze medal` },
      lockedSilver: { sv: (spot: string) => `${spot} · kräver silvermedalj`, en: (spot: string) => `${spot} · requires a silver medal` },
      topUp: { sv: (sek: number) => `Du har klarat provet. Banken kan låna ut ${sek} kr till, mellanskillnaden mot kunskapsvägen.`, en: (sek: number) => `You have passed the exam. The bank can lend you SEK ${sek} more, the difference from the knowledge road.` },
      bokslut: { sv: (spot: string, effect: string) => `${spot}: ${effect}`, en: (spot: string, effect: string) => `${spot}: ${effect}` }
    } as Record<string, unknown>,
    // ORDER 333 F — vart kvarterets gäster gick i kväll och varför (sim/village.ts whereGuestsWent; avsnitt 8 punkt 6).
    whereWent: {
      heading: { sv: (district: string) => `Vart gästerna gick: ${district}`, en: (district: string) => `Where the guests went: ${district}` },
      rivalWon: {
        sv: (group: string, venue: string, topPct: number, playerPct: number, why: string) => `${group}: ${topPct} % valde ${venue}, ${why}. ${playerPct} % valde dig.`,
        en: (group: string, venue: string, topPct: number, playerPct: number, why: string) => `${group}: ${topPct}% chose ${venue}, ${why}. ${playerPct}% chose you.`
      },
      playerWon: {
        sv: (group: string, pct: number, why: string) => `${group}: ${pct} % valde dig, ${why}.`,
        en: (group: string, pct: number, why: string) => `${group}: ${pct}% chose you, ${why}.`
      },
      alone: { sv: (group: string) => `${group}: alla valde dig, ingen annan hade öppet.`, en: (group: string) => `${group}: all chose you, nobody else was open.` },
      whyRival: {
        price: { sv: 'där var notan lägre', en: 'the bill was lower there' },
        stars: { sv: 'där var ryktet bättre', en: 'its reputation was better' },
        taste: { sv: 'maten där passade dem bättre', en: 'the food there suited them better' },
        medals: { sv: 'de frågade efter medaljer', en: 'they asked for medals' },
        whole: { sv: 'de väger rätten, vinet och servicen', en: 'they weigh the food, the wine and the service' }
      },
      whyPlayer: {
        price: { sv: (v: string) => `din nota var lägre än hos ${v}`, en: (v: string) => `your bill was lower than at ${v}` },
        stars: { sv: (v: string) => `ditt rykte var bättre än hos ${v}`, en: (v: string) => `your reputation was better than ${v}'s` },
        taste: { sv: (v: string) => `din mat passade dem bättre än hos ${v}`, en: (v: string) => `your food suited them better than at ${v}` },
        medals: { sv: (v: string) => `de frågade efter medaljer, och du hade fler än ${v}`, en: (v: string) => `they asked for medals, and you had more than ${v}` },
        whole: { sv: (v: string) => `de väger rätten, vinet och servicen, och du låg före ${v}`, en: (v: string) => `they weigh the food, the wine and the service, and you were ahead of ${v}` }
      }
    },
    open: { sv: 'Öppet', en: 'Open' },
    closed: { sv: 'Stängt i kväll', en: 'Closed tonight' },
    tonight: {
      sv: (n: number) => `${n} ${pl(n, 'gäst', 'gäster')} i kväll`,
      en: (n: number) => `${n} ${pl(n, 'guest', 'guests')} tonight`
    },
    priceTag: { sv: (sek: string) => `omkring ${sek} kr per gäst`, en: (sek: string) => `about SEK ${sek} per guest` },
    starsAria: { sv: (n: number) => `${n} av 5 stjärnor`, en: (n: number) => `${n} of 5 stars` },
    controlHuman: { sv: 'spelare', en: 'player' },
    levels: {
      aria: { sv: 'Nivåer', en: 'Levels' },
      village: { sv: 'Byn', en: 'Village' },
      district: { sv: 'Kvarteret', en: 'Block' },
      street: { sv: 'Gatan', en: 'Street' },
      room: { sv: 'Krogen', en: 'Your place' },
      // ORDER 300 §6 — "Byn (V)".
      withKey: { sv: (name: string, key: string) => `${name} (${key})`, en: (name: string, key: string) => `${name} (${key})` },
      hint: {
        village: { sv: 'Krogarna och grupperna i byn', en: 'The restaurants and the groups in the village' },
        district: { sv: 'Gästflödet i kvarteret', en: 'The flow of guests in the block' },
        street: { sv: 'Vem som är på väg in', en: 'Who is on the way in' },
        room: { sv: 'Rummet', en: 'The room' }
      }
    },
    group: {
      sv: (n: number, who: string, to: string) => `${n === 1 ? 'En gäst' : `${n} gäster`} · ${who} · mot ${to}`,
      en: (n: number, who: string, to: string) => `${n === 1 ? 'One guest' : `${n} guests`} · ${who} · to ${to}`
    },
    onTheWay: {
      sv: (n: number) => `${n} ${pl(n, 'gäst', 'gäster')} på väg in`,
      en: (n: number) => `${n} ${pl(n, 'guest', 'guests')} on the way in`
    },
    notice: {
      busAnnounce: {
        sv: (n: number, at: string) => `En buss med ${n} turister anländer ${at}. De väljer krog efter rykte.`,
        en: (n: number, at: string) => `A coach with ${n} tourists arrives at ${at}. They choose by reputation.`
      },
      busChose: {
        sv: (n: number, to: string) => `Bussens ${n} turister går till ${to}.`,
        en: (n: number, to: string) => `The coach's ${n} tourists head for ${to}.`
      },
      busChoseYou: {
        sv: (n: number) => `Bussens ${n} turister valde din krog. De är på väg.`,
        en: (n: number) => `The coach's ${n} tourists chose your place. They are on their way.`
      },
      trucks: {
        sv: (lines: string) => `Vagnarna i kväll: ${lines}.`,
        en: (lines: string) => `The trucks tonight: ${lines}.`
      }
    },
    compare: {
      title: { sv: 'Kvällen i byn', en: 'The evening in the village' },
      lead: { sv: 'Så gick kvällen för byns krogar.', en: 'How the evening went for the village restaurants.' },
      venue: { sv: 'Krog', en: 'Restaurant' },
      guests: { sv: 'Gäster', en: 'Guests' },
      perGuest: { sv: 'Per gäst', en: 'Per guest' },
      perSeat: { sv: 'Per stol', en: 'Per seat' },
      stars: { sv: 'Stjärnor', en: 'Stars' },
      noSeats: { sv: 'står vid luckan', en: 'eats standing' },
      bus: { sv: (n: number) => `varav ${n} från bussen`, en: (n: number) => `${n} from the coach` },
      place: {
        sv: (rank: number, of: number) => `Din krog kom ${rank} av ${of} i gäster i kväll.`,
        en: (rank: number, of: number) => `Your place ranked ${rank} of ${of} for guests tonight.`
      },
      kr: { sv: (sek: string) => `${sek} kr`, en: (sek: string) => `SEK ${sek}` },
      next: { sv: 'Vidare', en: 'Continue' }
    },
    newspaper: {
      kicker: { sv: 'Byns krogar', en: 'The village restaurants' },
      title: { sv: 'Veckans rankning', en: "This week's ranking" },
      row: {
        sv: (rank: number, name: string, guests: number, perGuest: string) => `${rank}. ${name}: ${guests} gäster, ${perGuest} kr per gäst`,
        en: (rank: number, name: string, guests: number, perGuest: string) => `${rank}. ${name}: ${guests} guests, SEK ${perGuest} per guest`
      },
      rose: { sv: (name: string) => `${name} steg mest i ryktet den här veckan.`, en: (name: string) => `${name} rose the most in reputation this week.` },
      fell: { sv: (name: string) => `${name} föll mest.`, en: (name: string) => `${name} fell the most.` }
    }
  },
  answerEffects: {
    up: {
      sv: (table: number | null, n: number) => `${table !== null ? `Bord ${table} beställer mer` : 'Bordet beställer mer'}${n > 0 ? ` · ${n} ${pl(n, 'ny gäst', 'nya gäster')} in` : ''}`,
      en: (table: number | null, n: number) => `${table !== null ? `Table ${table} orders more` : 'The table orders more'}${n > 0 ? ` · ${n} new ${pl(n, 'guest', 'guests')} in` : ''}`
    },
    down: {
      sv: (table: number | null, n: number) => `${table !== null ? `Bord ${table} blir missnöjt` : 'Bordet blir missnöjt'}${n > 0 ? ` · ${n} ${pl(n, 'gäst', 'gäster')} i kön går` : ''}`,
      en: (table: number | null, n: number) => `${table !== null ? `Table ${table} is unhappy` : 'The table is unhappy'}${n > 0 ? ` · ${n} ${pl(n, 'guest', 'guests')} in the queue ${pl(n, 'leaves', 'leave')}` : ''}`
    },
    // ORDER 303 E — personalen saknade kunskapen för händelsen.
    hesitated: { sv: 'Personalen tvekar', en: 'The staff hesitate' },
    // ORDER 303 D — följderna efter hur allvarligt felet är, och avec vid rätt hela vägen.
    tips: {
      sv: (table: number | null) => `${table !== null ? `Bord ${table}` : 'Bordet'} lämnar mindre dricks`,
      en: (table: number | null) => `${table !== null ? `Table ${table}` : 'The table'} leaves a smaller tip`
    },
    complaint: {
      sv: (table: number | null) => `${table !== null ? `Bord ${table}` : 'Bordet'} klagar och beställer mindre`,
      en: (table: number | null) => `${table !== null ? `Table ${table}` : 'The table'} complains and orders less`
    },
    avec: {
      sv: (table: number | null) => `${table !== null ? `Bord ${table}` : 'Bordet'} stannar för avec`,
      en: (table: number | null) => `${table !== null ? `Table ${table}` : 'The table'} stays for an after-dinner drink`
    },
    // ORDER 292 — fel svar: en gäst vid bordet går och stolen blir tom.
    tableLeaves: {
      sv: (table: number | null) => `${table !== null ? `En gäst vid bord ${table} går` : 'En gäst går'} · stolen står tom`,
      en: (table: number | null) => `${table !== null ? `A guest at table ${table} leaves` : 'A guest leaves'} · the chair stands empty`
    }
  },
  // ORDER 292 — insatsen på raketkortet: bordet, notan och gästerna.
  rocketStake: {
    sv: (table: number | null, kr: string, guestsWord: string, guests: number, social: boolean) => `${table !== null ? `Bord ${table}` : 'Bordet'}: ${kr} och ${guestsWord} ${pl(guests, 'gäst', 'gäster')}${social ? `, ${guests > 1 ? 'en av dem tar' : 'som tar'} med sig byn` : ''}`,
    en: (table: number | null, kr: string, guestsWord: string, guests: number, social: boolean) => `${table !== null ? `Table ${table}` : 'The table'}: ${kr} and ${guestsWord} ${pl(guests, 'guest', 'guests')}${social ? `, ${guests > 1 ? 'one of them brings' : 'who brings'} the village along` : ''}`
  },
  rocketStakeAria: { sv: 'Det som står på spel', en: 'What is at stake' },
  // ORDER 287a — gästerna med kapital: bokningsboken (Designs skärm 1,
  // brief.book.*), strömmen, kvällens resultat och söndagstidningen (Designs
  // paper.seen.*). Namnen på gästerna med socialt kapital är egennamn.
  guestTypes: {
    socialNames: { sv: ['Lova Berg', 'Maja Lind', 'Ebba Strand', 'Hugo Ek', 'Nils Holm', 'Signe Dahl'], en: ['Lova Berg', 'Maja Lind', 'Ebba Strand', 'Hugo Ek', 'Nils Holm', 'Signe Dahl'] },
    label: {
      student: { sv: 'Studenter', en: 'Students' },
      middle: { sv: 'Medelinkomst', en: 'Middle income' },
      high: { sv: 'Höginkomst', en: 'High income' },
      social: { sv: 'Socialt kapital', en: 'Social capital' },
      billionaire: { sv: 'Mannen i guld', en: 'The man in gold' },
      // ORDER 307 — konceptet och varukorgen.
      tourist: { sv: 'Turister', en: 'Tourists' },
      gourmet: { sv: 'Gourmeter', en: 'Gourmets' },
      business: { sv: 'Affärsfolk', en: 'Business guests' }
    },
    book: {
      student: { sv: 'Studenter från Måltidens hus', en: 'Students from the House of the Meal' },
      middle: { sv: 'Par och familjer från byn', en: 'Couples and families from the village' },
      high: { sv: 'Bilar från Örebro och Karlstad', en: 'Cars from Örebro and Karlstad' },
      social: { sv: (name: string) => name, en: (name: string) => name },
      walkIns: { sv: 'Utan bokning', en: 'Walk-ins' },
      // ORDER 307 — med kvällens koncept.
      conceptMiddle: { sv: 'Bybor och turister', en: 'Villagers and tourists' },
      conceptHigh: { sv: 'Gourmeter och affärsfolk', en: 'Gourmets and business guests' }
    },
    bookNote: {
      student: { sv: 'Billig öl · tar platsen länge', en: 'Cheap beer · keep the table a long time' },
      middle: { sv: 'Den vanliga notan', en: 'The usual bill' },
      high: { sv: 'Frågar efter vinlistan · förväntar sig mer', en: 'Ask for the wine list · expect more' },
      social: { sv: 'Hälsar på alla · tar med sig byn om hen trivs', en: 'Greets everyone · brings the village if they enjoy it' },
      walkIns: { sv: 'Kommer när det finns plats', en: 'Come when there is room' },
      conceptHigh: { sv: 'Betalar mest · förlåter minst', en: 'Pay the most · forgive the least' }
    },
    bookNoteBuzz: {
      sv: (name: string, up: boolean) => up ? `${name} talade gott om er: fler gäster i kväll.` : `${name} talade illa om er: färre gäster i kväll.`,
      en: (name: string, up: boolean) => up ? `${name} spoke well of you: more guests tonight.` : `${name} spoke badly of you: fewer guests tonight.`
    },
    // Designs brief.greet.aside: miljardären är i byn.
    billionaireAside: { sv: 'Hotellet ringde. De har en ovanlig gäst i helgen.', en: 'The hotel called. They have an unusual guest this weekend.' },
    stream: {
      socialArrives: { sv: (name: string) => `${name} kommer in och hälsar på alla.`, en: (name: string) => `${name} comes in and greets everyone.` },
      socialGood: { sv: (name: string) => `${name} gick nöjd. Byn kommer att höra om kvällen.`, en: (name: string) => `${name} left happy. The village will hear about tonight.` },
      socialBad: { sv: (name: string) => `${name} gick missnöjd. Det sprids i byn.`, en: (name: string) => `${name} left unhappy. Word will spread.` },
      socialNeutral: { sv: (name: string) => `${name} gick. Inget att berätta om.`, en: (name: string) => `${name} left. Nothing to tell anyone.` },
      billionaireArrives: { sv: 'Mannen i guld kliver in. Rummet tystnar.', en: 'The man in gold walks in. The room goes quiet.' },
      billionaireTreats: {
        sv: (n: number) => `Mannen i guld bjuder hela salen på champagne: ${n} glas.`,
        en: (n: number) => `The man in gold buys champagne for the whole room: ${n} ${pl(n, 'glass', 'glasses')}.`
      }
    },
    result: {
      heading: { sv: 'Vilka som kom', en: 'Who came' },
      row: {
        sv: (n: number, kr: string) => `${n} ${pl(n, 'gäst', 'gäster')} · ${kr}`,
        en: (n: number, kr: string) => `${n} ${pl(n, 'guest', 'guests')} · ${kr}`
      },
      perGuest: { sv: (kr: string) => `${kr} per gäst`, en: (kr: string) => `${kr} per guest` },
      socialGood: { sv: (name: string) => `${name} gick nöjd: fler gäster de närmaste kvällarna.`, en: (name: string) => `${name} left happy: more guests the next few evenings.` },
      socialBad: { sv: (name: string) => `${name} gick missnöjd: färre gäster de närmaste kvällarna.`, en: (name: string) => `${name} left unhappy: fewer guests the next few evenings.` },
      socialNeutral: { sv: (name: string) => `${name} gick utan att bli imponerad. Inget sprids.`, en: (name: string) => `${name} left unimpressed. Nothing spreads.` },
      socialAway: { sv: (name: string) => `${name} kom aldrig.`, en: (name: string) => `${name} never came.` },
      billionaire: { sv: (kr: string) => `Mannen i guld åt här. Hans nota: ${kr}.`, en: (kr: string) => `The man in gold dined here. His bill: ${kr}.` },
      billionaireTreat: { sv: (n: number) => `Han bjöd salen på champagne, ${n} glas.`, en: (n: number) => `He bought the room champagne, ${n} ${pl(n, 'glass', 'glasses')}.` },
      billionaireElsewhere: { sv: 'Mannen i guld var i byn, men åt någon annanstans.', en: 'The man in gold was in the village, but dined somewhere else.' },
      billionaireLeft: { sv: 'Mannen i guld kom, men fick inget bord och gick.', en: 'The man in gold came in, but got no table and left.' }
    },
    paper: {
      seenKicker: { sv: 'Sett på stan', en: 'Seen in town' },
      oursTitle: { sv: (name: string) => `Mannen i guld åt på ${name}`, en: (name: string) => `The man in gold dined at ${name}` },
      oursBody: {
        sv: (weekday: string) => `Hela Storgatan stannade i ${weekday} när en hotellgäst i guld steg in. Han beställde det dyraste på listan.`,
        en: (weekday: string) => `All of Storgatan stopped on ${weekday} when a hotel guest in gold walked in. He ordered the most expensive things on the list.`
      },
      oursTreat: { sv: 'Sedan bjöd han hela salen på champagne.', en: 'Then he bought the whole room champagne.' },
      elsewhereTitle: { sv: 'Mannen i guld gick längs sjön', en: 'The man in gold walked by the lake' },
      // Designs paper.seen.body: han bor på hotellet och åt där. Byns övriga
      // krogar kommer med rivalerna (288a).
      hotel: { sv: 'Hotellets matsal', en: 'the hotel dining room' },

      elsewhereBody: {
        sv: (weekday: string, rival: string) => `Hela Sjövägen stannade i ${weekday} när en hotellgäst i guld tog en promenad runt sjön. Han åt på ${rival}.`,
        en: (weekday: string, rival: string) => `The whole lake road stopped on ${weekday} when a hotel guest in gold took a walk round the lake. He dined at ${rival}.`
      },
      // Tidningen skriver i ord, utan siffror (ORDER 267): vilka som kom mest.
      guestsMost: {
        sv: (first: string, second: string | null) => second ? `Flest gäster var ${first}, därefter ${second}.` : `Flest gäster var ${first}.`,
        en: (first: string, second: string | null) => second ? `Most guests were ${first}, followed by ${second}.` : `Most guests were ${first}.`
      },
      who: {
        student: { sv: 'studenter från Måltidens hus', en: 'students from the House of the Meal' },
        middle: { sv: 'par och familjer från byn', en: 'couples and families from the village' },
        high: { sv: 'bilar från Örebro och Karlstad', en: 'cars from Örebro and Karlstad' }
      },
      socialGood: { sv: (name: string) => `${name} talade gott om er i byn.`, en: (name: string) => `${name} spoke well of you around the village.` },
      socialBad: { sv: (name: string) => `${name} talade illa om er i byn.`, en: (name: string) => `${name} spoke badly of you around the village.` }
    }
  },
  // ORDER 286a — bildtexten vid figuren när raketen börjar i rummet (Designs
  // leverans 2, theatreStrings.ts rocket.*; bordet formateras i koden).
  theatre: {
    caption: {
      cutHand: { sv: 'Bartendern skär sig på en flaska', en: 'The bartender cuts a hand on a bottle' },
      smellWine: { sv: 'Värden luktar på vinet och ställer ned glaset', en: 'The host smells the wine and puts the glass down' },
      askPointMenu: { sv: (table: string) => `Gästen vid bord ${table} frågar och pekar i menyn`, en: (table: string) => `The guest at table ${table} asks and points at the menu` },
      walkToKitchen: { sv: 'En gäst går mot köket', en: 'A guest heads for the kitchen' }
    }
  },
  // ORDER 283 — introduktionen till de tre kunskapsformerna, första gången
  // spelaren kommer till Måltidens hus.
  // ORDER 301 (Anders 2026-10-04, documentation/foundation/KUNSKAPSGRUND_TRIAD.md):
  // tre korta kort och en rad om det dubbla greppet; citaten och källorna står
  // på sidan Kunskapsgrunden i Måltidsbiblioteket ("Läs mer"). Formerna är
  // TRIAD-modellens; ingen text påstår att Aristoteles definierade dem så.
  // ORDER 313 §4 (Anders 2026-10-06) — ny text, ersätter beslutet i 301.
  // Ingen hänvisning till Anders på den här skärmen; den står kvar i
  // Kunskapsgrunden i Måltidsbiblioteket och i eftertexterna.
  houseIntro: {
    label: { sv: 'Måltidens hus', en: 'The House of the Meal' },
    heading: { sv: 'Tre sätt att kunna', en: 'Three ways of knowing' },
    lead: {
      sv: 'På Nexus Grythyttan, Campus, går du kurser i Måltidens hus. Kunskapen du tränar och prövas i bygger på en modern tolkning av Aristoteles kunskapsbegrepp:',
      en: 'At Nexus Grythyttan, Campus, you take courses in the House of the Meal. The knowledge you train and are tested in builds on a modern reading of Aristotle’s concepts of knowledge:'
    },
    // ORDER 384C (Anders 2026-12-11, A6) — spelets kortform först.
    // ORDER 400 Del 3 (Anders 2026-12-18) — headline + description tillagd
    // från TABLE.treSattAttKunna (beslutets enda förlaga).
    forms: {
      sv: [
        { name: 'Veta', title: 'epistêmê', headline: 'Att kunna teoretiskt', description: 'Du förstår, kan förklara och resonera, även om du inte har gjort det själv.' },
        { name: 'Göra', title: 'technê', headline: 'Att kunna i kroppen', description: 'Du kan utföra det i ditt yrke, med händer och sinnen, så att det håller varje gång.' },
        { name: 'Bedöma', title: 'phronêsis', headline: 'Att kunna i stunden', description: 'I den konkreta situationen väger du samman det du vet och kan, och fattar ett klokt beslut. Här sätts omdömet på prov.' }
      ] as { name: string; title: string; headline: string; description: string }[],
      en: [
        { name: 'Know', title: 'epistêmê', headline: 'To know in theory', description: 'You understand, can explain and reason, even if you have not done it yourself.' },
        { name: 'Do', title: 'technê', headline: 'To know in the body', description: 'You can perform it in your craft, with hands and senses, so it holds every time.' },
        { name: 'Judge', title: 'phronêsis', headline: 'To know in the moment', description: 'In the concrete situation you weigh together what you know and can do, and reach a wise decision. Here judgement is put to the test.' }
      ] as { name: string; title: string; headline: string; description: string }[]
    },
    closing: {
      sv: 'Det räcker inte att veta. Den som kan rör sig mellan analys och upplevelse, mellan erfarenhet och omdöme, och handlar.',
      en: 'Knowing is not enough. The one who can moves between analysis and experience, between experience and judgement, and acts.'
    },
    challenge: {
      sv: 'Det är i den konkreta situationen som kunskapen visar sig. Har du det som krävs?',
      en: 'It is in the concrete situation that knowledge shows itself. Do you have what it takes?'
    },
    readMore: { sv: 'Läs mer', en: 'Read more' },
    readMoreWhere: { sv: 'Kunskapsgrunden i Måltidsbiblioteket', en: 'The knowledge foundation in Måltidsbiblioteket' },
    continue: { sv: 'Till paviljongerna', en: 'To the pavilions' }
  },
  // ORDER 301 — sidan Kunskapsgrunden i Måltidsbiblioteket, och källorna i
  // eftertexterna (documentation/foundation/KUNSKAPSGRUND_TRIAD.md §1–2).
  knowledgeBase: {
    open: { sv: 'Kunskapsgrunden', en: 'The knowledge foundation' },
    label: { sv: 'Måltidsbiblioteket', en: 'Måltidsbiblioteket' },
    heading: { sv: 'Kunskapsgrunden', en: 'The knowledge foundation' },
    // ORDER 400 Del 6.5 — namnen på verkliga personer borttagna.
    // Attribution-texten är nu platshållare tills Anders text landar.
    attribution: {
      sv: '[Anders text: kunskapsgrundens ursprung — utan namn på verkliga personer]',
      en: '[Anders text: origin of the knowledge foundation — without names of real people]'
    },
    formsHeading: { sv: 'Tre kunskapsformer', en: 'Three forms of knowledge' },
    // ORDER 350M (fynd 23) — ordningen E-T-P överallt i spelet. Tidigare hade Kunskapsgrunden E-P-T.
    // ORDER 384C (Anders 2026-12-11, A6) — spelets kortform först (Veta/Göra/Bedöma), de
    // grekiska orden som underetikett. Spelaren möter "Veta" överallt (kunskapsstegen,
    // provet, kunskapsgrunden); den fulla teorin ligger nu på en separat sida.
    // ORDER 400 Del 3 (Anders 2026-12-18) — headline + description tillagd
    // från TABLE.treSattAttKunna (beslutets enda förlaga). register/inference/
    // question kvar — de beskriver teoribakgrunden som finns kvar i detaljsidan.
    forms: {
      sv: [
        { name: 'Veta (epistêmê)', headline: 'Att kunna teoretiskt', description: 'Du förstår, kan förklara och resonera, även om du inte har gjort det själv.', register: 'Analytiskt: avgränsar, standardiserar, jämför.', inference: 'Deduktion: från regel till fall.', question: 'Vad finns i glaset?' },
        { name: 'Göra (technê)', headline: 'Att kunna i kroppen', description: 'Du kan utföra det i ditt yrke, med händer och sinnen, så att det håller varje gång.', register: 'Där registren möts i handling.', inference: 'Abduktion: den bästa förklaringen blir en handling som prövas.', question: 'Vad gör jag nu?' },
        { name: 'Bedöma (phronêsis)', headline: 'Att kunna i stunden', description: 'I den konkreta situationen väger du samman det du vet och kan, och fattar ett klokt beslut. Här sätts omdömet på prov.', register: 'Analogiskt: bevarar sammanhang, relationer och helhet.', inference: 'Induktion: ur erfarenhet, jämförelse och situation.', question: 'Vad väcker det, för just den här gästen, i kväll?' }
      ] as { name: string; headline: string; description: string; register: string; inference: string; question: string }[],
      en: [
        { name: 'Know (epistêmê)', headline: 'To know in theory', description: 'You understand, can explain and reason, even if you have not done it yourself.', register: 'Analytical: delimits, standardises, compares.', inference: 'Deduction: from rule to case.', question: 'What is in the glass?' },
        { name: 'Do (technê)', headline: 'To know in the body', description: 'You can perform it in your craft, with hands and senses, so it holds every time.', register: 'Where the registers meet in action.', inference: 'Abduction: the best explanation becomes an action that is tried.', question: 'What do I do now?' },
        { name: 'Judge (phronêsis)', headline: 'To know in the moment', description: 'In the concrete situation you weigh together what you know and can do, and reach a wise decision. Here judgement is put to the test.', register: 'Analogical: keeps context, relations and the whole.', inference: 'Induction: from experience, comparison and situation.', question: 'What does it evoke, for this particular guest, tonight?' }
      ] as { name: string; headline: string; description: string; register: string; inference: string; question: string }[]
    },
    gripHeading: { sv: 'Det dubbla greppet', en: 'The double grip' },
    grip: {
      // ORDER 400 Del 6.5 — namn på verkliga personer borttagna.
      sv: [
        'Det dubbla greppet håller analys och upplevelse samtidigt. Det är inte först analys och sedan upplevelse.',
        'Analysen isolerar, praktiken förverkligar, omdömet integrerar.',
        'Analytiskt och analogiskt är två register, inte två nivåer. Inget av dem är finare än det andra.',
        'Tyst kunskap är ingen fjärde form. Den finns i alla tre.'
      ] as string[],
      en: [
        'The double grip holds analysis and experience at the same time. It is not analysis first and experience after.',
        'Analysis isolates, practice realises, judgement integrates.',
        'Analytical and analogical are two registers, not two levels. Neither is finer than the other.',
        'Tacit knowledge is not a fourth form. It is present in all three.'
      ] as string[]
    },
    quotesHeading: { sv: 'Ur Den arbetande gommen', en: 'From Den arbetande gommen' },
    quotes: {
      sv: [
        '”Det som pågår här är en form av sensorisk analys — inte i ett laboratorium utan på golvet, i en faktisk situation.”',
        '”Novisen har verktygen men vet inte hur han skall använda dem.”',
        '”I gestaltande aktiviteter är det formella kravet på sanning inte intressant. Det som blir är det väsentliga.”'
      ] as string[],
      en: [
        '“What goes on here is a form of sensory analysis — not in a laboratory but on the floor, in a real situation.”',
        '“The novice has the tools but does not know how to use them.”',
        '“In creative work the formal demand for truth is not what matters. What becomes is what is essential.”'
      ] as string[]
    },
    // ORDER 400 Del 6.5 — namnet på verklig person borttaget.
    quoteBy: { sv: '[Anders text: källa till citat]', en: '[Anders text: source of quotations]' },
    sourcesHeading: { sv: 'Källor', en: 'Sources' },
    // ORDER 400 Del 6.5 — namnen på verkliga personer borttagna. Platshållare
    // tills Anders text landar.
    sources: {
      sv: ['[Anders text: källor]'] as string[],
      en: ['[Anders text: sources]'] as string[]
    },
    sourcesNote: {
      sv: '[Anders text: not om källor]',
      en: '[Anders text: note on sources]'
    },
    more: { sv: '[Anders text: läs mer-länk]', en: '[Anders text: read-more link]' },
    // ORDER 380F (Anders 2026-12-09, provspelet) — härkomstraden överst i modalen så spelaren
    // vet var hen är ("Måltidens hus → Måltidsbiblioteket → Kunskapsgrunden").
    breadcrumb: { sv: 'Måltidens hus → Måltidsbiblioteket → Kunskapsgrunden', en: 'The House of the Meal → Måltidsbiblioteket → The knowledge foundation' },
    // ORDER 380F — den externa länken (gusto.science/foundation) med egen etikett.
    moreLinkLabel: { sv: 'Mer om modellen', en: 'More about the model' },
    moreLinkUrl: { sv: 'https://gusto.science/foundation', en: 'https://gusto.science/foundation' },
    close: { sv: 'Stäng', en: 'Close' }
  },
  credits: {
    menuItem: { sv: 'Eftertexter', en: 'Credits' },
    heading: { sv: 'Eftertexter', en: 'Credits' },
    studio: { sv: 'Nexus Studio', en: 'Nexus Studio' },
    // ORDER 400 Del 6.5 — namnen på verkliga personer borttagna. Platshållare
    // tills Anders text landar.
    model: {
      sv: '[Anders text: krediter till kunskapsgrunden]',
      en: '[Anders text: credits for the knowledge foundation]'
    }
  },
  // ORDER 350Q (Anders 2026-12-04) — menyvalet: spelaren väljer menyraderna själv.
  menuPicker: {
    menuItem: { sv: 'Menyn', en: 'Menu' },
    headingVagnen: { sv: 'Menyn vid luckan', en: 'The menu at the hatch' },
    headingVinbaren: { sv: 'Menyn på vinbaren', en: 'The menu at the wine bar' },
    leadVagnen: { sv: (n: number) => `Välj upp till ${n} rader. Varje rad kräver en medalj; låsta rader står kvar med kravet.`, en: (n: number) => `Choose up to ${n} rows. Each row requires a medal; locked rows show the requirement.` },
    leadVinbaren: { sv: (n: number) => `Välj upp till ${n} rader. Varje rad kräver en medalj; låsta rader står kvar med kravet.`, en: (n: number) => `Choose up to ${n} rows. Each row requires a medal; locked rows show the requirement.` },
    slotCount: { sv: (chosen: number, slots: number) => `${chosen} av ${slots} rader på menyn`, en: (chosen: number, slots: number) => `${chosen} of ${slots} rows on the menu` },
    requires: { sv: (level: string, pavilion: string) => `Kräver ${level} i ${pavilion}`, en: (level: string, pavilion: string) => `Requires ${level} at ${pavilion}` },
    locked: { sv: 'Låst', en: 'Locked' },
    price: { sv: (sek: string) => `${sek} kr nota`, en: (sek: string) => `SEK ${sek} price` },
    cost: { sv: (sek: string) => `${sek} kr råvaror`, en: (sek: string) => `SEK ${sek} ingredients` },
    guestGroup: { sv: 'Gäster', en: 'Guests' },
    openedBy: { sv: 'Öppnad av', en: 'Opened by' },
    chosen: { sv: 'På menyn', en: 'On the menu' },
    pick: { sv: 'Välj', en: 'Pick' },
    unpick: { sv: 'Ta bort', en: 'Remove' },
    close: { sv: 'Stäng', en: 'Close' },
    tooMany: { sv: 'Du har valt så många rader som platserna räcker till. Ta bort en för att lägga till en annan.', en: 'You have picked as many rows as slots allow. Remove one to add another.' },
    alcoholNote: {
      sv: 'Alkohol kräver serveringstillstånd. Vagnen säljer bara alkoholfritt; vin och öl ingår i vinbaren.',
      en: 'Alcohol requires a serving licence. The truck sells non-alcoholic only; wine and beer come with the wine bar.'
    },
    guestGroups: {
      sv: { student: 'studenter', middle: 'medelgäster', high: 'högbetalande', vegetarian: 'vegetarianer', allergy: 'allergier', 'non-alcohol': 'alkoholfria', all: 'alla' } as Record<string, string>,
      en: { student: 'students', middle: 'middle-wallet', high: 'high-wallet', vegetarian: 'vegetarian', allergy: 'allergy', 'non-alcohol': 'non-alcoholic', all: 'everyone' } as Record<string, string>
    }
  },
  // ORDER 350L (Anders 2026-12-04) — Kunskapsstegen i Gastronomiska Teatern: hela flödet.
  kunskapsstegen: {
    menuItem: { sv: 'Kunskapsstegen', en: 'The Ladder' },
    heading: { sv: 'Kunskapsstegen', en: 'The Ladder' },
    lead: {
      sv: 'Nio frågor som stiger från brons till guld. Efter varje rätt svar: stanna och säkra, eller gå vidare. Fel svar tar dig tillbaka till det senaste säkra steget. Belöningen är rykte och fler gäster.',
      en: 'Nine questions rising from bronze to gold. After each correct answer: stay and secure, or go on. A wrong answer sends you back to the last safe step. The reward is reputation and more guests.'
    },
    start: { sv: 'Starta körningen', en: 'Start the run' },
    close: { sv: 'Stäng', en: 'Close' },
    needSilver: { sv: 'Kräver silver i minst två paviljonger.', en: 'Requires silver in at least two pavilions.' },
    stepOf: { sv: (n: number, total: number) => `Steg ${n} av ${total}`, en: (n: number, total: number) => `Step ${n} of ${total}` },
    right: { sv: 'Rätt', en: 'Correct' },
    wrong: { sv: 'Fel', en: 'Wrong' },
    stayOrContinuePrompt: {
      sv: (n: number) => `Stanna och säkra på steg ${n}, eller gå vidare?`,
      en: (n: number) => `Stay and secure at step ${n}, or go on?`
    },
    stay: { sv: 'Stanna och säkra', en: 'Stay and secure' },
    goOn: { sv: 'Gå vidare', en: 'Go on' },
    backToSafe: {
      sv: (n: number) => `Tillbaka till det säkra steget ${n}.`,
      en: (n: number) => `Back to the safe step ${n}.`
    },
    backButton: { sv: 'Tillbaka', en: 'Back' },
    rewardHint: {
      sv: (days: number) => `Belöningen: rykte + fler gäster de närmaste ${days} servicekvällarna, i förhållande till steget.`,
      en: (days: number) => `Reward: reputation + more guests over the next ${days} service nights, in proportion to the step.`
    },
    noQuestions: { sv: 'Inga frågor kunde dras.', en: 'No questions could be drawn.' },
    lastRun: {
      sv: (step: number, total: number) => `Senaste körningen nådde steg ${step} av ${total}.`,
      en: (step: number, total: number) => `Last run reached step ${step} of ${total}.`
    },
    lastSafe: {
      sv: (safe: number) => `Säkrade steg: ${safe}.`,
      en: (safe: number) => `Secured step: ${safe}.`
    },
    evidenceRow: {
      sv: (step: number) => `Nådde steg ${step} i Kunskapsstegen och valde att stanna.`,
      en: (step: number) => `Reached step ${step} on The Ladder and chose to stay.`
    },
    guestsFrom: {
      sv: (n: number) => `${n} gäster kom efter din kväll på Teatern.`,
      en: (n: number) => `${n} guests came after your night at the Theatre.`
    }
  },
  // ORDER 350K (Anders 2026-12-04) — Dagens vin (Stensöta): meny + spelbar + evidens i portföljen.
  dagensVin: {
    menuItem: { sv: 'Dagens vin', en: "Today's wine" },
    heading: { sv: 'Dagens vin', en: "Today's wine" },
    lead: {
      sv: 'Sex gissningar. Efter varje visas vilka egenskaper som stämmer.',
      en: 'Six guesses. After each guess the properties that match are shown.'
    },
    labels: {
      farg: { sv: 'Färg', en: 'Colour' },
      druva: { sv: 'Druva', en: 'Grape' },
      land: { sv: 'Land', en: 'Country' },
      region: { sv: 'Region', en: 'Region' },
      klimat: { sv: 'Klimat', en: 'Climate' },
      stil: { sv: 'Stil', en: 'Style' }
    },
    distance: {
      closer: { sv: 'närmare', en: 'closer' },
      farther: { sv: 'längre bort', en: 'farther' },
      // ORDER 370 (Anders 2026-12-09), beslut 3: när två länder ligger lika långt bort står det
      // "lika långt", inte "samma". "samma" är reserverat för landet som är rätt match (där distans-
      // badgen inte renderas).
      same: { sv: 'lika långt', en: 'equally far' }
    },
    guess: {
      sv: (n: number, max: number) => `Gissa (${n}/${max})`,
      en: (n: number, max: number) => `Guess (${n}/${max})`
    },
    wonHeading: {
      sv: (n: number) => `Du löste Dagens vin på ${n} gissningar!`,
      en: (n: number) => `You solved Today's wine in ${n} ${n === 1 ? 'guess' : 'guesses'}!`
    },
    lostHeading: {
      sv: (name: string) => `Dagens vin var ${name}.`,
      en: (name: string) => `Today's wine was ${name}.`
    },
    answer: {
      sv: (name: string, farg: string, druva: string, region: string, land: string) => `${name} — ${farg} ${druva} från ${region}, ${land}.`,
      en: (name: string, farg: string, druva: string, region: string, land: string) => `${name} — ${farg} ${druva} from ${region}, ${land}.`
    },
    alreadyPlayed: { sv: 'Dagens försök är redan gjort', en: "Today's attempt is already made" },
    todaySolved: {
      sv: (n: number) => `Du löste det på ${n} gissningar i dag.`,
      en: (n: number) => `You solved it in ${n} ${n === 1 ? 'guess' : 'guesses'} today.`
    },
    todayFailed: { sv: 'Du nådde inte fram i dag.', en: "You didn't get it today." },
    firstCreditsNote: {
      sv: '+ en kredit på techne (sommellerie) för första lösningen.',
      en: '+ one credit on techne (sommellerie) for the first solve.'
    },
    close: { sv: 'Stäng', en: 'Close' },
    evidenceRow: {
      sv: (count: number, avg: string) => `Löste Dagens vin ${count === 1 ? '1 gång' : `${count} gånger`} (snitt ${avg} gissningar).`,
      en: (count: number, avg: string) => `Solved Today's wine ${count === 1 ? 'once' : `${count} times`} (avg ${avg} guesses).`
    }
  },
  // ORDER 350I (Anders 2026-12-04) — portföljen i menyn och söndagstidningen.
  portfolio: {
    menuItem: { sv: 'Portföljen', en: 'Portfolio' },
    heading: { sv: 'Portföljen', en: 'Portfolio' },
    axisEpisteme: { sv: 'Episteme', en: 'Episteme' },
    axisTechne: { sv: 'Techne', en: 'Techne' },
    axisPhronesis: { sv: 'Phronesis', en: 'Phronesis' },
    empty: { sv: '(inga evidens än)', en: '(no evidence yet)' },
    // ORDER 370B.5 — brickan på en ny evidensrad. Visas en gång per rad, sedan är den borta.
    newBadge: { sv: 'Ny', en: 'New' },
    value: { sv: 'Verksamhetens värde', en: 'Business value' },
    equity: { sv: 'eget kapital', en: 'equity' },
    changeSince: { sv: 'förändring sedan i måndags', en: 'change since Monday' },
    // ORDER 350M (fynd 273-ingen-svensk-spelartext) — evidensraderna gick direkt ur portfolio.ts med
    // svensk text; de flyttas hit för att hålla modulen språkoberoende.
    evidence: {
      medalMaltid: {
        sv: (level: string) => `${level} i Måltidsbiblioteket`,
        en: (level: string) => `${level} at Måltidsbiblioteket`
      },
      medalKalas: {
        sv: (level: string) => `${level} i Kalastorget`,
        en: (level: string) => `${level} at Kalastorget`
      },
      medalStensota: {
        sv: (level: string) => `${level} i Stensöta (sommellerie)`,
        en: (level: string) => `${level} at Stensöta (sommelier)`
      },
      medalMetod: {
        sv: (level: string) => `${level} i Metodköket (kok)`,
        en: (level: string) => `${level} at Metodköket (cook)`
      },
      medalTeater: {
        sv: (level: string) => `${level} i Gastronomiska Teatern`,
        en: (level: string) => `${level} at Gastronomiska Teatern`
      },
      kvittRight: {
        sv: (n: number) => `Rätt beslut i kvitt eller dubbelt: ${n}`,
        en: (n: number) => `Right calls on double-or-nothing: ${n}`
      },
      curiousRight: {
        sv: (n: number) => `Rätt svar vid luckan: ${n}`,
        en: (n: number) => `Right answers at the hatch: ${n}`
      },
      // ORDER 389C — spelarens drag mitt i kvällen när kön var längre än lagret.
      tensionRushBuy: {
        sv: (n: number) => `Skickade efter mer i kvällen ${n === 1 ? '1 gång' : `${n} gånger`} och klarade kön.`,
        en: (n: number) => `Sent for more mid-evening ${n === 1 ? 'once' : `${n} times`} and cleared the queue.`
      },
      tensionTellQueue: {
        sv: (n: number) => `Gick ut och sa till kön ${n === 1 ? '1 gång' : `${n} gånger`}, uppbrottet blev lugnt.`,
        en: (n: number) => `Spoke to the queue ${n === 1 ? 'once' : `${n} times`}, the breakup stayed calm.`
      },
      tensionHalfPortion: {
        sv: (n: number) => `Delade de sista ${n === 1 ? '1 kväll' : `${n} kvällar`} — fler fick något.`,
        en: (n: number) => `Halved the last portions ${n === 1 ? '1 evening' : `${n} evenings`} — more got something.`
      },
      correctAnswers: {
        sv: (n: number) => `Rätt svar på frågor: ${n}`,
        en: (n: number) => `Right answers on questions: ${n}`
      },
      dagensVin: {
        sv: (count: number, avg: string) => `Löste Dagens vin ${count === 1 ? '1 gång' : `${count} gånger`} (snitt ${avg} gissningar).`,
        en: (count: number, avg: string) => `Solved Today's wine ${count === 1 ? 'once' : `${count} times`} (avg ${avg} guesses).`
      },
      kunskapsstegen: {
        sv: (step: number) => `Nådde steg ${step} i Kunskapsstegen och valde att stanna.`,
        en: (step: number) => `Reached step ${step} on the Ladder and chose to stay.`
      },
      // ORDER 370C §3 — förloppen i en paviljong: "Klarade 3 av 4 förlopp i Metodköket".
      forlopp: {
        sv: (passed: number, total: number, pavilion: string) => `Klarade ${passed} av ${total} förlopp i ${pavilion}.`,
        en: (passed: number, total: number, pavilion: string) => `Completed ${passed} of ${total} procedures at ${pavilion}.`
      },
      // ORDER 377 §2 (D14d LEVERANSNOT) — portfolion efter en klarad inspektion.
      inspektion: {
        sv: (found: number, total: number, seconds: number) => `Inspektion i Metodköket: hittade ${found} av ${total} fel, alla kritiska, på ${seconds} sekunder.`,
        en: (found: number, total: number, seconds: number) => `Inspection in Metodköket: found ${found} of ${total} faults, all critical ones, in ${seconds} seconds.`
      },
      // ORDER 377 §2 — ingen lockbete-klickad raden (phronesis), tilläggs-rad per LEVERANSNOT.
      inspektionAllLuresLeft: {
        sv: 'Lämnade alla lockbeten orörda vid inspektionen.',
        en: 'Left every lure alone during the inspection.'
      }
    },
    close: { sv: 'Stäng', en: 'Close' },
    maturity: {
      novis: { sv: 'Novis', en: 'Novice' },
      praktiker: { sv: 'Praktiker', en: 'Practitioner' },
      reflekterande: { sv: 'Reflekterande praktiker', en: 'Reflective practitioner' },
      professionell: { sv: 'Professionell', en: 'Professional' },
      expert: { sv: 'Expert', en: 'Expert' }
    } as Record<string, { sv: string; en: string }>,
    maturityWhy: {
      novis: { sv: 'Du har precis börjat.', en: 'You have just begun.' },
      praktiker: { sv: 'Evidens i minst två kunskapsformer.', en: 'Evidence in at least two forms of knowledge.' },
      reflekterande: { sv: 'Samma förmåga visad i minst två verksamheter eller lokaler.', en: 'The same ability shown in at least two businesses or venues.' },
      professionell: { sv: 'Goda beslut under press.', en: 'Good decisions under pressure.' },
      expert: { sv: 'Omdöme där målen står emot varandra, upprepat.', en: 'Judgement where goals stand opposed, repeatedly.' }
    } as Record<string, { sv: string; en: string }>,
    paperHeading: { sv: 'Portföljen', en: 'Portfolio' },
    paperLine: {
      sv: (value: string, equity: string, change: string) => `Din verksamhet är värd ${value} kr, eget kapital ${equity} kr, förändring sedan i måndags ${change} kr.`,
      en: (value: string, equity: string, change: string) => `Your business is worth SEK ${value}, equity SEK ${equity}, change since Monday SEK ${change}.`
    }
  },
  // ORDER 280 — Designs leverans kassan och kvällen (nexusStrings.kassan.ts),
  // i spelets form: M1 morgonens inköp, L1 lagret, H1 händelserna, B1 Back
  // your knowledge, S1 sopbilen och K1 klockan. Designs ordval gäller, utom
  // "the House of the Meal" (CLAUDE.md regel 7).
  clock: {
    time: { sv: (h: string, mm: string) => `${h}.${mm}`, en: (h: string, mm: string) => `${h}:${mm}` },
    left: { sv: (h: number, mm: string) => `${h} h ${mm} min kvar`, en: (h: number, mm: string) => `${h} h ${mm} min left` },
    leftMin: { sv: (m: number) => `${m} min kvar`, en: (m: number) => `${m} min left` },
    label: {
      sv: { service: 'Servicen', rush: 'Rusning', lastOrders: 'Sista beställning', closed: 'Stängt', morning: 'Morgon', evening: 'Kväll', prep: 'Förberedelser', calm: 'Lugnt', waiting: 'Väntar på gäster' } as Record<string, string>,
      en: { service: 'Service', rush: 'Rush', lastOrders: 'Last orders', closed: 'Closed', morning: 'Morning', evening: 'Evening', prep: 'Getting ready', calm: 'Quiet', waiting: 'Waiting for guests' } as Record<string, string>
    },
    // ORDER 292b — när dörrarna faktiskt öppnar (efter förberedelserna).
    doorsAtTime: { sv: (hhmm: string) => `Dörrarna öppnar ${hhmm}`, en: (hhmm: string) => `Doors open ${hhmm}` },
    pickup: { sv: 'Sopbilen hämtar', en: 'Bin lorry collecting' },
    aria: { sv: (label: string, time: string, left: string) => `${label}, klockan ${time}, ${left}`, en: (label: string, time: string, left: string) => `${label}, ${time}, ${left}` }
  },
  money: {
    plus: { sv: (n: string) => `+${n} kr`, en: (n: string) => `+SEK ${n}` },
    minus: { sv: (n: string) => `−${n} kr`, en: (n: string) => `−SEK ${n}` }
  },
  morningBuy: {
    // ORDER 360F1 §1 — "Förbered kvällen" som steget mellan morgonen och servicen.
    // Där ser spelaren kassan och lagret, köper in, väljer menyrader, sätter priser och
    // gör satsningar.
    open: { sv: 'Förbered kvällen', en: 'Prepare the evening' },
    summary: {
      sv: (dishes: number, bottles: number) => `I lager: ${dishes} ${pl(dishes, 'portion', 'portioner')} och ${bottles} ${pl(bottles, 'flaska', 'flaskor')}.`,
      en: (dishes: number, bottles: number) => `In stock: ${dishes} ${pl(dishes, 'portion', 'portions')} and ${bottles} ${pl(bottles, 'bottle', 'bottles')}.`
    },
    phase: { sv: 'Morgonen', en: 'Morning' },
    menu: { sv: 'Meny', en: 'Menu' },
    menuStep: { sv: '+ köper 5 portioner', en: '+ buys 5 portions' },
    wine: { sv: 'Dryckeslista', en: 'Drinks list' },
    wineStep: { sv: '+ köper 2 flaskor', en: '+ buys 2 bottles' },
    // ORDER 360F1 §5 — råvarukostnad per portion ställd mot priset, marginalen syns.
    dishSub: {
      sv: (cost: string, price: string, margin: string) => `Inköp ${cost} · säljs för ${price} · marginal ${margin}`,
      en: (cost: string, price: string, margin: string) => `Cost ${cost} · sells for ${price} · margin ${margin}`
    },
    // ORDER 360J §1 — spelaren sätter priset per rätt.
    priceLabel: { sv: 'Pris', en: 'Price' },
    priceBand: {
      sv: (min: string, max: string) => `${min} – ${max}`,
      en: (min: string, max: string) => `${min} – ${max}`
    },
    // ORDER 360J §3 — storpack-knappen.
    largePack: {
      sv: (portions: number, savePct: number) => `+ ${portions} i storpack (−${savePct} %)`,
      en: (portions: number, savePct: number) => `+ ${portions} large pack (−${savePct}%)`
    },
    wineSub: { sv: (cost: string, glasses: number, price: string) => `Inköp ${cost}/fl · ${glasses} glas à ${price}`, en: (cost: string, glasses: number, price: string) => `Cost ${cost}/btl · ${glasses} ${pl(glasses, 'glass', 'glasses')} at ${price}` },
    beerSub: { sv: (cost: string, price: string) => `Inköp ${cost}/fl · säljs för ${price}`, en: (cost: string, price: string) => `Cost ${cost}/btl · sells for ${price}` },
    // ORDER 318 — foten är lagret (värdet till inköpspris), inte dagens inköp.
    dishSum: { sv: (n: number, kr: string) => `I lager: ${n} ${pl(n, 'portion', 'portioner')} · värde ${kr}`, en: (n: number, kr: string) => `In stock: ${n} ${pl(n, 'portion', 'portions')} · worth ${kr}` },
    wineSum: { sv: (n: number, kr: string) => `I lager: ${n} ${pl(n, 'flaska', 'flaskor')} · värde ${kr}`, en: (n: number, kr: string) => `In stock: ${n} ${pl(n, 'bottle', 'bottles')} · worth ${kr}` },
    // ORDER 318 — lagret per vara: hur mycket, hur många kvällar det räcker och när det går ut.
    stockDish: { sv: (n: number) => `I lager: ${n} ${pl(n, 'portion', 'portioner')}`, en: (n: number) => `In stock: ${n} ${pl(n, 'portion', 'portions')}` },
    stockDrink: {
      sv: (bottles: number, open: number) => `I lager: ${bottles} ${pl(bottles, 'flaska', 'flaskor')}${open > 0 ? ` och ${open} glas i en öppnad` : ''}`,
      en: (bottles: number, open: number) => `In stock: ${bottles} ${pl(bottles, 'bottle', 'bottles')}${open > 0 ? ` and ${open} ${pl(open, 'glass', 'glasses')} in an open one` : ''}`
    },
    stockEmpty: { sv: 'Inget i lager', en: 'Nothing in stock' },
    lasts: {
      sv: (n: number) => (n < 1 ? 'räcker inte hela kvällen' : n === 1 ? 'räcker en kväll' : `räcker ${n} kvällar`),
      en: (n: number) => (n < 1 ? 'will not last the evening' : n === 1 ? 'lasts one evening' : `lasts ${n} evenings`)
    },
    expires: {
      sv: (d: number) => (d <= 0 ? 'går ut efter i kväll' : d === 1 ? 'går ut efter i morgon' : `går ut om ${d} dagar`),
      en: (d: number) => (d <= 0 ? 'expires after tonight' : d === 1 ? 'expires after tomorrow' : `expires in ${d} days`)
    },
    unopenedKeeps: { sv: 'oöppnade flaskor håller', en: 'unopened bottles keep' },
    openExpires: {
      sv: (d: number) => (d <= 0 ? 'den öppnade går ut efter i kväll' : d === 1 ? 'den öppnade går ut efter i morgon' : `den öppnade går ut om ${d} dagar`),
      en: (d: number) => (d <= 0 ? 'the open one expires after tonight' : d === 1 ? 'the open one expires after tomorrow' : `the open one expires in ${d} days`)
    },
    today: { sv: 'i dag', en: 'today' },
    spent: { sv: 'Inköp i dag', en: 'Bought today' },
    mains: { sv: 'Rätter', en: 'Dishes' },
    // ORDER 291 — "79 portioner till 15 väntade gäster", inte "79 av 15 gäster".
    mainsCover: { sv: (n: number, booked: number) => `${n} ${pl(n, 'portion', 'portioner')} till ${booked} ${pl(booked, 'väntad gäst', 'väntade gäster')}`, en: (n: number, booked: number) => `${n} ${pl(n, 'portion', 'portions')} for ${booked} expected ${pl(booked, 'guest', 'guests')}` },
    overFood: { sv: (n: number, need: number) => `Mer än dubbelt så mycket mat som behövs: ${n} portioner till omkring ${need} gäster. Det som inte säljs i kväll blir svinn.`, en: (n: number, need: number) => `More than twice the food you need: ${n} portions for about ${need} guests. What does not sell tonight becomes waste.` },
    overDrink: { sv: (n: number, need: number) => `Mer än dubbelt så mycket dryck som behövs: ${n} glas där omkring ${need} räcker.`, en: (n: number, need: number) => `More than twice the drink you need: ${n} glasses where about ${need} will do.` },
    booked: { sv: (n: number) => `Omkring ${n} ${pl(n, 'gäst', 'gäster')} väntas i kväll`, en: (n: number) => `About ${n} ${pl(n, 'guest', 'guests')} expected tonight` },
    // ORDER 285 — bokningsboken i Designs morgon, med det spelet redan har:
    // kvällens väntade gäster (gästtyperna kommer med 287).
    bookKicker: { sv: 'Bokningsboken', en: 'The booking book' },
    bookTitle: { sv: (day: string) => `${day} kväll`, en: (day: string) => `${day} evening` },
    bookNote: { sv: 'Väntade gäster i kväll. Köp så att det räcker, men inte mer.', en: 'Guests expected tonight. Buy enough, but no more.' },
    wineCover: { sv: (n: number, per: string) => `${n} glas · ${per} per gäst`, en: (n: number, per: string) => `${n} ${pl(n, 'glass', 'glasses')} · ${per} per guest` },
    wineLabel: { sv: 'Dryck', en: 'Drinks' },
    potential: { sv: 'Om allt säljs', en: 'If everything sells' },
    potentialNote: { sv: 'Det som inte säljs blir svinn när sopbilen kommer.', en: 'Whatever doesn’t sell is waste when the bin lorry comes.' },
    potentialIn: { sv: (kr: string) => `${kr} in`, en: (kr: string) => `${kr} in` },
    // ORDER 318 — samma tid som klockans "Dörrarna öppnar" (sim/clock.ts doorsOpenMinutes).
    openDoors: { sv: (hhmm: string) => `Öppna dörrarna ${hhmm}`, en: (hhmm: string) => `Open the doors ${hhmm}` },
    base: { sv: '+ Baspaketet', en: '+ Base package' },
    back: { sv: 'Tillbaka till dagens val', en: 'Back to today’s choices' },
    notEnough: { sv: 'Kassan räcker inte till partiet.', en: 'The till cannot cover that batch.' },
    unitPortion: { sv: 'port', en: 'ptn' },
    unitBottle: { sv: 'fl', en: 'btl' },
    less: { sv: (name: string) => `Ett parti färre ${name}`, en: (name: string) => `One batch fewer: ${name}` },
    more: { sv: (name: string) => `Ett parti till ${name}`, en: (name: string) => `One more batch: ${name}` }
  },
  // ORDER 360T — "Byn som minns" i simuleringen: händelser som inspektören,
  // signaturrätten och Åsas vändpunkter, som läggs i strömmen när de dyker upp.
  villageMemory: {
    inspector: {
      pass: {
        sv: (n: number) => `Livsmedelsinspektören kom på besök. Inget allvarligt men ryktet rör sig ${n > 0 ? `−${n}` : '±0'}.`,
        en: (n: number) => `The food inspector dropped by. Nothing serious, but reputation moves ${n > 0 ? `−${n}` : '±0'}.`
      },
      fail: {
        sv: (n: number) => `Livsmedelsinspektören kom och såg veckans slarv. Ryktet sjunker ${n}.`,
        en: (n: number) => `The food inspector arrived and saw the week's shortcuts. Reputation drops ${n}.`
      }
    },
    signature: {
      unlocked: {
        sv: 'Signaturrätten är upplåst. Gästerna betalar lite mer för den när den står på menyn.',
        en: 'The signature dish is unlocked. Guests pay a bit more for it when it is on the menu.'
      }
    },
    // Åsa-vändpunkter som läggs i strömmen första gången de dyker upp. Texterna
    // går i första person (Åsa som avsändare).
    asaMoment: {
      firstProfit: {
        sv: 'Åsa säger: Första gången du gick plus. Det var kvällen jag väntade på.',
        en: "Åsa says: First time you ran a profit. That was the evening I was waiting for."
      },
      firstLoss: {
        sv: 'Åsa säger: Första förlusten. Alla har sin. Vi lär av den.',
        en: "Åsa says: First loss. Everyone has one. We learn from it."
      },
      newMedal: {
        sv: 'Åsa säger: Ny medalj. Byn börjar läsa dig annorlunda.',
        en: "Åsa says: A new medal. The village is starting to read you differently."
      },
      newPremises: {
        sv: 'Åsa säger: Du har tagit nästa steg. Min plats är på Campus — ring om det går illa.',
        en: "Åsa says: You've taken the next step. I'm at Campus — call if things go badly."
      }
    }
  },
  // ORDER 360R — foodtruckens lager: storpack/småpack, lagret under servicen,
  // vagnen som stänger när varorna tar slut, och svinnet i bokslutet.
  truckStock: {
    heading: { sv: 'Vagnens lager', en: "Truck stock" },
    intro: {
      sv: 'Köp portioner i storpack (20 st, 15 % rabatt) eller småpack (5 st, fullt pris). Färsk mat håller två kvällar. Tar varorna slut stänger vagnen, och ryktet sjunker för gästerna som kommer senare.',
      en: 'Buy portions in large packs (20, 15% discount) or small packs (5, full price). Fresh food keeps two evenings. If you run out, the cart closes and the reputation drops for guests who turn up later.'
    },
    smallPack: { sv: 'småpack', en: 'small pack' },
    largePack: { sv: 'storpack', en: 'large pack' },
    buyLarge: {
      sv: (portions: number, kr: string) => `+ ${portions} portioner i storpack · ${kr}`,
      en: (portions: number, kr: string) => `+ ${portions} portions in a large pack · ${kr}`
    },
    buySmall: {
      sv: (portions: number, kr: string) => `+ ${portions} portioner i småpack · ${kr}`,
      en: (portions: number, kr: string) => `+ ${portions} portions in a small pack · ${kr}`
    },
    inStock: {
      sv: (portions: number) => `I lager: ${portions} ${pl(portions, 'portion', 'portioner')}`,
      en: (portions: number) => `In stock: ${portions} ${pl(portions, 'portion', 'portions')}`
    },
    freshStale: {
      sv: (fresh: number, stale: number) => `Färsk: ${fresh} · går ut i kväll: ${stale}`,
      en: (fresh: number, stale: number) => `Fresh: ${fresh} · expires tonight: ${stale}`
    },
    emptyPrep: {
      sv: 'Inget i lager. Vagnen kan inte öppna.',
      en: 'Nothing in stock. The cart cannot open.'
    },
    ledger: {
      sv: (pack: string, portions: number) => `Vagnens lager: ${pack}, ${portions} portioner`,
      en: (pack: string, portions: number) => `Truck stock: ${pack}, ${portions} portions`
    },
    tonightOut: {
      sv: (clock: string) => `Varorna tog slut ${clock} — vagnen stänger. Gäster som kommer senare vänder.`,
      en: (clock: string) => `Sold out at ${clock} — the cart closes. Guests who come later turn away.`
    },
    wasteLine: {
      sv: (portions: number, kr: string) => `Svinn efter kvällen: ${portions} ${pl(portions, 'portion', 'portioner')} (${kr}).`,
      en: (portions: number, kr: string) => `Waste after the evening: ${portions} ${pl(portions, 'portion', 'portions')} (${kr}).`
    },
    carryLine: {
      sv: (portions: number) => `Kvar till i morgon: ${portions} ${pl(portions, 'portion', 'portioner')}.`,
      en: (portions: number) => `Carry to tomorrow: ${portions} ${pl(portions, 'portion', 'portions')}.`
    },
    needNowLabel: { sv: 'I lager nu', en: 'In stock now' },
    openDoors: { sv: (hhmm: string) => `Öppna luckan ${hhmm}`, en: (hhmm: string) => `Open the hatch ${hhmm}` },
    notEnough: { sv: 'Kassan räcker inte till paketet.', en: 'The till cannot cover that pack.' },
    hudLabel: { sv: 'Lagret', en: 'Stock' },
    hudOut: { sv: 'Vagnen stängd', en: 'Cart closed' }
  },
  // ORDER 389 (Anders 2026-12-16) — spänningen vid vagnen: lagret och kön.
  tension: {
    stateLow: { sv: 'Få kvar', en: 'Low' },
    stateOut: { sv: 'Slut', en: 'Out' },
    stateNormal: { sv: 'Normal', en: 'Normal' },
    queueCount: {
      sv: (q: number, left: number) => `I kön: ${q} · räcker till ${left}`,
      en: (q: number, left: number) => `In queue: ${q} · enough for ${left}`
    },
    queueOut: {
      sv: (short: number) => `${short} i kön blir utan`,
      en: (short: number) => `${short} in queue won't be served`
    },
    countdownLabel: { sv: 'De sista', en: 'Final portions' },
    outAround: {
      sv: (hhmm: string) => `Slut runt ${hhmm}`,
      en: (hhmm: string) => `Out around ${hhmm}`
    },
    outAroundUpdating: { sv: 'ungefär — uppdateras', en: 'approximate — updating' },
    // 389C — spelarens drag
    moves: {
      heading: { sv: 'Du kan göra något nu', en: 'You can do something now' },
      rushBuy: { sv: 'Skicka efter mer', en: 'Send for more' },
      rushBuySub: {
        sv: (pack: number, kr: string) => `Småpack (${pack} portioner), ${kr} kr · kommer om 30–90 min`,
        en: (pack: number, kr: string) => `Small pack (${pack} portions), SEK ${kr} · arrives in 30–90 min`
      },
      tellQueue: { sv: 'Säg till kön', en: 'Tell the queue' },
      tellQueueSub: {
        sv: 'Lugnare uppbrott för de som blir utan · några går direkt',
        en: 'Calmer leave for those who won\'t be served · a few leave at once'
      },
      halfPortion: { sv: 'Dela de sista', en: 'Halve the last' },
      halfPortionSub: {
        sv: 'Halva portioner till halvt pris · fler får något',
        en: 'Half portions at half price · more get something'
      },
      used: { sv: 'Gjort', en: 'Done' }
    },
    // 389D — bokslutets största orsak + historiken
    closing: {
      outAt: {
        sv: (hhmm: string, missed: number) => `Varorna tog slut ${hhmm} – ${missed} ${missed === 1 ? 'gäst blev' : 'gäster blev'} utan.`,
        en: (hhmm: string, missed: number) => `Sold out at ${hhmm} – ${missed} ${missed === 1 ? 'guest' : 'guests'} turned away.`
      },
      onePackMore: { sv: 'Ett storpack till hade räckt.', en: 'One more large pack would have been enough.' },
      almost: {
        sv: (left: number, hhmm: string) => `Det räckte – ${left} ${pl(left, 'portion', 'portioner')} kvar när luckan stängdes ${hhmm}.`,
        en: (left: number, hhmm: string) => `Enough – ${left} ${pl(left, 'portion', 'portions')} left when the hatch closed at ${hhmm}.`
      }
    }
  },
  stockL1: {
    kitchen: { sv: 'Lagret · kök', en: 'Stock · kitchen' },
    bar: { sv: 'Lagret · bar', en: 'Stock · bar' },
    of: { sv: (n: number) => `av ${n} ${pl(n, 'portion', 'portioner')}`, en: (n: number) => `of ${n} ${pl(n, 'portion', 'portions')}` },
    open: { sv: (g: number, n: number) => `${g} glas i öppen · av ${n} fl`, en: (g: number, n: number) => `${g} in open bottle · of ${n} btl` },
    ok: { sv: 'I lager', en: 'In stock' },
    low: { sv: 'Snart slut', en: 'Running low' },
    out: { sv: 'Slut', en: 'Sold out' },
    warnLow: { sv: (item: string, n: number, unit: string) => `${item} snart slut · ${n} ${unit} kvar`, en: (item: string, n: number, unit: string) => `${item} running low · ${n} ${unit} left` },
    warnOut: { sv: (item: string) => `${item} slut · stryks från menyn`, en: (item: string) => `${item} sold out · off the menu` },
    // ORDER 284 — när varje rätt är slut, inte bara en.
    kitchenOut: { sv: 'Köket har ingen mat kvar · alla rätter slut', en: 'The kitchen is out of food · every dish sold out' },
    unitGlass: { sv: 'glas', en: 'glasses' },
    // ORDER 289 — ett glas.
    unitGlassOne: { sv: 'glas', en: 'glass' },
    heading: { sv: 'Lagret i kväll', en: 'Stock tonight' }
  },
  feed: {
    title: { sv: 'Händelser', en: 'Events' },
    ordered: { sv: 'Beställt', en: 'Ordered' },
    paid: { sv: 'Betalt', en: 'Paid' },
    tip: { sv: 'Dricks', en: 'Tips' },
    order: { sv: (t: string, lines: string) => `Bord ${t} · ${lines}`, en: (t: string, lines: string) => `Table ${t} · ${lines}` },
    linePortion: { sv: (n: number, item: string) => `${n} × ${item}`, en: (n: number, item: string) => `${n} × ${item}` },
    lineGlass: { sv: (n: number, item: string) => `${n} glas ${item}`, en: (n: number, item: string) => `${n} ${n === 1 ? 'glass' : 'glasses'} ${item}` },
    lineBottle: { sv: (item: string) => `1 fl ${item}`, en: (item: string) => `1 btl ${item}` },
    miss: { sv: (t: string, item: string) => `Bord ${t} ville ha ${item} · slut`, en: (t: string, item: string) => `Table ${t} wanted ${item} · sold out` },
    pay: { sv: (t: string) => `Bord ${t} betalar`, en: (t: string) => `Table ${t} pays` },
    tipLine: { sv: (t: string) => `Dricks bord ${t} · till personalen`, en: (t: string) => `Tip table ${t} · to the staff` },
    guest: { sv: 'en gäst', en: 'a guest' },
    tonight: { sv: 'I kväll', en: 'Tonight' },
    tonightPaid: { sv: 'Betalt', en: 'Paid' },
    tonightTips: { sv: 'Dricks till personalen', en: 'Tips to the staff' },
    tonightTabs: { sv: 'Öppna notor', en: 'Open tabs' },
    tonightTabsValue: { sv: (n: number, kr: string) => `${n} bord · ${kr}`, en: (n: number, kr: string) => `${n} ${pl(n, 'table', 'tables')} · ${kr}` },
    tonightTabsNone: { sv: 'Inga', en: 'None' }
  },
  back: {
    title: { sv: 'Stå för ditt svar', en: 'Back your knowledge' },
    kicker: { sv: (role: string, place: string) => `Stå för ditt svar · ${role} · ${place}`, en: (role: string, place: string) => `Back your knowledge · ${role} · ${place}` },
    steps: { sv: 'Tre steg', en: 'Three steps' },
    // ORDER 305b — kvitt eller dubbelt ersätter säkerheten.
    introTitle: { sv: 'Tre frågor. Kvitt eller dubbelt efter varje rätt svar.', en: 'Three questions. Double or nothing after each right answer.' },
    introBody: {
      sv: 'Varje rätt svar lägger krediter i potten. Sedan väljer du: stanna och ta potten, eller gå vidare. Rätt på nästa steg dubblar potten, fel tar den.',
      en: 'Each right answer puts credits in the pot. Then you choose: stop and take the pot, or go on. Right on the next step doubles the pot; wrong loses it.'
    },
    introSource: {
      sv: 'Krediterna har du tjänat på proven i Måltidens hus och på situationerna i servicen. De kan inte köpas och växlas aldrig mot kassan.',
      en: 'You earned your credits in the House of the Meal exams and the service situations. They can’t be bought and never convert to cash.'
    },
    start: { sv: 'Starta situationen', en: 'Launch the situation' },
    // ORDER 300 §6 — raketknappen före öppning.
    opensAt: { sv: (hhmm: string) => `Öppnar ${hhmm}`, en: (hhmm: string) => `Opens ${hhmm}` },
    // ORDER 296c — det är satsningarna som är tre per kväll, inte raketerna.
    left: { sv: (n: number) => `${n} satsningar kvar i kväll`, en: (n: number) => `${n} bets left tonight` },
    none: { sv: 'Inga fler i kväll.', en: 'No more tonight.' },
    track: { sv: 'Situationen', en: 'The situation' },
    trackSub: { sv: 'Varje rätt steg lyfter den', en: 'Each right step lifts it' },
    trackGoal: { sv: 'Mål', en: 'Goal' },
    why: {
      busy: { sv: 'En situation pågår redan', en: 'A situation is already under way' },
      maxed: { sv: 'Alla tre är använda i kväll', en: 'All three are used tonight' },
      noneFits: { sv: 'Ingen fråga passar kvällens meny just nu', en: "No question fits tonight's menu right now" },
      notOpen: { sv: 'Öppnar när dörrarna öppnar', en: 'Opens when the doors open' },
      // ORDER 292b — med klockslaget när dörrarna öppnar.
      notOpenAt: { sv: (hhmm: string) => `Öppnar ${hhmm}, när dörrarna öppnar`, en: (hhmm: string) => `Opens at ${hhmm}, when the doors open` },
      // ORDER 291 — verksamheter utan egna raketer ännu (food trucken).
      noRockets: { sv: 'Den här verksamheten har inga situationer ännu', en: 'This business has no situations yet' },
      // ORDER 313 §2 — låst tills första provet är klarat.
      locked: { sv: 'Öppnas när du klarat ditt första prov', en: 'Opens when you have passed your first exam' }
    },
    boxCredits: { sv: 'Krediter', en: 'Credits' },
    boxWrong: { sv: (level: string) => `${level} · fel`, en: (level: string) => `${level} · wrong` },
    credits: { sv: 'Krediter', en: 'Credits' },
    creditsAria: { sv: (n: number) => `Krediter: ${n}`, en: (n: number) => `Credits: ${n}` },
    // ORDER 410 Del 3.2 (Anders 2026-12-26) — krediterna som E, T och P i
    // Måltidens hus och portfolion, med vad de öppnar. De spenderas inte (B3).
    creditsPanelHeading: { sv: 'Dina krediter (E · T · P)', en: 'Your credits (E · T · P)' },
    creditsPanelBody: {
      sv: 'Krediter spenderas inte. De öppnar satsningar, leverantörer och utrustning i butiken.',
      en: 'Credits are not spent. They unlock initiatives, suppliers and equipment in the shop.'
    },
    creditsPanelAxisE: { sv: 'E (Veta)', en: 'E (Know)' },
    creditsPanelAxisT: { sv: 'T (Göra)', en: 'T (Do)' },
    creditsPanelAxisP: { sv: 'P (Bedöma)', en: 'P (Judge)' },
    juice: { sv: 'Animationer', en: 'Animations' },
    juiceBalatro: { sv: 'Balatro', en: 'Balatro' },
    juiceCalm: { sv: 'Lugn', en: 'Calm' }
  },
  wasteScreen: {
    phase: { sv: 'Efter stängning', en: 'After closing' },
    kicker: { sv: 'Sopbilen · 23.40', en: 'Bin lorry · 23:40' },
    title: { sv: 'Det som blev över', en: 'What was left' },
    // ORDER 289 — sopbilen hos krogen, med krogens namn (provspel av 285).
    hauler: { sv: (name: string) => `Sopbilen hos ${name}`, en: (name: string) => `The bin lorry at ${name}` },
    colFraction: { sv: 'Fraktion', en: 'Fraction' },
    colWhat: { sv: 'Vad', en: 'What' },
    colKg: { sv: 'Vikt', en: 'Weight' },
    colValue: { sv: 'Inköpspris', en: 'Cost price' },
    fractions: {
      sv: { unsold: 'Matsvinn · osålt', plates: 'Tallrikssvinn', glass: 'Glas', cardboard: 'Kartong och papper' } as Record<string, string>,
      en: { unsold: 'Food waste · unsold', plates: 'Plate waste', glass: 'Glass', cardboard: 'Cardboard and paper' } as Record<string, string>
    },
    unsoldNone: { sv: 'Allt såldes', en: 'Everything sold' },
    // ORDER 285 — portionerna som lagts undan till morgonens fråga.
    asideLine: { sv: (n: number, dish: string) => `${n} ${pl(n, 'portion', 'portioner')} ${dish} läggs undan i kylrummet. I morgon avgör en fråga om de går att använda.`, en: (n: number, dish: string) => `${n} ${pl(n, 'portion', 'portions')} of ${dish} are set aside in the cold room. Tomorrow a question decides whether they can be used.` },
    unsoldDetail: { sv: (n: number, kept: number) => `${n} osålda portioner${kept > 0 ? ` · ${kept} sparas till i morgon` : ''}`, en: (n: number, kept: number) => `${n} unsold portions${kept > 0 ? ` · ${kept} kept for tomorrow` : ''}` },
    platesDetail: { sv: (n: number) => `Rester från ${n} ${pl(n, 'tallrik', 'tallrikar')}`, en: (n: number) => `Leftovers from ${n} ${pl(n, 'plate', 'plates')}` },
    glassDetail: { sv: (n: number) => `${n} tomma flaskor`, en: (n: number) => `${n} empty bottles` },
    cardboardDetail: { sv: 'Morgonens leveranser', en: 'This morning’s deliveries' },
    total: { sv: 'Totalt', en: 'Total' },
    kg: { sv: (kg: string) => `${kg} kg`, en: (kg: string) => `${kg} kg` },
    value: { sv: 'Svinn', en: 'Waste' },
    valueNote: { sv: 'Betalt redan i morse. Nu ligger det i soporna.', en: 'Paid for this morning. Now it’s in the bin.' },
    fee: { sv: 'Miljöavgift', en: 'Environmental fee' },
    feeLine: { sv: (kg: string, perKg: string, pickup: string) => `${kg} kg × ${perKg} + hämtning ${pickup}`, en: (kg: string, perKg: string, pickup: string) => `${kg} kg × ${perKg} + ${pickup} collection` },
    adviceKicker: { sv: 'I morgon bitti', en: 'Tomorrow morning' },
    advice: { sv: (n: number, item: string, kr: string) => `Köp ${n} färre ${item} i morgon. Det sparar ${kr} i inköp.`, en: (n: number, item: string, kr: string) => `Buy ${n} fewer ${item} tomorrow. It saves ${kr}.` },
    adviceNone: { sv: 'Nästan inget blev över. Köp samma mängder i morgon.', en: 'Almost nothing was left. Buy the same tomorrow.' },
    // ORDER 289 — maten tog slut före stängning (provspel av 285).
    adviceMore: {
      sv: (clock: string | null, guests: number, n: number) => `${clock ? `Maten tog slut ${clock}` : 'Maten tog slut'} och ${guests} ${pl(guests, 'gäst', 'gäster')} gick utan. Köp omkring ${n} ${pl(n, 'portion', 'portioner')} mer i morgon.`,
      en: (clock: string | null, guests: number, n: number) => `${clock ? `The food ran out at ${clock}` : 'The food ran out'} and ${guests} ${pl(guests, 'guest', 'guests')} went without. Buy about ${n} more ${pl(n, 'portion', 'portions')} tomorrow.`
    },
    adviceOutNoGuests: { sv: (clock: string) => `Maten tog slut ${clock}, men ingen gick utan. Köp gärna ett parti till i morgon.`, en: (clock: string) => `The food ran out at ${clock}, but nobody went without. Consider one more batch tomorrow.` },
    continue: { sv: 'Till kvällens lärdom', en: "To tonight's lesson" }
  },
  // ORDER 280 — resten av engelskan: äldre komponenter som hade texten
  // direkt i koden, nu i strängtabellen med svenska och engelska.
  legacy: {
    controls: {
      mouse: {
        sv: ['Mushjulet', 'zoomar', 'vänsterdrag', 'panorerar', 'höger- eller mittdrag', 'roterar', 'klick', 'väljer', 'Esc', 'ut'],
        en: ['Mouse wheel', 'zooms', 'left drag', 'pans', 'right/middle drag', 'rotates', 'click', 'selects', 'Esc', 'out']
      },
      hide: { sv: 'Dölj kontrollerna', en: 'Hide controls' },
      village: { sv: 'byn', en: 'the village' },
      district: { sv: 'kvarteret', en: 'the block' },
      block: { sv: 'ditt kvarter', en: 'your block' },
      business: { sv: 'din verksamhet', en: 'your business' }
    },
    outward: { sv: 'Tillbaka', en: 'Back' },
    outwardAria: { sv: 'Zooma ut ett steg', en: 'Zoom out one step' },
    closeSelection: { sv: 'Stäng valet', en: 'Close selection' },
    continue: { sv: 'Fortsätt', en: 'Continue' },
    scaleDown: {
      heading: { sv: 'Skala ner', en: 'Scale down' },
      body: { sv: 'En aktiv reträtt när passet blöder. Går att ångra — öppna igen när kassan tål det.', en: 'An active retreat when service is losing money. Reversible — reopen when the cash can take it.' },
      // ORDER 380D (Anders 2026-12-09) — texten när kontrollerna är gråa: dag 2+ men ingen
      // kväll har gått minus än, så det finns inget att skala ner från.
      lockedBody: { sv: 'Skala ner öppnar när kassan har gått minus en kväll. Ingen kväll har gått minus än.', en: 'Scale down unlocks once the cash has gone negative for an evening. No evening has gone negative yet.' },
      shortenMenu: { sv: 'Korta menyn', en: 'Shorten the menu' },
      restoreMenu: { sv: 'Återställ menyn', en: 'Restore the menu' },
      shortenMenuDesc: { sv: 'Sänk råvarunivån ett steg. Sparar per gäst, sänker matens kvalitet över tid.', en: 'Lower the ingredient level one step. Saves per guest, dampens food quality over time.' },
      restoreMenuDesc: { sv: 'Höj råvarunivån till där den var.', en: 'Raise the ingredient level back to where it was.' },
      thinWine: { sv: 'Gallra vinlistan', en: 'Thin the wine list' },
      restoreWine: { sv: 'Återställ vinlistan', en: 'Restore the wine list' },
      thinWineDesc: { sv: 'Dra ner på drycken. Servicen har mindre att bära, dryckens kvalitet sjunker över tid.', en: 'Scale back the drinks side. The service has less to carry, drink quality falls over time.' },
      restoreWineDesc: { sv: 'Öppna listan igen. Kvaliteten börjar återhämta sig.', en: 'Open the list again. The quality reading starts to recover.' },
      closeLunch: { sv: 'Stäng lunchen', en: 'Close lunch' },
      openLunch: { sv: 'Öppna lunchen igen', en: 'Open lunch again' },
      closeLunchDesc: { sv: 'Ingen lunch förrän du öppnar igen. Sparar personal och råvaror; stamgästerna märker den stängda dörren.', en: "No lunch until you open again. Saves staff and ingredients; the regulars notice the closed door." },
      openLunchDesc: { sv: 'Ta tillbaka lunchen. Ryktet börjar återhämta sig.', en: 'Bring lunch back. The reputation starts to recover.' },
      closeDinner: { sv: 'Stäng kvällen', en: 'Close dinner' },
      openDinner: { sv: 'Öppna kvällen igen', en: 'Open dinner again' },
      closeDinnerDesc: { sv: 'Ingen kvällsservice förrän du öppnar igen. Den största besparingen, den största kostnaden för ryktet.', en: 'No dinner until you open again. The biggest saving, the biggest cost to reputation.' },
      openDinnerDesc: { sv: 'Ta tillbaka kvällen.', en: 'Bring dinner back.' }
    }
  },
  // ORDER 277 — kassan syns hela tiden.
  cashCounter: {
    label: { sv: 'Kassa', en: 'Cash' },
    aria: { sv: (amount: string) => `Kassan: ${amount}`, en: (amount: string) => `Cash: ${amount}` },
    // ORDER 290 — kvällskassan under servicen, mot linjen för break-even.
    tillLabel: { sv: 'Kvällskassan', en: 'Tonight’s takings' },
    tillAria: { sv: (till: string, be: string) => `Kvällskassan: ${till} av ${be} till break-even`, en: (till: string, be: string) => `Tonight's takings: ${till} of ${be} to break even` },
    breakEven: { sv: (be: string) => `Break-even ${be}`, en: (be: string) => `Break-even ${be}` }
  },
  // ORDER 277 — gästerna har kost och plånbok.
  guests: {
    lost: {
      sv: (reason: string, table: number | null, partyLeft: number) => {
        const at = table === null ? 'En gäst' : `En gäst vid bord ${table}`;
        const why: Record<string, string> = {
          vegetarian: 'hittade inget vegetariskt på menyn',
          vegan: 'hittade inget veganskt på menyn',
          lactose: 'hittade inget utan laktos på menyn',
          gluten: 'hittade inget utan gluten på menyn',
          soldOut: 'fick höra att allt hen kunde äta var slut',
          wallet: 'hittade inget i sin prisklass',
          alcoholFree: 'hittade inget alkoholfritt'
        };
        const party = partyLeft > 0 ? ` Sällskapet gick med, ${partyLeft === 1 ? 'en till' : `${partyLeft} till`}.` : '';
        return `${at} ${why[reason] ?? why.soldOut} och gick utan att beställa.${party}`;
      },
      en: (reason: string, table: number | null, partyLeft: number) => {
        const at = table === null ? 'A guest' : `A guest at table ${table}`;
        const why: Record<string, string> = {
          vegetarian: 'found nothing vegetarian on the menu',
          vegan: 'found nothing vegan on the menu',
          lactose: 'found nothing without lactose on the menu',
          gluten: 'found nothing without gluten on the menu',
          soldOut: 'heard that everything they could eat had run out',
          wallet: 'found nothing in their price range',
          alcoholFree: 'found nothing alcohol-free'
        };
        const party = partyLeft > 0 ? ` The rest of their party left too (${partyLeft === 1 ? 'one more' : `${partyLeft} more`}).` : '';
        return `${at} ${why[reason] ?? why.soldOut} and left without ordering.${party}`;
      }
    },
    // ORDER 278 — servicen syns: beställningen, betalningen och dricksen.
    wantedButOut: {
      sv: (table: number | null, wanted: string, got: string) => `${table === null ? 'En gäst' : `Bord ${table}`} ville ha ${wanted.toLowerCase()}, men den var slut. Det blev ${got.toLowerCase()}, och gästen är missnöjd.`,
      en: (table: number | null, wanted: string, got: string) => `${table === null ? 'A guest' : `Table ${table}`} wanted the ${wanted.toLowerCase()}, but it had run out. They took the ${got.toLowerCase()}, and they are not pleased.`
    },
    ordered: {
      sv: (table: number | null, items: string[]) => `${table === null ? 'En gäst' : `Bord ${table}`} beställer: ${items.join(', ')}.`,
      en: (table: number | null, items: string[]) => `${table === null ? 'A guest' : `Table ${table}`} orders: ${items.join(', ')}.`
    },
    paid: {
      sv: (table: number | null, bill: string, tip: string | null) => `${table === null ? 'En gäst' : `Bord ${table}`} betalar ${bill}${tip ? ` och lämnar ${tip} i dricks till personalen` : ''}.`,
      en: (table: number | null, bill: string, tip: string | null) => `${table === null ? 'A guest' : `Table ${table}`} pays ${bill}${tip ? ` and leaves ${tip} as a tip for the staff` : ''}.`
    },
    noAlcoholFree: {
      sv: (table: number | null) => `${table === null ? 'En gäst' : `En gäst vid bord ${table}`} dricker inte alkohol, och det fanns inget alkoholfritt på listan.`,
      en: (table: number | null) => `${table === null ? 'A guest' : `A guest at table ${table}`} does not drink alcohol, and there was nothing alcohol-free on the list.`
    },
    drinkOnly: {
      sv: (table: number | null) => `${table === null ? 'En gäst' : `En gäst vid bord ${table}`} hittade ingen rätt i sin prisklass och tog bara något att dricka.`,
      en: (table: number | null) => `${table === null ? 'A guest' : `A guest at table ${table}`} found no dish in their price range and only had a drink.`
    }
  },
  save: {
    menuItem: { sv: 'Spara och ladda', en: 'Save and load' },
    continueSaved: { sv: 'Fortsätt ett sparat spel', en: 'Continue a saved game' },
    heading: { sv: 'Sparade spel', en: 'Saved games' },
    close: { sv: 'Stäng', en: 'Close' },
    slot: { sv: (n: number) => `Plats ${n}`, en: (n: number) => `Slot ${n}` },
    empty: { sv: 'Tom', en: 'Empty' },
    active: { sv: 'Spelar nu', en: 'Playing now' },
    saveHere: { sv: 'Spara här', en: 'Save here' },
    load: { sv: 'Ladda', en: 'Load' },
    weeklyCopies: { sv: 'Veckokopior', en: 'Weekly copies' },
    loadWeek: { sv: (week: number) => `Början av vecka ${week}`, en: (week: number) => `Start of week ${week}` },
    autosaveNote: {
      sv: 'Spelet sparas automatiskt när dagen tar slut, och en kopia sparas varje vecka.',
      en: 'The game saves automatically when the day ends, and a copy is saved every week.'
    },
    savedAt: {
      sv: (weekday: string, week: number, name: string) => `${name} · ${weekday}, vecka ${week}`,
      en: (weekday: string, week: number, name: string) => `${name} · ${weekday}, week ${week}`
    },
    olderVersion: {
      sv: 'Sparat i en äldre version av spelet och kan inte laddas.',
      en: 'Saved in an older version of the game and cannot be loaded.'
    },
    storageUnavailable: {
      sv: 'Webbläsaren tillåter inte sparande just nu.',
      en: 'The browser does not allow saving right now.'
    }
  },
  scenario: {
    // ORDER 042 §3.3 walk-in-of-five. Difficulty is chosen BEFORE the
    // situation is revealed (LEARNING_AND_SCENARIO_ARCHITECTURE §4.3).
    // No response is marked correct (§4.2). No result popup — the
    // response resolves in the room (CAMERA_AND_GAMEPLAY_BIBLE §8.1).
    //
    // These fields are legacy fallbacks — the live spec text lives in
    // strategic/simulation/scenarios.ts and is what the overlay uses
    // in practice. Kept in English so any drop-through fallback still
    // reads in the game's language.
    subject: {
      body: { sv: 'A party is at the door — no booking.', en: 'A party is at the door — no booking.' },
      cta: { sv: 'Continue', en: 'Continue' }
    },
    // ORDER 048 §5 (2026-08-10 amendment) — the difficulty block
    // (self-reported confidence "Hur säker känner du dig inför det
    // här?") is retired. It asked about feeling instead of knowledge
    // and produced no outcome. The slot between subject and situation
    // is reserved for ORDER 049 §5.1's professional questions.
    situation: {
      body: {
        sv: 'Five in the party. Service starts soon and the room is partly booked. What do you do?',
        en: 'Five in the party. Service starts soon and the room is partly booked. What do you do?'
      },
      options: {
        A: {
          sv: 'Seat all five — join the four-top and a two-top.',
          en: 'Seat all five — join the four-top and a two-top.'
        },
        B: {
          sv: 'Seat four at the four-top, the fifth at the bar.',
          en: 'Seat four at the four-top, the fifth at the bar.'
        },
        C: { sv: 'Turn the party away.', en: 'Turn the party away.' }
      }
    },
    // Mentor comments are non-modal — they surface as an in-world text
    // bubble above the room after the response has begun to play out.
    // Keyed by choice only after the ORDER 048 §5 confidence-question
    // retirement (2026-08-10); the mid-difficulty variants survive as
    // the neutral base.
    mentor: {
      A: {
        sv: 'Joining tables works when the floor is with you. Keep an eye on the two-top next door.',
        en: 'Joining tables works when the floor is with you. Keep an eye on the two-top next door.'
      },
      B: {
        sv: 'Sensible split. The bar seat only works if a staff member gets there in time.',
        en: 'Sensible split. The bar seat only works if a staff member gets there in time.'
      },
      C: {
        sv: 'Declining is a choice too. The evening keeps its rhythm — but the room notes it.',
        en: 'Declining is a choice too. The evening keeps its rhythm — but the room notes it.'
      }
    }
  },
  // ORDER 043 v3 §10 step 5 — the morning team panel. Player-facing
  // labels for the hire/fire surface, keyed by role for a compact
  // switch in TeamPanel. Role labels are capitalized display forms
  // of the internal StaffRole (which stays lowercase for code-side).
  team: {
    heading: { sv: 'Laget', en: 'The team' },
    // ORDER 313 §5 — panelen förklarar sig: vad, vad det kostar, vad det ger i kväll.
    body: {
      sv: 'Laget är de som jobbar i kväll. Den du anställer stannar i sju dagar.',
      en: 'The team are the people working tonight. Whoever you hire stays for seven days.'
    },
    row: {
      sv: (role: string, kr: string, gives: string) => `${role} · ${kr} kr/kväll · ${gives}`,
      en: (role: string, kr: string, gives: string) => `${role} · SEK ${kr}/evening · ${gives}`
    },
    contractUntil: { sv: (day: number) => `Stannar t.o.m. dag ${day}`, en: (day: number) => `Stays until day ${day}` },
    gives: {
      'värd': { sv: 'tar emot vid dörren och sätter gästerna', en: 'greets at the door and seats the guests' },
      'servitör': { sv: 'tar beställningar och bär ut till borden', en: 'takes orders and carries out to the tables' },
      'kock': { sv: 'lagar maten och håller köket', en: 'cooks the food and runs the kitchen' },
      'lärling': { sv: 'avlastar där det behövs', en: 'lends a hand wherever it is needed' }
    },
    contractLabel: { sv: 'kontrakt t.o.m. dag', en: 'contract until day' },
    dailyCostLabel: { sv: 'kr/dag', en: 'SEK/day' },
    fireButton: { sv: 'Säg upp', en: 'Let go' },
    buyoutLabel: { sv: 'buyout', en: 'buyout' },
    kr: { sv: 'kr', en: 'SEK' },
    hireHeading: { sv: 'Anställ', en: 'Hire' },
    agencyTag: { sv: ' (bemanning)', en: ' (agency)' },
    roleLabel: {
      'värd': { sv: 'Värd', en: 'Host' },
      'servitör': { sv: 'Servitör', en: 'Waiter' },
      'kock': { sv: 'Kock', en: 'Chef' },
      'lärling': { sv: 'Lärling', en: 'Apprentice' }
    },
    roleDescription: {
      'värd': {
        sv: 'Hälsar och styr rummet — hög kulturell kompetens.',
        en: 'Greets and runs the room — high cultural competence.'
      },
      'servitör': {
        // ORDER 384A §11 (Anders 2026-12-11) — "balanserad rustning" (rollspelsord) ersatt
        // med en beskrivning som hör hemma på en krog. Provspel 2026-12-11 bekräftade att
        // det stod kvar (381 B-tabellen nämnde det som "ej hittat" men det fanns kvar).
        sv: 'Bär order och håller flöde — jämn och allsidig.',
        en: 'Carries orders and keeps the flow — balanced all-rounder.'
      },
      'kock': {
        sv: 'Håller köket — hög vetenskaplig kompetens.',
        en: 'Holds the kitchen — high scientific competence.'
      },
      'lärling': {
        sv: 'Lärling som avlastar överallt — låg kompetens, låg kostnad.',
        en: 'An apprentice who lends a hand everywhere — low competence, low cost.'
      }
    }
  },
  // ORDER 043 v3 §10 step 5 — agency-staff offer. Appears mid-service
  // when strain has been sustained above threshold. Player accepts
  // (money cost, agency joins for the service) or declines (social
  // capital cost — the team registers that no help came).
  agency: {
    heading: { sv: 'Hyrpersonal erbjuds', en: 'Agency staff offered' },
    body: {
      sv: 'Laget står under press. Vill du ta in en extra hand för resten av kvällen?',
      en: 'The team is under pressure. Do you want to bring in an extra pair of hands for the rest of the evening?'
    },
    accept: { sv: 'Ta in — kostar', en: 'Bring in — costs' },
    decline: { sv: 'Avstå', en: 'Decline' },
    kr: { sv: 'kr', en: 'SEK' }
  },
  // ORDER 046 §2 — the morning investment panel. Sits alongside
  // TeamPanel and surfaces the three policy dials that shape the
  // service (training level, price positioning, ingredient tier).
  // Not a scoreboard — the labels are the reading.
  invest: {
    heading: { sv: 'Investering', en: 'Investment' },
    body: {
      sv: 'Vad står laget inför i dag? Träning, prisläge och råvara sätter kvällens karaktär.',
      en: 'What is the team facing today? Training, pricing and ingredients set the character of the evening.'
    },
    trainingHeading: { sv: 'Utbildning', en: 'Training' },
    trainingLevels: {
      1: { sv: 'Grundnivå', en: 'Basic' },
      2: { sv: 'Erfaren', en: 'Experienced' },
      3: { sv: 'Specialiserad', en: 'Specialised' }
    },
    trainingDescriptions: {
      1: {
        sv: 'Räcker för att öppna dörrarna. Rummet får bära det som händer.',
        en: 'Enough to open the doors. The room has to carry whatever happens.'
      },
      2: {
        sv: 'Kockar och servitörer har rutin. Slag jämnas ut innan de syns.',
        en: 'Cooks and waiters have routine. Blows are smoothed out before they show.'
      },
      3: {
        sv: 'Alla vet mer än det som krävs i stunden. Servicen har djup att gå till.',
        en: 'Everyone knows more than the moment demands. The service has depth to draw on.'
      }
    },
    pricingHeading: { sv: 'Prisläge', en: 'Pricing' },
    pricingLevels: {
      'låg': { sv: 'Lågt', en: 'Low' },
      'medel': { sv: 'Medel', en: 'Medium' },
      'hög': { sv: 'Högt', en: 'High' }
    },
    pricingDescriptions: {
      'låg': {
        sv: 'Fyllt hus, tunnare marginal. Krogen håller pulsen uppe.',
        en: 'A full house, a thinner margin. The restaurant keeps the pulse up.'
      },
      'medel': {
        sv: 'Balans mellan volym och intäkt. Kvällens standardläge.',
        en: "A balance between volume and revenue. The evening's standard setting."
      },
      'hög': {
        sv: 'Färre gäster, mer per bord. Rummet måste bära förväntan.',
        en: 'Fewer guests, more per table. The room has to live up to the expectation.'
      }
    },
    ingredientHeading: { sv: 'Råvara', en: 'Ingredients' },
    ingredientLevels: {
      'grund': { sv: 'Grund', en: 'Basic' },
      'utvald': { sv: 'Utvald', en: 'Selected' },
      'premium': { sv: 'Premium', en: 'Premium' }
    },
    ingredientDescriptions: {
      'grund': {
        sv: 'Standardleverantör. Kvällen bygger på hantverket, inte på råvaran.',
        en: 'Standard supplier. The evening rests on the craft, not on the ingredients.'
      },
      'utvald': {
        sv: 'Utvalda leverantörer när det räknas. Något att prata om vid ett par bord.',
        en: 'Selected suppliers where it counts. Something to talk about at a couple of tables.'
      },
      'premium': {
        sv: 'Det bästa av det som finns. Kvällen står och faller med det köket gör med det.',
        en: 'The best there is. The evening stands or falls with what the kitchen does with it.'
      }
    }
  },
  // ORDER 043 v3 §7 wager — placed between scenarios on which
  // sustainability the next situation will concern. Optional; declining
  // is legitimate and progresses more slowly.
  wager: {
    heading: { sv: 'Läs rummet', en: 'Read the room' },
    // ORDER 043 Addendum B — pre-placement copy in the observer's
    // voice. Names what the stake is, what a correct read gives back,
    // what a wrong one costs, and that it locks the moment it's
    // placed. Not a rules panel; a briefing.
    body: {
      sv: 'Vilken hållbarhet handlar nästa situation om? Rätt läsning ger tillbaka — och lite mer om den avläsning du valde ligger svagt. Fel läsning tas.',
      en: 'Which sustainability will the next situation be about? A right reading pays back — and a little more if the reading you chose is weak. A wrong reading is taken.'
    },
    lockNote: {
      sv: 'Insatsen låser i samma stund du väljer. Ingen ångrings-knapp; det är där risken bor.',
      en: 'The stake locks the moment you choose. No undo button; that is where the risk lives.'
    },
    capitals: {
      economic: { sv: 'Ekonomiskt', en: 'Economic' },
      social: { sv: 'Socialt', en: 'Social' },
      ecological: { sv: 'Ekologiskt', en: 'Ecological' }
    },
    decline: { sv: 'Avstå', en: 'Decline' },
    standing: { sv: 'Satsat:', en: 'Staked:' },
    placed: {
      sv: 'Insatsen står — vi ser hur nästa situation faller ut.',
      en: 'The stake stands — we will see how the next situation turns out.'
    },
    // ORDER 045 — weather line shown under the capital buttons so the
    // wager reads against the evening's conditions.
    weatherPrefix: { sv: 'Kvällen:', en: 'The evening:' }
  },
  // ORDER 045 — the opening image before mise en place. Ten-second
  // briefing screen showing weather + local factors + how many are
  // already outside. No numeric HUD dominance (§9); the copy carries
  // the reading.
  opening: {
    heading: { sv: 'Kvällen', en: 'The evening' },
    tempSuffix: { sv: '°C', en: '°C' },
    windSuffix: { sv: 'm/s', en: 'm/s' },
    // ORDER 292b — ordet för vinden (stod på engelska i den svenska raden).
    windWord: { sv: 'vind', en: 'wind' },
    precipitation: {
      none: { sv: 'uppehåll', en: 'dry' },
      drizzle: { sv: 'duggregn', en: 'drizzle' },
      rain: { sv: 'regn', en: 'rain' },
      snow: { sv: 'snö', en: 'snow' }
    },
    clouds: {
      clear: { sv: 'klart', en: 'clear' },
      partly: { sv: 'halvklart', en: 'partly cloudy' },
      overcast: { sv: 'mulet', en: 'overcast' }
    },
    outdoorViable: { sv: 'Uteserveringen är i läge.', en: 'The outdoor seating is open.' },
    outdoorClosed: { sv: 'Uteserveringen är stängd i kväll.', en: 'The outdoor seating is closed tonight.' },
    waitingSingular: {
      sv: 'En person står redan utanför dörren.',
      en: 'One person is already standing outside the door.'
    },
    waitingPlural: {
      sv: (n: number) => `${n} personer står redan utanför dörren.`,
      en: (n: number) => `${n} ${pl(n, 'person', 'people')} are already standing outside the door.`
    },
    waitingNone: { sv: 'Ingen står utanför ännu.', en: 'No one is outside yet.' },
    countdownPrefix: { sv: 'Dörrarna öppnar om', en: 'The doors open in' },
    countdownSecondsSuffix: { sv: 's', en: 's' }
  },
  // ORDER 109 — M7b bankmötet. Player-visible text på engelska per
  // CLAUDE.md Observation 6 (2026-08-09); paviljongnamn på svenska per
  // samma regel (platsnamn behålls). {pavilion} substitueras vid render
  // med `bank.pavilionNames[outcome.pointedPavilion]`. Interna
  // outcome-nycklar från businessProfile.ts/bankMeeting.ts får inte
  // förekomma i den här filen — DoD 6 grep-testet skannar hela filen.
  bank: {
    grantRestaurant: {
      sv: 'Your judgement carries the room. We are funding the full house.',
      en: 'Your judgement carries the room. We are funding the full house.'
    },
    grantFoodtruck: {
      sv: 'You have the hands. Start smaller and grow into it.',
      en: 'You have the hands. Start smaller and grow into it.'
    },
    grantWide: {
      sv: 'A broad competence. We back a starting position.',
      en: 'A broad competence. We back a starting position.'
    },
    rejectPractice: {
      sv: 'We cannot see enough to fund. Practise at {pavilion} and come back.',
      en: 'We cannot see enough to fund. Practise at {pavilion} and come back.'
    },
    rejectField: {
      sv: 'You have read the field but never lived it. Come back once you have worked at {pavilion}.',
      en: 'You have read the field but never lived it. Come back once you have worked at {pavilion}.'
    },
    pavilionNames: {
      maltidbiblioteket: { sv: 'Måltidsbiblioteket', en: 'Måltidsbiblioteket' },
      kalastorget: { sv: 'Kalastorget', en: 'Kalastorget' },
      stensota: { sv: 'Stensöta', en: 'Stensöta' },
      metodkoket: { sv: 'Metodköket', en: 'Metodköket' },
      gastronomiskateatern: { sv: 'Gastronomiska Teatern', en: 'Gastronomiska Teatern' }
    }
  },
  // ORDER 110 — R4 verksamhetsklassen som spelartext. Interna nycklar
  // (`restaurant`, `foodtruck`, `värdshus`) hålls samma här som i koden;
  // spelartexten är utpekad. Bankmötets intern-nyckel för den fjärde
  // klassen mappas till `'gästgiveriet'` innan spelartexten läses — den
  // förbjudna nyckeln får aldrig läcka hit (grep-test i ORDER 109 §5).
  businessClass: {
    // ORDER 140 — nycklarna följer BusinessClass i bestämd form
    // (Vision Owner-beslut 2026-08-30 §1 per ORDER 139). "Kvarterskrogen"
    // ersätter tidigare "Restaurang", "Foodtrucken" är den bestämda
    // formen av spelarens vagn, "Gästgiveriet" ersätter "Värdshuset".
    kvarterskrogen: { sv: 'Kvarterskrogen', en: 'The Restaurant' },
    foodtrucken: { sv: 'Foodtrucken', en: 'The Food Truck' },
    gästgiveriet: { sv: 'Gästgiveriet', en: 'The Inn' },
    // ORDER 125 §3 — Ölkrogen. Spelartext med versal första bokstav,
    // matchar övriga.
    ölkrogen: { sv: 'Ölkrogen', en: 'The Brewpub' },
    // ORDER 166 — vinbaren blir spelartext för klass-nyckeln som
    // tillkommer när COMPETITORS bär `businessClass: 'vinbaren'` i data.
    // Ingen scen är monterad än (WineBarScene är egen order).
    vinbaren: { sv: 'Vinbaren', en: 'The Wine Bar' }
  },
  // Vision Owner efter speltest: "inga engelska paneler". Paneltexter som
  // tidigare stod på engelska direkt i komponenterna.
  panels: {
    // Satsningskortens tre effektchips (ekonomiskt, socialt, ekologiskt).
    activityEffects: {
      panelAria: { sv: 'Morgonens satsningar', en: 'The morning’s initiatives' },
      aria: { sv: 'Effekt på de tre kapitalen', en: 'Effect on the three capitals' },
      econ: { sv: 'Ekon', en: 'Econ' },
      soc: { sv: 'Soc', en: 'Soc' },
      ecol: { sv: 'Ekol', en: 'Ecol' }
    },
    menu: {
      aria: { sv: 'Meny och inköp', en: 'Menu and purchasing' },
      menuHeading: { sv: 'Kvällens meny', en: 'Tonight’s menu' },
      ingredientCost: {
        sv: (sek: string) => `råvarukostnad ≈ ${sek} kr`,
        en: (sek: string) => `ingredient cost ≈ ${sek} SEK`
      },
      priceAria: {
        sv: (dish: string) => `Pris för ${dish} i kronor`,
        en: (dish: string) => `Price for ${dish} in SEK`
      },
      confirmAria: { sv: 'Fastställ dagens meny', en: "Set today's menu" },
      confirm: {
        sv: (n: number) => `Fastställ menyn (${n} ${n === 1 ? 'rätt' : 'rätter'})`,
        en: (n: number) => `Set the menu (${n} ${n === 1 ? 'dish' : 'dishes'})`
      },
      stockHeading: { sv: 'Inköp', en: 'Purchasing' },
      supplierAria: { sv: 'Leverantör', en: 'Supplier' },
      ingredientAria: { sv: 'Råvara', en: 'Ingredient' },
      offer: {
        sv: (sek: string, reliabilityPct: string) => `${sek} kr · leveranssäkerhet ${reliabilityPct} %`,
        en: (sek: string, reliabilityPct: string) => `${sek} SEK · delivery reliability ${reliabilityPct}%`
      },
      unitsAria: { sv: 'Antal att köpa', en: 'Quantity to buy' },
      buyAria: { sv: 'Bekräfta inköpet', en: 'Confirm the purchase' },
      buy: { sv: 'Köp', en: 'Buy' }
    },
    prep: {
      heading: { sv: 'Mise en place', en: 'Mise en place' },
      items: {
        sv: {
            ice: 'is',
            napkins: 'servetter',
            cutlery: 'bestick',
            stations: 'stationer',
            garnish: 'garnityr'
          } as Record<string, string>,
        en: {
            ice: 'ice',
            napkins: 'napkins',
            cutlery: 'cutlery',
            stations: 'stations',
            garnish: 'garnish'
          } as Record<string, string>
      },
      stations: {
        sv: {
            bar: 'baren',
            floor: 'matsalen',
            kitchen: 'köket',
            pass: 'passet'
          } as Record<string, string>,
        en: {
            bar: 'the bar',
            floor: 'the dining room',
            kitchen: 'the kitchen',
            pass: 'the pass'
          } as Record<string, string>
      },
      doorsOpen: { sv: 'Dörrarna öppnas, servicen börjar.', en: 'Doors open. Service begins.' },
      doorsOpenReady: { sv: 'Dörrarna öppnas, salen är redo.', en: 'Doors open. The room is ready.' },
      doorsOpenThin: {
        sv: (station: string, item: string) => `Dörrarna öppnas, men ${station} ligger efter (${item}).`,
        en: (station: string, item: string) => `Doors open, but ${station} is behind (${item}).`
      }
    },
    evening: {
      heading: { sv: 'Kvällens avräkning', en: "The evening's account" },
      figuresHeading: { sv: 'Dagens siffror', en: "Today's figures" },
      ledgerHeading: { sv: 'Dagens kassabok', en: "Today's ledger" },
      // ORDER 370B.4 (Anders 2026-12-09) — en rad per menyrad: "Surdeg: 34 sålda, +340 kr".
      menuRowsHeading: { sv: 'Menyraderna', en: 'Menu rows' },
      menuRowLine: {
        sv: (name: string, count: number, sek: string) => `${name}: ${count} ${count === 1 ? 'sålt' : 'sålda'}, ${sek}`,
        en: (name: string, count: number, sek: string) => `${name}: ${count} sold, ${sek}`
      },
      menuRowNone: { sv: 'Inga menyrader aktiva i kväll.', en: 'No menu rows active tonight.' },
      revenue: { sv: 'Intäkter', en: 'Revenue' },
      costs: { sv: 'Kostnader', en: 'Costs' },
      result: { sv: 'Resultat', en: 'Result' },
      reputation: { sv: 'Rykte', en: 'Reputation' },
      knowledge: { sv: 'Kunskap', en: 'Knowledge' },
      newRound: { sv: 'Ny omgång', en: 'New round' },
      newRoundAria: { sv: 'Starta en ny omgång från dag 1', en: 'Start a new round from day 1' },
      nothingToRecord: { sv: 'Inget att bokföra i dag.', en: 'Nothing to record today.' },
      entriesAria: { sv: 'Dagens poster', en: "Today's entries" },
      currency: { sv: 'kr', en: 'SEK' },
      entryAria: {
        sv: (cause: string, amount: string, running: string) =>
          `${cause}: ${amount} kr, kassa ${running} kr`,
        en: (cause: string, amount: string, running: string) =>
          `${cause}: ${amount} SEK, cash ${running} SEK`
      },
      // Kort kategorietikett i kassabokens första kolumn.
      category: {
        revenue: { sv: 'Intäkt', en: 'Rev.' },
        wage: { sv: 'Lön', en: 'Wage' },
        agency: { sv: 'Hyrp.', en: 'Agency' },
        ingredient: { sv: 'Råv.', en: 'Ingr.' },
        interest: { sv: 'Ränta', en: 'Int.' },
        scenario: { sv: 'Händ.', en: 'Incid.' },
        buyout: { sv: 'Avg.', en: 'Fee' },
        stock: { sv: 'Inköp', en: 'Stock' },
        waste: { sv: 'Svinn', en: 'Waste' },
        bet: { sv: 'Insats', en: 'Stake' },
        floor: { sv: 'Golv', en: 'Inc. floor' },
        amortisation: { sv: 'Amort.', en: 'Repay.' },
        rent: { sv: 'Hyra', en: 'Rent' },
        other: { sv: '—', en: '—' }
      }
    },
    cash: {
      label: { sv: 'Kassa', en: 'Cash' },
      pillAria: { sv: 'Kassa', en: 'Cash' },
      pillTitle: {
        sv: (amount: string) => `Klicka för att öppna verksamhetens konto — kassa ${amount}`,
        en: (amount: string) => `Click to open the business account — cash ${amount}`
      },
      accountAria: { sv: 'Verksamhetens konto', en: 'Business account' },
      heading: { sv: 'Kassa', en: 'Cash' },
      valuation: { sv: 'värdering', en: 'valuation' },
      thousands: { sv: (k: string) => `${k} tkr`, en: (k: string) => `SEK ${k}k` }
    },
    platesRemaining: {
      heading: { sv: 'Portioner kvar', en: 'Portions left' },
      out: { sv: 'SLUT', en: 'OUT' }
    },
    verifyBadge: {
      sv: 'GRÅSKISS — © OpenStreetMap-bidragsgivare (ODbL) · byggnadshöjder och material stiliserade',
      en: 'GREY SKETCH — © OpenStreetMap contributors (ODbL) · building heights and materials stylised'
    }
  },
  // ORDER 271 — Designs paket 6 (servicen som raketer): raketkortet R1–R3,
  // mätarna, kvällens lärdom L1, kvällsberättelsen K1 och rutan X1.
  rocket: {
    card: {
      // ORDER 305 — kvitt eller dubbelt (Designs form i D5). ORDER 305b:
      // potten håller bara krediter.
      kvitt: {
        pot: {
          sv: (n: number) => `Potten: ${n} ${n === 1 ? 'kredit' : 'krediter'}`,
          en: (n: number) => `The pot: ${n} ${n === 1 ? 'credit' : 'credits'}`
        },
        potShort: { sv: (n: number) => `Potten ${n}`, en: (n: number) => `Pot ${n}` },
        stoppedLabel: { sv: 'Du stannade', en: 'You stopped' },
        stoppedText: { sv: 'Du stannar och tar potten. Gästen får det du visste, och bordet går vidare med sin kväll.', en: 'You stop and take the pot. The guest gets what you knew, and the table carries on with its evening.' },
        potTaken: { sv: (n: number) => `+${n} ${n === 1 ? 'kredit' : 'krediter'} ur potten`, en: (n: number) => `+${n} ${n === 1 ? 'credit' : 'credits'} from the pot` },
        potLost: { sv: (n: number) => `potten förlorad (${n} ${n === 1 ? 'kredit' : 'krediter'})`, en: (n: number) => `pot lost (${n} ${n === 1 ? 'credit' : 'credits'})` },
        // ORDER 310 — Designs kvitt eller dubbelt (leveransen 2026-10-05,
        // kvittStrings.ts stake.*): valet står i kolumnen till höger om kortet.
        stop: { sv: 'Stanna, och ta det du har', en: 'Stop, and take what you have' },
        go: { sv: 'Gå vidare, med allt på spel', en: 'Go on, with everything at stake' },
        // stake.stay.sub1 / stake.stay.sub
        stopSub: {
          sv: (n: number) => (n === 1 ? '1 kredit är din' : `${n} krediter är dina`),
          en: (n: number) => (n === 1 ? '1 credit is yours' : `${n} credits are yours`)
        },
        // stake.goOn.sub
        goSub: {
          sv: (step: string, a: number, b: number) => `${step}: ${a} → ${b} om rätt, 0 om fel`,
          en: (step: string, a: number, b: number) => `${step}: ${a} → ${b} if right, 0 if wrong`
        },
        timeout: { sv: 'När tiden går ut stannar du', en: 'When time runs out, you stop' },
        pickedStop: { sv: 'Du stannar. Krediterna är dina.', en: 'You stop. The credits are yours.' },
        pickedGo: { sv: 'Du går vidare. Potten ligger kvar.', en: 'You go on. The pot stays on the table.' },
        aria: { sv: 'Kvitt eller dubbelt', en: 'Double or nothing' },
        secondsLeft: { sv: (n: number) => `${n} sekunder att välja`, en: (n: number) => `${n} seconds to choose` }
      },
      rocketOf: {
        sv: (n: string, total: string) => `Situation ${n} av ${total}`,
        en: (n: string, total: string) => `Situation ${n} of ${total}`
      },
      // ORDER 296c — raketerna utlöses av rummet; kvällens antal är inte bestämt.
      rocketN: {
        sv: (n: string) => `Situation ${n} i kväll`,
        en: (n: string) => `Situation ${n} tonight`
      },
      // ORDER 289 — följdraketer och egna raketer står utanför räkningen.
      followUp: { sv: 'Följd', en: 'Follow-up' },
      // ORDER 296c — taket gäller satsningarna (krediter i Stå för ditt svar).
      backOf: { sv: (n: number, max: number) => `Satsning ${n} av ${max}`, en: (n: number, max: number) => `Bet ${n} of ${max}` },
      table: { sv: (n: string) => `Bord ${n}`, en: (n: string) => `Table ${n}` },
      room: { sv: 'Rummet', en: 'The room' },
      stepCleared: { sv: (ask: string) => `${ask} · klar ✓`, en: (ask: string) => `${ask} · done ✓` },
      stepCurrent: {
        sv: (ask: string, sec: string) => `${ask} · ${sec} s · pågår`,
        en: (ask: string, sec: string) => `${ask} · ${sec} s · now`
      },
      stepNext: { sv: (sec: string) => `Nästa · ${sec} s`, en: (sec: string) => `Next · ${sec} s` },
      stepAhead: {
        sv: (ask: string, sec: string) => `${ask} · ${sec} s`,
        en: (ask: string, sec: string) => `${ask} · ${sec} s`
      },
      stepFailed: { sv: (ask: string) => `${ask} · fel`, en: (ask: string) => `${ask} · wrong` },
      stepUnreached: { sv: 'Nås inte', en: 'Not reached' },
      stepAsks: {
        sv: { episteme: 'Vad', techne: 'Hur', phronesis: 'När och varför' } as Record<string, string>,
        en: { episteme: 'What', techne: 'How', phronesis: 'When and why' } as Record<string, string>
      },
      right: { sv: (next: string) => `Rätt · vidare till ${next}`, en: (next: string) => `Right · on to ${next}` },
      rightDone: { sv: 'Rätt · situationen klar', en: 'Right · situation complete' },
      // ORDER 306b A1 — ett fel på vägen: situationen fortsätter till nästa steg.
      wrongOn: { sv: (step: string) => `Fel · vidare till ${step}`, en: (step: string) => `Wrong · on to ${step}` },
      // ORDER 276 — raketerna styr gästflödet.
      guestsIn: {
        sv: (n: number) => (n === 1 ? 'En gäst till kommer in.' : `${n} ${pl(n, 'gäst', 'gäster')} till kommer in.`),
        en: (n: number) => (n === 1 ? 'One more guest comes in.' : `${n} more guests come in.`)
      },
      wrong: { sv: (role: string) => `Fel · ${role} tar över`, en: (role: string) => `Wrong · ${role} takes over` },
      correctTag: { sv: 'Rätt', en: 'Right' },
      yourTag: { sv: 'Ditt svar', en: 'Your answer' },
      footer: {
        sv: 'Rummet väntar inte. Går tiden ut tar personalen över.',
        en: 'The room won’t wait. If time runs out, the staff take over.'
      },
      secondsLeft: { sv: (sec: string) => `${sec} sekunder kvar`, en: (sec: string) => `${sec} seconds left` },
      takeover: { sv: (role: string) => `${role} tar över`, en: (role: string) => `${role} takes over` },
      outOfTime: {
        sv: (role: string) => `Tiden gick ut · ${role} tar över`,
        en: (role: string) => `Out of time · ${role} takes over`
      },
      keys: { sv: 'Välj med 1–4', en: 'Choose with 1–4' },
      // ORDER 310b — Designs lås och väntan (kvitt eller dubbelt §3): svaret är
      // låst, och avgörandet kommer när gästen reagerar.
      locked: { sv: 'Låst', en: 'Locked' },
      lockedNote: { sv: 'Svaret är låst. Avgörandet kommer när gästen reagerar.', en: 'Your answer is locked. The verdict comes when the guest reacts.' }
    },
    meters: {
      cash: { sv: 'Kassa', en: 'Cash' },
      guests: { sv: 'Gästerna', en: 'Guests' },
      staff: { sv: 'Personalen', en: 'Staff' },
      note: { sv: 'Tio steg per mätare. Riktning, inte belopp.', en: 'Ten steps per meter. Direction, not amounts.' },
      delta: {
        sv: (name: string, sign: string, n: string) => `${name} ${sign}${n}`,
        en: (name: string, sign: string, n: string) => `${name} ${sign}${n}`
      },
      sentence: { sv: (parts: string) => `${parts}.`, en: (parts: string) => `${parts}.` },
      nothing: { sv: 'Mätarna står still.', en: 'The meters stand still.' }
    },
    lesson: {
      label: {
        sv: (weekday: string, hour: string) => `${weekday} · Stängt ${hour}.00 · kvällens lärdom`,
        en: (weekday: string, hour: string) => `${weekday} · Closed ${hour}:00 · tonight’s lesson`
      },
      wentWrong: {
        sv: (clock: string, step: string, ask: string) => `Det som gick fel · ${clock} · ${step}, ${ask}`,
        en: (clock: string, step: string, ask: string) => `What went wrong · ${clock} · ${step}, ${ask}`
      },
      also: {
        sv: (clock: string, step: string, ask: string) => `Också · ${clock} · ${step}, ${ask}`,
        en: (clock: string, step: string, ask: string) => `Also · ${clock} · ${step}, ${ask}`
      },
      question: { sv: (q: string) => `Frågan: ${q}`, en: (q: string) => `The question: ${q}` },
      youChose: { sv: (label: string) => `Du valde: ${label}.`, en: (label: string) => `You chose: ${label}.` },
      staffDecided: {
        sv: 'Du svarade inte i tid, och personalen beslutade själv.',
        en: 'You did not answer in time, and the staff decided for themselves.'
      },
      right: { sv: (label: string) => `Rätt var: ${label}.`, en: (label: string) => `The right answer was: ${label}.` },
      noneTitle: { sv: 'Varje situation höll', en: 'Every situation held' },
      gridRocket: { sv: 'Situation', en: 'Situation' },
      legendCleared: { sv: '✓ klarat', en: '✓ passed' },
      legendFailed: { sv: '✗ fel, personalen tog över', en: '✗ wrong, staff took over' },
      legendUnreached: { sv: '— nåddes inte', en: '— not reached' },
      cellCleared: { sv: 'klarat', en: 'passed' },
      cellFailed: { sv: 'fel, personalen tog över', en: 'wrong, staff took over' },
      cellUnreached: { sv: 'nåddes inte', en: 'not reached' },
      summary: {
        sv: (n: string, total: string) => `${n} av ${total} steg klarade i kväll.`,
        en: (n: string, total: string) => `${n} of ${total} ${pl(total, 'step', 'steps')} cleared tonight.`
      },
      practice: {
        sv: (pavilion: string) => `Öva i ${pavilion} i morgon`,
        en: (pavilion: string) => `Practise in ${pavilion} tomorrow`
      },
      toStory: { sv: 'Till kvällsberättelsen', en: 'Tonight’s story' }
    },
    story: {
      label: {
        sv: (weekday: string, hour: string) => `${weekday} kväll · Stängt ${hour}.00`,
        en: (weekday: string, hour: string) => `${weekday} evening · Closed ${hour}:00`
      },
      title: {
        sv: (weekday: string, business: string) => `${weekday} i ${business}`,
        en: (weekday: string, business: string) => `${weekday} at ${business}`
      },
      weekdayDefinite: {
        sv: { mon: 'Måndagen', tue: 'Tisdagen', wed: 'Onsdagen', thu: 'Torsdagen', fri: 'Fredagen', sat: 'Lördagen', sun: 'Söndagen' } as Record<string, string>,
        en: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' } as Record<string, string>
      },
      evening: { sv: 'Kvällen', en: 'The evening' },
      wentWell: { sv: 'Det som gick bra', en: 'What went well' },
      wentWrong: { sv: 'Det som gick fel', en: 'What went wrong' },
      cause: { sv: (why: string) => `Orsak: ${why}`, en: (why: string) => `Cause: ${why}` },
      noCause: {
        sv: 'Orsak: inget svar i tid, och personalen fick besluta själv.',
        en: 'Cause: no answer in time, and the staff had to decide for themselves.'
      },
      nothingWell: { sv: 'Ingen situation höll hela vägen i kväll.', en: 'No situation held all the way tonight.' },
      nothingWrong: { sv: 'Inget gick fel i kväll.', en: 'Nothing went wrong tonight.' },
      back: { sv: 'Tillbaka till lärdomen', en: 'Back to the lesson' }
    },
    stranded: {
      label: { sv: 'Ingen verksamhet · ingen kassa', en: 'No business · no cash' },
      medals: {
        sv: 'Dina medaljer finns kvar. Det du har lärt dig tas aldrig ifrån dig.',
        en: 'Your medals stay. What you have learned is never taken from you.'
      },
      cashShort: { sv: 'Kassan räcker inte till en ny insats.', en: 'Your cash won’t cover a new stake.' },
      toHouse: { sv: 'Gå till Måltidens hus', en: 'Go to the House of the Meal' },
      title: { sv: 'Banken lånar inte ut i dag.', en: 'The bank won’t lend today.' }
    }
  },
  // ORDER 303 G — pyramidens ögonblick.
  // ORDER 307 — konceptet och varukorgen: butikens flikar (förmågorna,
  // leverantörerna och utrustningen), konceptet på morgonen och skylten.
  shopTabs: {
    abilities: { sv: 'Förmågor', en: 'Abilities' },
    suppliers: { sv: 'Leverantörer', en: 'Suppliers' },
    equipmentTab: { sv: 'Utrustning', en: 'Equipment' },
    suppliersIntro: { sv: 'Leverantörerna ger krogen nya varor i morgonens inköp. De öppnas med en medalj och betalas med krediter.', en: 'Suppliers bring new goods to the morning purchase. They open with a medal and are paid in credits.' },
    equipmentIntro: { sv: 'Utrustningen köps för kassan, står i rummet och lyfter krogens koncept.', en: 'Equipment is bought with cash, stands in the room and lifts the restaurant’s concept.' },
    // ORDER 332 C — foodtruckens flik: utrustningen står vid vagnen.
    equipmentIntroTruck: { sv: 'Utrustningen köps för kassan och står vid vagnen.', en: 'Equipment is bought with cash and stands at the van.' },
    open: { sv: 'Öppen från start', en: 'Open from the start' },
    buyCredits: { sv: (n: number) => `Öppna för ${n} krediter`, en: (n: number) => `Open for ${n} credits` },
    buyCash: { sv: (kr: string) => `Köp för ${kr} kr`, en: (kr: string) => `Buy for SEK ${kr}` },
    equipmentLedger: { sv: (name: string) => `Utrustning: ${name}`, en: (name: string) => `Equipment: ${name}` },
    supplier: {
      sv: {
        grossisten: { name: 'Grossisten', note: 'Dagens baspaket.' },
        fiskaren: { name: 'Fiskaren vid sjön', note: 'Gös och röding.' },
        vinhandlaren: { name: 'Vinhandlaren', note: 'Chablis, Riesling och Priorat. Cigarrerna kommer med humidorn.' },
        ostaffinoren: { name: 'Ostaffinören', note: 'Brie de Meaux, Munster och Västerbottensost.' },
        charkuteristen: { name: 'Charkuteristen', note: 'Jamón ibérico de bellota.' }
      } as Record<string, { name: string; note: string }>,
      en: {
        grossisten: { name: 'The wholesaler', note: 'Today’s base package.' },
        fiskaren: { name: 'The fisherman by the lake', note: 'Pike-perch and Arctic char.' },
        vinhandlaren: { name: 'The wine merchant', note: 'Chablis, Riesling and Priorat. The cigars come with the humidor.' },
        ostaffinoren: { name: 'The cheese affineur', note: 'Brie de Meaux, Munster and Västerbotten cheese.' },
        charkuteristen: { name: 'The charcutier', note: 'Jamón ibérico de bellota.' }
      } as Record<string, { name: string; note: string }>
    },
    equipment: {
      sv: {
        vinkyl: { name: 'Finare vinkyl', note: 'Vinet i rätt temperatur.' },
        flamberingsvagn: { name: 'Flamberingsvagn', note: 'Flambering vid bordet.' },
        ostvagn: { name: 'Ostvagn', note: 'Ostarna vid borden.' },
        avecvagn: { name: 'Avecvagn', note: 'Avec efter maten: bordet stannar för avec när situationen klaras.' },
        humidor: { name: 'Humidor', note: 'Cigarren och uteserveringen.' },
        // ORDER 332 C — Designs D13 (d13Strings part.awning).
        queueAwning: { name: 'Markis över kön', note: 'Markisen står på stolpar över kön vid vagnen. När det regnar står sex i kön torrt under den, och kön stannar. Utan den står bara den som beställer och en till under luckans skiva, och de andra fäller upp paraply.' }
      } as Record<string, { name: string; note: string }>,
      en: {
        vinkyl: { name: 'A finer wine fridge', note: 'Wine at the right temperature.' },
        flamberingsvagn: { name: 'Flambé trolley', note: 'Flambéing at the table.' },
        ostvagn: { name: 'Cheese trolley', note: 'The cheeses at the tables.' },
        avecvagn: { name: 'Digestif trolley', note: 'A digestif after the meal: the table stays for one when the situation is cleared.' },
        humidor: { name: 'Humidor', note: 'The cigar and the terrace.' },
        queueAwning: { name: 'Awning over the queue', note: 'The awning stands on posts over the queue at the van. When it rains, six people in the queue stay dry under it, and the queue stays. Without it only the person ordering and one more stand under the hatch board, and the others put up umbrellas.' }
      } as Record<string, { name: string; note: string }>
    },
    // ORDER 315 (Anders 2026-10-06) — konceptklasserna från 307 är nivåer inom
    // varje verksamhet: Enkel · Mellan · Exklusiv (nycklarna i koden är kvar).
    tier: {
      sv: { enkel: 'Enkel', bistro: 'Mellan', soigne: 'Exklusiv' } as Record<string, string>,
      en: { enkel: 'Simple', bistro: 'Mid-range', soigne: 'Exclusive' } as Record<string, string>
    },
    // Designs ordval (D5 foljderStrings.ts shop.*).
    classTitle: { sv: 'Krogens klass', en: 'Your venue’s class' },
    classNote: { sv: 'Det du tar in avgör klassen, gästerna och frågorna.', en: 'What you bring in sets your class, your guests and their questions.' },
    stone: {
      sv: { owned: 'Din', open: 'Öppen', short: 'Räcker inte', locked: 'Låst' } as Record<string, string>,
      en: { owned: 'Yours', open: 'Available', short: 'Not enough', locked: 'Locked' } as Record<string, string>
    },
    bringsLabel: { sv: 'Tar in:', en: 'Brings in:' },
    questionsLabel: { sv: 'Nya frågor om', en: 'New questions on' },
    questionsLater: { sv: 'Frågorna kommer med frågebanken.', en: 'The questions come with the question bank.' },
    pullsLabel: { sv: 'Drar mot', en: 'Pulls towards' },
    topic: {
      sv: { fish: 'fisk', wine: 'vin', cheese: 'ost', charcuterie: 'chark', spirits: 'sprit', kitchen: 'köket', cigar: 'cigarrer' } as Record<string, string>,
      en: { fish: 'fish', wine: 'wine', cheese: 'cheese', charcuterie: 'charcuterie', spirits: 'spirits', kitchen: 'the kitchen', cigar: 'cigars' } as Record<string, string>
    },
    unlockMedal: { sv: (medal: string, pav: string, n: number) => `Öppnas med ${medal}-medaljen i ${pav} och ${n} krediter`, en: (medal: string, pav: string, n: number) => `Unlocked with the ${medal} medal in ${pav} and ${n} credits` },
    payTill: { sv: (kr: string) => `Köp för ${kr} kr ur kassan`, en: (kr: string) => `Buy for SEK ${kr} from your cash` },
    payPurchases: { sv: 'Varorna betalas i morgonens inköp.', en: 'The goods are paid for in the morning purchase.' },
    ownedSupplier: { sv: 'Levererar från morgon', en: 'Delivers from tomorrow' },
    ownedEquipment: { sv: 'Står i rummet', en: 'In the room' },
    locked: { sv: 'Låst', en: 'Locked' },
    shortCredits: { sv: 'Krediterna räcker inte', en: 'Not enough credits' },
    shortCash: { sv: 'Kassan räcker inte', en: 'Not enough cash' },
    done: { sv: 'Klar för i kväll', en: 'Ready for tonight' },
    tonight: { sv: (tier: string) => `I kväll: ${tier}`, en: (tier: string) => `Tonight: ${tier}` },
    tonightNote: { sv: 'Konceptet följer varukorgen: det du köper in avgör vilka gäster som kommer.', en: 'The concept follows the basket: what you buy decides which guests come.' }
  },
  pyramidMoment: {
    // ORDER 305b — kvitt eller dubbelt ersätter säkerheten.
    label: { sv: 'Potten × steg → kvällens utfall', en: 'The pot × step → tonight’s outcome' },
    line: { sv: (sure: string, step: string, outcome: string) => `${sure} × ${step} → ${outcome}`, en: (sure: string, step: string, outcome: string) => `${sure} × ${step} → ${outcome}` },
    credits: { sv: (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)} krediter`, en: (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)} credits` },
    guests: { sv: (n: number) => `${n} ${n === 1 ? 'ny gäst' : 'nya gäster'} in`, en: (n: number) => `${n} new ${n === 1 ? 'guest' : 'guests'} in` },
    more: { sv: 'bordet beställer mer', en: 'the table orders more' },
    noStake: { sv: 'Utan insats', en: 'No stake' },
    // ORDER 310 — raden under pyramiden i Designs kvitt eller dubbelt
    // (kvittStrings.ts och D5 pyr.stepTerm): Steg 2 · Techne · potten 1 → 3 om rätt.
    stepTerm: { sv: (n: number) => `Steg ${n}`, en: (n: number) => `Step ${n}` },
    pot: { sv: 'Potten', en: 'The pot' },
    doubled: { sv: 'Dubbelt + steget', en: 'Doubled + the step' },
    first: { sv: 'Stegets kredit', en: 'The step’s credit' },
    ifRight: { sv: 'Om rätt', en: 'If right' },
    none: { sv: 'Potten var tom', en: 'The pot was empty' },
    gone: { sv: 'Potten är borta', en: 'The pot is gone' },
    // ORDER 310b — kvittStrings.ts stake.onTable: under låset och väntan.
    onTable: { sv: 'Insatsen ligger på steget', en: 'Your stake is on the step' },
    rowAria: {
      sv: (step: string, a: number, b: number) => `${step}: potten ${a} → ${b} om rätt`,
      en: (step: string, a: number, b: number) => `${step}: the pot ${a} → ${b} if right`
    }
  },
  // ORDER 303 F — statusläget och korten för gäst och personal.
  status: {
    button: { sv: 'Status', en: 'Status' },
    hint: { sv: 'Stämningen vid alla bord och personalens ork', en: 'The mood at every table and the staff’s stamina' },
    stamina: { sv: 'Ork', en: 'Stamina' },
    wellbeing: { sv: 'Trivsel', en: 'Morale' },
    skills: { sv: 'Kan', en: 'Knows' },
    level: { sv: ['låg', 'mellan', 'god'] as readonly string[], en: ['low', 'medium', 'good'] as readonly string[] },
    area: { sv: { vin: 'vin', mat: 'mat', service: 'service' } as Record<string, string>, en: { vin: 'wine', mat: 'food', service: 'service' } as Record<string, string> },
    noSkills: { sv: 'inget område ännu', en: 'no area yet' },
    mood: { sv: 'Stämning', en: 'Mood' }
  },
  // ORDER 303 C — Recensioner i morse.
  reviews: {
    label: { sv: 'Recensioner i morse', en: 'Reviews this morning' },
    change: { sv: (n: number) => `Ryktet ${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)}`, en: (n: number) => `Reputation ${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)}` },
    wrong: {
      sv: (n: number, titles: string) => `${n === 1 ? 'ett bord' : `${n} bord`} fick fel svar (${titles})`,
      en: (n: number, titles: string) => `${n === 1 ? 'one table' : `${n} tables`} got a wrong answer (${titles})`
    },
    right: {
      sv: (n: number, titles: string) => `${n === 1 ? 'ett bord' : `${n} bord`} fick rätt hela vägen (${titles})`,
      en: (n: number, titles: string) => `${n === 1 ? 'one table' : `${n} tables`} got it right all the way (${titles})`
    },
    // ORDER 384A §3 (Anders 2026-12-11) — foodtruckens recension (sällskap vid luckan).
    truckWrong: {
      sv: (n: number, titles: string) => `${n === 1 ? 'ett sällskap' : `${n} sällskap`} vid luckan fick fel svar (${titles})`,
      en: (n: number, titles: string) => `${n === 1 ? 'one group' : `${n} groups`} at the hatch got a wrong answer (${titles})`
    },
    truckRight: {
      sv: (n: number, titles: string) => `${n === 1 ? 'ett sällskap' : `${n} sällskap`} vid luckan fick rätt hela vägen (${titles})`,
      en: (n: number, titles: string) => `${n === 1 ? 'one group' : `${n} groups`} at the hatch got it right all the way (${titles})`
    },
    guests: {
      sv: (n: number) => `gästernas kväll i övrigt ${n > 0 ? '+' : '−'}${Math.abs(n)}`,
      en: (n: number) => `the guests' evening otherwise ${n > 0 ? '+' : '−'}${Math.abs(n)}`
    },
    quiet: { sv: 'inga händelser vid borden', en: 'no incidents at the tables' }
  },
  // ORDER 300 §6 — förberedelsetiden före dörröppningen.
  prepHint: {
    label: { sv: 'Förberedelser', en: 'Getting ready' },
    now: {
      sv: 'Personalen gör mise en place. Titta på konkurrenterna i byn (V) under tiden.',
      en: 'The staff are doing the mise en place. Look at the competition in the village (V) meanwhile.'
    },
    faster: {
      sv: (hhmm: string, x: number) => `Klockan går i ${x}× fram till öppningen ${hhmm}.`,
      en: (hhmm: string, x: number) => `The clock runs at ${x}× until the doors open at ${hhmm}.`
    }
  },
  // ORDER 300 §5 (Anders 2026-10-04) — regelkortet dag 1 och sidan Spelets
  // regler i menyn. Talen kommer ur balance.ts (SEASON, RISK, STAR) genom
  // argumenten; inga tal skrivs i texten.
  rules: {
    menuItem: { sv: 'Spelets regler', en: 'Rules of the game' },
    heading: { sv: 'Spelets regler', en: 'Rules of the game' },
    tagline: {
      sv: (weeks: string) => `En säsong. ${weeks} veckor. Din krog i Grythyttan. Kunskap är ditt kapital.`,
      en: (weeks: string) => `One season. ${weeks} weeks. Your restaurant in Grythyttan. Knowledge is your capital.`
    },
    rule1: {
      sv: (closings: string) => `Klarar du veckans mål blir krogen kvar. ${closings} bokslut under noll i rad, och den stänger.`,
      en: (closings: string) => `Meet the week's target and the restaurant stays. ${closings} settlements below zero in a row, and it closes.`
    },
    // ORDER 311 — säsongens sista bokslut.
    seasonEnd: {
      sv: 'Står kassan under noll i säsongens sista bokslut är det konkurs, och krogen stänger.',
      en: 'If your cash is below zero at the season\'s last settlement, that is bankruptcy, and the restaurant closes.'
    },
    rule2: {
      sv: 'Det du visar i Måltidens hus öppnar satsningar och lån.',
      en: 'What you show in the House of the Meal opens up initiatives and loans.'
    },
    // ORDER 410 Del 1.7 (Anders 2026-12-26) — exakt ordval.
    rule3: {
      sv: 'Byn tävlar med dig. Stjärnan går till den som över tid både kan sin sak och fattar kloka beslut.',
      en: 'The village competes with you. The star goes to whoever, over time, both knows their craft and makes wise decisions.'
    },
    begin: { sv: 'Börja', en: 'Begin' },
    close: { sv: 'Stäng', en: 'Close' },
    notHeading: { sv: 'Det här gäller inte', en: 'What does not apply' },
    notMoney: { sv: 'Inget går att köpa för riktiga pengar.', en: 'Nothing can be bought with real money.' },
    notAnswers: {
      sv: 'Rätt svar ger aldrig pengar direkt, bara möjligheter.',
      en: 'A right answer never gives money directly, only opportunities.'
    },
    notLuck: { sv: 'Turen finns, men avgör aldrig ensam.', en: 'Luck exists, but it never decides on its own.' },
    starHeading: { sv: 'Stjärnan', en: 'The star' },
    star: {
      sv: (p: { medal: string; pavilion: string; reputation: number; judgementPct: number; minRockets: number; weeks: string }) =>
        `Stjärnan kräver ${p.medal} i ${p.pavilion}, ett rykte på minst ${p.reputation} av 100 och att du klarar minst ${p.judgementPct} % av veckans situationer, av minst ${p.minRockets}. Gränserna ska hålla ${p.weeks} veckor i rad. En vecka under någon av dem, och stjärnan går förlorad.`,
      en: (p: { medal: string; pavilion: string; reputation: number; judgementPct: number; minRockets: number; weeks: string }) =>
        `The star needs ${p.medal} in ${p.pavilion}, a reputation of at least ${p.reputation} out of 100, and clearing at least ${p.judgementPct}% of the week's situations, out of at least ${p.minRockets}. The thresholds must hold for ${p.weeks} weeks in a row. One week below any of them, and the star is lost.`
    },
    // ORDER 360B §3 — Spelets regler samlar reglerna som spelaren behöver.
    // Utkast tills Anders godkänner (framing.draftLabel markerar utkast också här).
    examsHeading: { sv: 'Prov och övning', en: 'Exams and practice' },
    examsOnePerDay: {
      sv: 'Ett provförsök per nivå och paviljong per dag. Du kan öva så ofta du vill.',
      en: 'One exam attempt per level and pavilion per day. You may practise as often as you wish.'
    },
    examsCreditsOnce: {
      sv: 'Övningen ger krediter första gången du svarar rätt på en fråga. Därefter får du förklaringen men inga krediter.',
      en: 'Practice gives credits the first time you answer a question correctly. After that you get the explanation but no credits.'
    },
    medalsHeading: { sv: 'Medaljerna', en: 'The medals' },
    medalsBody: {
      sv: 'Medaljer i paviljongerna låser upp menyraderna, satsningarna och verksamheterna. Du ser kraven vid varje låst del.',
      en: 'Medals in the pavilions unlock menu rows, initiatives, and businesses. The requirements are shown at every locked part.'
    },
    menuHeading: { sv: 'Menyraderna', en: 'The menu rows' },
    menuBody: {
      sv: 'Vagnen har plats för tre menyrader, vinbaren för fyra. Kunskapen öppnar raden, pengar betalar råvarorna, du väljer vad som står på menyn.',
      en: 'The food truck has room for three menu rows, the wine bar for four. Knowledge opens the row, cash pays for the ingredients, you choose what goes on the menu.'
    },
    feesHeading: { sv: 'Tillståndet och platsavgifterna', en: 'Permit and plats fees' },
    feesBody: {
      sv: 'Tillståndet (1 500 kr i veckan) omfattar Torget och gäller alltid. Övriga platser kostar en avgift per kväll utöver tillståndet. Varje plats visar vad du får för avgiften.',
      en: 'The permit (SEK 1,500 per week) covers Torget and always applies. Other spots cost a fee per evening on top of the permit. Each spot shows what the fee gives you.'
    },
    seasonHeading: { sv: 'Säsongen', en: 'The season' },
    // ORDER 400 Del 4.1 — ingen fast speltid. Argumentet behålls i signaturen
    // för bakåtkompatibilitet men används inte i texten.
    seasonBody: {
      sv: (_weeks: string) => `Säsongen rullar från midsommar och framåt. Söndagar är stängda och varje vecka blir bokslut.`,
      en: (_weeks: string) => `The season runs from Midsummer onwards. Sundays are closed and every week settles.`
    },
    numberWord: {
      sv: ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv'] as readonly string[],
      en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'] as readonly string[]
    }
  },
  menu: {
    button: { sv: 'Meny', en: 'Menu' },
    firstPerson: { sv: 'Förstapersonsprototypen', en: 'First-person prototype' },
    language: { sv: 'Språk', en: 'Language' },
    english: { sv: 'English', en: 'English' },
    swedish: { sv: 'Svenska', en: 'Svenska' }
  },
  // ORDER 401 (Anders 2026-12-18, beslut 16:14) — D18 inledningens fem steg,
  // Hyttebanken och kreditnämnden, paviljongerna. Alla texter godkända av
  // Anders. Nycklarna matchar prototypens d18Strings.js.
  d18: {
    // Inledningen fem steg
    intro: {
      skip: { sv: 'Hoppa över inledningen', en: 'Skip the introduction' },
      next: { sv: 'Nästa', en: 'Next' },
      start: { sv: 'Börja i Måltidens hus', en: 'Start in the House of the Meal' },
      again: { sv: 'Se inledningen igen', en: 'Watch the introduction again' },
      stepOf: { sv: (n: number, m: number) => `${n} av ${m}`, en: (n: number, m: number) => `${n} of ${m}` },
      s1: {
        kicker: { sv: 'Åsa · högst upp i Måltidens hus', en: 'Åsa · at the top of the House of the Meal' },
        head: { sv: 'Välkommen till Grythyttan.', en: 'Welcome to Grythyttan.' },
        text: { sv: 'Jag heter Åsa. Härifrån ser jag sjön, kyrkan, Gästgivaregården, campus, Kalastorget och alla gatorna. Någonstans där nere ligger din egen krog en dag. Vägen dit går genom det du kan.', en: 'My name is Åsa. From up here I can see the lake, the church, Gästgivaregården, the campus, Kalastorget and every street. Somewhere down there, one day, is your own restaurant. The way there goes through what you know.' }
      },
      s2: {
        kicker: { sv: 'Öva och pröva', en: 'Practise and be tested' },
        head: { sv: 'Allt börjar i Måltidens hus.', en: 'It all begins in the House of the Meal.' },
        text: { sv: 'Fem platser: Måltidsbiblioteket, Gastronomiska teatern, Metodköket, Stensöta och Kalastorget. Här övar du så mycket du vill. När du är redo gör du prov, och examinatorn skriver en rapport.', en: 'Five places: the Meal Library, the Gastronomic Theatre, Metodköket, Stensöta and Kalastorget. Here you practise as much as you like. When you are ready you take a test, and the examiner writes a report.' }
      },
      s3: {
        kicker: { sv: 'Det som prövas', en: 'What is tested' }
        // Innehållet är de tre sätten att kunna — TABLE.treSattAttKunna
      },
      s4: {
        kicker: { sv: 'Hyttebanken', en: 'Hyttebanken' },
        head: { sv: 'Banken läser rapporterna.', en: 'The bank reads the reports.' },
        text: { sv: 'Hyttebankens kreditnämnd har examinatorer för alla tre sätt att kunna. Nämnden väger samman dina prov och erbjuder ett lån. Du kan alltid öva mer och komma tillbaka.', en: 'The credit committee of Hyttebanken has examiners for all three ways of knowing. The committee weighs your tests together and offers a loan. You can always practise more and come back.' }
      },
      s5: {
        kicker: { sv: 'Din väg', en: 'Your path' },
        head: { sv: 'Sedan är vägen din.', en: 'Then the path is yours.' },
        text: { sv: 'Din första verksamhet är en foodtruck på Torget. Därifrån kan du växa, mot en vinbar, en bistro och till sist en egen krog i Grythyttan. Det finns ingen klocka. Du bygger så länge du vill.', en: 'Your first business is a food truck on Torget. From there you can grow, towards a wine bar, a bistro and in the end a restaurant of your own in Grythyttan. There is no clock. You build for as long as you like.' }
      },
      altAsa: { sv: 'Åsa i sin breda blå hatt sitter på bröstvärnet högst upp i Måltidens hus och ser ut över Grythyttan i kvällsljus: sjön, den röda kyrkan, den gula gästgivaregården, campus och Kalastorget med ljusslingor.', en: 'Åsa in her wide blue hat sits on the parapet at the top of the House of the Meal looking out over Grythyttan in evening light: the lake, the red church, the yellow inn, the campus and Kalastorget with strings of lights.' },
      altHus: { sv: 'Måltidens hus med de fem platserna runt gården: biblioteket, teatern, Metodköket, Stensöta och Kalastorget med stånd.', en: 'The House of the Meal with the five places around the yard: the library, the theatre, Metodköket, Stensöta and Kalastorget with stalls.' },
      altBank: { sv: 'Hyttebankens sal där kreditnämndens fem examinatorer sitter vid ett långbord.', en: 'The hall of Hyttebanken where the five examiners of the credit committee sit at a long table.' },
      altRoad: { sv: 'En foodtruck i förgrunden och en väg genom byn förbi en vinbar och en bistro upp till en upplyst krog.', en: 'A food truck in the foreground and a road through the village past a wine bar and a bistro up to a lit restaurant.' }
    },
    // Hyttebanken
    bank: {
      name: { sv: 'Hyttebanken', en: 'Hyttebanken' },
      place: { sv: 'Bankgatan, Grythyttan', en: 'Bankgatan, Grythyttan' },
      proposal: { sv: 'Förslag', en: 'Proposal' },
      tabs: {
        intro: { sv: 'Banken', en: 'The bank' },
        board: { sv: 'Kreditnämnden', en: 'Credit committee' },
        offer: { sv: 'Erbjudandet', en: 'The offer' },
        again: { sv: 'Tillbaka', en: 'Coming back' },
        sell: { sv: 'Sälja', en: 'Selling' }
      },
      // Kunskapsgrunden i bankens introduktion (ORDER 400 Del 6.5 flytt).
      knowledgeGrounds: {
        kicker: { sv: 'Kunskapsgrunden', en: 'The grounds of knowledge' },
        head: { sv: 'Därför kräver banken tre sätt att kunna', en: 'Why the bank asks for three ways of knowing' },
        text: { sv: 'En krog bärs av mer än ett recept. Den som bara vet kan förklara men inte laga. Den som bara kan laga står handfallen när kvällen tar en oväntad vändning. Och omdöme behöver något att stå på. Så har hantverket alltid lärts: genom kunskap, genom övning och genom erfarenhet av verkliga situationer. Därför vill Hyttebanken se alla tre innan den lånar ut: att du vet, att du kan göra och att du kan bedöma.', en: 'A restaurant rests on more than a recipe. Whoever only knows can explain but not cook. Whoever only cooks is lost when the evening takes an unexpected turn. And judgement needs something to stand on. This is how the craft has always been learned: through knowledge, through practice and through experience of real situations. That is why Hyttebanken wants to see all three before it lends: that you know, that you can do and that you can judge.' },
        where: { sv: (p: string) => `prövas i ${p}`, en: (p: string) => `tested at ${p}` },
        toBoard: { sv: 'Till kreditnämnden', en: 'To the credit committee' }
      },
      // Kreditnämnden med fem examinatorer
      board: {
        head: { sv: 'Kreditnämnden', en: 'The credit committee' },
        sub: { sv: 'Varje examinator rapporterar hur ditt prov gick. Medaljerna är deras rapporter.', en: 'Each examiner reports how your test went. The medals are their reports.' },
        test: { sv: 'Prov', en: 'Test' },
        result: { sv: 'Resultat', en: 'Result' },
        note: { sv: 'Omdöme', en: 'Assessment' },
        none: { sv: 'Inget prov ännu', en: 'No test yet' },
        tests: { sv: (t: string) => `Prövar: ${t}`, en: (t: string) => `Tests: ${t}` },
        at: { sv: (p: string) => `i ${p}`, en: (p: string) => `at ${p}` },
        ofN: { sv: (a: number, b: number) => `${a} av ${b} rätt`, en: (a: number, b: number) => `${a} of ${b} correct` },
        toOffer: { sv: 'Se bankens erbjudande', en: 'See the bank\'s offer' }
      },
      // Examinatorerna (godkända 2026-12-18 16:14)
      examiners: {
        // Namnen är egennamn (lika sv/en) — wrappas som leaf för pickLang.
        ljungvret: { name: { sv: 'Margit Ljungvret', en: 'Margit Ljungvret' }, job: { sv: 'måltidsforskare', en: 'meal researcher' }, test: { sv: 'Råvaror och säsonger', en: 'Produce and seasons' }, note: { sv: 'Säker på råvarorna, osäker på säsongerna.', en: 'Sure about produce, unsure about seasons.' } },
        hyttnas: { name: { sv: 'Tobias Hyttnäs', en: 'Tobias Hyttnäs' }, job: { sv: 'måltidshistoriker', en: 'food historian' }, test: { sv: 'Måltidens historia och kultur', en: 'The history and culture of the meal' }, note: { sv: 'Kan historien, men drar för snabba slutsatser om kulturen.', en: 'Knows the history, but draws conclusions about culture too quickly.' } },
        grytberg: { name: { sv: 'Leila Grytberg', en: 'Leila Grytberg' }, job: { sv: 'kökschef', en: 'head chef' }, test: { sv: 'Grundprovet i köket', en: 'The basic kitchen test' }, note: { sv: 'Rent och snabbt. Såsen bröts en gång.', en: 'Clean and quick. The sauce split once.' } },
        sjovinge: { name: { sv: 'Oskar Sjövinge', en: 'Oskar Sjövinge' }, job: { sv: 'sommelier', en: 'sommelier' }, test: { sv: 'Vin, dryck och servering', en: 'Wine, drink and service' }, note: { sv: 'Bra val till fisken, tveksam till desserten.', en: 'A good choice for the fish, unsure about the dessert.' } },
        torvalla: { name: { sv: 'Signe Torvalla', en: 'Signe Torvalla' }, job: { sv: 'restaurangekonom', en: 'restaurant economist' }, test: { sv: 'En kväll på torget', en: 'An evening on the square' }, note: { sv: 'Läste kön och prioriterade rätt.', en: 'Read the queue and prioritised well.' } }
      },
      // Erbjudandet
      offer: {
        kicker: { sv: 'Hyttebanken erbjuder', en: 'Hyttebanken offers' },
        loan: { sv: 'ett lån på', en: 'a loan of' },
        based: { sv: (a: number, b: number) => `Grundat på rapporter från ${a} av ${b} examinatorer`, en: (a: number, b: number) => `Based on reports from ${a} of ${b} examiners` },
        take: { sv: (s: string) => `Ta lånet · ${s}`, en: (s: string) => `Take the loan · ${s}` },
        shortHead: { sv: 'Genvägen', en: 'The shortcut' },
        shortText: { sv: '5 000 kr. Det enda lånet utan prov.', en: '5,000 kr. The only loan without a test.' },
        shortBtn: { sv: 'Ta genvägen · 5 000 kr', en: 'Take the shortcut · 5,000 kr' },
        pathHead: { sv: 'Kunskapsvägen', en: 'The path of knowledge' },
        pathText: { sv: 'Med medaljer lånar banken ut 10 000–40 000 kr, efter vad rapporterna visar.', en: 'With medals the bank lends 10,000–40,000 kr, according to what the reports show.' },
        more: { sv: 'Öva mer och kom tillbaka', en: 'Practise more and come back' },
        cash: { sv: 'Din kassa', en: 'Your cash' },
        withLoan: { sv: 'Med lånet', en: 'With the loan' },
        stake: { sv: 'Insats för foodtrucken', en: 'Stake for the food truck' }
      },
      // Tillbaka
      again: {
        kicker: { sv: 'Välkommen tillbaka', en: 'Welcome back' },
        head: { sv: 'Summan har växt sedan sist', en: 'The amount has grown since last time' },
        last: { sv: (d: string) => `Förra besöket · ${d}`, en: (d: string) => `Last visit · ${d}` },
        now: { sv: (d: string) => `I dag · ${d}`, en: (d: string) => `Today · ${d}` },
        newReport: { sv: 'Ny rapport sedan sist', en: 'New report since last time' },
        reports: { sv: (a: number, b: number) => `${a} av ${b} examinatorer har rapporterat`, en: (a: number, b: number) => `${a} of ${b} examiners have reported` }
      },
      // Sälja
      sell: {
        kicker: { sv: 'Sälja verksamheten', en: 'Selling the business' },
        price: { sv: 'Marknadspris', en: 'Market price' },
        basis: { sv: 'Verksamhetens värde, som i bokslutet', en: 'The value of the business, as in the accounts' },
        assets: { sv: 'Vagnen och utrustningen', en: 'The truck and equipment' },
        goodwill: { sv: 'Kundkretsen och ryktet', en: 'Customers and reputation' },
        debt: { sv: 'Kvar på lånet', en: 'Left on the loan' },
        then: { sv: 'Vad du kan göra med pengarna', en: 'What you can do with the money' },
        save: { sv: 'Spara kapitalet', en: 'Save the capital' },
        saveD: { sv: 'Pengarna står kvar på kontot medan du övar och prövar mer.', en: 'The money stays in the account while you practise and take more tests.' },
        buy: { sv: 'Köpa en större verksamhet', en: 'Buy a bigger business' },
        /* ORDER 408 Del 3 (Anders 2026-12-26) — vinbarens pris läses nu via
         * `stepPriceSek('vinbar', medals)` (samma kanoniska funktion som
         * kartan och Sälja-fliken använder); priset tidigare hårdkodat
         * "30 000 kr". `priceLine(kr)` ger en rad under köp-knappen. */
        priceLine: { sv: (s: string) => `Vinbaren: ${s} · Bistron: låst`, en: (s: string) => `Wine bar: ${s} · Bistro: locked` },
        sellBtn: { sv: (s: string) => `Sälj för ${s}`, en: (s: string) => `Sell for ${s}` },
        keep: { sv: 'Behåll vagnen', en: 'Keep the truck' }
      }
    },
    // Paviljongerna i Måltidens hus — alla fem syns samtidigt
    pavilions: {
      heading: { sv: 'Paviljongerna i Måltidens hus', en: 'The pavilions of the House of the Meal' },
      asa: {
        notChosen: { sv: 'Åsa: Alla fem platser är öppna. Biblioteket och teatern prövar Veta, Metodköket och Stensöta Göra, och Kalastorget Bedöma.', en: 'Åsa: All five places are open. The library and the theatre test Know, Metodköket and Stensöta test Do, and Kalastorget tests Judge.' },
        kock: { sv: 'Åsa: Börja i Metodköket, där prövas teknik och tillagning. Biblioteket och Kalastorget väntar när du vill visa att du vet och kan bedöma.', en: 'Åsa: Start in the Method Kitchen, where technique and cooking are tested. The library and Kalastorget are there when you want to show that you know and can judge.' },
        sommelier: { sv: 'Åsa: Börja i Stensöta, där prövas vin, dryck och servering. Biblioteket och Kalastorget väntar när du vill visa att du vet och kan bedöma.', en: 'Åsa: Start in Stensöta, where wine, drinks and service are tested. The library and Kalastorget are there when you want to show that you know and can judge.' }
      },
      tests: {
        bibliotek: { sv: 'råvaror, säsonger och näring', en: 'produce, seasons and nutrition' },
        teatern: { sv: 'måltidens historia och kultur', en: 'the history and culture of the meal' },
        metodkoket: { sv: 'teknik och tillagning, för kock och måltidskreatör', en: 'technique and cooking, for chef and meal creator' },
        stensota: { sv: 'vin, dryck och servering, för sommelier', en: 'wine, drink and service, for sommeliers' },
        kalastorget: { sv: 'beslut i stunden, med gäster och kö', en: 'decisions in the moment, with guests and queues' }
      },
      status: {
        noTest: { sv: 'Inget prov ännu', en: 'No test yet' },
        go: { sv: 'Gå hit', en: 'Go here' }
      },
      toBank: { sv: 'Till Hyttebanken', en: 'To Hyttebanken' }
    }
  },
  // ORDER 308 — öppningen före första morgonen (Designs leverans
  // nexus-leverans-2026-10-04-oppningen-omtag, openingStrings.ts, ordagrant
  // för spelets nycklar opening.*; prototypens panel open.* används inte i
  // spelet). Nycklarna i manuset (oppningManus.js) är 'opening.<namn>'; här
  // heter grenen prologue, eftersom opening redan är dörröppningens panel.
  prologue: {
    place: { sv: 'Grythyttan', en: 'Grythyttan' },
    line1: { sv: 'En säsong i Grythyttan.', en: 'A season in Grythyttan.' },
    line2: { sv: 'Från midsommar till kräftskiva.', en: 'From midsummer to the crayfish party.' },
    // ORDER 410 Del 1.2 (Anders 2026-12-26) — textraden som pekar ut vart spelaren
    // ska gå. Måltidens hus pulserar på kartan när raden visas.
    triple: { sv: 'Grythyttan. Torget. Måltidens hus.', en: 'Grythyttan. Torget. House of the Meal.' },
    // ORDER 380E (Anders 2026-12-09, provspelet) — introt visade bara vinbaren. v1:s sju verksamheter
    // visas nu i en namn-rotation under glimtarna. Scen-bilderna (Design D14a) saknas för de övriga sex;
    // texten gör namnen synliga mot vinbaren som platshållare tills bilderna levereras.
    venuesHeading: { sv: 'Verksamheterna i v1', en: 'Businesses in v1' },
    venues: {
      sv: ['Vagnen', 'Torget', 'Källaren', 'Källaren-AW', 'Salongen', 'Glashörnet', 'Vinbaren'] as readonly string[],
      en: ['The cart', 'The square', 'The cellar', 'The cellar-AW', 'The salon', 'The glass corner', 'The wine bar'] as readonly string[]
    },
    venuePlaceholder: {
      sv: 'Platshållare — Design D14a levererar scenerna',
      en: 'Placeholder — scene delivered by Design D14a'
    },
    // ORDER 308b (Anders 2026-10-05): nålen säger vinbar redan innan banken har
    // öppnat verksamheten, så den lovar inte mer än så. Designs förslag var Din vinbar / Your wine bar.
    yours: { sv: 'Vinbaren som kan bli din', en: 'The wine bar that could be yours' },
    empty: { sv: 'Än så länge är den tom.', en: 'For now, it is empty.' },
    fill: { sv: 'Det du vet fyller den.', en: 'What you know fills it.' },
    mentor: { sv: 'Intendent Åsa, din mentor', en: 'Curator Åsa, your mentor' },
    goal: { sv: 'Målet är stjärnan.', en: 'The goal is the star.' },
    // Spelets egna: knappen och skärmläsarens namn på öppningen.
    skip: { sv: 'Hoppa över', en: 'Skip' },
    label: { sv: 'Öppningen', en: 'The opening' }
  },
  // ORDER 309 — Designs D5, följderna och konceptet (foljderStrings.ts):
  // statusläget och fokusläget, kortet för gäst och personal, och
  // Recensioner i morse som tidningens kort. Designs ordval där de finns.
  foljder: {
    statusButton: { sv: 'Status', en: 'Status' },
    focusButton: { sv: 'Fokus', en: 'Focus' },
    statusHint: { sv: 'Statusläge: stämningen vid alla bord, och personalens ork och trivsel. Klicka på en figur för kortet.', en: 'Status view: the mood at every table, and the staff’s stamina and morale. Click a figure for its card.' },
    focusHint: { sv: 'Fokusläge: panelerna fälls till lister. Klockan, kassan och mätaren står kvar.', en: 'Focus view: the panels fold into strips. Clock, cash and meter stay.' },
    rocketStrip: { sv: 'Situationen', en: 'Situation' },
    stamina: { sv: 'Ork', en: 'Stamina' },
    staminaLevel: {
      sv: { fresh: 'Pigg', tired: 'Trött', spent: 'Slut' } as Record<string, string>,
      en: { fresh: 'Fresh', tired: 'Tired', spent: 'Worn out' } as Record<string, string>
    },
    wellbeing: { sv: 'Trivsel', en: 'Morale' },
    wellbeingLevel: {
      sv: { thriving: 'Trivs', okay: 'Lagom', low: 'Trivs inte' } as Record<string, string>,
      en: { thriving: 'Happy', okay: 'All right', low: 'Unhappy' } as Record<string, string>
    },
    tips: { sv: 'Dricks i kväll', en: 'Tips tonight' },
    topics: { sv: 'Kan', en: 'Knows' },
    missing: { sv: 'Saknas', en: 'Missing' },
    hint: {
      sv: { fresh: 'Klarar en rusning till.', tired: 'Behöver en paus före stängning.', spent: 'Går saktare och tvekar vid borden.' } as Record<string, string>,
      en: { fresh: 'Can take another rush.', tired: 'Needs a break before closing.', spent: 'Slower on the floor, hesitates at tables.' } as Record<string, string>
    },
    // Spelets kunskapsområden (balance.ts STAFF_CONDITION): vin, mat (köket) och service.
    topic: {
      sv: { vin: 'Vin', mat: 'Köket', service: 'Service' } as Record<string, string>,
      en: { vin: 'Wine', mat: 'Kitchen', service: 'Service' } as Record<string, string>
    },
    // Namnen ur Designs manus (foljderManus.js, handelserManus.js).
    staffName: {
      sv: { host: 'Per', server: 'Sara', sommelier: 'Elin', bartender: 'Mira', cook: 'Jonas' } as Record<string, string>,
      en: { host: 'Per', server: 'Sara', sommelier: 'Elin', bartender: 'Mira', cook: 'Jonas' } as Record<string, string>
    },
    group: {
      sv: { student: 'Studenter', villager: 'Bybor', tourist: 'Turister', gourmet: 'Gourmeter', business: 'Affärsfolk' } as Record<string, string>,
      en: { student: 'Students', villager: 'Villagers', tourist: 'Tourists', gourmet: 'Food lovers', business: 'Business guests' } as Record<string, string>
    },
    mood: { sv: 'Stämning', en: 'Mood' },
    forgives: { sv: 'Förlåter', en: 'Forgives' },
    forgivesLevel: {
      sv: { much: 'mycket', some: 'en del', little: 'lite' } as Record<string, string>,
      en: { much: 'a lot', some: 'some', little: 'little' } as Record<string, string>
    },
    party: {
      sv: (n: number) => (n <= 1 ? 'En gäst' : `Sällskap om ${n}`),
      en: (n: number) => (n <= 1 ? 'One guest' : `A party of ${n}`)
    },
    atBar: { sv: 'Vid baren', en: 'At the bar' },
    close: { sv: 'Stäng', en: 'Close' },
    review: {
      kicker: { sv: 'Recensioner i morse', en: 'This morning’s reviews' },
      title: { sv: 'Vad byn säger om i går', en: 'What the village says about last night' },
      rep: { sv: 'Ryktet', en: 'Reputation' },
      // ORDER 315b del 2 — Designs D7 (review.fx.class): ordet nivå.
      classLine: { sv: (cls: string) => `Ryktet på nivån ${cls}`, en: (cls: string) => `Reputation at the ${cls} level` },
      // ORDER 309c — båda ändringarna under stapeln: konceptets och krogens.
      classChange: {
        sv: (cls: string, n: number) => `Ryktet på nivån ${cls} ${n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0'}`,
        en: (cls: string, n: number) => `Reputation at the ${cls} level ${n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0'}`
      },
      venueChange: {
        sv: (n: number) => `Krogens rykte ${n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0'}`,
        en: (n: number) => `Your venue’s reputation ${n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0'}`
      },
      changesJoin: { sv: ' · ', en: ' · ' },
      down: { sv: (n: number) => `Ryktet −${n}`, en: (n: number) => `Reputation −${n}` },
      up: { sv: (n: number) => `Ryktet +${n}`, en: (n: number) => `Reputation +${n}` },
      even: { sv: 'Ryktet ±0', en: 'Reputation ±0' },
      next: { sv: 'Till inköpen', en: 'On to purchasing' },
      // ORDER 350M (fynd 13) — knappen får inte lova inköp när det inte finns inköpspaket (foodtruck): visa ett annat läge.
      nextClose: { sv: 'Vidare', en: 'Continue' },
      voice: {
        sv: { student: 'En student', villager: 'En bybo', tourist: 'En turist', gourmet: 'En gourmet', business: 'En affärsresenär', village: 'Byn', staff: 'Personalen' } as Record<string, string>,
        en: { student: 'A student', villager: 'A villager', tourist: 'A tourist', gourmet: 'A food lover', business: 'A business guest', village: 'The village', staff: 'The staff' } as Record<string, string>
      },
      // ORDER 350O (Anders 2026-12-04, PROVSPEL fynd 5) — "En fin kväll i vinbaren" syns också hos
      // foodtrucken; raden gjord neutral ("hos er") så den passar alla verksamhetstyper.
      quote: {
        sv: {
          wrong: ['”Det blev inte riktigt som vi hade tänkt oss.”', '”Personalen verkade osäker.”', '”Synd, för maten var fin.”'],
          grave: ['”Vi gick innan vi hade ätit klart.”', '”Där går vi inte igen i första taget.”'],
          cleared: ['”De visste precis vad de gjorde.”', '”Vi fick ett råd vi kommer att minnas.”', '”Vi stannade på ett glas till.”'],
          restUp: ['”En fin kväll hos er.”', '”Det var varmt och livligt.”'],
          restDown: ['”Vi fick vänta länge.”', '”Det var en ojämn kväll.”'],
          staff: ['”Personalen såg trött ut mot slutet.”'],
          quiet: ['”Det var en lugn kväll.”']
        } as Record<string, readonly string[]>,
        en: {
          wrong: ['“It wasn’t quite what we had hoped for.”', '“The staff seemed unsure.”', '“A pity, because the food was lovely.”'],
          grave: ['“We left before we had finished.”', '“We won’t be back in a hurry.”'],
          cleared: ['“They knew exactly what they were doing.”', '“We got a piece of advice we will remember.”', '“We stayed on for another glass.”'],
          restUp: ['“A lovely evening with you.”', '“It was warm and lively.”'],
          restDown: ['“We had a long wait.”', '“It was an uneven evening.”'],
          staff: ['“The staff looked tired towards the end.”'],
          quiet: ['“It was a quiet evening.”']
        } as Record<string, readonly string[]>
      },
      reason: {
        wrong: {
          sv: (n: number, titles: string) => `${n === 1 ? 'Ett bord' : `${n} bord`} fick fel svar (${titles}).`,
          en: (n: number, titles: string) => `${n === 1 ? 'One table' : `${n} tables`} got a wrong answer (${titles}).`
        },
        grave: {
          sv: (n: number, titles: string) => `${n === 1 ? 'Ett bord' : `${n} bord`} gick utan att betala (${titles}).`,
          en: (n: number, titles: string) => `${n === 1 ? 'One table' : `${n} tables`} left without paying (${titles}).`
        },
        cleared: {
          sv: (n: number, titles: string) => `Rätt hela vägen vid ${n === 1 ? 'ett bord' : `${n} bord`} (${titles}).`,
          en: (n: number, titles: string) => `Right all the way at ${n === 1 ? 'one table' : `${n} tables`} (${titles}).`
        },
        // ORDER 384A §3 (Anders 2026-12-11) — foodtruckens recension får inte tala om "bord".
        // Vid vagnen är gästerna i kön eller vid stående disk. reviewReason() väljer
        // "truck"-varianten när businessClass === 'foodtruck'.
        truckWrong: {
          sv: (n: number, titles: string) => `${n === 1 ? 'ett sällskap' : `${n} sällskap`} vid luckan fick fel svar (${titles}).`,
          en: (n: number, titles: string) => `${n === 1 ? 'one group' : `${n} groups`} at the hatch got a wrong answer (${titles}).`
        },
        truckGrave: {
          sv: (n: number, titles: string) => `${n === 1 ? 'ett sällskap' : `${n} sällskap`} lämnade kön innan de hann beställa (${titles}).`,
          en: (n: number, titles: string) => `${n === 1 ? 'one group' : `${n} groups`} left the queue before ordering (${titles}).`
        },
        truckCleared: {
          sv: (n: number, titles: string) => `Rätt svar till ${n === 1 ? 'ett sällskap' : `${n} sällskap`} vid luckan (${titles}).`,
          en: (n: number, titles: string) => `Right answers to ${n === 1 ? 'one group' : `${n} groups`} at the hatch (${titles}).`
        },
        rest: { sv: 'Gästernas kväll i övrigt.', en: 'The rest of the guests’ evening.' },
        staff: {
          sv: (names: string) => `${names} var slut före stängning.`,
          en: (names: string) => `${names} ${names.includes(' and ') ? 'were' : 'was'} worn out before closing.`
        },
        quiet: { sv: 'Inget svar flyttade ryktet.', en: 'No answer moved the reputation.' }
      },
      and: { sv: 'och', en: 'and' }
    }
  }
};

// En tabell med { sv, en }-löv → samma tabell med ett språks värden.
export type ForLang<T> = T extends { sv: infer A; en: infer B } ? A | B : { readonly [K in keyof T]: ForLang<T[K]> };

export type GameStrings = ForLang<typeof TABLE>;

function isLeaf(v: unknown): v is Entry {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  return keys.length === 2 && 'sv' in v && 'en' in v;
}

// Bygger tabellen för ett språk.
export function pickLang<T>(table: T, lang: Lang): ForLang<T> {
  const walk = (node: unknown): unknown => {
    if (isLeaf(node)) return (node as Record<Lang, unknown>)[lang];
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) out[k] = walk(v);
    return out;
  };
  return walk(table) as ForLang<T>;
}
