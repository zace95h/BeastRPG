import { EVOLUTIONS, rollShiny } from './game-monsters';


/* ---------------- world ---------------- */


/* One seamless open world: 216x128 tiles, ten towns, no zones or loading.


   Widened from 192 so neighbouring towns sit a proper road apart at full


   size instead of being shrunk toward each other. */


export let MAP_W = 216; export let MAP_H = 128;


/* Declared up top: buildMap()/zoneAt() run during module init, before


   the REGIONS section at the bottom of this file. */


export type RegionId = 'vale' | 'astra';


export let activeRegionId: RegionId = 'vale';


export type Building = { x: number; y: number; w: number; h: number; label: string; roof: string; wall: string; kind: string };


export let BUILDINGS: Building[] = [


  { x: 8, y: 84, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 24, y: 84, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 8, y: 102, w: 5, h: 5, label: 'LAB', roof: '#7a5fa8', wall: '#f6f0ff', kind: 'lab' },


  { x: 24, y: 102, w: 5, h: 5, label: 'HOUSE', roof: '#b5651d', wall: '#fff3e0', kind: 'house' },


  { x: 10, y: 26, w: 5, h: 5, label: 'COTTAGE', roof: '#2f7a3d', wall: '#f2f9e8', kind: 'house' },


  { x: 62, y: 26, w: 4, h: 4, label: 'LAKE HUT', roof: '#2e86c9', wall: '#eef6ff', kind: 'house' },


  { x: 124, y: 44, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 142, y: 44, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 124, y: 62, w: 5, h: 5, label: 'HOUSE', roof: '#c9577b', wall: '#fff0f4', kind: 'house' },


  { x: 142, y: 62, w: 5, h: 5, label: 'HOUSE', roof: '#2e8b7a', wall: '#eafaf5', kind: 'house' },


  { x: 168, y: 97, w: 5, h: 5, label: 'HOUSE', roof: '#c93a12', wall: '#fff1e6', kind: 'house' },


  { x: 191, y: 82, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 191, y: 97, w: 5, h: 5, label: 'HOUSE', roof: '#e8795a', wall: '#fff8ee', kind: 'house' },


  { x: 170, y: 26, w: 6, h: 6, label: 'GYM 4', roof: '#2e3f8f', wall: '#eef0ff', kind: 'gymRoute4' },


  { x: 179, y: 98, w: 6, h: 6, label: 'GYM 6', roof: '#c93a12', wall: '#fff1e6', kind: 'gymRoute6' },


  { x: 168, y: 82, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 52, y: 90, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 75, y: 90, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 52, y: 105, w: 5, h: 5, label: 'HOUSE', roof: '#e8a13d', wall: '#fff8ee', kind: 'house' },


  { x: 75, y: 105, w: 5, h: 5, label: 'HOUSE', roof: '#e8a13d', wall: '#f4fbf2', kind: 'house' },


  { x: 64, y: 106, w: 5, h: 5, label: 'HOUSE', roof: '#e8a13d', wall: '#fff2f6', kind: 'house' },


  { x: 44, y: 40, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 67, y: 40, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 44, y: 55, w: 5, h: 5, label: 'HOUSE', roof: '#2e86c9', wall: '#fff8ee', kind: 'house' },


  { x: 67, y: 55, w: 5, h: 5, label: 'HOUSE', roof: '#2e86c9', wall: '#f4fbf2', kind: 'house' },


  { x: 56, y: 56, w: 5, h: 5, label: 'GYM 2', roof: '#0f5f9e', wall: '#e8f6ff', kind: 'gymRoute2' },


  { x: 16, y: 20, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 39, y: 20, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 16, y: 35, w: 5, h: 5, label: 'HOUSE', roof: '#2f7a3d', wall: '#fff8ee', kind: 'house' },


  { x: 39, y: 35, w: 5, h: 5, label: 'HOUSE', roof: '#2f7a3d', wall: '#f4fbf2', kind: 'house' },


  { x: 28, y: 36, w: 5, h: 5, label: 'GYM 1', roof: '#1f6b2e', wall: '#f2f9e8', kind: 'gymRoute1' },


  { x: 158, y: 10, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 181, y: 10, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 158, y: 25, w: 5, h: 5, label: 'HOUSE', roof: '#7ec8f7', wall: '#fff8ee', kind: 'house' },


  { x: 181, y: 25, w: 5, h: 5, label: 'HOUSE', roof: '#7ec8f7', wall: '#f4fbf2', kind: 'house' },


  { x: 170, y: 10, w: 5, h: 5, label: 'HOUSE', roof: '#7ec8f7', wall: '#fff2f6', kind: 'house' },


  { x: 122, y: 82, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 145, y: 82, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 122, y: 97, w: 5, h: 5, label: 'HOUSE', roof: '#e8795a', wall: '#fff8ee', kind: 'house' },


  { x: 145, y: 97, w: 5, h: 5, label: 'HOUSE', roof: '#e8795a', wall: '#f4fbf2', kind: 'house' },


  { x: 134, y: 98, w: 5, h: 5, label: 'GYM 7', roof: '#d95f43', wall: '#fff4ee', kind: 'gymRoute7' },


  { x: 86, y: 102, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 109, y: 102, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 86, y: 117, w: 5, h: 5, label: 'HOUSE', roof: '#d89a3d', wall: '#fff8ee', kind: 'house' },


  { x: 109, y: 117, w: 5, h: 5, label: 'HOUSE', roof: '#d89a3d', wall: '#f4fbf2', kind: 'house' },


  { x: 98, y: 118, w: 5, h: 5, label: 'GYM 8', roof: '#b97a24', wall: '#fff8ee', kind: 'gymRoute8' },


  { x: 152, y: 52, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },


  { x: 175, y: 52, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 152, y: 67, w: 5, h: 5, label: 'HOUSE', roof: '#7a5fa8', wall: '#fff8ee', kind: 'house' },


  { x: 175, y: 67, w: 5, h: 5, label: 'HOUSE', roof: '#7a5fa8', wall: '#f4fbf2', kind: 'house' },


  { x: 164, y: 68, w: 5, h: 5, label: 'GYM 5', roof: '#5b3f8f', wall: '#f6f0ff', kind: 'gymRoute5' },


  { x: 126, y: 14, w: 5, h: 5, label: 'HEAL CENTER', roof: '#d92c1a', wall: '#fff6e8', kind: 'heal' },


  { x: 149, y: 14, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },


  { x: 126, y: 29, w: 5, h: 5, label: 'HOUSE', roof: '#3d6ac9', wall: '#fff8ee', kind: 'house' },


  { x: 149, y: 29, w: 5, h: 5, label: 'HOUSE', roof: '#3d6ac9', wall: '#f4fbf2', kind: 'house' },


  { x: 138, y: 30, w: 5, h: 5, label: 'GYM 3', roof: '#274b9e', wall: '#eef0ff', kind: 'gymRoute3' },


];


/* Town shrine centres (starter Bramblevale excluded). Buildings in these


   towns face their shrine; Dunehaven faces the empty portal shrine. */


export let TOWN_SHRINE_CENTERS = [


  { x: 30, y: 30 }, { x: 58, y: 50 }, { x: 140, y: 24 }, { x: 172, y: 20 },


  { x: 136, y: 56 }, { x: 166, y: 62 }, { x: 136, y: 92 }, { x: 66, y: 100 },


  { x: 100, y: 112 }, { x: 182, y: 92 },


];


/* Door direction toward the town shrine: 0 south, 1 north, 2 east, 3 west.


    -1 = no shrine town nearby, keep the default south door. */


export function buildingFacing(b: Building): number {


  const cx = b.x + b.w / 2; const cy = b.y + b.h / 2;


  let best: { x: number; y: number } | null = null; let bd = 20;


  for (const c of TOWN_SHRINE_CENTERS) {


    const d = Math.hypot(cx - c.x, cy - c.y);


    if (d < bd) { bd = d; best = c; }


  }


  if (!best) return -1;


  const dx = best.x - cx; const dy = best.y - cy;


  if (Math.abs(dy) >= Math.abs(dx)) return dy > 0 ? 0 : 1;


  return dx > 0 ? 2 : 3;


}


export const doorFront = (b: Building) => {


  const cx = b.x + b.w / 2; const cy = b.y + b.h / 2;


  switch (buildingFacing(b)) {


    case 1: return { x: cx, y: b.y - 0.45 };


    case 2: return { x: b.x + b.w + 0.45, y: cy };


    case 3: return { x: b.x - 0.45, y: cy };


    default: return { x: cx, y: b.y + b.h + 0.45 };


  }


};


export let SIGNS: Record<string, string> = {


  '36,92': 'Bramblevale Town — heal center and shop north of the road, lab and houses south. The gym road runs north through Whisperwood to Gym 1 in Verdant Hollow. Badge gates guard each region beyond!',


  '42,92': 'Sunpetal Fields — wild monsters rustle in the tall grass. The lake road branches north; Cinder Hills lie far east.',


  '24,36': 'Whisperwood Forest — Caphopper and Astrhoot hide in the clearings. East road leads to Mirror Lake.',


  '66,36': 'Mirror Lake — cross the long bridge east to Pebblebrook Crossing. Fishing: rod from the shop, cast from the shore. Legend says Pelagorath rarely takes the bait in the deep water.',


  '122,36': 'Pebblebrook Crossing ahead — no heal center or shop, just the Chronowl shrine. North road climbs to Stormreach.',


  '196,34': 'Frostpeak Village — Gym 4, Captain Marisol, team level 39-44, in the gym at the south of town. Win her Summit Badge to open Crystalford.',


  '162,92': 'Cinder Hills — rocky ground and tougher monsters, with evolved and final forms in the spawn mix. Legend says a golden phoenix, Solarix, circles the sun-baked rocks.',


  '180,90': 'Emberfall Basin — heal center west, shop east, shrine in the plaza. Gym Leader Pyra waits in Gym 6 south; her team is level 52-58. Win her Emberfall Badge to open Coral Bay!',


  '100,92': 'River bridge — Mirror Lake drains south past Sunpetal Fields. Mind the Caphopper in the reeds.',


  '58,42': 'Mirrorport — heal center and shop in the plaza. Follow the cobble roads to the next town.',


  '30,22': 'Verdant Hollow — heal center and shop in the plaza. Follow the cobble roads to the next town.',


  '172,16': 'Frostpeak Village — heal center and shop in the plaza. Follow the cobble roads to the next town.',


  '136,84': 'Coral Bay Town — heal center and shop in the plaza. Follow the cobble roads to the next town.',


  '100,104': 'Dunehaven — heal center and shop in the plaza. Follow the cobble roads to the next town.',


  '166,54': 'Crystalford — heal center and shop in the plaza. Follow the cobble roads to the next town.',


  '140,16': 'Stormreach Town — heal center and shop in the plaza. Follow the cobble roads to the next town.',


};


export let LAMPS = [[176, 86], [188, 98], [18, 92], [34, 92], [48, 92], [68, 92], [68, 42], [122, 42], [140, 54], [158, 28], [140, 92], [180, 34], [24, 60], [134, 66], [60, 94], [72, 104], [52, 44], [64, 54], [24, 24], [36, 34], [166, 14], [178, 24], [130, 86], [142, 96], [94, 106], [106, 116], [160, 56], [172, 66], [134, 18], [146, 28]] as const;


export let FLOWERBEDS = [[170, 90], [6, 98], [36, 98], [52, 98], [154, 58], [168, 34], [116, 98], [68, 44], [128, 58]] as const;


export let FOUNTAIN = { x: 21, y: 101 };


/* ---- legendary shrines: one altar at the centre of each town


   between the starter town and the last town ---- */


export type Shrine = { speciesId: string; x: number; y: number; level: number; color: string; hint: string; lore: string; dormant?: boolean; requiresArchon?: boolean };


export let SHRINES: Shrine[] = [


  { speciesId: 'sakuriel', x: 30, y: 30, level: 48, color: '#f29bb4', hint: 'Centre of Verdant Hollow', lore: 'Blossoms drift down around this altar all year round, and the moss is soft as a garden bed. The whole town was built facing it.' },


  { speciesId: 'aurorune', x: 58, y: 50, level: 50, color: '#7ec8f7', hint: 'Centre of Mirrorport', lore: 'Frost feathers the altar in every season, and the lake mist shimmers green and violet above it.' },


  { speciesId: 'voltris', x: 140, y: 24, level: 45, color: '#a8ecff', hint: 'Centre of Stormreach Town', lore: 'Scorch marks spiral around this altar. Thunder rumbles here even under a clear sky — Voltris also roams the route grass.' },


  { speciesId: 'solmira', x: 172, y: 20, level: 55, color: '#ffd54d', hint: 'Centre of Frostpeak Village', lore: 'Dawn light pools on this altar even at midnight. Carvings show a white-gold dragon ringed by halos, judging all who climb this high.' },


  { speciesId: 'chronowl', x: 136, y: 56, level: 51, color: '#e8c87a', hint: 'Pebblebrook Crossing', lore: 'A ticking echoes from inside this altar, exactly one minute ahead of every clock that ever stood at Pebblebrook.' },


  { speciesId: 'terrathos', x: 166, y: 62, level: 52, color: '#7ee2c0', hint: 'Centre of Crystalford', lore: 'Runes glow faintly in the cracked stone. Miners swear the whole hill beneath Crystalford breathes in its sleep.' },


  { speciesId: 'nyxalor', x: 136, y: 92, level: 54, color: '#b388eb', hint: 'Centre of Coral Bay Town', lore: 'The sea goes quiet around this altar and the stars look wrong overhead. Something vast coils in the dark between them.' },


  { speciesId: 'pyrovex', x: 182, y: 92, level: 53, color: '#ff8a5c', hint: 'Centre of Emberfall Basin', lore: 'The altar stone is warm to the touch and veined with cooling magma. The whole town was built facing it.' },


];


/* Empty shrine in the last town: no legendary sleeps here. Reserved as


   the future teleport to a new region and map. */


export let PORTAL_SHRINE = { x: 100, y: 112, color: '#c9b8ff' };


/* ---- bigger map: whole town clusters moved out into the new space ----


   Towns keep their full 34x26 footprint; the roads between them got


   longer instead. Spawn zones/pools are unchanged, only relocated with


   their town. oldPosShift migrates pre-expansion save positions. */


export const TOWN_MOVES = [


  { cx: 58, cy: 50, dx: 0, dy: 14 },    // Mirrorport south, away from Verdant Hollow


  { cx: 172, cy: 20, dx: 24, dy: 0 },   // Frostpeak east, away from Stormreach


  { cx: 166, cy: 62, dx: 16, dy: -6 },   // Crystalford east, away from Pebblebrook


  { cx: 136, cy: 92, dx: 10, dy: 18 },   // Coral Bay south-east, clear of Emberfall


  { cx: 100, cy: 112, dx: 2, dy: 2 },   // Dunehaven east, away from Sunpetal


  { cx: 30, cy: 30, dx: -6, dy: -6 },   // Verdant Hollow NW, away from Mirrorport


  { cx: 140, cy: 24, dx: -6, dy: -6 },  // Stormreach NW, away from Frostpeak/Pebblebrook


  { cx: 66, cy: 100, dx: -6, dy: 0 },   // Sunpetal west, away from Dunehaven


  { cx: 136, cy: 56, dx: -6, dy: 0 },   // Pebblebrook west, away from Crystalford


  { cx: 182, cy: 92, dx: 4, dy: 6 },    // Emberfall SE, away from Crystalford/Coral Bay


];


export function oldPosShift(x: number, y: number): { x: number; y: number } {


  for (const m of TOWN_MOVES) if (Math.hypot(x - m.cx, y - m.cy) < 20) return { x: x + m.dx, y: y + m.dy };


  return { x, y };


}


const shiftPt = (p: { x: number; y: number }) => { const q = oldPosShift(p.x, p.y); p.x = q.x; p.y = q.y; };


BUILDINGS.forEach((b) => { const q = oldPosShift(b.x + b.w / 2, b.y + b.h / 2); b.x += q.x - (b.x + b.w / 2); b.y += q.y - (b.y + b.h / 2); });


