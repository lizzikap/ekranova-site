/* ============================================================
   JEDNO ŹRÓDŁO CEN I DANYCH MODELI  ·  edytuj tylko ten plik
   ------------------------------------------------------------
   • rate        – cena sprzedaży netto PLN za m² (rozwiązanie pod klucz)
                   null = wycena indywidualna
   • rateStatus  – 'offer'   : oparte na otrzymanych ofertach
                   'prelim'  : wstępne, do potwierdzenia
                   (żadna stawka nie jest publikowana jako ostateczny cennik)
   • cab         – moduł 320×160 mm, jak w ofertach dostawców (P1.25, P2, P2.5)
   • cab.status  – 'offer'   : wymiary z oferty dostawcy
                   'typical' : typowy kabinet dla tego pitchu – do potwierdzenia
   • null w danych technicznych = dane w przygotowaniu (nie zmyślamy)
   Ten plik NIE zawiera kosztów zakupu, dostawców ani marż.
   ============================================================ */
var PRICING = {
  currency: 'PLN',
  vat: 0.23,
  minStandardArea: 6,          // m² – poniżej: koszty stałe wyceniane indywidualnie
  controllerClasses: [ // dobór sterownika do rozdzielczości; w stawce: do 4K, powyżej – do potwierdzenia
    { id: 'fhd', maxPx: 2304000 }, { id: 'k4', maxPx: 8847360 } ],
  carePkgMaxArea: 15,          // abonamenty liczone dla 1 ekranu do 15 m²
  fastZone: ['warszawa', 'warsaw', 'варшава'], // + kody 00-xxx…05-xxx
  leasingEnabled: false        // włączyć po umowie z partnerem finansowym
};

var MODELS = [
  { id: 'p125', name: 'Indoor P1.25', cats: ['indoor', 'fine'], env: 'indoor', pitch: 1.25,
    cab: { w: 320, h: 160, pxW: 256, pxH: 128, status: 'offer' }, rate: 16990, rateStatus: 'prelim' },
  { id: 'p153', name: 'Indoor P1.53', cats: ['indoor', 'fine'], env: 'indoor', pitch: 1.53,
    cab: { w: 320, h: 160, pxW: 208, pxH: 104, status: 'typical' }, rate: 12990, rateStatus: 'offer' },
  { id: 'p153gob', name: 'Indoor P1.53 GOB', cats: ['indoor', 'fine', 'gob'], env: 'indoor', pitch: 1.53,
    cab: { w: 320, h: 160, pxW: 208, pxH: 104, status: 'typical' }, rate: 13490, rateStatus: 'offer' },
  { id: 'p186', name: 'Indoor P1.86', cats: ['indoor', 'fine'], env: 'indoor', pitch: 1.86,
    cab: { w: 320, h: 160, pxW: 172, pxH: 86, status: 'typical' }, rate: 10990, rateStatus: 'prelim' },
  { id: 'p2', name: 'Indoor P2', cats: ['indoor'], env: 'indoor', pitch: 2,
    cab: { w: 320, h: 160, pxW: 160, pxH: 80, status: 'offer' }, rate: 10490, rateStatus: 'prelim' },
  { id: 'p25', name: 'Indoor P2.5', cats: ['indoor'], env: 'indoor', pitch: 2.5,
    cab: { w: 320, h: 160, pxW: 128, pxH: 64, status: 'offer' }, rate: 9490, rateStatus: 'prelim' },
  { id: 'p29', name: 'Indoor P2.9', cats: ['indoor'], env: 'indoor', pitch: 2.9,
    cab: { w: 500, h: 500, pxW: 168, pxH: 168, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'p39', name: 'Indoor P3.9', cats: ['indoor'], env: 'indoor', pitch: 3.9,
    cab: { w: 320, h: 160, pxW: 82, pxH: 41, status: 'typical' }, rate: 7990, rateStatus: 'prelim' },
  { id: 'flex25', name: 'Flexible P2.5 GOB', cats: ['flex', 'gob'], env: 'indoor', pitch: 2.5,
    cab: { w: 320, h: 160, pxW: 128, pxH: 64, status: 'typical', unit: 'module' }, rate: 13490, rateStatus: 'prelim' },
  { id: 'o4', name: 'Outdoor P4', cats: ['outdoor'], env: 'outdoor', pitch: 4,
    cab: { w: 960, h: 960, pxW: 240, pxH: 240, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'o5', name: 'Outdoor P5', cats: ['outdoor'], env: 'outdoor', pitch: 5,
    cab: { w: 960, h: 960, pxW: 192, pxH: 192, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'o6', name: 'Outdoor P6', cats: ['outdoor'], env: 'outdoor', pitch: 6,
    cab: { w: 960, h: 960, pxW: 160, pxH: 160, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'o8', name: 'Outdoor P8', cats: ['outdoor'], env: 'outdoor', pitch: 8,
    cab: { w: 960, h: 960, pxW: 120, pxH: 120, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'o10', name: 'Outdoor P10', cats: ['outdoor'], env: 'outdoor', pitch: 10,
    cab: { w: 960, h: 960, pxW: 96, pxH: 96, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'r29', name: 'Rental P2.9', cats: ['rental'], env: 'indoor', pitch: 2.9,
    cab: { w: 500, h: 500, pxW: 168, pxH: 168, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'r39', name: 'Rental P3.9', cats: ['rental'], env: 'both', pitch: 3.9,
    cab: { w: 500, h: 500, pxW: 128, pxH: 128, status: 'typical' }, rate: null, rateStatus: null },
  { id: 'tr', name: 'Transparent LED', cats: ['transparent'], env: 'indoor', pitch: null, cab: null, rate: null, rateStatus: null },
  { id: 'cube', name: 'LED Cube', cats: ['cube'], env: 'indoor', pitch: null, cab: null, rate: null, rateStatus: null }
];
/* Dane techniczne – uzupełniać po otrzymaniu kart katalogowych producenta.
   Klucze: module, refresh (Hz), brightness (nit), weight (kg/m²), ip, powerAvg/powerMax (W/m²), warranty (mies.), doc (url) */
var SPECS = {};

/* Usługi jednorazowe: price = cena "od" netto; null = wycena indywidualna */
var SERVICES = [
  { id: 'survey', price: null },
  { id: 'design', price: null },
  { id: 'extraInstall', price: null },
  { id: 'electrical', price: null },
  { id: 'aiVideo', price: 990, content: true },
  { id: 'motion', price: 1490, content: true },
  { id: 'anim3d', price: 3790, content: true },
  { id: 'anamorphic', price: 8990, content: true },
  { id: 'logoAnim', price: null, content: true },
  { id: 'menu', price: null, content: true },
  { id: 'adapt', price: null, content: true },
  { id: 'upload', price: null },
  { id: 'supportOnce', price: null }
];
/* Abonamenty miesięczne netto */
var PACKAGES = []; // pakiety serwisowe wyłączone, oferta indywidualna po zgłoszeniu
if (typeof module !== 'undefined') module.exports = { PRICING: PRICING, MODELS: MODELS, SPECS: SPECS, SERVICES: SERVICES, PACKAGES: PACKAGES };
