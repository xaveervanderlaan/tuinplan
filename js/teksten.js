// Losse teksten: inleidingen, taken per maand, beschutting en aanleg.

export const TEKST = {
  ondertitel: 'Sleep door het jaar en tik op een plant of een nummer.',
  rust: 'De tuin rust. De beukenhaag houdt zijn bruine blad en de rododendrons, jasmijn en olijfwilg blijven groen.',
  'plekken-inleiding': 'Acht plekken met elk een eigen karakter. Je kunt er een rondje door lopen: langs de bessen naar achteren, door de tunnel naar de kas en via de pluktuin terug.',
  'beschutting-inleiding': 'Aan drie kanten staat een haag en aan de noordkant een schutting. Op ooghoogte is de tuin dus al behoorlijk dicht. Wel is het hoge bosje achter de schutting weg. Nieuwe beschutting is vooral nodig voor wat daar nu bovenuit komt.',
  regels: 'Bomen staan in dit plan minstens 2 meter van de buren en struiken en hagen minstens een halve meter. Dat is de afstand uit het Burgerlijk Wetboek (artikel 5:42); de gemeente kan een kleinere toestaan. Een nieuwe schutting tot 2 meter hoog mag meestal zonder vergunning, zolang hij achter de voorgevel staat. Doe voor de zekerheid de vergunningcheck op het Omgevingsloket.',
  'onderhoud-inleiding': 'Een tuin zonder onderhoud bestaat niet, zeker niet met fruit. Deze is wel zo gekozen dat het meevalt: ik schat zo’n 35 uur per jaar voor de tuin, plus een uur per week voor kas en moestuin in het seizoen. Bodembedekkers en schors doen het wieden, rassen zijn gekozen op weinig ziektes, en bijna alles wordt één keer per jaar geknipt.',
  'aanleg-inleiding': 'Je hoeft niet alles in één jaar te doen. Begin met de bomen en de nieuwe haag: die hebben de meeste tijd nodig om te groeien.',
  voet: 'De perceelgrens en gebouwen zijn getekend met open data van het Kadaster en PDOK en daarna afgerond. Hoogtes van huis en hagen zijn geschat. De schutting en poort staan erin zoals jullie ze aanwezen. Meet ter plekke na voordat je gaat graven of bestellen. De schaduw is berekend voor de 21e van de maand.',
};

export const TAKEN = {
  1: { uur: '1 uur', taken: ['Bestel bomen en struiken met kale wortel', 'Kijk of de vijg en jasmijn nog goed ingepakt zijn'] },
  2: { uur: '6 uur', taken: ['Snoei appel, peer en nashipeer', 'Knip de frambozen tot de grond af', 'Knip de clematis terug tot 30 cm'] },
  3: { uur: '6 uur', taken: ['Knip vaste planten, vlinderstruik en hibiscus terug', 'Vul de schors aan bij bessen en paden', 'Zet de ranonkels in potten'] },
  4: { uur: '2 uur', taken: ['Zaai goudsbloemen', 'Strooi wat kalk bij de lavendel en compost bij het fruit', 'Zaai sla en radijs in de kas'] },
  5: { uur: '3 uur', taken: ['Vul de bakken na half mei met jonge planten', 'Druk Oost-Indische kers in de randen', 'Pluk de eerste honingbessen'] },
  6: { uur: '3 uur', taken: ['Dun de nashiperen uit tot één per trosje', 'Knip de citroenmelisse half terug', 'Geef jonge bomen water als het droog is'] },
  7: { uur: '2 uur', taken: ['Pluk elke paar dagen wijnbessen, blauwe bessen en moerbeien', 'Geef de kas elke dag water, of leg een druppelslang aan'] },
  8: { uur: '5 uur', taken: ['Snoei de pruim direct na de oogst', 'Knip de lavendel een derde terug', 'Knip eind augustus de hagen'] },
  9: { uur: '2 uur', taken: ['Knip de oude ranken van de wijnbes weg en bind de nieuwe vast', 'Oogst appels, peren en vijgen'] },
  10: { uur: '3 uur', taken: ['Plant narcissen', 'Laat gevallen blad onder struiken liggen, haal het van het gazon'] },
  11: { uur: '2 uur', taken: ['Plant tulpen', 'Maak de regentonnen leeg voor de vorst', 'Snoei de moerbei als dat nodig is'] },
  12: { uur: 'een half uur', taken: ['Pak de vijg en jonge jasmijn in als het streng gaat vriezen', 'Verder niets: laat zaadhoofden staan voor de vogels'] },
};