TOWN_SHRINE_CENTERS.forEach(shiftPt);


SHRINES.forEach(shiftPt);


shiftPt(PORTAL_SHRINE);


for (const k of Object.keys(SIGNS)) {

  const [sx, sy] = k.split(',').map(Number); const q = oldPosShift(sx, sy);

  if (q.x !== sx || q.y !== sy) { SIGNS[q.x + ',' + q.y] = SIGNS[k]; delete SIGNS[k]; }

}

(LAMPS as unknown as number[][]).forEach((p) => { const q = oldPosShift(p[0], p[1]); p[0] = q.x; p[1] = q.y; });

(FLOWERBEDS as unknown as number[][]).forEach((p) => { const q = oldPosShift(p[0], p[1]); p[0] = q.x; p[1] = q.y; });

/* ---- feature63 layout: Sunpetal + Pebblebrook removed as towns ----

   Remaining nine settlements spread evenly. Sunpetal Fields and

   Pebblebrook Crossing are wilderness routes: no buildings, no heal,

   no shop, no rest stop. Chronowl's shrine stays at the Crossing. */

export const VALE_TOWN_CENTERS: Record<string, { x: number; y: number }> = {

  'Bramblevale Town': { x: 24, y: 98 }, 'Verdant Hollow': { x: 28, y: 28 },

  'Mirrorport': { x: 62, y: 58 }, 'Stormreach Town': { x: 118, y: 24 },

  'Frostpeak Village': { x: 188, y: 24 }, 'Crystalford': { x: 168, y: 58 },

  'Emberfall Basin': { x: 190, y: 90 }, 'Coral Bay Town': { x: 136, y: 104 },

  'Dunehaven': { x: 80, y: 106 },

};

const VALE_TOWN_MOVES = [

  { cx: 21, cy: 94, dx: 3, dy: 4 }, { cx: 24, cy: 24, dx: 4, dy: 4 },

  { cx: 58, cy: 64, dx: 4, dy: -6 }, { cx: 134, cy: 18, dx: -16, dy: 6 },

  { cx: 196, cy: 20, dx: -8, dy: 4 }, { cx: 182, cy: 56, dx: -14, dy: 2 },

  { cx: 186, cy: 98, dx: 4, dy: -8 }, { cx: 146, cy: 110, dx: -10, dy: -6 },

  { cx: 102, cy: 114, dx: -22, dy: -8 },

];

const inOldRemovedTown = (x: number, y: number) =>

  (x >= 43 && x < 77 && y >= 87 && y < 113) || (x >= 113 && x < 147 && y >= 43 && y < 69);

export function valeLayoutShift(x: number, y: number): { x: number; y: number } {

  let best: typeof VALE_TOWN_MOVES[number] | null = null; let bd = 20;

  for (const m of VALE_TOWN_MOVES) { const d = Math.hypot(x - m.cx, y - m.cy); if (d < bd) { bd = d; best = m; } }

  return best ? { x: x + best.dx, y: y + best.dy } : { x, y };

}

/* Migrate a saved Vale position from the old layout (worldVersion <=3). */

export function migrateValePos(x: number, y: number): { x: number; y: number } {

  if (x >= 43 && x < 77 && y >= 87 && y < 113) return { x: 52.5, y: 98.5 };   // Sunpetal -> Fields road

  if (x >= 113 && x < 147 && y >= 43 && y < 69) return { x: 132.5, y: 58.5 }; // Pebblebrook -> Crossing road

  return valeLayoutShift(x, y);

}

BUILDINGS = BUILDINGS.filter((b) => !inOldRemovedTown(b.x + b.w / 2, b.y + b.h / 2));

BUILDINGS.forEach((b) => { const q = valeLayoutShift(b.x + b.w / 2, b.y + b.h / 2); b.x += q.x - (b.x + b.w / 2); b.y += q.y - (b.y + b.h / 2); });

BUILDINGS.forEach((b) => { if (b.label === 'COTTAGE') { b.x = 14; b.y = 25; } });

TOWN_SHRINE_CENTERS = TOWN_SHRINE_CENTERS.filter((c) => !inOldRemovedTown(c.x, c.y));

TOWN_SHRINE_CENTERS.forEach((c) => { const q = valeLayoutShift(c.x, c.y); c.x = q.x; c.y = q.y; });

SHRINES.forEach((sh) => {

  if (sh.speciesId === 'chronowl') { sh.x = 130; sh.y = 56; sh.hint = 'Pebblebrook Crossing'; return; }

  const q = valeLayoutShift(sh.x, sh.y); sh.x = q.x; sh.y = q.y;

});

{ const q = valeLayoutShift(PORTAL_SHRINE.x, PORTAL_SHRINE.y); PORTAL_SHRINE.x = q.x; PORTAL_SHRINE.y = q.y; }

{ const q = valeLayoutShift(FOUNTAIN.x, FOUNTAIN.y); FOUNTAIN.x = q.x; FOUNTAIN.y = q.y; }

for (const k of Object.keys(SIGNS)) {

  const [sx, sy] = k.split(',').map(Number);

  if (inOldRemovedTown(sx, sy)) { delete SIGNS[k]; continue; }

  const q = valeLayoutShift(sx, sy);

  if (q.x !== sx || q.y !== sy) { SIGNS[q.x + ',' + q.y] = SIGNS[k]; delete SIGNS[k]; }

}

LAMPS = (LAMPS as unknown as number[][]).filter(([x, y]) => !inOldRemovedTown(x, y)).map(([x, y]) => { const q = valeLayoutShift(x, y); return [q.x, q.y]; });

FLOWERBEDS = (FLOWERBEDS as unknown as number[][]).filter(([x, y]) => !inOldRemovedTown(x, y)).map(([x, y]) => { const q = valeLayoutShift(x, y); return [q.x, q.y]; }) as typeof FLOWERBEDS;

SIGNS['44,96'] = 'Sunpetal Fields — flower meadows and tall grass. Bramblevale west, Mirrorport north, Dunehaven east (badge gate). No town here: heal before you set out!';

SIGNS['124,52'] = 'Pebblebrook Crossing — bridge east from Mirror Lake. Stormreach north, Crystalford east, Cinder Hills south. No town here: the Chronowl shrine watches the crossing.';

export const shrineOf = (speciesId: string) => SHRINES.find((s) => s.speciesId === speciesId);


/* Areas are just coordinate regions of the one map — walking between them is seamless. */

export function zoneAt(x: number, y: number): string {

  if (activeRegionId === 'astra') return astraZoneAt(x, y);

  for (const [name, c] of Object.entries(VALE_TOWN_CENTERS)) {

    if (x >= c.x - 17 && x < c.x + 17 && y >= c.y - 13 && y < c.y + 13) return name;

  }

  if (x >= 150 && y < 45) return 'Summit Gym Grounds';

  if (x >= 96 && x < 162 && y >= 37 && y < 72) return 'Pebblebrook Crossing';

  if (x >= 158 && y >= 72) return 'Emberfall Basin';

  if (x >= 104 && y >= 72) return 'Cinder Hills';

  if (x >= 38 && y >= 72) return 'Sunpetal Fields';

  if (x >= 56 && y < 72) return 'Mirror Lake';

  if (x < 56 && y < 72) return 'Whisperwood Forest';

  return 'Bramblevale Town';

}

/* Town cores: wild roamers never spawn or wander inside these. */

export function isTownTile(x: number, y: number): boolean {

  if (activeRegionId === 'astra') return ASTRA_TOWNS.some((t) => x >= t.cx - 17 && x < t.cx + 17 && y >= t.cy - 13 && y < t.cy + 13);

  return Object.values(VALE_TOWN_CENTERS).some((c) => x >= c.x - 17 && x < c.x + 17 && y >= c.y - 13 && y < c.y + 13);

}

/* Badge gates: the linear gym route. Each region beyond the start

   opens when the previous gym badge is won; with all 8 badges the

   whole map is open. Flag names are the original per-gym save flags

   (badge = Marisol/Summit), so existing saves keep their badges.

   Route: 1 Verdant(badge4) -> 2 Mirrorport(badge3) -> 3 Stormreach(badge8)

   -> 4 Summit(badge) -> 5 Crystalford(badge7) -> 6 Emberfall(badge2)

   -> 7 Coral Bay(badge5) -> 8 Dunehaven(badge6). */

export let ZONE_LOCKS: Record<string, { flag: string; flags?: string[]; minSeals?: number; badgeName: string; gymLabel: string }> = {

  'Mirror Lake': { flag: 'badge4', badgeName: 'Verdant Badge', gymLabel: 'Gym 1 · Sylva in Verdant Hollow' },

  'Mirrorport': { flag: 'badge4', badgeName: 'Verdant Badge', gymLabel: 'Gym 1 · Sylva in Verdant Hollow' },

  'Pebblebrook Crossing': { flag: 'badge3', badgeName: 'Mirror Badge', gymLabel: 'Gym 2 · Marina in Mirrorport' },

  'Stormreach Town': { flag: 'badge3', badgeName: 'Mirror Badge', gymLabel: 'Gym 2 · Marina in Mirrorport' },

  'Frostpeak Village': { flag: 'badge8', badgeName: 'Storm Badge', gymLabel: 'Gym 3 · Volta in Stormreach' },

  'Summit Gym Grounds': { flag: 'badge8', badgeName: 'Storm Badge', gymLabel: 'Gym 3 · Volta in Stormreach' },

  'Crystalford': { flag: 'badge', badgeName: 'Summit Badge', gymLabel: 'Gym 4 · Marisol at the Summit' },

  'Cinder Hills': { flag: 'badge7', badgeName: 'Crystal Badge', gymLabel: 'Gym 5 · Vesper in Crystalford' },

  'Emberfall Basin': { flag: 'badge7', badgeName: 'Crystal Badge', gymLabel: 'Gym 5 · Vesper in Crystalford' },

  'Coral Bay Town': { flag: 'badge2', badgeName: 'Emberfall Badge', gymLabel: 'Gym 6 · Pyra in Emberfall Basin' },

  'Dunehaven': { flag: 'badge5', badgeName: 'Coral Badge', gymLabel: 'Gym 7 · Nami in Coral Bay' },

};

export function zoneUnlocked(zone: string, flags: Record<string, boolean>, badge: boolean, isAdmin = false) {

  if (isAdmin) return true;

  const lock = ZONE_LOCKS[zone];

  if (!lock) return true;

  if (lock.minSeals != null) return astraSealCount(flags) >= lock.minSeals;

  if (lock.flags) return lock.flags.every((f) => !!flags[f]);

  return lock.flag === 'badge' ? !!badge : !!flags[lock.flag];

}

/* Astra Reach Warden seals: two branches from Lumenfall, gated by seal

   COUNT, not branch order. Prismere and Cindervault open at 0 seals;

   Verdigris Hollow and Galewatch (and their wilds) open at 1 seal, in

   either order; Frostveil and Umbrafen open at 3 seals; the Citadel

   needs all six. Admin bypasses unless player view is on (App). */

export const WARDEN_FLAGS = ['warden_prismere', 'warden_cindervault', 'warden_verdigris', 'warden_galewatch', 'warden_frostveil', 'warden_umbrafen'];

export const astraSealCount = (flags: Record<string, boolean>) => WARDEN_FLAGS.filter((f) => flags[f]).length;

/* Seal-scaled wild level bands (fresh-adventure curve mirroring the Vale).

   Index = seals held; unbeaten areas use the current band, beaten areas

   freeze at the band recorded in flags when their Warden fell

   (sealband_<town> numeric flags are stored separately by the battle code

   via frozenBand below). Lumenfall is fixed 5-8. */

export const SEAL_BANDS: [number, number][] = [[6, 10], [13, 17], [21, 25], [27, 31], [33, 37], [39, 43], [45, 49]];


/* Warden teams: full pool of 8 per Warden; battle size grows with every

   seal held: 3,4,5,6,7,8, so the sixth Warden fields a full party of 8.

   Levels follow the challenger's seal count so either branch order stays

   fair. Ace last. */

export const WARDENS: Record<string, { flag: string; name: string; title: string; size: number; team: string[]; line: string; seal: string }> = {

  Prismere: { flag: 'warden_prismere', name: 'Warden Ondine', title: 'Warden of Prismere', size: 8, team: ['lunajell', 'prislet', 'glimfaun', 'crystotter', 'tideveil', 'mareluna', 'selenotl', 'prismotter'], seal: "Prismere Warden's Seal", line: 'Ondine: "The lake shows you as you are. Let us see if you like the reflection!"' },

  Cindervault: { flag: 'warden_cindervault', name: 'Warden Branka', title: 'Warden of Cindervault', size: 8, team: ['cindbug', 'embertle', 'forgebeetle', 'magmatle', 'anvilisk', 'embermane', 'heliorion', 'vaultortoise'], seal: "Cindervault Warden's Seal", line: 'Branka: "Everything here was forged under pressure. So will you be!"' },

  'Verdigris Hollow': { flag: 'warden_verdigris', name: 'Warden Sylven', title: 'Warden of Verdigris Hollow', size: 8, team: ['verdlet', 'sproutail', 'peavine', 'patinolem', 'glowstag', 'patinacock', 'radiantler', 'verdigrarch'], seal: "Verdigris Warden's Seal", line: 'Sylven: "Copper remembers every star that fell here. Make yours worth remembering!"' },

  Galewatch: { flag: 'warden_galewatch', name: 'Warden Zephyrine', title: 'Warden of Galewatch', size: 8, team: ['zephlet', 'breezray', 'kitely', 'galewing', 'galestrel', 'novawing', 'astralark', 'stratoray'], seal: "Galewatch Warden's Seal", line: 'Zephyrine: "Hold onto your hat, trainer. The cliffs do not forgive!"' },

  Frostveil: { flag: 'warden_frostveil', name: 'Warden Boreas', title: 'Warden of Frostveil', size: 8, team: ['rimekit', 'glacub', 'rimelune', 'tidelotl', 'snowpard', 'boreavix', 'auroraempress', 'noctipard'], seal: "Frostveil Warden's Seal", line: 'Boreas: "The aurora has watched a thousand challengers freeze. Warm up!"' },

  Umbrafen: { flag: 'warden_umbrafen', name: 'Warden Morvain', title: 'Warden of Umbrafen', size: 8, team: ['shadlet', 'shroomlet', 'neblet', 'umbraeel', 'fungoad', 'mycelord', 'galaxopod', 'abyssombra'], seal: "Umbrafen Warden's Seal", line: 'Morvain: "The marsh glows so you can see what is coming. It will not help!"' },

};

export const ARCHON_TEAM = ['novlet', 'astralancer', 'cometdrake', 'heliorion', 'selenotl', 'celestiknight', 'astralagon', 'citadarch'];

export const ASTRA_LEGENDARIES = [

  { id: 'aurorath', town: 'Frostveil', level: 50 },

  { id: 'eclipsara', town: 'Umbrafen', level: 50 },

  { id: 'astralsteed', town: 'Astral Citadel', level: 55 },

];

export const ASTRA_AREA_WARDEN: Record<string, string> = {

  Prismere: 'warden_prismere', 'Prismere Shore': 'warden_prismere',

  Cindervault: 'warden_cindervault', 'Cindervault Depths': 'warden_cindervault',

  'Verdigris Hollow': 'warden_verdigris', 'Verdigris Wilds': 'warden_verdigris',

  Galewatch: 'warden_galewatch', 'Galewatch Cliffs': 'warden_galewatch',

  Frostveil: 'warden_frostveil', 'Frostveil Expanse': 'warden_frostveil',

  Umbrafen: 'warden_umbrafen', 'Umbrafen Marsh': 'warden_umbrafen',

};

export function astraWildBand(zone: string, flags: Record<string, boolean>): [number, number] | null {

  if (activeRegionId !== 'astra') return null;

  if (zone === 'Lumenfall' || zone === 'Lumenfall Fields') return [5, 8];

  if (zone === 'Astral Citadel' || zone === 'Citadel Approach') return SEAL_BANDS[6];

  const warden = ASTRA_AREA_WARDEN[zone];

  if (warden && flags[warden]) {

    const frozen = (flags as any)[`sealband_${warden}`];

    if (typeof frozen === 'number') return SEAL_BANDS[Math.min(6, frozen)];

  }

  return SEAL_BANDS[Math.min(6, astraSealCount(flags))];

}

