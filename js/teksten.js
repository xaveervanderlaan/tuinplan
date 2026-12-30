// Losse teksten: inleidingen, taken per maand, beschutting en aanleg.

export const TEKST = {
  ondertitel: 'Sleep door het jaar en tik op een plant of een nummer.',
  rust: 'De tuin rust. De beukenhaag houdt zijn bruine blad en de rododendrons en jasmijn blijven groen.',
  'plekken-inleiding': 'Acht plekken met elk een eigen karakter. Je kunt er een rondje door lopen: langs de bessen naar achteren, door de tunnel naar de kas en via de pluktuin terug.',
  'moestuin-inleiding': 'De drie bakken en de kas zijn samen groot genoeg om van mei tot diep in de winter te oogsten. Begin klein: met de zes soorten met een sterretje heb je het eerste jaar al genoeg te doen. Schuif de bakken elk jaar één plek door, dan raakt de grond minder snel uitgeput en krijgen ziektes minder kans.',
  'beschutting-inleiding': 'Aan drie kanten staat een haag. Aan de noordkant staat achteraan jullie schutting en naast het huis de haag van de buren. Dat blijft allemaal staan. Op ooghoogte is de tuin dus al behoorlijk dicht. Wel is het hoge bosje achter de schutting weg. Nieuwe beschutting is vooral nodig voor wat daar nu bovenuit komt.',
  regels: 'Bomen staan in dit plan minstens 2 meter van de buren en struiken en hagen minstens een halve meter. Dat is de afstand uit het Burgerlijk Wetboek (artikel 5:42); de gemeente kan een kleinere toestaan. Een nieuwe schutting tot 2 meter hoog mag meestal zonder vergunning, zolang hij achter de voorgevel staat. Doe voor de zekerheid de vergunningcheck op het Omgevingsloket.',
  'onderhoud-inleiding': 'Een tuin zonder onderhoud bestaat niet, zeker niet met fruit. Deze is wel zo gekozen dat het meevalt: ik schat zo’n 40 uur per jaar voor de tuin, plus een uur per week voor kas en moestuin in het seizoen. Bodembedekkers en schors doen het wieden, rassen zijn gekozen op weinig ziektes, en bijna alles wordt één keer per jaar geknipt.',
  'aanleg-inleiding': 'Je hoeft niet alles in één jaar te doen. Begin met de bomen: die hebben de meeste tijd nodig om te groeien.',
  voet: 'De perceelgrens en gebouwen zijn getekend met open data van het Kadaster en PDOK en daarna afgerond. Hoogtes van huis en hagen zijn geschat. De schutting en poort staan erin zoals jullie ze aanwezen. Meet ter plekke na voordat je gaat graven of bestellen. De schaduw is berekend voor de 21e van de maand.',
};

export const TAKEN = {
  1: { uur: '1 uur', taken: ['Bestel bomen en struiken met kale wortel', 'Bestel de zaden voor de moestuin', 'Kijk of de vijg en jasmijn nog goed ingepakt zijn'] },
  2: { uur: '8 uur', taken: ['Snoei de appels, peren en nashipeer', 'Dun de kruisbessen en aalbessen uit', 'Knip de frambozen tot de grond af', 'Knip de clematis terug tot 30 cm'] },
  3: { uur: '6 uur', taken: ['Knip vaste planten, vlinderstruik en hibiscus terug', 'Vul de schors aan bij bessen en paden', 'Zet de ranonkels in potten'] },
  4: { uur: '2 uur', taken: ['Pluk daslook en de eerste rabarber', 'Zaai goudsbloemen', 'Strooi wat kalk bij de lavendel en compost bij het fruit', 'Zaai sla en radijs in de kas'] },
  5: { uur: '3 uur', taken: ['Vul de bakken na half mei met jonge planten', 'Zet na half mei de dahlia’s in de grond', 'Druk Oost-Indische kers in de randen', 'Pluk de eerste honingbessen'] },
  6: { uur: '3 uur', taken: ['Pluk eind juni de laatste rabarber', 'Dun de nashiperen uit tot één per trosje', 'Knip de citroenmelisse half terug', 'Geef jonge bomen water als het droog is'] },
  7: { uur: '3 uur', taken: ['Pluk elke paar dagen: aalbessen, kruisbessen, wijnbessen, blauwe bessen en moerbeien', 'Kort de lange ranken van de kiwibes in', 'Geef de kas elke dag water, of leg een druppelslang aan'] },
  8: { uur: '5 uur', taken: ['Snoei de pruim direct na de oogst', 'Knip de lavendel een derde terug', 'Knip eind augustus de hagen'] },
  9: { uur: '2 uur', taken: ['Zaai winterpostelein in de kas zodra het koeler wordt', 'Knip de oude ranken van de wijnbes weg en bind de nieuwe vast', 'Oogst appels, peren, vijgen en kiwibessen'] },
  10: { uur: '3 uur', taken: ['Pluk de stoofperen', 'Plant narcissen', 'Laat gevallen blad onder struiken liggen, haal het van het gazon'] },
  11: { uur: '3 uur', taken: ['Plant tulpen', 'Maak de regentonnen leeg voor de vorst', 'Haal de dahliaknollen uit de grond als het blad zwart is van de vorst'] },
  12: { uur: 'een half uur', taken: ['Pak de vijg en jonge jasmijn in als het streng gaat vriezen', 'Verder niets: laat zaadhoofden staan voor de vogels'] },
};

