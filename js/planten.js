// Alle planten in het ontwerp.
//
// wens   = stond op de wensenlijst      heeft = aantal dat er al is
// gekocht = al gekocht, aantal onbekend
// per    = aantal bollen of knollen per getekend plekje (standaard 1)
// giftig = waarschuwing (null = geen)   eet   = wat je ervan eet (null = niets)
// hond   = waarom je oplet met een hond, bij planten die voor mensen niet giftig zijn
// plaats = over de plek van een plant die er al staat
// grond  = of en hoe een plant uit de pot de grond in kan
// h / r  = volgroeide hoogte / straal in meters
// blad   = [eerste, laatste] maand in blad; groen: true = wintergroen
// Maanden zijn 1 t/m 12.

export const SOORTEN = {
  fruitboom: 'Fruitbomen',
  bes: 'Bessen',
  bloem: 'Eetbare bloemen',
  kruid: 'Kruiden',
  sier: 'Sierplanten',
  klimmer: 'Klimmers',
  bol: 'Bollen en knollen',
  haag: 'Haag en beschutting',
  bodem: 'Bodembedekkers',
};

export const PLANTEN = {
  // ─── Fruitbomen ─────────────────────────────────────────────
  appel: {
    naam: 'Appel', latijn: 'Malus domestica', soort: 'fruitboom', wens: true,
    ras: "'Santana' en 'Topaz', op zwakke onderstam (M26)",
    vorm: 'boom', h: 3.2, r: 1.5, blad: [4, 11], kleur: '#5E9440', herfst: '#C9A227',
    bloei: { m: [4, 5], kl: '#FBE3EA', d: 0.9 }, vrucht: { m: [8, 9, 10], kl: '#D63A2F' }, oogst: [9, 10],
    eet: 'Appels, vers of als moes',
    zorg: 'Eén keer per jaar snoeien, in februari. Beide rassen hebben weinig last van schurft, dus spuiten is niet nodig.',
    let: 'Twee rassen bestuiven elkaar. Met één boom ben je afhankelijk van een appelboom bij de buren.',
  },
  peer: {
    naam: 'Stoofpeer', latijn: 'Pyrus communis', soort: 'fruitboom', wens: true, heeft: 1,
    ras: 'De boom die er al staat',
    vorm: 'boom', h: 3.8, r: 1.5, blad: [4, 11], kleur: '#5A8F3E', herfst: '#D08A2B',
    bloei: { m: [4], kl: '#FFFFFF', d: 0.9 }, vrucht: { m: [8, 9, 10], kl: '#A98B45' }, oogst: [10],
    eet: 'Stoofperen. Rauw zijn ze hard en wrang',
    zorg: 'Licht snoeien in februari. Houd de takken boven de oprit kort en leid de andere langs de schutting.',
    plaats: 'Hij staat goed: laat hem staan. Hij staat wel binnen 2 meter van de erfgrens. Laat hem alleen boven de schutting uitgroeien als de buren dat prima vinden.',
    let: 'Met een tweede perenras in de buurt geeft hij meer peren. Daarvoor komt er een gewone peer op het gazon.',
  },
  handpeer: {
    naam: 'Peer', latijn: 'Pyrus communis', soort: 'fruitboom', wens: true,
    ras: "'Conference', op zwakke onderstam",
    vorm: 'boom', h: 3.4, r: 1.5, blad: [4, 11], kleur: '#66983F', herfst: '#D3972F',
    bloei: { m: [4], kl: '#FFFFFF', d: 0.9 }, vrucht: { m: [8, 9], kl: '#C7C24A' }, oogst: [9],
    eet: 'Peren om zo van de boom te eten',
    zorg: 'Eén keer per jaar snoeien, in februari. Pluk de peren als ze nog hard zijn en laat ze binnen rijpen.',
    let: "'Conference' en de stoofpeer bestuiven elkaar, als ze tegelijk bloeien. Dat hangt af van het ras van de stoofpeer.",
  },
  nashi: {
    naam: 'Nashipeer', latijn: 'Pyrus pyrifolia', soort: 'fruitboom', wens: true,
    ras: "'Shinseiki' (deels zelfbestuivend)",
    vorm: 'boom', h: 3.2, r: 1.4, blad: [4, 11], kleur: '#6A9C45', herfst: '#C8502C',
    bloei: { m: [4], kl: '#FFFFFF', d: 0.9 }, vrucht: { m: [8, 9], kl: '#D9A94A' }, oogst: [8, 9],
    eet: 'Knapperige, sappige peren',
    zorg: 'In juni de vruchtjes uitdunnen tot één per trosje, dan worden ze groot.',
  },
  pruim: {
    naam: 'Pruim', latijn: 'Prunus domestica', soort: 'fruitboom', wens: true,
    ras: "'Opal' (zelfbestuivend)",
    vorm: 'boom', h: 3.6, r: 1.6, blad: [4, 10], kleur: '#6B9A4B', herfst: '#C9A63A',
    bloei: { m: [4], kl: '#FFFFFF', d: 0.9 }, vrucht: { m: [7, 8], kl: '#7A3B7E' }, oogst: [7, 8],
    eet: 'Pruimen, vers of als jam',
    zorg: 'Snoei alleen in de zomer, direct na de oogst. In de winter kan loodglans binnendringen.',
    hond: 'Ruim gevallen pruimen op. Een pit kan vast komen te zitten in de darmen en bevat blauwzuur.',
  },
  moerbei: {
    naam: 'Moerbei', latijn: "Morus 'Gerardi Dwarf'", soort: 'fruitboom', wens: true, heeft: 1,
    ras: "'Gerardi Dwarf', een dwergsoort. Jullie hebben hem al, nu nog in een pot",
    vorm: 'boom', h: 2.2, r: 1.1, blad: [5, 10], kleur: '#4C8A3B', herfst: '#E0C341',
    vrucht: { m: [7, 8], kl: '#4B1E3F' }, oogst: [7, 8],
    eet: 'Zoete bessen die je van de boom plukt',
    zorg: 'Groeit langzaam en blijft klein, dus snoeien hoeft bijna niet. Wil je toch iets weghalen, doe dat dan in november of december. Later in de winter verliest hij veel sap.',
    grond: 'Ja. Plant hem eind maart of in april, als het niet meer hard vriest. Daarna blijft hij ook in de winter buiten, want hij kan goed tegen vorst. Maak de buitenste wortels los als ze rondgroeien en geef de eerste twee zomers water als het droog is.',
    let: 'Rijpe bessen geven vlekken. Daarom staat hij boven gras en niet bij de auto.',
  },
  vijg: {
    naam: 'Vijg', latijn: "Ficus carica 'Sultane'", soort: 'fruitboom', wens: true, heeft: 1,
    ras: "'Sultane', met donkerpaarse vijgen. Jullie hebben hem al, nu nog in een pot",
    vorm: 'struik', h: 2.4, r: 1.3, blad: [5, 11], kleur: '#4F8F45', herfst: '#D7B740',
    vrucht: { m: [8, 9], kl: '#5B3A5A' }, oogst: [8, 9],
    eet: 'Vijgen; het blad geeft een kokosgeur aan siroop',
    zorg: 'Pak hem de eerste drie winters in met vliesdoek als het streng vriest en leg een dikke laag blad rond de voet. Vriezen er toch takken kapot, dan loopt hij van onderaf weer uit.',
    grond: 'Ja. In een pot kan ook, maar dan geef je de hele zomer water. Tegen de zuidmuur van de garage staat hij warm en hoeft hij in de winter niet naar binnen. Plant hem half mei, na de laatste vorst. Maak een gat van ongeveer 60 cm breed en diep en zet tegels langs de zijkanten, niet op de bodem. Met weinig ruimte voor zijn wortels maakt hij meer vijgen en minder blad.',
    let: 'Het melksap kan de huid irriteren, vooral in de zon. Snoei met handschoenen.',
    hond: 'Van blad, takken en sap kan een hond ziek worden. Rijpe vijgen zijn niet giftig.',
  },
  krent: {
    naam: 'Drents krentenboompje', latijn: 'Amelanchier lamarckii', soort: 'fruitboom',
    ras: 'Meerstammig',
    vorm: 'meerstam', h: 4.2, r: 1.7, blad: [4, 10], kleur: '#6F9A4A', herfst: '#D9622B',
    bloei: { m: [4], kl: '#FFFFFF', d: 1 }, vrucht: { m: [6, 7], kl: '#6A2345' }, oogst: [6, 7],
    eet: 'Zoete krentjes, als de merels iets overlaten',
    zorg: 'Geen. Hooguit om de paar jaar een oude tak eruit.',
  },

  // ─── Bessen ────────────────────────────────────────────────
  honingbes: {
    naam: 'Honingbes', latijn: 'Lonicera caerulea', soort: 'bes', wens: false, heeft: 2,
    ras: 'De twee struiken die er al staan',
    vorm: 'struik', h: 1.4, r: 0.65, blad: [3, 10], kleur: '#6E9F6A', herfst: '#D6BE4B',
    bloei: { m: [3, 4], kl: '#F3EFB4', d: 0.4 }, vrucht: { m: [5, 6], kl: '#3F4E8C' }, oogst: [5, 6],
    eet: 'Het eerste fruit van het jaar',
    zorg: 'De eerste vijf jaar niet snoeien.',
    plaats: 'Ze staan goed: laat ze staan. De grond langs een oprit droogt snel uit, dus leg er elk voorjaar een laag compost of blad omheen.',
    let: 'Twee verschillende rassen geven samen veel meer bessen dan twee dezelfde.',
  },
  blauwebes: {
    naam: 'Blauwe bes', latijn: 'Vaccinium corymbosum', soort: 'bes', wens: true,
    ras: "'Duke' (vroeg), 'Bluecrop' (midden) en 'Elliott' (laat)",
    vorm: 'struik', h: 1.6, r: 0.6, blad: [4, 11], kleur: '#5F9560', herfst: '#C2352B',
    bloei: { m: [5], kl: '#FBF3EE', d: 0.6 }, vrucht: { m: [7, 8, 9], kl: '#40568F' }, oogst: [7, 8, 9],
    eet: 'Blauwe bessen, drie maanden lang',
    zorg: 'Elk jaar een laag dennenschors erop. Geef regenwater, geen kraanwater.',
    let: 'Heeft zure grond nodig (pH 4 tot 5). Op zure zandgrond komt dat goed uit. Meet het wel na.',
  },
  aalbes: {
    naam: 'Aalbes', latijn: 'Ribes rubrum', soort: 'bes',
    ras: "'Jonkheer van Tets' (vroeg) en 'Rovada' (laat)",
    vorm: 'struik', h: 1.4, r: 0.55, blad: [3, 11], kleur: '#6E9E4C', herfst: '#C2A544',
    bloei: { m: [4], kl: '#D9DE9A', d: 0.4 }, vrucht: { m: [6, 7, 8], kl: '#D4202E' }, oogst: [7, 8],
    eet: 'Rode bessen, vers of als gelei',
    zorg: 'In de winter de oudste drie takken bij de grond weghalen. Leg een net over de struik als de bessen kleuren.',
  },
  kruisbes: {
    naam: 'Kruisbes', latijn: 'Ribes uva-crispa', soort: 'bes',
    ras: "'Invicta' (groen) en 'Hinnonmäki Röd' (rood)",
    vorm: 'struik', h: 1.2, r: 0.5, blad: [3, 11], kleur: '#73A551', herfst: '#C49A45',
    bloei: { m: [4], kl: '#C9D08A', d: 0.3 }, vrucht: { m: [6, 7], kl: '#A9C24A' }, oogst: [7],
    eet: 'Bessen: onrijp voor moes, rijp uit de hand',
    zorg: 'In de winter uitdunnen, zodat je er goed bij kunt. Heeft stekels.',
  },
  zwartebes: {
    naam: 'Zwarte bes', latijn: 'Ribes nigrum', soort: 'bes',
    ras: "'Titania', heeft weinig last van meeldauw",
    vorm: 'struik', h: 1.4, r: 0.6, blad: [3, 11], kleur: '#5F9446', herfst: '#BFA13F',
    bloei: { m: [4], kl: '#CFC79A', d: 0.3 }, vrucht: { m: [7], kl: '#2A2036' }, oogst: [7, 8],
    eet: 'Bessen voor jam en siroop, blad voor thee',
    zorg: 'Direct na de oogst een derde van de oude takken bij de grond wegknippen.',
  },
  kiwibes: {
    naam: 'Kiwibes', latijn: 'Actinidia arguta', soort: 'bes',
    ras: "'Issai', geeft vrucht zonder tweede plant",
    vorm: 'klim', h: 2.2, r: 0.8, blad: [4, 11], kleur: '#5C9A45', herfst: '#D3B740',
    bloei: { m: [6], kl: '#FBF8E9', d: 0.4 }, vrucht: { m: [9, 10], kl: '#8DB04A' }, oogst: [9, 10],
    eet: 'Kleine kiwi’s zonder haar, je eet ze met schil',
    zorg: 'Twee keer per jaar snoeien: in januari en nog eens in de zomer. Anders wordt hij te groot.',
    let: 'De jonge scheuten kunnen slecht tegen late nachtvorst. Leg er in april en mei een doek over als het gaat vriezen. Reken op een paar jaar geduld voor de eerste vruchten.',
  },
  vossenbes: {
    naam: 'Vossenbes', latijn: 'Vaccinium vitis-idaea', soort: 'bes',
    ras: "'Koralle' of 'Red Pearl'",
    vorm: 'bodem', h: 0.25, r: 0.32, blad: [1, 12], groen: true, kleur: '#3F7440', herfst: '#3F7440',
    bloei: { m: [5, 6], kl: '#F8E4E8', d: 0.5 }, vrucht: { m: [8, 9, 10], kl: '#C81E2C' }, oogst: [9, 10],
    eet: 'Zure rode bessen voor compote. Kook ze met suiker.',
    zorg: 'Geen. Houdt net als de rododendron van zure grond en blijft het hele jaar groen.',
  },
  framboos: {
    naam: 'Framboos', latijn: 'Rubus idaeus', soort: 'bes', wens: true,
    ras: "'Autumn Bliss' (herfstframboos)",
    vorm: 'stok', h: 1.5, r: 0.35, blad: [4, 11], kleur: '#6DA04F', herfst: '#C7A23B',
    bloei: { m: [6, 7], kl: '#FFFFFF', d: 0.3 }, vrucht: { m: [8, 9, 10], kl: '#D22B4E' }, oogst: [8, 9, 10],
    eet: 'Frambozen tot de eerste nachtvorst',
    zorg: 'In februari alles tot de grond afknippen. Meer snoei is er niet.',
    let: 'Maakt uitlopers. Een wortelbegrenzer van 40 cm diep houdt ze op hun plek.',
  },
  wijnbes: {
    naam: 'Japanse wijnbes', latijn: 'Rubus phoenicolasius', soort: 'bes', wens: true,
    ras: 'De gewone soort',
    vorm: 'klim', h: 2.1, r: 0.8, blad: [4, 11], kleur: '#7BA653', herfst: '#D09A35',
    bloei: { m: [6], kl: '#F6C6D4', d: 0.3 }, vrucht: { m: [7, 8], kl: '#D8412A' }, oogst: [7, 8],
    eet: 'Friszoete rode bessen',
    zorg: 'Na de oogst de oude ranken wegknippen en de nieuwe aan de boog vastzetten.',
  },
  bosaardbei: {
    naam: 'Bosaardbei', latijn: 'Fragaria vesca', soort: 'bodem',
    ras: 'De gewone soort of een doordragend ras',
    vorm: 'bodem', h: 0.18, r: 0.3, blad: [1, 12], groen: true, kleur: '#5C9A47', herfst: '#7A8F3E',
    bloei: { m: [5, 6, 7], kl: '#FFFFFF', d: 0.5 }, vrucht: { m: [6, 7, 8, 9], kl: '#DE2B2B' }, oogst: [6, 7, 8, 9],
    eet: 'Kleine, geurige aardbeitjes',
    zorg: 'Geen. Sluit de grond af, zodat onkruid weinig kans krijgt.',
  },
  viooltje: {
    naam: 'Maarts viooltje', latijn: 'Viola odorata', soort: 'bodem',
    ras: 'De gewone soort',
    vorm: 'bodem', h: 0.14, r: 0.25, blad: [1, 12], groen: true, kleur: '#4F8A43', herfst: '#4F8A43',
    bloei: { m: [3, 4], kl: '#6A3FA0', d: 1 }, oogst: [3, 4],
    eet: 'Bloemetjes, geurig en zoet',
    zorg: 'Geen. Zaait zichzelf uit.',
  },
  longkruid: {
    naam: 'Longkruid', latijn: 'Pulmonaria', soort: 'bodem',
    ras: "'Blue Ensign' of 'Trevi Fountain'",
    vorm: 'bodem', h: 0.28, r: 0.32, blad: [2, 11], kleur: '#6C9A62', herfst: '#8C9152',
    bloei: { m: [3, 4], kl: '#4A6FD0', d: 0.9 },
    zorg: 'Na de bloei het lelijke blad wegknippen. Er komt meteen nieuw blad.',
    let: 'Een van de eerste bloemen voor hommels in het voorjaar.',
  },
  vrouwenmantel: {
    naam: 'Vrouwenmantel', latijn: 'Alchemilla mollis', soort: 'bodem',
    ras: 'De gewone soort',
    vorm: 'bodem', h: 0.4, r: 0.35, blad: [4, 11], kleur: '#8DB56A', herfst: '#AFA557',
    bloei: { m: [6, 7], kl: '#D5DB5A', d: 1 },
    zorg: 'Na de bloei afknippen, anders zaait hij zich overal uit.',
  },

  // ─── Eetbare bloemen ───────────────────────────────────────
  calendula: {
    naam: 'Goudsbloem', latijn: 'Calendula officinalis', soort: 'bloem', wens: true,
    ras: 'Zaaimengsel, oranje en geel',
    vorm: 'plukje', h: 0.45, r: 0.22, blad: [4, 11], kleur: '#79A84B', herfst: '#A8A04A',
    bloei: { m: [6, 7, 8, 9, 10], kl: '#F58A1F', d: 0.9 }, oogst: [6, 7, 8, 9, 10],
    eet: 'Bloemblaadjes over de sla of in zalf',
    zorg: 'Eén keer zaaien. Daarna komt hij zelf terug.',
  },
  echinacea: {
    naam: 'Rode zonnehoed', latijn: 'Echinacea purpurea', soort: 'bloem', wens: true,
    ras: "De gewone soort of 'Magnus'",
    vorm: 'plukje', h: 0.95, r: 0.25, blad: [4, 10], kleur: '#5D8C46', herfst: '#8E7B45',
    bloei: { m: [7, 8, 9], kl: '#D0588F', d: 0.7 }, oogst: [7, 8],
    eet: 'Blad en bloem voor thee',
    zorg: 'Zaadhoofden laten staan voor de putters. In maart afknippen.',
    let: "Op jullie lijst stond 'Echina force'. Dat is de merknaam van een product dat van deze plant wordt gemaakt.",
  },
  stokroos: {
    naam: 'Stokroos', latijn: 'Alcea rosea', soort: 'bloem', wens: true,
    ras: 'Enkelbloemig mengsel',
    vorm: 'spits', h: 2, r: 0.28, blad: [3, 11], kleur: '#6E9B4C', herfst: '#9A8B48',
    bloei: { m: [7, 8, 9], kl: '#C9336B', d: 0.8 }, oogst: [7, 8, 9],
    eet: 'Bloemblaadjes, mooi op taart',
    zorg: 'Zaait zichzelf uit. Haal blad met roestvlekken weg.',
  },
  heemst: {
    naam: 'Echte heemst', latijn: 'Althaea officinalis', soort: 'bloem', wens: true,
    ras: 'De gewone soort',
    vorm: 'plukje', h: 1.3, r: 0.4, blad: [4, 10], kleur: '#87A777', herfst: '#A99A58',
    bloei: { m: [7, 8, 9], kl: '#F5D3DF', d: 0.6 }, oogst: [7, 8, 9, 10],
    eet: 'Wortel, jong blad en bloem',
    zorg: 'In maart afknippen. Houdt van vochtige grond.',
    let: 'Dit is de marshmallow van jullie lijst. Van de wortel werd vroeger het snoep gemaakt.',
  },
  daglelie: {
    naam: 'Daglelie', latijn: 'Hemerocallis', soort: 'bloem',
    ras: "Hemerocallis citrina of 'Stella de Oro'",
    vorm: 'plukje', h: 0.7, r: 0.32, blad: [3, 10], kleur: '#79A94C', herfst: '#C6A94C',
    bloei: { m: [6, 7, 8], kl: '#F5B52E', d: 0.8 }, oogst: [6, 7, 8],
    eet: 'Bloemknoppen en bloemen',
    zorg: 'In maart het oude blad weghalen. Verder niets.',
    let: 'Eet alleen daglelies (Hemerocallis). Gewone lelies zijn giftig.',
    hond: 'Voor honden is hij niet giftig, voor katten wel.',
  },
  hibiscus: {
    naam: 'Tuinhibiscus', latijn: 'Hibiscus syriacus', soort: 'bloem', wens: true,
    ras: "'Oiseau Bleu' (blauwpaars)",
    vorm: 'struik', h: 2, r: 0.75, blad: [5, 10], kleur: '#5E8F4A', herfst: '#D3B344',
    bloei: { m: [7, 8, 9], kl: '#8F86D6', d: 0.7 }, oogst: [7, 8, 9],
    eet: 'Bloemblaadjes, mild van smaak',
    zorg: 'In maart licht terugsnoeien. Loopt laat uit, dus schrik niet van kale takken in mei.',
  },
  lavendel: {
    naam: 'Lavendel', latijn: 'Lavandula angustifolia', soort: 'bloem', wens: true,
    ras: "'Hidcote'",
    vorm: 'plukje', h: 0.45, r: 0.28, blad: [1, 12], groen: true, kleur: '#8FA58C', herfst: '#8FA58C',
    bloei: { m: [6, 7, 8], kl: '#6B55B5', d: 1 }, oogst: [6, 7, 8],
    eet: 'Bloemknopjes in thee en koekjes',
    zorg: 'Eind augustus een derde terugknippen, niet in het oude hout.',
    let: 'Droog zand is goed, zuur zand niet. Strooi elk voorjaar een handje kalk.',
    hond: 'Een hond die ervan eet, kan misselijk worden of overgeven.',
  },
  oostindische: {
    naam: 'Oost-Indische kers', latijn: 'Tropaeolum majus', soort: 'bloem',
    ras: 'Lage soort',
    vorm: 'bodem', h: 0.3, r: 0.35, blad: [5, 10], kleur: '#7DB05A', herfst: '#A6A84C',
    bloei: { m: [6, 7, 8, 9, 10], kl: '#EF4B23', d: 0.7 }, oogst: [6, 7, 8, 9, 10],
    eet: 'Bloem, blad en zaad, peperig als waterkers',
    zorg: 'In mei drie zaden in de rand van de bak drukken.',
  },

  // ─── Kruiden ───────────────────────────────────────────────
  munt: {
    naam: 'Munt', latijn: 'Mentha', soort: 'kruid', wens: true,
    ras: 'Marokkaanse munt en appelmunt',
    vorm: 'plukje', h: 0.5, r: 0.28, blad: [4, 11], kleur: '#5FA557', herfst: '#93964B',
    bloei: { m: [7, 8], kl: '#CDB7DE', d: 0.3 }, oogst: [5, 6, 7, 8, 9, 10],
    eet: 'Blad voor thee en salades',
    zorg: 'In de herfst afknippen.',
    let: 'Woekert. Plant hem in een ingegraven bak zonder bodem of in een pot.',
    hond: 'Alleen veel munt geeft een hond maagklachten.',
  },
  melisse: {
    naam: 'Citroenmelisse', latijn: 'Melissa officinalis', soort: 'kruid', wens: true,
    ras: 'De gewone soort',
    vorm: 'plukje', h: 0.6, r: 0.3, blad: [4, 11], kleur: '#8CBF5A', herfst: '#A5A04D',
    bloei: { m: [7, 8], kl: '#F8F6E8', d: 0.2 }, oogst: [5, 6, 7, 8, 9],
    eet: 'Blad voor thee',
    zorg: 'In juni half terugknippen. Je krijgt vers blad en minder zaailingen.',
  },
  daslook: {
    naam: 'Daslook', latijn: 'Allium ursinum', soort: 'kruid',
    ras: 'De gewone soort',
    vorm: 'plukje', h: 0.3, r: 0.25, blad: [3, 6], kleur: '#5C9C46', herfst: '#A9AC55',
    bloei: { m: [4, 5], kl: '#FFFFFF', d: 0.9 }, oogst: [3, 4, 5],
    eet: 'Blad en bloem, smaakt naar knoflook. Lekker als pesto.',
    zorg: 'Geen. Verdwijnt in juni onder de grond en breidt zich vanzelf uit.',
    let: 'Het blad lijkt op dat van lelietje-van-dalen, en dat is zeer giftig. Zet die twee nooit in dezelfde tuin. Daarom staat daslook hier ook ver van de narcissen.',
    hond: 'Alle uiensoorten zijn giftig voor honden en katten, dus ook daslook.',
  },
  rabarber: {
    naam: 'Rabarber', latijn: 'Rheum rhabarbarum', soort: 'kruid', wens: true,
    ras: "'Frambozen Rood'",
    vorm: 'plukje', h: 0.8, r: 0.5, blad: [3, 10], kleur: '#5E9A3E', herfst: '#B79B45',
    oogst: [4, 5, 6],
    eet: 'Stelen voor moes en taart. Het blad is giftig.',
    zorg: 'Elk voorjaar een emmer compost. Pluk het eerste jaar niet, daarna tot eind juni.',
    hond: 'Het blad is giftig voor honden en katten.',
  },
  bieslook: {
    naam: 'Bieslook', latijn: 'Allium schoenoprasum', soort: 'kruid', wens: true,
    ras: 'De gewone soort',
    vorm: 'plukje', h: 0.3, r: 0.16, blad: [3, 11], kleur: '#5C9E54', herfst: '#A39F52',
    bloei: { m: [5, 6], kl: '#B684CE', d: 0.9 }, oogst: [4, 5, 6, 7, 8, 9, 10],
    eet: 'Sprieten en bloemen',
    zorg: 'Na de bloei tot 3 cm afknippen, dan groeit hij opnieuw uit.',
    let: 'Houd narcissen hier weg: hun blad lijkt op bieslook en is giftig.',
    hond: 'Giftig voor honden, net als ui, prei en knoflook: het tast de rode bloedcellen aan. Komt er een hond, zet de bieslook dan in een hoge bak.',
  },
  salie: {
    naam: 'Salie en tijm', latijn: 'Salvia officinalis, Thymus vulgaris', soort: 'kruid',
    ras: 'Gewone keukensoorten',
    vorm: 'plukje', h: 0.4, r: 0.28, blad: [1, 12], groen: true, kleur: '#94AD94', herfst: '#94AD94',
    bloei: { m: [6], kl: '#8E79C9', d: 0.5 }, oogst: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    eet: 'Blad, bijna het hele jaar',
    zorg: 'In april licht terugknippen.',
  },

  // ─── Sierplanten ───────────────────────────────────────────
  bloesemboom: {
    naam: 'Bloesemboom', latijn: "Waarschijnlijk Prunus cerasifera 'Nigra'", soort: 'sier', bestaand: true,
    ras: 'De boom die er al staat',
    vorm: 'boom', h: 4.2, r: 1.8, blad: [4, 11], kleur: '#6B3A48', herfst: '#8A3B3F',
    bloei: { m: [3, 4], kl: '#F3C3D3', d: 1 },
    zorg: 'Hoeft bijna niet gesnoeid te worden. Moet er iets af, doe het dan in de zomer.',
    let: 'De soort is afgeleid van de roze bloesem en het donkere blad. Een foto van blad en bloesem geeft zekerheid.',
  },
  oudeboom: {
    naam: 'Bestaande boom', kort: 'Boom', latijn: 'Soort nog onbekend', soort: 'sier', bestaand: true,
    ras: 'De boom die er al staat',
    vorm: 'boom', h: 4.8, r: 1.5, blad: [4, 11], kleur: '#6A9850', herfst: '#C9A23A',
    zorg: 'Dat hangt af van de soort. Maak in de zomer een foto van een blad, dan is dat uit te zoeken.',
  },
  geranium: {
    naam: "Geranium 'Rozanne'", latijn: "Geranium 'Rozanne'", soort: 'bodem', wens: true,
    ras: "'Rozanne'",
    vorm: 'bodem', h: 0.4, r: 0.42, blad: [4, 11], kleur: '#5F9A4F', herfst: '#B4763B',
    bloei: { m: [6, 7, 8, 9, 10], kl: '#6B6FD6', d: 0.8 },
    zorg: 'Eén keer per jaar afknippen, in maart. Sluit de grond af, dus weinig wieden.',
  },
  magnolia: {
    naam: 'Magnolia', latijn: "Magnolia 'Susan'", soort: 'sier', wens: true,
    ras: "'Susan', bloeit laat en heeft minder last van nachtvorst",
    vorm: 'boom', h: 3, r: 1.35, blad: [5, 10], kleur: '#5C9048', herfst: '#C6A23E',
    bloei: { m: [4, 5], kl: '#C2508F', d: 0.9 },
    zorg: 'Niet snoeien. Niet spitten bij de voet: de wortels liggen ondiep.',
  },
  rododendron: {
    naam: 'Rododendron', latijn: 'Rhododendron', soort: 'sier', wens: true,
    ras: "'Cunningham's White' en 'Roseum Elegans'",
    vorm: 'struik', h: 2, r: 0.95, blad: [1, 12], groen: true, kleur: '#37693C', herfst: '#37693C',
    bloei: { m: [5, 6], kl: '#D987C4', d: 1 },
    giftig: 'Alle delen zijn giftig voor mens en dier.',
    zorg: 'Uitgebloeide trossen mogen eraf, maar het hoeft niet. Elk jaar een laag bladaarde.',
  },
  pioen: {
    naam: 'Pioenroos', latijn: 'Paeonia lactiflora', soort: 'sier', wens: true,
    ras: "'Sarah Bernhardt' en 'Bowl of Beauty'",
    vorm: 'plukje', h: 0.85, r: 0.42, blad: [4, 10], kleur: '#4F8A48', herfst: '#A85A36',
    bloei: { m: [5, 6], kl: '#F29BBB', d: 0.7 },
    giftig: 'Licht giftig voor huisdieren.',
    zorg: 'Ondiep planten, de neuzen 3 cm onder de grond. Daarna met rust laten.',
  },
  iris: {
    naam: 'Iris', latijn: 'Iris sibirica', soort: 'sier', wens: true,
    ras: 'Siberische iris, blauw en wit',
    vorm: 'plukje', h: 0.8, r: 0.25, blad: [4, 11], kleur: '#6E9F5B', herfst: '#B79A46',
    bloei: { m: [5, 6], kl: '#4C5FC2', d: 0.7 },
    giftig: 'De wortelstok is giftig.',
    zorg: 'In maart afknippen. Hoeft zelden gedeeld te worden.',
  },
  vlinderstruik: {
    naam: 'Vlinderstruik', latijn: 'Buddleja', soort: 'sier', wens: true,
    ras: "Een compact ras dat nauwelijks zaait, zoals 'Blue Chip'",
    vorm: 'struik', h: 1.6, r: 0.75, blad: [4, 11], kleur: '#8CA67E', herfst: '#9CA06A',
    bloei: { m: [7, 8, 9], kl: '#8C5BC0', d: 1 },
    zorg: 'In maart kort terugknippen.',
    let: 'De gewone vlinderstruik zaait zich overal uit. Kies daarom een ras dat dat niet doet.',
  },

  // ─── Klimmers ──────────────────────────────────────────────
  clematis: {
    naam: 'Clematis', latijn: 'Clematis viticella', soort: 'klimmer', wens: true,
    ras: "'Étoile Violette'",
    vorm: 'klim', h: 2.2, r: 0.8, blad: [4, 11], kleur: '#5D9250', herfst: '#A8913F',
    bloei: { m: [7, 8, 9], kl: '#5B2E91', d: 0.9 },
    giftig: 'Giftig bij inname. Het sap kan de huid irriteren.',
    zorg: 'In februari afknippen op 30 cm. Zet de voet in de schaduw.',
  },
  jasmijn: {
    naam: 'Toscaanse jasmijn', latijn: 'Trachelospermum jasminoides', soort: 'klimmer', wens: true,
    ras: 'De gewone witte soort',
    vorm: 'klim', h: 2.2, r: 0.8, blad: [1, 12], groen: true, kleur: '#3F7A45', herfst: '#6E5A3A',
    bloei: { m: [6, 7, 8], kl: '#FFFDF3', d: 0.8 },
    giftig: 'Niet eetbaar. Het melksap kan de huid irriteren.',
    zorg: 'Alleen wat bijknippen na de bloei.',
    let: "Koop op de naam Trachelospermum. De gewone jasmijn (Jasminum officinale) verliest 's winters zijn blad. Deze verdraagt 10 tot 15 graden vorst als hij uit de koude wind staat. Bescherm hem de eerste winters.",
  },

  // ─── Bollen en knollen ─────────────────────────────────────
  narcis: {
    naam: 'Narcis', latijn: 'Narcissus', soort: 'bol', wens: true,
    ras: "'Tête-à-tête' en 'Thalia'", per: 5,
    vorm: 'bol', h: 0.3, r: 0.12, blad: [2, 6], kleur: '#6FA35C', herfst: '#B5A95A',
    bloei: { m: [3, 4], kl: '#F9D22E', d: 1 },
    giftig: 'Giftig, vooral de bol. Het blad lijkt op bieslook.',
    zorg: 'Laten staan. Pas afknippen als het blad geel is.',
  },
  tulp: {
    naam: 'Tulp', latijn: 'Tulipa', soort: 'bol', wens: true,
    ras: "Botanische tulpen, zoals 'Lady Jane' en Tulipa tarda", per: 5,
    vorm: 'bol', h: 0.3, r: 0.12, blad: [3, 6], kleur: '#7FA873', herfst: '#B5A95A',
    bloei: { m: [4, 5], kl: '#E0394B', d: 1 },
    giftig: 'De bol is giftig.',
    zorg: 'Botanische tulpen komen elk jaar terug. Grote sierlijke tulpen meestal niet.',
  },
  ranonkel: {
    naam: 'Ranonkel', latijn: 'Ranunculus asiaticus', soort: 'bol', wens: true,
    ras: 'Gemengde kleuren', per: 5,
    vorm: 'plukje', h: 0.35, r: 0.18, blad: [4, 7], kleur: '#79A95A', herfst: '#B5A95A',
    bloei: { m: [5, 6], kl: '#F2654A', d: 1 },
    giftig: 'Giftig bij inname. Het sap kan de huid irriteren.',
    zorg: 'In maart knollen in potten zetten. In de zomer rooien en vorstvrij bewaren.',
    let: 'Kan niet tegen vorst. Daarom in potten bij de voordeur.',
  },
  dahlia: {
    naam: 'Dahlia', latijn: 'Dahlia', soort: 'bol', wens: true, gekocht: true,
    ras: 'De rode en roze dahlia’s die jullie al gekocht hebben',
    vorm: 'plukje', h: 0.9, r: 0.28, blad: [5, 10], kleur: '#5B8F47', herfst: '#8A8244',
    bloei: { m: [7, 8, 9, 10], kl: '#D5305A', d: 0.8 },
    eet: 'De bloemblaadjes, als de plant niet bespoten is',
    zorg: 'Bewaar de knollen tot half mei droog en vorstvrij. Zet ze dan vlak onder de grond, met een stok erbij. Is het blad in het najaar zwart van de vorst, haal de knollen er dan uit en bewaar ze weer binnen.',
    let: 'De knollen kunnen niet tegen vorst.',
    hond: 'Een hond of kat kan er last van krijgen aan maag of huid, meestal licht. Laat ook geen knollen rondslingeren.',
  },

  // ─── Haag en beschutting ───────────────────────────────────
  haagburen: {
    naam: 'Haag van de buren', latijn: 'Soort nog onbekend', soort: 'haag', bestaand: true,
    ras: 'De haag die er al staat',
    vorm: 'haag', h: 1.8, r: 0.4, blad: [4, 11], houdtBlad: '#A9744C', kleur: '#6F9A52', herfst: '#B0803F',
    zorg: 'De haag is van de buren. Knip jullie kant in overleg, het liefst eind augustus.',
  },
  beuk: {
    naam: 'Beukenhaag', latijn: 'Fagus sylvatica', soort: 'haag', bestaand: true,
    ras: 'De hagen die er al staan',
    vorm: 'haag', h: 1.8, r: 0.38, blad: [4, 11], houdtBlad: '#A9744C', kleur: '#6A9A48', herfst: '#B87A45',
    zorg: 'Eén keer per jaar knippen, eind augustus.',
    let: 'Houdt in de winter zijn bruine blad, dus blijft ook dan redelijk dicht. Achterin lijkt een deel van de haag een andere, groenere soort. Kijk dat ter plekke na.',
  },
};