export const ASTRA_ZONE_LOCKS: typeof ZONE_LOCKS = {

  'Verdigris Hollow': { flag: 'warden_prismere', minSeals: 1, badgeName: '1 Warden Seal', gymLabel: 'any one Warden of the Astra Reach' },

  'Verdigris Wilds': { flag: 'warden_prismere', minSeals: 1, badgeName: '1 Warden Seal', gymLabel: 'any one Warden of the Astra Reach' },

  'Galewatch': { flag: 'warden_cindervault', minSeals: 1, badgeName: '1 Warden Seal', gymLabel: 'any one Warden of the Astra Reach' },

  'Galewatch Cliffs': { flag: 'warden_cindervault', minSeals: 1, badgeName: '1 Warden Seal', gymLabel: 'any one Warden of the Astra Reach' },

  'Frostveil': { flag: 'warden_verdigris', minSeals: 3, badgeName: '3 Warden Seals', gymLabel: 'any three Wardens of the Astra Reach' },

  'Frostveil Expanse': { flag: 'warden_verdigris', minSeals: 3, badgeName: '3 Warden Seals', gymLabel: 'any three Wardens of the Astra Reach' },

  'Umbrafen': { flag: 'warden_galewatch', minSeals: 3, badgeName: '3 Warden Seals', gymLabel: 'any three Wardens of the Astra Reach' },

  'Umbrafen Marsh': { flag: 'warden_galewatch', minSeals: 3, badgeName: '3 Warden Seals', gymLabel: 'any three Wardens of the Astra Reach' },

  'Astral Citadel': { flag: 'warden_frostveil', flags: WARDEN_FLAGS, minSeals: 6, badgeName: 'all six Warden Seals', gymLabel: 'every Warden of the Astra Reach' },

  'Citadel Approach': { flag: 'warden_frostveil', flags: WARDEN_FLAGS, minSeals: 6, badgeName: 'all six Warden Seals', gymLabel: 'every Warden of the Astra Reach' },

};

export let ALL_ZONES = ['Mirrorport', 'Verdant Hollow', 'Frostpeak Village', 'Coral Bay Town', 'Dunehaven', 'Crystalford', 'Stormreach Town', 'Bramblevale Town', 'Emberfall Basin', 'Sunpetal Fields', 'Whisperwood Forest', 'Mirror Lake', 'Pebblebrook Crossing', 'Cinder Hills', 'Summit Gym Grounds'];


/* Day/night + weather: weather rotates every 3 game hours on a fixed


   daily pattern (1 game minute = 1 real second, full day = 24 min).


   Night is 18:00-06:00. Both change wild spawn pools. */


export type Weather = 'Sunny' | 'Rain' | 'Storm' | 'Fog' | 'Snow';


export const WEATHER_PATTERN: Weather[] = ['Fog', 'Sunny', 'Sunny', 'Rain', 'Sunny', 'Storm', 'Snow', 'Rain'];


export const weatherAtMinute = (min: number): Weather => WEATHER_PATTERN[Math.floor(((min % 1440) + 1440) % 1440 / 180)];


export const isNightMinute = (min: number) => { const h = Math.floor(min / 60) % 24; return h >= 18 || h < 6; };


export const WEATHER_ICON: Record<Weather, string> = { Sunny: '☀️', Rain: '🌧️', Storm: '⛈️', Fog: '🌫️', Snow: '❄️' };


export let NIGHT_POOL = ['astrhoot', 'noctivane', 'caphopper'];


export let WEATHER_POOLS: Partial<Record<Weather, string[]>> = {


  Rain: ['lagoonix', 'shellume', 'chillipen'],


  Storm: ['nimbwool', 'astrhoot', 'noctivane'],


  Fog: ['astrhoot', 'noctivane', 'petalume'],


  Snow: ['chillipen', 'crystafawn', 'shellume'],


};


export let ZONE_FLAG: Record<string, string> = {


  'Sunpetal Fields': 'visited_sunpetal',


  'Mirrorport': 'visited_mirrorport',


  'Verdant Hollow': 'visited_verdant',


  'Frostpeak Village': 'visited_frostpeak',


  'Coral Bay Town': 'visited_coral',


  'Dunehaven': 'visited_dunehaven',


  'Crystalford': 'visited_crystalford',


  'Stormreach Town': 'visited_stormreach',


  'Bramblevale Town': 'visited_town',


    'Whisperwood Forest': 'visited_forest',


  'Mirror Lake': 'visited_lake',


  'Pebblebrook Crossing': 'visited_village',


  'Cinder Hills': 'visited_hills',


  'Summit Gym Grounds': 'visited_gymgrounds',


  'Emberfall Basin': 'visited_basin',


};


/* Spawn design (feature5): every location has exactly 3 exclusive


   evolution lines found nowhere else, plus shared lines from a common


   pool of 17. Stage 2/final pools only contain lines present in that


   location, so exclusivity holds at every stage. */


export let ENCOUNTERS: Record<string, { pool: string[]; min: number; max: number }> = {


  'Sunpetal Fields': { pool: ['thornowl', 'mossdeer', 'leafdragon', 'gustrel2', 'petalfaun', 'glowworm', 'petalume', 'nimbwool', 'caphopper', 'sproutodon', 'voltpup', 'pebblepaw', 'cindervix', 'chillipen'], min: 4, max: 8 },


  'Mirrorport': { pool: ['coralcat', 'bubblefrog', 'kelpling', 'lagoonix', 'shellume', 'chillipen', 'petalume', 'nimbwool'], min: 15, max: 19 },


  'Verdant Hollow': { pool: ['acornimp', 'thornmouse', 'shadefox', 'caphopper', 'astrhoot', 'noctivane', 'sproutodon', 'petalume'], min: 9, max: 13 },


  'Frostpeak Village': { pool: ['frostfox', 'frostmoth', 'iciclemole', 'snowcub', 'chillipen', 'crystafawn', 'astrhoot', 'noctivane'], min: 27, max: 31 },


  'Coral Bay Town': { pool: ['brinecrab', 'tidepup', 'coralpup', 'lagoonix', 'shellume', 'chillipen', 'petalume', 'voltpup'], min: 47, max: 51 },


  'Dunehaven': { pool: ['dunepup', 'boulderpup', 'cinderpup', 'pebblepaw', 'alloyhorn', 'magmaclaw', 'solcub', 'cindervix'], min: 54, max: 58 },


  'Crystalford': { pool: ['crystalbat', 'stonebird', 'shadepup', 'crystafawn', 'snowcub', 'astrhoot', 'noctivane', 'sproutodon'], min: 34, max: 38 },


  'Stormreach Town': { pool: ['voltmouse', 'sparkfin', 'gustpup', 'voltpup', 'nimbwool', 'petalume', 'astrhoot', 'cindervix'], min: 22, max: 26 },


  'Bramblevale Town': { pool: ['bramblekit', 'pollenbee', 'voltmole2', 'petalume', 'nimbwool', 'caphopper', 'sproutodon', 'voltpup'], min: 3, max: 5 },


  'Whisperwood Forest': { pool: ['duskmoth2', 'duskbat', 'voidkit', 'caphopper', 'astrhoot', 'noctivane', 'petalume', 'sproutodon'], min: 7, max: 11 },


  'Mirror Lake': { pool: ['puddleimp', 'dewdrop', 'mistkit', 'caphopper', 'lagoonix', 'shellume', 'chillipen', 'petalume'], min: 14, max: 18 },


  'Pebblebrook Crossing': { pool: ['pebbletoad', 'sparknewt', 'gustfinch', 'nimbwool', 'petalume', 'astrhoot', 'pebblepaw', 'lagoonix', 'shellume'], min: 20, max: 24 },


  'Cinder Hills': { pool: ['magmoth', 'embermole', 'embernewt', 'magmaclaw', 'alloyhorn', 'pebblepaw', 'solcub', 'nimbwool', 'cindervix'], min: 39, max: 43 },


  'Summit Gym Grounds': { pool: ['frosthare', 'aurorakit', 'umbralisk', 'crystafawn', 'chillipen', 'noctivane', 'solcub', 'alloyhorn', 'snowcub'], min: 28, max: 32 },


  'Emberfall Basin': { pool: ['emberbat', 'emberfin', 'cindercat', 'magmaclaw', 'solcub', 'alloyhorn', 'cindervix', 'pebblepaw', 'noctivane'], min: 41, max: 45 },


};


/* ---- wild spawn weighting: Base 60% : Stage 2 30% : Final form 9% : Legendary 1% ----


   One weighted roll per grass encounter, partitioned by stage so the


   probabilities always sum to 100%. Where all three stages are eligible


   with the 1% legendary slice that is exactly 60 / 30 / 9 / 1.


   Base forms spawn everywhere, stage 2 forms from Sunpetal Fields onward,


   and starter final forms from the mid areas (Whisperwood / Mirror Lake)


   onward, always habitat-matched. Where a stage is not eligible its


   weight is dropped and the remaining weights renormalize proportionally


   (e.g. base + stage 2 only = 60:30 = 66.7% / 33.3%; town is base only).


   Legendaries are unchanged: their existing 1% slice in Mirror Lake and


   the Cinder Hills is carved out of the same single roll, and the stage


   weights split the remaining 99%. */


export type RarityTier = 'base' | 'stage2' | 'final' | 'legendary';


export let STAGE2_POOLS: Record<string, string[]> = {


  'Sunpetal Fields': ['cycloferret', 'rosecentaur', 'lumenmoth', 'elderowl', 'elderstag', 'verdantwyrm', 'voltiram', 'granipaw', 'rosalume', 'myceliking', 'pyrovix', 'glacialier', 'verdanodon', 'stormhound'],


  'Whisperwood Forest': ['umbramoth', 'echovampire', 'voidpanther', 'myceliking', 'cosmihoot', 'umbrivane', 'rosalume', 'verdanodon'],


  'Verdant Hollow': ['oakwarden', 'briarhog', 'nightkitsune', 'myceliking', 'cosmihoot', 'umbrivane', 'verdanodon', 'rosalume'],


  'Mirror Lake': ['mirephantasm', 'dewserpent', 'mistlynx', 'myceliking', 'lagoonaga', 'tidellume', 'glacialier', 'rosalume'],


  'Mirrorport': ['reeflynx', 'foamprince', 'kelpleviathan', 'lagoonaga', 'tidellume', 'glacialier', 'rosalume', 'voltiram'],


  'Pebblebrook Crossing': ['boulderback', 'galvanewt', 'stormpetrel', 'voltiram', 'rosalume', 'cosmihoot', 'granipaw', 'lagoonaga', 'tidellume'],


  'Stormreach Town': ['thunderrat', 'galvashark', 'cyclonewolf', 'stormhound', 'voltiram', 'rosalume', 'cosmihoot', 'pyrovix'],


  'Frostpeak Village': ['aurorafox', 'auroramoth', 'permafrost', 'glacierbear', 'glacialier', 'prismastag', 'cosmihoot', 'umbrivane'],


  'Summit Gym Grounds': ['blizzabbit', 'aurorawolf', 'voidbasilisk', 'prismastag', 'glacialier', 'umbrivane', 'solmane', 'aegihorn', 'glacierbear'],


  'Crystalford': ['prismabat', 'granitehawk', 'nightfang', 'prismastag', 'glacierbear', 'cosmihoot', 'umbrivane', 'verdanodon'],


  'Cinder Hills': ['volcanomoth', 'calderamole', 'magmasalamander', 'erupticlaw', 'aegihorn', 'granipaw', 'solmane', 'voltiram', 'pyrovix'],


  'Emberfall Basin': ['pyrebat', 'phoenixkoi', 'pyropanther', 'erupticlaw', 'solmane', 'aegihorn', 'pyrovix', 'granipaw', 'umbrivane'],


  'Coral Bay Town': ['tideclaws', 'tsunamihound', 'reefhound', 'lagoonaga', 'tidellume', 'glacialier', 'rosalume', 'stormhound'],


  'Dunehaven': ['dunewyrm', 'mountainmastiff', 'ashhound', 'granipaw', 'aegihorn', 'erupticlaw', 'solmane', 'pyrovix'],


  'Bramblevale Town': ['thornmane', 'queenbloom', 'ampercat', 'rosalume', 'voltiram', 'myceliking', 'verdanodon', 'stormhound'],


};


export let FINAL_POOLS: Record<string, string[]> = {


  'Whisperwood Forest': ['eclipsemoth', 'sonivampire', 'nebulapanther', 'sporelord', 'cosmovant', 'eclipsevane', 'rosaluna', 'sylvatitan'],


  'Verdant Hollow': ['oaksovereign', 'briarlord', 'tsukikitsune', 'sporelord', 'cosmovant', 'eclipsevane', 'sylvatitan', 'rosaluna'],


  'Mirror Lake': ['mirewraith', 'dewyrm', 'mistsovereign', 'sporelord', 'abyssaga', 'aegislume', 'frostpaladin', 'rosaluna'],


  'Mirrorport': ['reeflord', 'foamking', 'kelptitan', 'abyssaga', 'aegislume', 'frostpaladin', 'rosaluna', 'voltitan'],


  'Pebblebrook Crossing': ['bouldertitan', 'galvadrake', 'galepetrel', 'voltitan', 'rosaluna', 'cosmovant', 'granititan', 'abyssaga', 'aegislume'],


  'Stormreach Town': ['tempestrat', 'megaloshark', 'tempestwolf', 'tempesthound', 'voltitan', 'rosaluna', 'cosmovant', 'infernovix'],


  'Frostpeak Village': ['polarisfox', 'auroraempress', 'permatitan', 'ursaglacia', 'frostpaladin', 'crystagion', 'cosmovant', 'eclipsevane'],


  'Summit Gym Grounds': ['avalahare', 'polariswolf', 'abyssbasilisk', 'crystagion', 'frostpaladin', 'eclipsevane', 'helimane', 'aegititan', 'ursaglacia'],


  'Crystalford': ['crystalord', 'granitelord', 'moonfang', 'crystagion', 'ursaglacia', 'cosmovant', 'eclipsevane', 'sylvatitan'],


  'Cinder Hills': ['emberempress', 'calderatitan', 'magmadrake', 'volcaniclaw', 'aegititan', 'granititan', 'helimane', 'voltitan', 'infernovix'],


  'Emberfall Basin': ['pyrelord', 'solarkoi', 'solpanther', 'volcaniclaw', 'helimane', 'aegititan', 'infernovix', 'granititan', 'eclipsevane'],


  'Coral Bay Town': ['tidelord', 'tsunamilord', 'reefsovereign', 'abyssaga', 'aegislume', 'frostpaladin', 'rosaluna', 'tempesthound'],


  'Dunehaven': ['saharawyrm', 'mountaintitan', 'ashenfang', 'granititan', 'aegititan', 'volcaniclaw', 'helimane', 'infernovix'],


  'Bramblevale Town': ['thornsovereign', 'empressbloom', 'amperlynx', 'rosaluna', 'voltitan', 'sporelord', 'sylvatitan', 'tempesthound'],


  'Sunpetal Fields': ['tempestferret', 'floracentaur', 'lumenqueen', 'sageowl', 'elderhart', 'worldrootwyrm', 'voltitan', 'granititan', 'rosaluna', 'sporelord', 'infernovix', 'frostpaladin', 'sylvatitan', 'tempesthound'],


};


export const SPAWN_WEIGHTS: Record<'base' | 'stage2' | 'final', number> = { base: 60, stage2: 30, final: 9 };


/* Legendary encounters are unchanged from before this weighting. */


export const LEGENDARY_RATES: Record<string, number> = {


  'Mirror Lake': 0.01,


  'Cinder Hills': 0.01,


  'Emberfall Basin': 0.01,


};


