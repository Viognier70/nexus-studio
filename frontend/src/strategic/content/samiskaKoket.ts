// ORDER 402 Del 3 (Anders 2026-12-19) — det samiska köket spelbart.
// Menyrader, råvaror och sex bronsfrågor från spec. Priser och marginaler
// följer samma nivåer som övriga kök i samma roll — baslinje, kalibreras.
//
// FLAGGAT: Det samiska köket bör granskas av någon med samisk matkunskap
// innan spelet släpps. Detta är Anders uppgift, inte Codes.
//
// Stavning: använd 'suovas', 'gáhkku' och 'bidos' överallt i spelet.

export interface SamiskMenuRow {
  id: string;
  name: { sv: string; en: string };
  role: 'main' | 'main-alt' | 'festive' | 'special' | 'dessert';
}

export const SAMISKA_MENU_ROWS: readonly SamiskMenuRow[] = [
  {
    id: 'samiskt.suovasGahkku',
    name: {
      sv: 'Suovas i gáhkku: stekt suovas med smör och lök i mjukt tunnbröd, med lingon',
      en: 'Suovas in gáhkku: fried suovas with butter and onion in soft flatbread, with lingonberries'
    },
    role: 'main' // Huvudrätt (som korven)
  },
  {
    id: 'samiskt.renskavGahkku',
    name: {
      sv: 'Renskav i gáhkku: tunt skav stekt med lök, i tunnbröd med lingon',
      en: 'Shaved reindeer in gáhkku: thin slices fried with onion, in flatbread with lingonberries'
    },
    role: 'main-alt'
  },
  {
    id: 'samiskt.bidos',
    name: {
      sv: 'Bidos: renköttsgryta med potatis och morötter, med gáhkku',
      en: 'Bidos: reindeer stew with potatoes and carrots, with gáhkku'
    },
    role: 'festive' // Helgmeny eller festkväll
  },
  {
    id: 'samiskt.blodpannkaka',
    name: {
      sv: 'Blodpannkaka med suovas och lingon',
      en: 'Blood pancake with suovas and lingonberries'
    },
    role: 'special'
  },
  {
    id: 'samiskt.kaffeost',
    name: {
      sv: 'Kokkaffe med kaffeost',
      en: 'Boiled coffee with coffee cheese'
    },
    role: 'dessert' // Efterrätt och dryck
  }
];

// Råvarorna på vagnens tre varor — samiska kökets översättning.
// Hållbarhet följer de andra köken (ORDER 390/395).
export const SAMISKA_INGREDIENTS = {
  kott: {
    sv: 'suovas och renskav',
    en: 'suovas and shaved reindeer',
    // Som korven: suovas är saltat och rökt, skavet förvaras fryst.
    shelfLikeCategory: 'korv' as const
  },
  brod: {
    sv: 'gáhkku',
    en: 'gáhkku',
    // Som brödet: färskvara, en kväll.
    shelfLikeCategory: 'bread' as const
  },
  tillbehor: {
    sv: 'lingon och lök',
    en: 'lingonberries and onion',
    // Som tillbehören.
    shelfLikeCategory: 'extras' as const
  }
};

// Sex bronsfrågor för det samiska köket. Fråga 5 är Bedöma, resten är Veta.
// Felaktiga svarsalternativ är förslag till Anders (markerade).
export interface SamiskQuestion {
  id: string;
  form: 'veta' | 'gora' | 'bedoma';
  prompt: { sv: string; en: string };
  options: Array<{ sv: string; en: string }>;
  correctIndex: number;
  explanation: { sv: string; en: string };
}

