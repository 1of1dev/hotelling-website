// Royalty-free photography served from the Unsplash CDN (Unsplash License).
// Every <SmartImage> falls back to a branded placeholder if a URL fails to load.

const u = (id, w = 1100, q = 72) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`

export const img = (id, w) => u(id, w)

export const PHOTOS = {
  // Landscapes – pine-clad hills, valleys and peaks of the Galiyat
  heroMountains: '1506905925346-21bda4d32df4',
  ridgeMist: '1464822759023-fed622ff2c3b',
  lakeValley: '1501785888041-af3ef285b470',
  greenHills: '1536152470836-b943b246224c',
  snowPines: '1517320964276-a002fa203177',
  starryPeaks: '1519681393784-d120267933ba',
  snowPeak: '1454496522488-7a8e488e8606',
  rangeSunrise: '1486870591958-9b9d0d1dda99',
  pineForest: '1441974231531-c6227db76b6e',
  forestLight: '1447752875215-b2761acb3c5d',
  meadowPeaks: '1469474968028-56623f02e42e',
  lakeHouse: '1470770841072-f978cf4d019e',
  mountainLake: '1426604966848-d7adac402bff',
  waterfall: '1433086966358-54859d0ed716',
  hikers: '1551632811-561732d1e306',
  travelLake: '1476514525535-07fb3b4ae5f1',

  // Property
  chaletPool: '1566073771259-6a8506099945',
  manor: '1464146072230-91cabc968266',
  guesthouse: '1475855581690-80accde3ae2b',
  lakeLodge: '1482192505345-5655af888cc4',
  logChalet: '1520984032042-162d526883e0',
  cabinSunset: '1542718610-a1d656d1884c',
  cabinPines: '1587061949409-02df41d5e562',
  aFrame: '1595521624992-48a59aef95e3',
  hammock: '1499696010180-025ef6e1a8f9',
  lobby: '1445019980597-93fa8acb246c',
  cabinWoods: '1449158743715-0a90ebb6d2d8',
  cabinSnow: '1510798831971-661eb04b3739',
  cottage: '1518780664697-55e3ad937233',
  villaLiving: '1600585154340-be6161a56a0c',
  villaInterior: '1600607687939-ce8a6c25118c',

  // Rooms
  roomDeluxe: '1582719478250-c89cae4dc85b',
  roomSuite: '1590490360182-c33d57733427',
  roomClassic: '1611892440504-42a792e24d32',
  roomBedroom: '1578683010236-d716f9a3f461',
  roomModern: '1631049307264-da0ec9d70304',
  roomBed: '1618773928121-c32242e63f39',
  roomWarm: '1596394516093-501ba68a0ba6',
  roomPillows: '1445991842772-097fea258e7b',
  roomLiving: '1522708323590-d24dbb6b0267',
  roomLounge: '1502672260266-1c1ef2d93688',
  roomBath: '1552321554-5fefe8c9ef14',
  roomFamily: '1505693416388-ac5ce068fe85',

  // Dining & wellness
  dining: '1414235077428-338989a2e8c0',
  restaurant: '1517248135467-4c7edcad34c4',
  food: '1504674900247-0877df9cc836',
  breakfast: '1533089860892-a7c6f0a88666',
  restaurantWarm: '1555396273-367ea4eb4db5',
  tea: '1495474472287-4d71bcdd2085',
  spa: '1544161515-4ab6ce6db874',
  spaStones: '1540555700478-4be289fbecef',

  // People & experiences
  sunsetGroup: '1511895426328-dc8714191300',
  friends: '1529156069898-49953e39b3ac',
  campfire: '1478131143081-80f7f84ca84d',
  nightSky: '1517824806704-9040b037703b',
}

export const photo = (key, w) => u(PHOTOS[key], w)