/* Astra spawn-stage gating: stage 2 wilds unlock at 1 Warden Seal and

   final forms at 3 seals, everywhere in the Reach (early areas included),

   except final forms never spawn in Lumenfall or Lumenfall Fields, so a

   fresh Astra party only meets base forms. App keeps this in sync

   with the save flags and the admin bypass (player view turns the bypass

   off); until App sets it, and whenever the bypass is on, spawns are

   ungated. The Vale is never gated by seals. */

let astraSpawnFlags: Record<string, boolean> | null = null;

let astraSpawnBypass = false;

export function setAstraSpawnProgression(flags: Record<string, boolean>, bypass: boolean) {

  astraSpawnFlags = flags; astraSpawnBypass = bypass;

}


/* Eligible stages for an area with their 60/30/9 weights; ineligible


   stages are omitted so the rest renormalize proportionally. */


export function eligibleSpawnWeights(zone: string): { tier: 'base' | 'stage2' | 'final'; weight: number }[] {


  const entries: { tier: 'base' | 'stage2' | 'final'; weight: number }[] = [


    { tier: 'base', weight: SPAWN_WEIGHTS.base },


  ];


  const seals = activeRegionId === 'astra' && astraSpawnFlags && !astraSpawnBypass ? astraSealCount(astraSpawnFlags) : null;


  /* Vale: Bramblevale Town is base-only; Stage 2 starts at Sunpetal Fields. Astra keeps seal gating. */
  if (STAGE2_POOLS[zone]?.length && zone !== 'Bramblevale Town' && (seals === null || seals >= 1)) entries.push({ tier: 'stage2', weight: SPAWN_WEIGHTS.stage2 });


  /* Vale: final forms start at Whisperwood Forest / Mirror Lake, not Bramblevale or Sunpetal. */
  if (FINAL_POOLS[zone]?.length && zone !== 'Bramblevale Town' && zone !== 'Sunpetal Fields' && zone !== 'Lumenfall' && zone !== 'Lumenfall Fields' && (seals === null || seals >= 3)) entries.push({ tier: 'final', weight: SPAWN_WEIGHTS.final });


  return entries;


}


/* Each eligible stage's share of all encounters in an area, as a percent


   (after the unchanged legendary slice, where one exists). */


export function spawnStagePercents(zone: string) {


  const entries = eligibleSpawnWeights(zone);


  const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);


  const legendaryRate = LEGENDARY_RATES[zone] ?? 0;


  return entries.map((e) => ({


    ...e,


    percent: (e.weight / totalWeight) * (1 - legendaryRate) * 100,


  }));


}


/* Stage 2 wild levels by area (approx Lv16-30); a species is never below


   the level it evolves at. Final forms roam at approx Lv34-42. */


export let STAGE2_LEVELS: Record<string, [number, number]> = {


  'Bramblevale Town': [10, 13],


  'Sunpetal Fields': [16, 18],


  'Whisperwood Forest': [14, 17],


  'Mirror Lake': [17, 20],


  'Pebblebrook Crossing': [22, 25],


  'Cinder Hills': [41, 45],


  'Summit Gym Grounds': [30, 34],


  'Emberfall Basin': [43, 47],


  'Verdant Hollow': [13, 16],


  'Mirrorport': [18, 21],


  'Stormreach Town': [24, 28],


  'Frostpeak Village': [29, 33],


  'Crystalford': [36, 40],


  'Coral Bay Town': [49, 53],


  'Dunehaven': [56, 60],


};


export let FINAL_LEVELS: Record<string, [number, number]> = {


  /* Scaled to the area: mid-area final forms are lower level than far ones. */


  'Bramblevale Town': [8, 11],


  'Sunpetal Fields': [18, 21],


  'Whisperwood Forest': [20, 24],


  'Mirror Lake': [21, 25],


  'Pebblebrook Crossing': [26, 30],


  'Cinder Hills': [43, 47],


  'Summit Gym Grounds': [34, 38],


  'Emberfall Basin': [45, 49],


  'Verdant Hollow': [17, 20],


  'Mirrorport': [22, 25],


  'Stormreach Town': [28, 32],


  'Frostpeak Village': [33, 36],


  'Crystalford': [39, 43],


  'Coral Bay Town': [51, 55],


  'Dunehaven': [58, 62],


};

export const EVO_LEVEL_OF: Record<string, number> = {};

for (const evo of Object.values(EVOLUTIONS)) EVO_LEVEL_OF[evo.to] = evo.level;

export const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export const randLevel = ([lo, hi]: [number, number]) => lo + Math.floor(Math.random() * (hi - lo + 1));


/* Wild monsters visibly roaming the tall grass (depth-sorted sprites).

   Walking into one starts a battle with it. Evolved/final roamers are

   present on most visits (rolled on entering the world, in line with

   the 60/30/9 spawn weighting), sparkle, and always show a name/level

   plate so an evolved spawn can be spotted. */

export type Roamer = { speciesId: string; x: number; y: number; r: number; phase: number; level: number; tier: RarityTier; shiny?: boolean };

export let WILD_ROAMERS: Roamer[] = [

  { speciesId: 'petalume', x: 42, y: 88, r: 1.1, phase: 0.4, level: 4, tier: 'base' },

  { speciesId: 'nimbwool', x: 58, y: 85, r: 1.4, phase: 1.7, level: 5, tier: 'base' },

  { speciesId: 'pebblepaw', x: 86, y: 109, r: 1.2, phase: 3.1, level: 6, tier: 'base' },

  { speciesId: 'caphopper', x: 12, y: 54, r: 1.5, phase: 2.2, level: 9, tier: 'base' },

  { speciesId: 'astrhoot', x: 33, y: 57, r: 1.0, phase: 4.0, level: 9, tier: 'base' },

  { speciesId: 'noctivane', x: 48, y: 30, r: 1.2, phase: 5.3, level: 9, tier: 'base' },

  { speciesId: 'lagoonix', x: 79, y: 54, r: 0.9, phase: 0.9, level: 17, tier: 'base' },

  { speciesId: 'shellume', x: 106, y: 67, r: 1.1, phase: 2.8, level: 16, tier: 'base' },

  { speciesId: 'chillipen', x: 121, y: 52, r: 0.8, phase: 4.6, level: 22, tier: 'base' },

  { speciesId: 'magmaclaw', x: 126, y: 106, r: 1.3, phase: 1.2, level: 41, tier: 'base' },

  { speciesId: 'solcub', x: 177, y: 109, r: 1.2, phase: 3.7, level: 43, tier: 'base' },

  { speciesId: 'alloyhorn', x: 156, y: 90, r: 1.0, phase: 5.9, level: 49, tier: 'base' },

  { speciesId: 'crystafawn', x: 168, y: 44, r: 1.1, phase: 2.5, level: 30, tier: 'base' },

  { speciesId: 'cindervix', x: 104, y: 84, r: 1.0, phase: 4.9, level: 5, tier: 'base' },

  { speciesId: 'umbrivane', x: 40, y: 63, r: 1.0, phase: 0.2, level: 15, tier: 'stage2' },

  { speciesId: 'verdanodon', x: 38, y: 65, r: 0.9, phase: 2.9, level: 19, tier: 'stage2' },

  { speciesId: 'myceliking', x: 9, y: 51, r: 0.9, phase: 4.4, level: 15, tier: 'stage2' },

  { speciesId: 'lagoonaga', x: 108, y: 66, r: 0.9, phase: 3.3, level: 18, tier: 'stage2' },

  { speciesId: 'tidellume', x: 86, y: 66, r: 0.9, phase: 1.4, level: 18, tier: 'stage2' },

  { speciesId: 'erupticlaw', x: 130, y: 106, r: 1.0, phase: 5.6, level: 43, tier: 'stage2' },

  { speciesId: 'solmane', x: 182, y: 82, r: 1.1, phase: 1.9, level: 45, tier: 'stage2' },

  { speciesId: 'prismastag', x: 166, y: 41.6, r: 0.9, phase: 0.7, level: 32, tier: 'stage2' },

  { speciesId: 'aegislume', x: 150, y: 48, r: 0.8, phase: 2.1, level: 28, tier: 'final' },

  { speciesId: 'infernovix', x: 184, y: 79, r: 0.9, phase: 3.9, level: 47, tier: 'final' },

  { speciesId: 'sylvatitan', x: 171, y: 49, r: 0.8, phase: 5.1, level: 36, tier: 'final' },

];

export function rollRoamerPresence(): Set<number> {

  const present = new Set<number>();

  WILD_ROAMERS.forEach((roamer, i) => {

    const chance = roamer.tier === 'final' ? 0.55 : roamer.tier === 'stage2' ? 0.8 : 1;

    if (Math.random() < chance) present.add(i);

    /* Each roamer also rolls shiny when it (re)spawns, so a sparkling

       alternate-color roamer can be spotted in the grass. */

    roamer.shiny = rollShiny();

  });

  return present;

}


/* Hunting grass: big connected clusters you can pace inside, on top of

   the individual patches each region already scatters. Runs as the LAST

   pass of each map builder and overwrites trees/rocks/mountains/fences,

   so no object ever remains inside a cluster. Water, buildings, paths,

   plazas, bridges and signs are never touched, and clusters stay out

   of town cores. Deterministic per region via seed. */

function plantGrassClusters(

  g: string[][], W: number, H: number, seed: number,

  inTown: (x: number, y: number) => boolean,

  keepClear: { x: number; y: number }[],

) {

  const hash = (x: number, y: number, n: number) => {

    const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7 + seed * 913.7) * 43758.5453;

    return v - Math.floor(v);

  };

  const eligible = (x: number, y: number) => {

    if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) return false;

    if (inTown(x, y)) return false;

    if (!['.', 'f', 's', 'r', 'n', 'd', 'c', 'l', 'F', ',', 'T', 'R', 'M', '#'].includes(g[y][x])) return false;

    if (keepClear.some((k) => Math.abs(k.x - x) <= 1 && Math.abs(k.y - y) <= 1)) return false;

    return true;

  };

  const CELL_W = 24; const CELL_H = 20;

  for (let cy = 0; cy * CELL_H < H; cy++) for (let cx = 0; cx * CELL_W < W; cx++) {

    if (hash(cx, cy, 41) > 0.82) continue;

    const ox = cx * CELL_W + 5 + hash(cx, cy, 42) * (CELL_W - 10);

    const oy = cy * CELL_H + 4 + hash(cx, cy, 43) * (CELL_H - 8);

    const rx = 5.5 + hash(cx, cy, 44) * 3;   /* 11-17 tiles wide */

    const ry = 3.5 + hash(cx, cy, 45) * 2;   /* 7-11 tiles tall */

    for (let y = Math.floor(oy - ry); y <= oy + ry; y++) for (let x = Math.floor(ox - rx); x <= ox + rx; x++) {

      const d = ((x - ox) / rx) ** 2 + ((y - oy) / ry) ** 2;

      if (d > 1) continue;

      /* solid core, ragged edge so it reads as a field, not a stamp */

      if (d > 0.45 && hash(x, y, 46) < (d - 0.45) * 0.9) continue;

      if (eligible(x, y)) g[y][x] = ',';

    }

  }

  /* final sweep: any object tile fully surrounded by cluster grass

     (e.g. a tree the ellipse edge skipped) becomes grass too */

  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {

    if (!['T', 'R', 'M', '#'].includes(g[y][x]) || inTown(x, y)) continue;

    const around = [g[y - 1][x], g[y + 1][x], g[y][x - 1], g[y][x + 1]].filter((t) => t === ',').length;

    if (around >= 3 && eligible(x, y)) g[y][x] = ',';

  }

}