export const KANTEN = [
  { naam: 'Noord: de schutting en de haag van de buren', blik: 'buren', knop: 'Kijk vanaf de buren', h: [1.8, 2, 2.2],
    tekst: 'De schutting en de haag geven samen meteen beschutting. De jasmijn blijft ook in de winter groen, clematis geeft kleur, de kiwibes geeft vruchten en jullie stoofpeer groeit erbovenuit. In de achterste hoek groeit een krentenboompje naar ruim 4 meter. De hoogte hieronder is die van schutting en klimplanten. Ik ging uit van een schutting van 1,8 meter.' },
  { naam: 'Oost: de weg', blik: 'weg', knop: 'Kijk vanaf de weg', h: [0.9, 1.5, 2],
    tekst: 'De beukenhaag blijft staan. Vier rododendrons vullen hem aan tot twee lagen, waarvan één altijd groen. Wil je het eerste jaar al resultaat? Koop ze dan op 120 cm. Houd de eerste meters bij de uitrit laag, zodat je fietsers ziet.' },
  { naam: 'Zuid: de buren aan de andere kant', blik: 'pluktuin', knop: 'Kijk vanuit de pluktuin', h: [1.5, 2.3, 3.3],
    tekst: 'De haag dekt het onderste deel af. Vier fruitbomen op een rij vullen de hoogte daarboven, precies waar je vanaf de overkapping naar de buren kijkt. In de winter zijn ze kaal en kijk je er deels doorheen.' },
  { naam: 'West: de achterburen', blik: 'kas', knop: 'Kijk bij de kas', h: [1.9, 2.9, 4.2],
    tekst: 'Als de blokhut weggaat, valt er een gat van 5 meter breed. De bestaande haag, de kas en het krentenboompje vullen dat op. De hoogte hieronder is die van het krentenboompje.' },
];