export const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

// Toestand van een plant in een maand: 'kaal', 'weg', 'lente', 'zomer', 'herfst' of 'winterblad'
export function toestand(p, m) {
  if (p.groen) return 'zomer';
  if (p.houdtBlad && (m < p.blad[0] || m > p.blad[1])) return 'winterblad';
  const [van, tot] = p.blad;
  if (m < van || m > tot) return ['boom', 'struik', 'meerstam', 'stok', 'klim', 'haag'].includes(p.vorm) ? 'kaal' : 'weg';
  if (m === van) return 'lente';
  if (m >= Math.max(tot - 1, 10) || m === tot) return 'herfst';
  return 'zomer';
}
export const bloeit = (p, m) => !!p.bloei && p.bloei.m.includes(m);
export const draagt = (p, m) => !!p.vrucht && p.vrucht.m.includes(m);
export const oogstbaar = (p, m) => !!p.oogst && p.oogst.includes(m);

// Groei: [bij aanplant, na 3 jaar, volgroeid]
const GROEI = {
  boom: [0.45, 0.7, 1], meerstam: [0.45, 0.7, 1], struik: [0.45, 0.75, 1], haag: [0.55, 0.85, 1],
  klim: [0.35, 0.8, 1], stok: [0.5, 1, 1], spits: [0.4, 1, 1], plukje: [0.55, 1, 1], bodem: [0.5, 1, 1], bol: [1, 1, 1],
};
export const groei = (p, g) => (p.bestaand ? 1 : GROEI[p.vorm][g]);