export function buildMap(): string[][] {

  const g: string[][] = Array.from({ length: MAP_H }, () => Array(MAP_W).fill('.'));

  const set = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < MAP_W && y < MAP_H) g[y][x] = c; };

  const rect = (x: number, y: number, w: number, h: number, c: string) => {

    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);

  };

  const hash = (x: number, y: number, n: number) => {

    const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;

    return v - Math.floor(v);

  };

  /* terrain bases: forest floor NW, rocky hills SE + gym plateau NE, lake shore sand */

  rect(0, 0, 56, 72, 'f');

  rect(112, 72, 104, 56, 'r');

  rect(160, 0, 56, 60, 'r');

  rect(72, 16, 48, 48, 's'); rect(68, 22, 56, 36, 's'); rect(76, 12, 40, 56, 's');

  rect(90, 60, 10, 36, 's');

  /* tall grass patches in every area (encounters) */

  const grass: [number, number, number, number][] = [

    [38, 84, 8, 8], [4, 116, 12, 6],                       // town

    [52, 80, 12, 10], [72, 104, 14, 10], [100, 80, 10, 8],     // route

    [6, 48, 14, 12], [28, 52, 12, 10], [44, 24, 10, 12], [6, 8, 16, 8], [40, 60, 12, 8], // forest

    [60, 48, 10, 12], [80, 64, 12, 6], [102, 64, 12, 6], [118, 48, 6, 10], // lake shores

    [154, 44, 6, 10], [120, 72, 10, 6],                     // village

    [120, 104, 14, 10], [172, 104, 12, 10], [128, 80, 10, 8], [180, 76, 8, 10], // hills

    [164, 40, 10, 8], [182, 8, 6, 8],                      // gym grounds

    [184, 56, 6, 10], [88, 92, 10, 6], [124, 70, 10, 6], [128, 40, 10, 6], [16, 44, 12, 6], // crystal/dune/coral/storm/verdant fringes

  ];

  for (const [x, y, w, h] of grass) rect(x, y, w, h, ',');

  /* Mirror Lake + river running south */

  rect(76, 20, 40, 40, 'W'); rect(72, 26, 48, 28, 'W'); rect(80, 16, 32, 48, 'W');

  rect(92, 60, 6, 36, 'W');

  /* paved routes: one single path between each pair of nearby towns

     (the roadTo list below); off-path stays open to explore. Here only

     the lake bridge and Bramblevale fountain plaza remain. */

  rect(Math.floor(FOUNTAIN.x) - 3, Math.floor(FOUNTAIN.y) - 3, 8, 8, '='); // Bramblevale fountain plaza

  rect(66, 38, 58, 4, 'B');          // long lake bridge, Mirrorport -> Pebblebrook Crossing

  /* flower tiles + fences */

  [[6, 92], [36, 100], [44, 100], [122, 54], [154, 54], [168, 36], [60, 92], [116, 92]].forEach(([x, y]) => set(x, y, 'F'));

  rect(38, 100, 8, 2, '#'); rect(4, 100, 4, 2, '#'); rect(120, 80, 2, 8, '#'); rect(156, 62, 2, 8, '#');

  /* ---- eight new towns: terrain, plaza, cobble roads ---- */

  const roadTo = (x1: number, y1: number, x2: number, y2: number) => {

    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (let k = -1; k <= 1; k++) if (g[y1 + k]?.[x] !== 'W') set(x, y1 + k, '='); else set(x, y1 + k, 'B');

    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) for (let k = -1; k <= 1; k++) if (g[y]?.[x2 + k] !== 'W') set(x2 + k, y, '='); else set(x2 + k, y, 'B');

  };

  /* nine spread settlements: terrain, plaza, cobble cross-roads */

  const townGround: Record<string, string> = {

    'Bramblevale Town': '.', 'Verdant Hollow': 'f', 'Mirrorport': 's', 'Stormreach Town': 'r',

    'Frostpeak Village': 'n', 'Crystalford': 'c', 'Emberfall Basin': 'r', 'Coral Bay Town': 's', 'Dunehaven': 'd',

  };

  for (const [name, c] of Object.entries(VALE_TOWN_CENTERS)) {

    rect(c.x - 17, c.y - 13, 34, 26, townGround[name]);

    rect(c.x - 17, c.y - 1, 34, 3, '='); rect(c.x - 1, c.y - 13, 3, 26, '=');

    rect(c.x - 6, c.y - 4, 13, 9, '=');

    rect(c.x - 16, c.y + 10, 8, 5, ','); rect(c.x + 9, c.y - 13, 7, 4, ',');

  }

  /* Sunpetal Fields + Pebblebrook Crossing: open route grass, no town floor */

  rect(42, 84, 20, 12, ','); rect(44, 104, 16, 10, ','); rect(52, 74, 14, 8, ',');

  rect(118, 44, 16, 10, ','); rect(122, 62, 18, 8, ','); rect(142, 40, 12, 8, ',');

  /* one paved path between each pair of nearby places, no duplicates */

  const C = VALE_TOWN_CENTERS;

  const roads: [number, number, number, number][] = [

    [C['Bramblevale Town'].x, C['Bramblevale Town'].y, C['Verdant Hollow'].x, C['Verdant Hollow'].y],

    [C['Bramblevale Town'].x, C['Bramblevale Town'].y, 52, 98],

    [52, 98, C['Mirrorport'].x, C['Mirrorport'].y],

    [C['Verdant Hollow'].x, C['Verdant Hollow'].y, C['Mirrorport'].x, C['Mirrorport'].y],

    [C['Mirrorport'].x, C['Mirrorport'].y, 70, 40],

    [124, 40, 130, 56],

    [130, 56, C['Stormreach Town'].x, C['Stormreach Town'].y],

    [130, 56, C['Crystalford'].x, C['Crystalford'].y],

    [C['Stormreach Town'].x, C['Stormreach Town'].y, C['Frostpeak Village'].x, C['Frostpeak Village'].y],

    [C['Crystalford'].x, C['Crystalford'].y, C['Frostpeak Village'].x, C['Frostpeak Village'].y],

    [C['Crystalford'].x, C['Crystalford'].y, C['Emberfall Basin'].x, C['Emberfall Basin'].y],

    [C['Emberfall Basin'].x, C['Emberfall Basin'].y, C['Coral Bay Town'].x, C['Coral Bay Town'].y],

    [C['Coral Bay Town'].x, C['Coral Bay Town'].y, C['Dunehaven'].x, C['Dunehaven'].y],

    [C['Dunehaven'].x, C['Dunehaven'].y, 52, 98],

    [130, 56, 130, 84],

    [130, 84, C['Coral Bay Town'].x, C['Coral Bay Town'].y],

  ];

  for (const [x1, y1, x2, y2] of roads) roadTo(x1, y1, x2, y2);

  /* tall grass flanking the inter-town paths, outside town cores so the

     spawn pool is whichever area the road is crossing, as before */

  const grassBeside = (x1: number, y1: number, x2: number, y2: number) => {

    const pts: [number, number, number, number][] = [];

    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) pts.push([x, y1, 0, 1]);

    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) pts.push([x2, y, 1, 0]);

    for (const [px, py, ox, oy] of pts) for (const side of [-1, 1]) for (const off of [3, 4]) {

      const gx = px + ox * off * side; const gy = py + oy * off * side;

      if (gx < 2 || gy < 2 || gx >= MAP_W - 2 || gy >= MAP_H - 2 || isTownTile(gx, gy)) continue;

      if (!['.', 'f', 's', 'r', 'n', 'd', 'c'].includes(g[gy][gx])) continue;

      if (BUILDINGS.some((b) => gx >= b.x - 1 && gx <= b.x + b.w && gy >= b.y - 1 && gy <= b.y + b.h)) continue;

      if (hash(gx, gy, 7) < 0.78) set(gx, gy, ',');

    }

  };

  for (const [x1, y1, x2, y2] of roads) grassBeside(x1, y1, x2, y2);

  /* town floor: every town core is paved stone (biome-tinted in the

     renderer), spawn grass kept; building plots get a paved apron so

     no building sits on raw terrain. Runs before scatter so no trees

     or rocks land inside towns. */

  for (let y = 2; y < MAP_H - 2; y++) for (let x = 2; x < MAP_W - 2; x++) {

    if (isTownTile(x, y) && ['.', 'f', 'F', 's', 'd', 'n', 'c', 'r', '='].includes(g[y][x])) set(x, y, 'P');

  }

  for (const b of BUILDINGS) {

    for (let y = b.y - 1; y <= b.y + b.h; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) {

      if (x < 2 || y < 2 || x >= MAP_W - 2 || y >= MAP_H - 2) continue;

      if (g[y][x] !== 'W' && g[y][x] !== ',') set(x, y, 'P');

    }

  }

  /* scatter trees / rocks / mountains, keeping grass edges and door fronts clear */

  const nearBuilding = (x: number, y: number) => BUILDINGS.some(

    (b) => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h + 1);

  const nearGrass = (x: number, y: number) =>

    g[y][x] === ',' || g[y - 1]?.[x] === ',' || g[y + 1]?.[x] === ',' || g[y][x - 1] === ',' || g[y][x + 1] === ',';

  for (let y = 2; y < MAP_H - 2; y++) {

    for (let x = 2; x < MAP_W - 2; x++) {

      const tile = g[y][x];

      if (tile !== '.' && tile !== 'f' && tile !== 'r') continue;

      if (nearBuilding(x, y) || nearGrass(x, y)) continue;

      if (Math.hypot(x + 0.5 - FOUNTAIN.x, y + 0.5 - FOUNTAIN.y) < 2.4) continue;

      const zone = zoneAt(x, y);

      const roll = hash(x, y, 11);

      if (zone === 'Whisperwood Forest') { if (roll < 0.34) set(x, y, 'T'); }

      else if (zone === 'Cinder Hills' || zone === 'Summit Gym Grounds' || zone === 'Emberfall Basin') {

        if (roll < 0.09) set(x, y, 'R');

        else if (roll < 0.115) set(x, y, 'M');

        else if (roll < 0.135) set(x, y, 'T');

      } else if (zone === 'Mirror Lake') { if (roll < 0.07) set(x, y, 'T'); }

      else if (roll < 0.045) set(x, y, 'T');

    }

  }

  /* natural world boundary: two-deep forest / mountains */

  for (let x = 0; x < MAP_W; x++) {

    for (const y of [0, 1, MAP_H - 2, MAP_H - 1]) set(x, y, (y < 2 && x > 55) || (x + y) % 5 === 0 ? 'M' : 'T');

  }

  for (let y = 0; y < MAP_H; y++) {

    for (const x of [0, 1, MAP_W - 2, MAP_W - 1]) set(x, y, x > MAP_W - 3 || (x + y) % 5 === 0 ? 'M' : 'T');

  }

  /* keep a clear 3x3 clearing around every legendary shrine */

  for (const shrine of SHRINES) {

    const base = isTownTile(Math.floor(shrine.x), Math.floor(shrine.y)) ? 'P' : zoneAt(shrine.x, shrine.y) === 'Whisperwood Forest' ? 'f'

      : zoneAt(shrine.x, shrine.y) === 'Cinder Hills' || zoneAt(shrine.x, shrine.y) === 'Summit Gym Grounds' || zoneAt(shrine.x, shrine.y) === 'Emberfall Basin' ? 'r' : '.';

    for (let j = Math.floor(shrine.y) - 1; j <= Math.floor(shrine.y) + 1; j++) {

      for (let i = Math.floor(shrine.x) - 1; i <= Math.floor(shrine.x) + 1; i++) {

        if (['T', 'R', 'M', ',', '#'].includes(g[j]?.[i])) set(i, j, base);

      }

    }

  }

  /* biome ground: no plain green grass patches inside snow/crystal/desert/rock towns */

  const BIOME_GROUND: Record<string, string> = {

    'Frostpeak Village': 'n', 'Crystalford': 'c', 'Dunehaven': 's', 'Coral Bay Town': 's',

    'Stormreach Town': 'r', 'Verdant Hollow': 'f', 'Emberfall Basin': 'r', 'Cinder Hills': 'r', 'Summit Gym Grounds': 'r',

  };

  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {

    const bg = BIOME_GROUND[zoneAt(x, y)];

    if (bg && (g[y][x] === '.' || g[y][x] === 'F')) g[y][x] = bg;

  }

  /* town ground vs wilderness path: streets inside towns become boardwalk 'P' */

  const TOWN_ZONES = new Set(Object.keys(VALE_TOWN_CENTERS));

  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {

    if (g[y][x] === '=' && (TOWN_ZONES.has(zoneAt(x, y)) || isTownTile(x, y))) g[y][x] = 'P';

  }


  /* path connectivity: join every isolated path piece to the main network,

     and give every building door a spur to the nearest path */

  const isPathTile = (t: string) => t === '=' || t === 'P' || t === 'B';

  const inBuilding = (x: number, y: number) => BUILDINGS.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);

  const paintPath = (x: number, y: number) => {

    if (x < 2 || y < 2 || x >= MAP_W - 2 || y >= MAP_H - 2 || inBuilding(x, y)) return;

    g[y][x] = g[y][x] === 'W' ? 'B' : (TOWN_ZONES.has(zoneAt(x, y)) || isTownTile(x, y)) ? 'P' : '=';

  };

  const carveL = (x1: number, y1: number, x2: number, y2: number, wide: boolean) => {

    const offs = wide ? [-1, 0, 1] : [0, 1];

    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (const o of offs) paintPath(x, y1 + o);

    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) for (const o of offs) paintPath(x2 + o, y);

  };

  const routeBlocked = (x1: number, y1: number, x2: number, y2: number) => {

    let n = 0;

    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) if (inBuilding(x, y1) || g[y1][x] === 'W') n++;

    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) if (inBuilding(x2, y) || g[y][x2] === 'W') n++;

    return n;

  };

  const seenPath = new Set<string>(); const components: [number, number][][] = [];

  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {

    if (!isPathTile(g[y][x]) || seenPath.has(x + ',' + y)) continue;

    const comp: [number, number][] = []; const stack: [number, number][] = [[x, y]];

    seenPath.add(x + ',' + y);

    while (stack.length) {

      const [cx, cy] = stack.pop()!; comp.push([cx, cy]);

      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {

        const nx = cx + dx, ny = cy + dy;

        if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H || seenPath.has(nx + ',' + ny) || !isPathTile(g[ny][nx])) continue;

        seenPath.add(nx + ',' + ny); stack.push([nx, ny]);

      }

    }

    components.push(comp);

  }

  components.sort((a, b) => b.length - a.length);

  const mainPath = components[0] ?? [];

  for (const comp of components.slice(1)) {

    let best: [number, number, number, number] | null = null; let bestScore = Infinity;

    for (const [ax, ay] of comp) for (const [bx, by] of mainPath) {

      const d = Math.abs(ax - bx) + Math.abs(ay - by);

      if (d > 40 || d >= bestScore) continue;

      const score = d + routeBlocked(ax, ay, bx, by) * 4;

      if (score < bestScore) { bestScore = score; best = [ax, ay, bx, by]; }

    }

    if (best) { carveL(best[0], best[1], best[2], best[3], true); mainPath.push(...comp); }

  }

  for (const b of BUILDINGS) {

    const dx = b.x + Math.floor(b.w / 2), dy = b.y + b.h;

    if (isPathTile(g[dy]?.[dx])) continue;

    let best: [number, number] | null = null; let bestScore = Infinity;

    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {

      if (!isPathTile(g[y][x])) continue;

      const d = Math.abs(x - dx) + Math.abs(y - dy);

      if (d > 24 || d >= bestScore) continue;

      const score = d + routeBlocked(dx, dy, x, y) * 4;

      if (score < bestScore) { bestScore = score; best = [x, y]; }

    }

    if (best) carveL(dx, dy, best[0], best[1], false);

  }

  /* keep paths clear: no trees/rocks/mountains on or beside any path, plaza, bridge or building */

  for (let y = 1; y < MAP_H - 1; y++) for (let x = 1; x < MAP_W - 1; x++) {

    if (!['T', 'R', 'M'].includes(g[y][x])) continue;

    let nearPath = false;

    for (let dy = -1; dy <= 1 && !nearPath; dy++) for (let dx = -1; dx <= 1; dx++) {

      const n = g[y + dy][x + dx];

      if (n === '=' || n === 'P' || n === 'B' || n === 'H') { nearPath = true; break; }

    }

    if (nearPath || nearBuilding(x, y)) {

      const z = zoneAt(x, y);

      g[y][x] = z === 'Whisperwood Forest' || z === 'Verdant Hollow' ? 'f'

        : z === 'Frostpeak Village' ? 'n'

        : z === 'Dunehaven' || z === 'Coral Bay Town' || z === 'Mirrorport' ? 's'

        : z === 'Crystalford' ? 'c'

        : z === 'Cinder Hills' || z === 'Summit Gym Grounds' || z === 'Emberfall Basin' || z === 'Stormreach Town' ? 'r' : '.';

    }

  }

  for (const b of BUILDINGS) rect(b.x, b.y, b.w, b.h, 'H');

  Object.keys(SIGNS).forEach((k) => { const [x, y] = k.split(',').map(Number); if (g[y][x] !== 'W' && g[y][x] !== 'H') set(x, y, 'S'); });

  plantGrassClusters(g, MAP_W, MAP_H, 1, isTownTile,

    [...SHRINES, PORTAL_SHRINE, FOUNTAIN, ...LAMPS.map(([x, y]) => ({ x, y })), ...FLOWERBEDS.map(([x, y]) => ({ x, y }))]);

  return g;

}

export let MAP = buildMap();

export const SOLID = new Set(['T', 'W', 'H', '#', 'S', 'R', 'M']);

export const tileAt = (x: number, y: number) => (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H ? 'T' : MAP[y][x]);

/* Beast Dex tracker: nearest wild spawn point for a species in the

   active region, from the real encounter/stage pools (plus shrine and

   roaming-legendary habitats). Returns the closest tall-grass tile in

   a matching zone, or the shrine itself for shrine legendaries. */

export function nearestSpawnPoint(speciesId: string, from: { x: number; y: number }): { x: number; y: number; zone: string } | null {

  const shrine = SHRINES.find((s) => s.speciesId === speciesId && !s.dormant);

  if (shrine) return { x: shrine.x, y: shrine.y, zone: zoneAt(shrine.x, shrine.y) };

  const zones = new Set<string>();

  for (const [zone, table] of Object.entries(ENCOUNTERS)) if (table.pool.includes(speciesId)) zones.add(zone);

  for (const [zone, pool] of Object.entries(STAGE2_POOLS)) if (pool.includes(speciesId)) zones.add(zone);

  for (const [zone, pool] of Object.entries(FINAL_POOLS)) if (pool.includes(speciesId)) zones.add(zone);

  if (speciesId === 'pelagorath') zones.add('Mirror Lake');

  if (speciesId === 'solarix') { zones.add('Cinder Hills'); zones.add('Emberfall Basin'); }

  if (!zones.size) return null;

  let best: { x: number; y: number; zone: string } | null = null; let bestD = Infinity;

  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {

    if (MAP[y][x] !== ',') continue;

    const zone = zoneAt(x, y);

    if (!zones.has(zone)) continue;

    const d = (x - from.x) ** 2 + (y - from.y) ** 2;

    if (d < bestD) { bestD = d; best = { x: x + 0.5, y: y + 0.5, zone }; }

  }

  return best;

}

export function collides(px: number, py: number) {

  const r = 0.3;

  if (Math.hypot(px - FOUNTAIN.x, py - FOUNTAIN.y) < 0.75) return true;

  for (const shrine of SHRINES) {

    if (Math.hypot(px - shrine.x, py - shrine.y) < 0.62) return true;

  }

  if (Math.hypot(px - PORTAL_SHRINE.x, py - PORTAL_SHRINE.y) < 0.62) return true;

  for (let ty = Math.floor(py - r); ty <= Math.floor(py + r); ty++) {

    for (let tx = Math.floor(px - r); tx <= Math.floor(px + r); tx++) {

      if (!SOLID.has(tileAt(tx, ty))) continue;

      const cx = Math.max(tx, Math.min(px, tx + 1));

      const cy = Math.max(ty, Math.min(py, ty + 1));

      if (Math.hypot(px - cx, py - cy) < r) return true;

    }

  }

  return false;

}


/* Walkable route for the map-marker trail: A* over tiles, preferring

   roads/paths/bridges, avoiding water, trees, buildings, rocks.

   If the marker sits on a solid tile, routes to the nearest walkable tile. */