export const KANTEN = [
  { naam: 'Noord: de schutting en het gekapte bosje', blik: 'buren', knop: 'Kijk vanaf de buren', h: [1.8, 2, 2.2],
    tekst: 'De schutting die er al staat, geeft meteen beschutting. Jasmijn houdt hem ook in de winter groen, clematis geeft kleur. In de achterste hoek groeit een krentenboompje naar ruim 4 meter. De hoogte hieronder is die van schutting en klimplanten. Ik ging uit van een schutting van 1,8 meter.' },
  { naam: 'Oost: de weg', blik: 'weg', knop: 'Kijk vanaf de weg', h: [0.9, 1.5, 2],
    tekst: 'De beukenhaag blijft staan. Vier rododendrons vullen hem aan tot twee lagen, waarvan één altijd groen. Wil je het eerste jaar al resultaat? Koop ze dan op 120 cm. Houd de eerste meters bij de uitrit laag, zodat je fietsers ziet.' },
  { naam: 'Zuid: de buren aan de andere kant', blik: 'pluktuin', knop: 'Kijk vanuit de pluktuin', h: [1.5, 2.3, 3.3],
    tekst: 'De haag dekt het onderste deel af. Vier fruitbomen op een rij vullen de hoogte daarboven, precies waar je vanaf het terras naar de buren kijkt. In de winter zijn ze kaal en kijk je er deels doorheen.' },
  { naam: 'West: de achterburen', blik: 'kas', knop: 'Kijk bij de kas', h: [1.9, 2.9, 4.2],
    tekst: 'Als de blokhut weggaat, valt er een gat van 5 meter breed. De bestaande haag, de kas en het krentenboompje vullen dat op. De hoogte hieronder is die van het krentenboompje.' },
];

export const FASEN = [
  { wanneer: 'Januari 2027', naam: 'Meten en beslissen',
    tekst: 'Loop met de plattegrond door de tuin en zet de bomen uit met stokken.',
    punten: ['Teken eerst in waar jullie vijg, peer, moerbei en honingbessen staan. Wat goed staat, blijft staan.', 'Meet hoe hoog de schutting is. Is hij van de buren, vraag dan of er klimplanten tegenaan mogen.', 'Meet de pH op drie plekken. Rond een huis is vaak grond aangevuld, dus het kan per plek verschillen.', 'Vraag bij de gemeente na of voor de blokhut een sloopmelding nodig is.', 'Doe een KLIC-melding als er met een machine gegraven wordt.'] },
  { wanneer: 'Februari tot half maart 2027', naam: 'Bomen, bessen en hagen',
    tekst: 'Dit is het seizoen voor bomen met kale wortel. Ze zijn dan goedkoper en slaan goed aan.',
    punten: ['Staat een honingbes of de peer echt in de weg? Verplant die dan nu, op een dag zonder vorst.', 'Steek bij het verplanten rondom ruim uit en houd de kluit heel. Reken op een kluit van tien keer de stamdikte: bij een stam van 5 cm is dat een halve meter.', 'Is een stam dikker dan ongeveer 8 cm? Dan wordt de kluit erg zwaar. Laat een hovenier meekijken.', 'Meng per boom een kruiwagen compost door het plantgat en strooi kalk, behalve bij blauwe bes en rododendron.', 'Plant de olijfwilghaag en span draden langs de schutting voor de klimplanten.'] },
  { wanneer: 'Maart en april 2027', naam: 'Blokhut eruit, kas erin',
    tekst: 'Controleer eerst of de vloer van de blokhut vlak en stevig genoeg is voor de kas.',
    punten: ['Moet de moerbei of de vijg toch verhuizen? Doe dat eind maart, vlak voor ze uitlopen.', 'Geef alles wat verplant is de eerste twee zomers water. Reken het eerste jaar niet op fruit.', 'Zet de kas met de lange kant langs de zuidhaag en laat een halve meter vrij om te knippen.', 'Bouw de drie bakken en leg schors op worteldoek.', 'Sluit een regenton aan op de garage.'] },
  { wanneer: 'April en mei 2027', naam: 'Paden, kruiden en bloemen',
    tekst: 'Leg eerst de paden en stapstenen en plant daarna van achter naar voren.',
    punten: ['Bouw de kruidenspiraal met de droge soorten bovenin.', 'Plant vaste planten en bodembedekkers dicht op elkaar, dan hoef je bijna niet te wieden.', 'Zet jasmijn pas na half mei buiten.', 'Zaai het klavergazon.'] },
  { wanneer: 'September tot november 2027', naam: 'Bollen en pioenen',
    tekst: 'De laatste laag, voor het eerste voorjaar in de nieuwe tuin.',
    punten: ['Plant pioenen in september, met de neuzen hooguit 3 cm diep.', 'Plant narcissen in oktober en tulpen in november, in groepjes van vijf.'] },
  { wanneer: 'Later', naam: 'Als er een hond komt',
    tekst: 'Bijna alles wat giftig is, staat voor het huis. Met de poort die er al staat en een tweede bij het bessenpad kan een hond daar niet bij. Achter heeft hij dan de ruimte.',
    punten: ['Kijk of een hond niet onder de poort door of tussen de planken door kan.', 'Zet een tuinpoort van ongeveer 2 meter aan het begin van het bessenpad.', 'Loop de hagen en de schutting na op gaten.', 'De clematis en jasmijn langs de oprit staan aan de tuinkant van de poort. Scherm de voet af of vervang ze.', 'Verhuis de bieslook naar een hoge bak bij de kas en zet uien, prei en knoflook daar ook in.', 'Gebruik geen cacaodoppen als bodembedekker en houd de compostbak dicht.'] },
];