export const FASEN = [
  { wanneer: 'Januari 2027', naam: 'Meten en beslissen',
    tekst: 'Loop met de plattegrond door de tuin en zet de bomen uit met stokken.',
    punten: ['Bestel de zaden voor de moestuin. Peulen, sla en radijs kunnen in maart al de grond in.', 'Zet de vijg en de moerbei deze winter met pot en al uit de wind, tegen de muur of in de garage. In een pot bevriezen wortels sneller dan in de grond.', 'Bewaar de dahliaknollen droog en vorstvrij.', 'Meet hoe hoog de schutting is.', 'Meet de pH op drie plekken. Rond een huis is vaak grond aangevuld, dus het kan per plek verschillen.', 'Vraag bij de gemeente na of voor de blokhut een sloopmelding nodig is.', 'Doe een KLIC-melding als er met een machine gegraven wordt.'] },
  { wanneer: 'Februari tot half maart 2027', naam: 'Bomen en bessen',
    tekst: 'Dit is het seizoen voor bomen met kale wortel. Ze zijn dan goedkoper en slaan goed aan.',
    punten: ['Plant de nashipeer, de twee appels en de pruim langs de zuidhaag. Laat minstens 2 meter over tot de erfgrens.', 'Zet de gewone peer op het gazon, naast de hangmat.', 'Meng per boom een kruiwagen compost door het plantgat en strooi kalk, behalve bij blauwe bes en rododendron.', 'Laat de stoofpeer en de honingbessen langs de oprit gewoon staan. Snoei de stoofpeer licht, zolang hij nog kaal is.', 'Plant de zes blauwe bessen in het bed langs het huis.', 'Plant de kruisbessen, aalbessen en zwarte bes langs de haag naast de garage.', 'Span draden langs jullie schutting voor de klimplanten.'] },
  { wanneer: 'Maart en april 2027', naam: 'Blokhut eruit, kas erin',
    tekst: 'Controleer eerst of de vloer van de blokhut vlak en stevig genoeg is voor de kas.',
    punten: ['Zet de moerbei eind maart of in april uit de pot in de grond, bij de avondbank. Maak de buitenste wortels los als ze rondgroeien.', 'Plant in maart de rabarber in de voortuin.', 'Geef nieuwe bomen de eerste twee zomers water als het droog is.', 'Zet de kas met de lange kant langs de zuidhaag en laat een halve meter vrij om te knippen.', 'Bouw de drie bakken en leg schors op worteldoek.', 'Sluit een regenton aan op de garage.'] },
  { wanneer: 'April en mei 2027', naam: 'Paden, kruiden en bloemen',
    tekst: 'Leg eerst de paden en stapstenen en plant daarna van achter naar voren.',
    punten: ['Bouw de kruidenspiraal met de droge soorten bovenin.', 'Plant vaste planten en bodembedekkers dicht op elkaar, dan hoef je bijna niet te wieden.', 'Plant de onderlaag van de voortuin in groepjes van drie of meer van dezelfde soort.', 'Zet jasmijn, kiwibes en dahlia’s pas na half mei buiten. Plant dan ook de vijg tegen de zuidmuur van de garage.', 'Zaai het klavergazon.'] },
  { wanneer: 'September tot november 2027', naam: 'Bollen en pioenen',
    tekst: 'De laatste laag, voor het eerste voorjaar in de nieuwe tuin.',
    punten: ['Plant pioenen in september, met de neuzen hooguit 3 cm diep.', 'Plant narcissen in oktober en tulpen in november, in groepjes van vijf.'] },
  { wanneer: 'Later', naam: 'Als er een hond komt',
    tekst: 'Bijna alles wat giftig is, staat voor het huis. Met de poort die er al staat en een tweede bij het bessenpad kan een hond daar niet bij. Achter heeft hij dan de ruimte.',
    punten: ['Kijk of een hond niet onder de poort door of tussen de planken door kan.', 'Zet een tuinpoort van ongeveer 2 meter aan het begin van het bessenpad.', 'Loop de hagen en de schutting na op gaten, vooral waar de schutting overgaat in de haag van de buren.', 'De clematis, jasmijn en irissen langs de oprit staan aan de tuinkant van de poort. Zet er een laag hekje voor of vervang ze.', 'Verhuis de bieslook naar een hoge bak bij de kas en zet uien, prei en knoflook daar ook in.', 'Gebruik geen cacaodoppen als bodembedekker en houd de compostbak dicht.'] },
];