export function findPath(sx: number, sy: number, tx: number, ty: number, lockedZones?: Set<string>): { x: number; y: number }[] {

  const startZone = zoneAt(sx, sy);

  const walk = (x: number, y: number) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && !SOLID.has(MAP[y][x])

    && (!lockedZones || !lockedZones.has(zoneAt(x + 0.5, y + 0.5)) || zoneAt(x + 0.5, y + 0.5) === startZone);

  const snap = (x: number, y: number) => {

    x = Math.max(0, Math.min(MAP_W - 1, Math.floor(x))); y = Math.max(0, Math.min(MAP_H - 1, Math.floor(y)));

    if (walk(x, y)) return { x, y };

    for (let r = 1; r < 24; r++)

      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)

        if (Math.max(Math.abs(dx), Math.abs(dy)) === r && walk(x + dx, y + dy)) return { x: x + dx, y: y + dy };

    return { x, y };

  };

  const s = snap(sx, sy); const g = snap(tx, ty);

  const key = (x: number, y: number) => y * MAP_W + x;

  const cost = (x: number, y: number) => { const t = MAP[y][x]; return t === '=' || t === 'P' || t === 'B' ? 0.55 : t === ',' ? 1.7 : 1; };

  const open: number[] = [key(s.x, s.y)];

  const came = new Map<number, number>(); const gs = new Map<number, number>([[key(s.x, s.y), 0]]);

  const h = (x: number, y: number) => Math.hypot(x - g.x, y - g.y);

  const fs = new Map<number, number>([[key(s.x, s.y), h(s.x, s.y)]]);

  const closed = new Set<number>();

  while (open.length) {

    let bi = 0; for (let i = 1; i < open.length; i++) if ((fs.get(open[i]) ?? 1e9) < (fs.get(open[bi]) ?? 1e9)) bi = i;

    const cur = open.splice(bi, 1)[0];

    if (closed.has(cur)) continue; closed.add(cur);

    const cx = cur % MAP_W; const cy = Math.floor(cur / MAP_W);

    if (cx === g.x && cy === g.y) {

      const pts: { x: number; y: number }[] = []; let c: number | undefined = cur;

      while (c !== undefined) { pts.push({ x: (c % MAP_W) + 0.5, y: Math.floor(c / MAP_W) + 0.5 }); c = came.get(c); }

      return pts.reverse();

    }

    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]] as const) {

      const nx = cx + dx; const ny = cy + dy;

      if (!walk(nx, ny)) continue;

      if (dx && dy && (!walk(cx + dx, cy) || !walk(cx, cy + dy))) continue; // no corner cutting

      const nk = key(nx, ny); if (closed.has(nk)) continue;

      const ng = (gs.get(cur) ?? 0) + Math.hypot(dx, dy) * cost(nx, ny);

      if (ng < (gs.get(nk) ?? 1e9)) { gs.set(nk, ng); fs.set(nk, ng + h(nx, ny)); came.set(nk, cur); open.push(nk); }

    }

  }

  return [];

}


export type Npc = { id: string; name: string; x: number; y: number; color: string; hair: string; kind: 'folk' | 'trainer'; lines: string[] };

export let NPCS: Npc[] = [

  { id: 'mira', name: 'Mira', x: 17, y: 93, color: '#e77fa2', hair: '#7a3b1e', kind: 'folk', lines: ['Morning! The red-roofed heal center restores your whole party for free — just walk up to its door and press E. The gym road runs north to Verdant Hollow first. Badge gates guard each region beyond, win badges to open the whole valley!'] },

  { id: 'judge_vera', name: 'Judge Vera', x: 19, y: 93, color: '#7a3fd1', hair: '#2c1a4a', kind: 'folk', lines: ['I judge a beast\'s innate talent. Put the one you want read at the front of your party and talk to me.'] },

  { id: 'tutor_kai', name: 'Tutor Kai', x: 23, y: 93, color: '#0e7c86', hair: '#123a3a', kind: 'folk', lines: ['For 5,000 Beast Coins I\'ll teach your lead beast a powerful move of its own type.'] },

  { id: 'bram', name: 'Old Bram', x: 29, y: 99, color: '#7a5fa8', hair: '#d8d8d8', kind: 'folk', lines: ['Type matchups matter, kid. Ember scorches Leaf, Leaf drinks up Splash, Splash douses Ember. Spark zaps Splash and Gale alike!'] },

  { id: 'pip', name: 'Pip', x: 57, y: 93, color: '#f2b33d', hair: '#2e86c9', kind: 'folk', lines: ['I saw a Noctivane giggling in Whisperwood Forest, north of town! You can spot wild monsters roaming the tall grass — weaken them first, then throw a Beast Ball.'] },

  { id: 'rowan', name: 'Trainer Rowan', x: 77, y: 93, color: '#4c9a4c', hair: '#2f4a1e', kind: 'trainer', lines: ['You stepped onto my route! Let\'s see what your partner can do.'] },

  { id: 'fern', name: 'Ranger Fern', x: 43, y: 39, color: '#2f7a3d', hair: '#1f4a26', kind: 'trainer', lines: ['Whisperwood tests every traveler. Show me you belong among these trees!'] },

  { id: 'sable', name: 'Trainer Sable', x: 33, y: 55, color: '#5b4a7a', hair: '#1c1430', kind: 'trainer', lines: ['The forest grass whispers your name... Battle me, if you dare.'] },

  { id: 'marina', name: 'Trainer Marina', x: 67, y: 55, color: '#2e86c9', hair: '#123a5c', kind: 'trainer', lines: ['Mirror Lake sparkles today — perfect weather for a battle on the shore!'] },

  { id: 'fisher', name: 'Fisher Aldo', x: 117, y: 43, color: '#3fa7e8', hair: '#5a3a1a', kind: 'folk', lines: ['Lagoonix spiral across the lake at dawn. Buy a Beast Fishing Rod at the shop, stand by the water and press E to cast — Tidellume and Lagoonaga bite here, and something huge stirs in the deep... Sweet Bait guarantees a bite!'] },

  { id: 'noor', name: 'Noor', x: 127, y: 57, color: '#c9577b', hair: '#2b1a12', kind: 'folk', lines: ['Welcome to Pebblebrook Crossing! No heal center or shop out here, so stock up in Mirrorport or Stormreach. The gym road climbs north from here.'] },

  { id: 'boulder', name: 'Trainer Boulder', x: 157, y: 93, color: '#8a7968', hair: '#3a2e22', kind: 'trainer', lines: ['The Cinder Hills make monsters tough — and trainers tougher. Come on!'] },

  { id: 'miner', name: 'Miner Gus', x: 180, y: 101, color: '#e89b0c', hair: '#141414', kind: 'folk', lines: ['Magmaclaw shells keep my boots warm. Alloyhorn armour is harder than the hills themselves — bring Leaf or Splash moves.'] },

  { id: 'vega', name: 'Trainer Vega', x: 175, y: 31, color: '#2e3f8f', hair: '#cfe9f7', kind: 'trainer', lines: ['Gym 4 is Captain Marisol\'s. Only trainers who beat me may knock on her door. Prove yourself!'] },

  { id: 'ashka', name: 'Trainer Ashka', x: 167, y: 95, color: '#c93a12', hair: '#2b1206', kind: 'trainer', lines: ['Emberfall Basin burns hotter than the hills. Pyra is Gym 6 now, she only faces trainers who can stand the heat — like me!'] },

  { id: 'brannock', name: 'Trainer Brannock', x: 192, y: 101, color: '#5a3a1a', hair: '#e8e0d0', kind: 'trainer', lines: ['I train by the basin heal center so I never stay fainted long. Care to test that theory?'] },

  { id: 'liora', name: 'Elder Liora', x: 135, y: 67, color: '#8a6a1d', hair: '#e8e0d0', kind: 'folk', lines: ['Eight legendary shrines sleep across this valley, child — gold stars on your map. Solmira at Frostpeak, Sakuriel in Verdant Hollow, Aurorune in Mirrorport, Voltris in Stormreach, Terrathos in Crystalford, Pyrovex in Emberfall, Nyxalor in Coral Bay, and Chronowl at Pebblebrook Crossing, where no town stands anymore. They wake at level 45-55, so bring Ultra Balls from the shop and weaken them first. Faint one and it will return after you heal — but each can be caught only once!'] },

  { id: 'tamsin', name: 'Trainer Tamsin', x: 25, y: 60, color: '#5a8a3c', hair: '#2b1a12', kind: 'trainer', lines: ['The Whisperwood path is mine to guard. Show me what you caught!'] },

  { id: 'orla', name: 'Trainer Orla', x: 42, y: 98, color: '#c9577b', hair: '#141414', kind: 'trainer', lines: ['Sunpetal road, best road. Battle me before the flowers distract you!'] },

  { id: 'dario', name: 'Trainer Dario', x: 50, y: 52, color: '#3fa7e8', hair: '#22304a', kind: 'trainer', lines: ['Mirrorport is just ahead. I test everyone who comes down this path.'] },

  { id: 'selin', name: 'Trainer Selin', x: 64, y: 82, color: '#e8a13d', hair: '#4a3226', kind: 'trainer', lines: ['Lake breeze, sunpetal scent, and me. In that order of danger.'] },

  { id: 'casper', name: 'Trainer Casper', x: 126, y: 44, color: '#5b4a7a', hair: '#d8d8d8', kind: 'trainer', lines: ['You crossed the whole bridge. Let us see if your team crossed with you.'] },

  { id: 'ingrid2', name: 'Trainer Ingrid', x: 128, y: 36, color: '#7ec8f7', hair: '#2e4a9a', kind: 'trainer', lines: ['Stormreach road climbs cold. Warm up with a battle.'] },

  { id: 'falk', name: 'Trainer Falk', x: 164, y: 14, color: '#3d6ac9', hair: '#141414', kind: 'trainer', lines: ['Thunderheads gather over this road. So do I.'] },

  { id: 'priya', name: 'Trainer Priya', x: 188, y: 40, color: '#b388eb', hair: '#2c1a4a', kind: 'trainer', lines: ['Crystalford sparkles south, Frostpeak freezes north. I stand between.'] },

  { id: 'osman', name: 'Trainer Osman', x: 156, y: 52, color: '#8a7968', hair: '#141414', kind: 'trainer', lines: ['Crossing to Crystalford, longest straight road in the valley. Pace yourself.'] },

  { id: 'rhea', name: 'Trainer Rhea', x: 178, y: 78, color: '#c93a12', hair: '#2b1206', kind: 'trainer', lines: ['Feel that heat? Emberfall is close. So is your first loss today.'] },

  { id: 'marco', name: 'Trainer Marco', x: 160, y: 102, color: '#e8795a', hair: '#22304a', kind: 'trainer', lines: ['Coral Bay behind me, Emberfall ahead. Nobody passes untested.'] },

  { id: 'zainab', name: 'Trainer Zainab', x: 124, y: 106, color: '#d89a3d', hair: '#141414', kind: 'trainer', lines: ['Dunehaven sand gets in everything. Including battle plans.'] },

  { id: 'theo', name: 'Trainer Theo', x: 82, y: 108, color: '#2e8b7a', hair: '#5a3a1a', kind: 'trainer', lines: ['I walked from Dunehaven. My team is levelled for the deep south, fair warning.'] },

  { id: 'wren2', name: 'Trainer Wrenna', x: 14, y: 52, color: '#4c9a4c', hair: '#8a4a12', kind: 'trainer', lines: ['Deep Whisperwood. The trees judge, I battle.'] },

  { id: 'bibi', name: 'Trainer Bibi', x: 88, y: 72, color: '#3a9ad4', hair: '#2c1a4a', kind: 'trainer', lines: ['South shore of Mirror Lake. Best fishing, second-best trainer. Me.'] },

  { id: 'goran', name: 'Trainer Goran', x: 205, y: 115, color: '#6e4a3a', hair: '#d8d8d8', kind: 'trainer', lines: ['Far south-east corner. You explored this far, you earned a real fight.'] },

  { id: 'folk_wren', name: 'Wren', x: 62.5, y: 98.5, color: '#e8a13d', hair: '#4a3226', kind: 'folk', lines: ['Sunpetal Fields! No town, just flowers as far as you can see. Bramblevale is west, Mirrorport north, and Dunehaven east past the badge gate.'] },

  { id: 'folk_marinajr', name: 'Marina Jr', x: 60.5, y: 52.5, color: '#2e86c9', hair: '#4a3226', kind: 'folk', lines: ['Mirrorport! Boats, bait and the best lake view in the valley. The bridge east crosses to Pebblebrook Crossing.'] },

  { id: 'folk_fernwick', name: 'Fernwick', x: 26.5, y: 22.5, color: '#2f7a3d', hair: '#4a3226', kind: 'folk', lines: ['Verdant Hollow hides in the Whisperwood. Mind the tall grass, the owls judge everyone here.'] },

  { id: 'folk_ingrid', name: 'Ingrid', x: 180.5, y: 18.5, color: '#7ec8f7', hair: '#4a3226', kind: 'folk', lines: ['Frostpeak Village, highest town in the valley. Aurorakit only shows on clear nights, keep your eyes up!'] },

  { id: 'folk_coral', name: 'Coral', x: 148.5, y: 108.5, color: '#e8795a', hair: '#4a3226', kind: 'folk', lines: ['Coral Bay! Reeflynx swim right up to the shore here. Crystalford is north, Dunehaven west.'] },

  { id: 'folk_sahara', name: 'Sahara', x: 98.5, y: 112.5, color: '#d89a3d', hair: '#4a3226', kind: 'folk', lines: ['Dunehaven, oasis of the south. Dunewyrm surf the dunes at dawn, it never gets old.'] },

  { id: 'folk_prisma', name: 'Prisma', x: 168.5, y: 54.5, color: '#7a5fa8', hair: '#4a3226', kind: 'folk', lines: ['Crystalford sparkles day and night. The crystals hum when a storm is coming from Stormreach.'] },

  { id: 'folk_tempest', name: 'Tempest', x: 136.5, y: 16.5, color: '#3d6ac9', hair: '#4a3226', kind: 'folk', lines: ['Stormreach Town, where the thunderheads gather. Stormhound herd them away from our roofs!'] },

];