export const SAMISKA_BRONS_QUESTIONS: readonly SamiskQuestion[] = [
  {
    id: 'samiskt-brons-01',
    form: 'veta',
    prompt: { sv: 'Vad är suovas?', en: 'What is suovas?' },
    options: [
      // Felaktiga alternativ: förslag till Anders, markera innan lansering.
      { sv: 'En örtkrydda som växer på fjället', en: 'A herb that grows on the mountain' },
      { sv: 'Saltat och lätt kallrökt renkött', en: 'Salted and lightly cold-smoked reindeer meat' },
      { sv: 'En gryta med fisk och bär', en: 'A stew with fish and berries' },
      { sv: 'En söt efterrätt av grädde', en: 'A sweet dessert of cream' }
    ],
    correctIndex: 1,
    explanation: {
      sv: 'Suovas betyder rökt. Det är en bas i det samiska köket och serveras ofta med bröd.',
      en: 'Suovas means smoked. It is a staple of Sámi cuisine and is often served with bread.'
    }
  },
  {
    id: 'samiskt-brons-02',
    form: 'veta',
    prompt: { sv: 'Hur gräddas gáhkku traditionellt?', en: 'How is gáhkku traditionally baked?' },
    options: [
      { sv: 'I lerugn med glöd', en: 'In a clay oven with embers' },
      { sv: 'I ångkokare', en: 'In a steamer' },
      { sv: 'I stekpanna eller på en flat sten', en: 'In a frying pan or on a flat stone' },
      { sv: 'I vattenbad över öppen eld', en: 'In a water bath over an open fire' }
    ],
    correctIndex: 2,
    explanation: {
      sv: 'Gáhkku är ett mjukt tunnbröd.',
      en: 'Gáhkku is a soft flatbread.'
    }
  },
  {
    id: 'samiskt-brons-03',
    form: 'veta',
    prompt: { sv: 'Vilka är huvudingredienserna i bidos?', en: 'What are the main ingredients of bidos?' },
    options: [
      { sv: 'Fisk, ris och lök', en: 'Fish, rice and onion' },
      { sv: 'Renkött, potatis och morötter', en: 'Reindeer, potatoes and carrots' },
      { sv: 'Fågel, bönor och vitlök', en: 'Fowl, beans and garlic' },
      { sv: 'Renkött, kål och kålrot', en: 'Reindeer, cabbage and swede' }
    ],
    correctIndex: 1,
    explanation: {
      sv: 'Bidos långkokas och serveras med bröd och lingon.',
      en: 'Bidos is slow-cooked and served with bread and lingonberries.'
    }
  },
  {
    id: 'samiskt-brons-04',
    form: 'veta',
    prompt: {
      sv: 'Vilket bär serveras traditionellt till suovas och blodpannkaka?',
      en: 'Which berry is traditionally served with suovas and blood pancake?'
    },
    options: [
      { sv: 'Hjortron', en: 'Cloudberries' },
      { sv: 'Blåbär', en: 'Blueberries' },
      { sv: 'Lingon', en: 'Lingonberries' },
      { sv: 'Åkerbär', en: 'Arctic brambleberries' }
    ],
    correctIndex: 2,
    explanation: {
      sv: 'Rårörda lingon eller lingonsylt.',
      en: 'Stirred raw lingonberries or lingonberry jam.'
    }
  },
  {
    id: 'samiskt-brons-05',
    form: 'bedoma',
    prompt: {
      sv: 'Varför saltades och röktes renkött traditionellt?',
      en: 'Why was reindeer meat traditionally salted and smoked?'
    },
    options: [
      { sv: 'För att blekna köttets färg', en: 'To lighten the colour of the meat' },
      {
        sv: 'Så att maten höll under långa förflyttningar och mellan säsongerna',
        en: 'So that the food kept during long migrations and between seasons'
      },
      { sv: 'För att få bort järnsmaken', en: 'To remove the taste of iron' },
      { sv: 'För att spara på vedråvaran', en: 'To conserve firewood' }
    ],
    correctIndex: 1,
    explanation: {
      sv: 'Mycket av det samiska köket utvecklades för att hålla under vandringarna. Samma kunskap avgör i dag hur länge varan håller i vagnen.',
      en: 'Much of Sámi cuisine was developed to keep during migrations. The same knowledge determines today how long the goods keep in the truck.'
    }
  },
  {
    id: 'samiskt-brons-06',
    form: 'veta',
    prompt: {
      sv: 'Vid vilka tillfällen serveras bidos traditionellt?',
      en: 'On what occasions is bidos traditionally served?'
    },
    options: [
      { sv: 'På vardagsmiddagar hemma', en: 'At everyday dinners at home' },
      { sv: 'Vid fester som konfirmationer och bröllop', en: 'At feasts such as confirmations and weddings' },
      { sv: 'Under fiskeresan på hösten', en: 'During the autumn fishing trip' },
      { sv: 'På julafton bara', en: 'Only on Christmas Eve' }
    ],
    correctIndex: 1,
    explanation: {
      sv: 'Bidos är festmat, därför passar den på helgmenyn.',
      en: 'Bidos is festive food — that is why it fits the weekend menu.'
    }
  }
];