// ── Moestuin ── (zaai en oogst in maanden; kern = goed om mee te beginnen)
export const MOESTUIN = [
  { bak: 'Bak 1: peulen en bonen', gewas: [
    { naam: 'Peul', ras: "'Norli'", kern: true, zaai: [3, 4], oogst: [6, 7], start: 'vanaf maart', kl: '#7FB35C',
      hoe: 'Zaai buiten in rijen. Dit is een lage soort van 50 tot 80 cm, dus steun is niet nodig. Leg er de eerste weken gaas over tegen duiven.' },
    { naam: 'Stamslaboon', ras: "'Maxi'", zaai: [5, 6, 7], oogst: [7, 8, 9], start: 'vanaf half mei', kl: '#4E8F55',
      hoe: 'Zaai buiten van half mei tot begin juli. Zaai de helft in mei en de rest waar de peulen klaar zijn, dan pluk je langer.' },
  ] },
  { bak: 'Bak 2: wortels en blad', gewas: [
    { naam: 'Snijbiet', ras: "'Bright Lights'", kern: true, zaai: [4, 5, 6], oogst: [6, 7, 8, 9, 10], start: 'vanaf april', kl: '#E8743B',
      hoe: 'Eén rij is genoeg. Pluk steeds de buitenste bladeren, dan groeit hij door tot de vorst.' },
    { naam: 'Radijs', ras: 'Een mengsel', kern: true, zaai: [3, 4, 5, 6, 7, 8], oogst: [4, 5, 6, 7, 8, 9], start: 'vanaf maart', kl: '#D9345B',
      hoe: 'Zaai elke twee weken een klein rijtje. Na vier tot zes weken kun je ze eten.' },
    { naam: 'Wortel', ras: "'Nantes 2'", zaai: [3, 4, 5, 6], oogst: [7, 8, 9, 10], start: 'vanaf half maart', kl: '#F0862A',
      hoe: 'Zaai dun, op 2 cm uit elkaar uitdunnen. Houd het zaad drie weken vochtig, anders komt het niet op.' },
    { naam: 'Rode biet', ras: "'Boro'", zaai: [4, 5, 6], oogst: [7, 8, 9, 10, 11], start: 'vanaf half april', kl: '#8B1E4B',
      hoe: 'Zaai buiten in rijen. Oogst ze zo groot als een tennisbal of kleiner. Het jonge blad kan door de sla.' },
  ] },
  { bak: 'Bak 3: grote eters', gewas: [
    { naam: 'Pluksla', ras: 'Een mengsel', kern: true, zaai: [3, 4, 5, 6, 7, 8], oogst: [5, 6, 7, 8, 9, 10], start: 'vanaf maart', kl: '#9CCB5E',
      hoe: 'Vul in het voorjaar de lege plekken tussen de courgette en de kool. Knip hem op 3 cm af, dan groeit hij weer aan.' },
    { naam: 'Courgette', ras: "Een struikras, zoals 'Black Beauty'", kern: true, zaai: [4, 5], oogst: [7, 8, 9], start: 'eind april, binnen', kl: '#F2C53D',
      hoe: 'Zaai binnen in een potje en zet hem na half mei buiten. Eén plant heeft een vierkante meter nodig en is genoeg voor een gezin.' },
    { naam: 'Palmkool', ras: "'Nero di Toscana'", zaai: [5, 6], oogst: [9, 10, 11, 12, 1], start: 'in mei', kl: '#3E6B57',
      hoe: 'Zaai in potjes en plant hem in juni of juli uit. Leg er een net over, anders eten rupsen en duiven hem op. Je plukt tot in de winter.' },
  ] },
  { bak: 'De kas', gewas: [
    { naam: 'Tomaat', ras: "'Matina' en een kerstomaat", kern: true, zaai: [3, 4], oogst: [7, 8, 9, 10], start: 'half maart, binnen', kl: '#DE3B2B',
      hoe: 'Zaai op de vensterbank en zet hem na half mei in de kas. Is de kas nog niet klaar? Dan groeien ze ook in een grote pot tegen de zuidmuur van de garage.' },
    { naam: 'Komkommer', ras: 'Een biologisch kasras', zaai: [4, 5], oogst: [7, 8, 9], start: 'half april, binnen', kl: '#4E9A4A',
      hoe: 'Eén of twee planten zijn genoeg. Leid ze omhoog langs een touw.' },
    { naam: 'Winterpostelein', ras: 'De gewone soort', zaai: [9, 10], oogst: [11, 12, 1, 2, 3], start: 'vanaf september', kl: '#7FC08A',
      hoe: 'Zaai als de tomaten eruit zijn. Het zaad kiemt pas goed als het koel is, onder ongeveer 12 graden. Je hebt dan de hele winter verse sla en hij zaait zichzelf daarna uit.' },
  ] },
  { bak: 'Bloemen voor de rest van de tuin', gewas: [
    { naam: 'Goudsbloem', ras: 'De gewone oranje soort', zaai: [4, 5], oogst: [6, 7, 8, 9, 10], start: 'vanaf april', kl: '#F39222',
      hoe: 'Zaai rechtstreeks in de grond. Zaait zichzelf daarna elk jaar uit.' },
    { naam: 'Oost-Indische kers', ras: 'Een lage soort', zaai: [4, 5], oogst: [6, 7, 8, 9, 10], start: 'eind april', kl: '#E9502B',
      hoe: 'Druk de zaden 2 cm diep in de randen van de bakken. Blad en bloem smaken pittig.' },
    { naam: 'Phacelia', ras: 'Groenbemester', zaai: [4, 5, 6, 7, 8], oogst: [], start: 'vanaf april', kl: '#7D77C9',
      hoe: 'Voor alle kale grond die dit jaar nog niet aan de beurt is. Houdt onkruid weg, trekt bijen en verbetert de grond. In de winter vriest hij dood en laat je hem liggen.' },
  ] },
];

export const BASIS = [
  'Zet in maart één bak neer. Daar passen peulen, radijs en sla in, en dan ben je al bezig voordat de blokhut weg is.',
  'Zet de bakken op de kale grond, zonder bodem. Dan kunnen wortels en wormen naar beneden.',
  'Vul de onderste helft met snoeihout, blad en gemaaid gras. Vul de bovenste 20 tot 25 cm met half compost en half tuingrond. Voor drie bakken is dat ruim anderhalve kuub.',
  'Laat andere grond niet kaal liggen. Zaai er phacelia of dek hem af met karton en een laag schors. Daaronder verteert het gras vanzelf.',
  'Begin een composthoop met keukenafval, blad en maaisel. Volgend voorjaar heb je dan je eigen compost.',
  'Zet elk jaar iets erbij dat blijft staan, zoals rabarber, bieslook of een plant eeuwig moes. Dat is het idee van een voedselbos: steeds minder zaaien, steeds meer plukken.',
];