export let TRAINERS: Record<string, { team: [string, number][]; reward: number; winLine: string }> = {

  rowan: { team: [['caphopper', 6], ['nimbwool', 7]], reward: 180, winLine: 'Rowan: "Ha! You and your partner make a fine team. Follow the road east, or head north to the forest and lake."' },

  fern: { team: [['sproutodon', 9], ['astrhoot', 10]], reward: 260, winLine: 'Fern: "The Whisperwood approves. The lake bridge is east — Marina guards its shore."' },

  sable: { team: [['noctivane', 10], ['petalume', 11]], reward: 300, winLine: 'Sable: "The shadows approve of you. Pebblebrook lies across the lake bridge."' },

  marina: { team: [['caphopper', 16], ['lagoonix', 17]], reward: 700, winLine: 'Marina: "Splendid! Cross the bridge to Pebblebrook, then brave the Cinder Hills or the gym road."' },

  boulder: { team: [['aegihorn', 40], ['erupticlaw', 41]], reward: 2600, winLine: 'Boulder: "Rock solid! The east cliff road climbs straight to the Summit Gym Grounds."' },

  ashka: { team: [['pyrovix', 45], ['erupticlaw', 47]], reward: 3400, winLine: 'Ashka: "Scorching! Pyra\'s gym is just south — heal east first, her ace is level 51."' },

  brannock: { team: [['aegihorn', 46], ['solmane', 48]], reward: 3600, winLine: 'Brannock: "Ha! Straight to the heal center for me. You\'re ready for Pyra, south in the basin."' },

  vega: { team: [['prismastag', 31], ['umbrivane', 32]], reward: 1600, winLine: 'Vega: "Magnificent. Captain Marisol awaits in the gym — heal in Pebblebrook first if you need to."' },

  tamsin: { team: [['caphopper', 8], ['sproutodon', 9]], reward: 220, winLine: 'Tamsin: "Good battle. The road ahead is yours."' },

  orla: { team: [['petalume', 10], ['nimbwool', 11]], reward: 300, winLine: 'Orla: "Good battle. The road ahead is yours."' },

  dario: { team: [['lagoonix', 14], ['astrhoot', 15]], reward: 520, winLine: 'Dario: "Good battle. The road ahead is yours."' },

  selin: { team: [['petalume', 18], ['noctivane', 19]], reward: 760, winLine: 'Selin: "Good battle. The road ahead is yours."' },

  casper: { team: [['umbrivane', 24], ['prismastag', 25]], reward: 1100, winLine: 'Casper: "Good battle. The road ahead is yours."' },

  ingrid2: { team: [['voltitan', 30], ['tempesthound', 31]], reward: 1500, winLine: 'Ingrid: "Good battle. The road ahead is yours."' },

  falk: { team: [['tempesthound', 36], ['megaloshark', 37]], reward: 2100, winLine: 'Falk: "Good battle. The road ahead is yours."' },

  priya: { team: [['prismastag', 38], ['crystagion', 39]], reward: 2400, winLine: 'Priya: "Good battle. The road ahead is yours."' },

  osman: { team: [['aegihorn', 42], ['rosaluna', 43]], reward: 2800, winLine: 'Osman: "Good battle. The road ahead is yours."' },

  rhea: { team: [['pyrovix', 46], ['volcaniclaw', 47]], reward: 3400, winLine: 'Rhea: "Good battle. The road ahead is yours."' },

  marco: { team: [['reefsovereign', 52], ['infernovix', 53]], reward: 4200, winLine: 'Marco: "Good battle. The road ahead is yours."' },

  zainab: { team: [['saharawyrm', 58], ['kelptitan', 59]], reward: 5200, winLine: 'Zainab: "Good battle. The road ahead is yours."' },

  theo: { team: [['granititan', 60], ['reeflord', 61]], reward: 5600, winLine: 'Theo: "Good battle. The road ahead is yours."' },

  wren2: { team: [['briarlord', 9], ['astrhoot', 10]], reward: 280, winLine: 'Wrenna: "Good battle. The road ahead is yours."' },

  bibi: { team: [['tsunamilord', 24], ['lagoonix', 23]], reward: 1000, winLine: 'Bibi: "Good battle. The road ahead is yours."' },

  goran: { team: [['mountaintitan', 55], ['eclipsemoth', 54]], reward: 4600, winLine: 'Goran: "Good battle. The road ahead is yours."' },

};

export const GYM_TEAM: [string, number][] = [['avalahare', 39], ['ursaglacia', 40], ['crystagion', 41], ['rosaluna', 42], ['helimane', 44]];

export const GYM2_TEAM: [string, number][] = [['pyrelord', 52], ['solarkoi', 53], ['solpanther', 54], ['volcaniclaw', 55], ['helimane', 56], ['infernovix', 58]];

export const GYM3_TEAM: [string, number][] = [['foamking', 26], ['abyssaga', 27], ['tsunamilord', 28], ['aegislume', 30]];

export const GYM8_TEAM: [string, number][] = [['tempestwolf', 33], ['tempesthound', 34], ['megaloshark', 35], ['voltitan', 37]];

export const GYM7_TEAM: [string, number][] = [['crystalord', 45], ['granitelord', 46], ['crystagion', 47], ['eclipsemoth', 48], ['moonfang', 49], ['tsukikitsune', 51]];

export const GYM6_TEAM: [string, number][] = [['ashenfang', 65], ['aegititan', 66], ['volcaniclaw', 67], ['helimane', 68], ['infernovix', 68], ['granititan', 69], ['saharawyrm', 70], ['mountaintitan', 72]];

export const GYM5_TEAM: [string, number][] = [['tidelord', 59], ['abyssaga', 60], ['aegislume', 61], ['rosaluna', 61], ['reefsovereign', 62], ['kelptitan', 63], ['reeflord', 65]];

export const GYM4_TEAM: [string, number][] = [['briarlord', 20], ['empressbloom', 21], ['thornsovereign', 23]];


export type Wanderer = {

  name: string; level: number; x: number; y: number; color: string; hair: string;

  route: [number, number][]; wp: number; pause: number; faceX: number; faceY: number; moving: boolean;

  companion?: string; cx: number; cy: number; tx?: number; ty?: number; region?: string;

};

export function makeWanderers(): Wanderer[] {

  /* No fake players: App fills this from Supabase Realtime presence. */

  return [];

}

/* NPCs and roamers move with their town cluster on the bigger map. */

NPCS.forEach((n) => { const q = oldPosShift(n.x, n.y); n.x = q.x; n.y = q.y; });

/* feature63: town NPCs move with their town; route NPCs stay on routes. */

const TOWN_NPC_IDS = new Set(['mira', 'judge_vera', 'tutor_kai', 'bram', 'miner', 'brannock', 'ashka', 'vega',

  'folk_marinajr', 'folk_fernwick', 'folk_ingrid', 'folk_coral', 'folk_sahara', 'folk_prisma', 'folk_tempest']);

NPCS.forEach((n) => {

  if (TOWN_NPC_IDS.has(n.id)) { const q = valeLayoutShift(n.x, n.y); n.x = q.x; n.y = q.y; }

  if (n.id === 'noor') { n.x = 132.5; n.y = 60.5; }

  if (n.id === 'folk_wren') { n.x = 50.5; n.y = 96.5; }

  if (n.id === 'pip') { n.x = 44.5; n.y = 94.5; }

  if (n.id === 'theo') { n.x = 108; n.y = 108; }

  if (n.id === 'rowan') { n.x = 60; n.y = 102; }

  if (n.id === 'zainab') { n.x = 112; n.y = 110; }

  if (n.id === 'bibi') { n.x = 88; n.y = 68; }

  /* Placement validation: these landed inside buildings / on solid tiles
     after the town-cluster shifts, so pin them to nearby plaza/road tiles. */

  if (n.id === 'fisher') { n.x = 118.5; n.y = 43.5; }

  if (n.id === 'miner') { n.x = 185.5; n.y = 98.5; }

  if (n.id === 'vega') { n.x = 193.5; n.y = 34.5; }

  if (n.id === 'brannock') { n.x = 197.5; n.y = 98.5; }

  if (n.id === 'dario') { n.x = 46.5; n.y = 65.5; }

  if (n.id === 'falk') { n.x = 187.5; n.y = 12.5; }

  if (n.id === 'marco') { n.x = 160.5; n.y = 100.5; }

});

WILD_ROAMERS.forEach((r) => { const q = oldPosShift(r.x, r.y); r.x = q.x; r.y = q.y; });

/* feature63: roamers that landed in moved towns / wrong-level zones */

WILD_ROAMERS.forEach((r) => {

  if (r.speciesId === 'pebblepaw') { r.x = 48; r.y = 108; }

  if (r.speciesId === 'noctivane') { r.x = 48.5; r.y = 24.5; }

  if (r.speciesId === 'cindervix') { r.x = 56; r.y = 88; }

  if (r.speciesId === 'shellume') { r.x = 84.5; r.y = 66.5; }

  if (r.speciesId === 'lagoonaga') { r.x = 90.5; r.y = 66.5; }

  if (r.speciesId === 'alloyhorn') { r.x = 164; r.y = 84; r.level = 44; }

  /* Placement validation: keep every roamer on reachable grass outside
     town cores, with its whole wander footprint clear of solids/water. */

  if (r.speciesId === 'petalume') { r.x = 43.5; r.y = 88.5; }

  if (r.speciesId === 'lagoonix') { r.x = 80.5; r.y = 66.5; }

  if (r.speciesId === 'chillipen') { r.x = 120.5; r.y = 51.5; }

  if (r.speciesId === 'verdanodon') { r.x = 40.5; r.y = 64.5; }

  if (r.speciesId === 'magmaclaw') { r.x = 127.5; r.y = 118.5; }

  if (r.speciesId === 'erupticlaw') { r.x = 151.5; r.y = 117.5; }

  if (r.speciesId === 'solcub') { r.x = 180.5; r.y = 113.5; }

  if (r.speciesId === 'solmane') { r.x = 171.5; r.y = 87.5; }

  if (r.speciesId === 'infernovix') { r.x = 187.5; r.y = 76.5; }

});

/* Cottage sits inside Verdant Hollow's footprint. */


/* ================= REGIONS =================

   Each region is an INDEPENDENT dataset: its own map, buildings, NPCs,

   signs, shrines, spawn tables and zones. Editing region 1 (the Vale)

   never touches region 2 (the Astra Reach) and vice versa. The exports

   above are live bindings; setActiveRegion swaps them to the active

   region's dataset, so renderer/battles/overworld code is shared.

   Events declare a scope: 'vale' | 'astra' | 'both'. */

export type EventScope = RegionId | 'both';

export const eventAppliesToRegion = (scope: EventScope, region: RegionId) => scope === 'both' || scope === region;

export type RegionEvent = { id: string; scope: EventScope; name: string };

export const REGION_EVENTS: RegionEvent[] = [

  /* Future events go here, e.g. { id: 'starfall_weekend', scope: 'astra', name: 'Starfall Weekend' } */

];

export const REGION_NAMES: Record<RegionId, string> = { vale: 'the Vale', astra: 'the Astra Reach' };

/* Portal shrine endpoints per region. */

export const PORTAL_POINTS: Record<RegionId, { x: number; y: number }> = {

  vale: { x: 100, y: 112 },

  astra: { x: 96, y: 108 },

};

export const REGION_ARRIVAL: Record<RegionId, { x: number; y: number }> = {

  vale: { x: 80, y: 108.5 },

  astra: { x: 96, y: 110.5 },

};


/* ---- Astra Reach towns: 7 towns + citadel, two branches converging north ---- */

export const ASTRA_TOWNS = [

  { name: 'Lumenfall', cx: 96, cy: 108, roof: '#7a5fa8', wall: '#f6f0ff', min: 5, max: 8, blurb: 'Arrival hub of the Astra Reach. The return shrine stands in the crater plaza.' },

  { name: 'Prismere', cx: 48, cy: 88, roof: '#2e86c9', wall: '#eef6ff', min: 8, max: 12, blurb: 'Crystal lake town. Glass reeds chime when the wind crosses the water.' },

  { name: 'Verdigris Hollow', cx: 32, cy: 56, roof: '#2e8b7a', wall: '#eafaf5', min: 15, max: 19, blurb: 'Copper-green crystal forest. The trees here grew around fallen stars.' },

  { name: 'Frostveil', cx: 56, cy: 24, roof: '#7ec8f7', wall: '#fff8ee', min: 29, max: 33, blurb: 'Aurora snowfields. On clear nights the sky itself seems to breathe.' },

  { name: 'Cindervault', cx: 144, cy: 88, roof: '#c93a12', wall: '#fff1e6', min: 8, max: 12, blurb: 'Ember caverns and obsidian streets, warm underfoot all year.' },

  { name: 'Galewatch', cx: 160, cy: 56, roof: '#3d6ac9', wall: '#e8f6ff', min: 15, max: 19, blurb: 'Wind cliffs and sky bridges. Hold onto your hat, and your beast.' },

  { name: 'Umbrafen', cx: 136, cy: 24, roof: '#5b4a7a', wall: '#f0eaf8', min: 29, max: 33, blurb: 'Shadow marsh lit by glowing fungi. Beautiful, if you watch your step.' },

  { name: 'Astral Citadel', cx: 96, cy: 16, roof: '#b8860b', wall: '#fff8e6', min: 45, max: 49, blurb: 'Crystal spires above the clouds. The Archon waits within.' },

];

export function astraZoneAt(x: number, y: number): string {

  for (const t of ASTRA_TOWNS) if (x >= t.cx - 17 && x < t.cx + 17 && y >= t.cy - 13 && y < t.cy + 13) return t.name;

  if (y < 36 && x >= 76 && x < 116) return 'Citadel Approach';

  if (x < 72 && y >= 76) return 'Prismere Shore';

  if (x < 64 && y >= 40) return 'Verdigris Wilds';

  if (x < 80) return 'Frostveil Expanse';

  if (x >= 120 && y >= 76) return 'Cindervault Depths';

  if (x >= 128 && y >= 40) return 'Galewatch Cliffs';

  if (x >= 112) return 'Umbrafen Marsh';

  return 'Lumenfall Fields';

}

const astraBuildings: Building[] = [];

for (const t of ASTRA_TOWNS) {

  astraBuildings.push(

    { x: t.cx - 13, y: t.cy - 9, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },

    { x: t.cx + 8, y: t.cy - 9, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },

    { x: t.cx - 13, y: t.cy + 4, w: 5, h: 5, label: 'HOUSE', roof: t.roof, wall: t.wall, kind: 'house' },

    { x: t.cx + 8, y: t.cy + 4, w: 5, h: 5, label: 'HOUSE', roof: t.roof, wall: t.wall, kind: 'house' },

  );

  if (t.name === 'Astral Citadel') astraBuildings.push({ x: t.cx - 3, y: t.cy - 11, w: 6, h: 6, label: 'CITADEL', roof: '#7a5fa8', wall: '#f6f0ff', kind: 'citadel' });

  else if (t.name !== 'Lumenfall') astraBuildings.push({ x: t.cx - 3, y: t.cy - 11, w: 6, h: 6, label: 'WARDEN HALL', roof: t.roof, wall: t.wall, kind: 'warden' });

}

const astraNpcs: Npc[] = [];

const astraTrainers: Record<string, { team: [string, number][]; reward: number; winLine: string }> = {};

const ASTRA_FOLK: [string, string, string][] = [

  ['astra_folk_lumen', 'Selene', 'You came through the shrine! Welcome to Lumenfall. The west road leads to Prismere, the east to Cindervault. Both climb to the Citadel eventually.'],

  ['astra_folk_prism', 'Maris', 'Prismere lake froze into crystal one winter and never quite melted. The reeds still chime at dawn.'],

  ['astra_folk_verd', 'Copper', 'Verdigris Hollow. Mind the crystal roots, they grow an inch a year and trip everyone.'],

  ['astra_folk_frost', 'Aurora', 'Frostveil nights are the best in the Reach. Wrap up warm and watch the sky.'],

  ['astra_folk_cinder', 'Ember', 'Cindervault streets are warm underfoot. Great in winter, brave in summer.'],

  ['astra_folk_gale', 'Zephyr', 'Galewatch! The sky bridges sing when the wind is right. Hold the rail.'],

  ['astra_folk_umbra', 'Nocturne', 'Umbrafen glows after dark. Follow the fungi, they mark the safe paths.'],

  ['astra_folk_citadel', 'Acolyte Lyra', 'The Astral Citadel. The Archon receives only trainers the Wardens have tested.'],

];

ASTRA_TOWNS.forEach((t, i) => {

  const [fid, fname, line] = ASTRA_FOLK[i];

  astraNpcs.push({ id: fid, name: fname, x: t.cx - 6.5, y: t.cy + 1.5, color: t.roof, hair: '#2c1a4a', kind: 'folk', lines: [line] });

  if (t.name !== 'Lumenfall' && t.name !== 'Astral Citadel') {

    const tid = `astra_trainer_${i}`;

    astraNpcs.push({ id: tid, name: `Trainer ${['Vespera','Tarn','Isolde','Rook','Sirocco','Mirelle'][i - 1] || 'Astra'}`, x: t.cx + 6.5, y: t.cy + 1.5, color: t.roof, hair: '#141414', kind: 'trainer', lines: [`The ${t.name} road tests everyone. Show me your team!`] });

    const astraTeams: Record<string, string[]> = {

      Prismere: ['crystagion', 'aegislume', 'rosaluna'],

      'Verdigris Hollow': ['sporelord', 'sylvatitan', 'empressbloom'],

      Frostveil: ['ursaglacia', 'frostpaladin', 'auroraempress'],

      Cindervault: ['volcaniclaw', 'infernovix', 'emberempress'],

      Galewatch: ['tempestwolf', 'eclipsevane', 'galepetrel'],

      Umbrafen: ['eclipsemoth', 'mirewraith', 'sonivampire'],

    };

    const teamIds = astraTeams[t.name] || ['crystagion', 'rosaluna', 'helimane'];

    astraTrainers[tid] = { team: [[teamIds[0], t.min + 2], [teamIds[1], t.min + 3], [teamIds[2], t.max]], reward: 250 + t.max * 35, winLine: '"Strong. The Wardens will want to see that team."' };

  }

});

/* Astra beast set pools (Phase 1): 2 exclusive lines per area plus the

   shared pool (4 new lines + familiar Astrhoot/Caphopper/Petalume lines).

   Pool entries are weighted by repetition: exclusives x3, new shared x2,

   familiar x1, so familiar lines are ~10% of all encounters. Levels are

   seal-scaled at encounter time via astraWildBand; min/max here are the

   0-seal defaults. */

const ASTRA_EXCLUSIVES: Record<string, [string, string, string][]> = {

  Lumenfall: [['soluma', 'dawnsilk', 'solmothra'], ['glimfaun', 'glowstag', 'radiantler']],

  Prismere: [['prislet', 'crystotter', 'prismotter'], ['lunajell', 'tideveil', 'mareluna']],

  Cindervault: [['embertle', 'magmatle', 'vaultortoise'], ['cindbug', 'forgebeetle', 'anvilisk']],

  'Verdigris Hollow': [['verdlet', 'patinolem', 'verdigrarch'], ['sproutail', 'peavine', 'patinacock']],

  Galewatch: [['zephlet', 'galewing', 'galestrel'], ['breezray', 'kitely', 'stratoray']],

  Frostveil: [['rimekit', 'rimelune', 'boreavix'], ['glacub', 'snowpard', 'noctipard']],

  Umbrafen: [['shroomlet', 'fungoad', 'mycelord'], ['shadlet', 'umbraeel', 'abyssombra']],

  'Astral Citadel': [['novlet', 'astralancer', 'celestiknight'], ['comlet', 'cometdrake', 'astralagon']],

};

const ASTRA_SHARED: [string, string, string][] = [

  ['solkit', 'embermane', 'heliorion'], ['lunaxo', 'tidelotl', 'selenotl'],

  ['stellit', 'novawing', 'astralark'], ['neblet', 'staraslug', 'galaxopod'],

];

const ASTRA_FAMILIAR: [string, string, string][] = [

  ['astrhoot', 'cosmihoot', 'cosmovant'], ['caphopper', 'myceliking', 'myceliking'],

  ['petalume', 'rosalume', 'rosaluna'],

];

const astraPoolFor = (area: string, stage: number) => [

  ...(ASTRA_EXCLUSIVES[area] || []).flatMap((l) => [l[stage], l[stage], l[stage]]),

  ...ASTRA_SHARED.flatMap((l) => [l[stage], l[stage]]),

  ...ASTRA_FAMILIAR.map((l) => l[stage]),

];

const ASTRA_ZONE_AREA: Record<string, string> = {

  'Lumenfall Fields': 'Lumenfall', 'Prismere Shore': 'Prismere', 'Cindervault Depths': 'Cindervault',

  'Verdigris Wilds': 'Verdigris Hollow', 'Galewatch Cliffs': 'Galewatch', 'Frostveil Expanse': 'Frostveil',

  'Umbrafen Marsh': 'Umbrafen', 'Citadel Approach': 'Astral Citadel',

};

const astraEncounters: Record<string, { pool: string[]; min: number; max: number }> = {};

const astraStage2Pools: Record<string, string[]> = {};

const astraFinalPools: Record<string, string[]> = {};

const astraStage2Levels: Record<string, [number, number]> = {};

const astraFinalLevels: Record<string, [number, number]> = {};

const astraZoneFlag: Record<string, string> = {};

for (const zone of [...ASTRA_TOWNS.map((t) => t.name), ...Object.keys(ASTRA_ZONE_AREA)]) {

  const area = ASTRA_ZONE_AREA[zone] || zone;

  const band: [number, number] = area === 'Lumenfall' ? [5, 8] : area === 'Astral Citadel' ? [45, 49] : [8, 12];

  astraEncounters[zone] = { pool: astraPoolFor(area, 0), min: band[0], max: band[1] };

  astraStage2Pools[zone] = astraPoolFor(area, 1); astraFinalPools[zone] = astraPoolFor(area, 2);

  astraStage2Levels[zone] = band; astraFinalLevels[zone] = band;

  astraZoneFlag[zone] = `visited_${zone.toLowerCase().replace(/[^a-z]+/g, '_')}`;

}

function buildAstraMap(): string[][] {

  const W = 192; const H = 128;

  const g: string[][] = Array.from({ length: H }, () => Array(W).fill('.'));

  const set = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };

  const hash = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {

    const zone = astraZoneAt(x, y);

    let c = '.';

    if (zone === 'Frostveil' || zone === 'Frostveil Expanse') c = 'n';

    else if (zone === 'Cindervault' || zone === 'Cindervault Depths') c = hash(x, y, 3) > 0.82 ? 'l' : 'r';

    else if (zone === 'Umbrafen' || zone === 'Umbrafen Marsh') c = hash(x, y, 4) > 0.7 ? 'W' : '.';

    else if (hash(x, y, 5) > 0.93) c = 'c';

    if (hash(x, y, 6) > 0.86) c = ',';

    g[y][x] = c;

  }

  /* Prismere crystal lake */

  for (let y = 78; y < 98; y++) for (let x = 58; x < 76; x++) if (Math.hypot((x - 67) / 9, (y - 88) / 10) < 1) set(x, y, 'W');

  /* Paths between town centres (L-shaped roads) */

  const road = (ax: number, ay: number, bx: number, by: number) => {

    let x = ax; let y = ay;

    while (x !== bx) { set(x, y, '='); set(x, y + 1, '='); x += Math.sign(bx - x); }

    while (y !== by) { set(x, y, '='); set(x + 1, y, '='); y += Math.sign(by - y); }

    set(bx, by, '='); set(bx + 1, by + 1, '=');

  };

  const C = Object.fromEntries(ASTRA_TOWNS.map((t) => [t.name, t]));

  road(C['Lumenfall'].cx, C['Lumenfall'].cy, C['Prismere'].cx, C['Prismere'].cy);

  road(C['Prismere'].cx, C['Prismere'].cy, C['Verdigris Hollow'].cx, C['Verdigris Hollow'].cy);

  road(C['Verdigris Hollow'].cx, C['Verdigris Hollow'].cy, C['Frostveil'].cx, C['Frostveil'].cy);

  road(C['Frostveil'].cx, C['Frostveil'].cy, C['Astral Citadel'].cx, C['Astral Citadel'].cy);

  road(C['Lumenfall'].cx, C['Lumenfall'].cy, C['Cindervault'].cx, C['Cindervault'].cy);

  road(C['Cindervault'].cx, C['Cindervault'].cy, C['Galewatch'].cx, C['Galewatch'].cy);

  road(C['Galewatch'].cx, C['Galewatch'].cy, C['Umbrafen'].cx, C['Umbrafen'].cy);

  road(C['Umbrafen'].cx, C['Umbrafen'].cy, C['Astral Citadel'].cx, C['Astral Citadel'].cy);

  /* Town plazas */

  for (const t of ASTRA_TOWNS) for (let y = t.cy - 12; y < t.cy + 12; y++) for (let x = t.cx - 16; x < t.cx + 16; x++) {

    if (Math.abs(x - t.cx) <= 15 && Math.abs(y - t.cy) <= 11 && g[y][x] !== 'W') set(x, y, hash(x, y, 7) > 0.9 ? 'f' : 'P');

  }

  /* Scatter trees/rocks outside towns and roads */

  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {

    if (g[y][x] !== '.' && g[y][x] !== 'n') continue;

    if (ASTRA_TOWNS.some((t) => Math.abs(x - t.cx) < 18 && Math.abs(y - t.cy) < 14)) continue;

    const h = hash(x, y, 8);

    if (h > 0.94) set(x, y, 'T'); else if (h > 0.905) set(x, y, 'R');

  }

  for (let x = 0; x < W; x++) for (const y of [0, 1, H - 2, H - 1]) set(x, y, (x + y) % 5 === 0 ? 'M' : 'T');

  for (let y = 0; y < H; y++) for (const x of [0, 1, W - 2, W - 1]) set(x, y, (x + y) % 5 === 0 ? 'M' : 'T');

  for (const b of astraBuildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');

  Object.keys(astraSigns).forEach((k) => { const [x, y] = k.split(',').map(Number); if (g[y][x] !== 'H') set(x, y, 'S'); });

  plantGrassClusters(g, W, H, 2,

    (x, y) => ASTRA_TOWNS.some((t) => Math.abs(x - t.cx) <= 16 && Math.abs(y - t.cy) <= 12),

    [{ x: 96, y: 108 }, { x: 90, y: 104 }]);

  return g;

}

const astraSigns: Record<string, string> = {};

for (const t of ASTRA_TOWNS) astraSigns[`${t.cx - 2},${t.cy + 6}`] = `${t.name} — ${t.blurb}`;

type RegionData = {

  mapW: number; mapH: number; map: string[][]; buildings: Building[]; npcs: Npc[];

  trainers: typeof TRAINERS; signs: Record<string, string>; lamps: typeof LAMPS; flowerbeds: typeof FLOWERBEDS;

  fountain: { x: number; y: number }; shrines: Shrine[]; portal: { x: number; y: number; color: string };

  townCenters: { x: number; y: number }[]; allZones: string[]; zoneLocks: typeof ZONE_LOCKS; zoneFlag: Record<string, string>;

  encounters: typeof ENCOUNTERS; stage2Pools: typeof STAGE2_POOLS; finalPools: typeof FINAL_POOLS;

  stage2Levels: typeof STAGE2_LEVELS; finalLevels: typeof FINAL_LEVELS; roamers: Roamer[];

  nightPool: string[]; weatherPools: typeof WEATHER_POOLS;

};

const VALE_REGION: RegionData = {

  mapW: MAP_W, mapH: MAP_H, map: MAP, buildings: BUILDINGS, npcs: NPCS, trainers: TRAINERS,

  signs: SIGNS, lamps: LAMPS, flowerbeds: FLOWERBEDS, fountain: FOUNTAIN, shrines: SHRINES,

  portal: PORTAL_SHRINE, townCenters: TOWN_SHRINE_CENTERS, allZones: ALL_ZONES, zoneLocks: ZONE_LOCKS,

  zoneFlag: ZONE_FLAG, encounters: ENCOUNTERS, stage2Pools: STAGE2_POOLS, finalPools: FINAL_POOLS,

  stage2Levels: STAGE2_LEVELS, finalLevels: FINAL_LEVELS, roamers: WILD_ROAMERS,

  nightPool: NIGHT_POOL, weatherPools: WEATHER_POOLS,

};

const ASTRA_REGION: RegionData = {

  mapW: 192, mapH: 128, map: buildAstraMap(), buildings: astraBuildings, npcs: astraNpcs, trainers: astraTrainers,

  signs: astraSigns,

  lamps: ASTRA_TOWNS.flatMap((t) => [[t.cx - 8, t.cy - 4], [t.cx + 7, t.cy + 6]]) as unknown as typeof LAMPS,

  flowerbeds: ASTRA_TOWNS.map((t) => [t.cx + 5, t.cy - 5]) as unknown as typeof FLOWERBEDS,

  fountain: { x: 90, y: 104 },

  shrines: [

    { speciesId: 'aurorath', x: 56, y: 24, level: 50, color: '#7ec8f7', hint: 'Frostveil', lore: 'A sealed ancient shrine. The aurora bends around it, but nothing answers from within.', dormant: true },

    { speciesId: 'eclipsara', x: 136, y: 24, level: 50, color: '#5b4a7a', hint: 'Umbrafen', lore: 'A sealed ancient shrine. The marsh fungi dim around its cold, silent altar.', dormant: true },

    { speciesId: 'astralsteed', x: 160, y: 56, level: 55, color: '#3d6ac9', hint: 'Galewatch', lore: 'A sealed ancient shrine. Wind circles the altar, but no hoofbeats answer.', dormant: true },

    { speciesId: 'citadarch', x: 96, y: 16, level: 58, color: '#b8860b', hint: 'Astral Citadel', lore: 'The Citadel guardian has not moved in a thousand years. It will wake only for a trainer who has defeated the Archon.', requiresArchon: true },

  ], portal: { x: 96, y: 108, color: '#c9b8ff' },

  townCenters: ASTRA_TOWNS.map((t) => ({ x: t.cx, y: t.cy })),

  allZones: [...ASTRA_TOWNS.map((t) => t.name), 'Lumenfall Fields', 'Prismere Shore', 'Verdigris Wilds', 'Frostveil Expanse', 'Cindervault Depths', 'Galewatch Cliffs', 'Umbrafen Marsh', 'Citadel Approach'],

  zoneLocks: ASTRA_ZONE_LOCKS, zoneFlag: astraZoneFlag, encounters: astraEncounters,

  stage2Pools: astraStage2Pools, finalPools: astraFinalPools, stage2Levels: astraStage2Levels,

  finalLevels: astraFinalLevels,

  roamers: [

    { speciesId: 'celestiknight', x: 105.5, y: 33.5, r: 2.2, phase: 0, level: 52, tier: 'final' },

  ],

  nightPool: ['astrhoot', 'shadlet', 'lunajell'],

  weatherPools: { Rain: ['prislet', 'lunaxo'], Storm: ['zephlet', 'stellit'], Snow: ['rimekit', 'glacub'], Fog: ['shroomlet', 'neblet'] },

};

export const REGIONS: Record<RegionId, RegionData> = { vale: VALE_REGION, astra: ASTRA_REGION };

export function setActiveRegion(id: RegionId) {

  const r = REGIONS[id] || VALE_REGION;

  activeRegionId = REGIONS[id] ? id : 'vale';

  MAP_W = r.mapW; MAP_H = r.mapH; MAP = r.map; BUILDINGS = r.buildings; NPCS = r.npcs;

  TRAINERS = r.trainers; SIGNS = r.signs; LAMPS = r.lamps; FLOWERBEDS = r.flowerbeds;

  FOUNTAIN = r.fountain; SHRINES = r.shrines; PORTAL_SHRINE = r.portal;

  TOWN_SHRINE_CENTERS = r.townCenters; ALL_ZONES = r.allZones; ZONE_LOCKS = r.zoneLocks;

  ZONE_FLAG = r.zoneFlag; ENCOUNTERS = r.encounters; STAGE2_POOLS = r.stage2Pools;

  FINAL_POOLS = r.finalPools; STAGE2_LEVELS = r.stage2Levels; FINAL_LEVELS = r.finalLevels;

  WILD_ROAMERS = r.roamers; NIGHT_POOL = r.nightPool; WEATHER_POOLS = r.weatherPools;

}


/* Which regions a species spawns wild in (for tracker messaging when

   it has no spawn in the region the player is standing in). */

export function speciesSpawnRegions(speciesId: string): RegionId[] {

  /* Special legendary encounters, not in any pool: Pelagorath at Mirror Lake,
     Solarix at Cinder Hills and Emberfall Basin. Both Vale only. */
  if (speciesId === 'solarix' || speciesId === 'pelagorath') return ['vale'];

  if (ASTRA_LEGENDARIES.some((l) => l.id === speciesId)) return ['astra'];

  const out: RegionId[] = [];

  for (const id of ['vale', 'astra'] as RegionId[]) {

    const r = REGIONS[id];

    const hit = r.shrines.some((sh) => sh.speciesId === speciesId && !sh.dormant)

      || r.roamers.some((ro) => ro.speciesId === speciesId)

      || Object.values(r.encounters).some((t) => t.pool.includes(speciesId))

      || Object.values(r.stage2Pools).some((pool) => pool.includes(speciesId))

      || Object.values(r.finalPools).some((pool) => pool.includes(speciesId))

      || r.nightPool.includes(speciesId)

      || Object.values(r.weatherPools).some((pool) => pool.includes(speciesId));

    if (hit) out.push(id);

  }

  return out;

}


