import { useEffect, useRef, useState } from 'react';
import {
  Backpack, BookOpen, CheckCircle2,
  Circle, CircleDot, Coins, FlaskConical, Heart, HelpCircle, Loader2, LogOut, Map as MapIcon,
  MessageCircle, Minus, PawPrint, Play, Plus, RefreshCw, Save, ScrollText, Search, Send, Settings, Sparkles,
  Store, Swords, Trash2, Trophy, UserPlus, X,
} from 'lucide-react';
import sheet1Url from './725bb0bd767d8cc8-monsters_sheet1_cutout.png';
import sheet2Url from './c388e1ab23924420-monsters_sheet2_cutout.png';
import sheet3Url from './fd49ecec12868558-monsters_sheet3_cutout.png';
import sheet4Url from './08e40b85e139f512-monsters_sheet4_cutout.png';
import evoSheet1Url from './5b50237f897535c4-evo_sheet1_cutout.png';
import evoSheet2Url from './4c8a9f2da4163c5a-evo_sheet2_cutout.png';
import evoSheet3Url from './4767f8b450e23a6e-evo_sheet3_cutout.png';
import evoSheet4Url from './7b56ace8e7ba25b0-evo_sheet4_cutout.png';
import evoSheet5Url from './bb9aab32f69563bc-evo_sheet5_cutout.png';
import legendarySheet1Url from './052f98452441d937-legendary_sheet1_cutout.png';
import legendarySheet2Url from './17452799cfa12f00-legendary_sheet2_cutout.png';
import wave2Sheet1Url from './wave2_sheet1_cutout.png';
import wave2Sheet2Url from './wave2_sheet2_cutout.png';
import wave2Sheet3Url from './wave2_sheet3_cutout.png';
import wave2Sheet4Url from './wave2_sheet4_cutout.png';
import batch2Sheet1Url from './batch2_sheet1_cutout.png';
import batch2Sheet2Url from './batch2_sheet2_cutout.png';
import batch2Sheet3Url from './batch2_sheet3_cutout.png';
import batch2Sheet4Url from './batch2_sheet4_cutout.png';
import batch3Sheet1Url from './batch3_sheet1_cutout.png';
import batch3Sheet2Url from './batch3_sheet2_cutout.png';
import batch3Sheet3Url from './batch3_sheet3_cutout.png';
import batch3Sheet4Url from './batch3_sheet4_cutout.png';
import batch4Sheet1Url from './batch4_sheet1_cutout.png';
import batch4Sheet2Url from './batch4_sheet2_cutout.png';
import batch4Sheet3Url from './batch4_sheet3_cutout.png';
import batch4Sheet4Url from './batch4_sheet4_cutout.png';
import batch5Sheet1Url from './batch5_sheet1_cutout.png';
import batch5Sheet2Url from './batch5_sheet2_cutout.png';
import batch5Sheet3Url from './batch5_sheet3_cutout.png';
import batch5Sheet4Url from './batch5_sheet4_cutout.png';
import batch6Sheet1Url from './batch6_sheet1_cutout.png';
import batch6Sheet2Url from './batch6_sheet2_cutout.png';
import batch6Sheet3Url from './batch6_sheet3_cutout.png';
import batch6Sheet4Url from './batch6_sheet4_cutout.png';
import batch7Sheet1Url from './batch7_sheet1_cutout.png';
import finalSheet1Url from './final_sheet1_cutout.png';
import finalSheet2Url from './final_sheet2_cutout.png';
import terrain1Url from './terrain1.png';
import terrain2Url from './terrain2.png';
import terrain3Url from './terrain3.png';
import buildings1Url from './buildings1_cutout.png';
import buildings2Url from './buildings2_cutout.png';
import buildings3Url from './buildings3_cutout.png';
import buildings4Url from './buildings4_cutout.png';
import props1Url from './props1_cutout.png';
import props2Url from './props2_cutout.png';
import props3Url from './props3_cutout.png';
import props4Url from './props4_cutout.png';

/* Supplied transparent sprite sheets, each a 2x2 grid. A species stores its
   sheet + quadrant (col,row); DOM sprites slice via background-position and
   canvas sprites via drawImage source-rect = that quarter of the sheet.
   Sheet 1 bottom-right quadrant is deliberately never referenced.
   All 11 compressed sheets are bundled, so every species — base forms
   (sheets 0-3), evolved and final forms plus Solarix/Pelagorath
   (sheets 4-8), and the shrine legendaries (sheets 9-10) — renders its
   real sprite. The SVG creature is only a loading/error fallback. */
const SHEETS = [
  sheet1Url, sheet2Url, sheet3Url, sheet4Url,
  evoSheet1Url, evoSheet2Url, evoSheet3Url, evoSheet4Url, evoSheet5Url,
  legendarySheet1Url, legendarySheet2Url,
  wave2Sheet1Url, wave2Sheet2Url, wave2Sheet3Url, wave2Sheet4Url, /* sheets 11-14: wave 2 */
  batch2Sheet1Url, batch2Sheet2Url, batch2Sheet3Url, batch2Sheet4Url, /* sheets 15-18: batch 2 */
  batch3Sheet1Url, batch3Sheet2Url, batch3Sheet3Url, batch3Sheet4Url, /* sheets 19-22: batch 3 */
  batch4Sheet1Url, batch4Sheet2Url, batch4Sheet3Url, batch4Sheet4Url, /* sheets 23-26: batch 4 */
  batch5Sheet1Url, batch5Sheet2Url, batch5Sheet3Url, batch5Sheet4Url, /* sheets 27-30: batch 5 */
  batch6Sheet1Url, batch6Sheet2Url, batch6Sheet3Url, batch6Sheet4Url, /* sheets 31-34: batch 6 */
  batch7Sheet1Url, /* sheet 35: batch 7, monster 100 */
  finalSheet1Url, finalSheet2Url, /* sheets 36-37: final forms */
];
const SPRITE_IMGS: (HTMLImageElement | null)[] = SHEETS.map(() => null);
/* painted terrain textures: 3 sheets, each a 2x2 of ground textures */
const TERRAIN_URLS = [terrain1Url, terrain2Url, terrain3Url];
const TERRAIN_IMGS: (HTMLImageElement | null)[] = TERRAIN_URLS.map(() => null);
const BUILDING_URLS = [buildings1Url, buildings2Url, buildings3Url, buildings4Url];
const BUILDING_IMGS: (HTMLImageElement | null)[] = BUILDING_URLS.map(() => null);
const PROP_URLS = [props1Url, props2Url, props3Url, props4Url];
const PROP_IMGS: (HTMLImageElement | null)[] = PROP_URLS.map(() => null);
/* tile char -> [sheet, col, row] */
const TILE_TEXTURE: Record<string, [number, number, number]> = {
  '.': [0, 0, 0], 'f': [0, 1, 0], ',': [0, 0, 1], 'F': [0, 1, 1],
  '=': [1, 0, 0], 'P': [2, 1, 1], 'r': [1, 1, 0], 'R': [1, 1, 0], 'M': [1, 1, 0], 's': [1, 0, 1], 'd': [1, 0, 1], 'n': [1, 1, 1],
  'W': [2, 0, 0], 'l': [2, 1, 0], 'c': [2, 0, 1], 'B': [2, 1, 1],
};
function preloadSprites(onReady?: () => void) {
  TERRAIN_URLS.forEach((url, i) => {
    if (TERRAIN_IMGS[i]) return;
    const img = new Image(); img.src = url; TERRAIN_IMGS[i] = img;
  });
  BUILDING_URLS.forEach((url, i) => {
    if (BUILDING_IMGS[i]) return;
    const img = new Image(); img.src = url; BUILDING_IMGS[i] = img;
  });
  PROP_URLS.forEach((url, i) => {
    if (PROP_IMGS[i]) return;
    const img = new Image(); img.src = url; PROP_IMGS[i] = img;
  });
  SHEETS.forEach((url, i) => {
    if (!url) return;
    if (SPRITE_IMGS[i]) { if (SPRITE_IMGS[i]!.complete && onReady) onReady(); return; }
    const img = new Image();
    img.onload = () => { if (onReady) onReady(); };
    img.src = url;
    SPRITE_IMGS[i] = img;
  });
}

/* ---------------- data ---------------- */

type MoveDef = { name: string; type: string; power: number; acc: number; fx?: string };
const MOVES: Record<string, MoveDef> = {
  tackle: { name: 'Tackle', type: 'Plain', power: 38, acc: 100 },
  quickjab: { name: 'Quick Jab', type: 'Plain', power: 34, acc: 100 },
  ember: { name: 'Ember Puff', type: 'Ember', power: 46, acc: 95 },
  flamefang: { name: 'Flame Fang', type: 'Ember', power: 58, acc: 90 },
  vine: { name: 'Vine Snap', type: 'Leaf', power: 46, acc: 95 },
  spore: { name: 'Spore Burst', type: 'Leaf', power: 56, acc: 88 },
  bubble: { name: 'Bubble Jet', type: 'Splash', power: 46, acc: 95 },
  tide: { name: 'Tide Slap', type: 'Splash', power: 58, acc: 90 },
  zap: { name: 'Static Zap', type: 'Spark', power: 46, acc: 95 },
  voltbite: { name: 'Volt Bite', type: 'Spark', power: 58, acc: 90 },
  pebble: { name: 'Pebble Toss', type: 'Stone', power: 48, acc: 92 },
  rockroll: { name: 'Rock Roll', type: 'Stone', power: 60, acc: 86 },
  gust: { name: 'Gust Wing', type: 'Gale', power: 46, acc: 95 },
  cyclone: { name: 'Cyclone Spin', type: 'Gale', power: 58, acc: 88 },
  shade: { name: 'Shade Nip', type: 'Shade', power: 50, acc: 94 },
  umbral: { name: 'Umbral Claw', type: 'Shade', power: 60, acc: 88 },
  frost: { name: 'Frost Breath', type: 'Frost', power: 48, acc: 94 },
  icicle: { name: 'Icicle Jab', type: 'Frost', power: 60, acc: 88 },
  coral: { name: 'Coral Spike', type: 'Splash', power: 54, acc: 92 },
  thorn: { name: 'Thorn Rush', type: 'Leaf', power: 56, acc: 90 },
  fernlash: { name: 'Fern Lash', type: 'Leaf', power: 54, acc: 92 },
  hootgust: { name: 'Hoot Gust', type: 'Gale', power: 54, acc: 92 },
  mudsplash: { name: 'Mud Splash', type: 'Splash', power: 52, acc: 94 },
  reeddart: { name: 'Reed Dart', type: 'Gale', power: 52, acc: 94 },
  magmabite: { name: 'Magma Bite', type: 'Ember', power: 60, acc: 88 },
  basaltbash: { name: 'Basalt Bash', type: 'Stone', power: 62, acc: 86 },
  glintshard: { name: 'Glint Shard', type: 'Frost', power: 58, acc: 90 },
  petaldance: { name: 'Petal Dance', type: 'Gale', power: 56, acc: 92 },
  moonbeam: { name: 'Moonbeam', type: 'Shade', power: 58, acc: 92 },
  solflare: { name: 'Sol Flare', type: 'Ember', power: 60, acc: 90 },
  steelhorn: { name: 'Steel Horn', type: 'Stone', power: 60, acc: 90 },
  crystalprance: { name: 'Crystal Prance', type: 'Frost', power: 58, acc: 92 },
  stormwool: { name: 'Storm Wool', type: 'Spark', power: 56, acc: 92 },
  lavaclaw: { name: 'Lava Claw', type: 'Ember', power: 58, acc: 92 },
  tidewyrm: { name: 'Lagoon Spiral', type: 'Splash', power: 58, acc: 92 },
  pyrewhirl: { name: 'Pyre Whirl', type: 'Ember', power: 72, acc: 92 },
  solarinferno: { name: 'Solar Inferno', type: 'Ember', power: 88, acc: 86 },
  verdantquake: { name: 'Verdant Quake', type: 'Leaf', power: 74, acc: 90 },
  eldergrove: { name: 'Eldergrove Slam', type: 'Leaf', power: 88, acc: 86 },
  tidalsurge: { name: 'Tidal Surge', type: 'Splash', power: 74, acc: 90 },
  aegistide: { name: 'Aegis Tide', type: 'Splash', power: 88, acc: 86 },
  umbralwing: { name: 'Umbral Wing', type: 'Shade', power: 76, acc: 90 },
  graniteslam: { name: 'Granite Slam', type: 'Stone', power: 76, acc: 88 },
  rosestorm: { name: 'Rose Storm', type: 'Gale', power: 74, acc: 92 },
  glaciallance: { name: 'Glacial Lance', type: 'Frost', power: 76, acc: 90 },
  eruptionclaw: { name: 'Eruption Claw', type: 'Ember', power: 78, acc: 88 },
  tempestram: { name: 'Tempest Ram', type: 'Spark', power: 76, acc: 90 },
  galaxynova: { name: 'Galaxy Nova', type: 'Shade', power: 78, acc: 88 },
  mycelicrown: { name: 'Myceli Crown', type: 'Leaf', power: 74, acc: 92 },
  solaroar: { name: 'Solar Roar', type: 'Ember', power: 78, acc: 90 },
  aegicharge: { name: 'Aegi Charge', type: 'Stone', power: 78, acc: 88 },
  abyssalspiral: { name: 'Abyssal Spiral', type: 'Splash', power: 78, acc: 90 },
  prismaburst: { name: 'Prisma Burst', type: 'Frost', power: 78, acc: 90 },
  phoenixflare: { name: 'Phoenix Flare', type: 'Ember', power: 92, acc: 88 },
  leviathansurge: { name: 'Leviathan Surge', type: 'Splash', power: 92, acc: 88 },
  celestialjudgment: { name: 'Celestial Judgment', type: 'Celestial', power: 104, acc: 90, fx: 'Golden rings of light crash down from the heavens!' },
  voidcollapse: { name: 'Void Collapse', type: 'Void', power: 104, acc: 90, fx: 'A galaxy-black rift tears open and implodes!' },
  tectonicwrath: { name: 'Tectonic Wrath', type: 'Earth', power: 106, acc: 88, fx: 'The whole hillside rises up and slams down!' },
  auroraveil: { name: 'Aurora Veil', type: 'Aurora', power: 100, acc: 92, fx: 'Ribbons of aurora light freeze the air solid!' },
  tempestfang: { name: 'Tempest Fang', type: 'Spark', power: 102, acc: 90, fx: 'A thunderhead bites down with fangs of lightning!' },
  bloomrequiem: { name: 'Bloom Requiem', type: 'Life', power: 100, acc: 92, fx: 'A storm of blossoms blooms and withers in one breath!' },
  magmaeruption: { name: 'Magma Eruption', type: 'Ember', power: 106, acc: 88, fx: 'The ground splits and a volcano erupts beneath the foe!' },
  chronostrike: { name: 'Chrono Strike', type: 'Time', power: 102, acc: 90, fx: 'Clock hands spin backwards — the blow lands before it is thrown!' },
};
const TYPE_POWER: Record<string, string> = {
  Ember: 'flamefang', Leaf: 'spore', Splash: 'tide', Spark: 'voltbite',
  Stone: 'rockroll', Gale: 'cyclone', Shade: 'umbral', Frost: 'icicle', Plain: 'tackle',
  Celestial: 'celestialjudgment', Void: 'voidcollapse', Earth: 'tectonicwrath',
  Aurora: 'auroraveil', Life: 'bloomrequiem', Time: 'chronostrike',
};

type Species = {
  id: string; name: string; type: string; type2?: string; desc: string;
  hp: number; atk: number; def: number; spd: number;
  moves: [string, string]; body: string; accent: string; belly: string; feature: string;
  sheet: number; col: number; row: number;
  stage?: number; scale?: number; evoMove?: string; legendary?: boolean;
  /* Optional tighter crop inside the quadrant (fractions of the quadrant),
     used where a quadrant carries a background rectangle to exclude. */
  crop?: { x: number; y: number; w: number; h: number };
};
const SPECIES: Record<string, Species> = {
  cindervix: { id: 'cindervix', name: 'Cindervix', type: 'Ember', desc: 'A flame-maned fox kit whose nine ember tails sparkle when it is happy.', hp: 46, atk: 58, def: 44, spd: 58, moves: ['ember', 'tackle'], body: '#f08a3c', accent: '#c64b21', belly: '#ffe3c2', feature: 'ears', sheet: 0, col: 0, row: 0 },
  sproutodon: { id: 'sproutodon', name: 'Sproutodon', type: 'Leaf', desc: 'A gentle sprout dinosaur that naps in sunbeams to grow its leafy crest.', hp: 56, atk: 52, def: 58, spd: 40, moves: ['vine', 'tackle'], body: '#6db856', accent: '#2f7a3d', belly: '#eef7cf', feature: 'leafcap', sheet: 0, col: 1, row: 0 },
  shellume: { id: 'shellume', name: 'Shellume', type: 'Splash', desc: 'A cheerful bubble turtle that carries a crown of soap-pearl bubbles.', hp: 52, atk: 54, def: 54, spd: 46, moves: ['bubble', 'tackle'], body: '#5fb8d9', accent: '#2e86c9', belly: '#e3f6fd', feature: 'shell', sheet: 0, col: 0, row: 1 },
  noctivane: { id: 'noctivane', name: 'Noctivane', type: 'Shade', desc: 'A violet shadow bat that giggles from the Whisperwood canopy at dusk.', hp: 46, atk: 60, def: 44, spd: 64, moves: ['shade', 'gust'], body: '#7a3fd1', accent: '#3b1a6a', belly: '#cbbde8', feature: 'wings', sheet: 1, col: 0, row: 0 },
  pebblepaw: { id: 'pebblepaw', name: 'Pebblepaw', type: 'Stone', desc: 'A loyal rock-golem puppy with moss between its warm stone plates.', hp: 60, atk: 56, def: 66, spd: 34, moves: ['pebble', 'tackle'], body: '#b08968', accent: '#6f4e28', belly: '#e8ded0', feature: 'ears', sheet: 1, col: 1, row: 0 },
  petalume: { id: 'petalume', name: 'Petalume', type: 'Gale', desc: 'A pink fairy moth whose petal wings scatter sweet-smelling dust.', hp: 46, atk: 54, def: 44, spd: 62, moves: ['petaldance', 'gust'], body: '#f29bb4', accent: '#d9577b', belly: '#ffe9ef', feature: 'wings', sheet: 1, col: 0, row: 1 },
  chillipen: { id: 'chillipen', name: 'Chillipen', type: 'Frost', desc: 'A scarf-wearing ice penguin chick crowned with tiny blue crystals.', hp: 50, atk: 54, def: 50, spd: 48, moves: ['frost', 'bubble'], body: '#3fb8c9', accent: '#2e86c9', belly: '#ffffff', feature: 'wings', sheet: 1, col: 1, row: 1 },
  magmaclaw: { id: 'magmaclaw', name: 'Magmaclaw', type: 'Ember', desc: 'A lava crab whose cracked shell glows brighter the happier it gets.', hp: 56, atk: 62, def: 58, spd: 38, moves: ['lavaclaw', 'pebble'], body: '#d93a1a', accent: '#7c150c', belly: '#ffd9c2', feature: 'spikes', sheet: 2, col: 0, row: 0 },
  nimbwool: { id: 'nimbwool', name: 'Nimbwool', type: 'Spark', desc: 'A cloud sheep whose wool crackles with tiny friendly thunderstorms.', hp: 52, atk: 56, def: 52, spd: 46, moves: ['stormwool', 'zap'], body: '#f7ead0', accent: '#8fb8d9', belly: '#ffffff', feature: 'ears', sheet: 2, col: 1, row: 0 },
  astrhoot: { id: 'astrhoot', name: 'Astrhoot', type: 'Shade', desc: 'A starry owl whose feathers hold a whole pocket-sized night sky.', hp: 50, atk: 60, def: 48, spd: 56, moves: ['moonbeam', 'hootgust'], body: '#2e4a9a', accent: '#16265c', belly: '#cdd9ff', feature: 'wings', sheet: 2, col: 0, row: 1 },
  caphopper: { id: 'caphopper', name: 'Caphopper', type: 'Leaf', desc: 'A mushroom-capped frog that shelters smaller monsters from the rain.', hp: 56, atk: 54, def: 54, spd: 42, moves: ['spore', 'mudsplash'], body: '#4cbf5c', accent: '#2f7a3d', belly: '#eef7cf', feature: 'leafcap', sheet: 2, col: 1, row: 1 },
  solcub: { id: 'solcub', name: 'Solcub', type: 'Ember', desc: 'A sun lion cub whose flame mane rises and sets with its mood.', hp: 50, atk: 64, def: 46, spd: 58, moves: ['solflare', 'ember'], body: '#f2b33d', accent: '#e4572e', belly: '#fff3c4', feature: 'tail', sheet: 3, col: 0, row: 0 },
  alloyhorn: { id: 'alloyhorn', name: 'Alloyhorn', type: 'Stone', desc: 'A polished metal beetle that rings like a bell when it charges.', hp: 58, atk: 62, def: 72, spd: 36, moves: ['steelhorn', 'basaltbash'], body: '#aeb6be', accent: '#5f6670', belly: '#e8eef2', feature: 'horns', sheet: 3, col: 1, row: 0 },
  lagoonix: { id: 'lagoonix', name: 'Lagoonix', type: 'Splash', desc: 'An aqua seahorse dragon that curls its tail around lake reeds to sleep.', hp: 52, atk: 62, def: 50, spd: 60, moves: ['tidewyrm', 'bubble'], body: '#2ec9c0', accent: '#1668b8', belly: '#d8f5e8', feature: 'fins', sheet: 3, col: 0, row: 1 },
  crystafawn: { id: 'crystafawn', name: 'Crystafawn', type: 'Frost', desc: 'A crystal deer whose amethyst antlers chime softly in summit winds.', hp: 54, atk: 64, def: 54, spd: 66, moves: ['crystalprance', 'glintshard'], body: '#9a5fe8', accent: '#5b2a9a', belly: '#e9dcff', feature: 'horns', sheet: 3, col: 1, row: 1 },
  /* ---- evolved forms: sheets 4-8 are the supplied 2x2 evo sheets ---- */
  pyrovix: { id: 'pyrovix', name: 'Pyrovix', type: 'Ember', type2: 'Gale', desc: 'Its ember tails now stream like ribbons of fire when it dashes.', hp: 62, atk: 76, def: 60, spd: 76, moves: ['flamefang', 'gust'], body: '#f06a2c', accent: '#a83212', belly: '#ffe3c2', feature: 'ears', sheet: 4, col: 0, row: 0, stage: 2, scale: 1.18, evoMove: 'pyrewhirl' },
  verdanodon: { id: 'verdanodon', name: 'Verdanodon', type: 'Leaf', type2: 'Stone', desc: 'A sturdy grove guardian whose back plates sprout whole flower beds.', hp: 72, atk: 70, def: 76, spd: 54, moves: ['spore', 'pebble'], body: '#4c9a4c', accent: '#245c2e', belly: '#eef7cf', feature: 'leafcap', sheet: 4, col: 1, row: 0, stage: 2, scale: 1.18, evoMove: 'verdantquake' },
  tidellume: { id: 'tidellume', name: 'Tidellume', type: 'Splash', type2: 'Stone', desc: 'Its shell rings with pearl bubbles that chime like harbour bells.', hp: 68, atk: 72, def: 72, spd: 62, moves: ['tide', 'pebble'], body: '#3fa7d9', accent: '#1e6aa8', belly: '#e3f6fd', feature: 'shell', sheet: 4, col: 0, row: 1, stage: 2, scale: 1.18, evoMove: 'tidalsurge' },
  umbrivane: { id: 'umbrivane', name: 'Umbrivane', type: 'Shade', type2: 'Gale', desc: 'A dusk-winged shadow whose wings fold the evening around itself.', hp: 62, atk: 80, def: 60, spd: 84, moves: ['umbral', 'cyclone'], body: '#6a32b8', accent: '#2c1254', belly: '#cbbde8', feature: 'wings', sheet: 4, col: 1, row: 1, stage: 2, scale: 1.18, evoMove: 'umbralwing' },
  granipaw: { id: 'granipaw', name: 'Granipaw', type: 'Stone', desc: 'A granite golem hound whose mossy shoulders carry tiny wildflowers.', hp: 78, atk: 74, def: 86, spd: 46, moves: ['rockroll', 'tackle'], body: '#9a7a5c', accent: '#5c3f22', belly: '#e8ded0', feature: 'ears', sheet: 5, col: 0, row: 0, stage: 2, scale: 1.18, evoMove: 'graniteslam' },
  rosalume: { id: 'rosalume', name: 'Rosalume', type: 'Gale', type2: 'Leaf', desc: 'A petal-winged queen moth that perfumes whole meadows as she passes.', hp: 62, atk: 74, def: 60, spd: 82, moves: ['petaldance', 'vine'], body: '#ef7fa8', accent: '#b83a66', belly: '#ffe9ef', feature: 'wings', sheet: 5, col: 1, row: 0, stage: 2, scale: 1.18, evoMove: 'rosestorm' },
  glacialier: { id: 'glacialier', name: 'Glacialier', type: 'Frost', type2: 'Stone', desc: 'An ice penguin knight sworn to guard the coldest lake shores.', hp: 66, atk: 74, def: 70, spd: 64, moves: ['icicle', 'bubble'], body: '#2ea8c9', accent: '#1e6aa8', belly: '#ffffff', feature: 'wings', sheet: 5, col: 0, row: 1, stage: 2, scale: 1.18, evoMove: 'glaciallance' },
  erupticlaw: { id: 'erupticlaw', name: 'Erupticlaw', type: 'Ember', type2: 'Stone', desc: 'A volcano crab whose shell vents cheerful puffs of steam.', hp: 74, atk: 84, def: 78, spd: 50, moves: ['magmabite', 'basaltbash'], body: '#c92a1d', accent: '#5c0f08', belly: '#ffd9c2', feature: 'spikes', sheet: 5, col: 1, row: 1, stage: 2, scale: 1.18, evoMove: 'eruptionclaw' },
  voltiram: { id: 'voltiram', name: 'Voltiram', type: 'Spark', type2: 'Gale', desc: 'A storm-cloud ram whose curls rumble with friendly thunder.', hp: 68, atk: 76, def: 70, spd: 62, moves: ['stormwool', 'voltbite'], body: '#f2dcae', accent: '#6aa8cf', belly: '#ffffff', feature: 'horns', sheet: 6, col: 0, row: 0, stage: 2, scale: 1.18, evoMove: 'tempestram' },
  cosmihoot: { id: 'cosmihoot', name: 'Cosmihoot', type: 'Shade', type2: 'Spark', desc: 'A galaxy owl that maps constellations nobody else can see.', hp: 66, atk: 82, def: 64, spd: 74, moves: ['moonbeam', 'zap'], body: '#223a7a', accent: '#0f1c44', belly: '#cdd9ff', feature: 'wings', sheet: 6, col: 1, row: 0, stage: 2, scale: 1.18, evoMove: 'galaxynova' },
  myceliking: { id: 'myceliking', name: 'Myceliking', type: 'Leaf', type2: 'Shade', desc: 'A mushroom frog king whose cap shelters a whole pond court.', hp: 74, atk: 74, def: 72, spd: 56, moves: ['spore', 'mudsplash'], body: '#3da84c', accent: '#245c2e', belly: '#eef7cf', feature: 'leafcap', sheet: 6, col: 0, row: 1, stage: 2, scale: 1.18, evoMove: 'mycelicrown' },
  solmane: { id: 'solmane', name: 'Solmane', type: 'Ember', type2: 'Gale', desc: 'A sun lion whose mane blazes brightest at midday.', hp: 68, atk: 86, def: 64, spd: 76, moves: ['solflare', 'flamefang'], body: '#e89b1d', accent: '#c94a1d', belly: '#fff3c4', feature: 'tail', sheet: 6, col: 1, row: 1, stage: 2, scale: 1.18, evoMove: 'solaroar' },
  aegihorn: { id: 'aegihorn', name: 'Aegihorn', type: 'Stone', type2: 'Spark', desc: 'A polished war-beetle whose horn hums with stored static.', hp: 76, atk: 84, def: 94, spd: 48, moves: ['steelhorn', 'basaltbash'], body: '#96a2ac', accent: '#46525c', belly: '#e8eef2', feature: 'horns', sheet: 7, col: 0, row: 0, stage: 2, scale: 1.18, evoMove: 'aegicharge' },
  lagoonaga: { id: 'lagoonaga', name: 'Lagoonaga', type: 'Splash', type2: 'Gale', desc: 'A seahorse dragon that rides lake mists in great spirals.', hp: 70, atk: 84, def: 68, spd: 80, moves: ['tidewyrm', 'tide'], body: '#1eb8a8', accent: '#12549a', belly: '#d8f5e8', feature: 'fins', sheet: 7, col: 1, row: 0, stage: 2, scale: 1.18, evoMove: 'abyssalspiral' },
  prismastag: { id: 'prismastag', name: 'Prismastag', type: 'Frost', type2: 'Shade', desc: 'A crystal stag whose antlers scatter rainbows over the summit.', hp: 72, atk: 86, def: 72, spd: 88, moves: ['crystalprance', 'icicle'], body: '#8a4ad9', accent: '#46207c', belly: '#e9dcff', feature: 'horns', sheet: 7, col: 0, row: 1, stage: 2, scale: 1.18, evoMove: 'prismaburst' },
  infernovix: { id: 'infernovix', name: 'Infernovix', type: 'Ember', type2: 'Gale', desc: 'A nine-tailed inferno fox said to light lost travellers home.', hp: 78, atk: 95, def: 76, spd: 94, moves: ['flamefang', 'cyclone'], body: '#e85a1d', accent: '#8a2408', belly: '#ffe3c2', feature: 'ears', sheet: 7, col: 1, row: 1, stage: 3, scale: 1.34, evoMove: 'solarinferno' },
  sylvatitan: { id: 'sylvatitan', name: 'Sylvatitan', type: 'Leaf', type2: 'Stone', desc: 'An eldergrove titan with a miniature forest growing on its back.', hp: 90, atk: 88, def: 96, spd: 66, moves: ['spore', 'rockroll'], body: '#3d8a44', accent: '#1c4a26', belly: '#eef7cf', feature: 'leafcap', sheet: 8, col: 0, row: 0, stage: 3, scale: 1.34, evoMove: 'eldergrove' },
  aegislume: { id: 'aegislume', name: 'Aegislume', type: 'Splash', type2: 'Stone', desc: 'A fortress turtle whose pearl crown can calm any storm.', hp: 86, atk: 90, def: 94, spd: 74, moves: ['tide', 'icicle'], body: '#2e96c9', accent: '#14548a', belly: '#e3f6fd', feature: 'shell', sheet: 8, col: 1, row: 0, stage: 3, scale: 1.34, evoMove: 'aegistide' },
  solarix: { id: 'solarix', name: 'Solarix', type: 'Ember', type2: 'Gale', desc: 'A legendary golden phoenix glimpsed over sun-baked rocky hills.', hp: 92, atk: 102, def: 84, spd: 98, moves: ['solflare', 'cyclone'], body: '#f2b33d', accent: '#d92c1a', belly: '#fff3c4', feature: 'wings', sheet: 8, col: 0, row: 1, stage: 1, scale: 1.42, evoMove: 'phoenixflare', legendary: true },
  pelagorath: { id: 'pelagorath', name: 'Pelagorath', type: 'Splash', type2: 'Shade', desc: 'A legendary deep-sea leviathan sleeping beneath Mirror Lake.', hp: 98, atk: 100, def: 92, spd: 78, moves: ['tidewyrm', 'umbral'], body: '#1668b8', accent: '#0c2c54', belly: '#cdeef7', feature: 'fins', sheet: 8, col: 1, row: 1, stage: 1, scale: 1.46, evoMove: 'leviathansurge', legendary: true },
  /* ---- 8 shrine legendaries: sheets 9-10 are the supplied legendary sheets ---- */
  solmira: { id: 'solmira', name: 'Solmira', type: 'Celestial', type2: 'Gale', desc: 'A celestial white-gold dragon wreathed in rings of dawn light, said to judge the worthy from the sunny heights.', hp: 122, atk: 124, def: 112, spd: 118, moves: ['solflare', 'cyclone'], body: '#f7ead0', accent: '#d9a400', belly: '#fffaf0', feature: 'wings', sheet: 9, col: 0, row: 0, stage: 1, scale: 1.55, evoMove: 'celestialjudgment', legendary: true },
  nyxalor: { id: 'nyxalor', name: 'Nyxalor', type: 'Void', type2: 'Shade', desc: 'A void galaxy serpent whose coils hold a pocket of deep space; stars go out where its shadow passes.', hp: 118, atk: 128, def: 108, spd: 122, moves: ['moonbeam', 'umbral'], body: '#3b1a6a', accent: '#12082e', belly: '#7a3fd1', feature: 'fins', sheet: 9, col: 1, row: 0, stage: 1, scale: 1.55, evoMove: 'voidcollapse', legendary: true },
  terrathos: { id: 'terrathos', name: 'Terrathos', type: 'Earth', type2: 'Stone', desc: 'A mountain titan golem with pine forests on its shoulders and glowing runes carved by the first miners.', hp: 140, atk: 122, def: 136, spd: 62, moves: ['basaltbash', 'rockroll'], body: '#8a7968', accent: '#4a3a28', belly: '#c9b896', feature: 'spikes', sheet: 9, col: 0, row: 1, stage: 1, scale: 1.6, evoMove: 'tectonicwrath', legendary: true },
  aurorune: { id: 'aurorune', name: 'Aurorune', type: 'Frost', type2: 'Aurora', desc: 'An aurora ice stag whose crystal antlers paint ribbons of light over the far shore of Mirror Lake.', hp: 116, atk: 118, def: 110, spd: 124, moves: ['glintshard', 'icicle'], body: '#cdeef7', accent: '#5b4a9a', belly: '#ffffff', feature: 'horns', sheet: 9, col: 1, row: 1, stage: 1, scale: 1.5, evoMove: 'auroraveil', legendary: true, crop: { x: 0.08, y: 0.36, w: 0.84, h: 0.64 } },
  voltris: { id: 'voltris', name: 'Voltris', type: 'Spark', type2: 'Gale', desc: 'A storm thunder tiger that races the route hills inside its own personal thunderstorm.', hp: 114, atk: 126, def: 104, spd: 134, moves: ['voltbite', 'cyclone'], body: '#2e4a9a', accent: '#16265c', belly: '#cdd9ff', feature: 'ears', sheet: 10, col: 0, row: 0, stage: 1, scale: 1.5, evoMove: 'tempestfang', legendary: true },
  sakuriel: { id: 'sakuriel', name: 'Sakuriel', type: 'Leaf', type2: 'Life', desc: 'A blossom life guardian deer; wherever its hooves touch, the forest flowers out of season.', hp: 124, atk: 116, def: 114, spd: 112, moves: ['petaldance', 'spore'], body: '#f7e8ef', accent: '#c9577b', belly: '#ffffff', feature: 'horns', sheet: 10, col: 1, row: 0, stage: 1, scale: 1.5, evoMove: 'bloomrequiem', legendary: true },
  pyrovex: { id: 'pyrovex', name: 'Pyrovex', type: 'Ember', type2: 'Stone', desc: 'A magma phoenix dragon nesting in the volcanic corner of the hills, reborn in every eruption.', hp: 120, atk: 130, def: 108, spd: 116, moves: ['magmabite', 'flamefang'], body: '#d93a1a', accent: '#5c0f08', belly: '#ffd9c2', feature: 'wings', sheet: 10, col: 0, row: 1, stage: 1, scale: 1.55, evoMove: 'magmaeruption', legendary: true },
  chronowl: { id: 'chronowl', name: 'Chronowl', type: 'Time', type2: 'Shade', desc: 'A timekeeper clockwork owl that winds the hours of the valley and hoots a minute before it happens.', hp: 118, atk: 120, def: 116, spd: 108, moves: ['hootgust', 'moonbeam'], body: '#2e4a7a', accent: '#8a6a1d', belly: '#e8dcc4', feature: 'wings', sheet: 10, col: 1, row: 1, stage: 1, scale: 1.5, evoMove: 'chronostrike', legendary: true },
  /* ---- wave 2: drawn-sprite species (sheet 99 = procedural sprite) ---- */
  bramblekit: { id: 'bramblekit', name: 'Bramblekit', type: 'Leaf', desc: 'A thorn-pelted kitten that naps inside bramble bushes and wakes up covered in berries.', hp: 50, atk: 58, def: 50, spd: 60, moves: ['thorn', 'quickjab'], body: '#7ab648', accent: '#3d6b2a', belly: '#f2f7d8', feature: 'ears', sheet: 11, col: 0, row: 0 },
  thornmane: { id: 'thornmane', name: 'Thornmane', type: 'Leaf', type2: 'Stone', desc: 'Its mane is a living hedge; birds nest in it and pay rent in shiny pebbles.', hp: 72, atk: 82, def: 78, spd: 66, moves: ['thorn', 'rockroll'], body: '#5c9440', accent: '#2f5220', belly: '#eef7cf', feature: 'spikes', sheet: 11, col: 1, row: 0, stage: 2, scale: 1.22 },
  puddleimp: { id: 'puddleimp', name: 'Puddleimp', type: 'Splash', type2: 'Shade', desc: 'A giggling puddle sprite that only appears in other monsters reflections.', hp: 48, atk: 60, def: 46, spd: 64, moves: ['mudsplash', 'shade'], body: '#4a7ab8', accent: '#24365e', belly: '#cde6f7', feature: 'antenna', sheet: 13, col: 0, row: 0 },
  mirephantasm: { id: 'mirephantasm', name: 'Mirephantasm', type: 'Splash', type2: 'Shade', desc: 'A misty marsh phantom whose lantern eyes guide lost trainers home, mostly.', hp: 70, atk: 86, def: 68, spd: 78, moves: ['tide', 'umbral'], body: '#35507e', accent: '#16233e', belly: '#a8c8e8', feature: 'wings', sheet: 13, col: 1, row: 0, stage: 2, scale: 1.22 },
  embermole: { id: 'embermole', name: 'Embermole', type: 'Ember', type2: 'Stone', desc: 'It digs tunnels so warm that Cinder Hills farmers plant potatoes in them.', hp: 58, atk: 60, def: 62, spd: 36, moves: ['magmabite', 'pebble'], body: '#a85a38', accent: '#5e2c14', belly: '#f7ddc4', feature: 'spikes', sheet: 14, col: 0, row: 0, crop: { x: 0, y: 0, w: 0.96, h: 1 } },
  calderamole: { id: 'calderamole', name: 'Calderamole', type: 'Ember', type2: 'Stone', desc: 'A walking caldera; its back vents sigh steam when it dreams of deep earth.', hp: 84, atk: 84, def: 88, spd: 44, moves: ['lavaclaw', 'basaltbash'], body: '#8a3d22', accent: '#421a0c', belly: '#ffd9b8', feature: 'spikes', sheet: 14, col: 1, row: 0, stage: 2, scale: 1.26 },
  gustrel2: { id: 'gustrel2', name: 'Zephyrel', type: 'Gale', desc: 'A ribbon-tailed wind ferret that races falling leaves and always wins.', hp: 46, atk: 56, def: 44, spd: 72, moves: ['reeddart', 'quickjab'], body: '#bfe8dd', accent: '#2e8b7a', belly: '#ffffff', feature: 'longears', sheet: 12, col: 0, row: 0 },
  cycloferret: { id: 'cycloferret', name: 'Cycloferret', type: 'Gale', type2: 'Spark', desc: 'It sleeps curled inside a personal dust devil that never quite touches the ground.', hp: 66, atk: 80, def: 62, spd: 96, moves: ['cyclone', 'voltbite'], body: '#8fd8c8', accent: '#1c6b5a', belly: '#f2fffb', feature: 'longears', sheet: 12, col: 1, row: 0, stage: 2, scale: 1.2 },
  frosthare: { id: 'frosthare', name: 'Frosthare', type: 'Frost', desc: 'A snow hare whose ears frost over with patterns that predict tomorrow weather.', hp: 48, atk: 58, def: 46, spd: 70, moves: ['frost', 'quickjab'], body: '#e8f4fb', accent: '#6aa8cf', belly: '#ffffff', feature: 'longears', sheet: 14, col: 0, row: 1 },
  blizzabbit: { id: 'blizzabbit', name: 'Blizzabbit', type: 'Frost', type2: 'Gale', desc: 'Every hop kicks up a miniature blizzard; summit hikers follow its tracks downhill.', hp: 68, atk: 82, def: 64, spd: 94, moves: ['icicle', 'cyclone'], body: '#cde9f7', accent: '#3d7ab8', belly: '#ffffff', feature: 'longears', sheet: 14, col: 1, row: 1, stage: 2, scale: 1.2 },
  voltmole2: { id: 'voltmole2', name: 'Sparkit', type: 'Spark', desc: 'A static-charged kitten that sneezes tiny lightning and apologizes with purrs.', hp: 46, atk: 62, def: 44, spd: 68, moves: ['zap', 'quickjab'], body: '#f7d154', accent: '#b87a14', belly: '#fff6d8', feature: 'ears', sheet: 11, col: 0, row: 1 },
  ampercat: { id: 'ampercat', name: 'Ampercat', type: 'Spark', type2: 'Shade', desc: 'Its fur stands in a permanent mohawk of crackling blue arcs.', hp: 66, atk: 88, def: 62, spd: 90, moves: ['voltbite', 'umbral'], body: '#e8b83d', accent: '#3b4a7a', belly: '#fff3c4', feature: 'ears', sheet: 11, col: 1, row: 1, stage: 2, scale: 1.2 },
  coralpup: { id: 'coralpup', name: 'Coralpup', type: 'Splash', type2: 'Leaf', desc: 'A reef puppy that grows a new coral spot for every friend it makes.', hp: 54, atk: 56, def: 58, spd: 48, moves: ['coral', 'bubble'], body: '#f79b8a', accent: '#c94f3d', belly: '#ffe9e0', feature: 'fins', sheet: 13, col: 0, row: 1 },
  reefhound: { id: 'reefhound', name: 'Reefhound', type: 'Splash', type2: 'Leaf', desc: 'A loyal reef guardian whose coral antlers bloom when the tide comes in.', hp: 78, atk: 80, def: 82, spd: 62, moves: ['coral', 'tide'], body: '#e87a5e', accent: '#8a2f22', belly: '#fff0e6', feature: 'horns', sheet: 13, col: 1, row: 1, stage: 2, scale: 1.24 },
  duskmoth2: { id: 'duskmoth2', name: 'Velvetine', type: 'Shade', type2: 'Gale', desc: 'A velvet dusk moth that drinks moonlight and dusts the forest silver.', hp: 48, atk: 60, def: 46, spd: 62, moves: ['moonbeam', 'gust'], body: '#8a6ab8', accent: '#45306e', belly: '#e6dcf7', feature: 'wings', sheet: 12, col: 0, row: 1, crop: { x: 0, y: 0, w: 0.89, h: 1 } },
  umbramoth: { id: 'umbramoth', name: 'Umbramoth', type: 'Shade', type2: 'Gale', desc: 'Its wingbeats hush every sound in the Whisperwood for exactly one heartbeat.', hp: 68, atk: 86, def: 64, spd: 84, moves: ['umbral', 'cyclone'], body: '#5e4396', accent: '#241640', belly: '#cbbde8', feature: 'wings', sheet: 12, col: 1, row: 1, stage: 2, scale: 1.22 },
  /* ---- batch 2 of the 100: sheets 15-18 ---- */
  acornimp: { id: 'acornimp', name: 'Acornimp', type: 'Leaf', desc: 'A cheeky acorn-capped imp that buries shiny things and forgets where, growing whole orchards by accident.', hp: 48, atk: 56, def: 48, spd: 62, moves: ['vine', 'quickjab'], body: '#b5763a', accent: '#5e3a16', belly: '#f2ddba', feature: 'ears', sheet: 15, col: 0, row: 0 },
  oakwarden: { id: 'oakwarden', name: 'Oakwarden', type: 'Leaf', type2: 'Stone', desc: 'An ancient oak guardian; Whisperwood paths politely rearrange themselves around its roots.', hp: 78, atk: 80, def: 86, spd: 48, moves: ['fernlash', 'rockroll'], body: '#7a5230', accent: '#3d5a22', belly: '#c9a876', feature: 'horns', sheet: 15, col: 1, row: 0, stage: 2, scale: 1.24 },
  dewdrop: { id: 'dewdrop', name: 'Dewdrop', type: 'Splash', desc: 'A single living dewdrop that carries its leaf umbrella everywhere, just in case it rains upward.', hp: 46, atk: 54, def: 44, spd: 58, moves: ['bubble', 'quickjab'], body: '#6ab8e8', accent: '#2e6b9a', belly: '#e2f4fd', feature: 'antenna', sheet: 15, col: 0, row: 1 },
  dewserpent: { id: 'dewserpent', name: 'Dewserpent', type: 'Splash', type2: 'Gale', desc: 'It swims through morning mist over Mirror Lake, leaving rainbows in its wake.', hp: 68, atk: 84, def: 62, spd: 88, moves: ['tide', 'cyclone'], body: '#4a9ad8', accent: '#1c4a7a', belly: '#eaf7ff', feature: 'fins', sheet: 15, col: 1, row: 1, stage: 2, scale: 1.22 },
  cinderpup: { id: 'cinderpup', name: 'Cinderpup', type: 'Ember', desc: 'A soot-grey puppy whose ember spots glow brighter when it is happy, which is always.', hp: 50, atk: 60, def: 46, spd: 64, moves: ['ember', 'quickjab'], body: '#5a5a62', accent: '#2c2c32', belly: '#d8d2cc', feature: 'ears', sheet: 16, col: 0, row: 0 },
  ashhound: { id: 'ashhound', name: 'Ashhound', type: 'Ember', type2: 'Shade', desc: 'Its mane is soft living flame; Cinder Hills shepherds light their lanterns from it at dusk.', hp: 72, atk: 88, def: 64, spd: 82, moves: ['flamefang', 'shade'], body: '#6e6a72', accent: '#33262a', belly: '#e8e0d8', feature: 'ears', sheet: 16, col: 1, row: 0, stage: 2, scale: 1.22 },
  gustfinch: { id: 'gustfinch', name: 'Gustfinch', type: 'Gale', desc: 'A mint finch that rides Sunpetal breezes backwards just to show off.', hp: 44, atk: 54, def: 42, spd: 76, moves: ['gust', 'quickjab'], body: '#b8e8d8', accent: '#2e8b7a', belly: '#ffffff', feature: 'wings', sheet: 16, col: 0, row: 1 },
  stormpetrel: { id: 'stormpetrel', name: 'Stormpetrel', type: 'Gale', type2: 'Spark', desc: 'Sailors on Mirror Lake follow it home; lightning politely steps aside for its wings.', hp: 66, atk: 84, def: 60, spd: 98, moves: ['cyclone', 'zap'], body: '#1c7a8b', accent: '#0c3a4a', belly: '#eafbfb', feature: 'wings', sheet: 16, col: 1, row: 1, stage: 2, scale: 1.2 },
  pebbletoad: { id: 'pebbletoad', name: 'Pebbletoad', type: 'Stone', desc: 'A round stone toad that sits so still, other monsters use it as a stepping stone.', hp: 56, atk: 54, def: 64, spd: 34, moves: ['pebble', 'tackle'], body: '#a89a8a', accent: '#5e5244', belly: '#e8e0d2', feature: 'spikes', sheet: 17, col: 0, row: 0 },
  boulderback: { id: 'boulderback', name: 'Boulderback', type: 'Stone', type2: 'Leaf', desc: 'A boulder-shelled toad with a pine tree on its back; birds hold meetings in its branches.', hp: 86, atk: 78, def: 94, spd: 38, moves: ['rockroll', 'vine'], body: '#8a8a92', accent: '#44484e', belly: '#e2e0d2', feature: 'spikes', sheet: 17, col: 1, row: 0, stage: 2, scale: 1.26 },
  glowworm: { id: 'glowworm', name: 'Glowworm', type: 'Spark', desc: 'Its lantern tail glows warm gold; lost trainers in Whisperwood follow it like a streetlamp.', hp: 46, atk: 56, def: 44, spd: 50, moves: ['zap', 'tackle'], body: '#f2d88a', accent: '#b8862e', belly: '#fff6da', feature: 'antenna', sheet: 17, col: 0, row: 1, crop: { x: 0, y: 0, w: 0.88, h: 1 } },
  lumenmoth: { id: 'lumenmoth', name: 'Lumenmoth', type: 'Spark', type2: 'Gale', desc: 'Its wings hold captured lamplight; whole villages gather when it crosses the moon.', hp: 64, atk: 84, def: 58, spd: 86, moves: ['zap', 'gust'], body: '#f7ead0', accent: '#c9922e', belly: '#ffffff', feature: 'wings', sheet: 17, col: 1, row: 1, stage: 2, scale: 1.2, crop: { x: 0.07, y: 0, w: 0.93, h: 1 } },
  shadepup: { id: 'shadepup', name: 'Shadepup', type: 'Shade', desc: 'A shadow puppy with smoke ears; it fetches things you lost in the dark and some you did not.', hp: 48, atk: 62, def: 44, spd: 68, moves: ['shade', 'quickjab'], body: '#3a2e4e', accent: '#17102a', belly: '#8a7ab8', feature: 'ears', sheet: 18, col: 0, row: 0 },
  nightfang: { id: 'nightfang', name: 'Nightfang', type: 'Shade', desc: 'The crescent on its brow waxes and wanes with the real moon; on new moons it is nearly invisible.', hp: 70, atk: 90, def: 62, spd: 92, moves: ['umbral', 'quickjab'], body: '#2e2444', accent: '#0e0a1e', belly: '#7a68a8', feature: 'ears', sheet: 18, col: 1, row: 0, stage: 2, scale: 1.22 },
  snowcub: { id: 'snowcub', name: 'Snowcub', type: 'Frost', desc: 'A polar cub whose ice paws leave tiny frozen pawprints that sparkle until noon.', hp: 54, atk: 58, def: 52, spd: 48, moves: ['frost', 'tackle'], body: '#f2f7fb', accent: '#8ab8d8', belly: '#ffffff', feature: 'ears', sheet: 18, col: 0, row: 1 },
  glacierbear: { id: 'glacierbear', name: 'Glacierbear', type: 'Frost', type2: 'Stone', desc: 'Glacier crystals grow from its shoulders; summit climbers navigate by their blue shine.', hp: 84, atk: 86, def: 84, spd: 52, moves: ['icicle', 'rockroll'], body: '#eaf4fb', accent: '#5e94c4', belly: '#ffffff', feature: 'spikes', sheet: 18, col: 1, row: 1, stage: 2, scale: 1.26 },
  /* ---- batch 3 of the 100: sheets 19-22 ---- */
  brinecrab: { id: 'brinecrab', name: 'Brinecrab', type: 'Splash', type2: 'Stone', desc: 'A teal crab with one oversized claw it uses as a door, a shield and occasionally a hat.', hp: 52, atk: 58, def: 62, spd: 40, moves: ['bubble', 'pebble'], body: '#3aa8a0', accent: '#1c5a56', belly: '#d8f2ee', feature: 'antenna', sheet: 19, col: 0, row: 0 },
  tideclaws: { id: 'tideclaws', name: 'Tideclaws', type: 'Splash', type2: 'Stone', desc: 'Its pearl claws open and close with the tide; Mirror Lake fishers set their watches by it.', hp: 76, atk: 86, def: 84, spd: 48, moves: ['tide', 'rockroll'], body: '#1c8b9a', accent: '#0c4452', belly: '#e2f7f5', feature: 'antenna', sheet: 19, col: 1, row: 0, stage: 2, scale: 1.24 },
  pollenbee: { id: 'pollenbee', name: 'Pollenbee', type: 'Leaf', type2: 'Gale', desc: 'A chubby bee so dusted in pollen that Sunpetal flowers lean toward it as it passes.', hp: 46, atk: 56, def: 44, spd: 66, moves: ['spore', 'gust'], body: '#f2c94c', accent: '#6b4e12', belly: '#fff3cf', feature: 'wings', sheet: 19, col: 0, row: 1 },
  queenbloom: { id: 'queenbloom', name: 'Queenbloom', type: 'Leaf', type2: 'Gale', desc: 'The bee queen of Sunpetal; her petal gown blooms a different flower every morning.', hp: 68, atk: 86, def: 62, spd: 80, moves: ['petaldance', 'cyclone'], body: '#f7d774', accent: '#8a6214', belly: '#fff8e2', feature: 'wings', sheet: 19, col: 1, row: 1, stage: 2, scale: 1.2 },
  embernewt: { id: 'embernewt', name: 'Embernewt', type: 'Ember', desc: 'A bright orange newt whose ember gills flare when it sneezes, which is often and adorable.', hp: 48, atk: 60, def: 46, spd: 58, moves: ['ember', 'quickjab'], body: '#f2792e', accent: '#9a3d0c', belly: '#ffe3c4', feature: 'fins', sheet: 20, col: 0, row: 0 },
  magmasalamander: { id: 'magmasalamander', name: 'Magmasalamander', type: 'Ember', type2: 'Splash', desc: 'It bathes in Emberfall hot springs and steams for an hour afterwards, very pleased with itself.', hp: 78, atk: 88, def: 74, spd: 52, moves: ['magmabite', 'tide'], body: '#4a3226', accent: '#1e120c', belly: '#f2a65a', feature: 'spikes', sheet: 20, col: 1, row: 0, stage: 2, scale: 1.24 },
  voltmouse: { id: 'voltmouse', name: 'Voltmouse', type: 'Spark', desc: 'A yellow mouse with a plug tail; it naps in Bramblevale lamp posts and the street lights flicker in its dreams.', hp: 44, atk: 58, def: 42, spd: 78, moves: ['zap', 'quickjab'], body: '#ffd83d', accent: '#8a6a0c', belly: '#fff6cf', feature: 'ears', sheet: 20, col: 0, row: 1 },
  thunderrat: { id: 'thunderrat', name: 'Thunderrat', type: 'Spark', desc: 'Storm-grey and crackling; thunder over Pebblebrook is just Thunderrat shaking off rain.', hp: 66, atk: 88, def: 58, spd: 98, moves: ['voltbite', 'quickjab'], body: '#7a8aa0', accent: '#2e3a4e', belly: '#e2ecf7', feature: 'ears', sheet: 20, col: 1, row: 1, stage: 2, scale: 1.2 },
  mossdeer: { id: 'mossdeer', name: 'Mossdeer', type: 'Leaf', desc: 'A gentle deer with moss patches; clover grows wherever it sleeps in Whisperwood.', hp: 52, atk: 56, def: 52, spd: 62, moves: ['vine', 'tackle'], body: '#c9a876', accent: '#5e7a3a', belly: '#f7efdd', feature: 'horns', sheet: 21, col: 0, row: 0 },
  elderstag: { id: 'elderstag', name: 'Elderstag', type: 'Leaf', desc: 'Its flowering antlers hold a whole spring; Whisperwood holds a festival when they first bloom.', hp: 78, atk: 86, def: 74, spd: 72, moves: ['fernlash', 'thorn'], body: '#b89a72', accent: '#4e6b2e', belly: '#fbf3e2', feature: 'horns', sheet: 21, col: 1, row: 0, stage: 2, scale: 1.24 },
  duskbat: { id: 'duskbat', name: 'Duskbat', type: 'Shade', type2: 'Gale', desc: 'A round sleepy bat that wakes at dusk, yawns for a full minute, then hunts moonbeams.', hp: 46, atk: 58, def: 44, spd: 70, moves: ['shade', 'gust'], body: '#9a86c9', accent: '#4a3870', belly: '#e6dcf7', feature: 'wings', sheet: 21, col: 0, row: 1, crop: { x: 0, y: 0, w: 0.99, h: 1 } },
  echovampire: { id: 'echovampire', name: 'Echovampire', type: 'Shade', type2: 'Gale', desc: 'Its echo maps the whole Whisperwood; it always knows which trainers are lost and pretends not to.', hp: 68, atk: 88, def: 60, spd: 94, moves: ['umbral', 'cyclone'], body: '#4a2e7a', accent: '#1e1238', belly: '#b8a3dd', feature: 'wings', sheet: 21, col: 1, row: 1, stage: 2, scale: 1.22, crop: { x: 0, y: 0.08, w: 1, h: 0.92 } },
  frostfox: { id: 'frostfox', name: 'Frostfox', type: 'Frost', desc: 'A white arctic fox whose tail is so fluffy, Snowcub use it as a pillow.', hp: 48, atk: 60, def: 46, spd: 72, moves: ['frost', 'quickjab'], body: '#eef6fb', accent: '#7ab8dd', belly: '#ffffff', feature: 'ears', sheet: 22, col: 0, row: 0 },
  aurorafox: { id: 'aurorafox', name: 'Aurorafox', type: 'Frost', desc: 'Aurora ribbons stream from its tail; summit watchers say it paints the sky on clear nights.', hp: 70, atk: 88, def: 62, spd: 94, moves: ['icicle', 'glintshard'], body: '#e8f4fb', accent: '#2e8b9a', belly: '#ffffff', feature: 'ears', sheet: 22, col: 1, row: 0, stage: 2, scale: 1.22 },
  dunepup: { id: 'dunepup', name: 'Dunepup', type: 'Stone', type2: 'Gale', desc: 'A sandy puppy with enormous ears that hear rain coming three hills away.', hp: 50, atk: 58, def: 48, spd: 64, moves: ['pebble', 'gust'], body: '#e8c48a', accent: '#9a743e', belly: '#fbf0da', feature: 'longears', sheet: 22, col: 0, row: 1 },
  dunewyrm: { id: 'dunewyrm', name: 'Dunewyrm', type: 'Stone', type2: 'Gale', desc: 'A friendly sand wyrm that swims through Cinder Hills dunes and surfaces to say hello.', hp: 78, atk: 88, def: 76, spd: 68, moves: ['rockroll', 'cyclone'], body: '#dcae72', accent: '#8a5f2e', belly: '#f7ead2', feature: 'fins', sheet: 22, col: 1, row: 1, stage: 2, scale: 1.24 },
  /* ---- batch 4 of the 100: sheets 23-26 ---- */
  bubblefrog: { id: 'bubblefrog', name: 'Bubblefrog', type: 'Splash', desc: 'A round frog that blows one perfect bubble every morning and guards it all day.', hp: 50, atk: 56, def: 48, spd: 54, moves: ['bubble', 'tackle'], body: '#6ac94c', accent: '#35702a', belly: '#eaf7cf', feature: 'antenna', sheet: 23, col: 0, row: 0 },
  foamprince: { id: 'foamprince', name: 'Foamprince', type: 'Splash', desc: 'The pearl-crowned prince of Mirror Lake; frogs bow, mostly because he asks so politely.', hp: 72, atk: 84, def: 68, spd: 66, moves: ['tide', 'bubble'], body: '#57b83e', accent: '#2c5e22', belly: '#f2f9d8', feature: 'antenna', sheet: 23, col: 1, row: 0, stage: 2, scale: 1.22 },
  thornmouse: { id: 'thornmouse', name: 'Thornmouse', type: 'Leaf', type2: 'Stone', desc: 'A tiny mouse with thorn spikes; Whisperwood cats have learned to admire it from a distance.', hp: 46, atk: 60, def: 52, spd: 64, moves: ['thorn', 'quickjab'], body: '#b8835a', accent: '#5e4026', belly: '#f2e2cc', feature: 'spikes', sheet: 23, col: 0, row: 1 },
  briarhog: { id: 'briarhog', name: 'Briarhog', type: 'Leaf', type2: 'Stone', desc: 'Its flowering briar coat blooms white in spring; bees queue politely for a turn.', hp: 76, atk: 84, def: 86, spd: 50, moves: ['thorn', 'rockroll'], body: '#8a6a4a', accent: '#45301c', belly: '#efe0c9', feature: 'spikes', sheet: 23, col: 1, row: 1, stage: 2, scale: 1.22 },
  sparkfin: { id: 'sparkfin', name: 'Sparkfin', type: 'Spark', type2: 'Splash', desc: 'A floating electric fish that hums near lamp posts and glows when it laughs.', hp: 46, atk: 62, def: 44, spd: 72, moves: ['zap', 'bubble'], body: '#3aa8e8', accent: '#f2d83d', belly: '#dff4fd', feature: 'fins', sheet: 24, col: 0, row: 0 },
  galvashark: { id: 'galvashark', name: 'Galvashark', type: 'Spark', type2: 'Splash', desc: 'Lightning swims in its wake; Mirror Lake storms start when it grins.', hp: 72, atk: 92, def: 62, spd: 90, moves: ['voltbite', 'tide'], body: '#1c7ad8', accent: '#f2d83d', belly: '#eaf7ff', feature: 'fins', sheet: 24, col: 1, row: 0, stage: 2, scale: 1.22 },
  cindercat: { id: 'cindercat', name: 'Cindercat', type: 'Ember', type2: 'Shade', desc: 'A black kitten with ember paw prints that fade by morning, so nobody can prove where it went.', hp: 48, atk: 62, def: 46, spd: 70, moves: ['ember', 'shade'], body: '#2e2626', accent: '#f2792e', belly: '#6e5a52', feature: 'ears', sheet: 24, col: 0, row: 1 },
  pyropanther: { id: 'pyropanther', name: 'Pyropanther', type: 'Ember', type2: 'Shade', desc: 'Its mane is living fire that never burns the forest; Emberfall nights glow where it patrols.', hp: 74, atk: 92, def: 66, spd: 88, moves: ['flamefang', 'umbral'], body: '#33262a', accent: '#f25a1a', belly: '#8a6a5e', feature: 'ears', sheet: 24, col: 1, row: 1, stage: 2, scale: 1.24 },
  petalfaun: { id: 'petalfaun', name: 'Petalfaun', type: 'Leaf', type2: 'Gale', desc: 'A rose-crowned faun whose hooves tap out little dances on Sunpetal paths.', hp: 48, atk: 56, def: 46, spd: 68, moves: ['spore', 'gust'], body: '#e8c49a', accent: '#c94c3a', belly: '#fbf0dd', feature: 'horns', sheet: 25, col: 0, row: 0 },
  rosecentaur: { id: 'rosecentaur', name: 'Rosecentaur', type: 'Leaf', type2: 'Gale', desc: 'Where it gallops, roses open out of season and the wind smells of summer.', hp: 72, atk: 86, def: 64, spd: 92, moves: ['petaldance', 'cyclone'], body: '#e0b98a', accent: '#b83a2a', belly: '#fdf3e2', feature: 'horns', sheet: 25, col: 1, row: 0, stage: 2, scale: 1.22 },
  iciclemole: { id: 'iciclemole', name: 'Iciclemole', type: 'Frost', type2: 'Stone', desc: 'A white mole with icicle claws that digs perfect snow tunnels under the Summit.', hp: 54, atk: 58, def: 60, spd: 40, moves: ['frost', 'pebble'], body: '#f2f7fb', accent: '#6ab8dd', belly: '#ffffff', feature: 'spikes', sheet: 25, col: 0, row: 1 },
  permafrost: { id: 'permafrost', name: 'Permafrost', type: 'Frost', type2: 'Stone', desc: 'Glacier armor grows over its back each winter and never quite melts by spring.', hp: 86, atk: 84, def: 92, spd: 42, moves: ['icicle', 'basaltbash'], body: '#e2f0f9', accent: '#3d8bc4', belly: '#ffffff', feature: 'spikes', sheet: 25, col: 1, row: 1, stage: 2, scale: 1.26 },
  gustpup: { id: 'gustpup', name: 'Gustpup', type: 'Gale', desc: 'A cream puppy with swirl ears and a cloud tail; it chases its own breeze in circles.', hp: 48, atk: 58, def: 46, spd: 72, moves: ['gust', 'quickjab'], body: '#f7ecd8', accent: '#8ab8c9', belly: '#ffffff', feature: 'longears', sheet: 26, col: 0, row: 0 },
  cyclonewolf: { id: 'cyclonewolf', name: 'Cyclonewolf', type: 'Gale', desc: 'A noble wolf wreathed in its own wind; fallen leaves orbit it like a tiny planet ring.', hp: 72, atk: 90, def: 64, spd: 96, moves: ['cyclone', 'quickjab'], body: '#eef4f7', accent: '#5e94b8', belly: '#ffffff', feature: 'ears', sheet: 26, col: 1, row: 0, stage: 2, scale: 1.22 },
  umbralisk: { id: 'umbralisk', name: 'Umbralisk', type: 'Shade', desc: 'A small violet lizard whose markings glow brighter the darker the Whisperwood gets.', hp: 50, atk: 62, def: 52, spd: 56, moves: ['shade', 'tackle'], body: '#4a2e7a', accent: '#9a5ae8', belly: '#8a6ac9', feature: 'spikes', sheet: 26, col: 0, row: 1 },
  voidbasilisk: { id: 'voidbasilisk', name: 'Voidbasilisk', type: 'Shade', desc: 'Stars shine inside its frill; staring too long feels like falling upward.', hp: 76, atk: 92, def: 72, spd: 70, moves: ['umbral', 'moonbeam'], body: '#2e1a5e', accent: '#7a3fd1', belly: '#5e4396', feature: 'spikes', sheet: 26, col: 1, row: 1, stage: 2, scale: 1.24 },
  /* ---- batch 5 of the 100: sheets 27-30 ---- */
  kelpling: { id: 'kelpling', name: 'Kelpling', type: 'Splash', type2: 'Leaf', desc: 'A kelp-wrapped seahorse sprite that naps in Mirror Lake reeds like a hammock.', hp: 48, atk: 56, def: 50, spd: 58, moves: ['bubble', 'vine'], body: '#4ac9b8', accent: '#2e8b4a', belly: '#e2f7ee', feature: 'fins', sheet: 27, col: 0, row: 0, crop: { x: 0, y: 0, w: 0.95, h: 1 } },
  kelpleviathan: { id: 'kelpleviathan', name: 'Kelpleviathan', type: 'Splash', type2: 'Leaf', desc: 'Its kelp mane drifts like a forest underwater; small fish hold parades through it.', hp: 78, atk: 88, def: 74, spd: 72, moves: ['tide', 'fernlash'], body: '#2eb8a8', accent: '#1c7a3a', belly: '#eafaf2', feature: 'fins', sheet: 27, col: 1, row: 0, stage: 2, scale: 1.24 },
  magmoth: { id: 'magmoth', name: 'Magmoth', type: 'Ember', type2: 'Gale', desc: 'A soot moth with lava-lit wings, drawn to Emberfall lanterns and warm pockets.', hp: 46, atk: 62, def: 44, spd: 68, moves: ['ember', 'gust'], body: '#3a3238', accent: '#f2792e', belly: '#6e5a52', feature: 'wings', sheet: 27, col: 0, row: 1, crop: { x: 0, y: 0, w: 0.84, h: 1 } },
  volcanomoth: { id: 'volcanomoth', name: 'Volcanomoth', type: 'Ember', type2: 'Gale', desc: 'Tiny volcanoes erupt along its wings; the ash it sheds makes Cinder Hills soil rich.', hp: 70, atk: 92, def: 62, spd: 84, moves: ['magmabite', 'cyclone'], body: '#33262a', accent: '#f25a1a', belly: '#8a6a5e', feature: 'wings', sheet: 27, col: 1, row: 1, stage: 2, scale: 1.24 },
  crystalbat: { id: 'crystalbat', name: 'Crystalbat', type: 'Frost', type2: 'Shade', desc: 'A pale bat with crystal wings that chime softly in Summit caves.', hp: 46, atk: 58, def: 48, spd: 70, moves: ['frost', 'shade'], body: '#a8d8f2', accent: '#5e94c4', belly: '#f2faff', feature: 'wings', sheet: 28, col: 0, row: 0, crop: { x: 0, y: 0, w: 0.99, h: 1 } },
  prismabat: { id: 'prismabat', name: 'Prismabat', type: 'Frost', type2: 'Shade', desc: 'Sunlight through its prism wings paints rainbows on snow; summit guides follow them home.', hp: 68, atk: 88, def: 64, spd: 92, moves: ['icicle', 'umbral'], body: '#8ab8e8', accent: '#4a6ac9', belly: '#eef6ff', feature: 'wings', sheet: 28, col: 1, row: 0, stage: 2, scale: 1.22 },
  voltpup: { id: 'voltpup', name: 'Voltpup', type: 'Spark', type2: 'Gale', desc: 'A golden puppy whose paws spark when it runs; Bramblevale children race it for fun.', hp: 48, atk: 60, def: 46, spd: 74, moves: ['zap', 'gust'], body: '#ffd83d', accent: '#d89a1a', belly: '#fff6cf', feature: 'ears', sheet: 28, col: 0, row: 1 },
  stormhound: { id: 'stormhound', name: 'Stormhound', type: 'Spark', type2: 'Gale', desc: 'Storm clouds trail its mane; it herds thunderheads away from Pebblebrook roofs.', hp: 74, atk: 92, def: 66, spd: 94, moves: ['voltbite', 'cyclone'], body: '#5e7a9a', accent: '#2e445e', belly: '#e8f0f7', feature: 'ears', sheet: 28, col: 1, row: 1, stage: 2, scale: 1.24 },
  boulderpup: { id: 'boulderpup', name: 'Boulderpup', type: 'Stone', desc: 'A rocky puppy that fetches boulders and drops them at your feet, very proud.', hp: 56, atk: 58, def: 62, spd: 42, moves: ['pebble', 'tackle'], body: '#9a948c', accent: '#5e5850', belly: '#eae6de', feature: 'ears', sheet: 29, col: 0, row: 0 },
  mountainmastiff: { id: 'mountainmastiff', name: 'Mountainmastiff', type: 'Stone', desc: 'A gentle giant with a peak on its back; birds nest in its pine trees and it pretends not to notice.', hp: 90, atk: 86, def: 90, spd: 40, moves: ['basaltbash', 'rockroll'], body: '#8a847c', accent: '#4e4a44', belly: '#e8e2d8', feature: 'ears', sheet: 29, col: 1, row: 0, stage: 2, scale: 1.28 },
  mistkit: { id: 'mistkit', name: 'Mistkit', type: 'Splash', type2: 'Shade', desc: 'A kitten half made of mist; it vanishes when startled and reappears on your shoulder.', hp: 46, atk: 58, def: 44, spd: 72, moves: ['bubble', 'shade'], body: '#c9d4dd', accent: '#7a8a99', belly: '#f4f8fb', feature: 'ears', sheet: 29, col: 0, row: 1 },
  mistlynx: { id: 'mistlynx', name: 'Mistlynx', type: 'Splash', type2: 'Shade', desc: 'It walks Mirror Lake fog like solid ground and leaves pawprints of dew.', hp: 70, atk: 90, def: 62, spd: 96, moves: ['tide', 'umbral'], body: '#aebfcc', accent: '#5e7285', belly: '#eef4f8', feature: 'ears', sheet: 29, col: 1, row: 1, stage: 2, scale: 1.22 },
  emberfin: { id: 'emberfin', name: 'Emberfin', type: 'Ember', type2: 'Splash', desc: 'A flame-finned koi that swims Emberfall hot springs and steams happily.', hp: 48, atk: 60, def: 46, spd: 64, moves: ['ember', 'bubble'], body: '#f2792e', accent: '#c94c1a', belly: '#ffe8d2', feature: 'fins', sheet: 30, col: 0, row: 0 },
  phoenixkoi: { id: 'phoenixkoi', name: 'Phoenixkoi', type: 'Ember', type2: 'Splash', desc: 'Its phoenix wings trail fire over water; old fishers swear it brings luck and warm weather.', hp: 72, atk: 92, def: 64, spd: 88, moves: ['flamefang', 'tide'], body: '#f25a1a', accent: '#b83a0c', belly: '#fff0dd', feature: 'wings', sheet: 30, col: 1, row: 0, stage: 2, scale: 1.24 },
  thornowl: { id: 'thornowl', name: 'Thornowl', type: 'Leaf', type2: 'Shade', desc: 'A thorn-tufted owlet that glares at Whisperwood squirrels like a tiny judge.', hp: 48, atk: 60, def: 50, spd: 58, moves: ['thorn', 'shade'], body: '#b8835a', accent: '#6b4a2e', belly: '#f2e2cc', feature: 'wings', sheet: 30, col: 0, row: 1 },
  elderowl: { id: 'elderowl', name: 'Elderowl', type: 'Leaf', type2: 'Shade', desc: 'Branch antlers and leaf plumage; the Whisperwood asks its advice by rustling.', hp: 74, atk: 88, def: 72, spd: 74, moves: ['fernlash', 'umbral'], body: '#9a7a5a', accent: '#4e6b2e', belly: '#f7efdd', feature: 'wings', sheet: 30, col: 1, row: 1, stage: 2, scale: 1.24 },
  /* ---- batch 6 of the 100: sheets 31-34 ---- */
  frostmoth: { id: 'frostmoth', name: 'Frostmoth', type: 'Frost', type2: 'Gale', desc: 'A snowflake-winged moth that dusts Summit paths with fresh powder as it flutters.', hp: 46, atk: 58, def: 46, spd: 66, moves: ['frost', 'gust'], body: '#f2f7fb', accent: '#8ab8d8', belly: '#ffffff', feature: 'wings', sheet: 31, col: 0, row: 0, crop: { x: 0, y: 0, w: 0.99, h: 1 } },
  auroramoth: { id: 'auroramoth', name: 'Auroramoth', type: 'Frost', type2: 'Gale', desc: 'Aurora light lives in its wings; whole villages watch it cross the winter sky.', hp: 68, atk: 90, def: 62, spd: 90, moves: ['icicle', 'cyclone'], body: '#e8f4fb', accent: '#2e8b9a', belly: '#ffffff', feature: 'wings', sheet: 31, col: 1, row: 0, stage: 2, scale: 1.24 },
  sparknewt: { id: 'sparknewt', name: 'Sparknewt', type: 'Spark', desc: 'A sunny newt with spark frills that crackle when it is excited, which is often.', hp: 48, atk: 62, def: 46, spd: 60, moves: ['zap', 'quickjab'], body: '#ffc93d', accent: '#d87a1a', belly: '#fff0cf', feature: 'fins', sheet: 31, col: 0, row: 1 },
  galvanewt: { id: 'galvanewt', name: 'Galvanewt', type: 'Spark', type2: 'Splash', desc: 'Lightning runs down its spine; it charges Pebblebrook lamps just by swimming past.', hp: 72, atk: 92, def: 64, spd: 86, moves: ['voltbite', 'tide'], body: '#1c4a8b', accent: '#3aa8e8', belly: '#dff4fd', feature: 'fins', sheet: 31, col: 1, row: 1, stage: 2, scale: 1.22 },
  coralcat: { id: 'coralcat', name: 'Coralcat', type: 'Splash', desc: 'A teal kitten with coral antlers that grow a new branch every birthday.', hp: 48, atk: 58, def: 48, spd: 66, moves: ['bubble', 'quickjab'], body: '#4ac9b8', accent: '#e88a72', belly: '#e2f7f2', feature: 'horns', sheet: 32, col: 0, row: 0 },
  reeflynx: { id: 'reeflynx', name: 'Reeflynx', type: 'Splash', type2: 'Leaf', desc: 'A living reef walks with it; starfish ride its mane like passengers.', hp: 72, atk: 88, def: 68, spd: 84, moves: ['tide', 'fernlash'], body: '#2eb8a8', accent: '#e8795a', belly: '#eafaf5', feature: 'ears', sheet: 32, col: 1, row: 0, stage: 2, scale: 1.24 },
  shadefox: { id: 'shadefox', name: 'Shadefox', type: 'Shade', desc: 'A moon-marked fox cub whose smoke tail hides it whenever it naps.', hp: 48, atk: 62, def: 46, spd: 72, moves: ['shade', 'quickjab'], body: '#4a2e7a', accent: '#9a5ae8', belly: '#8a6ac9', feature: 'ears', sheet: 32, col: 0, row: 1 },
  nightkitsune: { id: 'nightkitsune', name: 'Nightkitsune', type: 'Shade', desc: 'Nine shadow tails, one for each Whisperwood secret it keeps.', hp: 74, atk: 94, def: 66, spd: 94, moves: ['umbral', 'moonbeam'], body: '#3a1a7a', accent: '#7a3fd1', belly: '#6a4aa8', feature: 'ears', sheet: 32, col: 1, row: 1, stage: 2, scale: 1.26 },
  leafdragon: { id: 'leafdragon', name: 'Leafdragon', type: 'Leaf', type2: 'Gale', desc: 'A baby dragon with leaf wings; it sneezes petals when spring arrives.', hp: 52, atk: 60, def: 52, spd: 58, moves: ['vine', 'gust'], body: '#6ac94c', accent: '#35702a', belly: '#eaf7cf', feature: 'wings', sheet: 33, col: 0, row: 0 },
  verdantwyrm: { id: 'verdantwyrm', name: 'Verdantwyrm', type: 'Leaf', type2: 'Gale', desc: 'Canopy wings and flowering vines; the Whisperwood bows as it passes overhead.', hp: 80, atk: 92, def: 76, spd: 78, moves: ['fernlash', 'cyclone'], body: '#3d9a3a', accent: '#1c5e22', belly: '#f2f9d8', feature: 'wings', sheet: 33, col: 1, row: 0, stage: 2, scale: 1.26 },
  stonebird: { id: 'stonebird', name: 'Stonebird', type: 'Stone', type2: 'Gale', desc: 'A pebble-feathered chick that sits on Cinder Hills rocks pretending to be one.', hp: 48, atk: 56, def: 58, spd: 52, moves: ['pebble', 'gust'], body: '#9a948c', accent: '#5e5850', belly: '#eae6de', feature: 'wings', sheet: 33, col: 0, row: 1 },
  granitehawk: { id: 'granitehawk', name: 'Granitehawk', type: 'Stone', type2: 'Gale', desc: 'A granite hawk with crystal talons; summit winds part around its wings.', hp: 74, atk: 90, def: 80, spd: 84, moves: ['basaltbash', 'cyclone'], body: '#6e6a72', accent: '#3a363e', belly: '#d8d2cc', feature: 'wings', sheet: 33, col: 1, row: 1, stage: 2, scale: 1.24 },
  tidepup: { id: 'tidepup', name: 'Tidepup', type: 'Splash', desc: 'A wave-eared puppy with foam paws that leaves tiny surf wherever it runs.', hp: 50, atk: 58, def: 48, spd: 66, moves: ['bubble', 'quickjab'], body: '#3aa8e8', accent: '#1c6ab8', belly: '#e2f4fd', feature: 'longears', sheet: 34, col: 0, row: 0 },
  tsunamihound: { id: 'tsunamihound', name: 'Tsunamihound', type: 'Splash', type2: 'Gale', desc: 'It carries a curling wave on its back and never once gets its paws wet.', hp: 76, atk: 92, def: 68, spd: 90, moves: ['tide', 'cyclone'], body: '#1c7ad8', accent: '#0c4a8b', belly: '#eaf7ff', feature: 'ears', sheet: 34, col: 1, row: 0, stage: 2, scale: 1.24 },
  emberbat: { id: 'emberbat', name: 'Emberbat', type: 'Ember', type2: 'Gale', desc: 'A lava-winged bat that roosts in Emberfall chimneys and glows at dusk.', hp: 46, atk: 62, def: 44, spd: 72, moves: ['ember', 'gust'], body: '#8b2a2a', accent: '#f2792e', belly: '#e8b89a', feature: 'wings', sheet: 34, col: 0, row: 1, crop: { x: 0, y: 0, w: 0.96, h: 1 } },
  pyrebat: { id: 'pyrebat', name: 'Pyrebat', type: 'Ember', type2: 'Gale', desc: 'Phoenix fire wings over Emberfall; ash falls like warm snow in its wake.', hp: 70, atk: 94, def: 62, spd: 94, moves: ['flamefang', 'cyclone'], body: '#7a1a1a', accent: '#f25a1a', belly: '#f2c49a', feature: 'wings', sheet: 34, col: 1, row: 1, stage: 2, scale: 1.26 },
  /* ---- batch 7: the final 4 of the 100, sheet 35 ---- */
  aurorakit: { id: 'aurorakit', name: 'Aurorakit', type: 'Frost', type2: 'Spark', desc: 'A starry-eared kitten with aurora ribbons in its fur; it only appears on clear Summit nights.', hp: 50, atk: 62, def: 50, spd: 70, moves: ['frost', 'zap'], body: '#f2f7fb', accent: '#2eb8a8', belly: '#ffffff', feature: 'ears', sheet: 35, col: 0, row: 0 },
  aurorawolf: { id: 'aurorawolf', name: 'Aurorawolf', type: 'Frost', type2: 'Spark', desc: 'Its aurora mane lights the whole summit; climbers follow it like a moving dawn.', hp: 76, atk: 94, def: 70, spd: 92, moves: ['icicle', 'voltbite'], body: '#eef6fb', accent: '#2eb8a8', belly: '#ffffff', feature: 'ears', sheet: 35, col: 1, row: 0, stage: 2, scale: 1.26 },
  voidkit: { id: 'voidkit', name: 'Voidkit', type: 'Shade', type2: 'Spark', desc: 'A galaxy kitten whose purr sounds like distant thunder over the Whisperwood.', hp: 50, atk: 64, def: 50, spd: 70, moves: ['shade', 'zap'], body: '#17102a', accent: '#7a3fd1', belly: '#4a2e7a', feature: 'ears', sheet: 35, col: 0, row: 1 },
  voidpanther: { id: 'voidpanther', name: 'Voidpanther', type: 'Shade', type2: 'Spark', desc: 'A nebula-maned panther; stars drift through its fur and never fall out.', hp: 78, atk: 96, def: 72, spd: 94, moves: ['umbral', 'voltbite'], body: '#0e0a1e', accent: '#7a3fd1', belly: '#33265e', feature: 'ears', sheet: 35, col: 1, row: 1, stage: 2, scale: 1.26 },
  /* ---- final forms (stage 3): sheets 36-37 ---- */
  thornsovereign: { id: 'thornsovereign', name: 'Thornsovereign', type: 'Leaf', type2: 'Stone', desc: 'The rose-crowned sovereign of the briars; every hedge in Bramblevale bows when it passes.', hp: 96, atk: 108, def: 102, spd: 78, moves: ['rosestorm', 'rockroll'], body: '#3d7a2e', accent: '#b83a2a', belly: '#f2e8cf', feature: 'spikes', sheet: 36, col: 0, row: 0, stage: 3, scale: 1.38 },
  polarisfox: { id: 'polarisfox', name: 'Polarisfox', type: 'Frost', desc: 'Nine aurora tails and a star crown; sailors and summit climbers alike navigate by its light.', hp: 92, atk: 112, def: 84, spd: 112, moves: ['glaciallance', 'auroraveil'], body: '#eef6fb', accent: '#2eb8a8', belly: '#ffffff', feature: 'ears', sheet: 36, col: 1, row: 0, stage: 3, scale: 1.38 },
  solpanther: { id: 'solpanther', name: 'Solpanther', type: 'Ember', type2: 'Shade', desc: 'A sun-maned panther; dawn breaks a little earlier wherever it sleeps.', hp: 98, atk: 118, def: 88, spd: 104, moves: ['solarinferno', 'umbral'], body: '#2e2626', accent: '#f2a61a', belly: '#8a6a5e', feature: 'ears', sheet: 36, col: 0, row: 1, stage: 3, scale: 1.38 },
  abyssbasilisk: { id: 'abyssbasilisk', name: 'Abyssbasilisk', type: 'Shade', desc: 'Galaxies turn inside its frill; looking into its eyes is looking into deep space.', hp: 100, atk: 118, def: 94, spd: 86, moves: ['voidcollapse', 'galaxynova'], body: '#1a2a7a', accent: '#7a3fd1', belly: '#e8e2f7', feature: 'spikes', sheet: 36, col: 1, row: 1, stage: 3, scale: 1.38 },
  tsukikitsune: { id: 'tsukikitsune', name: 'Tsukikitsune', type: 'Shade', desc: 'The moon fox of Whisperwood; a crescent hangs on each of its nine silver tails.', hp: 96, atk: 116, def: 88, spd: 112, moves: ['galaxynova', 'moonbeam'], body: '#e8ecf2', accent: '#c9a83d', belly: '#ffffff', feature: 'ears', sheet: 37, col: 0, row: 0, stage: 3, scale: 1.38 },
  worldrootwyrm: { id: 'worldrootwyrm', name: 'Worldrootwyrm', type: 'Leaf', type2: 'Gale', desc: 'A flowering world-tree grows from its back; its roots are said to hold the whole forest together.', hp: 106, atk: 114, def: 98, spd: 92, moves: ['eldergrove', 'cyclone'], body: '#5e9a3a', accent: '#3d7a2e', belly: '#f2f9d8', feature: 'wings', sheet: 37, col: 1, row: 0, stage: 3, scale: 1.38 },
  polariswolf: { id: 'polariswolf', name: 'Polariswolf', type: 'Frost', type2: 'Spark', desc: 'Aurora wings and the north star on its brow; lost climbers follow it down from the Summit.', hp: 100, atk: 116, def: 92, spd: 110, moves: ['auroraveil', 'tempestfang'], body: '#eef6fb', accent: '#3aa8c9', belly: '#ffffff', feature: 'wings', sheet: 37, col: 0, row: 1, stage: 3, scale: 1.38 },
  nebulapanther: { id: 'nebulapanther', name: 'Nebulapanther', type: 'Shade', type2: 'Spark', desc: 'A galaxy mane swirls around it; new stars are born in its fur and drift away at night.', hp: 102, atk: 120, def: 94, spd: 112, moves: ['galaxynova', 'tempestfang'], body: '#17102a', accent: '#7a3fd1', belly: '#6a5a9a', feature: 'ears', sheet: 37, col: 1, row: 1, stage: 3, scale: 1.38 },
};
const SHRINE_LEGENDARIES = ['solmira', 'nyxalor', 'terrathos', 'aurorune', 'voltris', 'sakuriel', 'pyrovex', 'chronowl'];
/* Evolution chains: starters evolve at Lv16 and Lv36; the other twelve
   evolve once, weaker early-route species sooner, rarer ones later. */
const EVOLUTIONS: Record<string, { to: string; level: number }> = {
  cindervix: { to: 'pyrovix', level: 16 },
  pyrovix: { to: 'infernovix', level: 36 },
  sproutodon: { to: 'verdanodon', level: 16 },
  verdanodon: { to: 'sylvatitan', level: 36 },
  shellume: { to: 'tidellume', level: 16 },
  tidellume: { to: 'aegislume', level: 36 },
  petalume: { to: 'rosalume', level: 18 },
  caphopper: { to: 'myceliking', level: 18 },
  nimbwool: { to: 'voltiram', level: 20 },
  pebblepaw: { to: 'granipaw', level: 20 },
  chillipen: { to: 'glacialier', level: 22 },
  noctivane: { to: 'umbrivane', level: 22 },
  astrhoot: { to: 'cosmihoot', level: 24 },
  magmaclaw: { to: 'erupticlaw', level: 24 },
  solcub: { to: 'solmane', level: 25 },
  lagoonix: { to: 'lagoonaga', level: 26 },
  alloyhorn: { to: 'aegihorn', level: 27 },
  crystafawn: { to: 'prismastag', level: 28 },
  bramblekit: { to: 'thornmane', level: 20 },
  puddleimp: { to: 'mirephantasm', level: 22 },
  embermole: { to: 'calderamole', level: 24 },
  gustrel2: { to: 'cycloferret', level: 20 },
  frosthare: { to: 'blizzabbit', level: 22 },
  voltmole2: { to: 'ampercat', level: 21 },
  coralpup: { to: 'reefhound', level: 23 },
  duskmoth2: { to: 'umbramoth', level: 23 },
  acornimp: { to: 'oakwarden', level: 22 },
  dewdrop: { to: 'dewserpent', level: 21 },
  cinderpup: { to: 'ashhound', level: 22 },
  gustfinch: { to: 'stormpetrel', level: 20 },
  pebbletoad: { to: 'boulderback', level: 23 },
  glowworm: { to: 'lumenmoth', level: 20 },
  shadepup: { to: 'nightfang', level: 23 },
  snowcub: { to: 'glacierbear', level: 24 },
  brinecrab: { to: 'tideclaws', level: 23 },
  pollenbee: { to: 'queenbloom', level: 21 },
  embernewt: { to: 'magmasalamander', level: 24 },
  voltmouse: { to: 'thunderrat', level: 22 },
  mossdeer: { to: 'elderstag', level: 24 },
  duskbat: { to: 'echovampire', level: 23 },
  frostfox: { to: 'aurorafox', level: 24 },
  dunepup: { to: 'dunewyrm', level: 23 },
  bubblefrog: { to: 'foamprince', level: 22 },
  thornmouse: { to: 'briarhog', level: 22 },
  sparkfin: { to: 'galvashark', level: 24 },
  cindercat: { to: 'pyropanther', level: 24 },
  petalfaun: { to: 'rosecentaur', level: 23 },
  iciclemole: { to: 'permafrost', level: 24 },
  gustpup: { to: 'cyclonewolf', level: 23 },
  umbralisk: { to: 'voidbasilisk', level: 25 },
  kelpling: { to: 'kelpleviathan', level: 24 },
  magmoth: { to: 'volcanomoth', level: 24 },
  crystalbat: { to: 'prismabat', level: 23 },
  voltpup: { to: 'stormhound', level: 23 },
  boulderpup: { to: 'mountainmastiff', level: 25 },
  mistkit: { to: 'mistlynx', level: 23 },
  emberfin: { to: 'phoenixkoi', level: 24 },
  thornowl: { to: 'elderowl', level: 24 },
  frostmoth: { to: 'auroramoth', level: 23 },
  sparknewt: { to: 'galvanewt', level: 24 },
  coralcat: { to: 'reeflynx', level: 24 },
  shadefox: { to: 'nightkitsune', level: 25 },
  leafdragon: { to: 'verdantwyrm', level: 26 },
  stonebird: { to: 'granitehawk', level: 24 },
  tidepup: { to: 'tsunamihound', level: 24 },
  emberbat: { to: 'pyrebat', level: 25 },
  aurorakit: { to: 'aurorawolf', level: 26 },
  voidkit: { to: 'voidpanther', level: 26 },
  thornmane: { to: 'thornsovereign', level: 38 },
  aurorafox: { to: 'polarisfox', level: 40 },
  pyropanther: { to: 'solpanther', level: 40 },
  voidbasilisk: { to: 'abyssbasilisk', level: 42 },
  nightkitsune: { to: 'tsukikitsune', level: 42 },
  verdantwyrm: { to: 'worldrootwyrm', level: 42 },
  aurorawolf: { to: 'polariswolf', level: 42 },
  voidpanther: { to: 'nebulapanther', level: 42 },
};
const stageOf = (s: Species) => s.stage ?? 1;
const stageLabel = (s: Species) => (s.legendary ? 'Legendary' : `Stage ${stageOf(s)}${stageOf(s) >= 3 ? ' · Final form' : ''}`);
const STARTERS = ['cindervix', 'sproutodon', 'shellume'];
/* Old saves keep their levels/HP, mapped onto the new sprite species. */
const LEGACY_SPECIES: Record<string, string> = {
  embercub: 'cindervix', sproutle: 'sproutodon', bubblit: 'shellume', voltik: 'nimbwool',
  pebblit: 'pebblepaw', gustrel: 'petalume', shadimp: 'noctivane', frostnip: 'chillipen',
  mossprite: 'caphopper', coralisk: 'lagoonix', thornpup: 'pebblepaw', cindertail: 'solcub',
  fernimp: 'caphopper', hootle: 'astrhoot', puddlet: 'caphopper', reeduck: 'petalume',
  magmole: 'magmaclaw', basaltle: 'alloyhorn', glintfox: 'crystafawn',
};
const resolveSpeciesId = (id: string) => (SPECIES[id] ? id : LEGACY_SPECIES[id] || 'cindervix');

const TYPE_COLORS: Record<string, string> = {
  Ember: '#e4572e', Leaf: '#4c9a4c', Splash: '#2e86c9', Spark: '#d9a400',
  Stone: '#8a7968', Gale: '#2e8b7a', Shade: '#5b4a7a', Frost: '#6aa8cf', Plain: '#8b8b7a',
  Celestial: '#d9a400', Void: '#3b1a6a', Earth: '#7a5a34', Aurora: '#7a3fd1', Life: '#c9577b', Time: '#8a6a1d',
};
const STRONG: Record<string, string[]> = {
  Ember: ['Leaf', 'Frost'], Leaf: ['Splash', 'Stone'], Splash: ['Ember', 'Stone'],
  Spark: ['Splash', 'Gale'], Stone: ['Ember', 'Spark', 'Gale', 'Frost'],
  Gale: ['Leaf'], Frost: ['Gale', 'Leaf'], Shade: ['Shade'], Plain: [],
  Celestial: ['Shade', 'Void'], Void: ['Celestial', 'Shade'], Earth: ['Ember', 'Spark'],
  Aurora: ['Shade', 'Gale'], Life: ['Stone', 'Splash'], Time: ['Gale', 'Shade'],
};
const WEAK: Record<string, string[]> = {
  Ember: ['Splash', 'Stone'], Leaf: ['Ember', 'Gale', 'Frost'], Splash: ['Leaf', 'Spark'],
  Spark: ['Stone'], Stone: ['Leaf', 'Splash'], Gale: ['Spark', 'Stone', 'Frost'],
  Frost: ['Ember', 'Stone'], Shade: [], Plain: ['Stone'],
  Celestial: ['Void'], Void: ['Celestial'], Earth: ['Leaf', 'Splash'],
  Aurora: ['Ember'], Life: ['Ember', 'Frost'], Time: ['Void'],
};

type Monster = { uid: string; speciesId: string; level: number; xp: number; hp: number; shiny?: boolean };
/* Shiny monsters: a rare alternate-color variant. Rolled independently
   (after the species/stage/legendary roll) for every wild encounter,
   shrine challenge, and visible grass roamer. Same stats and catch rate. */
const SHINY_RATE = 1 / 500;
/* DEMO gem-store Shiny Charm: while active (timestamp set from the
   profile's saved boost state) shiny odds improve to 1/100. */
let shinyCharmUntilMs = 0;
const rollShiny = () => Math.random() < (Date.now() < shinyCharmUntilMs ? 1 / 100 : SHINY_RATE);
/* One deterministic hue shift per species, shared by DOM sprites (CSS
   filter) and canvas drawing (ctx.filter) so a shiny looks the same
   everywhere — clearly different, still recognizable. */
function shinyFilter(speciesId: string) {
  let hash = 0;
  for (let i = 0; i < speciesId.length; i++) hash = (hash * 31 + speciesId.charCodeAt(i)) % 997;
  const hue = 80 + (hash % 160);
  return `hue-rotate(${hue}deg) saturate(1.45) brightness(1.08)`;
}
const speciesOf = (m: Monster) => SPECIES[resolveSpeciesId(m.speciesId)];
const maxHp = (m: Monster) => speciesOf(m).hp + m.level * 4;
const statsOf = (m: Monster) => {
  const s = speciesOf(m);
  return { atk: s.atk + m.level * 2, def: s.def + m.level * 2, spd: s.spd + m.level * 2 };
};
const xpNeed = (level: number) => 30 + level * 15;
function movesOf(m: Monster): string[] {
  const s = speciesOf(m);
  /* Evolved forms lead with the stronger move learned on evolution,
     which takes the slot of the weakest old move. */
  const list = s.evoMove
    ? [s.evoMove, s.moves[0], TYPE_POWER[s.type], s.moves[1]]
    : [s.moves[0], TYPE_POWER[s.type], s.moves[1], 'quickjab'];
  const out: string[] = [];
  for (const id of list) if (!out.includes(id)) out.push(id);
  if (!out.includes('tackle')) out.push('tackle');
  return out.slice(0, 4);
}
const ppMax = (moveId: string) => (MOVES[moveId].power >= 56 ? 10 : MOVES[moveId].power >= 44 ? 15 : 25);

/* ---------------- items / shop catalog ---------------- */

type ItemCategory = 'balls' | 'healing' | 'battle' | 'boosts' | 'tools';
const ITEM_CATEGORIES: { id: ItemCategory; label: string }[] = [
  { id: 'balls', label: 'Balls' },
  { id: 'healing', label: 'Healing' },
  { id: 'battle', label: 'Battle' },
  { id: 'boosts', label: 'Evolution/Boosts' },
  { id: 'tools', label: 'Tools' },
];
type ItemDef = {
  id: string; name: string; cat: ItemCategory; price: number; emoji: string; color: string;
  desc: string; sellable?: boolean;
  ballMult?: number; typeBoost?: string; guaranteed?: boolean;
  heal?: number; revive?: boolean; fullHeal?: boolean; cure?: boolean;
  boostStat?: 'atk' | 'def' | 'spd' | 'acc'; ppRestore?: boolean; escape?: boolean;
  xp?: number; levelUp?: boolean; evoStone?: boolean; xpIncense?: boolean; keyItem?: boolean; bait?: boolean;
};
const ITEMS: Record<string, ItemDef> = {
  valeBall: { id: 'valeBall', name: 'Vale Ball', cat: 'balls', price: 50, emoji: '🔴', color: '#d92c1a', ballMult: 1, desc: 'The trusty standard ball for catching wild monsters.' },
  grandBall: { id: 'grandBall', name: 'Grand Vale Ball', cat: 'balls', price: 200, emoji: '🔵', color: '#1668b8', ballMult: 1.8, desc: 'A sturdier ball with a 1.8× catch rate. Great for evolved forms.' },
  ultraBall: { id: 'ultraBall', name: 'Ultra Ball', cat: 'balls', price: 800, emoji: '🟡', color: '#b97e06', ballMult: 3.5, desc: 'A high-performance ball with a 3.5× catch rate — bring these for legendaries.' },
  emberBall: { id: 'emberBall', name: 'Ember Ball', cat: 'balls', price: 300, emoji: '🔥', color: '#e4572e', ballMult: 1.2, typeBoost: 'Ember', desc: 'Warm to the touch. Much stronger against Ember-type monsters.' },
  leafBall: { id: 'leafBall', name: 'Leaf Ball', cat: 'balls', price: 300, emoji: '🍃', color: '#4c9a4c', ballMult: 1.2, typeBoost: 'Leaf', desc: 'Woven with sweet vines. Much stronger against Leaf-type monsters.' },
  splashBall: { id: 'splashBall', name: 'Splash Ball', cat: 'balls', price: 300, emoji: '💧', color: '#2e86c9', ballMult: 1.2, typeBoost: 'Splash', desc: 'Cool and slippery. Much stronger against Splash-type monsters.' },
  crownBall: { id: 'crownBall', name: 'Crown Ball', cat: 'balls', price: 12000, emoji: '👑', color: '#7a3fd1', ballMult: 99, guaranteed: true, sellable: false, desc: 'A master-tier royal ball that never fails to catch. Extremely rare and expensive — the shop will not buy it back.' },
  berryTonic: { id: 'berryTonic', name: 'Berry Tonic', cat: 'healing', price: 40, emoji: '🧪', color: '#0e7c86', heal: 25, desc: 'Restores 25 HP to one monster.' },
  superTonic: { id: 'superTonic', name: 'Super Berry Tonic', cat: 'healing', price: 120, emoji: '🍒', color: '#c9577b', heal: 70, desc: 'Restores 70 HP to one monster.' },
  hyperTonic: { id: 'hyperTonic', name: 'Hyper Berry Tonic', cat: 'healing', price: 300, emoji: '🫐', color: '#5b4a7a', heal: 160, desc: 'Restores 160 HP to one monster.' },
  purifyingDrops: { id: 'purifyingDrops', name: 'Purifying Drops', cat: 'healing', price: 80, emoji: '✨', color: '#2e8b7a', heal: 30, cure: true, desc: 'Cures status conditions and restores 30 HP.' },
  revivalHerb: { id: 'revivalHerb', name: 'Revival Herb', cat: 'healing', price: 400, emoji: '🌿', color: '#3f9e4d', revive: true, desc: 'Revives a fainted monster with half its HP.' },
  fullHealElixir: { id: 'fullHealElixir', name: 'Full Heal Elixir', cat: 'healing', price: 600, emoji: '💖', color: '#d92c6a', fullHeal: true, cure: true, desc: 'Fully restores HP and cures status conditions.' },
  powerCharm: { id: 'powerCharm', name: 'Power Charm', cat: 'battle', price: 250, emoji: '⚔️', color: '#c92a1d', boostStat: 'atk', desc: 'Battle only: raises your active monster’s Attack for this battle (stacks up to 3×). Using it takes a turn.' },
  guardCharm: { id: 'guardCharm', name: 'Guard Charm', cat: 'battle', price: 250, emoji: '🛡️', color: '#1668b8', boostStat: 'def', desc: 'Battle only: raises your active monster’s Defense for this battle (stacks up to 3×). Using it takes a turn.' },
  swiftCharm: { id: 'swiftCharm', name: 'Swift Charm', cat: 'battle', price: 250, emoji: '💨', color: '#2e8b7a', boostStat: 'spd', desc: 'Battle only: raises Speed and evasion for this battle (stacks up to 3×) — foe moves miss more and running gets easier.' },
  focusCharm: { id: 'focusCharm', name: 'Focus Charm', cat: 'battle', price: 250, emoji: '🎯', color: '#8a6a1d', boostStat: 'acc', desc: 'Battle only: raises your active monster’s accuracy for this battle (stacks up to 3×). Using it takes a turn.' },
  focusTea: { id: 'focusTea', name: 'Focus Tea', cat: 'battle', price: 200, emoji: '🍵', color: '#7a5fa8', ppRestore: true, desc: 'Battle only: restores all move PP of your active monster. Using it takes a turn.' },
  smokePellet: { id: 'smokePellet', name: 'Smoke Pellet', cat: 'battle', price: 150, emoji: '💣', color: '#5f7482', escape: true, desc: 'Battle only: guarantees escape from a wild monster — even a legendary aura can’t hold you.' },
  xpCandy: { id: 'xpCandy', name: 'Vale XP Candy', cat: 'boosts', price: 500, emoji: '🍬', color: '#e77fa2', xp: 150, desc: 'A sweet training treat that grants 150 XP to one monster.' },
  levelBonbon: { id: 'levelBonbon', name: 'Level-Up Bonbon', cat: 'boosts', price: 2500, emoji: '🍭', color: '#b388eb', levelUp: true, desc: 'A rare bonbon that raises one monster by a whole level.' },
  valeStone: { id: 'valeStone', name: 'Vale Evolution Stone', cat: 'boosts', price: 3000, emoji: '💎', color: '#3fa7e8', evoStone: true, desc: 'Triggers evolution right away for a monster that still has a form to grow into — no level needed. Refunded if you cancel the evolution.' },
  xpIncense: { id: 'xpIncense', name: 'XP Incense', cat: 'boosts', price: 700, emoji: '🪔', color: '#e89b0c', xpIncense: true, desc: 'Light it to double the next 3 XP awards your party earns in battle.' },
  valeRod: { id: 'valeRod', name: 'Vale Fishing Rod', cat: 'tools', price: 500, emoji: '🎣', color: '#2e86c9', keyItem: true, sellable: false, desc: 'Key item. Stand by any water — Mirror Lake, the river — and press E to cast. Splash monsters you cannot find in grass bite here!' },
  sweetBait: { id: 'sweetBait', name: 'Sweet Bait', cat: 'tools', price: 60, emoji: '🪱', color: '#c9577b', bait: true, desc: 'Used automatically when fishing: guarantees a bite and doubles the chance of a rare catch. One per cast.' },
};
const ITEM_LIST = Object.values(ITEMS);
const sellPriceOf = (item: ItemDef) => Math.floor(item.price / 2);
type Inventory = Record<string, number>;
const emptyInventory = (): Inventory => Object.fromEntries(ITEM_LIST.map((i) => [i.id, 0]));
const starterInventory = (): Inventory => ({ ...emptyInventory(), valeBall: 8, ultraBall: 1, berryTonic: 3 });
/* Old saves have only balls/ultraBalls/potions; new saves carry the full
   inventory map. Either way every item gets a sane non-negative count. */
function normalizeInventory(v: { inventory?: Record<string, number>; balls?: number; ultraBalls?: number; potions?: number }): Inventory {
  const inv = emptyInventory();
  inv.valeBall = Math.max(0, Math.floor(v.balls ?? 8));
  inv.ultraBall = Math.max(0, Math.floor(v.ultraBalls ?? 1));
  inv.berryTonic = Math.max(0, Math.floor(v.potions ?? 3));
  if (v.inventory && typeof v.inventory === 'object') {
    for (const item of ITEM_LIST) {
      const n = v.inventory[item.id];
      if (typeof n === 'number' && Number.isFinite(n)) inv[item.id] = Math.max(0, Math.floor(n));
    }
  }
  return inv;
}
let uidCounter = 0;
function makeMonster(speciesId: string, level: number, shiny = false): Monster {
  const m: Monster = { uid: `m${Date.now()}-${uidCounter++}`, speciesId, level, xp: 0, hp: 1, shiny: shiny || undefined };
  m.hp = maxHp(m);
  return m;
}
function awardXp(mon: Monster, amount: number): { mon: Monster; logs: string[] } {
  let m = { ...mon, xp: mon.xp + amount };
  const logs = [`${speciesOf(m).name} gained ${amount} XP.`];
  while (m.xp >= xpNeed(m.level)) {
    m = { ...m, xp: m.xp - xpNeed(m.level), level: m.level + 1 };
    m = { ...m, hp: Math.max(m.hp, Math.min(maxHp(m), m.hp + 6)) };
    logs.push(`${speciesOf(m).name} grew to level ${m.level}!`);
  }
  return { mon: m, logs };
}
function effectiveness(moveType: string, defType: string) {
  if ((STRONG[moveType] || []).includes(defType)) return 1.6;
  if ((WEAK[moveType] || []).includes(defType)) return 0.6;
  return 1;
}
function damageCalc(attacker: Monster, defender: Monster, move: MoveDef, atkMult = 1, defMult = 1) {
  const a = statsOf(attacker); const d = statsOf(defender);
  const defSpecies = speciesOf(defender);
  const eff = effectiveness(move.type, defSpecies.type)
    * (defSpecies.type2 ? effectiveness(move.type, defSpecies.type2) : 1);
  const atkSpecies = speciesOf(attacker);
  const stab = move.type === atkSpecies.type || move.type === atkSpecies.type2 ? 1.2 : 1;
  const crit = Math.random() < 1 / 16 ? 1.5 : 1;
  const rand = 0.88 + Math.random() * 0.24;
  const dmg = Math.max(1, Math.round(move.power * ((a.atk * atkMult) / (d.def * defMult)) * (0.24 + attacker.level * 0.032) * eff * stab * crit * rand));
  return { dmg, eff, crit: crit > 1 };
}

/* ---------------- world ---------------- */

/* One seamless open world: 192x128 tiles, ten towns, one seamless open world, no zones or loading. */
const MAP_W = 192; const MAP_H = 128;
type Building = { x: number; y: number; w: number; h: number; label: string; roof: string; wall: string; kind: string };
const BUILDINGS: Building[] = [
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
  { x: 164, y: 84, w: 5, h: 5, label: 'HILL HOUSE', roof: '#8a5a34', wall: '#f7ead8', kind: 'house' },
  { x: 172, y: 16, w: 6, h: 6, label: 'GYM', roof: '#2e3f8f', wall: '#eef0ff', kind: 'gym' },
  { x: 166, y: 102, w: 6, h: 6, label: 'GYM 2', roof: '#c93a12', wall: '#fff1e6', kind: 'gym2' },
  { x: 178, y: 78, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 52, y: 90, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 75, y: 90, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 52, y: 105, w: 5, h: 5, label: 'HOUSE', roof: '#e8a13d', wall: '#fff8ee', kind: 'house' },
  { x: 75, y: 105, w: 5, h: 5, label: 'HOUSE', roof: '#e8a13d', wall: '#f4fbf2', kind: 'house' },
  { x: 64, y: 106, w: 5, h: 5, label: 'HOUSE', roof: '#e8a13d', wall: '#fff2f6', kind: 'house' },
  { x: 44, y: 40, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 67, y: 40, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 44, y: 55, w: 5, h: 5, label: 'HOUSE', roof: '#2e86c9', wall: '#fff8ee', kind: 'house' },
  { x: 67, y: 55, w: 5, h: 5, label: 'HOUSE', roof: '#2e86c9', wall: '#f4fbf2', kind: 'house' },
  { x: 56, y: 56, w: 5, h: 5, label: 'GYM 3', roof: '#0f5f9e', wall: '#e8f6ff', kind: 'gym3' },
  { x: 16, y: 20, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 39, y: 20, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 16, y: 35, w: 5, h: 5, label: 'HOUSE', roof: '#2f7a3d', wall: '#fff8ee', kind: 'house' },
  { x: 39, y: 35, w: 5, h: 5, label: 'HOUSE', roof: '#2f7a3d', wall: '#f4fbf2', kind: 'house' },
  { x: 28, y: 36, w: 5, h: 5, label: 'GYM 4', roof: '#1f6b2e', wall: '#f2f9e8', kind: 'gym4' },
  { x: 158, y: 10, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 181, y: 10, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 158, y: 25, w: 5, h: 5, label: 'HOUSE', roof: '#7ec8f7', wall: '#fff8ee', kind: 'house' },
  { x: 181, y: 25, w: 5, h: 5, label: 'HOUSE', roof: '#7ec8f7', wall: '#f4fbf2', kind: 'house' },
  { x: 170, y: 26, w: 5, h: 5, label: 'HOUSE', roof: '#7ec8f7', wall: '#fff2f6', kind: 'house' },
  { x: 122, y: 82, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 145, y: 82, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 122, y: 97, w: 5, h: 5, label: 'HOUSE', roof: '#e8795a', wall: '#fff8ee', kind: 'house' },
  { x: 145, y: 97, w: 5, h: 5, label: 'HOUSE', roof: '#e8795a', wall: '#f4fbf2', kind: 'house' },
  { x: 134, y: 98, w: 5, h: 5, label: 'GYM 5', roof: '#d95f43', wall: '#fff4ee', kind: 'gym5' },
  { x: 86, y: 102, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 109, y: 102, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 86, y: 117, w: 5, h: 5, label: 'HOUSE', roof: '#d89a3d', wall: '#fff8ee', kind: 'house' },
  { x: 109, y: 117, w: 5, h: 5, label: 'HOUSE', roof: '#d89a3d', wall: '#f4fbf2', kind: 'house' },
  { x: 98, y: 118, w: 5, h: 5, label: 'GYM 6', roof: '#b97a24', wall: '#fff8ee', kind: 'gym6' },
  { x: 152, y: 52, w: 5, h: 5, label: 'HEAL CENTER', roof: '#c93a2e', wall: '#fff6e8', kind: 'heal' },
  { x: 175, y: 52, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 152, y: 67, w: 5, h: 5, label: 'HOUSE', roof: '#7a5fa8', wall: '#fff8ee', kind: 'house' },
  { x: 175, y: 67, w: 5, h: 5, label: 'HOUSE', roof: '#7a5fa8', wall: '#f4fbf2', kind: 'house' },
  { x: 164, y: 68, w: 5, h: 5, label: 'GYM 7', roof: '#5b3f8f', wall: '#f6f0ff', kind: 'gym7' },
  { x: 126, y: 14, w: 5, h: 5, label: 'HEAL CENTER', roof: '#d92c1a', wall: '#fff6e8', kind: 'heal' },
  { x: 149, y: 14, w: 5, h: 5, label: 'SHOP', roof: '#1668b8', wall: '#eef6ff', kind: 'shop' },
  { x: 126, y: 29, w: 5, h: 5, label: 'HOUSE', roof: '#3d6ac9', wall: '#fff8ee', kind: 'house' },
  { x: 149, y: 29, w: 5, h: 5, label: 'HOUSE', roof: '#3d6ac9', wall: '#f4fbf2', kind: 'house' },
  { x: 138, y: 30, w: 5, h: 5, label: 'GYM 8', roof: '#274b9e', wall: '#eef0ff', kind: 'gym8' },
];
const doorFront = (b: Building) => ({ x: b.x + b.w / 2, y: b.y + b.h + 0.45 });
const SIGNS: Record<string, string> = {
  '36,92': 'Bramblevale Town — heal center and shop north of the road, lab and houses south. Sunpetal Route east, Whisperwood Forest north.',
  '50,92': 'Sunpetal Route — wild monsters rustle in the tall grass. The lake road branches north; Cinder Hills lie far east.',
  '24,36': 'Whisperwood Forest — Caphopper and Astrhoot hide in the clearings. East road leads to Mirror Lake.',
  '68,36': 'Mirror Lake — cross the long bridge east to Pebblebrook Village. Fishing: rod from the shop, cast from the shore. Legend says Pelagorath rarely takes the bait in the deep water.',
  '122,36': 'Pebblebrook Village ahead — its own heal center and shop. North road climbs to the Summit Gym.',
  '134,54': 'Pebblebrook Village — heal center west, shop east. South road drops to the Cinder Hills.',
  '160,28': 'Summit Gym Grounds — Captain Marisol waits in the gym. Her team is level 16-19; heal in Pebblebrook first! Wild spawns here roll Base 75 : Stage 2 50 : Final form 25.',
  '144,92': 'Cinder Hills — rocky ground and tougher monsters, with evolved and final forms in the spawn mix. Legend says a golden phoenix, Solarix, circles the sun-baked rocks.',
  '160,92': 'Emberfall Basin — the southeast Cinder Hills. Gym Leader Pyra waits in the red-roofed gym south; her team is level 24-28. Heal center east. Tougher wild monsters roam here!',
  '100,92': 'River bridge — Mirror Lake drains south past Sunpetal Route. Mind the Caphopper in the reeds.',
  '66,92': 'Sunpetal Town — heal center and shop in the plaza. Follow the cobble roads to the next town.',
  '58,42': 'Mirrorport — heal center and shop in the plaza. Follow the cobble roads to the next town.',
  '30,22': 'Verdant Hollow — heal center and shop in the plaza. Follow the cobble roads to the next town.',
  '172,12': 'Frostpeak Village — heal center and shop in the plaza. Follow the cobble roads to the next town.',
  '136,84': 'Coral Bay Town — heal center and shop in the plaza. Follow the cobble roads to the next town.',
  '100,104': 'Dunehaven — heal center and shop in the plaza. Follow the cobble roads to the next town.',
  '166,54': 'Crystalford — heal center and shop in the plaza. Follow the cobble roads to the next town.',
  '140,16': 'Stormreach Town — heal center and shop in the plaza. Follow the cobble roads to the next town.',
};
const LAMPS = [[18, 92], [34, 92], [48, 92], [68, 92], [68, 42], [122, 42], [140, 54], [158, 28], [140, 92], [180, 34], [24, 60], [134, 66], [60, 94], [72, 104], [52, 44], [64, 54], [24, 24], [36, 34], [166, 14], [178, 24], [130, 86], [142, 96], [94, 106], [106, 116], [160, 56], [172, 66], [134, 18], [146, 28]] as const;
const FLOWERBEDS = [[6, 98], [36, 98], [52, 98], [154, 58], [168, 34], [116, 98], [68, 44], [128, 58]] as const;
const FOUNTAIN = { x: 21, y: 101 };

/* ---- legendary shrines: one altar per shrine legendary, in its habitat ---- */
type Shrine = { speciesId: string; x: number; y: number; level: number; color: string; hint: string; lore: string };
const SHRINES: Shrine[] = [
  { speciesId: 'solmira', x: 169, y: 9, level: 55, color: '#ffd54d', hint: 'Sunny rocky heights, far northeast past the gym', lore: 'Dawn light pools on this altar even at midnight. Carvings show a white-gold dragon ringed by halos, judging all who climb this high.' },
  { speciesId: 'nyxalor', x: 9, y: 7, level: 54, color: '#b388eb', hint: 'Dark far corner of Whisperwood Forest', lore: 'The trees lean away from this altar and the stars look wrong overhead. Something vast coils in the dark between them.' },
  { speciesId: 'terrathos', x: 141, y: 117, level: 52, color: '#7ee2c0', hint: 'Rocky southern Cinder Hills', lore: 'Runes glow faintly in the cracked stone. Miners swear the whole hill breathes in its sleep.' },
  { speciesId: 'aurorune', x: 121, y: 25, level: 50, color: '#7ec8f7', hint: 'Far eastern shore of Mirror Lake', lore: 'Frost feathers the altar in every season, and the lake mist shimmers green and violet above it.' },
  { speciesId: 'voltris', x: 89, y: 113, level: 45, color: '#a8ecff', hint: 'Route hills south of Sunpetal Route', lore: 'Scorch marks spiral around this altar. Thunder rumbles here even under a clear sky — Voltris also roams the route grass.' },
  { speciesId: 'sakuriel', x: 9, y: 19, level: 48, color: '#f29bb4', hint: 'Deep western Whisperwood Forest', lore: 'Blossoms drift down around this altar all year round, and the moss is soft as a garden bed.' },
  { speciesId: 'pyrovex', x: 185, y: 119, level: 53, color: '#ff8a5c', hint: 'Volcanic southeast corner of the Cinder Hills', lore: 'The altar stone is warm to the touch and veined with cooling magma. Ash falls here like slow snow.' },
  { speciesId: 'chronowl', x: 163, y: 35, level: 51, color: '#e8c87a', hint: 'Gym grounds, east of Pebblebrook Village', lore: 'A ticking echoes from inside this altar, exactly one minute ahead of every clock in Pebblebrook.' },
];
const shrineOf = (speciesId: string) => SHRINES.find((s) => s.speciesId === speciesId);

/* Areas are just coordinate regions of the one map — walking between them is seamless. */
function zoneAt(x: number, y: number): string {
  if (x >= 49 && x < 83 && y >= 87 && y < 113) return 'Sunpetal Town';
  if (x >= 41 && x < 75 && y >= 37 && y < 63) return 'Mirrorport';
  if (x >= 13 && x < 47 && y >= 17 && y < 43) return 'Verdant Hollow';
  if (x >= 155 && x < 189 && y >= 7 && y < 33) return 'Frostpeak Village';
  if (x >= 119 && x < 153 && y >= 79 && y < 105) return 'Coral Bay Town';
  if (x >= 83 && x < 117 && y >= 99 && y < 125) return 'Dunehaven';
  if (x >= 149 && x < 183 && y >= 49 && y < 75) return 'Crystalford';
  if (x >= 123 && x < 157 && y >= 11 && y < 37) return 'Stormreach Town';
  if (x >= 160 && y < 60) return 'Summit Gym Grounds';
  if (x >= 120 && y < 72) return 'Pebblebrook Village';
  if (x >= 160 && y >= 72) return 'Emberfall Basin';
  if (x >= 112 && y >= 72) return 'Cinder Hills';
  if (x >= 56 && y < 72) return 'Mirror Lake';
  if (x < 56 && y < 72) return 'Whisperwood Forest';
  if (x >= 48 && y >= 72) return 'Sunpetal Route';
  return 'Bramblevale Town';
}
const ALL_ZONES = ['Sunpetal Town', 'Mirrorport', 'Verdant Hollow', 'Frostpeak Village', 'Coral Bay Town', 'Dunehaven', 'Crystalford', 'Stormreach Town', 'Bramblevale Town', 'Sunpetal Route', 'Whisperwood Forest', 'Mirror Lake', 'Pebblebrook Village', 'Cinder Hills', 'Summit Gym Grounds', 'Emberfall Basin'];
/* Day/night + weather: weather rotates every 3 game hours on a fixed
   daily pattern (1 game minute = 1 real second, full day = 24 min).
   Night is 18:00-06:00. Both change wild spawn pools. */
type Weather = 'Sunny' | 'Rain' | 'Storm' | 'Fog' | 'Snow';
const WEATHER_PATTERN: Weather[] = ['Fog', 'Sunny', 'Sunny', 'Rain', 'Sunny', 'Storm', 'Snow', 'Rain'];
const weatherAtMinute = (min: number): Weather => WEATHER_PATTERN[Math.floor(((min % 1440) + 1440) % 1440 / 180)];
const isNightMinute = (min: number) => { const h = Math.floor(min / 60) % 24; return h >= 18 || h < 6; };
const WEATHER_ICON: Record<Weather, string> = { Sunny: '☀️', Rain: '🌧️', Storm: '⛈️', Fog: '🌫️', Snow: '❄️' };
const NIGHT_POOL = ['astrhoot', 'noctivane', 'caphopper'];
const WEATHER_POOLS: Partial<Record<Weather, string[]>> = {
  Rain: ['lagoonix', 'shellume', 'chillipen'],
  Storm: ['nimbwool', 'astrhoot', 'noctivane'],
  Fog: ['astrhoot', 'noctivane', 'petalume'],
  Snow: ['chillipen', 'crystafawn', 'shellume'],
};
const ZONE_FLAG: Record<string, string> = {
  'Sunpetal Town': 'visited_sunpetal',
  'Mirrorport': 'visited_mirrorport',
  'Verdant Hollow': 'visited_verdant',
  'Frostpeak Village': 'visited_frostpeak',
  'Coral Bay Town': 'visited_coral',
  'Dunehaven': 'visited_dunehaven',
  'Crystalford': 'visited_crystalford',
  'Stormreach Town': 'visited_stormreach',
  'Bramblevale Town': 'visited_town',
  'Sunpetal Route': 'visited_route',
  'Whisperwood Forest': 'visited_forest',
  'Mirror Lake': 'visited_lake',
  'Pebblebrook Village': 'visited_village',
  'Cinder Hills': 'visited_hills',
  'Summit Gym Grounds': 'visited_gymgrounds',
  'Emberfall Basin': 'visited_basin',
};
const ENCOUNTERS: Record<string, { pool: string[]; min: number; max: number }> = {
  'Sunpetal Town': { pool: ['petalume', 'pollenbee', 'petalfaun', 'gustpup', 'voltpup', 'mossdeer', 'leafdragon', 'nimbwool'], min: 6, max: 9 },
  'Mirrorport': { pool: ['tidepup', 'coralcat', 'bubblefrog', 'kelpling', 'mistkit', 'dewdrop', 'sparkfin', 'brinecrab'], min: 10, max: 14 },
  'Verdant Hollow': { pool: ['acornimp', 'thornmouse', 'thornowl', 'shadefox', 'mossdeer', 'duskbat', 'glowworm', 'leafdragon'], min: 8, max: 12 },
  'Frostpeak Village': { pool: ['snowcub', 'frostfox', 'frostmoth', 'iciclemole', 'crystalbat', 'chillipen', 'crystafawn', 'aurorakit'], min: 16, max: 21 },
  'Coral Bay Town': { pool: ['coralpup', 'coralcat', 'brinecrab', 'tidepup', 'kelpling', 'sparkfin', 'dewdrop', 'bubblefrog'], min: 14, max: 18 },
  'Dunehaven': { pool: ['dunepup', 'pebbletoad', 'boulderpup', 'stonebird', 'embermole', 'cinderpup', 'gustpup', 'thornmouse'], min: 12, max: 16 },
  'Crystalford': { pool: ['crystalbat', 'sparknewt', 'voltmouse', 'crystafawn', 'stonebird', 'boulderpup', 'frostmoth', 'umbralisk'], min: 15, max: 20 },
  'Stormreach Town': { pool: ['voltpup', 'gustfinch', 'sparkfin', 'voltmouse', 'gustpup', 'sparknewt', 'nimbwool', 'astrhoot'], min: 13, max: 17 },
  'Bramblevale Town': { pool: ['petalume', 'caphopper', 'nimbwool', 'sproutodon', 'bramblekit', 'voltmole2', 'acornimp', 'gustfinch', 'pollenbee', 'voltmouse', 'gustpup', 'voltpup', 'tidepup'], min: 3, max: 5 },
  'Sunpetal Route': { pool: ['nimbwool', 'pebblepaw', 'petalume', 'caphopper', 'cindervix', 'chillipen', 'bramblekit', 'gustrel2', 'voltmole2', 'acornimp', 'gustfinch', 'glowworm', 'pollenbee', 'mossdeer', 'petalfaun', 'gustpup', 'voltpup', 'leafdragon'], min: 4, max: 7 },
  'Whisperwood Forest': { pool: ['caphopper', 'astrhoot', 'noctivane', 'petalume', 'sproutodon', 'duskmoth2', 'bramblekit', 'acornimp', 'glowworm', 'shadepup', 'mossdeer', 'duskbat', 'thornmouse', 'umbralisk', 'thornowl', 'shadefox', 'leafdragon', 'voidkit'], min: 6, max: 10 },
  'Mirror Lake': { pool: ['caphopper', 'lagoonix', 'shellume', 'chillipen', 'petalume', 'puddleimp', 'coralpup', 'dewdrop', 'pebbletoad', 'brinecrab', 'bubblefrog', 'sparkfin', 'kelpling', 'mistkit', 'coralcat', 'tidepup'], min: 8, max: 12 },
  'Pebblebrook Village': { pool: ['nimbwool', 'petalume', 'astrhoot', 'pebblepaw', 'lagoonix', 'gustrel2', 'coralpup', 'dewdrop', 'pebbletoad', 'gustfinch', 'brinecrab', 'voltmouse', 'bubblefrog', 'kelpling', 'mistkit', 'coralcat', 'sparknewt'], min: 10, max: 13 },
  'Cinder Hills': { pool: ['magmaclaw', 'alloyhorn', 'pebblepaw', 'solcub', 'nimbwool', 'embermole', 'voltmole2', 'cinderpup', 'pebbletoad', 'embernewt', 'dunepup', 'cindercat', 'magmoth', 'boulderpup', 'stonebird'], min: 12, max: 16 },
  'Summit Gym Grounds': { pool: ['crystafawn', 'chillipen', 'noctivane', 'solcub', 'alloyhorn', 'frosthare', 'duskmoth2', 'snowcub', 'shadepup', 'frostfox', 'duskbat', 'iciclemole', 'umbralisk', 'crystalbat', 'boulderpup', 'frostmoth', 'stonebird', 'aurorakit'], min: 15, max: 19 },
  'Emberfall Basin': { pool: ['magmaclaw', 'solcub', 'alloyhorn', 'cindervix', 'pebblepaw', 'embermole', 'puddleimp', 'cinderpup', 'shadepup', 'embernewt', 'dunepup', 'cindercat', 'umbralisk', 'magmoth', 'emberfin', 'emberbat', 'voidkit'], min: 18, max: 23 },
};
/* ---- wild spawn weighting: Base 75 : Stage 2 50 : Final form 25 ----
   One weighted roll per grass encounter, partitioned by stage so the
   probabilities always sum to 100%. Where all three stages are eligible
   that normalizes to ~50% base / ~33.3% stage 2 / ~16.7% final form.
   Base forms spawn everywhere, stage 2 forms from Sunpetal Route onward,
   and starter final forms from the mid areas (Whisperwood / Mirror Lake)
   onward, always habitat-matched. Where a stage is not eligible its
   weight is dropped and the remaining weights renormalize proportionally
   (e.g. base + stage 2 only = 75:50 = 60% / 40%; town is base only).
   Legendaries are unchanged: their existing 1% slice in Mirror Lake and
   the Cinder Hills is carved out of the same single roll, and the stage
   weights split the remaining 99%. */
type RarityTier = 'base' | 'stage2' | 'final' | 'legendary';
const STAGE2_POOLS: Record<string, string[]> = {
  'Sunpetal Route': ['rosalume', 'voltiram'],
  'Whisperwood Forest': ['umbrivane', 'cosmihoot', 'myceliking', 'verdanodon', 'rosalume'],
  'Mirror Lake': ['tidellume', 'lagoonaga', 'glacialier', 'myceliking'],
  'Pebblebrook Village': ['voltiram', 'rosalume', 'granipaw', 'lagoonaga', 'cosmihoot'],
  'Cinder Hills': ['erupticlaw', 'granipaw', 'solmane', 'aegihorn', 'pyrovix', 'voltiram'],
  'Summit Gym Grounds': ['prismastag', 'glacialier', 'umbrivane', 'solmane', 'aegihorn', 'pyrovix'],
  'Emberfall Basin': ['erupticlaw', 'solmane', 'aegihorn', 'pyrovix', 'granipaw'],
};
const FINAL_POOLS: Record<string, string[]> = {
  'Whisperwood Forest': ['sylvatitan'],
  'Mirror Lake': ['aegislume'],
  'Pebblebrook Village': ['aegislume'],
  'Cinder Hills': ['infernovix'],
  'Summit Gym Grounds': ['infernovix', 'sylvatitan'],
  'Emberfall Basin': ['infernovix'],
};
const SPAWN_WEIGHTS: Record<'base' | 'stage2' | 'final', number> = { base: 75, stage2: 50, final: 25 };
/* Legendary encounters are unchanged from before this weighting. */
const LEGENDARY_RATES: Record<string, number> = {
  'Mirror Lake': 0.01,
  'Cinder Hills': 0.01,
  'Emberfall Basin': 0.01,
};
/* Eligible stages for an area with their 75/50/25 weights; ineligible
   stages are omitted so the rest renormalize proportionally. */
function eligibleSpawnWeights(zone: string): { tier: 'base' | 'stage2' | 'final'; weight: number }[] {
  const entries: { tier: 'base' | 'stage2' | 'final'; weight: number }[] = [
    { tier: 'base', weight: SPAWN_WEIGHTS.base },
  ];
  if (STAGE2_POOLS[zone]?.length) entries.push({ tier: 'stage2', weight: SPAWN_WEIGHTS.stage2 });
  if (FINAL_POOLS[zone]?.length) entries.push({ tier: 'final', weight: SPAWN_WEIGHTS.final });
  return entries;
}
/* Each eligible stage's share of all encounters in an area, as a percent
   (after the unchanged legendary slice, where one exists). */
function spawnStagePercents(zone: string) {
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
const STAGE2_LEVELS: Record<string, [number, number]> = {
  'Sunpetal Route': [16, 18],
  'Whisperwood Forest': [17, 22],
  'Mirror Lake': [18, 23],
  'Pebblebrook Village': [20, 25],
  'Cinder Hills': [22, 28],
  'Summit Gym Grounds': [24, 30],
  'Emberfall Basin': [26, 32],
};
const FINAL_LEVELS: Record<string, [number, number]> = {
  /* Scaled to the area: mid-area final forms are lower level than far ones. */
  'Whisperwood Forest': [28, 33],
  'Mirror Lake': [29, 34],
  'Pebblebrook Village': [34, 38],
  'Cinder Hills': [34, 39],
  'Summit Gym Grounds': [36, 42],
  'Emberfall Basin': [38, 44],
};
const EVO_LEVEL_OF: Record<string, number> = {};
for (const evo of Object.values(EVOLUTIONS)) EVO_LEVEL_OF[evo.to] = evo.level;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const randLevel = ([lo, hi]: [number, number]) => lo + Math.floor(Math.random() * (hi - lo + 1));

/* Wild monsters visibly roaming the tall grass (depth-sorted sprites).
   Walking into one starts a battle with it. Evolved/final roamers are
   present on most visits (rolled on entering the world, in line with
   the 75/50/25 spawn weighting), sparkle, and always show a name/level
   plate so an evolved spawn can be spotted. */
type Roamer = { speciesId: string; x: number; y: number; r: number; phase: number; level: number; tier: RarityTier; shiny?: boolean };
const WILD_ROAMERS: Roamer[] = [
  { speciesId: 'petalume', x: 42, y: 88, r: 1.1, phase: 0.4, level: 4, tier: 'base' },
  { speciesId: 'nimbwool', x: 58, y: 85, r: 1.4, phase: 1.7, level: 6, tier: 'base' },
  { speciesId: 'pebblepaw', x: 78, y: 109, r: 1.2, phase: 3.1, level: 6, tier: 'base' },
  { speciesId: 'caphopper', x: 12, y: 54, r: 1.5, phase: 2.2, level: 8, tier: 'base' },
  { speciesId: 'astrhoot', x: 33, y: 57, r: 1.0, phase: 4.0, level: 9, tier: 'base' },
  { speciesId: 'noctivane', x: 48, y: 30, r: 1.2, phase: 5.3, level: 9, tier: 'base' },
  { speciesId: 'lagoonix', x: 65, y: 54, r: 0.9, phase: 0.9, level: 10, tier: 'base' },
  { speciesId: 'shellume', x: 106, y: 67, r: 1.1, phase: 2.8, level: 10, tier: 'base' },
  { speciesId: 'chillipen', x: 121, y: 52, r: 0.8, phase: 4.6, level: 11, tier: 'base' },
  { speciesId: 'magmaclaw', x: 126, y: 109, r: 1.3, phase: 1.2, level: 14, tier: 'base' },
  { speciesId: 'solcub', x: 177, y: 109, r: 1.2, phase: 3.7, level: 15, tier: 'base' },
  { speciesId: 'alloyhorn', x: 133, y: 84, r: 1.0, phase: 5.9, level: 14, tier: 'base' },
  { speciesId: 'crystafawn', x: 168, y: 44, r: 1.1, phase: 2.5, level: 17, tier: 'base' },
  { speciesId: 'cindervix', x: 104, y: 84, r: 1.0, phase: 4.9, level: 6, tier: 'base' },
  { speciesId: 'umbrivane', x: 47, y: 63, r: 1.0, phase: 0.2, level: 23, tier: 'stage2' },
  { speciesId: 'verdanodon', x: 42, y: 62, r: 0.9, phase: 2.9, level: 19, tier: 'stage2' },
  { speciesId: 'myceliking', x: 9, y: 51, r: 0.9, phase: 4.4, level: 19, tier: 'stage2' },
  { speciesId: 'lagoonaga', x: 108, y: 66, r: 0.9, phase: 3.3, level: 27, tier: 'stage2' },
  { speciesId: 'tidellume', x: 86, y: 66, r: 0.9, phase: 1.4, level: 20, tier: 'stage2' },
  { speciesId: 'erupticlaw', x: 130, y: 106, r: 1.0, phase: 5.6, level: 26, tier: 'stage2' },
  { speciesId: 'solmane', x: 182, y: 82, r: 1.1, phase: 1.9, level: 26, tier: 'stage2' },
  { speciesId: 'prismastag', x: 166, y: 41.6, r: 0.9, phase: 0.7, level: 29, tier: 'stage2' },
  { speciesId: 'aegislume', x: 157, y: 48, r: 0.8, phase: 2.1, level: 36, tier: 'final' },
  { speciesId: 'infernovix', x: 184, y: 79, r: 0.9, phase: 3.9, level: 38, tier: 'final' },
  { speciesId: 'sylvatitan', x: 171, y: 43, r: 0.8, phase: 5.1, level: 40, tier: 'final' },
];
function rollRoamerPresence(): Set<number> {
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

function buildMap(): string[][] {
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
  rect(112, 72, 80, 56, 'r');
  rect(160, 0, 32, 60, 'r');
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
  /* roads connecting everything (drawn over terrain/grass) */
  rect(6, 94, 180, 4, '=');          // south main road: town -> route -> hills
  rect(20, 38, 4, 78, '=');         // town <-> forest
  rect(20, 38, 132, 4, '=');         // forest -> lake bridge -> village
  rect(40, 16, 4, 26, '='); rect(20, 16, 24, 4, '='); // forest loop
  rect(12, 40, 2, 22, '='); rect(12, 56, 32, 2, '='); rect(32, 40, 2, 26, '='); // forest trails
  rect(64, 40, 4, 56, '=');         // lake west shore road down to route
  rect(64, 68, 74, 2, '=');         // south shore trail to village
  rect(136, 30, 4, 68, '=');         // village north-south spine
  rect(120, 56, 40, 4, '=');         // village main street
  rect(136, 30, 44, 4, '=');         // gym approach road
  rect(176, 30, 4, 66, '=');         // east cliff road: gym grounds -> hills
  rect(152, 56, 4, 56, '=');         // village -> hills
  rect(18, 98, 8, 8, '=');           // town fountain plaza
  rect(12, 98, 2, 16, '='); rect(28, 98, 2, 16, '='); // spurs to lab / house doors
  rect(128, 60, 2, 14, '='); rect(146, 60, 2, 14, '='); // village house spurs
  rect(178, 28, 2, 4, '=');          // gym door spur
  /* bridges over water */
  rect(70, 38, 52, 4, 'B');         // long lake bridge
  rect(92, 94, 6, 4, 'B');          // river bridge on south road
  rect(92, 68, 6, 2, 'B');          // river bridge on shore trail
  /* flower tiles + fences */
  [[6, 92], [36, 100], [44, 100], [122, 54], [154, 54], [168, 36], [60, 92], [116, 92]].forEach(([x, y]) => set(x, y, 'F'));
  rect(38, 100, 8, 2, '#'); rect(4, 100, 4, 2, '#'); rect(120, 80, 2, 8, '#'); rect(156, 62, 2, 8, '#');
  /* ---- eight new towns: terrain, plaza, cobble roads ---- */
  const roadTo = (x1: number, y1: number, x2: number, y2: number) => {
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) for (let k = -1; k <= 1; k++) if (g[y1 + k]?.[x] !== 'W') set(x, y1 + k, '='); else set(x, y1 + k, 'B');
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) for (let k = -1; k <= 1; k++) if (g[y]?.[x2 + k] !== 'W') set(x2 + k, y, '='); else set(x2 + k, y, 'B');
  };
  rect(49, 87, 34, 26, '.'); // Sunpetal Town
  rect(49, 96, 34, 3, '='); rect(65, 87, 3, 26, '='); rect(60, 94, 13, 9, '=');
  rect(50, 110, 8, 5, ','); rect(75, 87, 7, 4, ',');
  roadTo(66, 100, 66, 94);
  rect(41, 37, 34, 26, 's'); // Mirrorport
  rect(41, 46, 34, 3, '='); rect(57, 37, 3, 26, '='); rect(52, 44, 13, 9, '=');
  rect(42, 60, 8, 5, ','); rect(67, 37, 7, 4, ',');
  roadTo(58, 50, 64, 40);
  rect(13, 17, 34, 26, 'f'); // Verdant Hollow
  rect(13, 26, 34, 3, '='); rect(29, 17, 3, 26, '='); rect(24, 24, 13, 9, '=');
  rect(14, 40, 8, 5, ','); rect(39, 17, 7, 4, ',');
  roadTo(30, 30, 20, 38);
  rect(155, 7, 34, 26, 'n'); // Frostpeak Village
  rect(155, 16, 34, 3, '='); rect(171, 7, 3, 26, '='); rect(166, 14, 13, 9, '=');
  rect(156, 30, 8, 5, ','); rect(181, 7, 7, 4, ',');
  roadTo(172, 20, 172, 36);
  rect(119, 79, 34, 26, 's'); // Coral Bay Town
  rect(119, 88, 34, 3, '='); rect(135, 79, 3, 26, '='); rect(130, 86, 13, 9, '=');
  rect(120, 102, 8, 5, ','); rect(145, 79, 7, 4, ',');
  roadTo(136, 92, 136, 94);
  rect(83, 99, 34, 26, 'd'); // Dunehaven
  rect(83, 108, 34, 3, '='); rect(99, 99, 3, 26, '='); rect(94, 106, 13, 9, '=');
  rect(84, 122, 8, 5, ','); rect(109, 99, 7, 4, ',');
  roadTo(100, 112, 100, 94);
  rect(149, 49, 34, 26, 'c'); // Crystalford
  rect(149, 58, 34, 3, '='); rect(165, 49, 3, 26, '='); rect(160, 56, 13, 9, '=');
  rect(150, 72, 8, 5, ','); rect(175, 49, 7, 4, ',');
  roadTo(166, 62, 152, 56);
  rect(123, 11, 34, 26, 'r'); // Stormreach Town
  rect(123, 20, 34, 3, '='); rect(139, 11, 3, 26, '='); rect(134, 18, 13, 9, '=');
  rect(124, 34, 8, 5, ','); rect(149, 11, 7, 4, ',');
  roadTo(140, 24, 136, 30);
  roadTo(66, 100, 100, 112); roadTo(100, 112, 136, 92); roadTo(136, 92, 166, 62);
  roadTo(166, 62, 172, 20); roadTo(140, 24, 166, 62); roadTo(58, 50, 66, 100);
  roadTo(30, 30, 58, 50); roadTo(30, 30, 21, 95);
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
    const base = zoneAt(shrine.x, shrine.y) === 'Whisperwood Forest' ? 'f'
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
    if (bg && (g[y][x] === '.' || g[y][x] === ',' || g[y][x] === 'F')) g[y][x] = bg;
  }
  /* town ground vs wilderness path: streets inside towns become boardwalk 'P' */
  const TOWN_ZONES = new Set(['Bramblevale Town', 'Pebblebrook Village', 'Sunpetal Town', 'Mirrorport', 'Verdant Hollow', 'Frostpeak Village', 'Coral Bay Town', 'Dunehaven', 'Crystalford', 'Stormreach Town']);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    if (g[y][x] === '=' && TOWN_ZONES.has(zoneAt(x, y))) g[y][x] = 'P';
  }

  /* path connectivity: join every isolated path piece to the main network,
     and give every building door a spur to the nearest path */
  const isPathTile = (t: string) => t === '=' || t === 'P' || t === 'B';
  const inBuilding = (x: number, y: number) => BUILDINGS.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  const paintPath = (x: number, y: number) => {
    if (x < 2 || y < 2 || x >= MAP_W - 2 || y >= MAP_H - 2 || inBuilding(x, y)) return;
    g[y][x] = g[y][x] === 'W' ? 'B' : TOWN_ZONES.has(zoneAt(x, y)) ? 'P' : '=';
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
  Object.keys(SIGNS).forEach((k) => { const [x, y] = k.split(',').map(Number); if (!isPathTile(g[y][x])) set(x, y, 'S'); });
  return g;
}
const MAP = buildMap();
const SOLID = new Set(['T', 'W', 'H', '#', 'S', 'R', 'M']);
const tileAt = (x: number, y: number) => (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H ? 'T' : MAP[y][x]);
function collides(px: number, py: number) {
  const r = 0.3;
  if (Math.hypot(px - FOUNTAIN.x, py - FOUNTAIN.y) < 0.75) return true;
  for (const shrine of SHRINES) {
    if (Math.hypot(px - shrine.x, py - shrine.y) < 0.62) return true;
  }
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

type Npc = { id: string; name: string; x: number; y: number; color: string; hair: string; kind: 'folk' | 'trainer'; lines: string[] };
const NPCS: Npc[] = [
  { id: 'mira', name: 'Mira', x: 17, y: 93, color: '#e77fa2', hair: '#7a3b1e', kind: 'folk', lines: ['Morning! The red-roofed heal center restores your whole party for free — just walk up to its door and press E. The whole valley is open to explore, no gates anywhere!'] },
  { id: 'bram', name: 'Old Bram', x: 29, y: 99, color: '#7a5fa8', hair: '#d8d8d8', kind: 'folk', lines: ['Type matchups matter, kid. Ember scorches Leaf, Leaf drinks up Splash, Splash douses Ember. Spark zaps Splash and Gale alike!'] },
  { id: 'pip', name: 'Pip', x: 57, y: 93, color: '#f2b33d', hair: '#2e86c9', kind: 'folk', lines: ['I saw a Noctivane giggling in Whisperwood Forest, north of town! You can spot wild monsters roaming the tall grass — weaken them first, then throw a Vale Ball.'] },
  { id: 'rowan', name: 'Trainer Rowan', x: 77, y: 93, color: '#4c9a4c', hair: '#2f4a1e', kind: 'trainer', lines: ['You stepped onto my route! Let\'s see what your partner can do.'] },
  { id: 'fern', name: 'Ranger Fern', x: 43, y: 39, color: '#2f7a3d', hair: '#1f4a26', kind: 'trainer', lines: ['Whisperwood tests every traveler. Show me you belong among these trees!'] },
  { id: 'sable', name: 'Trainer Sable', x: 33, y: 55, color: '#5b4a7a', hair: '#1c1430', kind: 'trainer', lines: ['The forest grass whispers your name... Battle me, if you dare.'] },
  { id: 'marina', name: 'Trainer Marina', x: 67, y: 51, color: '#2e86c9', hair: '#123a5c', kind: 'trainer', lines: ['Mirror Lake sparkles today — perfect weather for a battle on the shore!'] },
  { id: 'fisher', name: 'Fisher Aldo', x: 123, y: 43, color: '#3fa7e8', hair: '#5a3a1a', kind: 'folk', lines: ['Lagoonix spiral across the lake at dawn. Buy a Vale Fishing Rod at the shop, stand by the water and press E to cast — Tidellume and Lagoonaga bite here, and something huge stirs in the deep... Sweet Bait guarantees a bite!'] },
  { id: 'noor', name: 'Noor', x: 133, y: 57, color: '#c9577b', hair: '#2b1a12', kind: 'folk', lines: ['Welcome to Pebblebrook! Our heal center and shop work just like Bramblevale\'s. The gym road climbs north from here.'] },
  { id: 'boulder', name: 'Trainer Boulder', x: 157, y: 93, color: '#8a7968', hair: '#3a2e22', kind: 'trainer', lines: ['The Cinder Hills make monsters tough — and trainers tougher. Come on!'] },
  { id: 'miner', name: 'Miner Gus', x: 173, y: 99, color: '#e89b0c', hair: '#141414', kind: 'folk', lines: ['Magmaclaw shells keep my boots warm. Alloyhorn armour is harder than the hills themselves — bring Leaf or Splash moves.'] },
  { id: 'vega', name: 'Trainer Vega', x: 169, y: 31, color: '#2e3f8f', hair: '#cfe9f7', kind: 'trainer', lines: ['Only trainers who beat me may knock on Captain Marisol\'s door. Prove yourself!'] },
  { id: 'ashka', name: 'Trainer Ashka', x: 163, y: 89, color: '#c93a12', hair: '#2b1206', kind: 'trainer', lines: ['Emberfall Basin burns hotter than the hills. Pyra only faces trainers who can stand the heat — like me!'] },
  { id: 'brannock', name: 'Trainer Brannock', x: 185, y: 95, color: '#5a3a1a', hair: '#e8e0d0', kind: 'trainer', lines: ['I train by the basin heal center so I never stay fainted long. Care to test that theory?'] },
  { id: 'liora', name: 'Elder Liora', x: 141, y: 67, color: '#8a6a1d', hair: '#e8e0d0', kind: 'folk', lines: ['Eight legendary shrines sleep across this valley, child — gold stars on your map. Solmira in the sunny heights, Nyxalor and Sakuriel in Whisperwood, Aurorune on the lake\'s far shore, Voltris on the route hills, Terrathos and Pyrovex in the Cinder Hills, Chronowl by the gym grounds. They wake at level 45-55, so bring Ultra Balls from the shop and weaken them first. Faint one and it will return after you heal — but each can be caught only once!'] },
  { id: 'folk_wren', name: 'Wren', x: 68.5, y: 98.5, color: '#e8a13d', hair: '#4a3226', kind: 'folk', lines: ['Sunpetal Town grew up around the flower fields. Bramblevale is west, Dunehaven east, and the lake road runs north!'] },
  { id: 'folk_marinajr', name: 'Marina Jr', x: 60.5, y: 48.5, color: '#2e86c9', hair: '#4a3226', kind: 'folk', lines: ['Mirrorport! Boats, bait and the best lake view in the valley. The bridge east crosses to Pebblebrook.'] },
  { id: 'folk_fernwick', name: 'Fernwick', x: 32.5, y: 28.5, color: '#2f7a3d', hair: '#4a3226', kind: 'folk', lines: ['Verdant Hollow hides in the Whisperwood. Mind the tall grass, the owls judge everyone here.'] },
  { id: 'folk_ingrid', name: 'Ingrid', x: 174.5, y: 18.5, color: '#7ec8f7', hair: '#4a3226', kind: 'folk', lines: ['Frostpeak Village, highest town in the valley. Aurorakit only shows on clear nights, keep your eyes up!'] },
  { id: 'folk_coral', name: 'Coral', x: 138.5, y: 90.5, color: '#e8795a', hair: '#4a3226', kind: 'folk', lines: ['Coral Bay! Reeflynx swim right up to the shore here. Crystalford is north, Dunehaven west.'] },
  { id: 'folk_sahara', name: 'Sahara', x: 102.5, y: 110.5, color: '#d89a3d', hair: '#4a3226', kind: 'folk', lines: ['Dunehaven, oasis of the south. Dunewyrm surf the dunes at dawn, it never gets old.'] },
  { id: 'folk_prisma', name: 'Prisma', x: 168.5, y: 60.5, color: '#7a5fa8', hair: '#4a3226', kind: 'folk', lines: ['Crystalford sparkles day and night. The crystals hum when a storm is coming from Stormreach.'] },
  { id: 'folk_tempest', name: 'Tempest', x: 142.5, y: 22.5, color: '#3d6ac9', hair: '#4a3226', kind: 'folk', lines: ['Stormreach Town, where the thunderheads gather. Stormhound herd them away from our roofs!'] },
];
const TRAINERS: Record<string, { team: [string, number][]; reward: number; winLine: string }> = {
  rowan: { team: [['caphopper', 6], ['nimbwool', 7]], reward: 180, winLine: 'Rowan: "Ha! You and your partner make a fine team. Follow the road east, or head north to the forest and lake."' },
  fern: { team: [['sproutodon', 9], ['astrhoot', 10]], reward: 260, winLine: 'Fern: "The Whisperwood approves. The lake bridge is east — Marina guards its shore."' },
  sable: { team: [['noctivane', 10], ['petalume', 11]], reward: 300, winLine: 'Sable: "The shadows approve of you. Pebblebrook lies across the lake bridge."' },
  marina: { team: [['caphopper', 12], ['lagoonix', 13]], reward: 380, winLine: 'Marina: "Splendid! Cross the bridge to Pebblebrook, then brave the Cinder Hills or the gym road."' },
  boulder: { team: [['aegihorn', 15], ['erupticlaw', 16]], reward: 520, winLine: 'Boulder: "Rock solid! The east cliff road climbs straight to the Summit Gym Grounds."' },
  ashka: { team: [['pyrovix', 22], ['erupticlaw', 24]], reward: 900, winLine: 'Ashka: "Scorching! Pyra\'s gym is just south — heal east first, her ace is level 28."' },
  brannock: { team: [['aegihorn', 23], ['solmane', 25]], reward: 1000, winLine: 'Brannock: "Ha! Straight to the heal center for me. You\'re ready for Pyra, south in the basin."' },
  vega: { team: [['prismastag', 17], ['umbrivane', 18]], reward: 650, winLine: 'Vega: "Magnificent. Captain Marisol awaits in the gym — heal in Pebblebrook first if you need to."' },
};
const GYM_TEAM: [string, number][] = [['prismastag', 16], ['rosalume', 17], ['solmane', 19]];
const GYM2_TEAM: [string, number][] = [['erupticlaw', 24], ['solmane', 26], ['infernovix', 28]];
const GYM3_TEAM: [string, number][] = [['lagoonaga', 30], ['tsunamihound', 32], ['aegislume', 34]];
const GYM8_TEAM: [string, number][] = [['stormhound', 60], ['galvashark', 62], ['voltiram', 64]];
const GYM7_TEAM: [string, number][] = [['umbramoth', 54], ['nightkitsune', 56], ['tsukikitsune', 58]];
const GYM6_TEAM: [string, number][] = [['granipaw', 48], ['dunewyrm', 50], ['mountainmastiff', 52]];
const GYM5_TEAM: [string, number][] = [['reefhound', 42], ['kelpleviathan', 44], ['reeflynx', 46]];
const GYM4_TEAM: [string, number][] = [['briarhog', 36], ['queenbloom', 38], ['thornsovereign', 40]];

type Wanderer = {
  name: string; level: number; x: number; y: number; color: string; hair: string;
  route: [number, number][]; wp: number; pause: number; faceX: number; faceY: number; moving: boolean;
  companion?: string; cx: number; cy: number;
};
function makeWanderers(): Wanderer[] {
  const base = [
    { name: 'xXNovaXx', level: 12, color: '#3fa7e8', hair: '#22304a', route: [[8.5, 47.5], [17.5, 47.5], [17.5, 49.5], [8.5, 49.5]] as [number, number][] },
    { name: 'LunaMoon', level: 9, color: '#b388eb', hair: '#4a2a6a', route: [[10.5, 25.5], [10.5, 19.5], [18.5, 19.5], [10.5, 19.5]] as [number, number][] },
    { name: 'Kaito', level: 15, color: '#e4572e', hair: '#141414', route: [[26.5, 47.5], [40.5, 47.5], [40.5, 48.5], [26.5, 48.5]] as [number, number][], companion: 'nimbwool' },
    { name: 'BerryBee', level: 14, color: '#f2b33d', hair: '#8a4a12', route: [[68.5, 28.5], [68.5, 36.5], [65.5, 39.5], [68.5, 36.5]] as [number, number][] },
    { name: 'Rexford', level: 13, color: '#2e8b7a', hair: '#5a3a1a', route: [[36.5, 19.5], [58.5, 19.5]] as [number, number][], companion: 'caphopper' },
    { name: 'AriaVale', level: 18, color: '#c9577b', hair: '#3a1426', route: [[74.5, 39.5], [108.5, 39.5]] as [number, number][], companion: 'magmaclaw' },
    { name: 'FinnPeak', level: 20, color: '#2e3f8f', hair: '#d8d8d8', route: [[72.5, 15.5], [82.5, 15.5]] as [number, number][] },
  ];
  return base.map((w, i) => ({
    ...w, x: w.route[0][0], y: w.route[0][1], wp: 1 % w.route.length,
    pause: i * 0.7, faceX: 0, faceY: 1, moving: false, cx: w.route[0][0] - 0.7, cy: w.route[0][1] + 0.3,
  }));
}

/* ---------------- records API ---------------- */

/* Supabase accounts: email/password login, one cloud save per account.
   Publishable key is public by design; row-level security protects saves. */
const SB_URL = 'https://wzlhqlwqmoopzeaiheaf.supabase.co';
const SB_KEY = 'sb_publishable_bFYOHlsxbU-Nq5GkZCedzA_HOjL5-Qb';
const SB_SESSION_KEY = 'beast-rpg-supabase-session-v1';
type SbSession = { access_token: string; refresh_token: string; expires_at?: number; user: { id: string; email?: string } };
function sbLoadSession(): SbSession | null {
  try { const v = JSON.parse(localStorage.getItem(SB_SESSION_KEY) || 'null'); return v && v.access_token && v.user ? v : null; } catch { return null; }
}
function sbStoreSession(v: SbSession | null) {
  if (v) localStorage.setItem(SB_SESSION_KEY, JSON.stringify(v)); else localStorage.removeItem(SB_SESSION_KEY);
}
async function sbFetch(path: string, init: RequestInit = {}, token?: string) {
  const res = await fetch(SB_URL + path, {
    ...init,
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) },
  });
  const text = await res.text();
  let data: any = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new Error((data && (data.msg || data.message || data.error_description || data.error)) || `Request failed (${res.status})`);
  return data;
}
async function sbEnsureSession(): Promise<SbSession | null> {
  const cur = sbLoadSession(); if (!cur) return null;
  const exp = cur.expires_at || 0;
  if (exp > Date.now() / 1000 + 60) return cur;
  try {
    const data = await sbFetch('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: cur.refresh_token }) });
    const next: SbSession = { access_token: data.access_token, refresh_token: data.refresh_token, expires_at: data.expires_at, user: data.user };
    sbStoreSession(next); return next;
  } catch { sbStoreSession(null); return null; }
}
async function sbAuth(mode: 'login' | 'signup', email: string, password: string): Promise<SbSession | null> {
  const path = mode === 'signup' ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password';
  const data = await sbFetch(path, { method: 'POST', body: JSON.stringify({ email, password }) });
  if (data && data.access_token && data.user) {
    const session: SbSession = { access_token: data.access_token, refresh_token: data.refresh_token, expires_at: data.expires_at, user: data.user };
    sbStoreSession(session); return session;
  }
  return null; /* email confirmation still on */
}
async function sbSignOut() {
  const cur = sbLoadSession();
  if (cur) { try { await sbFetch('/auth/v1/logout', { method: 'POST' }, cur.access_token); } catch { /* ignore */ } }
  sbStoreSession(null);
}
function localLegacyProfiles(): any[] {
  try {
    const rows = JSON.parse(localStorage.getItem('monster-rpg-profiles-v1') || '[]');
    return (Array.isArray(rows) ? rows : []).map((r: any) => ({ ...r, id: `local:${r.id}` }));
  } catch { return []; }
}
async function api(action: string, args: Record<string, any>) {
  const session = await sbEnsureSession();
  if (!session) throw new Error('Not logged in');
  if (action === 'records.list') {
    const rows = await sbFetch(`/rest/v1/game_saves?user_id=eq.${session.user.id}&select=user_id,trainer_name,save,created_at,updated_at`, {}, session.access_token);
    const cloud = (rows || []).filter((r: any) => r.save && Array.isArray(r.save.party) && r.save.party.length)
      .map((r: any) => ({ id: r.user_id, value: r.save, created_at: r.created_at, updated_at: r.updated_at }));
    /* Offer pre-account device saves for migration only until a cloud save exists. */
    return { records: cloud.length ? cloud : localLegacyProfiles() };
  }
  if (action === 'records.create' || action === 'records.replace') {
    const now = new Date().toISOString();
    const rows = await sbFetch('/rest/v1/game_saves?on_conflict=user_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({ user_id: session.user.id, trainer_name: args.value.trainerName || null, save: args.value, updated_at: now }),
    }, session.access_token);
    const r = Array.isArray(rows) ? rows[0] : rows;
    return { id: session.user.id, value: (r && r.save) || args.value, created_at: r && r.created_at, updated_at: now };
  }
  if (action === 'records.delete') {
    if (String(args.id).startsWith('local:')) {
      const realId = String(args.id).slice(6);
      try {
        const rows = JSON.parse(localStorage.getItem('monster-rpg-profiles-v1') || '[]');
        localStorage.setItem('monster-rpg-profiles-v1', JSON.stringify(rows.filter((r: any) => r.id !== realId)));
      } catch { /* ignore */ }
      return { deleted: true };
    }
    await sbFetch(`/rest/v1/game_saves?user_id=eq.${session.user.id}`, { method: 'DELETE' }, session.access_token);
    return { deleted: true };
  }
  throw new Error('Unknown action ' + action);
}

type DexState = { seen: string[]; caught: string[]; evolved: string[]; shinySeen: string[]; shinyCaught: string[] };
type SavedGame = {
  party: Monster[]; player: { x: number; y: number }; money: number;
  balls: number; potions: number; ultraBalls?: number; flags: Record<string, boolean>; badge: boolean;
  /* Full item inventory (absent on old saves — derived from the legacy
     balls/ultraBalls/potions fields above, which are still written). */
  inventory?: Record<string, number>; xpBoostLeft?: number;
  worldVersion?: number; dex?: DexState;
  /* DEMO gem store (absent on old saves — defaults: 0 gems, nothing owned). */
  gems?: number;
  cosmeticsOwned?: string[];
  cosmeticsEquipped?: Record<string, string>;
  gemBoosts?: GemBoostState;
  purchaseHistory?: PurchaseRecord[];
  monthlyPass?: { until: number; lastClaimDay: string };
  /* Daily Quests + Achievements (absent on old saves — safe defaults). */
  dailyQuests?: DailyQuestState;
  counters?: LifetimeCounters;
  claimedAchievements?: string[];
  /* Trainer profile fields (absent on old single-save records). */
  trainerName?: string; createdAt?: string; updatedAt?: string; lastPlayed?: string;
};
/* ---------------- DEMO gem store catalog ----------------
   Preview only: no real payments exist anywhere in this store. Prices
   are illustrative GBP (VAT included) and checkout is a mock screen. */
type PurchaseRecord = { id: string; date: string; label: string; price: string };
type GemBoostState = { xp2xUntil: number; shinyCharmUntil: number; extraSlots: number };
const emptyGemBoosts = (): GemBoostState => ({ xp2xUntil: 0, shinyCharmUntil: 0, extraSlots: 0 });
type CheckoutOffer = {
  id: string; label: string; price: string; emoji: string; desc: string;
  badge?: string; bonus?: string; gems?: number;
};
const GEM_BUNDLES: CheckoutOffer[] = [
  { id: 'gems80', label: '80 Vale Gems', price: '£0.99', emoji: '💎', gems: 80, desc: 'A small pouch of Vale Gems.' },
  { id: 'gems450', label: '450 Vale Gems', price: '£4.99', emoji: '💎', gems: 450, badge: 'POPULAR', bonus: '+12% bonus gems', desc: 'Enough for a cosmetic and a boost.' },
  { id: 'gems1200', label: '1,200 Vale Gems', price: '£9.99', emoji: '💎', gems: 1200, bonus: '+20% bonus gems', desc: 'A sparkling heap of Vale Gems.' },
  { id: 'gems2800', label: '2,800 Vale Gems', price: '£19.99', emoji: '💎', gems: 2800, badge: 'BEST VALUE', bonus: '+40% bonus gems', desc: 'For serious collectors and stylists.' },
  { id: 'gems7500', label: '7,500 Vale Gems', price: '£49.99', emoji: '👑', gems: 7500, bonus: '+50% bonus gems', desc: 'The royal vault. Every cosmetic in reach.' },
];
const SPECIAL_OFFERS: CheckoutOffer[] = [
  { id: 'starterPack', label: 'Starter Pack', price: '£2.99', emoji: '🎁', badge: 'ONE-TIME', desc: '300 Vale Gems + 5 Grand Vale Balls + 5 Super Berry Tonics + 2 Vale XP Candy.' },
  { id: 'monthlyPass', label: 'Monthly Vale Pass', price: '£4.99', emoji: '🗓️', badge: '30 DAYS', desc: 'Claim 50 Vale Gems every day for 30 days (1,500 total). Demo: claim from this tab.' },
  { id: 'limitedBundle', label: 'Starfall Bundle', price: '£7.99', emoji: '🌠', badge: 'LIMITED TIME', desc: '900 Vale Gems + 3 Ultra Balls + 1 Level-Up Bonbon + 1 XP Incense.' },
];
type CosmeticSlot = 'nameColor' | 'trail' | 'aura' | 'frame';
type CosmeticDef = { id: string; name: string; slot: CosmeticSlot; price: number; emoji: string; color: string; desc: string };
const COSMETIC_SLOTS: { id: CosmeticSlot; label: string }[] = [
  { id: 'nameColor', label: 'Trainer name colours' },
  { id: 'trail', label: 'Sparkle trails' },
  { id: 'aura', label: 'Battle auras' },
  { id: 'frame', label: 'Profile frames & badges' },
];
const COSMETICS: CosmeticDef[] = [
  { id: 'nameGold', name: 'Golden Name', slot: 'nameColor', price: 150, emoji: '✨', color: '#ffd54d', desc: 'Your nameplate and HUD name shine gold.' },
  { id: 'nameViolet', name: 'Void Violet Name', slot: 'nameColor', price: 200, emoji: '🔮', color: '#c39bff', desc: 'A Nyxalor-purple nameplate.' },
  { id: 'nameRose', name: 'Sakura Rose Name', slot: 'nameColor', price: 200, emoji: '🌸', color: '#ff9ec4', desc: 'Soft blossom-pink nameplate.' },
  { id: 'nameMint', name: 'Aurora Mint Name', slot: 'nameColor', price: 250, emoji: '🌌', color: '#7ef2c8', desc: 'Aurora-green nameplate glow.' },
  { id: 'trailSparkle', name: 'Golden Sparkle Trail', slot: 'trail', price: 300, emoji: '✨', color: '#ffd54d', desc: 'Gold sparkles trail behind you as you walk.' },
  { id: 'trailPetal', name: 'Petal Trail', slot: 'trail', price: 350, emoji: '🌸', color: '#f29bb4', desc: 'Pink petals swirl in your footsteps.' },
  { id: 'trailBubble', name: 'Bubble Trail', slot: 'trail', price: 350, emoji: '🫧', color: '#7ec8f7', desc: 'Mirror Lake bubbles bob behind you.' },
  { id: 'auraEmber', name: 'Ember Battle Aura', slot: 'aura', price: 400, emoji: '🔥', color: '#ff8a3d', desc: 'A fiery aura rings your monster in battle.' },
  { id: 'auraFrost', name: 'Frost Battle Aura', slot: 'aura', price: 400, emoji: '❄️', color: '#7ec8f7', desc: 'An icy aurora aura in battle.' },
  { id: 'auraGalaxy', name: 'Galaxy Battle Aura', slot: 'aura', price: 600, emoji: '🌌', color: '#b388eb', desc: 'A violet galaxy aura in battle.' },
  { id: 'frameGold', name: 'Gold Profile Frame', slot: 'frame', price: 250, emoji: '🏅', color: '#f5b921', desc: 'A gold ring around your HUD portrait.' },
  { id: 'frameGem', name: 'Vale Gem Frame', slot: 'frame', price: 500, emoji: '💎', color: '#3fd9c9', desc: 'A teal gem ring + gem badge on your portrait.' },
  { id: 'frameCrown', name: 'Crown Badge Frame', slot: 'frame', price: 700, emoji: '👑', color: '#ffd54d', desc: 'Royal gold frame with a crown badge.' },
];
const cosmeticById = (id?: string) => COSMETICS.find((c) => c.id === id);
type GemBoostDef = { id: string; name: string; price: number; emoji: string; desc: string };
const GEM_BOOSTS: GemBoostDef[] = [
  { id: 'xp2x', name: '2× XP — 1 Hour', price: 120, emoji: '⭐', desc: 'Double battle XP for 1 hour (stacks with XP Incense). Buying again extends the timer.' },
  { id: 'shinyCharm', name: 'Shiny Charm — 1 Hour', price: 250, emoji: '✨', desc: 'Demo boost: shiny odds improve from 1/500 to 1/100 for 1 hour. Buying again extends the timer.' },
  { id: 'extraSlot', name: 'Extra Party Slot', price: 400, emoji: '🎒', desc: 'Permanently +1 party/storage slot (up to 8 total).' },
  { id: 'masterPack', name: 'Master-Tier Ball Pack', price: 300, emoji: '👑', desc: '1 Crown Ball (never fails) + 5 Ultra Balls, straight into your bag.' },
];
function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600); const m = Math.floor((total % 3600) / 60); const s = total % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(s).padStart(2, '0')}s`;
}

/* One records-API row in game_saves = one trainer profile. There is no
   password: profiles are saved slots on this shared game link. */
type ProfileRecord = { id: string; value: SavedGame; created_at?: string; updated_at?: string };
const profileDisplayName = (p: ProfileRecord) => p.value.trainerName?.trim() || 'Trainer (existing save)';
function validateTrainerName(name: string, profiles: ProfileRecord[], excludeId?: string): string {
  const trimmed = name.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(trimmed)) {
    return 'Use 3–16 characters: letters, numbers, and underscores only.';
  }
  const taken = profiles.some((p) => p.id !== excludeId
    && (p.value.trainerName?.trim() || 'Trainer').toLowerCase() === trimmed.toLowerCase());
  return taken ? `“${trimmed}” is already taken by another trainer profile. Try a different name.` : '';
}
function formatLastPlayed(p: ProfileRecord): string {
  const raw = p.value.lastPlayed || p.value.updatedAt || p.updated_at;
  if (!raw) return 'Last played: unknown';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return 'Last played: unknown';
  return `Last played ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
}
const legendaryCaughtCount = (v: SavedGame) => {
  const fromDex = (v.dex?.caught || []).filter((id) => SPECIES[resolveSpeciesId(id)]?.legendary).length;
  const inParty = v.party.filter((m) => SPECIES[resolveSpeciesId(m.speciesId)]?.legendary).length;
  return Math.max(fromDex, inParty);
};
type EvolutionJob = { uid: string; fromId: string; toId: string; level: number; fromStone?: boolean };
type Dialogue = { name: string; text: string; actionId?: string; actionLabel?: string };
type BattleBoosts = { atk: number; def: number; spd: number; acc: number };
const ZERO_BOOSTS: BattleBoosts = { atk: 0, def: 0, spd: 0, acc: 0 };
type Battle = {
  kind: 'wild' | 'trainer' | 'gym' | 'legendary'; trainerId?: string; title: string; rarity?: RarityTier;
  enemyTeam: Monster[]; enemyIndex: number; playerIndex: number;
  log: string[]; phase: 'menu' | 'fight' | 'items' | 'party' | 'busy' | 'done';
  result?: 'won' | 'lost' | 'caught'; pp: Record<string, number>;
  /* Stat stages from battle charms; reset when the active monster changes. */
  boosts: BattleBoosts;
  /* Healing item waiting for a party target pick. */
  pendingItem?: string;
};
type ChatMsg = { channel: string; color: string; from: string; text: string };
const FAKE_CHAT: ChatMsg[] = [
  { channel: 'World', color: '#ffd54d', from: 'xXNovaXx', text: 'anyone up for the summit gym later? need one more' },
  { channel: 'Local', color: '#8be28b', from: 'LunaMoon', text: 'mirror lake at sunset is so pretty omg' },
  { channel: 'Guild', color: '#7ec8f7', from: 'Kaito', text: 'just caught a Nimbwool on sunpetal route, it follows me everywhere' },
  { channel: 'World', color: '#ffd54d', from: 'BerryBee', text: 'healing up in pebblebrook then hitting the cinder hills!!' },
  { channel: 'Local', color: '#8be28b', from: 'Rexford', text: 'careful in whisperwood, Sable nearly wiped my team' },
  { channel: 'World', color: '#ffd54d', from: 'MossQueen', text: 'grinding caphopper in the forest if anyone wants to join' },
  { channel: 'Guild', color: '#7ec8f7', from: 'PipFan99', text: 'crossed the whole lake bridge without a single battle lol' },
];

/* ---------------- Daily Quests + Achievements ----------------
   Daily set is chosen deterministically from the player's local calendar
   date, so every player sees the same 3 quests and they rotate daily.
   Every quest is always completable: the trainer quest also accepts
   3 wild wins, and wild battles drop coins for the coins quest. */
type DailyQuestDef = { id: string; label: string; event: string; target: number; coins?: number; gems?: number; icon: string };
type DailyQuestState = { date: string; progress: Record<string, number>; claimed: string[]; zonesVisited: string[] };
type LifetimeCounters = {
  catches: number; wildWins: number; trainerWins: number; heals: number; evolutions: number;
  shiniesCaught: number; legendariesCaught: number; coinsEarned: number; zonesVisited: number; fish: number;
};
const emptyCounters = (): LifetimeCounters => ({
  catches: 0, wildWins: 0, trainerWins: 0, heals: 0, evolutions: 0,
  shiniesCaught: 0, legendariesCaught: 0, coinsEarned: 0, zonesVisited: 0, fish: 0,
});
function localDateKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const freshDaily = (date = localDateKey()): DailyQuestState => ({ date, progress: {}, claimed: [], zonesVisited: [] });
function sanitizeDaily(v?: Partial<DailyQuestState> | null): DailyQuestState {
  const today = localDateKey();
  if (!v || v.date !== today) return freshDaily(today);
  return {
    date: today,
    progress: Object.fromEntries(Object.entries(v.progress || {})
      .filter(([, n]) => typeof n === 'number' && Number.isFinite(n) && n > 0)
      .map(([k, n]) => [k, Math.floor(n as number)])),
    claimed: Array.isArray(v.claimed) ? v.claimed.filter((x) => typeof x === 'string') : [],
    zonesVisited: Array.isArray(v.zonesVisited) ? v.zonesVisited.filter((x) => typeof x === 'string') : [],
  };
}
const DAILY_CATCH_ZONES = ['Sunpetal Route', 'Whisperwood Forest', 'Mirror Lake', 'Pebblebrook Village', 'Cinder Hills'];
const DAILY_POOL: DailyQuestDef[] = [
  { id: 'catch3', label: 'Catch 3 wild monsters', event: 'catch', target: 3, coins: 400, icon: '🔴' },
  { id: 'wildWin3', label: 'Win 3 wild battles', event: 'wildWin', target: 3, coins: 450, icon: '⚔️' },
  { id: 'trainerWin', label: 'Win a trainer/gym battle — or 3 wild battles', event: 'trainerWin', target: 3, gems: 8, icon: '🏅' },
  { id: 'heal1', label: 'Heal at a heal center 1 time', event: 'heal', target: 1, coins: 300, icon: '💖' },
  { id: 'zones2', label: 'Visit 2 different zones', event: 'zone', target: 2, gems: 5, icon: '🗺️' },
  { id: 'levelUp5', label: 'Gain 5 levels total (any monsters)', event: 'levelUp', target: 5, gems: 8, icon: '⬆️' },
  { id: 'catchZone', label: 'Catch a monster in a named zone', event: 'catchZone', target: 1, gems: 10, icon: '📍' },
  { id: 'coins500', label: 'Earn 500 coins from battles', event: 'coins', target: 500, gems: 6, icon: '🪙' },
  { id: 'itemUse3', label: 'Use 3 items', event: 'itemUse', target: 3, coins: 350, icon: '🎒' },
  { id: 'encounter5', label: 'Encounter 5 wild monsters', event: 'encounter', target: 5, coins: 300, icon: '🌿' },
  { id: 'battleWin5', label: 'Win 5 battles (any kind)', event: 'battleWin', target: 5, coins: 600, icon: '🏆' },
  { id: 'fish2', label: 'Hook 2 monsters while fishing', event: 'fish', target: 2, coins: 450, icon: '🎣' },
  { id: 'catch5', label: 'Catch 5 wild monsters', event: 'catch', target: 5, gems: 10, icon: '✨' },
];
function dailyQuestsForDate(dateKey: string): DailyQuestDef[] {
  let seed = 2166136261;
  for (let i = 0; i < dateKey.length; i++) { seed ^= dateKey.charCodeAt(i); seed = Math.imul(seed, 16777619); }
  const rng = () => {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507);
    seed = Math.imul(seed ^ (seed >>> 13), 3266489909);
    return ((seed ^= seed >>> 16) >>> 0) / 4294967296;
  };
  const zone = DAILY_CATCH_ZONES[Math.floor(rng() * DAILY_CATCH_ZONES.length)];
  const pool = DAILY_POOL.map((d) => (d.id === 'catchZone'
    ? { ...d, id: `catchZone:${zone}`, label: `Catch a monster in ${zone}`, event: `catchZone:${zone}` }
    : d));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}
const rewardLabel = (r: { coins?: number; gems?: number }) =>
  [r.coins ? `🪙 ${r.coins}` : '', r.gems ? `💎 ${r.gems}` : ''].filter(Boolean).join(' + ');
const zonesVisitedCount = (flags: Record<string, boolean>) =>
  ALL_ZONES.filter((z) => flags[ZONE_FLAG[z]]).length;

/* ---------------- sprites (original SVG creatures) ---------------- */

function MonsterSpriteFallback({ species, flip, fainted, className }: { species: Species; flip?: boolean; fainted?: boolean; className?: string }) {
  const s = species;
  const gid = `g-${s.id}`;
  return (
    <svg viewBox="0 0 200 180" className={className} role="img" aria-label={s.name}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, filter: fainted ? 'grayscale(1)' : undefined, opacity: fainted ? 0.45 : 1 }}>
      <defs>
        <radialGradient id={gid} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="45%" stopColor={s.body} />
          <stop offset="100%" stopColor={s.accent} />
        </radialGradient>
      </defs>
      <path d="M150 130 Q190 120 184 84 Q196 128 158 146 Z" fill={s.accent} />
      {s.feature === 'tail' && <circle cx="186" cy="80" r="13" fill="#f2b33d" />}
      {s.feature === 'wings' && (<>
        <path d="M52 92 Q8 70 14 34 Q48 44 60 74 Z" fill={s.accent} opacity="0.85" />
        <path d="M148 92 Q192 70 186 34 Q152 44 140 74 Z" fill={s.accent} opacity="0.85" />
      </>)}
      <ellipse cx="72" cy="162" rx="17" ry="9" fill={s.accent} />
      <ellipse cx="128" cy="162" rx="17" ry="9" fill={s.accent} />
      <ellipse cx="100" cy="112" rx="56" ry="50" fill={`url(#${gid})`} />
      <ellipse cx="100" cy="128" rx="34" ry="30" fill={s.belly} />
      {s.feature === 'shell' && <path d="M46 104 Q100 58 154 104 Q100 84 46 104Z" fill={s.accent} />}
      {s.feature === 'spikes' && (<>
        <path d="M58 78 L46 48 L76 64Z" fill={s.accent} />
        <path d="M142 78 L154 48 L124 64Z" fill={s.accent} />
        <path d="M100 66 L92 36 L114 54Z" fill={s.accent} />
      </>)}
      <circle cx="100" cy="62" r="42" fill={`url(#${gid})`} />
      <ellipse cx="82" cy="40" rx="18" ry="11" fill="#fff" opacity="0.35" transform="rotate(-18 82 40)" />
      {s.feature === 'ears' && (<>
        <path d="M66 36 L56 2 L88 24Z" fill={s.body} /><path d="M68 30 L63 12 L80 24Z" fill={s.accent} />
        <path d="M134 36 L144 2 L112 24Z" fill={s.body} /><path d="M132 30 L137 12 L120 24Z" fill={s.accent} />
      </>)}
      {s.feature === 'longears' && (<>
        <ellipse cx="72" cy="16" rx="11" ry="24" fill={s.body} transform="rotate(-12 72 16)" />
        <ellipse cx="128" cy="16" rx="11" ry="24" fill={s.body} transform="rotate(12 128 16)" />
        <ellipse cx="72" cy="18" rx="5" ry="15" fill={s.accent} transform="rotate(-12 72 18)" />
        <ellipse cx="128" cy="18" rx="5" ry="15" fill={s.accent} transform="rotate(12 128 18)" />
      </>)}
      {s.feature === 'horns' && (<>
        <path d="M64 34 Q46 22 50 4 Q68 14 74 28Z" fill={s.accent} />
        <path d="M136 34 Q154 22 150 4 Q132 14 126 28Z" fill={s.accent} />
      </>)}
      {s.feature === 'fins' && (<>
        <path d="M60 58 Q34 48 30 30 Q54 34 64 46Z" fill={s.accent} />
        <path d="M60 74 Q36 74 28 60 Q50 58 62 64Z" fill={s.accent} opacity="0.8" />
        <path d="M140 58 Q166 48 170 30 Q146 34 136 46Z" fill={s.accent} />
        <path d="M140 74 Q164 74 172 60 Q150 58 138 64Z" fill={s.accent} opacity="0.8" />
      </>)}
      {s.feature === 'antenna' && (<>
        <path d="M84 26 L74 6 L88 12 L80 24Z" fill={s.accent} />
        <path d="M116 26 L126 6 L112 12 L120 24Z" fill={s.accent} />
      </>)}
      {(s.feature === 'shell' || s.feature === 'leafcap') && (
        <path d="M100 22 Q118 2 140 8 Q132 28 104 30Z" fill="#4c9a4c" />
      )}
      {s.feature === 'wings' && <path d="M92 24 Q100 6 112 14 Q104 26 96 30Z" fill={s.accent} />}
      <circle cx="62" cy="104" r="7" fill={s.accent} opacity="0.35" />
      <circle cx="140" cy="118" r="6" fill={s.accent} opacity="0.35" />
      <circle cx="84" cy="60" r="6.5" fill="#24312b" />
      <circle cx="116" cy="60" r="6.5" fill="#24312b" />
      <circle cx="86.5" cy="57.5" r="2.2" fill="#fff" />
      <circle cx="118.5" cy="57.5" r="2.2" fill="#fff" />
      <path d="M92 76 Q100 83 108 76" stroke="#24312b" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="70" cy="74" r="7" fill="#f29bb4" opacity="0.75" />
      <circle cx="130" cy="74" r="7" fill="#f29bb4" opacity="0.75" />
      <ellipse cx="48" cy="122" rx="11" ry="17" fill={s.body} transform="rotate(18 48 122)" />
      <ellipse cx="152" cy="122" rx="11" ry="17" fill={s.body} transform="rotate(-18 152 122)" />
    </svg>
  );
}

/* Real artwork: one quadrant sliced out of its 2x2 sprite sheet.
   background-size 200% + position col/row*100% shows exactly that quarter. */
function ShinyBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-block rounded-full bg-gradient-to-b from-[#ffe082] to-[#f5b921] px-2 py-0.5 align-middle text-[10px] font-black tracking-wide text-[#402c00] shadow-[0_0_10px_rgba(255,213,77,.75)] ${className}`}>
      ★ SHINY
    </span>
  );
}
/* Animated star sparkles layered over a shiny sprite (parent must be
   positioned). Reuses the evolution sparkle styling. */
function ShinySparkles({ burst = false }: { burst?: boolean }) {
  const spots: [number, number][] = burst
    ? [[8, 16], [26, 4], [48, 12], [70, 2], [90, 18], [16, 44], [84, 46], [38, 30], [62, 34], [50, 58], [22, 72], [78, 74]]
    : [[10, 18], [82, 12], [64, 34], [24, 52], [88, 62], [44, 8]];
  return (
    <>
      {spots.map(([left, top], i) => (
        <span key={i} aria-hidden="true" className="evo-sparkle z-10"
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${i * 0.18}s` }} />
      ))}
    </>
  );
}

function MonsterSprite({ species, flip, fainted, silhouette, scale, shiny, className }: {
  species: Species; flip?: boolean; fainted?: boolean; silhouette?: boolean; scale?: number; shiny?: boolean; className?: string;
}) {
  const [, setTick] = useState(0);
  useEffect(() => { preloadSprites(() => setTick((n) => n + 1)); }, []);
  const img = SPRITE_IMGS[species.sheet];
  const ready = !!img && img.complete && img.naturalWidth > 0;
  const sc = scale ?? 1;
  /* Idle animation for every sprite: winged/Gale species hover, the rest
     breathe and bob. Timing is hashed from the species id so a whole
     party never moves in sync. */
  const hash = [...species.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const flies = species.feature === 'wings' || species.type === 'Gale' || species.type2 === 'Gale';
  const idleStyle = fainted || silhouette ? undefined : {
    animation: `${flies ? 'bv-hover' : 'bv-idle'} ${(1.9 + (hash % 10) / 12).toFixed(2)}s ease-in-out ${(-(hash % 17) / 10).toFixed(1)}s infinite`,
    transformOrigin: '50% 92%',
    ['--bv-sc' as string]: sc,
    ['--bv-flip' as string]: flip ? -1 : 1,
  } as React.CSSProperties;
  if (!ready) {
    return (
      <div className={className} style={{
        ...idleStyle,
        transform: `scale(${sc})`,
        /* Silhouette wins over shiny; fainted grayscale is applied by
           the fallback itself, so shiny tint only shows while healthy. */
        filter: silhouette ? 'brightness(0) opacity(.55)'
          : shiny && !fainted ? shinyFilter(species.id) : undefined,
      }}>
        <MonsterSpriteFallback species={species} flip={flip} fainted={fainted} className="h-full w-full" />
      </div>
    );
  }
  /* Source rect within the sheet (fractions), honoring a tighter crop. */
  const crop = species.crop ?? { x: 0, y: 0, w: 1, h: 1 };
  const srcX = (species.col + crop.x) / 2;
  const srcY = (species.row + crop.y) / 2;
  const srcW = crop.w / 2;
  const srcH = crop.h / 2;
  return (
    <>
    <style>{`
      @keyframes bv-idle { 0%,100%{transform:scaleX(var(--bv-flip,1)) scale(var(--bv-sc,1)) translateY(0) rotate(0deg)} 50%{transform:scaleX(var(--bv-flip,1)) scale(calc(var(--bv-sc,1)*1.015),calc(var(--bv-sc,1)*.985)) translateY(-2.5%) rotate(-1.2deg)} }
      @keyframes bv-hover { 0%,100%{transform:scaleX(var(--bv-flip,1)) scale(var(--bv-sc,1)) translateY(0) rotate(1.5deg)} 50%{transform:scaleX(var(--bv-flip,1)) scale(var(--bv-sc,1)) translateY(-7%) rotate(-1.5deg)} }
    `}</style>
    <div role="img" aria-label={silhouette ? 'Unknown monster' : species.name} className={className}
      style={{
        backgroundImage: `url(${SHEETS[species.sheet]})`,
        backgroundSize: `${100 / srcW}% ${100 / srcH}%`,
        backgroundPosition: `${(srcX / (1 - srcW)) * 100}% ${(srcY / (1 - srcH)) * 100}%`,
        backgroundRepeat: 'no-repeat',
        ...idleStyle,
        transform: `${flip ? 'scaleX(-1) ' : ''}scale(${sc})`,
        filter: silhouette
          ? 'brightness(0) opacity(.6) drop-shadow(0 8px 6px rgba(20,50,25,.3))'
          : fainted ? 'grayscale(1) drop-shadow(0 8px 6px rgba(20,50,25,.3))'
          : shiny ? `${shinyFilter(species.id)} drop-shadow(0 10px 8px rgba(20,50,25,.35))`
          : 'drop-shadow(0 10px 8px rgba(20,50,25,.35))',
        opacity: fainted ? 0.45 : 1,
        transition: 'opacity .5s ease, filter .3s ease',
      }} />
    </>
  );
}

function HpBar({ mon, showNumbers, dark, boss }: { mon: Monster; showNumbers?: boolean; dark?: boolean; boss?: boolean }) {
  const pct = Math.max(0, Math.min(100, (mon.hp / maxHp(mon)) * 100));
  const color = boss ? (pct > 50 ? '#f5b921' : pct > 22 ? '#ff8a3d' : '#e63b2e')
    : pct > 50 ? '#57c84c' : pct > 22 ? '#f2b33d' : '#e63b2e';
  return (
    <div className="flex items-center gap-2">
      <span className={`text-[10px] font-black ${dark ? 'text-white/70' : 'text-[var(--muted)]'}`}>{boss ? 'BOSS' : 'HP'}</span>
      <div className={`${boss ? 'h-4 border-2 border-[#ffd54d] shadow-[0_0_10px_rgba(255,213,77,.7)]' : 'h-3 border border-black/50'} flex-1 overflow-hidden rounded-full bg-black/40`}>
        <div className="hp-fill h-full rounded-full" style={{ width: `${pct}%`, transition: 'width .6s ease', background: `linear-gradient(180deg, #ffffff88, transparent 45%), linear-gradient(180deg, ${color}, ${color}cc)` }} />
      </div>
      {showNumbers && <span className="text-xs font-black tabular-nums">{Math.max(0, mon.hp)}/{maxHp(mon)}</span>}
    </div>
  );
}

function TypeChip({ type, type2 }: { type: string; type2?: string }) {
  return (
    <>
      <span className="inline-block rounded-full px-2 py-0.5 text-[11px] font-black text-white shadow" style={{ background: TYPE_COLORS[type] || '#888' }}>
        {type}
      </span>
      {type2 && (
        <span className="inline-block rounded-full px-2 py-0.5 text-[11px] font-black text-white shadow" style={{ background: TYPE_COLORS[type2] || '#888' }}>
          {type2}
        </span>
      )}
    </>
  );
}

/* Item visual: balls are drawn with CSS (colored top, white band, center
   button); everything else is its emoji in a tinted disc. */
function ItemIcon({ item, size = 44 }: { item: ItemDef; size?: number }) {
  if (item.cat === 'balls') {
    return (
      <span aria-hidden="true" className="relative inline-block shrink-0 rounded-full border-2 border-black/45 shadow-[inset_0_-6px_10px_rgba(0,0,0,.25),0_3px_6px_rgba(0,0,0,.3)]"
        style={{
          width: size, height: size,
          background: `linear-gradient(180deg, ${item.color} 0 46%, #24312b 46% 54%, #fffaf0 54% 100%)`,
        }}>
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black/50 bg-white"
          style={{ width: size * 0.3, height: size * 0.3 }} />
        <span className="absolute left-[18%] top-[10%] rounded-full bg-white/70"
          style={{ width: size * 0.24, height: size * 0.14, transform: 'rotate(-24deg)' }} />
        {item.guaranteed && (
          <span className="absolute -right-1.5 -top-2 text-[15px] drop-shadow">👑</span>
        )}
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full border-2 border-white/35 shadow-[inset_0_-6px_10px_rgba(0,0,0,.25),0_3px_6px_rgba(0,0,0,.3)]"
      style={{ width: size, height: size, fontSize: size * 0.52, background: `linear-gradient(180deg, ${item.color}cc, ${item.color}66)` }}>
      {item.emoji}
    </span>
  );
}

function resolveEnemyTurn(partyIn: Monster[], activeIndex: number, enemy: Monster, boosts: BattleBoosts = ZERO_BOOSTS) {
  const party = partyIn.map((m) => ({ ...m }));
  const logs: string[] = [];
  const enemyMoves = movesOf(enemy).slice(0, 3);
  /* Legendaries lean on their signature move (first in their move list). */
  const moveId = speciesOf(enemy).legendary && Math.random() < 0.5
    ? enemyMoves[0]
    : enemyMoves[Math.floor(Math.random() * enemyMoves.length)];
  const move = MOVES[moveId];
  const target = party[activeIndex];
  logs.push(`${speciesOf(enemy).name} used ${move.name}!`);
  if (move.fx) logs.push(move.fx);
  /* Swift Charm stages raise evasion, so foe accuracy drops. */
  if (Math.random() * 100 > move.acc * (1 - 0.12 * boosts.spd)) {
    logs.push(boosts.spd > 0 ? `But ${speciesOf(target).name} dodged it!` : 'But it missed!');
    return { party, activeIndex, logs, lost: false, hit: undefined as undefined | { dmg: number; crit: boolean; eff: number; type: string } };
  }
  const { dmg, eff, crit } = damageCalc(enemy, target, move, 1, 1 + 0.3 * boosts.def);
  target.hp = Math.max(0, target.hp - dmg);
  if (crit) logs.push('A critical hit!');
  if (eff > 1) logs.push("It's super effective!");
  if (eff < 1) logs.push("It's not very effective...");
  if (target.hp <= 0) {
    logs.push(`${speciesOf(target).name} fainted!`);
    const next = party.findIndex((m) => m.hp > 0);
    if (next === -1) return { party, activeIndex, logs, lost: true, hit: { dmg, crit, eff, type: move.type } };
    logs.push(`Go, ${speciesOf(party[next]).name}!`);
    return { party, activeIndex: next, logs, lost: false, hit: { dmg, crit, eff, type: move.type } };
  }
  return { party, activeIndex, logs, lost: false, hit: { dmg, crit, eff, type: move.type } };
}

/* ---------------- app ---------------- */

const SPAWN = { x: 21, y: 95 };

export default function App() {
  const [loadingSave, setLoadingSave] = useState(true);
  const [sbUser, setSbUser] = useState<{ id: string; email?: string } | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);
  const [profilesError, setProfilesError] = useState('');
  const [authFlow, setAuthFlow] = useState<'login' | 'create' | 'starter'>('login');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTrainerName, setNewTrainerName] = useState('');
  const [pendingTrainerName, setPendingTrainerName] = useState('');
  const [trainerName, setTrainerName] = useState('');
  const [profileCreatedAt, setProfileCreatedAt] = useState('');
  const [guestMode, setGuestMode] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastSavedTime, setLastSavedTime] = useState('');
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProfileRecord | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [renameTarget, setRenameTarget] = useState<ProfileRecord | null>(null);
  const [renameText, setRenameText] = useState('');
  const [renameError, setRenameError] = useState('');
  const [, setSavedRecord] = useState<{ id: string; value: SavedGame } | null>(null);
  const [started, setStarted] = useState(false);
  const [party, setParty] = useState<Monster[]>([]);
  const [money, setMoney] = useState(300);
  const [inventory, setInventory] = useState<Inventory>(() => starterInventory());
  const [xpBoostLeft, setXpBoostLeft] = useState(0);
  /* DEMO gem store state (saved in the profile, default 0 / empty). */
  const [gems, setGems] = useState(0);
  const [cosmeticsOwned, setCosmeticsOwned] = useState<string[]>([]);
  const [cosmeticsEquipped, setCosmeticsEquipped] = useState<Record<string, string>>({});
  const [gemBoosts, setGemBoosts] = useState<GemBoostState>(() => emptyGemBoosts());
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseRecord[]>([]);
  const [monthlyPass, setMonthlyPass] = useState<{ until: number; lastClaimDay: string }>({ until: 0, lastClaimDay: '' });
  const [dailyQuests, setDailyQuests] = useState<DailyQuestState>(() => freshDaily());
  const [counters, setCounters] = useState<LifetimeCounters>(() => emptyCounters());
  const [claimedAchievements, setClaimedAchievements] = useState<string[]>([]);
  const [questTab, setQuestTab] = useState<'quests' | 'daily' | 'awards'>('quests');
  const [questNotice, setQuestNotice] = useState('');
  const [storeOpen, setStoreOpen] = useState(false);
  const [storeTab, setStoreTab] = useState<'gems' | 'cosmetics' | 'boosts' | 'special'>('gems');
  const [storeMsg, setStoreMsg] = useState('');
  const [storeNow, setStoreNow] = useState(() => Date.now());
  const [checkout, setCheckout] = useState<{ offer: CheckoutOffer; stage: 'pay' | 'processing' | 'success'; method: string } | null>(null);
  const [pendingSpend, setPendingSpend] = useState<{ kind: 'cosmetic' | 'boost'; id: string; name: string; price: number } | null>(null);
  const [insufficient, setInsufficient] = useState<{ name: string; price: number } | null>(null);
  const [shopTab, setShopTab] = useState<ItemCategory>('balls');
  const [shopQty, setShopQty] = useState<Record<string, number>>({});
  const [shopMsg, setShopMsg] = useState('');
  const [pickerItem, setPickerItem] = useState<string | null>(null);
  /* Legacy names kept as derived counts for HUD/hotbar/shrine displays. */
  const balls = inventory.valeBall || 0;
  const ultraBalls = inventory.ultraBall || 0;
  const potions = inventory.berryTonic || 0;
  const changeInventory = (itemId: string, delta: number) =>
    setInventory((inv) => ({ ...inv, [itemId]: Math.max(0, (inv[itemId] || 0) + delta) }));
  const [shrinePopup, setShrinePopup] = useState<string | null>(null);
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [badge, setBadge] = useState(false);
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [nearbyTrainerId, setNearbyTrainerId] = useState<string | null>(null);
  const nearbyTrainerRef = useRef<string | null>(null);
  const [notice, setNotice] = useState('');
  const [battle, setBattle] = useState<Battle | null>(null);
  const [lunge, setLunge] = useState<'player' | 'enemy' | null>(null);
  const [hitSide, setHitSide] = useState<'player' | 'enemy' | null>(null);
  const [dmgPop, setDmgPop] = useState<{ side: 'player' | 'enemy'; dmg: number; crit: boolean; eff: number; key: number } | null>(null);
  const showDmgPop = (side: 'player' | 'enemy', hit: { dmg: number; crit: boolean; eff: number }, delay = 220) => {
    setTimeout(() => {
      setDmgPop({ side, ...hit, key: Date.now() });
      setTimeout(() => setDmgPop(null), 1100);
    }, delay);
  };
  /* Battle animations: type burst on the target, screen shake on crits
     and super-effective hits, MISS pop on a whiff. */
  const [battleFx, setBattleFx] = useState<{ side: 'player' | 'enemy'; type: string; crit: boolean; miss?: boolean; key: number } | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const playFx = (side: 'player' | 'enemy', type: string, crit: boolean, eff: number, delay = 200, miss = false) => {
    setTimeout(() => {
      setBattleFx({ side, type, crit, miss, key: Date.now() + Math.random() });
      if (crit || eff > 1) setShakeKey(Date.now());
      setTimeout(() => setBattleFx(null), 750);
    }, delay);
  };
  const [panel, setPanel] = useState<'party' | 'bag' | 'shop' | 'map' | 'help' | 'dex' | 'settings' | null>(null);
  const avatarRef = useRef({ girl: false, pet: 'cindervix' });
  useEffect(() => {
    avatarRef.current = {
      girl: !!flags.avatarGirl,
      pet: flags.petShellume ? 'shellume' : flags.petSproutodon ? 'sproutodon' : 'cindervix',
    };
  }, [flags]);
  const [dex, setDex] = useState<DexState>({ seen: [], caught: [], evolved: [], shinySeen: [], shinyCaught: [] });
  const [dexShinyIds, setDexShinyIds] = useState<string[]>([]);
  const [evoQueue, setEvoQueue] = useState<EvolutionJob[]>([]);
  const [evoPhase, setEvoPhase] = useState<'intro' | 'flash' | 'reveal' | 'cancelled'>('intro');
  const [evoShowNew, setEvoShowNew] = useState(false);
  const [evoFlashWhite, setEvoFlashWhite] = useState(false);
  const [status, setStatus] = useState('');
  const [logoutArmed, setLogoutArmed] = useState(false);
  const [location, setLocation] = useState('Bramblevale Town');
  const [toast, setToast] = useState('');
  const [prompt, setPrompt] = useState('');
  const [clock, setClock] = useState('10:24');
  const [chat, setChat] = useState<ChatMsg[]>(FAKE_CHAT.slice(0, 4));
  const [chatInput, setChatInput] = useState('');
  const [chatOpen, setChatOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);
  const [questOpen, setQuestOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const bigmapRef = useRef<HTMLCanvasElement | null>(null);
  const minimapBaseRef = useRef<HTMLCanvasElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ ...SPAWN });
  const companionPosRef = useRef({ x: SPAWN.x - 0.9, y: SPAWN.y + 0.3 });
  const faceRef = useRef({ x: 0, y: 1 });
  const keysRef = useRef<Set<string>>(new Set());
  const wanderersRef = useRef<Wanderer[]>(makeWanderers());
  /* Rolled (incl. shiny) in enterWorld, before the world is shown. */
  const roamerPresenceRef = useRef<Set<number>>(new Set());
  const roamerHiddenRef = useRef<Map<number, number>>(new Map());
  const zoneRef = useRef('Bramblevale Town');
  const lastTileRef = useRef('');
  const promptKeyRef = useRef('');
  const joyRef = useRef({ x: 0, y: 0 });
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyActiveRef = useRef(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  /* right stick: camera orbit. yaw 0 = camera south of player (classic view) */
  const viewRef = useRef({ x: 0, y: 0 });
  const viewBaseRef = useRef<HTMLDivElement | null>(null);
  const viewActiveRef = useRef(false);
  const [viewKnob, setViewKnob] = useState({ x: 0, y: 0 });
  const camYawRef = useRef(0);
  const camHeightRef = useRef(9.5);
  const trainerCooldownRef = useRef(0);
  const clockMinRef = useRef(10 * 60 + 24);
  const clockAccRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveRef = useRef<{ key: string; json: string } | null>(null);
  const evoCancelledRef = useRef<Set<string>>(new Set());
  const evoTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const evoAppliedRef = useRef<Set<string>>(new Set());
  const stateRef = useRef({ party, flags, badge, trainerName, cosmeticsEquipped });
  stateRef.current = { party, flags, badge, trainerName, cosmeticsEquipped };
  /* Autosave plumbing: refs always hold the latest session snapshot so a
     debounced/periodic save never writes stale state or another profile. */
  const startedRef = useRef(false);
  const guestRef = useRef(false);
  const savedRecordRef = useRef<{ id: string; value: SavedGame } | null>(null);
  const saveStateRef = useRef({ party, money, inventory, xpBoostLeft, flags, badge, dex, trainerName, createdAt: profileCreatedAt, gems, cosmeticsOwned, cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements });
  saveStateRef.current = { party, money, inventory, xpBoostLeft, flags, badge, dex, trainerName, createdAt: profileCreatedAt, gems, cosmeticsOwned, cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements };
  const dailyRef = useRef(dailyQuests);
  const countersRef = useRef(counters);
  const questNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevClaimableRef = useRef<Set<string> | null>(null);
  const lastSavedJsonRef = useRef('');
  const lastSavedPosRef = useRef({ ...SPAWN });
  const saveInFlightRef = useRef(false);
  const saveQueuedRef = useRef(false);

  const lead = party.find((m) => m.hp > 0) || party[0];
  const playerLevel = party.length ? Math.max(...party.map((m) => m.level)) : 1;
  const partyCap = 6 + Math.min(2, Math.max(0, gemBoosts.extraSlots || 0));
  const equippedNameColor = cosmeticById(cosmeticsEquipped.nameColor);
  const equippedAura = cosmeticById(cosmeticsEquipped.aura);
  const equippedFrame = cosmeticById(cosmeticsEquipped.frame);
  /* Keep the module-level shiny-charm window in sync with saved boosts. */
  useEffect(() => { shinyCharmUntilMs = gemBoosts.shinyCharmUntil || 0; }, [gemBoosts.shinyCharmUntil]);
  /* 1s tick for store countdowns / boost timers while the store is open. */
  useEffect(() => {
    if (!storeOpen && !checkout && gemBoosts.xp2xUntil <= Date.now() && gemBoosts.shinyCharmUntil <= Date.now()) return;
    setStoreNow(Date.now());
    const t = setInterval(() => setStoreNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [storeOpen, checkout, gemBoosts.xp2xUntil, gemBoosts.shinyCharmUntil]);

  function showToast(text: string) {
    setToast(text);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2600);
  }
  function showNotice(text: string) {
    setNotice(text);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(''), 3400);
  }
  /* Non-blocking quest/achievement banner (also visible in battle). */
  function showQuestNotice(text: string) {
    setQuestNotice((prev) => (prev && !prev.includes(text) ? `${prev} · ${text}` : text));
    if (questNoticeTimerRef.current) clearTimeout(questNoticeTimerRef.current);
    questNoticeTimerRef.current = setTimeout(() => setQuestNotice(''), 4500);
  }
  function updateDaily(next: DailyQuestState) { dailyRef.current = next; setDailyQuests(next); }
  function updateCounters(next: LifetimeCounters) { countersRef.current = next; setCounters(next); }
  function bumpCounters(patch: Partial<LifetimeCounters>) {
    const next = { ...countersRef.current };
    (Object.keys(patch) as (keyof LifetimeCounters)[]).forEach((k) => { next[k] += patch[k] || 0; });
    updateCounters(next);
  }
  /* Event hook for daily progress. Only today's counters move; a stale
     date (midnight crossed while playing) resets before incrementing. */
  function trackDaily(event: string, amount = 1) {
    if (amount <= 0) return;
    const today = localDateKey();
    const base = dailyRef.current.date === today ? dailyRef.current : freshDaily(today);
    const defs = dailyQuestsForDate(today);
    const progress = { ...base.progress };
    let changed = base !== dailyRef.current;
    for (const def of defs) {
      /* Trainer quest fallback: a wild win counts 1 of 3, a trainer/gym
         win (tracked with amount 3) completes it at once. */
      const inc = def.event === event ? amount
        : event === 'wildWin' && def.event === 'trainerWin' ? 1 : 0;
      if (!inc) continue;
      const before = progress[def.id] || 0;
      const after = Math.min(def.target, before + inc);
      if (after !== before) {
        progress[def.id] = after;
        changed = true;
        if (after >= def.target && !base.claimed.includes(def.id)) {
          showQuestNotice(`✅ Daily quest complete: ${def.label} — claim ${rewardLabel(def)} in the Daily tab!`);
        }
      }
    }
    if (changed) updateDaily({ ...base, progress });
  }
  function trackDailyZone(zone: string) {
    const today = localDateKey();
    const base = dailyRef.current.date === today ? dailyRef.current : freshDaily(today);
    if (base.zonesVisited.includes(zone)) { if (base !== dailyRef.current) updateDaily(base); return; }
    const zonesVisited = [...base.zonesVisited, zone];
    updateDaily({ ...base, zonesVisited });
    trackDaily('zone', 1);
  }
  function grantReward(coins: number, gemsAmt: number) {
    if (coins) setMoney((m) => m + coins);
    if (gemsAmt) setGems((g) => g + gemsAmt);
  }
  function claimDaily(id: string) {
    const today = localDateKey();
    const base = dailyRef.current.date === today ? dailyRef.current : freshDaily(today);
    const def = dailyQuestsForDate(today).find((d) => d.id === id);
    if (!def || base.claimed.includes(id) || (base.progress[id] || 0) < def.target) return;
    const claimed = [...base.claimed, id];
    updateDaily({ ...base, claimed });
    grantReward(def.coins || 0, def.gems || 0);
    const allClaimed = dailyQuestsForDate(today).every((d) => claimed.includes(d.id));
    showQuestNotice(allClaimed && !claimed.includes('bonusChest')
      ? `🎁 Daily reward claimed: ${rewardLabel(def)}! Bonus chest (+💎 25) is ready in the Daily tab!`
      : `🎁 Daily reward claimed: ${rewardLabel(def)}!`);
    scheduleSaveSoon();
  }
  function claimDailyBonus() {
    const today = localDateKey();
    const base = dailyRef.current.date === today ? dailyRef.current : freshDaily(today);
    if (base.claimed.includes('bonusChest')) return;
    if (!dailyQuestsForDate(today).every((d) => base.claimed.includes(d.id))) return;
    updateDaily({ ...base, claimed: [...base.claimed, 'bonusChest'] });
    grantReward(0, 25);
    showQuestNotice('🎁 Bonus chest claimed: +💎 25!');
    scheduleSaveSoon();
  }
  function claimAchievement(id: string, name: string, coins: number, gemsAmt: number, complete: boolean) {
    if (!complete || claimedAchievements.includes(id)) return;
    setClaimedAchievements((c) => (c.includes(id) ? c : [...c, id]));
    grantReward(coins, gemsAmt);
    showQuestNotice(`🏆 Achievement claimed: ${name} (${rewardLabel({ coins, gems: gemsAmt })})!`);
    scheduleSaveSoon();
  }
  /* Seed lifetime counters from an existing save so veterans get credit. */
  function seedCounters(v: SavedGame, dexState: DexState, loadedFlags: Record<string, boolean>, loadedBadge: boolean): LifetimeCounters {
    const stored = v.counters || emptyCounters();
    const num = (n?: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);
    const trainers = Object.keys(TRAINERS).filter((id) => loadedFlags[`trainer_${id}`]);
    const derivedCoins = trainers.reduce((sum, id) => sum + TRAINERS[id].reward, 0) + (loadedBadge ? 600 : 0);
    return {
      catches: Math.max(num(stored.catches), Math.max(0, dexState.caught.length - 1)),
      wildWins: num(stored.wildWins),
      trainerWins: Math.max(num(stored.trainerWins), trainers.length + (loadedBadge ? 1 : 0)),
      heals: num(stored.heals),
      evolutions: Math.max(num(stored.evolutions), dexState.evolved.length),
      shiniesCaught: Math.max(num(stored.shiniesCaught), dexState.shinyCaught.length),
      legendariesCaught: Math.max(num(stored.legendariesCaught),
        dexState.caught.filter((id) => SPECIES[resolveSpeciesId(id)]?.legendary).length),
      coinsEarned: Math.max(num(stored.coinsEarned), derivedCoins),
      zonesVisited: Math.max(num(stored.zonesVisited), zonesVisitedCount(loadedFlags)),
      fish: num((stored as Partial<LifetimeCounters>).fish),
    };
  }
  /* Fake players react in chat when a legendary is met or caught. */
  function announceLegend(event: 'encounter' | 'caught', speciesId: string) {
    const name = SPECIES[speciesId].name;
    const lines: ChatMsg[] = event === 'caught'
      ? [
        { channel: 'World', color: '#ffd54d', from: 'xXNovaXx', text: `WAIT. someone just CAUGHT ${name}?!?!` },
        { channel: 'World', color: '#ffd54d', from: 'MossQueen', text: `the legendary ${name}?? screenshot or it didn't happen` },
        { channel: 'Guild', color: '#7ec8f7', from: 'Kaito', text: `legendary ${name} caught. the valley will remember this` },
      ]
      : [
        { channel: 'World', color: '#ffd54d', from: 'BerryBee', text: `omg the sky just did something weird — is that ${name} waking up??` },
        { channel: 'Local', color: '#8be28b', from: 'LunaMoon', text: `I can feel that aura from here. good luck against ${name}!!` },
      ];
    setChat((c) => [...c.slice(-27), ...lines]);
  }
  /* Fake players react in chat when a shiny is met or caught. */
  function announceShiny(event: 'encounter' | 'caught', speciesId: string) {
    const name = SPECIES[speciesId].name;
    const lines: ChatMsg[] = event === 'caught'
      ? [
        { channel: 'World', color: '#ffd54d', from: 'LunaMoon', text: `✨ SHINY ${name} CAUGHT ✨ I am actually shaking rn` },
        { channel: 'World', color: '#ffd54d', from: 'xXNovaXx', text: `1 in 500 and they got it. shiny ${name} is real!!` },
        { channel: 'Guild', color: '#7ec8f7', from: 'BerryBee', text: `that alternate-color ${name} is going to sparkle everywhere it goes` },
      ]
      : [
        { channel: 'World', color: '#ffd54d', from: 'MossQueen', text: `WAIT. is that a SHINY ${name}?! sparkles and everything ✨` },
        { channel: 'Local', color: '#8be28b', from: 'Rexford', text: `do NOT faint the shiny ${name}. weaken it gently!!` },
      ];
    setChat((c) => [...c.slice(-27), ...lines]);
  }

  /* ---------- dex + evolution ---------- */
  function markDex(kind: 'seen' | 'caught' | 'evolved', ids: string[], shiny = false) {
    const clean = ids.map(resolveSpeciesId).filter((id) => SPECIES[id]);
    if (!clean.length) return;
    setDex((d) => {
      const next: DexState = {
        seen: [...d.seen], caught: [...d.caught], evolved: [...d.evolved],
        shinySeen: [...(d.shinySeen || [])], shinyCaught: [...(d.shinyCaught || [])],
      };
      let changed = false;
      for (const id of clean) {
        if (!next.seen.includes(id)) { next.seen.push(id); changed = true; }
        if (kind !== 'seen' && !next[kind].includes(id)) { next[kind].push(id); changed = true; }
        if (shiny && !next.shinySeen.includes(id)) { next.shinySeen.push(id); changed = true; }
        if (shiny && kind !== 'seen' && !next.shinyCaught.includes(id)) { next.shinyCaught.push(id); changed = true; }
      }
      return changed ? next : d;
    });
  }
  function eligibleEvolutions(list: Monster[]): EvolutionJob[] {
    const jobs: EvolutionJob[] = [];
    for (const m of list) {
      const fromId = resolveSpeciesId(m.speciesId);
      const evo = EVOLUTIONS[fromId];
      if (!evo || m.level < evo.level) continue;
      if (evoCancelledRef.current.has(`${m.uid}:${m.level}:${evo.to}`)) continue;
      jobs.push({ uid: m.uid, fromId, toId: evo.to, level: m.level });
    }
    return jobs;
  }
  function queueEvolutions(list: Monster[]) {
    const jobs = eligibleEvolutions(list);
    if (!jobs.length) return;
    setEvoQueue((q) => {
      const merged = [...q];
      for (const job of jobs) {
        if (!merged.some((j) => j.uid === job.uid && j.toId === job.toId)) merged.push(job);
      }
      return merged;
    });
  }
  function applyEvolution(job: EvolutionJob) {
    const key = `${job.uid}:${job.fromId}->${job.toId}:${job.level}`;
    if (evoAppliedRef.current.has(key)) return;
    evoAppliedRef.current.add(key);
    setParty((p) => p.map((m) => {
      if (m.uid !== job.uid || resolveSpeciesId(m.speciesId) !== job.fromId) return m;
      const oldMax = maxHp(m);
      const pct = oldMax > 0 ? m.hp / oldMax : 1;
      const evolved = { ...m, speciesId: job.toId };
      const newMax = maxHp(evolved);
      /* Keep level/XP; heal proportionally so HP % is preserved. */
      evolved.hp = m.hp <= 0 ? 0 : Math.max(1, Math.min(newMax, Math.round(newMax * pct)));
      return evolved;
    }));
    /* Evolution preserves shiny (the monster spread above keeps the
       flag), and the evolved form registers as shiny in the Dex too. */
    const wasShiny = !!party.find((m) => m.uid === job.uid)?.shiny;
    markDex('evolved', [job.toId], wasShiny);
    markDex('caught', [job.toId], wasShiny);
    bumpCounters({ evolutions: 1 });
  }
  const currentEvo = evoQueue[0] || null;
  const currentEvoKey = currentEvo ? `${currentEvo.uid}:${currentEvo.fromId}->${currentEvo.toId}:${currentEvo.level}` : '';
  function clearEvoTimers() {
    evoTimersRef.current.forEach(clearTimeout);
    evoTimersRef.current = [];
  }
  function cancelEvolution() {
    if (!currentEvo || (evoPhase !== 'intro' && evoPhase !== 'flash')) return;
    clearEvoTimers();
    /* A stone-triggered evolution that is cancelled refunds the stone. */
    if (currentEvo.fromStone) changeInventory('valeStone', 1);
    evoCancelledRef.current.add(`${currentEvo.uid}:${currentEvo.level}:${currentEvo.toId}`);
    setEvoShowNew(false);
    setEvoFlashWhite(false);
    setEvoPhase('cancelled');
  }
  function finishEvolutionStep() {
    /* After a reveal, a starter already past Lv36 queues its final stage;
       after a cancel, the cancelled key stops an immediate re-queue. */
    const followUps = eligibleEvolutions(party);
    setEvoQueue((q) => {
      const rest = q.slice(1);
      const merged = [...rest];
      for (const job of followUps) {
        if (!merged.some((j) => j.uid === job.uid && j.toId === job.toId)) merged.push(job);
      }
      return merged;
    });
    setEvoPhase('intro');
    setEvoShowNew(false);
  }
  useEffect(() => {
    if (!currentEvo) return;
    const job = currentEvo;
    clearEvoTimers();
    setEvoPhase('intro');
    setEvoShowNew(false);
    setEvoFlashWhite(false);
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setEvoPhase('flash'), 1600));
    const intervals = [420, 380, 340, 300, 260, 220, 185, 155, 130, 110, 90, 75, 65, 55];
    let at = 1600;
    let show = false;
    for (const step of intervals) {
      at += step;
      show = !show;
      const value = show;
      timers.push(setTimeout(() => setEvoShowNew(value), at));
    }
    timers.push(setTimeout(() => {
      setEvoFlashWhite(true);
      setEvoShowNew(true);
      applyEvolution(job);
      setEvoPhase('reveal');
    }, at + 220));
    timers.push(setTimeout(() => setEvoFlashWhite(false), at + 700));
    evoTimersRef.current = timers;
    return () => { timers.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEvoKey]);

  /* Load every trainer profile: one game_saves record per profile. */
  async function loadProfiles() {
    setLoadingSave(true);
    setProfilesError('');
    try {
      const session = await sbEnsureSession();
      setSbUser(session ? session.user : null);
      if (!session) { setProfiles([]); return; }
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 9000));
      const data: any = await Promise.race([
        api('records.list', { collection: 'game_saves', limit: 100 }), timeout,
      ]);
      const records = ((data && data.records) || [])
        .filter((r: any) => r && r.value && Array.isArray(r.value.party) && r.value.party.length > 0) as ProfileRecord[];
      const stamp = (p: ProfileRecord) => String(p.value.lastPlayed || p.value.updatedAt || p.updated_at || '');
      records.sort((a, b) => stamp(b).localeCompare(stamp(a)));
      setProfiles(records);
    } catch {
      setProfilesError('Could not reach saved trainer profiles. Check your connection and retry, or play offline as a guest (progress will not be saved).');
    } finally {
      setLoadingSave(false);
    }
  }
  async function handleAuth(mode: 'login' | 'signup') {
    const email = authEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setStatus('Enter a valid email address.'); return; }
    if (authPassword.length < 6) { setStatus('Password must be at least 6 characters.'); return; }
    setAuthBusy(true); setStatus('');
    try {
      const session = await sbAuth(mode, email, authPassword);
      if (!session) { setStatus('Account created. Check your email to confirm, then log in.'); return; }
      setSbUser(session.user); setAuthPassword('');
      await loadProfiles();
    } catch (e: any) {
      setStatus(e && e.message ? String(e.message) : 'Could not log in. Check your email and password.');
    } finally { setAuthBusy(false); }
  }
  async function handleSignOutAccount() {
    await sbSignOut(); setSbUser(null); setProfiles([]); setAuthFlow('login'); setStatus('');
  }
  useEffect(() => {
    preloadSprites();
    void loadProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* fake chat rotation + autoscroll */
  useEffect(() => {
    if (!started) return;
    let i = 4;
    const t = setInterval(() => {
      setChat((c) => [...c.slice(-29), FAKE_CHAT[i % FAKE_CHAT.length]]);
      i += 1;
    }, 22000);
    return () => clearInterval(t);
  }, [started]);
  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat, chatOpen]);

  /* ---------- setup / save ---------- */
  function markVisited(zone: string) {
    const key = ZONE_FLAG[zone];
    if (key) setFlags((f) => (f[key] ? f : { ...f, [key]: true }));
  }
  function enterWorld(pos: { x: number; y: number }) {
    /* big-map migration: old saves use 96x64 coordinates, double them once */
    try {
      if (!localStorage.getItem('bv_bigmap_v1')) {
        if (pos.x < 96 && pos.y < 64) pos = { x: pos.x * 2, y: pos.y * 2 };
        localStorage.setItem('bv_bigmap_v1', '1');
      }
    } catch { /* ignore */ }
    const valid = pos.x > 2 && pos.x < MAP_W - 2 && pos.y > 2 && pos.y < MAP_H - 2 && !collides(pos.x, pos.y);
    posRef.current = valid ? { ...pos } : { ...SPAWN };
    faceRef.current = { x: 0, y: 1 };
    zoneRef.current = zoneAt(posRef.current.x, posRef.current.y);
    /* Rare evolved/final roamers are re-rolled each time the world is entered. */
    roamerPresenceRef.current = rollRoamerPresence();
    roamerHiddenRef.current.clear();
    markVisited(zoneRef.current);
    trackDailyZone(zoneRef.current);
    setLocation(zoneRef.current);
    lastTileRef.current = '';
    setBattle(null); setPanel(null); setShrinePopup(null); setLogoutArmed(false); setStatus('');
    startedRef.current = true;
    setStarted(true);
    showToast(zoneRef.current);
  }
  function playGuest() {
    setGuestMode(true); guestRef.current = true;
    setPendingTrainerName('');
    setAuthFlow('starter');
  }
  function confirmCreateName() {
    const error = validateTrainerName(newTrainerName, profiles);
    if (error) { setStatus(error); return; }
    setStatus('');
    setGuestMode(false); guestRef.current = false;
    setPendingTrainerName(newTrainerName.trim());
    setAuthFlow('starter');
  }
  async function chooseStarter(speciesId: string) {
    if (creatingProfile) return;
    const guest = guestMode || !pendingTrainerName;
    const name = guest ? 'Guest' : pendingTrainerName;
    const nowIso = new Date().toISOString();
    const initialParty = [makeMonster(speciesId, 5)];
    const initialDex: DexState = { seen: [speciesId], caught: [speciesId], evolved: [], shinySeen: [], shinyCaught: [] };
    setParty(initialParty);
    setMoney(300); setInventory(starterInventory()); setXpBoostLeft(0); setPickerItem(null); setShopMsg('');
    setGems(0); setCosmeticsOwned([]); setCosmeticsEquipped({}); setGemBoosts(emptyGemBoosts());
    setPurchaseHistory([]); setMonthlyPass({ until: 0, lastClaimDay: '' });
    updateDaily(freshDaily()); updateCounters(emptyCounters()); setClaimedAchievements([]);
    setQuestTab('quests'); setQuestNotice(''); prevClaimableRef.current = null;
    setStoreOpen(false); setCheckout(null); setPendingSpend(null); setInsufficient(null); setStoreMsg('');
    setFlags({}); setBadge(false); setShrinePopup(null);
    setDex(initialDex);
    setDexShinyIds([]);
    setEvoQueue([]); evoCancelledRef.current.clear();
    setTrainerName(name);
    setProfileCreatedAt(nowIso);
    setGuestMode(guest); guestRef.current = guest;
    setSavedRecord(null); savedRecordRef.current = null;
    lastSavedJsonRef.current = '';
    lastSavedPosRef.current = { ...SPAWN };
    setAutosaveStatus('idle'); setLastSavedTime('');
    if (!guest) {
      /* Create this trainer's own profile record right away; autosave
         then keeps updating that same record id. */
      const value: SavedGame = {
        party: initialParty, player: { ...SPAWN }, money: 300, balls: 8, ultraBalls: 1,
        potions: 3, inventory: starterInventory(), xpBoostLeft: 0,
        gems: 0, cosmeticsOwned: [], cosmeticsEquipped: {}, gemBoosts: emptyGemBoosts(),
        purchaseHistory: [], monthlyPass: { until: 0, lastClaimDay: '' },
        dailyQuests: freshDaily(), counters: emptyCounters(), claimedAchievements: [],
        flags: {}, badge: false, worldVersion: 2, dex: initialDex,
        trainerName: name, createdAt: nowIso, updatedAt: nowIso, lastPlayed: nowIso,
      };
      pendingSaveRef.current = {
        key: `profile-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        json: coreJson(value),
      };
      setCreatingProfile(true);
      try {
        const rec = await api('records.create', {
          collection: 'game_saves', value, idempotency_key: pendingSaveRef.current.key,
        });
        pendingSaveRef.current = null;
        setSavedRecord({ id: rec.id, value: rec.value });
        savedRecordRef.current = { id: rec.id, value: rec.value };
        lastSavedJsonRef.current = coreJson(value);
        setProfiles((ps) => [{ id: rec.id, value: rec.value, created_at: rec.created_at, updated_at: rec.updated_at }, ...ps]);
        setAutosaveStatus('saved');
        setLastSavedTime(new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }));
      } catch {
        /* Enter anyway: autosave retries the create (same idempotency
           key while the value is unchanged). */
        setAutosaveStatus('error');
      } finally {
        setCreatingProfile(false);
      }
    }
    setPendingTrainerName('');
    setAuthFlow('login');
    enterWorld(SPAWN);
    setDialogue({
      name: 'Professor Wren',
      text: `${guest ? '' : `${name}, `}${SPECIES[speciesId].name} chose you right back! The whole valley is yours to roam: Sunpetal Route east, Whisperwood Forest and Mirror Lake north, Pebblebrook Village across the bridge, and the Summit Gym far northeast. Heal free at any red-roofed center.${guest ? ' You are playing as a guest, so this progress will not be saved.' : ' Your trainer profile saves automatically as you play.'}`,
    });
  }
  /* Save-value snapshot + change detection (timestamps excluded). */
  function buildSaveValue(): SavedGame {
    const s = saveStateRef.current;
    const nowIso = new Date().toISOString();
    return {
      party: s.party, player: { x: posRef.current.x, y: posRef.current.y },
      money: s.money,
      /* Legacy mirrors kept in sync so older readers still see counts. */
      balls: s.inventory.valeBall || 0, ultraBalls: s.inventory.ultraBall || 0,
      potions: s.inventory.berryTonic || 0,
      inventory: { ...s.inventory }, xpBoostLeft: s.xpBoostLeft,
      gems: s.gems, cosmeticsOwned: s.cosmeticsOwned, cosmeticsEquipped: s.cosmeticsEquipped,
      gemBoosts: s.gemBoosts, purchaseHistory: s.purchaseHistory.slice(0, 30), monthlyPass: s.monthlyPass,
      dailyQuests: sanitizeDaily(s.dailyQuests),
      counters: { ...s.counters, zonesVisited: Math.max(s.counters.zonesVisited, zonesVisitedCount(s.flags)) },
      claimedAchievements: s.claimedAchievements,
      flags: s.flags, badge: s.badge, worldVersion: 2, dex: s.dex,
      trainerName: s.trainerName || undefined,
      createdAt: s.createdAt || nowIso, updatedAt: nowIso, lastPlayed: nowIso,
    };
  }
  function coreJson(value: SavedGame): string {
    const { updatedAt, lastPlayed, ...rest } = value;
    void updatedAt; void lastPlayed;
    return JSON.stringify(rest);
  }
  function loginProfile(profile: ProfileRecord, nameOverride?: string) {
    const v = profile.value;
    const name = nameOverride || v.trainerName?.trim() || 'Trainer';
    /* Old saves have no shiny flag / Dex arrays: default to non-shiny. */
    const loadedParty = v.party.map((m) => ({ ...m, speciesId: resolveSpeciesId(m.speciesId), shiny: m.shiny || undefined }));
    setGuestMode(false); guestRef.current = false;
    setTrainerName(name);
    setProfileCreatedAt(v.createdAt || profile.created_at || new Date().toISOString());
    setSavedRecord({ id: profile.id, value: v });
    savedRecordRef.current = { id: profile.id, value: v };
    pendingSaveRef.current = null;
    lastSavedJsonRef.current = '';
    setAutosaveStatus('idle');
    const lastRaw = v.lastPlayed || v.updatedAt || profile.updated_at;
    const lastDate = lastRaw ? new Date(lastRaw) : null;
    setLastSavedTime(lastDate && !Number.isNaN(lastDate.getTime())
      ? lastDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '');
    setRenameTarget(null); setRenameError('');
    setParty(loadedParty);
    setMoney(Math.max(0, v.money ?? 300));
    /* Old saves without an inventory map load with defaults derived from
       their legacy ball/potion counts; autosave then writes the full
       inventory back to this same profile record. */
    setInventory(normalizeInventory(v));
    setXpBoostLeft(Math.max(0, Math.floor(v.xpBoostLeft ?? 0)));
    /* Old saves have no gem-store fields: default to 0 gems / empty. */
    setGems(Math.max(0, Math.floor(v.gems ?? 0)));
    setCosmeticsOwned(Array.isArray(v.cosmeticsOwned) ? v.cosmeticsOwned.filter((id) => cosmeticById(id)) : []);
    setCosmeticsEquipped(v.cosmeticsEquipped && typeof v.cosmeticsEquipped === 'object' ? v.cosmeticsEquipped : {});
    setGemBoosts({
      xp2xUntil: v.gemBoosts?.xp2xUntil || 0,
      shinyCharmUntil: v.gemBoosts?.shinyCharmUntil || 0,
      extraSlots: Math.min(2, Math.max(0, Math.floor(v.gemBoosts?.extraSlots || 0))),
    });
    setPurchaseHistory(Array.isArray(v.purchaseHistory) ? v.purchaseHistory.slice(0, 30) : []);
    setMonthlyPass(v.monthlyPass && typeof v.monthlyPass.until === 'number'
      ? { until: v.monthlyPass.until, lastClaimDay: v.monthlyPass.lastClaimDay || '' }
      : { until: 0, lastClaimDay: '' });
    setStoreOpen(false); setCheckout(null); setPendingSpend(null); setInsufficient(null); setStoreMsg('');
    setPickerItem(null); setShopMsg('');
    setFlags(v.flags || {}); setBadge(!!v.badge);
    const partyIds = loadedParty.map((m) => m.speciesId);
    const partyShinyIds = loadedParty.filter((m) => m.shiny).map((m) => m.speciesId);
    const loadedDex: DexState = {
      seen: Array.from(new Set([...(v.dex?.seen || []), ...partyIds])),
      caught: Array.from(new Set([...(v.dex?.caught || []), ...partyIds])),
      evolved: Array.from(new Set(v.dex?.evolved || [])),
      shinySeen: Array.from(new Set([...(v.dex?.shinySeen || []), ...partyShinyIds])),
      shinyCaught: Array.from(new Set([...(v.dex?.shinyCaught || []), ...partyShinyIds])),
    };
    setDex(loadedDex);
    /* Daily quests reset if the saved date is not today; counters seed
       from dex/flags/badge so veteran saves get achievement credit. */
    updateDaily(sanitizeDaily(v.dailyQuests));
    updateCounters(seedCounters(v, loadedDex, v.flags || {}, !!v.badge));
    setClaimedAchievements(Array.isArray(v.claimedAchievements)
      ? v.claimedAchievements.filter((x) => typeof x === 'string') : []);
    setQuestTab('quests'); setQuestNotice(''); prevClaimableRef.current = null;
    setDexShinyIds([]);
    evoCancelledRef.current.clear();
    setDialogue(null);
    /* Saves from the old small map have no worldVersion: keep progress, respawn in town. */
    if (v.worldVersion === 2 && v.player && typeof v.player.x === 'number') {
      enterWorld({ x: v.player.x + (Number.isInteger(v.player.x) ? 0.5 : 0), y: v.player.y + (Number.isInteger(v.player.y) ? 0.5 : 0) });
      showNotice(`Welcome back, ${name}!`);
    } else {
      enterWorld(SPAWN);
      showNotice('The valley has opened up — you woke up in Bramblevale Town with your party and items intact.');
    }
    if (!nameOverride && !profile.id.startsWith('local:')) {
      /* Baseline for autosave change-detection, taken once the loaded
         state has rendered into the refs — logging in alone does not
         rewrite the profile. A rename skips this so it autosaves. */
      setTimeout(() => {
        lastSavedJsonRef.current = coreJson(buildSaveValue());
        lastSavedPosRef.current = { ...posRef.current };
      }, 0);
    } else {
      lastSavedPosRef.current = { ...posRef.current };
    }
    /* Existing saves already past an evolution level evolve on load. */
    queueEvolutions(loadedParty);
  }
  function openProfile(profile: ProfileRecord) {
    /* Legacy save without a trainer name: offer a rename on first login. */
    if (!profile.value.trainerName?.trim()) {
      setRenameTarget(profile);
      setRenameText('');
      setRenameError('');
      return;
    }
    loginProfile(profile);
  }
  function submitRename() {
    if (!renameTarget) return;
    const error = validateTrainerName(renameText, profiles, renameTarget.id);
    if (error) { setRenameError(error); return; }
    loginProfile(renameTarget, renameText.trim());
  }
  /* Autosave: writes only the active profile's own record (or creates it
     if the initial create failed). Returns true when nothing is unsaved. */
  async function performSave(force = false): Promise<boolean> {
    if (!startedRef.current || guestRef.current) return true;
    if (!saveStateRef.current.party.length) return true;
    const value = buildSaveValue();
    const json = coreJson(value);
    if (!force && json === lastSavedJsonRef.current) return true;
    if (saveInFlightRef.current) { saveQueuedRef.current = true; return false; }
    saveInFlightRef.current = true;
    setAutosaveStatus('saving');
    try {
      let rec: any;
      if (savedRecordRef.current) {
        rec = await api('records.replace', { collection: 'game_saves', id: savedRecordRef.current.id, value });
      } else {
        if (!pendingSaveRef.current || pendingSaveRef.current.json !== json) {
          pendingSaveRef.current = { key: `profile-${Date.now()}-${Math.random().toString(36).slice(2)}`, json };
        }
        rec = await api('records.create', { collection: 'game_saves', value, idempotency_key: pendingSaveRef.current.key });
        pendingSaveRef.current = null;
      }
      setProfiles((ps) => {
        const entry: ProfileRecord = { id: rec.id, value: rec.value, created_at: rec.created_at, updated_at: rec.updated_at };
        return ps.some((p) => p.id === rec.id) ? ps.map((p) => (p.id === rec.id ? entry : p)) : [entry, ...ps];
      });
      /* Only touch session state if this profile is still the active one
         (a save finishing after logout must not hijack the next login). */
      if (startedRef.current && saveStateRef.current.trainerName === value.trainerName) {
        setSavedRecord({ id: rec.id, value: rec.value });
        savedRecordRef.current = { id: rec.id, value: rec.value };
        lastSavedJsonRef.current = json;
        lastSavedPosRef.current = { x: value.player.x, y: value.player.y };
        setAutosaveStatus('saved');
        setLastSavedTime(new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }));
      }
      return true;
    } catch {
      setAutosaveStatus('error');
      return false;
    } finally {
      saveInFlightRef.current = false;
      if (saveQueuedRef.current) {
        saveQueuedRef.current = false;
        void performSave();
      }
    }
  }
  /* Debounced autosave on important changes: party HP/XP/level/evolution/
     catch, dex, coins/items, flags/shrines, zone, trainer name. Battle
     end, purchases, and healing all flow through these state changes. */
  useEffect(() => {
    if (!started || guestMode || !party.length) return;
    const t = setTimeout(() => { void performSave(); }, 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, guestMode, party, money, inventory, xpBoostLeft, flags, badge, dex, location, trainerName, gems, cosmeticsOwned, cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements]);
  /* Periodic autosave so player position is kept while exploring. */
  useEffect(() => {
    if (!started || guestMode) return;
    const t = setInterval(() => {
      if (Math.hypot(posRef.current.x - lastSavedPosRef.current.x, posRef.current.y - lastSavedPosRef.current.y) > 0.4) {
        void performSave();
      }
    }, 12000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, guestMode]);
  async function saveGame() {
    if (guestMode) {
      setStatus('Guest mode: progress is not saved. Log out and create a trainer profile to keep it.');
      showNotice('Guest mode — progress is not saved.');
      return;
    }
    setStatus('Saving...');
    const ok = await performSave(true);
    setStatus(ok
      ? `Saved to ${trainerName || 'your'}'s trainer profile. Autosave keeps it updated as you play.`
      : "Couldn't save just now — autosave will keep retrying.");
    showNotice(ok ? 'Progress saved.' : "Couldn't save — autosave will retry.");
  }
  async function logout() {
    if (battle) { setStatus('Finish the battle first, then log out.'); showNotice('Finish the battle first, then log out.'); return; }
    if (currentEvo) { setStatus('Finish the evolution first, then log out.'); showNotice('Finish the evolution first, then log out.'); return; }
    if (!guestMode) {
      const ok = await performSave();
      if (!ok && !logoutArmed) {
        setLogoutArmed(true);
        setStatus("Couldn't save just now. Tap Log out again to leave anyway — recent progress may be lost.");
        showNotice("Couldn't save — tap Log out again to leave anyway.");
        return;
      }
    }
    /* Clear the whole session so the next profile loads cleanly. */
    startedRef.current = false;
    guestRef.current = false;
    savedRecordRef.current = null;
    pendingSaveRef.current = null;
    lastSavedJsonRef.current = '';
    setStarted(false); setParty([]); setBattle(null); setDialogue(null); setPanel(null);
    setShrinePopup(null); setEvoQueue([]); evoCancelledRef.current.clear();
    setSavedRecord(null); setTrainerName(''); setProfileCreatedAt('');
    setGuestMode(false); setPendingTrainerName('');
    setMoney(300); setInventory(starterInventory()); setXpBoostLeft(0);
    setGems(0); setCosmeticsOwned([]); setCosmeticsEquipped({}); setGemBoosts(emptyGemBoosts());
    setPurchaseHistory([]); setMonthlyPass({ until: 0, lastClaimDay: '' });
    updateDaily(freshDaily()); updateCounters(emptyCounters()); setClaimedAchievements([]);
    setQuestTab('quests'); setQuestNotice(''); prevClaimableRef.current = null;
    setStoreOpen(false); setCheckout(null); setPendingSpend(null); setInsufficient(null); setStoreMsg('');
    setPickerItem(null); setShopMsg(''); setShopQty({});
    setFlags({}); setBadge(false);
    setDex({ seen: [], caught: [], evolved: [], shinySeen: [], shinyCaught: [] }); setDexShinyIds([]);
    setAutosaveStatus('idle'); setLastSavedTime('');
    setLogoutArmed(false); setStatus('');
    setAuthFlow('login');
    await sbSignOut(); setSbUser(null); setProfiles([]);
  }
  async function deleteProfile() {
    if (!deleteTarget) return;
    if (deleteConfirmText !== profileDisplayName(deleteTarget)) return;
    setDeleteError('');
    try {
      await api('records.delete', { collection: 'game_saves', id: deleteTarget.id });
      setProfiles((ps) => ps.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null); setDeleteConfirmText('');
    } catch {
      setDeleteError('Could not delete that profile just now. Please retry.');
    }
  }

  /* ---------- battles ---------- */
  function firstAlive(p: Monster[]) { const i = p.findIndex((m) => m.hp > 0); return i === -1 ? 0 : i; }
  function startBattle(kind: Battle['kind'], team: Monster[], title: string, intro: string, trainerId?: string, rarity?: RarityTier) {
    setDialogue(null); setPanel(null);
    markDex('seen', team.map((m) => m.speciesId));
    const shinyIds = team.filter((m) => m.shiny).map((m) => m.speciesId);
    if (shinyIds.length) markDex('seen', shinyIds, true);
    const idx = firstAlive(party);
    const pp: Record<string, number> = {};
    movesOf(party[idx]).forEach((id) => { pp[`${party[idx].uid}:${id}`] = ppMax(id); });
    setBattle({ kind, trainerId, title, rarity, enemyTeam: team, enemyIndex: 0, playerIndex: idx, log: [intro], phase: 'menu', pp, boosts: { ...ZERO_BOOSTS } });
  }
  /* Shared wild-encounter entry (grass rolls + visible roamers). Dex seen
     is marked in startBattle; a catch keeps the evolved form in party,
     and a caught starter stage 2 still evolves to its final at Lv36. */
  function startEncounter(speciesId: string, level: number, rarity: RarityTier, zone: string, shiny = rollShiny()) {
    trackDaily('encounter');
    const name = SPECIES[speciesId].name;
    if (rarity === 'legendary') announceLegend('encounter', speciesId);
    if (shiny) announceShiny('encounter', speciesId);
    const intro = shiny
      ? rarity === 'legendary'
        ? `✨ A SHINY legendary ${name} (Lv ${level}) appeared! ✨`
        : `✨ A SHINY wild ${name} appeared! ✨`
      : rarity === 'legendary'
      ? speciesId === 'solarix'
        ? `A legendary golden phoenix, Solarix (Lv ${level}), swooped down from the sun!`
        : speciesId === 'pelagorath'
          ? `A legendary deep-sea leviathan, Pelagorath (Lv ${level}), surfaced from the lake!`
          : `The legendary ${name} (Lv ${level}) appeared in a blaze of golden aura!`
      : rarity === 'final'
        ? `A wild final-form ${name} (Lv ${level}) appeared!`
        : rarity === 'stage2'
          ? `A wild evolved ${name} (Lv ${level}) appeared!`
          : `A wild ${name} (Lv ${level}) appeared!`;
    startBattle('wild', [makeMonster(speciesId, level, shiny)], `Wild encounter · ${zone}`, intro, undefined, rarity);
  }
  function startShrineBattle(shrine: Shrine) {
    setShrinePopup(null);
    announceLegend('encounter', shrine.speciesId);
    /* Shrine legendaries roll shiny at the same 1/500 rate when
       challenged; a shiny catch is still the one catch per save. */
    const shiny = rollShiny();
    if (shiny) announceShiny('encounter', shrine.speciesId);
    startBattle('legendary', [makeMonster(shrine.speciesId, shrine.level, shiny)],
      `Legendary Shrine · ${zoneAt(shrine.x, shrine.y)}`,
      shiny
        ? `✨ A SHINY legendary ${SPECIES[shrine.speciesId].name} awakens! (Lv ${shrine.level}) ✨`
        : `The legendary ${SPECIES[shrine.speciesId].name} awakens! (Lv ${shrine.level})`,
      undefined, 'legendary');
  }
  function startWild() {
    const zone = zoneAt(posRef.current.x, posRef.current.y);
    const table = ENCOUNTERS[zone];
    /* Tiny roaming chance: 0.5% of encounters in a shrine legendary's
       habitat are that legendary instead of the normal weighted roll
       (skipped once it has been caught — one per save). */
    const roaming = SHRINES.filter((s) => zoneAt(s.x, s.y) === zone && !flags[`legend_caught_${s.speciesId}`]);
    if (roaming.length && Math.random() < 0.005) {
      const shrine = pick(roaming);
      startEncounter(shrine.speciesId, shrine.level, 'legendary', zone);
      return;
    }
    /* Day/night + weather spawns: at night Shade types prowl; rain draws
       Splash types out, storms stir Spark types, fog and snow bring their
       own visitors. Special pool takes 35% of encounters when active. */
    const nowMin = clockMinRef.current;
    const weather = weatherAtMinute(nowMin);
    const specialPool = isNightMinute(nowMin) ? NIGHT_POOL : WEATHER_POOLS[weather];
    if (specialPool && Math.random() < 0.35) {
      const speciesId = pick(specialPool);
      startEncounter(speciesId, randLevel([table.min + 1, table.max + 2]), 'base', zone);
      return;
    }
    const legendaryRate = LEGENDARY_RATES[zone] ?? 0;
    const entries = eligibleSpawnWeights(zone);
    const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);
    /* A single roll partitioned across the whole encounter: the unchanged
       legendary slice first, then the remaining slice split by the
       75/50/25 stage weights of whichever stages are eligible here
       (renormalized), so all probabilities sum to 100%. The stage is
       rolled first, then a species is picked from that stage's pool. */
    const roll = Math.random();
    if (roll < legendaryRate) {
      startEncounter(zone === 'Cinder Hills' ? 'solarix' : 'pelagorath',
        30 + Math.floor(Math.random() * 5), 'legendary', zone);
      return;
    }
    let weightPick = ((roll - legendaryRate) / (1 - legendaryRate)) * totalWeight;
    let tier: 'base' | 'stage2' | 'final' = 'base';
    for (const entry of entries) {
      if (weightPick < entry.weight) { tier = entry.tier; break; }
      weightPick -= entry.weight;
    }
    if (tier === 'final') {
      startEncounter(pick(FINAL_POOLS[zone]), randLevel(FINAL_LEVELS[zone]), 'final', zone);
    } else if (tier === 'stage2') {
      const speciesId = pick(STAGE2_POOLS[zone]);
      const level = Math.min(30, Math.max(
        randLevel(STAGE2_LEVELS[zone]),
        (EVO_LEVEL_OF[speciesId] ?? 16) + Math.floor(Math.random() * 3),
      ));
      startEncounter(speciesId, level, 'stage2', zone);
    } else {
      startEncounter(pick(table.pool), randLevel([table.min, table.max]), 'base', zone);
    }
  }
  function startTrainer(npc: Npc) {
    const t = TRAINERS[npc.id];
    startBattle('trainer', t.team.map(([s, l]) => makeMonster(s, l)), npc.name,
      `${npc.name} sent out ${SPECIES[t.team[0][0]].name}!`, npc.id);
  }
  function startGym2() {
    startBattle('gym', GYM2_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Pyra',
      `Pyra: "The basin forged my team in fire. Show me yours can take the heat!" She sent out ${SPECIES[GYM2_TEAM[0][0]].name}!`, 'gym2');
  }
  function startGym3() {
    startBattle('gym', GYM3_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Marina',
      `Marina: "The lake decides who passes. Ride the tide, or get swept away!" She sent out ${SPECIES[GYM3_TEAM[0][0]].name}!`, 'gym3');
  }
  function startGym4() {
    startBattle('gym', GYM4_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Sylva',
      `Sylva: "The hollow grows champions slowly, then all at once. Show me your roots!" She sent out ${SPECIES[GYM4_TEAM[0][0]].name}!`, 'gym4');
  }
  function startGym5() {
    startBattle('gym', GYM5_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Nami',
      `Nami: "The reef protects its own. Break through, if the tide lets you!" She sent out ${SPECIES[GYM5_TEAM[0][0]].name}!`, 'gym5');
  }
  function startGym6() {
    startBattle('gym', GYM6_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Bram',
      `Bram: "Sand buries the impatient. Stand firm, or be buried!" She sent out ${SPECIES[GYM6_TEAM[0][0]].name}!`, 'gym6');
  }
  function startGym7() {
    startBattle('gym', GYM7_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Vesper',
      `Vesper: "The crystals show a hundred futures. In most, you lose. Prove this one different!" She sent out ${SPECIES[GYM7_TEAM[0][0]].name}!`, 'gym7');
  }
  function startGym8() {
    startBattle('gym', GYM8_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Volta',
      `Volta: "Eight badges. One storm left. Come and take it from me!" She sent out ${SPECIES[GYM8_TEAM[0][0]].name}!`, 'gym8');
  }
  function startGym() {
    startBattle('gym', GYM_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Marisol',
      `Captain Marisol: "Show me the bond you share with your team!" She sent out ${SPECIES[GYM_TEAM[0][0]].name}!`);
  }
  const enemy = battle ? battle.enemyTeam[battle.enemyIndex] : null;
  const activeMon = battle ? party[battle.playerIndex] : null;
  const catchChanceForItem = (item: ItemDef) => {
    if (!enemy) return 0;
    if (item.guaranteed) return 1;
    const foe = speciesOf(enemy);
    const typeMult = item.typeBoost && (foe.type === item.typeBoost || foe.type2 === item.typeBoost) ? 2.2 : 1;
    return Math.min(0.95, Math.max(0.02,
      (0.25 + (1 - enemy.hp / maxHp(enemy)) * 0.65)
      * (SHRINE_LEGENDARIES.includes(enemy.speciesId) ? 0.18
        : foe.legendary ? 0.32
        : stageOf(foe) >= 3 ? 0.38 : stageOf(foe) === 2 ? 0.72 : 1)
      * (item.ballMult || 1) * typeMult));
  };

  function applyWinRewards(b: Battle, logs: string[]) {
    if (b.kind === 'trainer' && b.trainerId) {
      const reward = TRAINERS[b.trainerId].reward;
      setMoney((m) => m + reward);
      setFlags((f) => ({ ...f, [`trainer_${b.trainerId}`]: true }));
      logs.push(`You won ${reward} coins!`);
    }
    if (b.kind === 'gym' && b.trainerId === 'gym4') {
      setMoney((m) => m + 2400);
      setFlags((f) => ({ ...f, badge4: true }));
      logs.push('You won 2400 coins and the Verdant Badge!');
    } else if (b.kind === 'gym' && b.trainerId === 'gym5') {
      setMoney((m) => m + 3000);
      setFlags((f) => ({ ...f, badge5: true }));
      logs.push('You won 3000 coins and the Coral Badge!');
    } else if (b.kind === 'gym' && b.trainerId === 'gym6') {
      setMoney((m) => m + 3600);
      setFlags((f) => ({ ...f, badge6: true }));
      logs.push('You won 3600 coins and the Dune Badge!');
    } else if (b.kind === 'gym' && b.trainerId === 'gym7') {
      setMoney((m) => m + 4300);
      setFlags((f) => ({ ...f, badge7: true }));
      logs.push('You won 4300 coins and the Crystal Badge!');
    } else if (b.kind === 'gym' && b.trainerId === 'gym8') {
      setMoney((m) => m + 5000);
      setFlags((f) => ({ ...f, badge8: true }));
      logs.push('You won 5000 coins and the Storm Badge!');
    } else if (b.kind === 'gym' && b.trainerId === 'gym3') {
      setMoney((m) => m + 1800);
      setFlags((f) => ({ ...f, badge3: true }));
      logs.push('You won 1800 coins and the Mirror Badge!');
    } else if (b.kind === 'gym' && b.trainerId === 'gym2') {
      setMoney((m) => m + 1200);
      setFlags((f) => ({ ...f, badge2: true }));
      logs.push('You won 1200 coins and the Emberfall Badge!');
    } else if (b.kind === 'gym') {
      setMoney((m) => m + 600);
      setBadge(true);
      logs.push('You won 600 coins and the Sunpetal Badge!');
    }
  }
  function enemyLungeSoon() {
    setTimeout(() => {
      setLunge('enemy');
      setTimeout(() => { setHitSide('player'); setTimeout(() => setHitSide(null), 420); }, 200);
      setTimeout(() => setLunge(null), 520);
    }, 380);
  }
  function playerAttack(moveId: string) {
    if (!battle || !enemy || !activeMon || battle.phase !== 'fight') return;
    const ppKey = `${activeMon.uid}:${moveId}`;
    if ((battle.pp[ppKey] ?? ppMax(moveId)) <= 0) return;
    const pp = { ...battle.pp, [ppKey]: (battle.pp[ppKey] ?? ppMax(moveId)) - 1 };
    const move = MOVES[moveId];
    const logs = [`${speciesOf(activeMon).name} used ${move.name}!`, ...(move.fx ? [move.fx] : [])];
    const enemyTeam = battle.enemyTeam.map((m) => ({ ...m }));
    const foe = enemyTeam[battle.enemyIndex];
    let newParty = party.map((m) => ({ ...m }));
    let newActive = battle.playerIndex;
    let newEnemyIndex = battle.enemyIndex;
    let newBoosts = battle.boosts;
    let phase: Battle['phase'] = 'menu';
    let result: Battle['result'];
    setLunge('player'); setTimeout(() => setLunge(null), 520);
    setTimeout(() => { setHitSide('enemy'); setTimeout(() => setHitSide(null), 420); }, 200);
    if (Math.random() * 100 > move.acc * (1 + 0.15 * battle.boosts.acc)) {
      logs.push('But it missed!');
      playFx('enemy', move.type, false, 1, 200, true);
      const r = resolveEnemyTurn(newParty, newActive, foe, battle.boosts);
      newParty = r.party; newActive = r.activeIndex; logs.push(...r.logs);
      if (newActive !== battle.playerIndex) newBoosts = { ...ZERO_BOOSTS };
      if (r.lost) { phase = 'done'; result = 'lost'; }
      if (r.hit) { showDmgPop('player', r.hit, 950); playFx('player', r.hit.type, r.hit.crit, r.hit.eff, 950); }
      enemyLungeSoon();
    } else {
      const { dmg, eff, crit } = damageCalc(activeMon, foe, move, 1 + 0.3 * battle.boosts.atk);
      foe.hp = Math.max(0, foe.hp - dmg);
      showDmgPop('enemy', { dmg, crit, eff });
      playFx('enemy', move.type, crit, eff);
      if (crit) logs.push('A critical hit!');
      if (eff > 1) logs.push("It's super effective!");
      if (eff < 1) logs.push("It's not very effective...");
      if (foe.hp <= 0) {
        logs.push(`${speciesOf(foe).name} fainted!`);
        const baseXp = foe.level * 14 + 10;
        const incenseBoost = xpBoostLeft > 0;
        if (incenseBoost) {
          setXpBoostLeft((n) => Math.max(0, n - 1));
          logs.push('🪔 XP Incense doubled the XP!');
        }
        const gemXpBoost = gemBoosts.xp2xUntil > Date.now();
        if (gemXpBoost) logs.push('⭐ 2× XP boost (demo store) doubled the XP!');
        const awarded = awardXp(newParty[newActive], baseXp * (incenseBoost ? 2 : 1) * (gemXpBoost ? 2 : 1));
        trackDaily('levelUp', awarded.mon.level - newParty[newActive].level);
        newParty[newActive] = awarded.mon; logs.push(...awarded.logs);
        if (battle.enemyIndex + 1 < enemyTeam.length) {
          newEnemyIndex = battle.enemyIndex + 1;
          logs.push(`${battle.title} sent out ${speciesOf(enemyTeam[newEnemyIndex]).name}!`);
        } else {
          logs.push(battle.kind === 'legendary' ? `The legendary ${speciesOf(foe).name} fainted and dissolved into light...`
            : battle.kind === 'wild' ? 'You won the battle!' : `You defeated ${battle.title}!`);
          const coinsEarned = battle.kind === 'trainer' && battle.trainerId
            ? TRAINERS[battle.trainerId].reward
            : battle.kind === 'gym' ? 600 : 15 + foe.level * 5;
          if (battle.kind === 'wild' || battle.kind === 'legendary') {
            setMoney((m) => m + coinsEarned);
            logs.push(`You found ${coinsEarned} coins!`);
          }
          applyWinRewards(battle, logs);
          phase = 'done'; result = 'won';
        }
      } else {
        const r = resolveEnemyTurn(newParty, newActive, foe, battle.boosts);
        newParty = r.party; newActive = r.activeIndex; logs.push(...r.logs);
        if (newActive !== battle.playerIndex) newBoosts = { ...ZERO_BOOSTS };
        if (r.lost) { phase = 'done'; result = 'lost'; }
        if (r.hit) { showDmgPop('player', r.hit, 950); playFx('player', r.hit.type, r.hit.crit, r.hit.eff, 950); }
        enemyLungeSoon();
      }
    }
    movesOf(newParty[newActive]).forEach((id) => {
      const k = `${newParty[newActive].uid}:${id}`;
      if (pp[k] === undefined) pp[k] = ppMax(id);
    });
    setParty(newParty);
    setBattle({ ...battle, pp, boosts: newBoosts, enemyTeam, enemyIndex: newEnemyIndex, playerIndex: newActive, log: logs, phase, result });
  }
  function throwBall(itemId: string) {
    if (!battle || !enemy || !activeMon || battle.phase !== 'items') return;
    const item = ITEMS[itemId];
    if (!item || item.cat !== 'balls') return;
    if (battle.kind !== 'wild' && battle.kind !== 'legendary') { setBattle({ ...battle, log: ["You can't catch another trainer's monster!"] }); return; }
    if ((inventory[itemId] || 0) <= 0) { setBattle({ ...battle, log: [`No ${item.name}s left! They cost ${item.price} coins at the shop.`] }); return; }
    if (party.length >= partyCap) { setBattle({ ...battle, log: [`Your party is full (${partyCap} monsters).`] }); return; }
    changeInventory(itemId, -1);
    trackDaily('itemUse');
    const capturedBattle = battle; const capturedParty = party; const capturedEnemy = enemy;
    const chance = catchChanceForItem(item);
    setBattle({ ...battle, phase: 'busy', log: [`You threw a ${item.name} at ${speciesOf(enemy).name}...`] });
    setTimeout(() => {
      if (Math.random() < chance) {
        /* Catch rate is identical for shinies; the flag carries over. */
        const caught = { ...capturedEnemy };
        markDex('caught', [caught.speciesId], !!caught.shiny);
        trackDaily('catch');
        trackDaily(`catchZone:${zoneAt(posRef.current.x, posRef.current.y)}`);
        bumpCounters({
          catches: 1,
          shiniesCaught: caught.shiny ? 1 : 0,
          legendariesCaught: speciesOf(caught).legendary ? 1 : 0,
        });
        if (caught.shiny) announceShiny('caught', caught.speciesId);
        if (speciesOf(caught).legendary) {
          announceLegend('caught', caught.speciesId);
          if (SHRINE_LEGENDARIES.includes(caught.speciesId)) {
            /* One catch per legendary per save: its shrine goes dormant. */
            setFlags((f) => ({ ...f, [`legend_caught_${caught.speciesId}`]: true, [`shrine_discovered_${caught.speciesId}`]: true }));
          }
        }
        setParty([...capturedParty, caught]);
        setBattle({
          ...capturedBattle, phase: 'done', result: 'caught',
          log: [caught.shiny
            ? `✨ Gotcha! The SHINY ${speciesOf(caught).name} was caught and joined your party! ✨`
            : `Gotcha! ${speciesOf(caught).name} was caught and joined your party!`],
        });
      } else {
        const logs = [`Oh no! ${speciesOf(capturedEnemy).name} broke free!`];
        const r = resolveEnemyTurn(capturedParty, capturedBattle.playerIndex, capturedEnemy, capturedBattle.boosts);
        logs.push(...r.logs);
        setParty(r.party);
        enemyLungeSoon();
        setBattle({
          ...capturedBattle, playerIndex: r.activeIndex, log: logs,
          boosts: r.activeIndex !== capturedBattle.playerIndex ? { ...ZERO_BOOSTS } : capturedBattle.boosts,
          phase: r.lost ? 'done' : 'menu', result: r.lost ? 'lost' : undefined,
        });
      }
    }, 900);
  }
  /* Healing items in battle first ask who to use them on (party picker),
     so revives and tonics can target any party member. */
  function chooseBattleHealing(itemId: string) {
    if (!battle || !enemy || !activeMon || battle.phase !== 'items') return;
    const item = ITEMS[itemId];
    if (!item) return;
    if ((inventory[itemId] || 0) <= 0) {
      setBattle({ ...battle, log: [`No ${item.name}s left! Buy more at the shop (${item.price} coins).`] });
      return;
    }
    setBattle({ ...battle, phase: 'party', pendingItem: itemId, log: [`Use a ${item.name} on whom?`] });
  }
  function applyBattleItemTo(index: number) {
    if (!battle || !enemy || !battle.pendingItem || battle.phase !== 'party') return;
    const item = ITEMS[battle.pendingItem];
    const target = party[index];
    if (!item || !target) return;
    if ((inventory[item.id] || 0) <= 0) {
      setBattle({ ...battle, phase: 'items', pendingItem: undefined, log: [`No ${item.name}s left!`] });
      return;
    }
    const name = speciesOf(target).name;
    if (item.revive && target.hp > 0) {
      setBattle({ ...battle, log: [`${name} hasn't fainted — a Revival Herb won't help.`] });
      return;
    }
    if (!item.revive && target.hp <= 0) {
      setBattle({ ...battle, log: [`${name} has fainted — use a Revival Herb instead.`] });
      return;
    }
    if (!item.revive && target.hp >= maxHp(target)) {
      setBattle({ ...battle, log: [`${name} is already at full HP.`] });
      return;
    }
    changeInventory(item.id, -1);
    trackDaily('itemUse');
    const newHp = item.revive ? Math.max(1, Math.floor(maxHp(target) / 2))
      : item.fullHeal ? maxHp(target)
      : Math.min(maxHp(target), target.hp + (item.heal || 0));
    const healed = party.map((m, i) => i === index ? { ...m, hp: newHp } : { ...m });
    const logs = [item.revive
      ? `${name} was revived by the Revival Herb with ${newHp} HP!`
      : `${name} used a ${item.name} and recovered to ${newHp} HP!`];
    const r = resolveEnemyTurn(healed, battle.playerIndex, enemy, battle.boosts);
    logs.push(...r.logs);
    setParty(r.party);
    enemyLungeSoon();
    scheduleSaveSoon();
    setBattle({
      ...battle, pendingItem: undefined, playerIndex: r.activeIndex, log: logs,
      boosts: r.activeIndex !== battle.playerIndex ? { ...ZERO_BOOSTS } : battle.boosts,
      phase: r.lost ? 'done' : 'menu', result: r.lost ? 'lost' : undefined,
    });
  }
  /* Battle charms / Focus Tea / Smoke Pellet: apply to the active monster
     and (except the pellet) take your turn, so the foe strikes back. */
  function useBattleBoost(itemId: string) {
    if (!battle || !enemy || !activeMon || battle.phase !== 'items') return;
    const item = ITEMS[itemId];
    if (!item) return;
    if ((inventory[itemId] || 0) <= 0) {
      setBattle({ ...battle, log: [`No ${item.name}s left! Buy more at the shop (${item.price} coins).`] });
      return;
    }
    if (item.escape) {
      if (battle.kind === 'trainer' || battle.kind === 'gym') {
        setBattle({ ...battle, log: ["A Smoke Pellet won't get you out of a trainer battle!"] });
        return;
      }
      changeInventory(itemId, -1);
      trackDaily('itemUse');
      scheduleSaveSoon();
      setBattle(null);
      showNotice(`💨 Smoke Pellet! You slipped away from ${speciesOf(enemy).name}.`);
      return;
    }
    let newBoosts = battle.boosts;
    let pp = battle.pp;
    const logs: string[] = [];
    if (item.boostStat) {
      const stat = item.boostStat;
      if (battle.boosts[stat] >= 3) {
        setBattle({ ...battle, log: [`${speciesOf(activeMon).name}'s ${stat === 'atk' ? 'Attack' : stat === 'def' ? 'Defense' : stat === 'spd' ? 'Speed' : 'accuracy'} can't go any higher!`] });
        return;
      }
      newBoosts = { ...battle.boosts, [stat]: battle.boosts[stat] + 1 };
      logs.push(`${item.emoji} ${speciesOf(activeMon).name}'s ${stat === 'atk' ? 'Attack' : stat === 'def' ? 'Defense' : stat === 'spd' ? 'Speed and evasion' : 'accuracy'} rose! (stage ${newBoosts[stat]}/3)`);
    } else if (item.ppRestore) {
      const needsPp = movesOf(activeMon).some((id) => (battle.pp[`${activeMon.uid}:${id}`] ?? ppMax(id)) < ppMax(id));
      if (!needsPp) {
        setBattle({ ...battle, log: [`${speciesOf(activeMon).name}'s moves are already at full PP.`] });
        return;
      }
      pp = { ...battle.pp };
      movesOf(activeMon).forEach((id) => { pp[`${activeMon.uid}:${id}`] = ppMax(id); });
      logs.push(`🍵 ${speciesOf(activeMon).name} sipped Focus Tea — all move PP restored!`);
    } else {
      return;
    }
    changeInventory(itemId, -1);
    const r = resolveEnemyTurn(party, battle.playerIndex, enemy, newBoosts);
    logs.push(...r.logs);
    setParty(r.party);
    enemyLungeSoon();
    scheduleSaveSoon();
    setBattle({
      ...battle, pp, playerIndex: r.activeIndex, log: logs,
      boosts: r.activeIndex !== battle.playerIndex ? { ...ZERO_BOOSTS } : newBoosts,
      phase: r.lost ? 'done' : 'menu', result: r.lost ? 'lost' : undefined,
    });
  }
  function runAway() {
    if (!battle || !enemy || !activeMon || battle.phase !== 'menu') return;
    if (battle.kind === 'trainer' || battle.kind === 'gym') { setBattle({ ...battle, log: ["You can't run from a trainer battle!"] }); return; }
    /* A legendary's aura makes escaping hard; if you do slip away it
       flees and its shrine simply resets for another try. */
    const chance = battle.kind === 'legendary' || battle.rarity === 'legendary'
      ? 0.3 + battle.boosts.spd * 0.12
      : 0.72 + (statsOf(activeMon).spd * (1 + 0.3 * battle.boosts.spd) - statsOf(enemy).spd) * 0.004;
    if (Math.random() < chance) {
      setBattle(null);
      showNotice(battle.rarity === 'legendary'
        ? `${speciesOf(enemy).name} vanished in a flash of aura. Its shrine has reset.`
        : 'You got away safely.');
    } else {
      const logs = [battle.rarity === 'legendary'
        ? `The legendary aura seals you in — couldn't escape!`
        : "Couldn't escape!"];
      const r = resolveEnemyTurn(party, battle.playerIndex, enemy, battle.boosts);
      logs.push(...r.logs);
      setParty(r.party);
      enemyLungeSoon();
      setBattle({
        ...battle, playerIndex: r.activeIndex, log: logs,
        boosts: r.activeIndex !== battle.playerIndex ? { ...ZERO_BOOSTS } : battle.boosts,
        phase: r.lost ? 'done' : 'menu', result: r.lost ? 'lost' : undefined,
      });
    }
  }
  function switchMonster(index: number) {
    if (!battle || !enemy || battle.phase !== 'party') return;
    const target = party[index];
    if (index === battle.playerIndex) { setBattle({ ...battle, phase: 'menu', log: [`${speciesOf(target).name} is already out!`] }); return; }
    if (target.hp <= 0) { setBattle({ ...battle, phase: 'menu', log: [`${speciesOf(target).name} has fainted and can't battle.`] }); return; }
    const logs = [`Come back, ${speciesOf(party[battle.playerIndex]).name}! Go, ${speciesOf(target).name}!`];
    /* Charm stat stages reset when you switch monsters. */
    const r = resolveEnemyTurn(party, index, enemy, ZERO_BOOSTS);
    logs.push(...r.logs);
    setParty(r.party);
    enemyLungeSoon();
    const pp = { ...battle.pp };
    movesOf(party[r.activeIndex]).forEach((id) => {
      const k = `${party[r.activeIndex].uid}:${id}`;
      if (pp[k] === undefined) pp[k] = ppMax(id);
    });
    setBattle({ ...battle, pp, boosts: { ...ZERO_BOOSTS }, playerIndex: r.activeIndex, log: logs, phase: r.lost ? 'done' : 'menu', result: r.lost ? 'lost' : undefined });
  }
  function finishBattle() {
    if (!battle) return;
    const b = battle;
    setBattle(null);
    /* Evolution triggers after battle XP / level-ups (and after a catch
       that is already past its threshold), queued one by one. */
    queueEvolutions(party);
    lastTileRef.current = `${Math.floor(posRef.current.x)},${Math.floor(posRef.current.y)}`;
    if (b.result === 'lost') {
      setParty((p) => p.map((m) => ({ ...m, hp: maxHp(m) })));
      setMoney((m) => Math.max(0, m - 100));
      posRef.current = { x: 13, y: 95 };
      zoneRef.current = 'Bramblevale Town'; setLocation('Bramblevale Town');
      setDialogue({ name: 'Nurse Poppy', text: 'Oh dear, your team fainted out in the valley! I patched everyone up here in Bramblevale. Rest at any red-roofed heal center — there is one in Pebblebrook too.' });
    } else if (b.kind === 'legendary' && b.result === 'won') {
      /* Fainting a legendary never loses it: the shrine reawakens after healing. */
      setDialogue({ name: 'Ancient Shrine', text: 'The legendary dissolved into light, but its aura still hums in the altar stones. Heal your party and challenge the shrine again whenever you are ready.' });
    } else if (b.kind === 'legendary' && b.result === 'caught') {
      showNotice('Legendary caught! Its shrine has gone dormant.');
    } else if (b.kind === 'gym' && b.trainerId === 'gym4' && b.result === 'won') {
      setDialogue({ name: 'Gym Leader Sylva', text: 'You weathered every thorn! The Verdant Badge is yours - four badges down, halfway to legend.' });
    } else if (b.kind === 'gym' && b.trainerId === 'gym5' && b.result === 'won') {
      setDialogue({ name: 'Gym Leader Nami', text: 'You slipped past the whole reef! The Coral Badge is yours - five badges down.' });
    } else if (b.kind === 'gym' && b.trainerId === 'gym6' && b.result === 'won') {
      setDialogue({ name: 'Gym Leader Bram', text: 'Unmoved, unburied! The Dune Badge is yours - six badges down.' });
    } else if (b.kind === 'gym' && b.trainerId === 'gym7' && b.result === 'won') {
      setDialogue({ name: 'Gym Leader Vesper', text: 'You chose the one future where you win! The Crystal Badge is yours - seven badges down.' });
    } else if (b.kind === 'gym' && b.trainerId === 'gym8' && b.result === 'won') {
      setDialogue({ name: 'Gym Leader Volta', text: 'The storm breaks! The Storm Badge is yours - all eight badges, champion of the whole valley!' });
    } else if (b.kind === 'gym' && b.trainerId === 'gym3' && b.result === 'won') {
      setDialogue({ name: 'Gym Leader Marina', text: 'You rode every wave! The Mirror Badge is yours — three badges down. The lake reflects a real champion now.' });
    } else if (b.kind === 'gym' && b.trainerId === 'gym2' && b.result === 'won') {
      setDialogue({ name: 'Gym Leader Pyra', text: 'Blazing teamwork! The Emberfall Badge is yours — two badges down, champion. The basin bows to you!' });
    } else if (b.kind === 'gym' && b.result === 'won') {
      setDialogue({ name: 'Captain Marisol', text: 'Marvelous teamwork! The Sunpetal Badge is yours. Bramblevale is proud of you, champion!' });
    } else if (b.kind === 'trainer' && b.trainerId && b.result === 'won') {
      setDialogue({ name: b.title, text: TRAINERS[b.trainerId].winLine });
    } else if (b.result === 'caught') {
      showNotice('New friend added to your party!');
    }
  }

  /* ---------- overworld interactions ---------- */
  function healParty() {
    trackDaily('heal');
    bumpCounters({ heals: 1 });
    setParty((p) => p.map((m) => ({ ...m, hp: maxHp(m) })));
    setDialogue({ name: 'Nurse Poppy', text: 'All healed! Your whole party is feeling bright and bouncy again. Come back any time.' });
  }
  function triggerDoor(kind: string) {
    if (kind === 'heal') healParty();
    else if (kind === 'shop') {
      setDialogue({
        name: 'Shopkeeper June',
        text: 'Welcome in! We stock balls of every kind, tonics and revives, battle charms, XP candy, even an evolution stone — and I buy items back at half price. Ultra Balls (800) are what you want for the legendary shrines!',
        actionId: 'shop', actionLabel: 'Browse the shop',
      });
    } else if (kind === 'gym') {
      if (badge) setDialogue({ name: 'Captain Marisol', text: 'Back to visit, champion? That Sunpetal Badge suits you.' });
      else setDialogue({
        name: 'Summit Gym',
        text: 'Captain Marisol leads a team of three (levels 16–19) here at the far end of the valley. Heal in Pebblebrook first, bring tonics, and mind type matchups. Ready to challenge her?',
        actionId: 'gym', actionLabel: 'Challenge the Gym Leader',
      });
    } else if (kind === 'gym2') {
      if (flags.badge2) setDialogue({ name: 'Gym Leader Pyra', text: 'Back for more heat, champion? That Emberfall Badge suits you.' });
      else setDialogue({
        name: 'Emberfall Gym',
        text: 'Gym Leader Pyra leads a fire-forged team of three (levels 24–28) here in Emberfall Basin. Heal at the basin heal center east first, bring tonics, and mind type matchups — Splash douses Ember! Ready to challenge her?',
        actionId: 'gym2', actionLabel: 'Challenge Gym Leader Pyra',
      });
    } else if (kind === 'gym3') {
      if (flags.badge3) setDialogue({ name: 'Gym Leader Marina', text: 'Back to watch the tide, champion? That Mirror Badge suits you.' });
      else setDialogue({
        name: 'Mirrorport Gym',
        text: 'Gym Leader Marina leads a tide-forged Splash team of three (levels 30–34) here in Mirrorport. Heal at the heal center northwest first, bring tonics, and mind type matchups — Leaf drinks Splash, Spark zaps it! Ready to challenge her?',
        actionId: 'gym3', actionLabel: 'Challenge Gym Leader Marina',
      });
    } else if (kind === 'gym4') {
      if (flags.badge4) setDialogue({ name: 'Gym Leader Sylva', text: 'Back to visit, champion? That Verdant Badge suits you.' });
      else setDialogue({
        name: 'Verdant Hollow Gym',
        text: 'Gym Leader Sylva leads a Leaf team of three (levels 36-40) here in Verdant Hollow. Heal at the town heal center first, bring tonics, and mind type matchups - Ember scorches Leaf, Frost wilts it! Ready to challenge her?',
        actionId: 'gym4', actionLabel: 'Challenge Gym Leader Sylva',
      });
    } else if (kind === 'gym5') {
      if (flags.badge5) setDialogue({ name: 'Gym Leader Nami', text: 'Back to visit, champion? That Coral Badge suits you.' });
      else setDialogue({
        name: 'Coral Bay Town Gym',
        text: 'Gym Leader Nami leads a Splash and Leaf team of three (levels 42-46) here in Coral Bay Town. Heal at the town heal center first, bring tonics, and mind type matchups - Spark zaps Splash, Ember scorches Leaf! Ready to challenge her?',
        actionId: 'gym5', actionLabel: 'Challenge Gym Leader Nami',
      });
    } else if (kind === 'gym6') {
      if (flags.badge6) setDialogue({ name: 'Gym Leader Bram', text: 'Back to visit, champion? That Dune Badge suits you.' });
      else setDialogue({
        name: 'Dunehaven Gym',
        text: 'Gym Leader Bram leads a Stone team of three (levels 48-52) here in Dunehaven. Heal at the town heal center first, bring tonics, and mind type matchups - Splash erodes Stone, Leaf cracks it! Ready to challenge her?',
        actionId: 'gym6', actionLabel: 'Challenge Gym Leader Bram',
      });
    } else if (kind === 'gym7') {
      if (flags.badge7) setDialogue({ name: 'Gym Leader Vesper', text: 'Back to visit, champion? That Crystal Badge suits you.' });
      else setDialogue({
        name: 'Crystalford Gym',
        text: 'Gym Leader Vesper leads a Shade team of three (levels 54-58) here in Crystalford. Heal at the town heal center first, bring tonics, and mind type matchups - Frost and Spark light up Shade! Ready to challenge her?',
        actionId: 'gym7', actionLabel: 'Challenge Gym Leader Vesper',
      });
    } else if (kind === 'gym8') {
      if (flags.badge8) setDialogue({ name: 'Gym Leader Volta', text: 'Back to visit, champion? That Storm Badge suits you.' });
      else setDialogue({
        name: 'Stormreach Town Gym',
        text: 'Gym Leader Volta leads a Spark team of three (levels 60-64) here in Stormreach Town. Heal at the town heal center first, bring tonics, and mind type matchups - Stone grounds Spark, Leaf shrugs it off! Ready to challenge her?',
        actionId: 'gym8', actionLabel: 'Challenge Gym Leader Volta',
      });
    } else if (kind === 'house') {
      setDialogue({ name: 'A cozy home', text: 'Warm light spills from the windows and something delicious is cooking inside. A tiny monster-sized door flap swings in the breeze.' });
    } else {
      setDialogue({ name: 'Professor Wren\'s Lab', text: 'Through the window you see Professor Wren watering a very smug-looking plant while a Caphopper naps on her desk. Best not to disturb her.' });
    }
  }
  function talkToNpc(npc: Npc) {
    if (npc.kind === 'trainer' && !flags[`trainer_${npc.id}`]) {
      setDialogue({ name: npc.name, text: npc.lines[0], actionId: `trainer:${npc.id}`, actionLabel: `Battle ${npc.name}` });
    } else if (npc.kind === 'trainer') {
      setDialogue({ name: npc.name, text: TRAINERS[npc.id].winLine });
    } else {
      setDialogue({ name: npc.name, text: npc.lines[0] });
    }
  }
  type Interactable = { key: string; label: string; run: () => void };
  function nearWater(): boolean {
    const p = posRef.current;
    for (let ty = Math.floor(p.y) - 2; ty <= Math.floor(p.y) + 2; ty++)
      for (let tx = Math.floor(p.x) - 2; tx <= Math.floor(p.x) + 2; tx++)
        if (tileAt(tx, ty) === 'W' && Math.hypot(p.x - (tx + 0.5), p.y - (ty + 0.5)) <= 2.2) return true;
    return false;
  }
  function goFishing() {
    if (!(inventory.valeRod > 0)) {
      setDialogue({ name: 'Mirror Lake', text: 'The water ripples with Splash monsters... but you have no rod. The shop sells a Vale Fishing Rod for 500 coins — Fisher Aldo swears by it!' });
      return;
    }
    const useBait = inventory.sweetBait > 0;
    if (useBait) changeInventory('sweetBait', -1);
    setDialogue({ name: '🎣 Fishing', text: useBait ? 'You bait the hook with Sweet Bait and cast... plip. Something is circling!' : 'You cast your line... plip. The bobber drifts on the ripples.' });
    const zone = zoneAt(posRef.current.x, posRef.current.y);
    setTimeout(() => {
      setDialogue(null);
      const biteChance = useBait ? 1 : weatherAtMinute(clockMinRef.current) === 'Rain' ? 0.95 : 0.78;
      if (Math.random() > biteChance) { showNotice('🎣 Not even a nibble... cast again!'); return; }
      trackDaily('fish'); bumpCounters({ fish: 1 });
      const rareMult = useBait ? 2 : 1;
      const roll = Math.random();
      if (zone === 'Mirror Lake' && roll < 0.01 * rareMult && !flags.legend_caught_pelagorath) {
        startEncounter('pelagorath', 50, 'legendary', zone); return;
      }
      const pools: Record<string, { common: string[]; rare: string[]; min: number; max: number }> = {
        'Mirror Lake': { common: ['shellume', 'lagoonix', 'chillipen'], rare: ['tidellume', 'lagoonaga'], min: 10, max: 16 },
        'Sunpetal Route': { common: ['lagoonix', 'shellume'], rare: ['tidellume'], min: 7, max: 12 },
        'Pebblebrook Village': { common: ['lagoonix', 'shellume', 'chillipen'], rare: ['lagoonaga'], min: 12, max: 18 },
      };
      const pool = pools[zone] || pools['Sunpetal Route'];
      const isRare = Math.random() < 0.18 * rareMult;
      const speciesId = pick(isRare ? pool.rare : pool.common);
      const level = randLevel([pool.min, pool.max]) + (isRare ? 4 : 0);
      startEncounter(speciesId, level, isRare ? 'stage2' : 'base', zone);
    }, 1300);
  }
  function findInteractable(): Interactable | null {
    const p = posRef.current;
    let best: (Interactable & { d: number }) | null = null;
    const consider = (d: number, max: number, it: Interactable) => {
      if (d <= max && (!best || d < best.d)) best = { ...it, d };
    };
    for (const npc of NPCS) {
      /* Unbeaten trainers use the Battle button only, no Talk prompt on top of it. */
      if (npc.kind === 'trainer' && !flags[`trainer_${npc.id}`]) continue;
      consider(Math.hypot(p.x - npc.x, p.y - npc.y), 1.7, {
        key: `npc:${npc.id}`, label: `Talk to ${npc.name}`, run: () => talkToNpc(npc),
      });
    }
    for (const b of BUILDINGS) {
      const d = doorFront(b);
      consider(Math.hypot(p.x - d.x, p.y - d.y), 1.8, {
        key: `door:${b.kind}`,
        label: b.kind === 'heal' ? 'Heal party' : b.kind === 'shop' ? 'Enter shop' : b.kind === 'gym' || b.kind === 'gym2' || b.kind === 'gym3' || b.kind === 'gym4' || b.kind === 'gym5' || b.kind === 'gym6' || b.kind === 'gym7' || b.kind === 'gym8' ? 'Enter gym' : b.kind === 'house' ? 'Knock on door' : 'Visit lab',
        run: () => triggerDoor(b.kind),
      });
    }
    for (const shrine of SHRINES) {
      const dormant = !!flags[`legend_caught_${shrine.speciesId}`];
      const discovered = !!flags[`shrine_discovered_${shrine.speciesId}`];
      consider(Math.hypot(p.x - shrine.x, p.y - shrine.y), 2.1, {
        key: `shrine:${shrine.speciesId}`,
        label: dormant ? `Dormant shrine of ${SPECIES[shrine.speciesId].name}`
          : discovered ? `Shrine of ${SPECIES[shrine.speciesId].name}` : 'Examine ancient shrine',
        run: () => openShrine(shrine),
      });
    }
    if (nearWater()) {
      consider(0.4, 1, { key: 'fish', label: inventory.valeRod > 0 ? '🎣 Fish here' : '🎣 Fish (need a rod)', run: goFishing });
    }
    for (const [k, text] of Object.entries(SIGNS)) {
      const [sx, sy] = k.split(',').map(Number);
      consider(Math.hypot(p.x - (sx + 0.5), p.y - (sy + 0.5)), 1.5, {
        key: `sign:${k}`, label: 'Read sign',
        run: () => setDialogue({ name: 'Signpost', text }),
      });
    }
    return best;
  }
  function openShrine(shrine: Shrine) {
    setFlags((f) => (f[`shrine_discovered_${shrine.speciesId}`] ? f : { ...f, [`shrine_discovered_${shrine.speciesId}`]: true }));
    setShrinePopup(shrine.speciesId);
  }
  function interact() {
    if (!started || battle || panel || currentEvo || storeOpen) return;
    if (shrinePopup) { setShrinePopup(null); return; }
    if (dialogue) { setDialogue(null); return; }
    const it = findInteractable();
    if (it) it.run();
    else showNotice('Nothing here but a pleasant breeze.');
  }
  function dialogueAction() {
    if (!dialogue?.actionId) return;
    if (dialogue.actionId === 'gym') startGym();
    else if (dialogue.actionId === 'gym2') startGym2();
    else if (dialogue.actionId === 'gym3') startGym3();
    else if (dialogue.actionId === 'gym8') startGym8();
    else if (dialogue.actionId === 'gym7') startGym7();
    else if (dialogue.actionId === 'gym6') startGym6();
    else if (dialogue.actionId === 'gym5') startGym5();
    else if (dialogue.actionId === 'gym4') startGym4();
    else if (dialogue.actionId === 'shop') { setDialogue(null); setShopMsg(''); setPanel('shop'); }
    else if (dialogue.actionId.startsWith('trainer:')) {
      const npc = NPCS.find((n) => n.id === dialogue.actionId!.slice(8));
      if (npc) startTrainer(npc);
    }
  }


  useEffect(() => {
    if (!started) return;
    const goFull = (ev?: any) => {
      try {
        if (ev && ev.pointerType === 'mouse') return;
        const lockLandscape = () => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } };
        if (document.fullscreenElement) { lockLandscape(); return; }
        const el: any = document.documentElement;
        const req = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
        if (req && req.then) req.then(lockLandscape).catch(() => { try { void (document.body as any).requestFullscreen?.().then?.(lockLandscape)?.catch?.(() => {}); } catch { /* ignore */ } });
        else lockLandscape();
      } catch { /* ignore */ }
    };
    goFull();
    window.addEventListener('orientationchange', goFull);
    window.addEventListener('resize', goFull);
    window.addEventListener('pointerdown', goFull); window.addEventListener('click', goFull); window.addEventListener('touchend', goFull);
    return () => { window.removeEventListener('orientationchange', goFull); window.removeEventListener('resize', goFull); window.removeEventListener('pointerdown', goFull); window.removeEventListener('click', goFull); window.removeEventListener('touchend', goFull); };
  }, [started]);

  /* ---------- 3D world renderer (Three.js overlay; 2D loop still runs logic) ---------- */
  useEffect(() => {
    if (!started) return;
    const glCanvas = glRef.current;
    if (!glCanvas) return;
    let raf = 0; let disposed = false; let renderer: any = null;
    const threeUrl = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
    (async () => {
      let THREE: any;
      try { THREE = await import(/* @vite-ignore */ threeUrl); } catch { return; }
      if (disposed) return;
      renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#87ceeb');
      scene.fog = new THREE.Fog('#a8dcf7', 26, 58);
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 220);
      const hemi = new THREE.HemisphereLight('#cfeaff', '#5d8a4a', 0.95); scene.add(hemi);
      const sun = new THREE.DirectionalLight('#fff2cc', 1.9);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1536, 1536);
      sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
      sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
      sun.shadow.camera.far = 80; sun.shadow.bias = -0.0006;
      scene.add(sun); scene.add(sun.target);
      const mat = (c: string, rough = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
      const makeTex = (draw: (c: any, w: number, h: number) => void) => {
        const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
        draw(cv.getContext('2d'), 128, 128);
        const tx = new THREE.CanvasTexture(cv);
        tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace;
        return tx;
      };
      const roofTex = makeTex((c, w, h) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 16) {
          c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, y + 13, w, 3);
          c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, y, w, 3);
          for (let x = ((y / 16) % 2) * 16; x < w; x += 32) { c.fillStyle = 'rgba(0,0,0,.20)'; c.fillRect(x, y, 2, 16); }
        }
      });
      roofTex.repeat.set(3, 2);
      const wallTex = makeTex((c, w, h) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(120,90,60,.35)'; c.lineWidth = 3;
        for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
        c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(0, h - 14, w, 14);
      });
      const groundTex = makeTex((c, w, h) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          c.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.07)';
          c.fillRect(Math.random() * w, Math.random() * h, 2, 3);
        }
      });
      const pseudo3 = (x: number, y: number, n: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

      /* ground: one instanced box per tile, coloured by tile + biome */
      const tileColor = (tile: string, x: number, y: number) => {
        const zone = zoneAt(x, y); const v = pseudo3(x, y, 4) * 0.035 - 0.017;
        const base =
          tile === 'W' ? '#1f6fb8' : tile === '=' ? '#c9a86a' : tile === 'P' ? '#d9c9a3'
          : tile === 'B' ? '#9a6b40' : tile === 's' || tile === 'd' ? '#eed9a4'
          : tile === 'n' ? '#eef6fd' : tile === 'c' ? '#cfc3ec' : tile === 'l' ? '#453a40'
          : tile === 'R' || tile === 'M' ? '#b3a284' : tile === ',' ? '#5da84a'
          : tile === 'f' || tile === 'F' ? '#79c25c'
          : zone === 'Dunehaven' ? '#ecd29a' : zone === 'Frostpeak Village' ? '#e6f1fa'
          : zone === 'Crystalford' ? '#b9e2c8' : zone === 'Coral Bay Town' || zone === 'Mirrorport' ? '#f0dcab'
          : zone === 'Cinder Hills' || zone === 'Emberfall Basin' ? '#a8b06a'
          : (x + y) % 2 === 0 ? '#7ac158' : '#78bd56';
        return new THREE.Color(base).offsetHSL(0, 0, v);
      };
      const ground = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.22, 1.02),
        new THREE.MeshStandardMaterial({ roughness: 1, map: groundTex }), MAP_W * MAP_H);
      ground.receiveShadow = true;
      const dummy = new THREE.Object3D(); let gi = 0;
      const trees: [number, number][] = []; const rocks: [number, number, boolean][] = []; const grassTufts: [number, number][] = [];
      const fences: [number, number][] = []; const signs: [number, number][] = []; const flowerTiles: [number, number][] = []; const waterTiles: [number, number][] = []; const bridgeTiles: [number, number][] = [];
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        const tile = tileAt(x, y);
        dummy.position.set(x + 0.5, tile === 'W' ? -0.16 : -0.11, y + 0.5);
        dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        ground.setMatrixAt(gi, dummy.matrix); ground.setColorAt(gi, tileColor(tile, x, y)); gi++;
        if (tile === 'T') trees.push([x, y]);
        else if (tile === 'R' || tile === 'M') rocks.push([x, y, tile === 'M']);
        else if (tile === ',') grassTufts.push([x, y]);
        if (tile === '#') fences.push([x, y]);
        else if (tile === 'S') signs.push([x, y]);
        else if (tile === 'f' || tile === 'F') flowerTiles.push([x, y]);
        else if (tile === 'W') waterTiles.push([x, y]);
        else if (tile === 'B') bridgeTiles.push([x, y]);
      }
      scene.add(ground);

      /* trees: instanced trunks + canopies, biome coloured */
      const trunkIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.14, 0.9, 6), mat('#7a5230'), trees.length);
      const canopyIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.68, 1),
        new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), trees.length);
      trunkIM.castShadow = true; canopyIM.castShadow = true;
      trees.forEach(([x, y], i) => {
        const zone = zoneAt(x, y); const sc = 0.9 + pseudo3(x, y, 3) * 0.55;
        dummy.position.set(x + 0.5, 0.45 * sc, y + 0.5); dummy.rotation.set(0, pseudo3(x, y, 6) * 3, 0);
        dummy.scale.set(sc, sc, sc); dummy.updateMatrix(); trunkIM.setMatrixAt(i, dummy.matrix);
        const pine = zone === 'Frostpeak Village' || zone === 'Whisperwood Forest' || pseudo3(x, y, 8) > 0.6;
        dummy.position.set(x + 0.5, (pine ? 1.5 : 1.42) * sc, y + 0.5);
        dummy.scale.set(sc * (pine ? 0.95 : 1.05), sc * (pine ? 1.28 : 0.92), sc * (pine ? 0.95 : 1.05));
        dummy.updateMatrix(); canopyIM.setMatrixAt(i, dummy.matrix);
        const col = zone === 'Frostpeak Village' ? '#dceef5' : zone === 'Crystalford' ? '#9b6dd6'
          : zone === 'Dunehaven' ? '#3f9e4d' : zone === 'Sunpetal Town' && pseudo3(x, y, 9) > 0.5 ? '#f2a7c3'
          : zone === 'Cinder Hills' ? '#d97b2e' : pine ? '#3d8a47' : '#46a855';
        canopyIM.setColorAt(i, new THREE.Color(col).offsetHSL(0, 0, pseudo3(x, y, 5) * 0.06 - 0.03));
      });
      scene.add(trunkIM); scene.add(canopyIM);
      const canopyTopIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 1),
        new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), trees.length);
      canopyTopIM.castShadow = true;
      trees.forEach(([x, y], i) => {
        const zone = zoneAt(x, y); const sc = 0.9 + pseudo3(x, y, 3) * 0.55;
        dummy.position.set(x + 0.5 + (pseudo3(x, y, 11) - 0.5) * 0.4, 1.95 * sc, y + 0.5 + (pseudo3(y, x, 11) - 0.5) * 0.4);
        dummy.rotation.set(0, pseudo3(x, y, 12) * 3, 0); dummy.scale.set(sc, sc * 0.85, sc);
        dummy.updateMatrix(); canopyTopIM.setMatrixAt(i, dummy.matrix);
        const col = zone === 'Frostpeak Village' ? '#eef7fb' : zone === 'Crystalford' ? '#b388eb'
          : zone === 'Sunpetal Town' && pseudo3(x, y, 9) > 0.5 ? '#f7c3d8'
          : zone === 'Cinder Hills' ? '#e8943e' : '#57b96a';
        canopyTopIM.setColorAt(i, new THREE.Color(col));
      });
      scene.add(canopyTopIM);

      const rockIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0),
        new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), Math.max(1, rocks.length));
      rockIM.castShadow = true;
      rocks.forEach(([x, y, big], i) => {
        const sc = big ? 1.7 : 0.85 + pseudo3(x, y, 2) * 0.4;
        dummy.position.set(x + 0.5, 0.32 * sc, y + 0.5); dummy.rotation.set(0, pseudo3(x, y, 7) * 3, 0);
        dummy.scale.set(sc, sc * 0.85, sc); dummy.updateMatrix(); rockIM.setMatrixAt(i, dummy.matrix);
        rockIM.setColorAt(i, new THREE.Color(zoneAt(x, y) === 'Crystalford' ? '#a678e0' : '#8d9299'));
      });
      scene.add(rockIM);

      const tuftIM = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.6, 6), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), Math.max(1, grassTufts.length * 3));
      grassTufts.forEach(([x, y], i) => {
        for (let j = 0; j < 3; j++) {
          dummy.position.set(x + 0.22 + pseudo3(x, y, j + 1) * 0.56, 0.26, y + 0.22 + pseudo3(y, x, j + 1) * 0.56);
          dummy.rotation.set((pseudo3(x, y, j + 5) - 0.5) * 0.35, pseudo3(x, y, j) * 3, (pseudo3(y, x, j + 5) - 0.5) * 0.35);
          const sc = 0.75 + pseudo3(x, y, j + 2) * 0.65; dummy.scale.set(sc, sc * (0.9 + pseudo3(y, x, j) * 0.5), sc);
          dummy.updateMatrix(); tuftIM.setMatrixAt(i * 3 + j, dummy.matrix);
          tuftIM.setColorAt(i * 3 + j, new THREE.Color(['#3f9e4d', '#4caf5c', '#358544', '#57b96a'][(i + j) % 4]));
        }
      });
      scene.add(tuftIM);

      /* buildings: 3D walls, gable roofs, doors, glowing windows */
      const buildingGroups: any[] = [];
      for (const b of BUILDINGS) {
        const g = new THREE.Group();
        const walls = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.92, 2.5, b.h * 0.92), new THREE.MeshStandardMaterial({ color: b.wall, roughness: 0.9, map: wallTex }));
        walls.position.y = 1.25; walls.castShadow = true; walls.receiveShadow = true; g.add(walls);
        /* gable roof: triangular prism, ridge running east-west */
        const rw = b.w * 0.53; const rd = b.h * 0.53; const rh = 1.08;
        const verts = new Float32Array([
          -rw,0,rd,  rw,0,rd,  rw,rh,0,   -rw,0,rd,  rw,rh,0,  -rw,rh,0,
          rw,0,-rd, -rw,0,-rd, -rw,rh,0,  rw,0,-rd, -rw,rh,0,  rw,rh,0,
          -rw,0,-rd, -rw,0,rd, -rw,rh,0,
          rw,0,rd,   rw,0,-rd,  rw,rh,0,
        ]);
        const roofGeo = new THREE.BufferGeometry();
        roofGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
        const uvs = new Float32Array(verts.length / 3 * 2);
        for (let vi = 0; vi < verts.length / 3; vi++) { uvs[vi * 2] = verts[vi * 3] * 0.35; uvs[vi * 2 + 1] = (verts[vi * 3 + 1] + verts[vi * 3 + 2]) * 0.35; }
        roofGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        roofGeo.computeVertexNormals();
        const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.8, side: THREE.DoubleSide, flatShading: true, map: roofTex }));
        roof.position.y = 2.5; roof.castShadow = true; g.add(roof);
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(b.w * 1.14, 0.14, 0.22), mat(b.roof, 0.7));
        ridge.position.y = 2.5 + rh; g.add(ridge);
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.42), mat('#9a6b5a'));
        chimney.position.set(b.w * 0.3, 2.5 + rh * 0.72, 0); chimney.castShadow = true; g.add(chimney);
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1), mat('#7a4a26'));
        door.position.set(0, 0.75, b.h * 0.46 + 0.03); g.add(door);
        const winMat = new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffca55', emissiveIntensity: 0.7 });
        for (const wx of [-b.w * 0.28, b.w * 0.28]) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.06), mat('#ffffff', 0.7));
          frame.position.set(wx, 1.45, b.h * 0.46 + 0.02); g.add(frame);
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.08), winMat);
          win.position.set(wx, 1.45, b.h * 0.46 + 0.04); g.add(win);
          const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.09), mat('#ffffff', 0.7));
          barV.position.set(wx, 1.45, b.h * 0.46 + 0.045); g.add(barV);
          const barH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.09), mat('#ffffff', 0.7));
          barH.position.set(wx, 1.45, b.h * 0.46 + 0.045); g.add(barH);
        }
        const awning = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.52, 0.08, 0.8),
          new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.85, map: roofTex }));
        awning.position.set(0, 2.18, b.h * 0.46 + 0.34); awning.rotation.x = 0.42; awning.castShadow = true; g.add(awning);
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.1), mat(b.roof, 0.7));
        signBoard.position.set(0, 2.38, b.h * 0.46 + 0.3); g.add(signBoard);
        /* floating name label so every building is identifiable at a glance */
        {
          const icon = b.kind === 'heal' ? '✚' : b.kind === 'shop' ? '🛒' : b.kind === 'lab' ? '🔬'
            : b.kind.startsWith('gym') ? '🏆' : '🏠';
          const text = `${icon} ${b.label}`;
          const cv = document.createElement('canvas'); cv.width = 512; cv.height = 112;
          const c = cv.getContext('2d')!;
          const pill = (x: number, y: number, w: number, h: number, r: number) => {
            c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
            c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
            c.arcTo(x, y, x + w, y, r); c.closePath();
          };
          pill(6, 6, 500, 100, 50);
          c.fillStyle = b.kind === 'house' ? 'rgba(20,32,44,.72)' : 'rgba(13,26,38,.92)'; c.fill();
          c.lineWidth = 7; c.strokeStyle = b.kind === 'heal' ? '#ff5a4d' : b.kind === 'shop' ? '#4db2e8'
            : b.kind.startsWith('gym') ? '#ffd54d' : b.kind === 'lab' ? '#b388eb' : 'rgba(255,255,255,.45)';
          c.stroke();
          c.font = '800 52px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = '#ffffff'; c.fillText(text, 256, 60, 470);
          const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
          const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
          const lw = b.kind === 'house' ? 2.5 : 3.4;
          label.scale.set(lw, lw * 112 / 512, 1);
          label.position.set(0, 4.35, 0); label.renderOrder = 20; label.userData.noFade = true; g.userData.label = label;
          g.add(label);
        }
        g.position.set(b.x + b.w / 2, 0, b.y + b.h / 2);
        g.traverse((o: any) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; } });
        scene.add(g); buildingGroups.push({ g, b });
      }


      /* fences, signs, flowers, animated water surface */
      const fencePostIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), mat('#a97c50'), Math.max(1, fences.length * 3));
      const fenceRailIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.1, 0.07), mat('#c99a5e'), Math.max(1, fences.length * 2));
      fencePostIM.castShadow = true;
      fences.forEach(([x, y], i) => {
        [-0.38, 0, 0.38].forEach((ox, j) => {
          dummy.position.set(x + 0.5 + ox, 0.36, y + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
          dummy.updateMatrix(); fencePostIM.setMatrixAt(i * 3 + j, dummy.matrix);
        });
        [0.28, 0.55].forEach((oy, j) => {
          dummy.position.set(x + 0.5, oy, y + 0.5); dummy.updateMatrix(); fenceRailIM.setMatrixAt(i * 2 + j, dummy.matrix);
        });
      });
      scene.add(fencePostIM); scene.add(fenceRailIM);
      const signPostIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 6), mat('#8a6238'), Math.max(1, signs.length));
      const signBoardIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.42, 0.08), mat('#c99a5e'), Math.max(1, signs.length));
      signBoardIM.castShadow = true;
      signs.forEach(([x, y], i) => {
        dummy.position.set(x + 0.5, 0.55, y + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); signPostIM.setMatrixAt(i, dummy.matrix);
        dummy.position.set(x + 0.5, 1.15, y + 0.5); dummy.updateMatrix(); signBoardIM.setMatrixAt(i, dummy.matrix);
      });
      scene.add(signPostIM); scene.add(signBoardIM);
      const flowerIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 8),
        new THREE.MeshStandardMaterial({ roughness: 0.7 }), Math.max(1, flowerTiles.length * 5));
      flowerTiles.forEach(([x, y], i) => {
        for (let j = 0; j < 5; j++) {
          dummy.position.set(x + 0.2 + pseudo3(x, y, j) * 0.6, 0.16, y + 0.2 + pseudo3(y, x, j) * 0.6);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 0.8, 1); dummy.updateMatrix();
          flowerIM.setMatrixAt(i * 5 + j, dummy.matrix);
          flowerIM.setColorAt(i * 5 + j, new THREE.Color(['#f29bb4', '#f2b33d', '#ffffff', '#e4572e', '#b388eb'][(i + j) % 5]));
        }
      });
      scene.add(flowerIM);
      const waterIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.04, 1.04),
        new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.82, roughness: 0.12, metalness: 0.15 }),
        Math.max(1, waterTiles.length));
      const foamEdges: [number, number, number][] = [];
      waterTiles.forEach(([x, y], i) => {
        dummy.position.set(x + 0.5, 0.0, y + 0.5); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); waterIM.setMatrixAt(i, dummy.matrix);
        waterIM.setColorAt(i, new THREE.Color(['#3a9ad4', '#3896d0', '#3e9ed8', '#3692cc'][Math.floor(pseudo3(x, y, 31) * 4)]));
        if (tileAt(x, y - 1) !== 'W' && tileAt(x, y - 1) !== 'B') foamEdges.push([x + 0.5, y + 0.08, 0]);
        if (tileAt(x, y + 1) !== 'W' && tileAt(x, y + 1) !== 'B') foamEdges.push([x + 0.5, y + 0.92, 0]);
        if (tileAt(x - 1, y) !== 'W' && tileAt(x - 1, y) !== 'B') foamEdges.push([x + 0.08, y + 0.5, 1]);
        if (tileAt(x + 1, y) !== 'W' && tileAt(x + 1, y) !== 'B') foamEdges.push([x + 0.92, y + 0.5, 1]);
      });
      scene.add(waterIM);
      const foamIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.04, 0.16),
        new THREE.MeshStandardMaterial({ color: '#eaf7ff', transparent: true, opacity: 0.75, roughness: 0.4 }),
        Math.max(1, foamEdges.length));
      foamEdges.forEach(([fx, fy, rot], i) => {
        dummy.position.set(fx, 0.03, fy); dummy.rotation.set(0, rot ? Math.PI / 2 : 0, 0); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); foamIM.setMatrixAt(i, dummy.matrix);
      });
      scene.add(foamIM);
      /* sparkles on the surface */
      const sparkTiles = waterTiles.filter(([x, y]) => pseudo3(x, y, 21) > 0.72);
      const sparkIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.07),
        new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.55 }),
        Math.max(1, sparkTiles.length));
      sparkTiles.forEach(([x, y], i) => {
        dummy.position.set(x + 0.25 + pseudo3(x, y, 22) * 0.5, 0.035, y + 0.25 + pseudo3(y, x, 22) * 0.5);
        dummy.rotation.set(-Math.PI / 2, 0, pseudo3(x, y, 23) * 0.8 - 0.4); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); sparkIM.setMatrixAt(i, dummy.matrix);
      });
      scene.add(sparkIM);
      /* bridge: raised planks, posts and rails where it meets water */
      const plankIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.16, 1.02),
        new THREE.MeshStandardMaterial({ roughness: 0.9 }), Math.max(1, bridgeTiles.length));
      plankIM.castShadow = true; plankIM.receiveShadow = true;
      const railSegs: [number, number, number][] = [];
      bridgeTiles.forEach(([x, y], i) => {
        dummy.position.set(x + 0.5, 0.1, y + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); plankIM.setMatrixAt(i, dummy.matrix);
        plankIM.setColorAt(i, new THREE.Color(['#a87a4e', '#a37447', '#ad8054'][Math.floor(pseudo3(x, y, 32) * 3)]));
        if (tileAt(x, y - 1) === 'W') railSegs.push([x + 0.5, y + 0.12, 0]);
        if (tileAt(x, y + 1) === 'W') railSegs.push([x + 0.5, y + 0.88, 0]);
        if (tileAt(x - 1, y) === 'W') railSegs.push([x + 0.12, y + 0.5, 1]);
        if (tileAt(x + 1, y) === 'W') railSegs.push([x + 0.88, y + 0.5, 1]);
      });
      scene.add(plankIM);
      const railIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.04, 0.09, 0.09), mat('#7a5230'), Math.max(1, railSegs.length));
      const postIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.72, 0.13), mat('#6b4423'), Math.max(1, railSegs.length));
      railSegs.forEach(([rx, ry, rot], i) => {
        dummy.position.set(rx, 0.78, ry); dummy.rotation.set(0, rot ? Math.PI / 2 : 0, 0); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); railIM.setMatrixAt(i, dummy.matrix);
        dummy.position.set(rx, 0.45, ry); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
        postIM.setMatrixAt(i, dummy.matrix);
      });
      scene.add(railIM); scene.add(postIM);

      /* flowerbed bushes + fountain */
      for (const [fx, fy] of FLOWERBEDS) {
        const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1),
          new THREE.MeshStandardMaterial({ color: '#3d9950', roughness: 0.95, flatShading: true }));
        bush.scale.set(1.25, 0.75, 1); bush.position.set(fx + 0.5, 0.38, fy + 0.5); bush.castShadow = true; scene.add(bush);
        for (let j = 0; j < 6; j++) {
          const fl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8),
            mat(['#f29bb4', '#f2b33d', '#ffffff'][j % 3], 0.7));
          fl.position.set(fx + 0.15 + pseudo3(fx, fy, j) * 0.7, 0.72, fy + 0.2 + pseudo3(fy, fx, j) * 0.6);
          scene.add(fl);
        }
      }
      {
        const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.55, 18), mat('#9fb2bd', 0.7));
        basin.position.set(FOUNTAIN.x, 0.28, FOUNTAIN.y); basin.castShadow = true; scene.add(basin);
        const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.1, 18),
          new THREE.MeshStandardMaterial({ color: '#4aa8d9', roughness: 0.15, transparent: true, opacity: 0.9 }));
        fWater.position.set(FOUNTAIN.x, 0.56, FOUNTAIN.y); scene.add(fWater);
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.1, 10), mat('#b8c8d2', 0.7));
        pillar.position.set(FOUNTAIN.x, 1.05, FOUNTAIN.y); pillar.castShadow = true; scene.add(pillar);
        const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.3, 0.28, 14), mat('#9fb2bd', 0.7));
        topBowl.position.set(FOUNTAIN.x, 1.68, FOUNTAIN.y); scene.add(topBowl);
      }

      /* drifting clouds */
      const clouds: any[] = [];
      const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.88 });
      for (let i = 0; i < 16; i++) {
        const cg = new THREE.Group();
        for (let j = 0; j < 4; j++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(1 + pseudo3(i, j, 1) * 1.1, 10, 8), cloudMat);
          puff.scale.y = 0.45; puff.position.set(j * 1.3 - 2, pseudo3(j, i, 2) * 0.4, pseudo3(i, j, 3) * 1.2);
          cg.add(puff);
        }
        cg.position.set(pseudo3(i, 7, 1) * MAP_W, 17 + pseudo3(i, 7, 2) * 6, pseudo3(i, 7, 3) * MAP_H);
        scene.add(cg); clouds.push(cg);
      }

      /* lamps */
      for (const [lx, ly] of LAMPS) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.7, 6), mat('#2c3a44', 0.6));
        pole.position.set(lx + 0.5, 0.85, ly + 0.5); pole.castShadow = true; scene.add(pole);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10),
          new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffc94d', emissiveIntensity: 1.4 }));
        bulb.position.set(lx + 0.5, 1.8, ly + 0.5); scene.add(bulb);
      }

      const SKINS = ['#f2c79b', '#e8b088', '#c98a5e', '#8a5a3b', '#f7d7b5'];
      const HAIRS = ['#3a2a1e', '#1e1a24', '#7a4a26', '#c9a24d', '#8a8f98', '#b34a2e'];
      const PANTS = ['#33415c', '#4a3a5c', '#2e4a3a', '#5c3a2e', '#3a3f4a'];
      const makePerson = (body: string, cap: string, variant = 1, girl = false) => {
        const g = new THREE.Group();
        const skin = variant === 0 ? '#f2c79b' : SKINS[variant % SKINS.length];
        const hair = girl ? '#5c3a26' : variant === 0 ? '#2e2118' : HAIRS[variant % HAIRS.length];
        const pants = variant === 0 ? '#2b3a5c' : PANTS[variant % PANTS.length];
        const add = (geo: any, color: string, x: number, y: number, z: number, rough = 0.75) => {
          const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
        };
        /* legs with shoes, pivoted at hip for walk swing */
        const legs: any[] = [];
        for (const lx of [-0.13, 0.13]) {
          const hip = new THREE.Group(); hip.position.set(lx, 0.48, 0); g.add(hip);
          const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.3, 4, 12), mat(pants, 0.85));
          leg.position.y = -0.21; leg.castShadow = true; hip.add(leg);
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 10), mat('#ffffff', 0.8));
          cuff.position.y = -0.4; hip.add(cuff);
          const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.16, 4, 12), mat(variant === 0 ? '#e4572e' : '#3a3238', 0.55));
          shoe.position.set(0, -0.44, 0.05); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1, 1, 0.78); shoe.castShadow = true; hip.add(shoe);
          const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.17, 4, 12), mat('#ffffff', 0.7));
          sole.position.set(0, -0.49, 0.05); sole.rotation.x = Math.PI / 2; sole.scale.set(1.02, 1, 0.42); hip.add(sole);
          const toe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mat('#ffffff', 0.6));
          toe.position.set(0, -0.45, 0.17); toe.scale.set(1, 0.75, 0.8); hip.add(toe);
          for (const lz of [0.02, 0.09]) {
            const lace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.03), mat('#ffffff', 0.7));
            lace.position.set(0, -0.375, lz); lace.rotation.x = -0.35; hip.add(lace);
          }
          legs.push(hip);
        }
        /* torso: jacket with collar, zip, belt and chest stripe */
        const torso = add(new THREE.CylinderGeometry(0.24, 0.3, 0.58, 14), body, 0, 0.78, 0);
        torso.scale.z = 0.82;
        add(new THREE.CylinderGeometry(0.305, 0.315, 0.09, 14), '#2e2a33', 0, 0.52, 0).scale.z = 0.82;
        add(new THREE.BoxGeometry(0.035, 0.5, 0.03), '#ffffff', 0, 0.8, 0.235, 0.6);
        add(new THREE.BoxGeometry(0.13, 0.05, 0.03), '#ffffff', -0.13, 0.92, 0.225, 0.6);
        const collar = add(new THREE.TorusGeometry(0.15, 0.055, 8, 16), cap, 0, 1.08, 0);
        collar.rotation.x = Math.PI / 2;
        for (const sx of [-0.26, 0.26]) add(new THREE.SphereGeometry(0.13, 14, 12), body, sx, 1.0, 0).scale.set(1, 0.85, 0.9);
        add(new THREE.TorusGeometry(0.295, 0.035, 8, 20), cap, 0, 0.56, 0).rotation.x = Math.PI / 2;
        for (const px of [-0.16, 0.16]) {
          add(new THREE.BoxGeometry(0.13, 0.11, 0.035), cap, px, 0.66, 0.215, 0.8).rotation.x = -0.12;
          add(new THREE.BoxGeometry(0.13, 0.035, 0.04), '#ffffff', px, 0.725, 0.22, 0.7).rotation.x = -0.12;
        }
        add(new THREE.BoxGeometry(0.045, 0.09, 0.03), '#ffd54d', 0, 0.98, 0.25, 0.4);
        if (variant % 3 === 2) { const scarf = add(new THREE.TorusGeometry(0.17, 0.07, 10, 20), '#e8b13d', 0, 1.1, 0, 0.95); scarf.rotation.x = Math.PI / 2; scarf.scale.z = 0.9;
          add(new THREE.BoxGeometry(0.13, 0.3, 0.045), '#e8b13d', 0.14, 0.92, 0.24, 0.95).rotation.z = 0.12; }
        /* arms: sleeve, cuff, hand; pivoted at shoulder */
        const arms: any[] = [];
        for (const ax of [-0.31, 0.31]) {
          const sh = new THREE.Group(); sh.position.set(ax, 0.98, 0); sh.rotation.z = ax < 0 ? 0.14 : -0.14; g.add(sh);
          const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 4, 12), mat(body, 0.75));
          sleeve.position.y = -0.16; sleeve.castShadow = true; sh.add(sleeve);
          const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12), mat(cap, 0.75));
          stripe.position.y = -0.26; sh.add(stripe);
          const elbow = new THREE.Group(); elbow.position.y = -0.32; sh.add(elbow);
          const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.14, 4, 12), mat(body, 0.75));
          fore.position.y = -0.09; fore.castShadow = true; elbow.add(fore);
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.098, 0.08, 12), mat('#ffffff', 0.8));
          cuff.position.y = -0.19; elbow.add(cuff);
          const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat(skin, 0.7));
          hand.position.y = -0.29; hand.scale.set(0.9, 1.1, 0.95); hand.castShadow = true; elbow.add(hand);
          const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(skin, 0.7));
          thumb.position.set(ax < 0 ? 0.07 : -0.07, -0.27, 0.04); elbow.add(thumb);
          sh.userData.elbow = elbow;
          arms.push(sh);
        }
        /* backpack with flap, pocket and straps */
        const pack = new THREE.Group(); pack.position.set(0, 0.8, -0.32); g.add(pack); g.userData.pack = pack;
        const packAdd = (geo: any, color: string, x: number, y: number, z: number, rough = 0.85) => {
          const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; pack.add(m); return m;
        };
        packAdd(new THREE.SphereGeometry(0.3, 18, 14), cap, 0, 0, 0).scale.set(0.78, 0.95, 0.46);
        packAdd(new THREE.SphereGeometry(0.3, 18, 12), body, 0, 0.2, -0.01).scale.set(0.8, 0.42, 0.48);
        packAdd(new THREE.SphereGeometry(0.2, 16, 12), '#ffffff', 0, -0.1, -0.12, 0.8).scale.set(0.85, 0.75, 0.35);
        packAdd(new THREE.BoxGeometry(0.05, 0.16, 0.03), '#ffd54d', 0, 0.08, -0.16, 0.5);
        const roll = packAdd(new THREE.CapsuleGeometry(0.09, 0.3, 4, 12), '#2e8b7a', 0, 0.36, 0, 0.9);
        roll.rotation.z = Math.PI / 2;
        for (const rx of [-0.14, 0.14]) packAdd(new THREE.TorusGeometry(0.092, 0.018, 6, 14), '#5c3a26', rx, 0.36, 0, 0.85).rotation.y = Math.PI / 2;
        packAdd(new THREE.CapsuleGeometry(0.055, 0.12, 4, 10), '#4db2e8', 0.26, -0.08, -0.02, 0.4);
        packAdd(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 10), '#ffffff', 0.26, 0.05, -0.02, 0.5);
        for (const sx of [-0.17, 0.17]) add(new THREE.BoxGeometry(0.07, 0.44, 0.03), cap, sx, 0.84, 0.23, 0.85);
        /* head: ears, face, hair */
        add(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 10), skin, 0, 1.12, 0, 0.7);
        const head = add(new THREE.SphereGeometry(0.28, 20, 16), skin, 0, 1.38, 0, 0.65);
        head.scale.set(0.94, 1, 0.96);
        for (const ex of [-0.26, 0.26]) add(new THREE.SphereGeometry(0.07, 10, 8), skin, ex, 1.38, 0, 0.7).scale.set(0.5, 1, 0.8);
        for (const ex of [-0.105, 0.105]) {
          add(new THREE.SphereGeometry(0.052, 10, 8), '#ffffff', ex, 1.42, 0.245, 0.35).scale.set(0.85, 1.15, 0.5);
          add(new THREE.SphereGeometry(0.032, 10, 8), ['#3a2a1e', '#2e5a8a', '#2e7a4a', '#5c3a6a'][variant % 4], ex, 1.42, 0.27, 0.3).scale.set(0.85, 1.2, 0.5);
          add(new THREE.SphereGeometry(0.017, 8, 8), '#16121a', ex, 1.42, 0.288, 0.25).scale.set(0.85, 1.2, 0.5);
          add(new THREE.SphereGeometry(0.011, 6, 6), '#ffffff', ex + 0.012, 1.45, 0.29, 0.2);
          if (girl) { const lash = add(new THREE.BoxGeometry(0.07, 0.016, 0.015), '#26221f', ex * 1.18, 1.475, 0.265, 0.6); lash.rotation.z = ex < 0 ? -0.5 : 0.5; }
          const brow = add(new THREE.BoxGeometry(0.09, 0.022, 0.02), hair, ex, 1.52, 0.26, 0.8);
          brow.rotation.z = ex < 0 ? 0.12 : -0.12;
          add(new THREE.SphereGeometry(0.045, 8, 8), '#f2a08c', ex * 1.75, 1.32, 0.225, 0.8).scale.set(1, 0.65, 0.4);
        }
        add(new THREE.SphereGeometry(0.032, 8, 8), skin, 0, 1.36, 0.275, 0.7);
        const mouth = add(new THREE.TorusGeometry(0.055, 0.014, 6, 12, Math.PI), '#9a4a3a', 0, 1.3, 0.255, 0.6);
        mouth.rotation.z = Math.PI;
        add(new THREE.SphereGeometry(0.032, 10, 8), '#e88a7a', 0, 1.262, 0.245, 0.7).scale.set(1.3, 0.45, 0.5);
        if (variant % 3 === 1) for (const fx of [-0.16, -0.11, 0.11, 0.16])
          add(new THREE.SphereGeometry(0.011, 6, 6), '#b5764a', fx, 1.345, 0.245, 0.8).scale.z = 0.4;
        if (variant % 7 === 3 && !girl) {
          add(new THREE.SphereGeometry(0.21, 16, 12), hair, 0, 1.22, 0.1, 0.95).scale.set(1, 0.95, 0.85);
          add(new THREE.SphereGeometry(0.13, 14, 10), skin, 0, 1.32, 0.17, 0.7).scale.set(1.05, 0.8, 0.8);
        }
        /* fringe scallops peeking under the hat */
        for (const fx of [-0.16, -0.08, 0, 0.08, 0.16])
          add(new THREE.SphereGeometry(0.062, 10, 8), hair, fx, 1.545 - Math.abs(fx) * 0.25, 0.225, 0.9).scale.set(1, 0.8, 0.6);
        /* hair at sides and back, under the cap */
        add(new THREE.SphereGeometry(0.285, 16, 12, Math.PI, Math.PI, Math.PI * 0.4, Math.PI * 0.42), hair, 0, 1.4, -0.015, 0.9);
        if (variant % 4 === 3) add(new THREE.SphereGeometry(0.13, 12, 10), hair, 0, 1.62, -0.24, 0.9);
        /* cap: dome, button, curved brim, front badge */
        if (variant % 5 === 1 && !girl) {
          add(new THREE.SphereGeometry(0.3, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), cap, 0, 1.44, 0, 0.95).scale.set(0.97, 0.9, 0.99);
          add(new THREE.CylinderGeometry(0.29, 0.3, 0.11, 18), body, 0, 1.5, 0, 0.95).scale.z = 0.96;
          add(new THREE.SphereGeometry(0.085, 12, 10), '#ffffff', 0, 1.73, 0, 0.95);
        } else if (variant % 5 === 2 && !girl) {
          add(new THREE.SphereGeometry(0.295, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, 1.42, -0.01, 0.9);
          const band = add(new THREE.TorusGeometry(0.275, 0.045, 8, 22), cap, 0, 1.52, 0, 0.85);
          band.rotation.x = Math.PI / 2 - 0.18; band.scale.set(0.96, 1, 1);
          add(new THREE.SphereGeometry(0.045, 10, 8), '#ffd54d', 0.24, 1.56, 0.12, 0.5);
        } else if (variant % 5 !== 4) {
          const dome = add(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), cap, 0, 1.46, 0, 0.65);
          dome.scale.set(0.96, 0.82, 0.98);
          add(new THREE.SphereGeometry(0.05, 10, 8), '#ffffff', 0, 1.7, 0, 0.6);
          const brim = add(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 18, 1, false, -0.75, 1.5), cap, 0, 1.47, 0.1, 0.65);
          brim.scale.set(1, 1, 1.25); brim.rotation.x = 0.1;
          add(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 14), '#ffffff', 0, 1.56, 0.27, 0.5).rotation.x = Math.PI / 2 - 0.35;
        } else {
          add(new THREE.SphereGeometry(0.295, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, 1.42, -0.01, 0.9);
        }
        if (variant % 6 === 5) for (const ex of [-0.105, 0.105]) {
          const ring = add(new THREE.TorusGeometry(0.075, 0.012, 6, 18), '#2e2a33', ex, 1.42, 0.27, 0.4);
        }
        if (girl) {
          /* long hair down the back, ponytail with bow, skirt over the legs */
          add(new THREE.SphereGeometry(0.27, 16, 12), hair, 0, 1.16, -0.17, 0.9).scale.set(0.92, 1.35, 0.62);
          const pony = add(new THREE.CapsuleGeometry(0.1, 0.42, 4, 10), hair, 0, 1.28, -0.34, 0.9);
          pony.rotation.x = 0.28;
          for (const bx of [-0.09, 0.09]) add(new THREE.SphereGeometry(0.075, 10, 8), '#ffd54d', bx, 1.58, -0.26, 0.6).scale.set(1.25, 0.7, 0.6);
          for (const lx of [-0.27, 0.27]) {
            const lock = add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), hair, lx, 1.12, 0.1, 0.9);
            lock.rotation.z = lx < 0 ? 0.1 : -0.1;
            add(new THREE.SphereGeometry(0.045, 10, 8), '#ffd54d', lx, 1.42, 0.14, 0.5);
          }
          g.userData.pony = pony;
          add(new THREE.CylinderGeometry(0.27, 0.44, 0.36, 16, 1, true), cap, 0, 0.56, 0, 0.8).scale.z = 0.85;
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            add(new THREE.SphereGeometry(0.055, 10, 8), '#ffffff', Math.sin(a) * 0.43, 0.385, Math.cos(a) * 0.365, 0.75).scale.y = 0.7;
            const pleat = add(new THREE.BoxGeometry(0.03, 0.3, 0.02), '#a8436a', Math.sin(a) * 0.36, 0.56, Math.cos(a) * 0.305, 0.85);
            pleat.rotation.y = a; pleat.rotation.x = Math.cos(a) * 0.35; pleat.rotation.z = -Math.sin(a) * 0.35;
          }
          add(new THREE.TorusGeometry(0.28, 0.035, 8, 20), '#ffffff', 0, 0.72, 0, 0.7).rotation.x = Math.PI / 2;
        }
        g.userData.arms = arms; g.userData.legs = legs;
        return g;
      };
      const swingPerson = (g: any, phase: number, amount: number) => {
        const a = Math.sin(phase) * amount;
        if (g.userData.arms) {
          g.userData.arms[0].rotation.x = a; g.userData.arms[1].rotation.x = -a;
          const bend = -0.25 - Math.abs(amount) * 0.55;
          if (g.userData.arms[0].userData.elbow) g.userData.arms[0].userData.elbow.rotation.x = bend + Math.max(0, a) * 0.5;
          if (g.userData.arms[1].userData.elbow) g.userData.arms[1].userData.elbow.rotation.x = bend + Math.max(0, -a) * 0.5;
        }
        if (g.userData.legs) { g.userData.legs[0].rotation.x = -a * 0.9; g.userData.legs[1].rotation.x = a * 0.9; }
        if (g.userData.pack) { g.userData.pack.rotation.z = Math.sin(phase) * amount * 0.14; g.userData.pack.position.y = 0.8 + Math.abs(Math.cos(phase)) * Math.abs(amount) * 0.045; }
        if (g.userData.pony) g.userData.pony.rotation.z = Math.sin(phase - 0.7) * amount * 0.35;
      };
      let shownGirl = avatarRef.current.girl;
      let player = makePerson('#e4572e', shownGirl ? '#c9577b' : '#1668b8', 0, shownGirl);
      player.scale.setScalar(1.16); scene.add(player);

      /* companion monster: one builder per starter */
      const makeCompanion = (petId: string) => {
      const comp = new THREE.Group();
      const pAdd = (geo: any, color: string, x: number, y: number, z: number, rough = 0.8) => {
        const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; comp.add(m); return m;
      };
      const pLegs = (color: string, paw: string, spread = 0.17, fz = 0.2, bz = -0.24) => {
        const legs: any[] = [];
        for (const [lx, lz] of [[-spread, fz], [spread, fz], [-spread, bz], [spread, bz]]) {
          const hip = new THREE.Group(); hip.position.set(lx, 0.3, lz); comp.add(hip);
          const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), mat(color, 0.8));
          thigh.position.y = -0.04; thigh.scale.set(0.9, 1.1, 1); thigh.castShadow = true; hip.add(thigh);
          const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.16, 4, 12), mat(color, 0.8));
          leg.position.y = -0.17; leg.castShadow = true; hip.add(leg);
          const foot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat(paw, 0.8));
          foot.position.set(0, -0.3, 0.03); foot.scale.set(1, 0.65, 1.25); hip.add(foot);
          for (const tx of [-0.05, 0, 0.05]) {
            const toe = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mat(paw, 0.75));
            toe.position.set(tx, -0.315, 0.13); toe.scale.set(1, 0.7, 1.2); hip.add(toe);
          }
          legs.push(hip);
        }
        comp.userData.legs = legs;
      };
      const pEyes = (y: number, z: number, spread = 0.12, iris = '#2e4a1e') => {
        for (const ex of [-spread, spread]) {
          pAdd(new THREE.SphereGeometry(0.058, 12, 10), '#ffffff', ex, y, z, 0.3).scale.set(0.85, 1.15, 0.5);
          pAdd(new THREE.SphereGeometry(0.036, 12, 10), iris, ex, y, z + 0.03, 0.25).scale.set(0.85, 1.2, 0.5);
          pAdd(new THREE.SphereGeometry(0.02, 10, 8), '#26221f', ex, y, z + 0.05, 0.2).scale.set(0.85, 1.2, 0.5);
          pAdd(new THREE.SphereGeometry(0.012, 6, 6), '#ffffff', ex + 0.014, y + 0.035, z + 0.065, 0.15);
          pAdd(new THREE.SphereGeometry(0.04, 8, 8), '#f2a08c', ex * 1.8, y - 0.12, z - 0.045, 0.8).scale.set(1, 0.65, 0.4);
          const lid = pAdd(new THREE.TorusGeometry(0.052, 0.011, 6, 14, Math.PI), '#2e2a26', ex, y + 0.012, z + 0.038, 0.6);
          lid.scale.set(0.9, 1.15, 1);
        }
      };
      if (petId === 'sproutodon') {
        /* sprout dinosaur */
        pAdd(new THREE.SphereGeometry(0.36, 20, 16), '#6db856', 0, 0.44, -0.04).scale.set(0.95, 0.92, 1.2);
        pAdd(new THREE.SphereGeometry(0.27, 16, 12), '#eef7cf', 0, 0.36, 0.14).scale.set(0.8, 0.85, 1);
        pLegs('#5da84a', '#eef7cf');
        pAdd(new THREE.SphereGeometry(0.27, 20, 16), '#7cc464', 0, 0.78, 0.34).scale.set(0.95, 0.92, 0.95);
        pAdd(new THREE.SphereGeometry(0.17, 14, 12), '#a8dc8f', 0, 0.68, 0.56).scale.set(1, 0.75, 0.9);
        for (const nx of [-0.06, 0.06]) pAdd(new THREE.SphereGeometry(0.022, 8, 8), '#2f5a2e', nx, 0.74, 0.7, 0.5);
        const sm = pAdd(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), '#2f5a2e', 0, 0.64, 0.7, 0.6);
        sm.rotation.z = Math.PI;
        pEyes(0.86, 0.55, 0.12, '#2e4a1e');
        for (const [sx, sy, sz, sr] of [[-0.3, 0.55, -0.15, 0.09], [0.3, 0.5, -0.28, 0.075], [-0.28, 0.38, 0.12, 0.065], [0.31, 0.62, 0.02, 0.06]] as any)
          pAdd(new THREE.SphereGeometry(sr, 12, 10), '#4c9440', sx, sy, sz, 0.8).scale.set(0.45, 1, 1);
        for (const by of [0.3, 0.42]) {
          const band = pAdd(new THREE.TorusGeometry(0.2, 0.016, 6, 20, Math.PI), '#cfe8a8', 0, by, 0.3, 0.85);
          band.rotation.z = Math.PI; band.rotation.x = 0.5; band.scale.set(1, 0.8, 1);
        }
        for (const cx of [-0.27, 0.27]) {
          const cheekLeaf = pAdd(new THREE.SphereGeometry(0.11, 12, 10), '#2f7a3d', cx, 0.8, 0.3, 0.7);
          cheekLeaf.scale.set(0.2, 1, 0.55); cheekLeaf.rotation.z = cx < 0 ? 0.7 : -0.7;
        }
        pAdd(new THREE.ConeGeometry(0.025, 0.07, 8), '#ffffff', 0.055, 0.6, 0.68, 0.4).rotation.x = Math.PI;
        /* leaf crest: three leaves fanning from the head */
        [[0, 1.14, 0.3, 0], [-0.14, 1.08, 0.26, 0.55], [0.14, 1.08, 0.26, -0.55]].forEach(([lx, ly, lz, rz]: any) => {
          const leaf = pAdd(new THREE.SphereGeometry(0.14, 12, 10), '#2f7a3d', lx, ly, lz, 0.7);
          leaf.scale.set(0.55, 1.35, 0.18); leaf.rotation.z = rz; leaf.rotation.x = -0.25;
          const vein = pAdd(new THREE.BoxGeometry(0.016, 0.3, 0.012), '#a8dc8f', lx, ly, lz + 0.028, 0.7);
          vein.rotation.z = rz; vein.rotation.x = -0.25;
        });
        pAdd(new THREE.CylinderGeometry(0.025, 0.035, 0.16, 8), '#2f7a3d', 0, 1.0, 0.3, 0.8);
        /* back plates and tapered tail with leaf tip */
        [0.12, -0.08, -0.28].forEach((pz, i) => {
          const plate = pAdd(new THREE.ConeGeometry(0.11 - i * 0.02, 0.24 - i * 0.03, 8), '#2f7a3d', 0, 0.82 - i * 0.05, pz, 0.75);
          plate.scale.z = 0.45; plate.rotation.x = -0.3;
        });
        const tailG = new THREE.Group(); tailG.position.set(0, 0.42, -0.42); comp.add(tailG);
        [[0.16, 0, 0], [0.12, 0.04, -0.2], [0.08, 0.1, -0.38]].forEach(([r, ty, tz]: any) => {
          const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat('#5da84a', 0.8));
          seg.position.set(0, ty, tz); seg.castShadow = true; tailG.add(seg);
        });
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat('#2f7a3d', 0.7));
        tip.position.set(0, 0.22, -0.5); tip.scale.set(0.55, 1.3, 0.18); tip.rotation.x = -0.6; tailG.add(tip);
        comp.userData.tail = tailG;
        comp.scale.setScalar(1.25); return comp;
      }
      if (petId === 'shellume') {
        /* bubble turtle */
        pAdd(new THREE.SphereGeometry(0.34, 20, 16), '#5fb8d9', 0, 0.36, 0).scale.set(0.95, 0.8, 1.15);
        pAdd(new THREE.SphereGeometry(0.27, 16, 12), '#e3f6fd', 0, 0.28, 0.14).scale.set(0.8, 0.7, 1);
        pLegs('#4aa8cc', '#e3f6fd', 0.2, 0.24, -0.26);
        /* domed shell with rim and spots */
        const shell = pAdd(new THREE.SphereGeometry(0.38, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#2e86c9', 0, 0.42, -0.06, 0.55);
        shell.scale.set(1, 0.95, 1.15);
        const rim = pAdd(new THREE.TorusGeometry(0.38, 0.05, 10, 24), '#e3f6fd', 0, 0.43, -0.06, 0.6);
        rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1.15, 1);
        [[0, 0.79, -0.06], [-0.18, 0.68, 0.1], [0.18, 0.68, 0.1], [-0.16, 0.66, -0.26], [0.16, 0.66, -0.26]].forEach(([sx, sy, sz]: any) => {
          pAdd(new THREE.SphereGeometry(0.075, 12, 10), '#a8dcf7', sx, sy, sz, 0.4).scale.set(1, 0.45, 1);
        });
        [[0, 0.8, -0.06, 0.16], [-0.2, 0.68, 0.12, 0.12], [0.2, 0.68, 0.12, 0.12], [-0.19, 0.66, -0.27, 0.115], [0.19, 0.66, -0.27, 0.115], [0, 0.72, -0.34, 0.11]].forEach(([hx, hy, hz, hr]: any) => {
          const plate = pAdd(new THREE.CylinderGeometry(hr, hr * 1.08, 0.045, 6), '#3d97d4', hx, hy, hz, 0.45);
          plate.rotation.x = (hz + 0.06) * 0.9; plate.rotation.z = -hx * 1.4;
          const dot = pAdd(new THREE.SphereGeometry(hr * 0.38, 10, 8), '#cfeeff', hx, hy + 0.028, hz, 0.35);
          dot.scale.y = 0.4;
        });
        const neckRing = pAdd(new THREE.TorusGeometry(0.17, 0.04, 8, 18), '#e3f6fd', 0, 0.52, 0.36, 0.7);
        neckRing.rotation.x = Math.PI / 2 - 0.5;
        pAdd(new THREE.SphereGeometry(0.24, 20, 16), '#7cc8e8', 0, 0.62, 0.42).scale.set(0.95, 0.92, 0.95);
        for (const fx of [-0.23, 0.23]) {
          const fin = pAdd(new THREE.SphereGeometry(0.11, 12, 10), '#4aa8cc', fx, 0.72, 0.38, 0.7);
          fin.scale.set(0.25, 0.8, 0.6); fin.rotation.z = fx < 0 ? 0.6 : -0.6;
        }
        pAdd(new THREE.SphereGeometry(0.13, 14, 12), '#e3f6fd', 0, 0.54, 0.6).scale.set(0.95, 0.75, 0.9);
        pAdd(new THREE.SphereGeometry(0.035, 10, 8), '#1e5a7a', 0, 0.6, 0.71, 0.35).scale.set(1.15, 0.8, 0.7);
        const tm = pAdd(new THREE.TorusGeometry(0.045, 0.011, 6, 12, Math.PI), '#1e5a7a', 0, 0.52, 0.7, 0.6);
        tm.rotation.z = Math.PI;
        pEyes(0.7, 0.62, 0.11, '#1e4a6a');
        /* bubble crown */
        const bubbleMat = new THREE.MeshStandardMaterial({ color: '#8fd4f7', transparent: true, opacity: 0.78, roughness: 0.1, emissive: '#3a9ad4', emissiveIntensity: 0.25 });
        const bubbles: any[] = [];
        [[0, 0.98, 0.42, 0.14], [-0.17, 0.88, 0.4, 0.095], [0.17, 0.88, 0.4, 0.095], [-0.08, 1.08, 0.36, 0.075], [0.09, 1.06, 0.48, 0.07]].forEach(([bx, by, bz, br]: any) => {
          const bub = new THREE.Mesh(new THREE.SphereGeometry(br, 14, 12), bubbleMat);
          bub.position.set(bx, by, bz); bub.userData.base = 1; comp.add(bub); bubbles.push(bub);
          const shine = new THREE.Mesh(new THREE.SphereGeometry(br * 0.3, 8, 8), mat('#ffffff', 0.2));
          shine.position.set(bx - br * 0.35, by + br * 0.4, bz + br * 0.75); comp.add(shine);
        });
        comp.userData.tailSegs = bubbles;
        const tailT = pAdd(new THREE.ConeGeometry(0.09, 0.3, 10), '#4aa8cc', 0, 0.34, -0.48);
        tailT.rotation.x = Math.PI / 2 + 0.3;
        comp.scale.setScalar(1.25); return comp;
      }
      /* Cindervix, the flame fox */
      const cAdd = (geo: any, color: string, x: number, y: number, z: number, rough = 0.8) => {
        const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; comp.add(m); return m;
      };
      const cBody = cAdd(new THREE.SphereGeometry(0.34, 20, 16), '#f2762e', 0, 0.42, -0.02);
      cBody.scale.set(0.92, 0.88, 1.18);
      cAdd(new THREE.SphereGeometry(0.26, 16, 12), '#ffe3c2', 0, 0.34, 0.16).scale.set(0.78, 0.8, 1);
      const backStripe = cAdd(new THREE.SphereGeometry(0.3, 16, 12), '#d95d1e', 0, 0.56, -0.08);
      backStripe.scale.set(0.55, 0.5, 1.15);
      const compLegs: any[] = [];
      for (const [lx, lz] of [[-0.17, 0.22], [0.17, 0.22], [-0.17, -0.26], [0.17, -0.26]]) {
        const hip = new THREE.Group(); hip.position.set(lx, 0.3, lz); comp.add(hip);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.3, 10), mat('#e86a24', 0.8));
        leg.position.y = -0.15; leg.castShadow = true; hip.add(leg);
        const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat('#e86a24', 0.8));
        thigh.position.y = -0.04; thigh.scale.set(0.9, 1.1, 1); thigh.castShadow = true; hip.add(thigh);
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat('#ffe3c2', 0.8));
        paw.position.set(0, -0.3, 0.03); paw.scale.set(1, 0.65, 1.25); hip.add(paw);
        for (const tx of [-0.045, 0, 0.045]) {
          const toe = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mat('#ffe3c2', 0.75));
          toe.position.set(tx, -0.315, 0.12); toe.scale.set(1, 0.7, 1.2); hip.add(toe);
        }
        compLegs.push(hip);
      }
      comp.userData.legs = compLegs;
      const cHead = cAdd(new THREE.SphereGeometry(0.28, 20, 16), '#f78c3c', 0, 0.72, 0.32);
      cHead.scale.set(0.95, 0.92, 0.95);
      for (const ex of [-0.16, 0.16]) {
        const ear = cAdd(new THREE.ConeGeometry(0.11, 0.4, 8), '#d95d1e', ex, 1.06, 0.26);
        ear.rotation.z = ex < 0 ? 0.18 : -0.18;
        const inner = cAdd(new THREE.ConeGeometry(0.055, 0.24, 8), '#ffb8a8', ex * 0.96, 1.04, 0.32);
        inner.rotation.z = ex < 0 ? 0.18 : -0.18;
        const cheek = cAdd(new THREE.ConeGeometry(0.1, 0.3, 8), '#ffe3c2', ex * 1.65, 0.62, 0.34);
        cheek.rotation.z = ex < 0 ? 1.25 : -1.25;
      }
      for (const ex of [-0.16, 0.16]) {
        const tip = cAdd(new THREE.ConeGeometry(0.05, 0.16, 8), '#5c2e14', ex * 1.13, 1.22, 0.26);
        tip.rotation.z = ex < 0 ? 0.18 : -0.18;
      }
      const mark = cAdd(new THREE.ConeGeometry(0.05, 0.14, 8), '#ffd54d', 0, 0.95, 0.52, 0.5);
      mark.rotation.x = Math.PI;
      for (const [fx, fy] of [[0, 0.48], [-0.1, 0.4], [0.1, 0.4], [0, 0.34]] as any) {
        const fluff = cAdd(new THREE.ConeGeometry(0.085, 0.2, 8), '#ffe3c2', fx, fy, 0.3, 0.9);
        fluff.rotation.x = Math.PI - 0.35;
      }
      const tuft = cAdd(new THREE.ConeGeometry(0.09, 0.26, 8), '#ffb03a', 0, 1.02, 0.38);
      tuft.rotation.x = 0.35;
      cAdd(new THREE.SphereGeometry(0.16, 14, 12), '#ffe3c2', 0, 0.62, 0.56).scale.set(0.95, 0.75, 0.9);
      cAdd(new THREE.SphereGeometry(0.045, 10, 8), '#3a2620', 0, 0.68, 0.7, 0.35).scale.set(1.15, 0.8, 0.7);
      const cMouth = cAdd(new THREE.TorusGeometry(0.045, 0.011, 6, 12, Math.PI), '#9a4a3a', 0, 0.6, 0.69, 0.6);
      cMouth.rotation.z = Math.PI;
      for (const ex of [-0.12, 0.12]) {
        cAdd(new THREE.SphereGeometry(0.058, 12, 10), '#ffffff', ex, 0.8, 0.545, 0.3).scale.set(0.85, 1.15, 0.5);
        cAdd(new THREE.SphereGeometry(0.036, 12, 10), '#7a3410', ex, 0.8, 0.575, 0.25).scale.set(0.85, 1.2, 0.5);
        cAdd(new THREE.SphereGeometry(0.02, 10, 8), '#26221f', ex, 0.8, 0.595, 0.2).scale.set(0.85, 1.2, 0.5);
        cAdd(new THREE.SphereGeometry(0.012, 6, 6), '#ffffff', ex + 0.014, 0.835, 0.61, 0.15);
        cAdd(new THREE.SphereGeometry(0.04, 8, 8), '#f2a08c', ex * 1.8, 0.68, 0.5, 0.8).scale.set(1, 0.65, 0.4);
      }
      /* big curved flame tail, three tapering segments */
      const tailGroup = new THREE.Group(); tailGroup.position.set(0, 0.5, -0.38); comp.add(tailGroup);
      const tailSegs: any[] = [];
      [[0.2, 0, 0, '#e86a24', 0], [0.17, 0.22, -0.14, '#f78c3c', 0], [0.13, 0.46, -0.2, '#ffb03a', 0.5], [0.09, 0.68, -0.18, '#ffd54d', 0.9]].forEach(([r, y, z, col, glow]: any) => {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12),
          glow ? new THREE.MeshStandardMaterial({ color: col, emissive: '#ff9d00', emissiveIntensity: glow }) : mat(col, 0.8));
        seg.position.set(0, y, z); seg.scale.set(0.9, 1.25, 0.9); seg.castShadow = true;
        tailGroup.add(seg); tailSegs.push(seg);
      });
      comp.userData.tail = tailGroup; comp.userData.tailSegs = tailSegs;
      comp.scale.setScalar(1.25); return comp;
      };
      let shownPet = avatarRef.current.pet;
      let comp = makeCompanion(shownPet); scene.add(comp);
      const trailMat = new THREE.MeshStandardMaterial({ color: '#ffd54d', emissive: '#ffd54d', emissiveIntensity: 1.4, transparent: true, opacity: 0.95 });
      const trailSparks = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), trailMat); m.visible = false; scene.add(m); return m; });

      const npcMeshes = NPCS.map((n: any, i: number) => {
        const m = makePerson(['#7a5fa8', '#2e8b7a', '#c9577b', '#1668b8'][i % 4], ['#3a3238', '#e8b13d', '#2e8b7a', '#c9577b'][i % 4], i + 1);
        const marker = new THREE.Group();
        const markMat = new THREE.MeshStandardMaterial({ color: '#ffd54d', emissive: '#ff9d00', emissiveIntensity: 0.65 });
        const markBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 4, 8), markMat);
        markBar.position.y = 0.18; marker.add(markBar);
        const markDot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), markMat);
        markDot.position.y = -0.14; marker.add(markDot);
        marker.position.y = 2.15; m.add(marker); m.userData.marker = marker;
        m.position.set(n.x, 0, n.y); scene.add(m); return m;
      });
      const wanderMeshes = wanderersRef.current.map((w: any, i: number) => {
        const m = makePerson(['#2f7a3d', '#b5651d', '#5b7fb8'][i % 3], ['#6f4e28', '#33415c', '#7a2e3a'][i % 3], i + 7);
        scene.add(m); return m;
      });

      const resize = () => {
        const r = glCanvas.getBoundingClientRect();
        renderer.setSize(Math.max(300, r.width), Math.max(300, r.height), false);
        camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(glCanvas);
      const camPos = new THREE.Vector3(posRef.current.x, 9.5, posRef.current.y + 13.5);
      let last = performance.now(); let shown = false;
      let prevPX = posRef.current.x; let prevPY = posRef.current.y; let walkPhase = 0;
      const daySky = new THREE.Color('#87ceeb'); const nightSky = new THREE.Color('#16233f'); const duskSky = new THREE.Color('#f2a56b');
      const frame3d = (now: number) => {
        if (disposed) return;
        raf = requestAnimationFrame(frame3d);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const p = posRef.current; const f = faceRef.current;
        if (avatarRef.current.girl !== shownGirl) {
          shownGirl = avatarRef.current.girl;
          scene.remove(player);
          player = makePerson('#e4572e', shownGirl ? '#c9577b' : '#1668b8', 0, shownGirl);
          player.scale.setScalar(1.16); scene.add(player);
        }
        if (avatarRef.current.pet !== shownPet) {
          shownPet = avatarRef.current.pet;
          scene.remove(comp);
          comp = makeCompanion(shownPet); scene.add(comp);
        }
        const bob = Math.abs(Math.sin(now / 130)) * 0.05;
        const pSpeed = Math.hypot(p.x - prevPX, p.y - prevPY) / Math.max(dt, 0.001);
        prevPX = p.x; prevPY = p.y;
        walkPhase += dt * (pSpeed > 0.3 ? 11 : 0);
        player.position.set(p.x, pSpeed > 0.3 ? bob : 0, p.y);
        player.rotation.y = Math.atan2(f.x, f.y);
        swingPerson(player, walkPhase, pSpeed > 0.3 ? 0.65 : Math.sin(now / 900) * 0.05);
        const cp = companionPosRef.current;
        comp.position.set(cp.x, Math.abs(Math.sin(now / 110 + 1)) * 0.09, cp.y);
        comp.rotation.y = Math.atan2(f.x, f.y);
        if (comp.userData.legs) comp.userData.legs.forEach((l: any, i: number) => {
          l.rotation.x = pSpeed > 0.3 ? Math.sin(walkPhase * 1.15 + (i % 2) * Math.PI) * 0.7 : 0;
        });
        if (comp.userData.tail) comp.userData.tail.rotation.y = Math.sin(now / 260) * 0.35;
        if (comp.userData.tailSegs) comp.userData.tailSegs.forEach((seg: any, i: number) => {
          const fl = 1 + Math.sin(now / 150 + i * 1.3) * 0.07;
          if (seg.userData.base) seg.scale.setScalar(fl); else seg.scale.set(0.9 * fl, 1.25 * fl, 0.9 * fl);
        });
        const trailDef = cosmeticById(stateRef.current.cosmeticsEquipped.trail);
        trailSparks.forEach((m: any, i: number) => {
          m.visible = !!trailDef;
          if (!trailDef) return;
          trailMat.color.set(trailDef.color); trailMat.emissive.set(trailDef.color);
          const back = 0.35 + i * 0.22; const wob = Math.sin(now / 180 + i * 1.4) * 0.16;
          m.position.set(p.x - f.x * back - f.y * wob, 0.35 + Math.abs(Math.sin(now / 220 + i)) * 0.55, p.y - f.y * back + f.x * wob);
          m.rotation.y = now / 300 + i; m.rotation.x = now / 420 + i;
          const sc = Math.max(0.25, 1 - i * 0.06) * (0.75 + 0.35 * Math.abs(Math.sin(now / 260 + i * 1.7)));
          m.scale.set(sc, sc * 1.7, sc);
        });
        wanderersRef.current.forEach((w: any, i: number) => {
          const m = wanderMeshes[i]; if (!m) return;
          m.position.set(w.x, w.moving ? Math.abs(Math.sin(now / 140 + i)) * 0.04 : 0, w.y);
          m.rotation.y = Math.atan2(w.faceX, w.faceY);
          swingPerson(m, now / 130 + i * 2, w.moving ? 0.55 : Math.sin(now / 1000 + i) * 0.04);
        });
        npcMeshes.forEach((m: any, i: number) => { swingPerson(m, now / 1100 + i * 1.7, 0.06); m.rotation.y = Math.sin(now / 2400 + i * 1.7) * 0.5; if (m.userData.marker) m.userData.marker.position.y = 2.15 + Math.sin(now / 320 + i) * 0.09; });
        waterIM.position.y = Math.sin(now / 900) * 0.02; sparkIM.material.opacity = 0.4 + Math.sin(now / 500) * 0.2;
        camYawRef.current += viewRef.current.x * dt * 2.4;
        camHeightRef.current = Math.max(5, Math.min(15, camHeightRef.current - viewRef.current.y * dt * 7));
        const yaw = camYawRef.current; const camH = camHeightRef.current;
        const camDist = 17.5 - camH * 0.42;
        const target = new THREE.Vector3(p.x + Math.sin(yaw) * camDist, camH, p.y + Math.cos(yaw) * camDist);
        camPos.lerp(target, Math.min(1, dt * 6));
        camera.position.copy(camPos);
        camera.lookAt(p.x - Math.sin(yaw) * 2.8, 0.9, p.y - Math.cos(yaw) * 2.8);
        const mins = clockMinRef.current; const hour = mins / 60;
        const dayF = Math.max(0, Math.min(1, Math.sin(((hour - 6) / 12) * Math.PI)));
        const duskF = Math.max(0, 1 - Math.abs(hour - 18.5) / 1.6) + Math.max(0, 1 - Math.abs(hour - 6.5) / 1.6);
        const sky = nightSky.clone().lerp(daySky, dayF).lerp(duskSky, Math.min(0.55, duskF * 0.55));
        scene.background = sky; (scene.fog as any).color.copy(sky);
        sun.intensity = 0.25 + dayF * 1.75; hemi.intensity = 0.35 + dayF * 0.65;
        sun.position.set(p.x + 14, 20, p.y + 8); sun.target.position.set(p.x, 0, p.y);
        for (const { g, b } of buildingGroups) {
          const cx = b.x + b.w / 2; const cz = b.y + b.h / 2;
          const bx = cx - p.x; const bz = cz - p.y;
          const along = bx * Math.sin(yaw) + bz * Math.cos(yaw);
          const across = bx * Math.cos(yaw) - bz * Math.sin(yaw);
          const blocking = along > 0.5 && along < 11 && Math.abs(across) < b.w / 2 + 2.2;
          const targetO = blocking ? 0.16 : 1;
          g.traverse((o: any) => {
            if (!o.userData.noFade && o.material && typeof o.material.opacity === 'number') {
              o.material.opacity += (targetO - o.material.opacity) * Math.min(1, dt * 7);
              o.castShadow = o.material.opacity > 0.5;
            }
          });
          /* labels fade out when the camera is right on top of them (they'd fill the screen)
             and when far away in the fog */
          const label = g.userData.label;
          if (label) {
            const camD = Math.hypot(cx - camPos.x, 4.35 - camPos.y, cz - camPos.z);
            const near = Math.max(0, Math.min(1, (camD - 5) / 4));
            const far = Math.max(0, Math.min(1, (46 - camD) / 10));
            label.material.opacity = near * far;
            label.visible = label.material.opacity > 0.02;
          }
        }
        waterIM.position.y = Math.sin(now / 650) * 0.035;
        for (const cg of clouds) { cg.position.x += dt * 0.55; if (cg.position.x > MAP_W + 8) cg.position.x = -8; }
        renderer.render(scene, camera);
        if (!shown) {
          shown = true; glCanvas.style.opacity = '1';
          if (canvasRef.current) canvasRef.current.style.opacity = '0';
        }
      };
      raf = requestAnimationFrame(frame3d);
      (glCanvas as any).__cleanup3d = () => { ro.disconnect(); };
    })();
    return () => {
      disposed = true; cancelAnimationFrame(raf);
      if ((glCanvas as any).__cleanup3d) (glCanvas as any).__cleanup3d();
      if (renderer) renderer.dispose();
      glCanvas.style.opacity = '0';
      if (canvasRef.current) canvasRef.current.style.opacity = '1';
    };
  }, [started]);

  /* keyboard */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      keysRef.current.add(k);
      if (!started) return;
      if (currentEvo) {
        if (k === 'b') cancelEvolution();
        else if ((evoPhase === 'reveal' || evoPhase === 'cancelled') && (k === 'e' || k === ' ' || k === 'enter')) finishEvolutionStep();
        return;
      }
      if (k === 'escape') {
        if (checkout && checkout.stage !== 'processing') setCheckout(null);
        else if (pendingSpend) setPendingSpend(null);
        else if (insufficient) setInsufficient(null);
        else if (storeOpen) setStoreOpen(false);
        else { setPanel(null); setDialogue(null); setShrinePopup(null); }
        return;
      }
      if (k === 'g' && !battle) { if (storeOpen) setStoreOpen(false); else openStore(); return; }
      if (k === 'p') { setPanel((cur) => (cur === 'party' ? null : 'party')); return; }
      if (k === 'b') { setPanel((cur) => (cur === 'bag' ? null : 'bag')); return; }
      if (k === 'm') { setPanel((cur) => (cur === 'map' ? null : 'map')); return; }
      if (k === 'k') { setPanel((cur) => (cur === 'dex' ? null : 'dex')); return; }
      if (k === 'e' || k === ' ') interact();
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const blur = () => keysRef.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  });

  /* ---------- canvas world ---------- */
  useEffect(() => {
    if (!started || battle) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    const frozen = () => !!dialogue || !!panel || !!currentEvo || !!shrinePopup || storeOpen;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(300, Math.round(r.width * dpr));
      canvas.height = Math.max(300, Math.round(r.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const pseudo = (x: number, y: number, n: number) => {
      const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
      return v - Math.floor(v);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const W = canvas.width; const H = canvas.height;
      const TILE = Math.max(46, Math.min(88, W / 13.5));
      const YS = 0.74;
      const pos = posRef.current;

      /* movement (keyboard + analog joystick) */
      let mx = 0; let my = 0;
      if (!frozen()) {
        const k = keysRef.current;
        if (k.has('a') || k.has('arrowleft')) mx -= 1;
        if (k.has('d') || k.has('arrowright')) mx += 1;
        if (k.has('w') || k.has('arrowup')) my -= 1;
        if (k.has('s') || k.has('arrowdown')) my += 1;
        mx += joyRef.current.x; my += joyRef.current.y;
        /* rotate input into camera space so up always walks away from camera */
        const cy = Math.cos(camYawRef.current); const sy = Math.sin(camYawRef.current);
        const ix = mx; const iy = my;
        mx = ix * cy + iy * sy; my = -ix * sy + iy * cy;
      }
      const rawMag = Math.hypot(mx, my);
      const moving = rawMag > 0.08;
      if (moving) {
        const mag = Math.min(1, rawMag);
        mx /= rawMag; my /= rawMag;
        faceRef.current = { x: mx, y: my };
        const speed = 4.4 * mag;
        const nx = pos.x + mx * speed * dt;
        const ny = pos.y + my * speed * dt;
        if (!collides(nx, pos.y)) pos.x = nx;
        if (!collides(pos.x, ny)) pos.y = ny;
        pos.x = Math.max(1.3, Math.min(MAP_W - 1.3, pos.x));
        pos.y = Math.max(1.3, Math.min(MAP_H - 1.3, pos.y));

        const zone = zoneAt(pos.x, pos.y);
        if (zone !== zoneRef.current) {
          zoneRef.current = zone; setLocation(zone); showToast(zone); markVisited(zone); trackDailyZone(zone);
        }
        const tileKey = `${Math.floor(pos.x)},${Math.floor(pos.y)}`;
        if (tileKey !== lastTileRef.current) {
          lastTileRef.current = tileKey;
          if (tileAt(Math.floor(pos.x), Math.floor(pos.y)) === ',' && Math.random() < 0.16) {
            startWild();
            return;
          }
        }
        /* Nearby trainer: show a non-blocking battle prompt only.
           Movement stays free, walking away dismisses it. */
        const trainer = NPCS.find((n) => n.kind === 'trainer' && !stateRef.current.flags[`trainer_${n.id}`]
          && Math.hypot(n.x - pos.x, n.y - pos.y) < 2.6);
        const tid = trainer ? trainer.id : null;
        if (tid !== nearbyTrainerRef.current) { nearbyTrainerRef.current = tid; setNearbyTrainerId(tid); }
      }

      /* wanderers */
      for (const w of wanderersRef.current) {
        if (!frozen()) {
          if (w.pause > 0) { w.pause -= dt; w.moving = false; }
          else {
            const [tx, ty] = w.route[w.wp];
            const dx = tx - w.x; const dy = ty - w.y;
            const d = Math.hypot(dx, dy);
            if (d < 0.12) { w.wp = (w.wp + 1) % w.route.length; w.pause = 1 + Math.random() * 2.5; w.moving = false; }
            else {
              w.moving = true;
              w.faceX = dx / d; w.faceY = dy / d;
              w.x += (dx / d) * 1.7 * dt;
              w.y += (dy / d) * 1.7 * dt;
            }
          }
          if (w.companion) {
            const gx = w.x - w.faceX * 0.85; const gy = w.y - w.faceY * 0.85 + 0.15;
            w.cx += (gx - w.cx) * Math.min(1, dt * 3.2);
            w.cy += (gy - w.cy) * Math.min(1, dt * 3.2);
          }
        }
      }

      /* lead monster trails behind the player */
      {
        const cp = companionPosRef.current;
        const tx = pos.x - faceRef.current.x * 1.15 + faceRef.current.y * 0.55;
        const ty = pos.y - faceRef.current.y * 1.15 - faceRef.current.x * 0.55 + 0.18;
        if (Math.hypot(tx - cp.x, ty - cp.y) > 5) { cp.x = tx; cp.y = ty; }
        else {
          cp.x += (tx - cp.x) * Math.min(1, dt * 3.4);
          cp.y += (ty - cp.y) * Math.min(1, dt * 3.4);
        }
      }

      /* clock */
      clockAccRef.current += dt;
      if (clockAccRef.current >= 1) {
        clockAccRef.current = 0;
        clockMinRef.current = (clockMinRef.current + 1) % (24 * 60);
        const hh = String(Math.floor(clockMinRef.current / 60)).padStart(2, '0');
        const mm = String(clockMinRef.current % 60).padStart(2, '0');
        setClock(`${hh}:${mm}`);
      }

      /* interact prompt */
      const it = frozen() ? null : findInteractable();
      const key = it ? it.key : '';
      if (key !== promptKeyRef.current) {
        promptKeyRef.current = key;
        setPrompt(it ? it.label : '');
      }

      /* camera */
      const vw = W / TILE; const vh = H / (TILE * YS);
      const camX = Math.max(-1.5, Math.min(MAP_W - vw + 1.5, pos.x - vw / 2));
      const camY = Math.max(-1.5, Math.min(MAP_H - vh + 1.5, pos.y - vh / 2));
      const sx = (wx: number) => (wx - camX) * TILE;
      const sy = (wy: number) => (wy - camY) * TILE * YS;

      /* sky + distant hills at edges */
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#5db9f2'); sky.addColorStop(0.5, '#a8dcf7'); sky.addColorStop(1, '#7cc463');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 4; i++) {
        const cxp = ((i * 0.27 + 0.08 + Math.sin(t * 0.05 + i) * 0.01) * W);
        const cyp = H * (0.05 + (i % 2) * 0.05);
        ctx.beginPath();
        ctx.ellipse(cxp, cyp, TILE * 0.9, TILE * 0.26, 0, 0, 7);
        ctx.ellipse(cxp + TILE * 0.55, cyp + 4, TILE * 0.65, TILE * 0.2, 0, 0, 7);
        ctx.fill();
      }

      /* ground */
      const x0 = Math.floor(camX) - 1; const x1 = Math.ceil(camX + vw) + 1;
      const y0 = Math.floor(camY) - 1; const y1 = Math.ceil(camY + vh) + 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const X = sx(x); const Y = sy(y); const th = TILE * YS;
          const tile = tileAt(x, y);
          const outside = x < 0 || y < 0 || x >= MAP_W || y >= MAP_H;
          if (tile === 'W' && !outside) {
            const grad = ctx.createLinearGradient(X, Y, X, Y + th);
            grad.addColorStop(0, '#5db9e8'); grad.addColorStop(1, '#2e86c9');
            ctx.fillStyle = grad; ctx.fillRect(X, Y, TILE + 1, th + 1);
            ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
            const off = Math.sin(t * 1.6 + x * 1.3 + y) * 4;
            ctx.beginPath(); ctx.moveTo(X + 8 + off, Y + th * 0.35);
            ctx.quadraticCurveTo(X + TILE * 0.4 + off, Y + th * 0.35 - 4, X + TILE * 0.65 + off, Y + th * 0.35); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(X + 14 - off, Y + th * 0.72);
            ctx.quadraticCurveTo(X + TILE * 0.5 - off, Y + th * 0.72 - 4, X + TILE * 0.8 - off, Y + th * 0.72); ctx.stroke();
            if (pseudo(x, y, 5) > 0.6) {
              ctx.fillStyle = '#3f9e4d';
              ctx.beginPath(); ctx.ellipse(X + TILE * 0.7, Y + th * 0.55, 9, 5, 0.4, 0, 7); ctx.fill();
              ctx.fillStyle = '#f29bb4'; ctx.beginPath(); ctx.arc(X + TILE * 0.7, Y + th * 0.5, 3.4, 0, 7); ctx.fill();
            }
            /* sun sparkle + foamy shore where water meets land */
            if (pseudo(x, y, 9) > 0.55) {
              const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.4 + x * 2.1 + y * 1.3));
              ctx.fillStyle = `rgba(255,255,255,${0.75 * tw})`;
              const pxp = X + pseudo(x, y, 12) * TILE; const pyp = Y + pseudo(y, x, 12) * th;
              ctx.beginPath();
              ctx.moveTo(pxp, pyp - 5); ctx.lineTo(pxp + 2, pyp - 1.5); ctx.lineTo(pxp + 6, pyp);
              ctx.lineTo(pxp + 2, pyp + 1.5); ctx.lineTo(pxp, pyp + 5); ctx.lineTo(pxp - 2, pyp + 1.5);
              ctx.lineTo(pxp - 6, pyp); ctx.lineTo(pxp - 2, pyp - 1.5); ctx.closePath(); ctx.fill();
            }
            ctx.fillStyle = 'rgba(240,220,171,.95)';
            if (!['W', 'B'].includes(tileAt(x, y - 1))) ctx.fillRect(X, Y, TILE + 1, 5);
            if (!['W', 'B'].includes(tileAt(x, y + 1))) ctx.fillRect(X, Y + th - 5, TILE + 1, 5);
            if (!['W', 'B'].includes(tileAt(x - 1, y))) ctx.fillRect(X, Y, 5, th + 1);
            if (!['W', 'B'].includes(tileAt(x + 1, y))) ctx.fillRect(X + TILE - 4, Y, 5, th + 1);
            ctx.fillStyle = 'rgba(255,255,255,.8)';
            if (!['W', 'B'].includes(tileAt(x, y - 1))) ctx.fillRect(X, Y + 5, TILE + 1, 2.5);
            if (!['W', 'B'].includes(tileAt(x, y + 1))) ctx.fillRect(X, Y + th - 8, TILE + 1, 2.5);
            continue;
          }
          if (tile === 'B' && !outside) {
            /* wooden bridge over water */
            const grad = ctx.createLinearGradient(X, Y, X, Y + th);
            grad.addColorStop(0, '#5db9e8'); grad.addColorStop(1, '#2e86c9');
            ctx.fillStyle = grad; ctx.fillRect(X, Y, TILE + 1, th + 1);
            ctx.fillStyle = '#a97c50'; ctx.fillRect(X, Y + th * 0.08, TILE + 1, th * 0.84);
            ctx.fillStyle = '#c99a5e'; ctx.fillRect(X, Y + th * 0.08, TILE + 1, th * 0.3);
            ctx.strokeStyle = 'rgba(90,58,28,.65)'; ctx.lineWidth = 2;
            for (let i = 0; i <= 2; i++) {
              ctx.beginPath(); ctx.moveTo(X + (TILE / 2) * i, Y + th * 0.08);
              ctx.lineTo(X + (TILE / 2) * i, Y + th * 0.92); ctx.stroke();
            }
            ctx.fillStyle = 'rgba(10,50,80,.35)';
            ctx.fillRect(X, Y + th * 0.94, TILE + 1, th * 0.06);
            ctx.fillStyle = '#7a5230';
            ctx.fillRect(X, Y + th * 0.04, TILE + 1, 3.5);
            ctx.fillRect(X, Y + th * 0.92, TILE + 1, 3.5);
            /* raised rails with posts (only where the bridge edge is open) */
            ctx.fillStyle = '#8a6238';
            if (tileAt(x, y - 1) !== 'B') {
              ctx.fillRect(X, Y - 7, TILE + 1, 4);
              ctx.fillRect(X + 3, Y - 7, 4.5, 11);
              ctx.fillRect(X + TILE - 8, Y - 7, 4.5, 11);
            }
            if (tileAt(x, y + 1) !== 'B') {
              ctx.fillRect(X, Y + th - 1, TILE + 1, 4.5);
              ctx.fillStyle = '#6f4e28';
              ctx.fillRect(X + 3, Y + th - 8, 4.5, 12);
              ctx.fillRect(X + TILE - 8, Y + th - 8, 4.5, 12);
            }
            continue;
          }
          /* building/sign/fence/tree tiles have no ground texture of their own:
             paint the biome ground underneath instead of default green */
          const gt = (tile === 'H' || tile === 'S' || tile === '#' || tile === 'T')
            ? ({ 'Frostpeak Village': 'n', 'Crystalford': 'c', 'Dunehaven': 's', 'Coral Bay Town': 's', 'Mirrorport': 's', 'Stormreach Town': 'r', 'Verdant Hollow': 'f', 'Whisperwood Forest': 'f', 'Emberfall Basin': 'r', 'Cinder Hills': 'r', 'Summit Gym Grounds': 'r' } as Record<string, string>)[zoneAt(x, y)] || '.'
            : tile;
          const base = outside ? '#4c8a3f'
            : gt === 'f' ? ((x + y) % 2 === 0 ? '#5da34a' : '#579b44')
            : (gt === 'r' || gt === 'R' || gt === 'M') ? ((x + y) % 2 === 0 ? '#c2a878' : '#b89e6e')
            : gt === 's' || gt === 'd' ? ((x + y) % 2 === 0 ? '#f0dcab' : '#ead29e')
            : gt === 'n' ? '#eef6fd'
            : gt === 'c' ? '#d8cfee'
            : gt === 'l' ? '#3a3238'
            : (x + y) % 2 === 0 ? '#82c95e' : '#7ac256';
          ctx.fillStyle = base; ctx.fillRect(X, Y, TILE + 1, th + 1);
          if (!outside && TILE_TEXTURE[gt]) {
            const [tSheet, tCol, tRow] = TILE_TEXTURE[gt];
            const tImg = TERRAIN_IMGS[tSheet];
            if (tImg && tImg.complete && tImg.naturalWidth) {
              const qw = tImg.naturalWidth / 2; const qh = tImg.naturalHeight / 2;
              const win = qw * 0.42;
              const ox = tCol * qw + pseudo(x, y, 31) * (qw - win);
              const oy = tRow * qh + pseudo(x, y, 47) * (qh - win);
              ctx.save();
              ctx.globalAlpha = 0.95;
              ctx.drawImage(tImg, ox, oy, win, win * 0.74, X, Y, TILE + 1, th + 1);
              ctx.restore();
            }
          }
          if ((tile === '=' || tile === 'P') && !outside) {
            ctx.fillStyle = tile === 'P' ? 'rgba(90,58,28,.55)' : 'rgba(120,90,50,.5)';
            if (tileAt(x, y - 1) !== tile) ctx.fillRect(X, Y, TILE + 1, 3);
            if (tileAt(x, y + 1) !== tile) ctx.fillRect(X, Y + th - 3, TILE + 1, 3);
            if (tileAt(x - 1, y) !== tile) ctx.fillRect(X, Y, 3, th + 1);
            if (tileAt(x + 1, y) !== tile) ctx.fillRect(X + TILE - 3, Y, 3, th + 1);
          }
          if (tile === '=' && !outside) {
            /* raised stone-slab path: top face, bevelled slab joints, dirt border */
            ctx.fillStyle = 'rgba(160,128,74,.18)'; ctx.fillRect(X, Y, TILE + 1, th + 1);
            const slab = ctx.createLinearGradient(X, Y, X + TILE, Y + th);
            slab.addColorStop(0, '#f4e3b8'); slab.addColorStop(0.55, '#ecd9ac'); slab.addColorStop(1, '#dcc084');
            ctx.fillStyle = 'rgba(244,227,184,.14)'; ctx.fillRect(X + 3, Y + 3, TILE - 5, th - 5);
            ctx.strokeStyle = 'rgba(120,90,50,.28)'; ctx.lineWidth = 1.8;
            ctx.strokeRect(X + 3, Y + 3, TILE - 6, th - 6);
            ctx.beginPath(); ctx.moveTo(X + TILE / 2, Y + 3); ctx.lineTo(X + TILE / 2, Y + th - 3); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(X + 3, Y + th / 2); ctx.lineTo(X + TILE - 3, Y + th / 2); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.5)';
            ctx.fillRect(X + 3, Y + 3, TILE - 6, 2.5); ctx.fillRect(X + 3, Y + 3, 2.5, th - 6);
            ctx.fillStyle = 'rgba(120,90,45,.35)';
            ctx.fillRect(X + 3, Y + th - 6, TILE - 6, 3); ctx.fillRect(X + TILE - 6, Y + 3, 3, th - 6);
            if (pseudo(x, y, 17) > 0.6) {
              ctx.strokeStyle = 'rgba(140,110,60,.5)'; ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.moveTo(X + TILE * 0.2, Y + th * 0.75);
              ctx.lineTo(X + TILE * 0.38, Y + th * 0.55); ctx.lineTo(X + TILE * 0.34, Y + th * 0.36);
              ctx.stroke();
            }
          } else if (tile === ',' && !outside) {
            const spawnPal = (x >= 145 && y < 45) ? ['#e8f4fc', '#bcd9ee', '#ffffff', '#9fc6e4', '#d6ecfa', '#ffffff']
              : (x >= 140 && y >= 40 && y < 85) ? ['#d9c8f2', '#a98fd6', '#e6dcff', '#8fd8f2', '#c4aef0', '#bff0ff']
              : (x >= 110 && x < 162 && y >= 70) ? ['#f2dfae', '#dfc184', '#3fae9c', '#e8d193', '#7cc4ae', '#fff3cf']
              : (x >= 75 && x < 125 && y >= 88) ? ['#f0d79a', '#dcb96e', '#c9a13f', '#e8cd85', '#a97c2e', '#ffe9a8']
              : (x >= 115 && y < 48) ? ['#9aa7b4', '#6e7d8c', '#c7d6e2', '#7e93a6', '#e2eef7', '#ffffff']
              : (x < 56 && y < 52) ? ['#4c8a3f', '#2f6128', '#7cc463', '#3d7a34', '#a8e063', '#d8ffb0']
              : (x >= 56 && y < 72) ? ['#7fc4a8', '#4c9478', '#b8ecd8', '#5da88c', '#e0fff2', '#ffffff']
              : (x >= 112 && y >= 72) ? ['#c98a5a', '#9c5f38', '#ffb36b', '#d98a4a', '#8a4a28', '#ffd54d']
              : ['#6db856', '#4c8a3f', '#2f6e2a', '#3d7a34', '#7cc463', '#ffffdc'];
            const gg = ctx.createLinearGradient(X, Y, X, Y + th);
            gg.addColorStop(0, spawnPal[0]); gg.addColorStop(1, spawnPal[1]);
            ctx.fillStyle = gg; ctx.fillRect(X, Y, TILE + 1, th + 1);
            ctx.lineCap = 'round';
            /* blades part around the player as they wade through */
            const pdx = (x + 0.5) - pos.x; const pdy = (y + 0.5) - pos.y;
            const pDist = Math.hypot(pdx, pdy);
            const part = pDist < 1.35 ? (1.35 - pDist) * 16 : 0;
            const partX = pDist > 0.01 ? (pdx / pDist) * part : 0;
            for (let i = 0; i < 11; i++) {
              const bx = X + 4 + pseudo(x, y, i) * (TILE - 8);
              const by = Y + th - 1 - pseudo(y, x, i + 3) * th * 0.35;
              const sway = Math.sin(t * 2.2 + x * 2 + y + i) * 3.5;
              const hgt = th * (0.55 + pseudo(x, y, i + 6) * 0.45);
              ctx.strokeStyle = i % 3 === 0 ? spawnPal[2] : i % 2 ? spawnPal[3] : spawnPal[4];
              ctx.lineWidth = 3.4;
              ctx.beginPath(); ctx.moveTo(bx, by);
              ctx.quadraticCurveTo(bx - 3 + partX * 0.4, by - hgt * 0.55,
                bx - 5 + sway + partX + pseudo(y, x, i) * 10, by - hgt);
              ctx.stroke();
              ctx.fillStyle = spawnPal[5];
              if (i % 3 === 0) { ctx.beginPath(); ctx.arc(bx + 2, by - hgt - 2, 2.1, 0, 7); ctx.fill(); }
              ctx.strokeStyle = 'rgba(255,255,220,.35)'; ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(bx + 1, by - 2);
              ctx.quadraticCurveTo(bx - 2 + partX * 0.4, by - hgt * 0.55, bx - 4 + sway + partX + pseudo(y, x, i) * 10, by - hgt + 2);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = 'rgba(255,255,255,.10)';
            for (let i = 0; i < 3; i++) {
              ctx.fillRect(X + pseudo(x, y, i) * TILE, Y + pseudo(y, x, i) * th, 5, 2.4);
            }
            ctx.strokeStyle = 'rgba(61,122,52,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
            for (let i = 0; i < 3; i++) {
              const bx = X + 7 + pseudo(x, y, i + 6) * (TILE - 14);
              const by = Y + th - 4 - pseudo(y, x, i + 6) * th * 0.5;
              ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 2.5, by - 7);
              ctx.moveTo(bx + 3, by); ctx.lineTo(bx + 5.5, by - 7); ctx.stroke();
            }
          }
          /* 3D tile bevel: sunlit top/left edge, shaded bottom/right edge.
             Stronger where a raised tile (road/grass/rock) meets lower ground. */
          if (!outside) {
            const raised = tile === '=' || tile === 'P' || tile === ',';
            ctx.fillStyle = raised ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.16)';
            ctx.fillRect(X, Y, TILE + 1, raised ? 3.5 : 2);
            ctx.fillRect(X, Y, raised ? 3.5 : 2, th + 1);
            ctx.fillStyle = raised ? 'rgba(30,60,25,.34)' : 'rgba(30,60,25,.16)';
            ctx.fillRect(X, Y + th - (raised ? 4.5 : 2.5), TILE + 1, raised ? 4.5 : 2.5);
            ctx.fillRect(X + TILE - (raised ? 3.5 : 2), Y, raised ? 3.5 : 2, th + 1);
            if (tile === 'r' || tile === 's' || tile === 'f') {
              ctx.fillStyle = 'rgba(90,65,35,.28)';
              for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.ellipse(X + pseudo(x, y, i + 14) * TILE, Y + pseudo(y, x, i + 14) * th, 3.6, 2, 0.4, 0, 7);
                ctx.fill();
              }
            }
          }
          if (tile === 'F' && !outside) {
            const cols = ['#f29bb4', '#f2b33d', '#ffffff', '#e77fa2'];
            for (let i = 0; i < 5; i++) {
              const fx = X + 8 + pseudo(x, y, i) * (TILE - 16);
              const fy = Y + 8 + pseudo(y, x, i) * (th - 14);
              ctx.fillStyle = cols[(x + y + i) % 4];
              for (let p = 0; p < 4; p++) { ctx.beginPath(); ctx.arc(fx + Math.cos(p * 1.57) * 3.6, fy + Math.sin(p * 1.57) * 3.6, 3.1, 0, 7); ctx.fill(); }
              ctx.fillStyle = '#f2b33d'; ctx.beginPath(); ctx.arc(fx, fy, 2.3, 0, 7); ctx.fill();
            }
          }
        }
      }
      /* plaza paving + fountain base */
      ctx.fillStyle = 'rgba(236,217,172,.9)';
      ctx.beginPath(); ctx.ellipse(sx(FOUNTAIN.x), sy(FOUNTAIN.y), TILE * 2.1, TILE * 2.1 * YS, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(160,128,74,.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(sx(FOUNTAIN.x), sy(FOUNTAIN.y), TILE * 1.55, TILE * 1.55 * YS, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(sx(FOUNTAIN.x), sy(FOUNTAIN.y), TILE * 2.1, TILE * 2.1 * YS, 0, 0, 7); ctx.stroke();

      /* ---- drawable objects sorted by depth ---- */
      type Obj = { depth: number; draw: () => void };
      const objs: Obj[] = [];
      /* viewport culling: only objects near the camera are queued/drawn */
      const visible = (wx: number, wy: number, margin = 3) =>
        wx > camX - margin && wx < camX + vw + margin && wy > camY - margin && wy < camY + vh + margin;
      const shadow = (wx: number, wy: number, rx: number) => {
        ctx.fillStyle = 'rgba(20,50,25,.28)';
        ctx.beginPath(); ctx.ellipse(sx(wx) + rx * 0.25, sy(wy), rx, rx * 0.34, 0, 0, 7); ctx.fill();
      };
      const nameplate = (wx: number, wy: number, hPx: number, name: string, level: number | null, color: string) => {
        const label = level ? `${name}  Lv${level}` : name;
        ctx.font = `800 ${Math.max(11, TILE * 0.24)}px Nunito, sans-serif`;
        const w = ctx.measureText(label).width + 14;
        const cxp = sx(wx); const top = sy(wy) - hPx;
        ctx.fillStyle = 'rgba(10,24,34,.55)';
        ctx.beginPath(); ctx.roundRect(cxp - w / 2, top - 11, w, 21, 10); ctx.fill();
        ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, cxp, top);
      };
      const drawPerson = (wx: number, wy: number, body: string, hair: string, fx: number, fy: number, isMoving: boolean, isPlayer: boolean, phase: number) => {
        const X = sx(wx); const Y = sy(wy);
        const s = TILE / 56;
        const bob = isMoving ? Math.abs(Math.sin(t * 11 + phase)) * 4.5 * s : Math.sin(t * 2 + phase) * 1.2 * s;
        const swing = isMoving ? Math.sin(t * 11 + phase) * 7 * s : 0;
        shadow(wx, wy + 0.06, 15 * s);
        ctx.save();
        ctx.translate(X, Y - bob);
        ctx.scale(s, s);
        /* legs */
        ctx.fillStyle = '#33415c';
        ctx.beginPath(); ctx.roundRect(-11 + swing * 0.7, -17, 8.5, 16, 3.5); ctx.fill();
        ctx.beginPath(); ctx.roundRect(2.5 - swing * 0.7, -17, 8.5, 16, 3.5); ctx.fill();
        ctx.fillStyle = '#f4f4f4';
        ctx.beginPath(); ctx.roundRect(-12 + swing * 0.7, -4, 10.5, 4.5, 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(1.5 - swing * 0.7, -4, 10.5, 4.5, 2); ctx.fill();
        /* arms */
        ctx.fillStyle = body;
        ctx.beginPath(); ctx.roundRect(-19, -38 - swing * 0.5, 7.5, 19, 3.5); ctx.fill();
        ctx.beginPath(); ctx.roundRect(11.5, -38 + swing * 0.5, 7.5, 19, 3.5); ctx.fill();
        ctx.fillStyle = '#f6c89f';
        ctx.beginPath(); ctx.arc(-15.2, -18 - swing * 0.5, 3.8, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(15.2, -18 + swing * 0.5, 3.8, 0, 7); ctx.fill();
        /* torso with shading */
        const grad = ctx.createLinearGradient(-14, 0, 14, 0);
        grad.addColorStop(0, body); grad.addColorStop(0.55, body); grad.addColorStop(1, 'rgba(0,0,0,.28)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.roundRect(-14, -42, 28, 27, 8); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.roundRect(-14, -42, 28, 6, 3); ctx.fill();
        if (isPlayer) {
          ctx.fillStyle = '#f2b33d';
          ctx.beginPath(); ctx.roundRect(9, -40, 9, 15, 3); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
        }
        /* head */
        const headGrad = ctx.createRadialGradient(-5, -58, 4, 0, -52, 17);
        headGrad.addColorStop(0, '#ffe0bd'); headGrad.addColorStop(1, '#f0b984');
        ctx.fillStyle = headGrad;
        ctx.beginPath(); ctx.arc(0, -52, 14.5, 0, 7); ctx.fill();
        /* hair / cap */
        ctx.fillStyle = hair;
        ctx.beginPath(); ctx.arc(0, -55, 14.8, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx * 6, -57 + (fy > 0.4 ? 3.5 : fy < -0.4 ? -2 : 0.5), 14.5, 6.5, 0, 0, 7); ctx.fill();
        if (isPlayer) {
          ctx.fillStyle = '#0e7c86';
          ctx.beginPath(); ctx.ellipse(fx * 11, -56 + fy * 4, 10, 3.6, fx * 0.25, 0, 7); ctx.fill();
        }
        /* face */
        if (fy > -0.55) {
          ctx.fillStyle = '#24312b';
          const ex = fx * 4;
          ctx.beginPath(); ctx.arc(-5 + ex, -50 + fy * 1.6, 1.9, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(5 + ex, -50 + fy * 1.6, 1.9, 0, 7); ctx.fill();
          ctx.strokeStyle = '#b96a45'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(ex, -45.5 + fy * 1.6, 3.6, 0.25, Math.PI - 0.25); ctx.stroke();
          ctx.fillStyle = 'rgba(242,155,180,.65)';
          ctx.beginPath(); ctx.arc(-9 + ex, -46, 3, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(9 + ex, -46, 3, 0, 7); ctx.fill();
        }
        ctx.restore();
        return 72 * s;
      };
      const drawCompanion = (wx: number, wy: number, speciesId: string, scale = 1, rarity?: RarityTier, shiny = false) => {
        const sp = SPECIES[resolveSpeciesId(speciesId)];
        const X = sx(wx); const Y = sy(wy);
        const s = TILE / 56;
        const bob = Math.abs(Math.sin(t * 8 + wx)) * 5 * s;
        shadow(wx, wy + 0.05, 17 * s * scale);
        /* rarity glow + orbiting sparkles: cyan-white for stage 2,
           golden for final forms */
        const rare = rarity === 'stage2' || rarity === 'final' || rarity === 'legendary' || !!sp.legendary || shiny;
        const sparkleColor = rarity === 'stage2' && !shiny ? '#a8ecff' : '#ffd54d';
        if (rare) {
          const pulse = 0.75 + Math.sin(t * 3.2 + wx) * 0.25;
          const glow = ctx.createRadialGradient(X, Y - TILE * 0.55, 2, X, Y - TILE * 0.55, TILE * 0.95 * pulse);
          glow.addColorStop(0, rarity === 'stage2' && !shiny ? 'rgba(140,225,255,.42)' : 'rgba(255,213,77,.55)');
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(X, Y - TILE * 0.55, TILE * 0.95 * pulse, 0, 7); ctx.fill();
        }
        const drawSparkles = () => {
          if (!rare) return;
          ctx.fillStyle = sparkleColor;
          for (let i = 0; i < 5; i++) {
            const ang = t * 2.1 + (i / 5) * Math.PI * 2 + wx;
            const pxp = X + Math.cos(ang) * TILE * 0.52;
            const pyp = Y - TILE * 0.55 + Math.sin(ang) * TILE * 0.42;
            const r = (rarity === 'stage2' && !shiny ? 5 : 6.5) * s * (0.7 + 0.5 * Math.abs(Math.sin(t * 3 + i * 1.7)));
            ctx.beginPath();
            ctx.moveTo(pxp, pyp - r); ctx.lineTo(pxp + r * 0.32, pyp - r * 0.32);
            ctx.lineTo(pxp + r, pyp); ctx.lineTo(pxp + r * 0.32, pyp + r * 0.32);
            ctx.lineTo(pxp, pyp + r); ctx.lineTo(pxp - r * 0.32, pyp + r * 0.32);
            ctx.lineTo(pxp - r, pyp); ctx.lineTo(pxp - r * 0.32, pyp - r * 0.32);
            ctx.closePath(); ctx.fill();
          }
        };
        /* sliced sprite-sheet quadrant (source rect = quarter of sheet) */
        const sheetImg = SPRITE_IMGS[sp.sheet];
        if (sheetImg && sheetImg.complete && sheetImg.naturalWidth > 0) {
          const qw = sheetImg.naturalWidth / 2; const qh = sheetImg.naturalHeight / 2;
          const crop = sp.crop ?? { x: 0, y: 0, w: 1, h: 1 };
          const size = TILE * 1.28 * scale * (sp.scale ?? 1);
          const drawH = size * crop.h;
          /* Shiny: same hue shift as DOM sprites, scoped by save/restore
             so the filter never leaks into other drawing. */
          if (shiny) { ctx.save(); ctx.filter = shinyFilter(sp.id); }
          ctx.drawImage(sheetImg, (sp.col + crop.x) * qw, (sp.row + crop.y) * qh, crop.w * qw, crop.h * qh,
            X - (size * crop.w) / 2, Y - drawH + 6 * s - bob, size * crop.w, drawH);
          if (shiny) ctx.restore();
          drawSparkles();
          return;
        }
        ctx.save(); ctx.translate(X, Y - bob); ctx.scale(s, s);
        if (shiny) ctx.filter = shinyFilter(sp.id);
        ctx.strokeStyle = sp.accent; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(12, -12); ctx.quadraticCurveTo(24, -16, 22, -28); ctx.stroke();
        const grad = ctx.createRadialGradient(-5, -26, 4, 0, -16, 20);
        grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, sp.body); grad.addColorStop(1, sp.accent);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.ellipse(0, -15, 16, 14, 0, 0, 7); ctx.fill();
        ctx.fillStyle = sp.belly;
        ctx.beginPath(); ctx.ellipse(0, -10, 9, 7.5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = sp.accent;
        ctx.beginPath(); ctx.moveTo(-11, -26); ctx.lineTo(-14, -38); ctx.lineTo(-4, -30); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(11, -26); ctx.lineTo(14, -38); ctx.lineTo(4, -30); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#24312b';
        ctx.beginPath(); ctx.arc(-5, -19, 2.1, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(5, -19, 2.1, 0, 7); ctx.fill();
        ctx.restore();
        drawSparkles();
      };

      const drawProp = (sheet: number, col: number, row: number, cx: number, baseY: number, w: number) => {
        const img = PROP_IMGS[sheet];
        if (!img || !img.complete || !img.naturalWidth) return false;
        ctx.drawImage(img, col * img.naturalWidth / 2, row * img.naturalHeight / 2,
          img.naturalWidth / 2, img.naturalHeight / 2, cx - w / 2, baseY - w, w, w);
        return true;
      };
      const drawTree = (x: number, y: number) => {

        {
          const zone = zoneAt(x, y); const v = pseudo(x, y, 8);
          const pick: [number, number, number] =
            zone === 'Frostpeak Village' || zone === 'Summit Gym Grounds' ? [0, 1, 1]
            : zone === 'Crystalford' ? [1, 0, 0]
            : zone === 'Dunehaven' ? [1, 1, 0]
            : zone === 'Coral Bay Town' || zone === 'Mirrorport' ? [0, 0, 1]
            : zone === 'Sunpetal Town' ? (v > 0.5 ? [1, 0, 1] : [0, 0, 0])
            : zone === 'Cinder Hills' || zone === 'Emberfall Basin' ? [1, 1, 1]
            : zone === 'Whisperwood Forest' || zone === 'Verdant Hollow' ? (v > 0.45 ? [0, 1, 0] : [0, 0, 0])
            : v > 0.6 ? [0, 1, 0] : [0, 0, 0];
          const tw = TILE * (1.75 + pseudo(x, y, 3) * 0.45);
          shadow(x + 0.5, y + 0.94, tw * 0.3);
          if (drawProp(pick[0], pick[1], pick[2], sx(x + 0.5), sy(y + 0.98), tw)) return;
        }
        const wx = x + 0.5; const wy = y + 0.92;
        const X = sx(wx); const Y = sy(wy);
        const s = (TILE / 56) * (0.92 + pseudo(x, y, 3) * 0.3);
        shadow(wx + 0.18, wy, 27 * s);
        ctx.fillStyle = 'rgba(15,45,20,.30)';
        ctx.beginPath(); ctx.ellipse(sx(wx), sy(wy), 13 * s, 4.5 * s, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#7a5230';
        ctx.beginPath(); ctx.roundRect(X - 4 * s, Y - 24 * s, 8 * s, 24 * s, 3 * s); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.18)';
        ctx.fillRect(X + 1 * s, Y - 24 * s, 3 * s, 24 * s);
        if (pseudo(x, y, 8) > 0.55) {
          const tiers: [number, number, string][] = [[30, 26, '#2c6e35'], [24, 48, '#358544'], [17, 68, '#419c50']];
          for (const [w, top, col] of tiers) {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(X - w * s, Y - (top - 22) * s);
            ctx.lineTo(X, Y - (top + 16) * s);
            ctx.lineTo(X + w * s, Y - (top - 22) * s);
            ctx.quadraticCurveTo(X, Y - (top - 32) * s, X - w * s, Y - (top - 22) * s);
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,255,255,.22)';
          ctx.beginPath(); ctx.ellipse(X - 7 * s, Y - 62 * s, 6 * s, 12 * s, 0.4, 0, 7); ctx.fill();
        } else {
          const blobs: [number, number, number, string][] = [
            [0, 52, 27, '#2f7a3d'], [-18, 40, 19, '#3d9950'], [18, 40, 19, '#358544'],
            [-8, 64, 17, '#4caf5c'], [10, 62, 15, '#57b96a'],
          ];
          for (const [ox, oy, r, col] of blobs) {
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(X + ox * s, Y - oy * s, r * s, 0, 7); ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,255,255,.25)';
          ctx.beginPath(); ctx.ellipse(X - 11 * s, Y - 68 * s, 10 * s, 6 * s, -0.5, 0, 7); ctx.fill();
          if (pseudo(x, y, 7) > 0.66) {
            ctx.fillStyle = '#e4572e';
            [[-14, 46], [12, 54], [2, 38]].forEach(([ox, oy]) => {
              ctx.beginPath(); ctx.arc(X + ox * s, Y - oy * s, 3.4 * s, 0, 7); ctx.fill();
            });
          }
        }
      };
      const drawBuilding = (b: Building) => {

        /* painted building model (sprite sheet quadrant) by kind + town biome */
        {
          const zone = zoneAt(b.x + 2, b.y + 2);
          const pick: [number, number, number] =
            b.kind === 'heal' ? [0, 0, 0]
            : b.kind === 'lab' ? [3, 0, 0]
            : b.kind === 'gym' ? [3, 0, 1]
            : b.kind === 'gym2' ? [3, 1, 0]
            : b.kind === 'gym3' ? [2, 0, 1]
            : b.kind === 'gym8' ? [3, 1, 1]
            : b.kind === 'gym7' ? [1, 1, 0]
            : b.kind === 'gym6' ? [1, 0, 1]
            : b.kind === 'gym5' ? [2, 1, 1]
            : b.kind === 'gym4' ? [3, 0, 0]
            : b.kind === 'shop' ? (zone === 'Mirrorport' || zone === 'Coral Bay Town' ? [2, 0, 1] : [0, 1, 0])
            : zone === 'Frostpeak Village' ? [1, 0, 0]
            : zone === 'Crystalford' ? [1, 1, 0]
            : zone === 'Dunehaven' ? [1, 0, 1]
            : zone === 'Coral Bay Town' || zone === 'Mirrorport' ? [1, 1, 1]
            : zone === 'Verdant Hollow' || zone === 'Whisperwood Forest' ? [2, 0, 0]
            : zone === 'Stormreach Town' ? [2, 1, 0]
            : zone === 'Sunpetal Town' || zone === 'Pebblebrook Village' ? [2, 1, 1]
            : [0, 1, 1];
          const bImg = BUILDING_IMGS[pick[0]];
          if (bImg && bImg.complete && bImg.naturalWidth) {
            const bw = b.w * TILE * 1.14; const bh = bw * 0.94;
            const cxp = sx(b.x + b.w / 2); const baseY = sy(b.y + b.h) + TILE * 0.22;
            shadow(b.x + b.w / 2, b.y + b.h + 0.08, bw * 0.36);
            ctx.drawImage(bImg, pick[1] * bImg.naturalWidth / 2, pick[2] * bImg.naturalHeight / 2,
              bImg.naturalWidth / 2, bImg.naturalHeight / 2, cxp - bw / 2, baseY - bh, bw, bh);
            if (b.kind !== 'house') {
              ctx.font = `800 ${Math.max(12, TILE * 0.27)}px 'Baloo 2', Nunito, sans-serif`;
              const w = ctx.measureText(b.label).width + 26;
              const signY = baseY - bh + TILE * 0.32;
              ctx.fillStyle = 'rgba(255,250,240,.95)';
              ctx.beginPath(); ctx.roundRect(cxp - w / 2, signY - TILE * 0.24, w, TILE * 0.48, 9); ctx.fill();
              ctx.strokeStyle = b.roof; ctx.lineWidth = 3; ctx.stroke();
              ctx.fillStyle = '#1d2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(b.label, cxp, signY + 1);
            }
            return;
          }
        }
        const x0 = b.x; const x1 = b.x + b.w; const yb = b.y + b.h;
        const wallH = TILE * 1.5; const roofH = TILE * 0.92;
        const dx = TILE * 0.52; const dy = -TILE * 0.4;
        const FL = { x: sx(x0), y: sy(yb) }; const FR = { x: sx(x1), y: sy(yb) };
        const BR = { x: FR.x + dx, y: FR.y + dy - TILE * YS * (b.h - 0.4) };
        const backY = sy(b.y + 0.4);
        const BRb = { x: FR.x + dx, y: backY + dy };
        void BR;
        /* long cast shadow to the lower-right (consistent sun from upper-left) */
        ctx.fillStyle = 'rgba(20,50,25,.22)';
        ctx.beginPath();
        ctx.moveTo(FL.x - TILE * 0.15, FL.y + TILE * 0.1);
        ctx.lineTo(FR.x + dx + TILE * 0.55, FL.y + dy + TILE * 0.42);
        ctx.lineTo(FR.x + dx + TILE * 0.75, FL.y + dy + TILE * 0.72);
        ctx.lineTo(FL.x + TILE * 0.35, FL.y + TILE * 0.42);
        ctx.closePath(); ctx.fill();
        shadow((x0 + x1) / 2 + 0.3, yb + 0.12, (x1 - x0) * TILE * 0.56);
        /* raised stone platform: top face + extruded front/side faces + steps */
        {
          const px0 = FL.x - TILE * 0.22; const px1 = FR.x + TILE * 0.22;
          const pTopY = FL.y - TILE * 0.06; const pBotY = FL.y + TILE * 0.3;
          ctx.fillStyle = '#9a8a72';
          ctx.beginPath();
          ctx.moveTo(px1, pTopY); ctx.lineTo(px1 + dx * 0.7, pTopY + dy * 0.7);
          ctx.lineTo(px1 + dx * 0.7, pBotY + dy * 0.7); ctx.lineTo(px1, pBotY);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#b8a888';
          ctx.fillRect(px0, pTopY, px1 - px0, pBotY - pTopY);
          ctx.fillStyle = '#d8c8a8';
          ctx.beginPath();
          ctx.moveTo(px0, pTopY); ctx.lineTo(px1, pTopY);
          ctx.lineTo(px1 + dx * 0.7, pTopY + dy * 0.7); ctx.lineTo(px0 + dx * 0.7, pTopY + dy * 0.7);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(90,75,50,.45)'; ctx.lineWidth = 2;
          for (let i = 1; i < 5; i++) {
            const lx = px0 + (px1 - px0) * (i / 5);
            ctx.beginPath(); ctx.moveTo(lx, pTopY); ctx.lineTo(lx, pBotY); ctx.stroke();
          }
          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(px0, pTopY, px1 - px0, 3);
          ctx.fillStyle = 'rgba(60,45,25,.35)'; ctx.fillRect(px0, pBotY - 4, px1 - px0, 4);
          /* door steps */
          const dcx = (FL.x + FR.x) / 2;
          ctx.fillStyle = '#c9b896';
          ctx.fillRect(dcx - TILE * 0.62, FL.y + TILE * 0.3, TILE * 1.24, TILE * 0.13);
          ctx.fillStyle = '#e2d4b4';
          ctx.fillRect(dcx - TILE * 0.52, FL.y + TILE * 0.18, TILE * 1.04, TILE * 0.13);
          ctx.fillStyle = 'rgba(255,255,255,.5)';
          ctx.fillRect(dcx - TILE * 0.52, FL.y + TILE * 0.18, TILE * 1.04, 2.5);
        }
        /* side wall */
        ctx.fillStyle = '#e3d5bd';
        ctx.beginPath();
        ctx.moveTo(FR.x, FR.y); ctx.lineTo(BRb.x, BRb.y + (FR.y - backY) * 0 + (sy(yb) - backY) * 0 + (FR.y - sy(yb)));
        ctx.lineTo(BRb.x, BRb.y); ctx.lineTo(FR.x, FR.y - wallH);
        ctx.closePath();
        /* simpler side wall polygon */
        ctx.beginPath();
        ctx.moveTo(FR.x, FR.y);
        ctx.lineTo(FR.x + dx, FR.y + dy);
        ctx.lineTo(FR.x + dx, FR.y + dy - wallH);
        ctx.lineTo(FR.x, FR.y - wallH);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.10)';
        ctx.beginPath();
        ctx.moveTo(FR.x, FR.y); ctx.lineTo(FR.x + dx, FR.y + dy);
        ctx.lineTo(FR.x + dx, FR.y + dy - wallH); ctx.lineTo(FR.x, FR.y - wallH);
        ctx.closePath(); ctx.fill();
        /* side windows */
        ctx.fillStyle = '#bfe6f5';
        for (let i = 0; i < 2; i++) {
          const wxp = FR.x + dx * (0.28 + i * 0.42);
          const wyp = FR.y + dy * (0.28 + i * 0.42) - wallH * 0.62;
          ctx.beginPath();
          ctx.moveTo(wxp, wyp); ctx.lineTo(wxp + dx * 0.3, wyp + dy * 0.3);
          ctx.lineTo(wxp + dx * 0.3, wyp + dy * 0.3 + TILE * 0.42);
          ctx.lineTo(wxp, wyp + TILE * 0.42);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2; ctx.stroke();
        }
        /* front wall */
        const wallGrad = ctx.createLinearGradient(FL.x, 0, FR.x, 0);
        wallGrad.addColorStop(0, b.wall); wallGrad.addColorStop(1, '#e8dcc4');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(FL.x, FL.y - wallH, FR.x - FL.x, wallH);
        ctx.fillStyle = 'rgba(0,0,0,.14)';
        ctx.fillRect(FL.x, FL.y - TILE * 0.16, FR.x - FL.x, TILE * 0.16);
        ctx.fillStyle = b.roof;
        ctx.fillRect(FL.x, FL.y - wallH, FR.x - FL.x, TILE * 0.13);
        /* eaves shadow cast down the front wall + corner AO */
        {
          const eg = ctx.createLinearGradient(0, FL.y - wallH + TILE * 0.13, 0, FL.y - wallH + TILE * 0.55);
          eg.addColorStop(0, 'rgba(40,30,20,.38)'); eg.addColorStop(1, 'rgba(40,30,20,0)');
          ctx.fillStyle = eg;
          ctx.fillRect(FL.x, FL.y - wallH + TILE * 0.13, FR.x - FL.x, TILE * 0.42);
          ctx.fillStyle = 'rgba(40,30,20,.18)';
          ctx.fillRect(FR.x - TILE * 0.14, FL.y - wallH, TILE * 0.14, wallH);
          ctx.fillStyle = 'rgba(255,255,255,.35)';
          ctx.fillRect(FL.x, FL.y - wallH, 3, wallH);
        }
        /* front windows + flower boxes */
        const doorCx = (FL.x + FR.x) / 2;
        for (const off of [-1.55, 1.55]) {
          const wxp = doorCx + off * TILE - TILE * 0.34;
          const wyp = FL.y - wallH * 0.78;
          ctx.fillStyle = '#a8dcf7';
          ctx.beginPath(); ctx.roundRect(wxp, wyp, TILE * 0.68, TILE * 0.62, 5); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.65)';
          ctx.beginPath();
          ctx.moveTo(wxp + 5, wyp + TILE * 0.55); ctx.lineTo(wxp + TILE * 0.36, wyp + 5);
          ctx.lineTo(wxp + TILE * 0.52, wyp + 5); ctx.lineTo(wxp + TILE * 0.2, wyp + TILE * 0.55);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(wxp, wyp, TILE * 0.68, TILE * 0.62, 5); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(wxp + TILE * 0.34, wyp); ctx.lineTo(wxp + TILE * 0.34, wyp + TILE * 0.62); ctx.stroke();
          ctx.fillStyle = '#8a5a34';
          ctx.fillRect(wxp - 3, wyp + TILE * 0.64, TILE * 0.68 + 6, TILE * 0.13);
          const cols = ['#f29bb4', '#e4572e', '#f2b33d'];
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = cols[i % 3];
            ctx.beginPath(); ctx.arc(wxp + 8 + i * TILE * 0.17, wyp + TILE * 0.63, 4.2, 0, 7); ctx.fill();
          }
        }
        /* door (recessed dark frame first) */
        const doorW = TILE * 0.78; const doorH = TILE * 1.12;
        ctx.fillStyle = 'rgba(35,25,18,.85)';
        ctx.beginPath();
        ctx.moveTo(doorCx - doorW / 2 - 6, FL.y);
        ctx.lineTo(doorCx - doorW / 2 - 6, FL.y - doorH + doorW / 2);
        ctx.arc(doorCx, FL.y - doorH + doorW / 2, doorW / 2 + 6, Math.PI, 0);
        ctx.lineTo(doorCx + doorW / 2 + 6, FL.y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = b.kind === 'heal' ? '#14665a' : b.kind === 'shop' ? '#1668b8' : b.kind === 'gym' ? '#2e3f8f' : b.kind === 'gym2' ? '#c93a12' : '#7a5fa8';
        ctx.beginPath();
        ctx.moveTo(doorCx - doorW / 2, FL.y);
        ctx.lineTo(doorCx - doorW / 2, FL.y - doorH + doorW / 2);
        ctx.arc(doorCx, FL.y - doorH + doorW / 2, doorW / 2, Math.PI, 0);
        ctx.lineTo(doorCx + doorW / 2, FL.y);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.28)';
        ctx.fillRect(doorCx - doorW / 2 + 5, FL.y - doorH + doorW / 2, 6, doorH - doorW / 2 - 6);
        ctx.fillStyle = '#f2b33d';
        ctx.beginPath(); ctx.arc(doorCx + doorW / 2 - 10, FL.y - doorH * 0.45, 4, 0, 7); ctx.fill();
        if (b.kind === 'heal') {
          ctx.fillStyle = '#fff';
          ctx.fillRect(doorCx - 3.5, FL.y - doorH + 12, 7, 20);
          ctx.fillRect(doorCx - 10, FL.y - doorH + 18.5, 20, 7);
        }
        /* shop awning */
        if (b.kind === 'shop') {
          for (let i = 0; i < 6; i++) {
            ctx.fillStyle = i % 2 ? '#fff' : '#1668b8';
            const ax = FL.x + (FR.x - FL.x) * (i / 6);
            const aw = (FR.x - FL.x) / 6;
            ctx.beginPath();
            ctx.moveTo(ax, FL.y - wallH + TILE * 0.13);
            ctx.lineTo(ax + aw, FL.y - wallH + TILE * 0.13);
            ctx.lineTo(ax + aw - 4, FL.y - wallH + TILE * 0.42);
            ctx.lineTo(ax + 4, FL.y - wallH + TILE * 0.42);
            ctx.closePath(); ctx.fill();
          }
        }
        /* roof: front slope + side slope + ridge */
        const eaveY = FL.y - wallH;
        const ridgeL = { x: FL.x - TILE * 0.18 + dx * 0.5, y: eaveY - roofH };
        const ridgeR = { x: FR.x + TILE * 0.18 + dx * 0.5, y: eaveY - roofH };
        const eaveL = { x: FL.x - TILE * 0.22, y: eaveY + TILE * 0.05 };
        const eaveR = { x: FR.x + TILE * 0.22, y: eaveY + TILE * 0.05 };
        const backEaveR = { x: eaveR.x + dx, y: eaveR.y + dy };
        ctx.fillStyle = b.roof;
        ctx.beginPath();
        ctx.moveTo(eaveR.x, eaveR.y); ctx.lineTo(backEaveR.x, backEaveR.y);
        ctx.lineTo(ridgeR.x + dx * 0.5, ridgeR.y + dy * 0.5); ctx.lineTo(ridgeR.x, ridgeR.y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.beginPath();
        ctx.moveTo(eaveR.x, eaveR.y); ctx.lineTo(backEaveR.x, backEaveR.y);
        ctx.lineTo(ridgeR.x + dx * 0.5, ridgeR.y + dy * 0.5); ctx.lineTo(ridgeR.x, ridgeR.y);
        ctx.closePath(); ctx.fill();
        const roofGrad = ctx.createLinearGradient(0, ridgeL.y, 0, eaveY);
        roofGrad.addColorStop(0, b.roof); roofGrad.addColorStop(1, 'rgba(0,0,0,.28)');
        ctx.fillStyle = b.roof;
        ctx.beginPath();
        ctx.moveTo(eaveL.x, eaveL.y); ctx.lineTo(eaveR.x, eaveR.y);
        ctx.lineTo(ridgeR.x, ridgeR.y); ctx.lineTo(ridgeL.x, ridgeL.y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = roofGrad;
        ctx.beginPath();
        ctx.moveTo(eaveL.x, eaveL.y); ctx.lineTo(eaveR.x, eaveR.y);
        ctx.lineTo(ridgeR.x, ridgeR.y); ctx.lineTo(ridgeL.x, ridgeL.y);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
        for (let i = 1; i <= 3; i++) {
          const f = i / 4;
          ctx.beginPath();
          ctx.moveTo(eaveL.x + (ridgeL.x - eaveL.x) * f, eaveL.y + (ridgeL.y - eaveL.y) * f);
          ctx.lineTo(eaveR.x + (ridgeR.x - eaveR.x) * f, eaveR.y + (ridgeR.y - eaveR.y) * f);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ridgeL.x, ridgeL.y); ctx.lineTo(ridgeR.x, ridgeR.y); ctx.stroke();
        /* chimney */
        if (b.kind === 'lab' || b.kind === 'gym' || b.kind === 'gym2') {
          const chx = ridgeR.x - TILE * 0.9;
          ctx.fillStyle = '#b08968';
          ctx.fillRect(chx, ridgeR.y - TILE * 0.42, TILE * 0.3, TILE * 0.48);
          ctx.fillStyle = '#8a6238';
          ctx.fillRect(chx - 3, ridgeR.y - TILE * 0.48, TILE * 0.3 + 6, TILE * 0.1);
          ctx.fillStyle = 'rgba(255,255,255,.75)';
          for (let i = 0; i < 3; i++) {
            const pu = (t * 0.35 + i / 3) % 1;
            ctx.beginPath();
            ctx.arc(chx + TILE * 0.15 + pu * 14, ridgeR.y - TILE * 0.55 - pu * TILE * 0.7, 5 + pu * 8, 0, 7);
            ctx.fill();
          }
        }
        /* sign board */
        ctx.font = `800 ${Math.max(12, TILE * 0.27)}px 'Baloo 2', Nunito, sans-serif`;
        const label = b.label;
        const w = ctx.measureText(label).width + 26;
        const signY = eaveY - roofH * 0.32;
        ctx.fillStyle = '#fffaf0';
        ctx.beginPath(); ctx.roundRect(doorCx - w / 2, signY - TILE * 0.24, w, TILE * 0.48, 9); ctx.fill();
        ctx.strokeStyle = b.roof; ctx.lineWidth = 3; ctx.stroke();
        if (b.kind === 'heal') {
          ctx.fillStyle = '#d92c1a';
          const cxp = doorCx - w / 2 + 15;
          ctx.fillRect(cxp - 2.5, signY - 8, 5, 16); ctx.fillRect(cxp - 8, signY - 2.5, 16, 5);
        }
        ctx.fillStyle = '#1d2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, doorCx + (b.kind === 'heal' ? 8 : 0), signY + 1);
      };

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const tile = tileAt(x, y);
          if (tile === 'T') objs.push({ depth: y + 0.92, draw: () => drawTree(x, y) });
          if (tile === 'R') {
            objs.push({
              depth: y + 0.9,
              draw: () => {
                const X = sx(x + 0.5); const Y = sy(y + 0.9); const s = (TILE / 56) * (0.9 + pseudo(x, y, 4) * 0.35);
                shadow(x + 0.5, y + 0.92, 22 * s);
                if (drawProp(3, zoneAt(x, y) === 'Crystalford' ? 1 : 0, 0, sx(x + 0.5), sy(y + 0.98), TILE * 1.5)) return;
                ctx.fillStyle = '#8d949c';
                ctx.beginPath();
                ctx.moveTo(X - 24 * s, Y); ctx.lineTo(X - 16 * s, Y - 24 * s); ctx.lineTo(X - 2 * s, Y - 34 * s);
                ctx.lineTo(X + 15 * s, Y - 27 * s); ctx.lineTo(X + 24 * s, Y); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#aeb6be';
                ctx.beginPath();
                ctx.moveTo(X - 16 * s, Y - 24 * s); ctx.lineTo(X - 2 * s, Y - 34 * s);
                ctx.lineTo(X + 4 * s, Y - 12 * s); ctx.lineTo(X - 8 * s, Y - 8 * s); ctx.closePath(); ctx.fill();
                ctx.fillStyle = 'rgba(0,0,0,.18)';
                ctx.beginPath();
                ctx.moveTo(X + 15 * s, Y - 27 * s); ctx.lineTo(X + 24 * s, Y); ctx.lineTo(X + 6 * s, Y);
                ctx.lineTo(X + 4 * s, Y - 12 * s); ctx.closePath(); ctx.fill();
              },
            });
          }
          if (tile === 'M') {
            objs.push({
              depth: y + 0.95,
              draw: () => {
                const X = sx(x + 0.5); const Y = sy(y + 0.95); const s = (TILE / 56) * (1.05 + pseudo(x, y, 6) * 0.3);
                shadow(x + 0.68, y + 0.97, 34 * s);
                /* extruded cliff base face */
                ctx.fillStyle = '#5c6773';
                ctx.beginPath();
                ctx.moveTo(X - 34 * s, Y); ctx.lineTo(X + 34 * s, Y);
                ctx.lineTo(X + 38 * s, Y + 9 * s); ctx.lineTo(X - 30 * s, Y + 9 * s);
                ctx.closePath(); ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,.25)';
                ctx.fillRect(X - 34 * s, Y, 68 * s, 2.5 * s);
                ctx.fillStyle = '#7c8794';
                ctx.beginPath();
                ctx.moveTo(X - 34 * s, Y); ctx.lineTo(X, Y - 72 * s); ctx.lineTo(X + 34 * s, Y); ctx.closePath(); ctx.fill();
                ctx.fillStyle = 'rgba(0,0,0,.20)';
                ctx.beginPath();
                ctx.moveTo(X, Y - 72 * s); ctx.lineTo(X + 34 * s, Y); ctx.lineTo(X + 6 * s, Y); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(X - 11 * s, Y - 49 * s); ctx.lineTo(X, Y - 72 * s); ctx.lineTo(X + 11 * s, Y - 49 * s);
                ctx.lineTo(X + 4 * s, Y - 54 * s); ctx.lineTo(X, Y - 47 * s); ctx.lineTo(X - 5 * s, Y - 55 * s);
                ctx.closePath(); ctx.fill();
              },
            });
          }
          if (tile === '#') {
            objs.push({
              depth: y + 0.8,
              draw: () => {
                const X = sx(x); const Y = sy(y + 0.8); const s = TILE / 56;
                shadow(x + 0.5, y + 0.82, 24 * s);
                if (drawProp(2, 0, 1, sx(x + 0.5), sy(y + 0.9), TILE * 1.12)) return;
                ctx.fillStyle = '#a97c50';
                ctx.fillRect(X, Y - 26 * s, TILE, 6 * s);
                ctx.fillRect(X, Y - 14 * s, TILE, 6 * s);
                ctx.fillStyle = '#c99a5e';
                for (const ox of [6, 26, 46]) {
                  ctx.beginPath(); ctx.roundRect(X + ox * s - 4 * s, Y - 36 * s, 8 * s, 36 * s, 3 * s); ctx.fill();
                  ctx.fillStyle = '#8a6238'; ctx.fillRect(X + ox * s - 4 * s, Y - 36 * s, 8 * s, 4 * s);
                  ctx.fillStyle = '#c99a5e';
                }
              },
            });
          }
          if (tile === 'S') {
            objs.push({
              depth: y + 0.85,
              draw: () => {
                const X = sx(x + 0.5); const Y = sy(y + 0.85); const s = TILE / 56;
                shadow(x + 0.5, y + 0.87, 14 * s);
                if (drawProp(2, 1, 0, sx(x + 0.5), sy(y + 0.95), TILE * 1.05)) return;
                ctx.fillStyle = '#8a6238'; ctx.fillRect(X - 3 * s, Y - 30 * s, 6 * s, 30 * s);
                ctx.fillStyle = '#c99a5e';
                ctx.beginPath(); ctx.roundRect(X - 19 * s, Y - 52 * s, 38 * s, 24 * s, 4 * s); ctx.fill();
                ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2.4 * s; ctx.stroke();
                ctx.fillStyle = '#6f4e28';
                ctx.fillRect(X - 13 * s, Y - 45 * s, 26 * s, 3.4 * s);
                ctx.fillRect(X - 13 * s, Y - 38 * s, 18 * s, 3.4 * s);
              },
            });
          }
        }
      }
      for (const b of BUILDINGS) {
        if (visible(b.x + b.w / 2, b.y + b.h / 2, 8)) objs.push({ depth: b.y + b.h, draw: () => drawBuilding(b) });
      }
      for (const [lx, ly] of LAMPS) {
        if (!visible(lx, ly)) continue;
        objs.push({
          depth: ly + 0.9,
          draw: () => {
            const X = sx(lx + 0.5); const Y = sy(ly + 0.9); const s = TILE / 56;
            shadow(lx + 0.5, ly + 0.92, 11 * s);
            if (drawProp(2, 0, 0, sx(lx + 0.5), sy(ly + 0.95), TILE * 1.35)) return;
            ctx.strokeStyle = '#2c3a44'; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 52 * s); ctx.stroke();
            ctx.fillStyle = '#2c3a44';
            ctx.beginPath(); ctx.roundRect(X - 7 * s, Y - 4 * s, 14 * s, 5 * s, 2 * s); ctx.fill();
            const glow = ctx.createRadialGradient(X, Y - 58 * s, 2, X, Y - 58 * s, 22 * s);
            glow.addColorStop(0, 'rgba(255,224,130,.85)'); glow.addColorStop(1, 'rgba(255,224,130,0)');
            ctx.fillStyle = glow;
            ctx.beginPath(); ctx.arc(X, Y - 58 * s, 22 * s, 0, 7); ctx.fill();
            ctx.fillStyle = '#ffe082';
            ctx.beginPath(); ctx.arc(X, Y - 58 * s, 7 * s, 0, 7); ctx.fill();
            ctx.strokeStyle = '#2c3a44'; ctx.lineWidth = 2.4 * s; ctx.stroke();
            ctx.fillStyle = '#2c3a44';
            ctx.beginPath();
            ctx.moveTo(X - 9 * s, Y - 64 * s); ctx.lineTo(X, Y - 73 * s); ctx.lineTo(X + 9 * s, Y - 64 * s);
            ctx.closePath(); ctx.fill();
          },
        });
      }
      for (const [fx, fy] of FLOWERBEDS) {
        if (!visible(fx, fy)) continue;
        objs.push({
          depth: fy + 0.75,
          draw: () => {
            if (drawProp(3, 0, 1, sx(fx + 0.5), sy(fy + 0.85), TILE * 1.45)) return;
            const X = sx(fx + 0.5); const Y = sy(fy + 0.72); const s = TILE / 56;
            ctx.fillStyle = '#6f4e28';
            ctx.beginPath(); ctx.ellipse(X, Y, 30 * s, 11 * s, 0, 0, 7); ctx.fill();
            ctx.fillStyle = '#8a6238';
            ctx.beginPath(); ctx.ellipse(X, Y - 3 * s, 28 * s, 9.5 * s, 0, 0, 7); ctx.fill();
            const cols = ['#f29bb4', '#e4572e', '#f2b33d', '#ffffff', '#b388eb'];
            for (let i = 0; i < 9; i++) {
              const ox = -24 + i * 6 + pseudo(fx, fy, i) * 4;
              const oy = -6 - pseudo(fy, fx, i) * 7;
              ctx.strokeStyle = '#3d7a34'; ctx.lineWidth = 2 * s;
              ctx.beginPath(); ctx.moveTo(X + ox * s, Y - 2 * s); ctx.lineTo(X + ox * s, Y + oy * s); ctx.stroke();
              ctx.fillStyle = cols[i % cols.length];
              for (let p = 0; p < 4; p++) {
                ctx.beginPath();
                ctx.arc(X + ox * s + Math.cos(p * 1.57) * 3.4 * s, Y + oy * s + Math.sin(p * 1.57) * 3.4 * s, 3 * s, 0, 7);
                ctx.fill();
              }
              ctx.fillStyle = '#f2b33d';
              ctx.beginPath(); ctx.arc(X + ox * s, Y + oy * s, 2.1 * s, 0, 7); ctx.fill();
            }
          },
        });
      }
      /* fountain */
      if (visible(FOUNTAIN.x, FOUNTAIN.y)) objs.push({
        depth: FOUNTAIN.y + 0.55,
        draw: () => {
          const X = sx(FOUNTAIN.x); const Y = sy(FOUNTAIN.y + 0.3); const s = TILE / 56;
          shadow(FOUNTAIN.x, FOUNTAIN.y + 0.42, 34 * s);
          if (drawProp(2, 1, 1, sx(FOUNTAIN.x), sy(FOUNTAIN.y + 0.55), TILE * 2.6)) return;
          ctx.fillStyle = '#cfd8dc';
          ctx.beginPath(); ctx.ellipse(X, Y, 34 * s, 13 * s, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#90a4ae';
          ctx.beginPath(); ctx.ellipse(X, Y - 5 * s, 34 * s, 13 * s, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#4aa8d9';
          ctx.beginPath(); ctx.ellipse(X, Y - 6 * s, 29 * s, 10.5 * s, 0, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.55)';
          ctx.beginPath(); ctx.ellipse(X - 9 * s, Y - 8 * s, 11 * s, 3.4 * s, -0.2, 0, 7); ctx.fill();
          ctx.fillStyle = '#b0bec5';
          ctx.beginPath(); ctx.roundRect(X - 4.5 * s, Y - 34 * s, 9 * s, 28 * s, 3 * s); ctx.fill();
          ctx.beginPath(); ctx.ellipse(X, Y - 34 * s, 15 * s, 5.5 * s, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#4aa8d9';
          ctx.beginPath(); ctx.ellipse(X, Y - 35.5 * s, 12 * s, 4.2 * s, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = 'rgba(190,235,255,.9)'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
          for (const dirn of [-1, 1]) {
            const wob = Math.sin(t * 5 + dirn) * 2 * s;
            ctx.beginPath();
            ctx.moveTo(X, Y - 44 * s);
            ctx.quadraticCurveTo(X + dirn * 15 * s, Y - 46 * s + wob, X + dirn * 24 * s, Y - 12 * s);
            ctx.stroke();
          }
          ctx.fillStyle = '#e1f5fe';
          ctx.beginPath(); ctx.arc(X, Y - 46 * s, 4.4 * s, 0, 7); ctx.fill();
        },
      });
      /* legendary shrines: stone altar, pillars, glowing runes, particle aura */
      for (const shrine of SHRINES) {
        if (!visible(shrine.x, shrine.y, 4)) continue;
        objs.push({
          depth: shrine.y + 0.45,
          draw: () => {
            const dormant = !!stateRef.current.flags[`legend_caught_${shrine.speciesId}`];
            const discovered = !!stateRef.current.flags[`shrine_discovered_${shrine.speciesId}`];
            const X = sx(shrine.x); const Y = sy(shrine.y + 0.45); const s = TILE / 56;
            const glowColor = dormant ? '#8d949c' : shrine.color;
            shadow(shrine.x, shrine.y + 0.5, 52 * s);
            /* rune circle on the ground */
            ctx.save();
            ctx.translate(X, Y); ctx.scale(1, YS);
            ctx.strokeStyle = glowColor;
            ctx.globalAlpha = dormant ? 0.25 : 0.55 + Math.sin(t * 2.4 + shrine.x) * 0.25;
            ctx.lineWidth = 3 * s;
            ctx.beginPath(); ctx.arc(0, 0, 52 * s, 0, 7); ctx.stroke();
            ctx.lineWidth = 2 * s;
            ctx.beginPath(); ctx.arc(0, 0, 42 * s, t * 0.5, t * 0.5 + 4.2); ctx.stroke();
            for (let i = 0; i < 8; i++) {
              const ang = (i / 8) * Math.PI * 2 + t * 0.35;
              ctx.fillStyle = glowColor;
              ctx.beginPath();
              ctx.arc(Math.cos(ang) * 47 * s, Math.sin(ang) * 47 * s, 3.2 * s, 0, 7);
              ctx.fill();
            }
            ctx.restore();
            ctx.globalAlpha = 1;
            /* stepped platform */
            ctx.fillStyle = '#9a8a72';
            ctx.beginPath(); ctx.ellipse(X, Y, 46 * s, 15 * s, 0, 0, 7); ctx.fill();
            ctx.fillStyle = '#b8a888';
            ctx.beginPath(); ctx.ellipse(X, Y - 6 * s, 40 * s, 13 * s, 0, 0, 7); ctx.fill();
            ctx.fillStyle = '#d8c8a8';
            ctx.beginPath(); ctx.ellipse(X, Y - 11 * s, 33 * s, 10.5 * s, 0, 0, 7); ctx.fill();
            /* pillars */
            for (const side of [-1, 1]) {
              const pxp = X + side * 34 * s;
              const pyp = Y - 14 * s;
              ctx.fillStyle = '#a89a80';
              ctx.beginPath(); ctx.roundRect(pxp - 6 * s, pyp - 58 * s, 12 * s, 58 * s, 3 * s); ctx.fill();
              ctx.fillStyle = 'rgba(0,0,0,.18)';
              ctx.fillRect(pxp + 2 * s, pyp - 58 * s, 4 * s, 58 * s);
              ctx.fillStyle = '#c9b896';
              ctx.fillRect(pxp - 9 * s, pyp - 64 * s, 18 * s, 7 * s);
              ctx.fillRect(pxp - 9 * s, pyp - 5 * s, 18 * s, 6 * s);
              if (!dormant) {
                ctx.fillStyle = glowColor;
                ctx.globalAlpha = 0.75 + Math.sin(t * 3 + side) * 0.25;
                ctx.beginPath(); ctx.arc(pxp, pyp - 70 * s, 5 * s, 0, 7); ctx.fill();
                ctx.globalAlpha = 1;
              }
            }
            /* altar stone with glowing rune */
            ctx.fillStyle = '#8d7f68';
            ctx.beginPath();
            ctx.moveTo(X - 17 * s, Y - 10 * s); ctx.lineTo(X - 12 * s, Y - 42 * s);
            ctx.lineTo(X + 12 * s, Y - 42 * s); ctx.lineTo(X + 17 * s, Y - 10 * s);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#a89a80';
            ctx.beginPath(); ctx.ellipse(X, Y - 42 * s, 15 * s, 5 * s, 0, 0, 7); ctx.fill();
            ctx.strokeStyle = glowColor;
            ctx.globalAlpha = dormant ? 0.3 : 0.8 + Math.sin(t * 2.8 + shrine.y) * 0.2;
            ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(X, Y - 36 * s); ctx.lineTo(X + 6 * s, Y - 27 * s);
            ctx.lineTo(X, Y - 18 * s); ctx.lineTo(X - 6 * s, Y - 27 * s);
            ctx.closePath(); ctx.stroke();
            ctx.beginPath(); ctx.arc(X, Y - 27 * s, 2.4 * s, 0, 7); ctx.stroke();
            ctx.globalAlpha = 1;
            /* floating crystal + rising particles */
            if (!dormant) {
              const bobY = Math.sin(t * 1.8 + shrine.x) * 4 * s;
              const aura = ctx.createRadialGradient(X, Y - 62 * s + bobY, 2, X, Y - 62 * s + bobY, 30 * s);
              aura.addColorStop(0, glowColor + 'aa'); aura.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.fillStyle = aura;
              ctx.beginPath(); ctx.arc(X, Y - 62 * s + bobY, 30 * s, 0, 7); ctx.fill();
              ctx.fillStyle = glowColor;
              ctx.beginPath();
              ctx.moveTo(X, Y - 78 * s + bobY); ctx.lineTo(X + 8 * s, Y - 62 * s + bobY);
              ctx.lineTo(X, Y - 46 * s + bobY); ctx.lineTo(X - 8 * s, Y - 62 * s + bobY);
              ctx.closePath(); ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,.85)';
              ctx.beginPath();
              ctx.moveTo(X, Y - 78 * s + bobY); ctx.lineTo(X + 4 * s, Y - 62 * s + bobY);
              ctx.lineTo(X, Y - 52 * s + bobY); ctx.lineTo(X - 4 * s, Y - 62 * s + bobY);
              ctx.closePath(); ctx.fill();
              ctx.fillStyle = glowColor;
              for (let i = 0; i < 7; i++) {
                const pu = (t * 0.22 + i / 7 + shrine.x * 0.13) % 1;
                const pxp = X + Math.sin(i * 2.4 + t * 1.3) * 30 * s;
                const pyp = Y - 12 * s - pu * 74 * s;
                ctx.globalAlpha = (1 - pu) * 0.9;
                ctx.beginPath(); ctx.arc(pxp, pyp, (3.4 - pu * 1.8) * s, 0, 7); ctx.fill();
              }
              ctx.globalAlpha = 1;
            }
            if (Math.hypot(shrine.x - pos.x, shrine.y - pos.y) < 7.5) {
              nameplate(shrine.x, shrine.y + 0.45, TILE * 1.85,
                dormant ? `${SPECIES[shrine.speciesId].name} Shrine · dormant`
                  : discovered ? `Shrine of ${SPECIES[shrine.speciesId].name}` : 'Ancient Shrine',
                null, dormant ? '#b8c4cc' : '#ffd54d');
            }
          },
        });
      }
      /* NPCs, wanderers, player */
      NPCS.forEach((npc, i) => {
        if (!visible(npc.x, npc.y)) return;
        objs.push({
          depth: npc.y + 0.35,
          draw: () => {
            const h = drawPerson(npc.x, npc.y + 0.35, npc.color, npc.hair, 0, 1, false, false, i * 1.7);
            nameplate(npc.x, npc.y + 0.35, h + TILE * 0.18, npc.name, null, npc.kind === 'trainer' ? '#ff9d8a' : '#ffe082');
            if (npc.kind === 'trainer' && !stateRef.current.flags[`trainer_${npc.id}`]) {
              const X = sx(npc.x) + TILE * 0.42;
              const Y = sy(npc.y + 0.35) - h - TILE * 0.32 + Math.sin(t * 3.4) * 3;
              ctx.fillStyle = '#fff';
              ctx.beginPath(); ctx.arc(X, Y, 11, 0, 7); ctx.fill();
              ctx.strokeStyle = '#1d2a33'; ctx.lineWidth = 2; ctx.stroke();
              ctx.fillStyle = '#e63b2e';
              ctx.font = "800 16px 'Baloo 2', sans-serif";
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText('!', X, Y + 1);
            }
          },
        });
      });
      wanderersRef.current.forEach((w, i) => {
        if (!visible(w.x, w.y, 4)) return;
        if (w.companion) {
          objs.push({ depth: w.cy + 0.3, draw: () => drawCompanion(w.cx, w.cy + 0.3, w.companion!) });
        }
        objs.push({
          depth: w.y + 0.35,
          draw: () => {
            const h = drawPerson(w.x, w.y + 0.35, w.color, w.hair, w.faceX, w.faceY, w.moving, false, i * 2.3);
            nameplate(w.x, w.y + 0.35, h + TILE * 0.18, w.name, w.level, '#bfe6ff');
          },
        });
      });
      /* wild monsters roaming the tall grass: rare evolved/final roamers
         are only present on some visits; walking into any roamer battles
         it, then it hides for a while so it can't re-trigger at once */
      for (let i = 0; i < WILD_ROAMERS.length; i++) {
        const roamer = WILD_ROAMERS[i];
        if (!roamerPresenceRef.current.has(i)) continue;
        if (Date.now() < (roamerHiddenRef.current.get(i) || 0)) continue;
        const rx = roamer.x + Math.sin(t * 0.32 + roamer.phase) * roamer.r;
        const ry = roamer.y + Math.cos(t * 0.23 + roamer.phase * 1.7) * roamer.r * 0.45;
        if (moving && !frozen() && Math.hypot(rx - pos.x, ry - pos.y) < 0.75) {
          roamerHiddenRef.current.set(i, Date.now() + 90000);
          /* The roamer's shiny roll (from spawn) carries into battle. */
          startEncounter(roamer.speciesId, roamer.level, roamer.tier, zoneAt(rx, ry), !!roamer.shiny);
          return;
        }
        if (!visible(rx, ry, 3)) continue;
        const rare = roamer.tier !== 'base' || !!roamer.shiny;
        objs.push({
          depth: ry + 0.3,
          draw: () => {
            drawCompanion(rx, ry + 0.3, roamer.speciesId, rare ? 1.12 : 1.05, roamer.tier, !!roamer.shiny);
            /* rare/shiny spawns always show name/level so they can be spotted */
            if (rare || Math.hypot(rx - pos.x, ry - pos.y) < 6.5) {
              const plateH = TILE * 1.32 * (SPECIES[roamer.speciesId].scale ?? 1);
              nameplate(rx, ry + 0.3, plateH,
                roamer.shiny ? `✨ ${SPECIES[roamer.speciesId].name}` : SPECIES[roamer.speciesId].name, roamer.level,
                roamer.shiny || roamer.tier === 'final' ? '#ffd54d' : roamer.tier === 'stage2' ? '#a8ecff' : '#d8f5c8');
              if (roamer.tier === 'final') {
                const bx = sx(rx) + TILE * 0.55;
                const by = sy(ry + 0.3) - plateH - TILE * 0.14 + Math.sin(t * 3.4) * 3;
                ctx.fillStyle = '#ffd54d';
                ctx.beginPath(); ctx.arc(bx, by, 11, 0, 7); ctx.fill();
                ctx.strokeStyle = '#7c4a03'; ctx.lineWidth = 2; ctx.stroke();
                ctx.fillStyle = '#7c2d12';
                ctx.font = "800 16px 'Baloo 2', sans-serif";
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText('!', bx, by + 1);
              }
            }
          },
        });
      }
      /* player's lead monster following */
      {
        const leadMon = stateRef.current.party.find((m) => m.hp > 0);
        if (leadMon) {
          const cp = { ...companionPosRef.current };
          objs.push({
            depth: cp.y + 0.3,
            draw: () => {
              drawCompanion(cp.x, cp.y + 0.3, leadMon.speciesId, speciesOf(leadMon).legendary ? 1.3 : 1.02, speciesOf(leadMon).legendary ? 'legendary' : undefined, !!leadMon.shiny);
              if (leadMon.shiny) {
                nameplate(cp.x, cp.y + 0.3, TILE * 1.32 * (speciesOf(leadMon).scale ?? 1),
                  `✨ ${speciesOf(leadMon).name}`, leadMon.level, '#ffd54d');
              }
            },
          });
        }
      }
      objs.push({
        depth: pos.y + 0.35,
        draw: () => {
          const f = faceRef.current;
          /* DEMO cosmetic: equipped sparkle trail behind the player. */
          const trail = cosmeticById(stateRef.current.cosmeticsEquipped.trail);
          if (trail) {
            for (let i = 0; i < 7; i++) {
              const back = 0.25 + i * 0.16;
              const wob = Math.sin(t * 5 + i * 1.4) * 0.14;
              const txp = sx(pos.x - f.x * back + -f.y * wob);
              const typ = sy(pos.y + 0.3 - f.y * back + f.x * wob) - TILE * 0.12 - Math.abs(Math.sin(t * 4 + i)) * TILE * 0.14;
              const r = (7 - i * 0.7) * (TILE / 56) * (0.7 + 0.5 * Math.abs(Math.sin(t * 3.4 + i * 1.7)));
              ctx.fillStyle = trail.color;
              ctx.globalAlpha = 0.9 - i * 0.11;
              ctx.beginPath();
              ctx.moveTo(txp, typ - r); ctx.lineTo(txp + r * 0.32, typ - r * 0.32);
              ctx.lineTo(txp + r, typ); ctx.lineTo(txp + r * 0.32, typ + r * 0.32);
              ctx.lineTo(txp, typ + r); ctx.lineTo(txp - r * 0.32, typ + r * 0.32);
              ctx.lineTo(txp - r, typ); ctx.lineTo(txp - r * 0.32, typ - r * 0.32);
              ctx.closePath(); ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
          const h = drawPerson(pos.x, pos.y + 0.35, '#e63b2e', '#3a2415', f.x, f.y, moving, true, 0);
          const lvl = stateRef.current.party.length ? Math.max(...stateRef.current.party.map((m) => m.level)) : 1;
          /* DEMO cosmetic: equipped trainer name colour. */
          const nameCosmetic = cosmeticById(stateRef.current.cosmeticsEquipped.nameColor);
          nameplate(pos.x, pos.y + 0.35, h + TILE * 0.18, stateRef.current.trainerName || 'You', lvl,
            nameCosmetic ? nameCosmetic.color : '#a5f29b');
        },
      });

      objs.sort((a, b) => a.depth - b.depth);
      for (const o of objs) o.draw();

      /* soft vignette + sun glow */
      const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,40,60,.20)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

      drawMinimap(minimapRef.current, pos);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, battle, dialogue, panel, currentEvoKey, shrinePopup, storeOpen]);

  /* Whole-world minimap: terrain is pre-rendered once to an offscreen canvas,
     so each frame only blits it and draws the moving dots. */
  function minimapBase(): HTMLCanvasElement {
    if (minimapBaseRef.current) return minimapBaseRef.current;
    const base = document.createElement('canvas');
    base.width = MAP_W * 4; base.height = MAP_H * 4;
    const ctx = base.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#69b455'; ctx.fillRect(0, 0, base.width, base.height);
      const colors: Record<string, string> = {
        '=': '#c9a86a', 'P': '#a97c50', ',': '#3d7a34', W: '#4aa8d9', T: '#2c6e35', f: '#579b44',
        r: '#c2a878', s: '#f0dcab', B: '#a97c50', R: '#8d949c', M: '#7c8794', '#': '#a97c50', F: '#f29bb4',
      };
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const color = MAP[y][x] === ',' ? (x >= 145 && y < 45 ? '#cfe8f7' : x >= 140 && y >= 40 && y < 85 ? '#b79ce0' : x >= 110 && x < 162 && y >= 70 ? '#57b8a2' : x >= 75 && x < 125 && y >= 88 ? '#d9b45c' : x >= 115 && y < 48 ? '#8fa5b8' : x >= 112 && y >= 72 ? '#e08a3c' : '#3d7a34') : colors[MAP[y][x]];
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(x * 4, y * 4, 4.5, 4.5);
        }
      }
      for (const b of BUILDINGS) {
        ctx.fillStyle = b.roof;
        ctx.fillRect(b.x * 4, b.y * 4, b.w * 4, b.h * 4);
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4;
        ctx.strokeRect(b.x * 4, b.y * 4, b.w * 4, b.h * 4);
      }
    }
    minimapBaseRef.current = base;
    return base;
  }
  function drawMinimap(canvas: HTMLCanvasElement | null, pos: { x: number; y: number }, labels = false) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width; const H = canvas.height;
    const cw = W / MAP_W; const ch = H / MAP_H;
    ctx.drawImage(minimapBase(), 0, 0, W, H);
    if (labels) {
      const areas: [string, number, number][] = [
        ['Whisperwood Forest', 14, 15], ['Mirror Lake', 48, 21], ['Pebblebrook Village', 69, 25],
        ['Summit Gym', 89, 17], ['Bramblevale Town', 11, 44], ['Sunpetal Route', 40, 44], ['Cinder Hills', 74, 52],
      ];
      ctx.font = `800 ${Math.max(11, W / 34)}px 'Baloo 2', Nunito, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [name, ax, ay] of areas) {
        ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(10,30,20,.75)';
        ctx.strokeText(name, ax * cw, ay * ch);
        ctx.fillStyle = '#fff';
        ctx.fillText(name, ax * cw, ay * ch);
      }
    }
    ctx.fillStyle = '#ffd54d';
    for (const npc of NPCS) {
      ctx.beginPath(); ctx.arc(npc.x * cw, npc.y * ch, labels ? 3.4 : 2, 0, 7); ctx.fill();
    }
    /* legendary shrine star markers (gray once caught / dormant) */
    for (const shrine of SHRINES) {
      const dormant = !!stateRef.current.flags[`legend_caught_${shrine.speciesId}`];
      const cxp = shrine.x * cw; const cyp = shrine.y * ch;
      const r = labels ? 8 : 5;
      ctx.fillStyle = dormant ? '#8d949c' : '#ffd54d';
      ctx.strokeStyle = 'rgba(90,60,0,.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2;
        const rad = i % 2 === 0 ? r : r * 0.45;
        const pxp = cxp + Math.cos(ang) * rad; const pyp = cyp + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(pxp, pyp); else ctx.lineTo(pxp, pyp);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(pos.x * cw, pos.y * ch, labels ? 7 : 4.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#e63b2e';
    ctx.beginPath(); ctx.arc(pos.x * cw, pos.y * ch, labels ? 4.8 : 3.1, 0, 7); ctx.fill();
  }
  useEffect(() => {
    if (panel === 'map') drawMinimap(bigmapRef.current, posRef.current, true);
  }, [panel]);

  /* ---------- DEMO gem store logic (no real payments) ---------- */
  function openStore(tab: typeof storeTab = 'gems') {
    setStoreTab(tab); setStoreMsg(''); setStoreOpen(true); setStoreNow(Date.now());
  }
  function recordPurchase(label: string, price: string, id?: string) {
    setPurchaseHistory((h) => [{
      id: id || `p${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(), label, price,
    }, ...h].slice(0, 30));
  }
  function grantOffer(offer: CheckoutOffer, stripeSessionId?: string) {
    if (offer.gems) setGems((g) => g + (offer.gems || 0));
    if (offer.id === 'starterPack') {
      setGems((g) => g + 300);
      changeInventory('grandBall', 5); changeInventory('superTonic', 5); changeInventory('xpCandy', 2);
    } else if (offer.id === 'limitedBundle') {
      setGems((g) => g + 900);
      changeInventory('ultraBall', 3); changeInventory('levelBonbon', 1); changeInventory('xpIncense', 1);
    } else if (offer.id === 'monthlyPass') {
      setMonthlyPass((p) => ({
        until: Math.max(Date.now(), p.until) + 30 * 24 * 3600 * 1000,
        lastClaimDay: p.lastClaimDay,
      }));
    }
    recordPurchase(offer.label, stripeSessionId ? offer.price : `${offer.price} (demo)`, stripeSessionId);
  }
  async function startStripeCheckout(offer: CheckoutOffer) {
    const session = await sbEnsureSession();
    if (!session || guestMode) { setCheckout(null); setStoreMsg('Log in with your account first — purchases are tied to your account.'); showNotice('Log in first — purchases are tied to your account.'); return; }
    setCheckout({ offer, stage: 'processing', method: 'Stripe' });
    try {
      const res = await fetch('/api/create-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ offerId: offer.id }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || 'Checkout is not set up yet.');
      window.location.href = data.url;
    } catch (e: any) {
      setCheckout(null);
      setStoreMsg(`Could not start checkout: ${e?.message || 'unknown error'}`);
      showNotice(`Could not start checkout: ${e?.message || 'unknown error'}`);
    }
  }
  function payDemo() { if (checkout && checkout.stage === 'pay') void startStripeCheckout(checkout.offer); }
  const stripeCheckedRef = useRef(false);
  const claimedStripeRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!started || guestMode || stripeCheckedRef.current) return;
    const q = new URLSearchParams(window.location.search);
    const sid = q.get('session_id');
    if (q.get('stripe') === 'cancelled') { window.history.replaceState({}, '', window.location.pathname); showNotice('Checkout cancelled — nothing was charged.'); return; }
    if (q.get('stripe') !== 'success' || !sid) return;
    stripeCheckedRef.current = true;
    void (async () => {
      try {
        const session = await sbEnsureSession(); if (!session) return;
        const res = await fetch('/api/verify-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ sessionId: sid }) });
        const data = await res.json().catch(() => ({}));
        window.history.replaceState({}, '', window.location.pathname);
        if (!res.ok || !data.paid) { showNotice('Payment not confirmed yet — reopen the store in a minute.'); return; }
        if (purchaseHistory.some((p) => p.id === sid) || claimedStripeRef.current.has(sid)) { showNotice('That purchase was already added to your account.'); return; }
        claimedStripeRef.current.add(sid);
        const offer = [...GEM_BUNDLES, ...SPECIAL_OFFERS].find((o) => o.id === data.offerId);
        if (offer) { grantOffer(offer, sid); setStoreMsg(`✓ ${offer.label} added to your account!`); setStoreOpen(true); scheduleSaveSoon(); }
      } catch { showNotice('Could not verify payment — reopen the game to retry.'); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, guestMode]);
  const pendingCheckedRef = useRef(false);
  useEffect(() => {
    if (!started || guestMode || pendingCheckedRef.current) return;
    pendingCheckedRef.current = true;
    void (async () => {
      try {
        const session = await sbEnsureSession(); if (!session) return;
        const res = await fetch('/api/pending-purchases', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: '{}' });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const list: { sessionId: string; offerId: string }[] = Array.isArray(data.purchases) ? data.purchases : [];
        let granted = 0;
        for (const item of list) {
          if (claimedStripeRef.current.has(item.sessionId)) continue;
          if (purchaseHistory.some((x) => x.id === item.sessionId)) continue;
          const offer = [...GEM_BUNDLES, ...SPECIAL_OFFERS].find((o) => o.id === item.offerId);
          if (!offer) continue;
          claimedStripeRef.current.add(item.sessionId);
          grantOffer(offer, item.sessionId); granted++;
        }
        if (granted) { showNotice('✓ Paid purchase added to your account!'); scheduleSaveSoon(); }
      } catch { /* webhook table not set up yet */ }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, guestMode]);
  function requestSpend(kind: 'cosmetic' | 'boost', id: string, name: string, price: number) {
    if (kind === 'boost' && id === 'extraSlot' && gemBoosts.extraSlots >= 2) {
      setStoreMsg('Party is already at the demo maximum of 8 slots.');
      return;
    }
    if (gems < price) { setInsufficient({ name, price }); return; }
    setPendingSpend({ kind, id, name, price });
  }
  function confirmSpend() {
    if (!pendingSpend) return;
    const { kind, id, name, price } = pendingSpend;
    if (gems < price) { setPendingSpend(null); setInsufficient({ name, price }); return; }
    setGems((g) => Math.max(0, g - price));
    if (kind === 'cosmetic') {
      const def = cosmeticById(id);
      if (def) {
        setCosmeticsOwned((o) => (o.includes(id) ? o : [...o, id]));
        setCosmeticsEquipped((e) => ({ ...e, [def.slot]: id }));
      }
      setStoreMsg(`✓ ${name} unlocked and equipped! (Demo — no real money spent.)`);
    } else if (id === 'xp2x') {
      setGemBoosts((b) => ({ ...b, xp2xUntil: Math.max(Date.now(), b.xp2xUntil) + 3600 * 1000 }));
      setStoreMsg('✓ 2× XP active for 1 hour! (Demo boost.)');
    } else if (id === 'shinyCharm') {
      setGemBoosts((b) => ({ ...b, shinyCharmUntil: Math.max(Date.now(), b.shinyCharmUntil) + 3600 * 1000 }));
      setStoreMsg('✓ Shiny Charm active for 1 hour — shiny odds now 1/100! (Demo boost.)');
    } else if (id === 'extraSlot') {
      setGemBoosts((b) => ({ ...b, extraSlots: Math.min(2, b.extraSlots + 1) }));
      setStoreMsg(`✓ Party slot unlocked — party cap is now ${partyCap + 1}! (Demo boost.)`);
    } else if (id === 'masterPack') {
      changeInventory('crownBall', 1); changeInventory('ultraBall', 5);
      setStoreMsg('✓ Master-Tier Ball Pack added to your bag: 1 Crown Ball + 5 Ultra Balls! (Demo.)');
    }
    recordPurchase(name, `💎 ${price} (demo)`);
    setPendingSpend(null);
    scheduleSaveSoon();
  }
  function toggleEquip(def: CosmeticDef) {
    setCosmeticsEquipped((e) => {
      const next = { ...e };
      if (next[def.slot] === def.id) delete next[def.slot];
      else next[def.slot] = def.id;
      return next;
    });
    setStoreMsg(cosmeticsEquipped[def.slot] === def.id ? `${def.name} unequipped.` : `✓ ${def.name} equipped!`);
    scheduleSaveSoon();
  }
  function claimMonthlyPass() {
    const today = new Date().toISOString().slice(0, 10);
    if (monthlyPass.until <= Date.now()) { setStoreMsg('No active Monthly Vale Pass — grab one above (demo).'); return; }
    if (monthlyPass.lastClaimDay === today) { setStoreMsg('Already claimed today — come back tomorrow for 50 more gems. (Demo pass.)'); return; }
    setMonthlyPass((p) => ({ ...p, lastClaimDay: today }));
    setGems((g) => g + 50);
    recordPurchase('Monthly Pass daily gems', '+💎 50 (demo)');
    setStoreMsg('✓ Claimed 50 Vale Gems from your Monthly Vale Pass! (Demo.)');
    scheduleSaveSoon();
  }
  function restorePurchases() {
    const msg = purchaseHistory.length
      ? `Demo restore: ${purchaseHistory.length} demo purchase${purchaseHistory.length === 1 ? '' : 's'} found on this profile — everything is already applied. No real purchases exist to restore.`
      : 'Demo restore: no demo purchases on this profile yet. No real purchases exist to restore.';
    setStoreMsg(msg);
    showNotice('Restore purchases (demo) — see the store message.');
  }

  /* ---------- items / shop ---------- */
  /* Autosave promptly after a buy/sell/use (the debounced effect also
     covers it; this just makes the save land sooner). No-op for guests. */
  function scheduleSaveSoon() {
    setTimeout(() => { void performSave(); }, 400);
  }
  function buyItem(itemId: string, qty: number) {
    const item = ITEMS[itemId];
    if (!item || qty < 1) return;
    if (battle) { setShopMsg('Finish the battle first — no shopping mid-fight!'); return; }
    const total = item.price * qty;
    if (money < total) {
      const msg = `Not enough coins — ${qty}× ${item.name} costs ${total}, you have ${money}. Win trainer battles to earn more.`;
      setShopMsg(msg); setStatus(msg);
      return;
    }
    setMoney((m) => Math.max(0, m - total));
    changeInventory(itemId, qty);
    const msg = `✓ Bought ${qty}× ${item.name} for ${total} coins. You now have ${(inventory[itemId] || 0) + qty}.`;
    setShopMsg(msg); setStatus(msg);
    scheduleSaveSoon();
  }
  function sellItem(itemId: string, qty: number) {
    const item = ITEMS[itemId];
    if (!item || qty < 1) return;
    if (battle) { setShopMsg('Finish the battle first — no selling mid-fight!'); return; }
    if (item.sellable === false) {
      const msg = `The shop won't buy back a ${item.name} — it's far too rare.`;
      setShopMsg(msg); setStatus(msg);
      return;
    }
    const owned = inventory[itemId] || 0;
    if (owned < qty) {
      const msg = owned === 0
        ? `You don't own any ${item.name}s to sell.`
        : `You only own ${owned}× ${item.name} — lower the quantity to sell.`;
      setShopMsg(msg); setStatus(msg);
      return;
    }
    const total = sellPriceOf(item) * qty;
    changeInventory(itemId, -qty);
    setMoney((m) => m + total);
    const msg = `✓ Sold ${qty}× ${item.name} for ${total} coins.`;
    setShopMsg(msg); setStatus(msg);
    scheduleSaveSoon();
  }
  /* Use a healing/boost item outside battle on party[index]
     (index -1 for target-less items like XP Incense).
     Returns true when the item was consumed. */
  function useItemOutside(itemId: string, index: number): boolean {
    const item = ITEMS[itemId];
    if (!item) return false;
    if (battle) { setStatus('Use ITEMS in battle instead.'); return false; }
    if ((inventory[itemId] || 0) <= 0) {
      setStatus(`No ${item.name}s left — visit the shop.`);
      showNotice(`No ${item.name}s left — visit the shop.`);
      return false;
    }
    if (item.xpIncense) {
      changeInventory(itemId, -1);
      trackDaily('itemUse');
      setXpBoostLeft((n) => n + 3);
      const msg = `🪔 XP Incense lit — the next ${xpBoostLeft + 3} XP awards are doubled!`;
      setStatus(msg); showNotice(msg);
      scheduleSaveSoon();
      return true;
    }
    const mon = party[index];
    if (!mon) return false;
    const name = speciesOf(mon).name;
    const fail = (msg: string) => { setStatus(msg); showNotice(msg); return false; };
    if (item.cat === 'healing') {
      if (item.revive && mon.hp > 0) return fail(`${name} hasn't fainted — a Revival Herb won't help.`);
      if (!item.revive && mon.hp <= 0) return fail(`${name} has fainted — use a Revival Herb instead.`);
      if (!item.revive && mon.hp >= maxHp(mon)) return fail(`${name} is already at full HP.`);
      const newHp = item.revive ? Math.max(1, Math.floor(maxHp(mon) / 2))
        : item.fullHeal ? maxHp(mon)
        : Math.min(maxHp(mon), mon.hp + (item.heal || 0));
      changeInventory(itemId, -1);
      trackDaily('itemUse');
      setParty((p) => p.map((m, i) => i === index ? { ...m, hp: newHp } : m));
      const msg = item.revive ? `${name} was revived with ${newHp} HP!` : `${name} recovered to ${newHp} HP.`;
      setStatus(msg); showNotice(msg);
      scheduleSaveSoon();
      return true;
    }
    if (item.xp || item.levelUp) {
      if (mon.level >= 100) return fail(`${name} is already level 100.`);
      const amount = item.levelUp ? xpNeed(mon.level) - mon.xp : (item.xp || 0);
      const awarded = awardXp(mon, amount);
      trackDaily('levelUp', awarded.mon.level - mon.level);
      const newParty = party.map((m, i) => i === index ? awarded.mon : m);
      changeInventory(itemId, -1);
      setParty(newParty);
      const msg = awarded.logs.join(' ');
      setStatus(msg); showNotice(msg);
      scheduleSaveSoon();
      if (eligibleEvolutions(newParty).length) {
        setPanel(null); setPickerItem(null);
        queueEvolutions(newParty);
      }
      return true;
    }
    if (item.evoStone) {
      const fromId = resolveSpeciesId(mon.speciesId);
      const evo = EVOLUTIONS[fromId];
      if (!evo) return fail(`${name} has no further form to evolve into.`);
      if (evoQueue.some((j) => j.uid === mon.uid)) return fail(`${name} is already about to evolve!`);
      changeInventory(itemId, -1);
      trackDaily('itemUse');
      setPickerItem(null);
      setPanel(null);
      setEvoQueue((q) => [...q, { uid: mon.uid, fromId, toId: evo.to, level: mon.level, fromStone: true }]);
      const msg = `💎 The Vale Evolution Stone glows — ${name} is evolving into ${SPECIES[evo.to].name}!`;
      setStatus(msg); showNotice(msg);
      scheduleSaveSoon();
      return true;
    }
    return fail(`${item.name} can only be used in battle.`);
  }
  function usePotionOutside(index: number) {
    if (index < 0 || !party[index]) {
      setStatus(potions <= 0 ? 'No Berry Tonics left.' : 'No hurt monster needs a Berry Tonic right now.');
      showNotice(potions <= 0 ? 'No Berry Tonics left — visit the shop.' : 'Everyone is at full HP.');
      return;
    }
    useItemOutside('berryTonic', index);
  }
  function sendChat() {
    const text = chatInput.trim();
    if (!text) return;
    setChat((c) => [...c.slice(-29), { channel: 'Local', color: '#8be28b', from: trainerName || 'You', text }]);
    setChatInput('');
  }
  /* ---------- virtual joystick ---------- */
  const JOY_MAX = 36; // knob travel radius in px
  function joyUpdate(e: React.PointerEvent) {
    const base = joyBaseRef.current;
    if (!base) return;
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > JOY_MAX) { dx = (dx / d) * JOY_MAX; dy = (dy / d) * JOY_MAX; }
    joyRef.current = { x: dx / JOY_MAX, y: dy / JOY_MAX };
    setKnob({ x: dx, y: dy });
  }
  function joyStart(e: React.PointerEvent) {
    e.preventDefault();
    joyActiveRef.current = true;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    joyUpdate(e);
  }
  function joyEnd(e: React.PointerEvent) {
    if (!joyActiveRef.current) return;
    joyActiveRef.current = false;
    joyRef.current = { x: 0, y: 0 };
    setKnob({ x: 0, y: 0 });
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }
  function viewUpdate(e: React.PointerEvent) {
    const base = viewBaseRef.current;
    if (!base) return;
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > JOY_MAX) { dx = (dx / d) * JOY_MAX; dy = (dy / d) * JOY_MAX; }
    viewRef.current = { x: dx / JOY_MAX, y: dy / JOY_MAX };
    setViewKnob({ x: dx, y: dy });
  }
  function viewStart(e: React.PointerEvent) {
    e.preventDefault();
    viewActiveRef.current = true;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    viewUpdate(e);
  }
  function viewEnd(e: React.PointerEvent) {
    if (!viewActiveRef.current) return;
    viewActiveRef.current = false;
    viewRef.current = { x: 0, y: 0 };
    setViewKnob({ x: 0, y: 0 });
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }
  /* release the stick whenever movement gets disabled */
  useEffect(() => {
    if (battle || dialogue || panel || currentEvo || shrinePopup || storeOpen) {
      joyRef.current = { x: 0, y: 0 };
      joyActiveRef.current = false;
      setKnob({ x: 0, y: 0 });
      viewRef.current = { x: 0, y: 0 };
      viewActiveRef.current = false;
      setViewKnob({ x: 0, y: 0 });
    }
  }, [battle, dialogue, panel, currentEvo, shrinePopup, storeOpen]);

  const trainersBeaten = Object.keys(TRAINERS).filter((id) => flags[`trainer_${id}`]).length;
  const seenStage2 = dex.seen.some((id) => SPECIES[id] && stageOf(SPECIES[id]) === 2);
  const seenFinal = dex.seen.some((id) => SPECIES[id] && stageOf(SPECIES[id]) >= 3 && !SPECIES[id].legendary);
  const objectives = [
    { label: 'Catch a wild monster', progress: `${Math.min(party.length, 2)}/2 in party`, done: party.length > 1 },
    {
      label: 'Spot an evolved form',
      progress: seenFinal ? 'Final form spotted!' : seenStage2 ? 'Stage 2 spotted · final forms join from Whisperwood / Mirror Lake on' : 'Spawns roll Base 75 : Stage 2 50 : Final 25 where eligible',
      done: seenStage2 || seenFinal,
    },
    { label: 'Reach Mirror Lake', progress: flags.visited_lake ? 'Done' : 'North via Whisperwood', done: !!flags.visited_lake },
    { label: 'Visit Pebblebrook Village', progress: flags.visited_village ? 'Done' : 'Across the lake bridge', done: !!flags.visited_village },
    { label: 'Defeat 3 trainers', progress: `${Math.min(trainersBeaten, 3)}/3 beaten`, done: trainersBeaten >= 3 },
    { label: 'Win the Sunpetal Badge', progress: badge ? 'Champion!' : 'Summit Gym, far northeast', done: badge },
    { label: 'Win the Emberfall Badge', progress: flags.badge2 ? 'Two badges!' : 'Emberfall Basin, far southeast · Pyra Lv24-28', done: !!flags.badge2 },
    { label: 'Win the Mirror Badge', progress: flags.badge3 ? 'Three badges!' : 'Mirrorport, west shore of Mirror Lake · Marina Lv30-34', done: !!flags.badge3 },
    { label: 'Win the Storm Badge', progress: flags.badge8 ? '8 badges!' : 'Stormreach Town - Volta Lv60-64', done: !!flags.badge8 },
    { label: 'Win the Crystal Badge', progress: flags.badge7 ? '7 badges!' : 'Crystalford - Vesper Lv54-58', done: !!flags.badge7 },
    { label: 'Win the Dune Badge', progress: flags.badge6 ? '6 badges!' : 'Dunehaven - Bram Lv48-52', done: !!flags.badge6 },
    { label: 'Win the Coral Badge', progress: flags.badge5 ? '5 badges!' : 'Coral Bay Town - Nami Lv42-46', done: !!flags.badge5 },
    { label: 'Win the Verdant Badge', progress: flags.badge4 ? '4 badges!' : 'Verdant Hollow - Sylva Lv36-40', done: !!flags.badge4 },
    {
      label: 'Legendary shrines discovered',
      progress: `${SHRINES.filter((s) => flags[`shrine_discovered_${s.speciesId}`]).length}/8 · gold stars on the map`,
      done: SHRINES.every((s) => flags[`shrine_discovered_${s.speciesId}`]),
    },
    {
      label: 'Find a shiny monster (1/500)',
      progress: dex.shinyCaught.length
        ? `${dex.shinyCaught.length} shiny species caught ✨`
        : dex.shinySeen.length
          ? 'Shiny spotted — now catch one!'
          : 'Alternate colors + sparkles · any wild encounter or shrine',
      done: dex.shinyCaught.length > 0,
    },
    {
      label: 'Catch legendaries',
      progress: `${Object.values(SPECIES).filter((s) => s.legendary && dex.caught.includes(s.id)).length}/10 caught · shrines Lv45-55, bring Ultra Balls`,
      done: Object.values(SPECIES).filter((s) => s.legendary).every((s) => dex.caught.includes(s.id)),
    },
  ];

  /* ---------- Daily Quests + Achievements (derived for render) ---------- */
  const todayKey = localDateKey();
  const todaysDailyDefs = dailyQuestsForDate(todayKey);
  const effectiveDaily = dailyQuests.date === todayKey ? dailyQuests : freshDaily(todayKey);
  const shrinesDiscovered = SHRINES.filter((s) => flags[`shrine_discovered_${s.speciesId}`]).length;
  const legendariesCaughtDex = dex.caught.filter((id) => SPECIES[resolveSpeciesId(id)]?.legendary).length;
  const achievements = [
    { id: 'firstCatch', name: 'First Catch', desc: 'Catch your first wild monster', icon: '🔴', current: counters.catches, target: 1, coins: 300, gems: 0 },
    { id: 'dex10', name: 'Dex Explorer', desc: 'Catch 10 species (Dex)', icon: '📖', current: dex.caught.length, target: 10, coins: 500, gems: 0 },
    { id: 'dex25', name: 'Dex Ranger', desc: 'Catch 25 species (Dex)', icon: '📚', current: dex.caught.length, target: 25, coins: 0, gems: 15 },
    { id: 'dex40', name: 'Dex Master', desc: 'Catch 40 species (Dex)', icon: '👑', current: dex.caught.length, target: 40, coins: 0, gems: 40 },
    { id: 'catches25', name: 'Seasoned Catcher', desc: 'Catch 25 monsters total', icon: '🎯', current: counters.catches, target: 25, coins: 800, gems: 0 },
    { id: 'party6', name: 'Full Party', desc: 'Have 6 monsters in your party', icon: '🎒', current: party.length, target: 6, coins: 500, gems: 0 },
    { id: 'firstEvo', name: 'First Evolution', desc: 'Evolve a monster', icon: '🦋', current: Math.max(counters.evolutions, dex.evolved.length), target: 1, coins: 400, gems: 0 },
    { id: 'evo5', name: 'Evolution Expert', desc: 'Evolve 5 monsters', icon: '🌟', current: counters.evolutions, target: 5, coins: 0, gems: 15 },
    { id: 'trainer1', name: 'Trainer Tamer', desc: 'Beat 1 route trainer', icon: '⚔️', current: trainersBeaten, target: 1, coins: 400, gems: 0 },
    { id: 'trainer3', name: 'Route Rival', desc: 'Beat 3 route trainers', icon: '🥊', current: trainersBeaten, target: 3, coins: 700, gems: 0 },
    { id: 'trainerAll', name: 'Valley Victor', desc: 'Beat all 8 route trainers', icon: '🏅', current: trainersBeaten, target: 8, coins: 0, gems: 20 },
    { id: 'badge', name: 'Sunpetal Champion', desc: 'Win the Sunpetal Badge', icon: '🏆', current: badge ? 1 : 0, target: 1, coins: 0, gems: 25 },
    { id: 'zonesAll', name: 'Valley Wanderer', desc: 'Visit all 8 zones', icon: '🗺️', current: Math.max(counters.zonesVisited, zonesVisitedCount(flags)), target: 8, coins: 0, gems: 15 },
    { id: 'badge2', name: 'Emberfall Champion', desc: 'Win the Emberfall Badge', icon: '🔥', current: flags.badge2 ? 1 : 0, target: 1, coins: 0, gems: 40 },
    { id: 'badge3', name: 'Mirrorport Champion', desc: 'Win the Mirror Badge', icon: '🌊', current: flags.badge3 ? 1 : 0, target: 1, coins: 0, gems: 55 },
    { id: 'badge8', name: 'Storm Champion', desc: 'Win the Storm Badge', icon: '🏅', current: flags.badge8 ? 1 : 0, target: 1, coins: 0, gems: 150 },
    { id: 'badge7', name: 'Crystal Champion', desc: 'Win the Crystal Badge', icon: '🏅', current: flags.badge7 ? 1 : 0, target: 1, coins: 0, gems: 120 },
    { id: 'badge6', name: 'Dune Champion', desc: 'Win the Dune Badge', icon: '🏅', current: flags.badge6 ? 1 : 0, target: 1, coins: 0, gems: 100 },
    { id: 'badge5', name: 'Coral Champion', desc: 'Win the Coral Badge', icon: '🏅', current: flags.badge5 ? 1 : 0, target: 1, coins: 0, gems: 85 },
    { id: 'badge4', name: 'Verdant Champion', desc: 'Win the Verdant Badge', icon: '🏅', current: flags.badge4 ? 1 : 0, target: 1, coins: 0, gems: 70 },
    { id: 'shrines4', name: 'Shrine Seeker', desc: 'Discover 4 legendary shrines', icon: '⛩️', current: shrinesDiscovered, target: 4, coins: 600, gems: 0 },
    { id: 'shrines8', name: 'Shrine Sage', desc: 'Discover all 8 legendary shrines', icon: '🔮', current: shrinesDiscovered, target: 8, coins: 0, gems: 25 },
    { id: 'legendary1', name: 'Legend Catcher', desc: 'Catch a legendary monster', icon: '⭐', current: Math.max(counters.legendariesCaught, legendariesCaughtDex), target: 1, coins: 0, gems: 20 },
    { id: 'legendary5', name: 'Legend Keeper', desc: 'Catch 5 legendary monsters', icon: '🌌', current: Math.max(counters.legendariesCaught, legendariesCaughtDex), target: 5, coins: 0, gems: 50 },
    { id: 'shinySeen', name: 'Shiny Spotter', desc: 'See a shiny monster', icon: '👀', current: dex.shinySeen.length, target: 1, coins: 500, gems: 0 },
    { id: 'shinyCaught', name: 'Shiny Hunter', desc: 'Catch a shiny monster', icon: '✨', current: Math.max(counters.shiniesCaught, dex.shinyCaught.length), target: 1, coins: 0, gems: 30 },
    { id: 'level25', name: 'Rising Star', desc: 'Reach Lv25 with any monster', icon: '⬆️', current: playerLevel, target: 25, coins: 600, gems: 0 },
    { id: 'level40', name: 'Vale Ace', desc: 'Reach Lv40 with any monster', icon: '🚀', current: playerLevel, target: 40, coins: 0, gems: 25 },
    { id: 'coins10000', name: 'Coin Tycoon', desc: 'Earn 10,000 coins from battles (lifetime)', icon: '🪙', current: counters.coinsEarned, target: 10000, coins: 0, gems: 20 },
    { id: 'wildWins25', name: 'Wild Champion', desc: 'Win 25 wild battles', icon: '🌿', current: counters.wildWins, target: 25, coins: 800, gems: 0 },
    { id: 'fish5', name: 'Keen Angler', desc: 'Hook 5 monsters while fishing', icon: '🎣', current: counters.fish || 0, target: 5, coins: 600, gems: 0 },
    { id: 'fish25', name: 'Master Angler', desc: 'Hook 25 monsters while fishing', icon: '🐟', current: counters.fish || 0, target: 25, coins: 0, gems: 20 },
    { id: 'heals10', name: 'Regular Patient', desc: 'Heal at a center 10 times', icon: '💖', current: counters.heals, target: 10, coins: 400, gems: 0 },
  ].map((a) => ({ ...a, complete: a.current >= a.target, claimed: claimedAchievements.includes(a.id) }));
  const bonusReady = todaysDailyDefs.every((d) => effectiveDaily.claimed.includes(d.id))
    && !effectiveDaily.claimed.includes('bonusChest');
  const claimableCount = todaysDailyDefs.filter((d) =>
    (effectiveDaily.progress[d.id] || 0) >= d.target && !effectiveDaily.claimed.includes(d.id)).length
    + (bonusReady ? 1 : 0)
    + achievements.filter((a) => a.complete && !a.claimed).length;
  const claimableAchievementIds = achievements.filter((a) => a.complete && !a.claimed).map((a) => a.id).join(',');
  /* Toast only achievements newly crossed during play: the first
     claimable set after login is recorded silently (badge shows count). */
  useEffect(() => {
    if (!started) { prevClaimableRef.current = null; return; }
    const ids = claimableAchievementIds ? claimableAchievementIds.split(',') : [];
    if (prevClaimableRef.current === null) { prevClaimableRef.current = new Set(ids); return; }
    const fresh = ids.filter((id) => !prevClaimableRef.current!.has(id));
    if (fresh.length) {
      const a = achievements.find((x) => x.id === fresh[0]);
      showQuestNotice(fresh.length === 1
        ? `🏆 Achievement ready to claim: ${a?.name} (${rewardLabel({ coins: a?.coins, gems: a?.gems })}) — see the Awards tab!`
        : `🏆 ${fresh.length} achievements ready to claim — see the Awards tab!`);
    }
    prevClaimableRef.current = new Set(ids);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, claimableAchievementIds]);

  const filteredProfiles = profiles.filter((p) =>
    profileDisplayName(p).toLowerCase().includes(searchQuery.trim().toLowerCase()));
  const createNameError = newTrainerName ? validateTrainerName(newTrainerName, profiles) : '';
  const autosaveLabel = guestMode
    ? 'Guest · not saved'
    : autosaveStatus === 'saving' ? 'Saving…'
    : autosaveStatus === 'saved' ? `Saved ✓ ${lastSavedTime} · fixes6`
    : autosaveStatus === 'error' ? 'Autosave failed · will retry'
    : lastSavedTime ? `Autosave on · last ${lastSavedTime}` : 'Autosave on';

  /* ---------------- render ---------------- */

  const screen = !started ? (
      <div className="min-h-screen overflow-x-clip">
        <div className="mx-auto w-full max-w-6xl px-3 pb-10 pt-5 sm:px-5">
          <p className="font-display text-sm font-bold tracking-[0.3em] text-white drop-shadow">POCKET VALE ONLINE</p>
          <h1 className="font-display mt-1 text-[clamp(1.7rem,5vw,2.8rem)] font-extrabold leading-tight text-white drop-shadow-[0_3px_0_rgba(20,70,110,.45)]">
            {loadingSave ? 'Connecting to Bramblevale...'
              : authFlow === 'create' ? 'Create your trainer account'
              : authFlow === 'starter' ? 'Choose your first partner'
              : sbUser ? 'Your trainer' : 'Log in'}
          </h1>
          {loadingSave ? (
            <div className="mmo-panel-solid anim-pop mt-8 flex flex-col items-center gap-3 px-6 py-16 text-center">
              <Loader2 className="animate-spin text-[#7ec8f7]" size={38} />
              <p className="font-black">Loading your account...</p>
            </div>
          ) : authFlow !== 'starter' ? (
            <main className="anim-pop mx-auto mt-6 w-full max-w-2xl">
              <section className="mmo-panel-solid px-5 py-5">
                <p className="text-sm font-semibold leading-snug text-white/80">
                  {sbUser
                    ? `Signed in as ${sbUser.email || 'your account'}. Your trainer autosaves to the cloud, so you can play on any device.`
                    : 'Log in with your email and password. Your trainer and progress are saved to your account in the cloud.'}
                </p>
                {sbUser && (
                  <button type="button" className="btn btn-soft mt-3 !min-h-[38px] text-sm" onClick={() => void handleSignOutAccount()}>
                    Sign out
                  </button>
                )}
                {profilesError && (
                  <div className="mt-4 rounded-2xl border border-[#ffb199]/60 bg-[#e63b2e]/20 px-4 py-3">
                    <p className="wrap-anywhere text-sm font-bold text-[#ffd9d2]">{profilesError}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-teal !min-h-[40px]" onClick={() => void loadProfiles()}>
                        <RefreshCw size={16} /> Retry
                      </button>
                      <button type="button" className="btn btn-soft !min-h-[40px]" onClick={playGuest}>
                        <Play size={16} /> Play offline (not saved)
                      </button>
                    </div>
                  </div>
                )}
{!sbUser ? (
                  <div className="mt-4">
                    <label htmlFor="auth-email" className="font-display text-lg font-bold">Email</label>
                    <input id="auth-email" type="email" value={authEmail} autoComplete="email"
                      onChange={(e) => { setAuthEmail(e.target.value); setStatus(''); }}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />
                    <label htmlFor="auth-password" className="font-display mt-4 block text-lg font-bold">Password</label>
                    <input id="auth-password" type="password" value={authPassword} autoComplete="current-password"
                      onChange={(e) => { setAuthPassword(e.target.value); setStatus(''); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !authBusy) void handleAuth('login'); }}
                      placeholder="At least 6 characters"
                      className="mt-2 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />
                    {status && <p className="wrap-anywhere mt-2 text-sm font-black text-[#ffb199]" aria-live="polite">{status}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-primary" disabled={authBusy} onClick={() => void handleAuth('login')}>
                        <Play size={18} /> {authBusy ? 'Please wait...' : 'Log in'}
                      </button>
                      <button type="button" className="btn btn-teal" disabled={authBusy} onClick={() => void handleAuth('signup')}>
                        <UserPlus size={18} /> Create account
                      </button>
                      <button type="button" className="btn btn-soft" onClick={playGuest}>
                        Play as guest (not saved)
                      </button>
                    </div>
                  </div>
                ) : authFlow === 'create' ? (
                  <div className="mt-4">
                    <label htmlFor="trainer-name" className="font-display text-lg font-bold">Trainer username</label>
                    <input id="trainer-name" value={newTrainerName} maxLength={16} autoComplete="off"
                      onChange={(e) => { setNewTrainerName(e.target.value); setStatus(''); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !createNameError && newTrainerName) confirmCreateName(); }}
                      placeholder="e.g. Ash_Ketchum99"
                      className="mt-2 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />
                    <p className="mt-1.5 text-[13px] font-bold text-white/65">
                      3–16 characters: letters, numbers, underscores. This is your in-game trainer name.
                    </p>
                    {(createNameError || status) && (
                      <p className="wrap-anywhere mt-2 text-sm font-black text-[#ffb199]" aria-live="polite">
                        {createNameError || status}
                      </p>
                    )}
                    {newTrainerName && !createNameError && (
                      <p className="mt-2 text-sm font-black text-[#a5f29b]">✓ “{newTrainerName.trim()}” is available.</p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-primary" disabled={!newTrainerName || !!createNameError}
                        onClick={confirmCreateName}>
                        <UserPlus size={18} /> Create account · choose starter
                      </button>
                      <button type="button" className="btn btn-soft" onClick={() => { setAuthFlow('login'); setStatus(''); }}>
                        Back
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {profiles.length > 3 && (
                      <div className="relative mt-4">
                        <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                        <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search trainer profiles..."
                          aria-label="Search trainer profiles"
                          className="w-full rounded-xl border border-white/30 bg-black/40 py-2.5 pl-9 pr-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />
                      </div>
                    )}
                    <div className="mt-4 grid gap-3">
                      {filteredProfiles.map((profile) => {
                        const v = profile.value;
                        const leadMon = v.party.find((m) => m.hp > 0) || v.party[0];
                        const leadSpecies = SPECIES[resolveSpeciesId(leadMon.speciesId)];
                        const legends = legendaryCaughtCount(v);
                        return (
                          <article key={profile.id} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-3">
                            <div className="relative shrink-0">
                              <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-full border-2 border-white/60 bg-gradient-to-b from-[#a8dcf7] to-[#b7e39a]">
                                <MonsterSprite species={leadSpecies} shiny={!!leadMon.shiny}
                                  scale={Math.min(1.25, leadSpecies.scale ?? 1)} className="h-14 w-14" />
                              </div>
                              {leadMon.shiny && (
                                <span aria-label="Shiny lead monster" className="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-white bg-[#f5b921] text-[11px] font-black text-[#402c00]">★</span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="wrap-anywhere font-display text-lg font-extrabold leading-tight">
                                {profileDisplayName(profile)}
                                {v.badge && <Trophy size={15} className="mb-0.5 ml-1.5 inline text-[#ffd54d]" aria-label="Sunpetal Badge earned" />}
                              </p>
                              <p className="wrap-anywhere text-[13px] font-bold leading-snug text-white/75">
                                {leadSpecies.name} Lv {leadMon.level} · Party {v.party.length}/{6 + Math.min(2, v.gemBoosts?.extraSlots || 0)} · {v.money ?? 0} coins{(v.gems ?? 0) > 0 ? ` · 💎 ${v.gems}` : ''}
                                {v.badge ? ' · Sunpetal Badge' : ''}
                                {legends > 0 ? ` · ★ ${legends}/10 legendaries` : ''}
                              </p>
                              <p className="text-[12px] font-bold text-[#7ec8f7]">{formatLastPlayed(profile)}</p>
                            </div>
                            <div className="col-span-2 flex gap-1.5">
                              <button type="button" className="btn btn-primary !min-h-[42px] flex-1 !px-3.5" onClick={() => openProfile(profile)}>
                                <Play size={16} /> {profile.id.startsWith('local:') ? 'Move to account & play' : 'Play'}
                              </button>
                              <button type="button" aria-label={`Delete profile ${profileDisplayName(profile)}`}
                                className="btn btn-soft !min-h-[42px] !px-3 text-sm"
                                onClick={() => { setDeleteTarget(profile); setDeleteConfirmText(''); setDeleteError(''); }}>
                                <Trash2 size={15} /> Delete
                              </button>
                            </div>
                          </article>
                        );
                      })}
                      {profiles.length === 0 && !profilesError && (
                        <p className="py-3 text-center text-sm font-bold text-white/70">
                          No trainer on this account yet — create one below. A save from this device will appear here to move into your account.
                        </p>
                      )}
                      {profiles.length > 0 && filteredProfiles.length === 0 && (
                        <p className="wrap-anywhere py-3 text-center text-sm font-bold text-white/70">
                          No trainer profile matches “{searchQuery}”.
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {!profiles.some((p) => !p.id.startsWith('local:')) && (
                        <button type="button" className="btn btn-primary" onClick={() => { setAuthFlow('create'); setStatus(''); }}>
                          <UserPlus size={18} /> New trainer
                        </button>
                      )}
                      <button type="button" className="btn btn-soft" onClick={playGuest}>
                        <Play size={17} /> Play offline (not saved)
                      </button>
                    </div>
                  </>
                )}
              </section>

              {/* rename legacy save on first login */}
              {renameTarget && (
                <div className="modal-overlay z-40" role="presentation" onClick={() => setRenameTarget(null)}>
                  <div className="mmo-panel-solid anim-pop modal-card px-5 py-4" role="dialog"
                    aria-label="Name your trainer profile" onClick={(e) => e.stopPropagation()}>
                    <h2 className="font-display text-xl font-extrabold">Name this trainer profile</h2>
                    <p className="mt-1 text-sm font-semibold leading-snug text-white/80">
                      This is your existing save from before trainer profiles. Give it a trainer
                      username, or keep playing as “Trainer” — your party and progress stay exactly as they are.
                    </p>
                    <label htmlFor="rename-trainer" className="mt-3 block text-sm font-black text-white/75">Trainer username</label>
                    <input id="rename-trainer" value={renameText} maxLength={16} autoComplete="off"
                      onChange={(e) => { setRenameText(e.target.value); setRenameError(''); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' && renameText) submitRename(); }}
                      placeholder="e.g. Ash_Ketchum99"
                      className="mt-1.5 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-2.5 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />
                    {renameError && <p className="wrap-anywhere mt-2 text-sm font-black text-[#ffb199]" aria-live="polite">{renameError}</p>}
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-primary" disabled={!renameText} onClick={submitRename}>
                        <Play size={16} /> Save name &amp; log in
                      </button>
                      <button type="button" className="btn btn-teal" onClick={() => loginProfile(renameTarget, 'Trainer')}>
                        Keep “Trainer” &amp; log in
                      </button>
                      <button type="button" className="btn btn-soft" onClick={() => setRenameTarget(null)}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}

              {/* delete profile confirmation */}
              {deleteTarget && (
                <div className="modal-overlay z-40" role="presentation" onClick={() => setDeleteTarget(null)}>
                  <div className="mmo-panel-solid anim-pop modal-card px-5 py-4" role="dialog"
                    aria-label={`Delete profile ${profileDisplayName(deleteTarget)}`} onClick={(e) => e.stopPropagation()}>
                    <h2 className="font-display wrap-anywhere text-xl font-extrabold">
                      Delete “{profileDisplayName(deleteTarget)}”?
                    </h2>
                    <p className="mt-1 text-sm font-semibold leading-snug text-white/80">
                      This permanently deletes only this trainer profile — its party, Dex, coins,
                      and progress. Other profiles are untouched. Type the trainer name to confirm.
                    </p>
                    <label htmlFor="delete-confirm" className="mt-3 block text-sm font-black text-white/75">
                      Type “{profileDisplayName(deleteTarget)}” to confirm
                    </label>
                    <input id="delete-confirm" value={deleteConfirmText} autoComplete="off"
                      onChange={(e) => { setDeleteConfirmText(e.target.value); setDeleteError(''); }}
                      className="mt-1.5 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-2.5 text-base font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#ffb199]" />
                    {deleteError && <p className="wrap-anywhere mt-2 text-sm font-black text-[#ffb199]" aria-live="polite">{deleteError}</p>}
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-primary"
                        disabled={deleteConfirmText !== profileDisplayName(deleteTarget)}
                        onClick={() => void deleteProfile()}>
                        <Trash2 size={16} /> Delete profile
                      </button>
                      <button type="button" className="btn btn-soft" onClick={() => setDeleteTarget(null)}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}
            </main>
          ) : (
            <main className="anim-pop mt-6">
              <section className="mmo-panel-solid mb-5 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="wrap-anywhere font-display text-lg font-bold">
                    {guestMode ? 'Playing as guest — progress will not be saved' : `New trainer: ${pendingTrainerName}`}
                  </p>
                  <p className="text-sm font-semibold text-white/75">
                    {guestMode
                      ? 'Create a trainer profile from the login screen to autosave your adventure.'
                      : 'Pick a partner and your profile is created — then it autosaves as you play.'}
                  </p>
                </div>
                <button type="button" className="btn btn-soft" disabled={creatingProfile}
                  onClick={() => { setGuestMode(false); guestRef.current = false; setAuthFlow(pendingTrainerName ? 'create' : 'login'); }}>
                  Back
                </button>
              </section>
              <div className="grid gap-4 sm:grid-cols-3">
                {STARTERS.map((id) => {
                  const s = SPECIES[id];
                  return (
                    <article key={id} className="starter-card">
                      <div className="relative flex justify-center px-4 pt-5"
                        style={{ background: `linear-gradient(180deg, #a8dcf7 0%, ${s.belly} 70%, #b7e39a 100%)` }}>
                        <div className="absolute bottom-3 h-5 w-32 rounded-[50%] bg-black/15" />
                        <MonsterSprite species={s} className="anim-bob relative h-44 w-44 sm:h-56 sm:w-56" />
                      </div>
                      <div className="px-5 pb-5 pt-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-2xl font-extrabold">{s.name}</h2>
                          <TypeChip type={s.type} />
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[var(--muted)]">{s.desc}</p>
                        <dl className="mt-3 grid grid-cols-4 gap-1 text-center text-xs font-black">
                          {[['HP', s.hp], ['ATK', s.atk], ['DEF', s.def], ['SPD', s.spd]].map(([k, v]) => (
                            <div key={k as string} className="rounded-lg bg-[var(--surface-2)] px-1 py-1.5">
                              <dt className="text-[10px] text-[var(--muted)]">{k}</dt><dd>{v}</dd>
                            </div>
                          ))}
                        </dl>
                        <p className="mt-3 text-sm font-bold">
                          Moves: {movesOf({ uid: 'x', speciesId: id, level: 5, xp: 0, hp: 1 }).map((m) => MOVES[m].name).join(' • ')}
                        </p>
                        <p className="mt-1 text-sm font-black text-[#0e7c86]">
                          Evolves at Lv16 into {SPECIES[EVOLUTIONS[id].to].name}, then Lv36 into {SPECIES[EVOLUTIONS[EVOLUTIONS[id].to].to].name}
                        </p>
                        <button type="button" className="btn btn-primary mt-4 w-full" disabled={creatingProfile}
                          onClick={() => void chooseStarter(id)}>
                          {creatingProfile
                            ? <><Loader2 size={18} className="animate-spin" /> Creating profile...</>
                            : <><Sparkles size={18} /> Choose {s.name}</>}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
              <section className="mmo-panel-solid mt-5 px-5 py-4">
                <h2 className="font-display text-lg font-bold">How to play</h2>
                <ul className="mt-2 grid gap-1.5 text-sm font-semibold text-white/80 sm:grid-cols-2">
                  <li>Trainer profiles autosave as you play — catches, battles, purchases, healing, and your position. Log out from the round menu buttons to switch trainers.</li>
                  <li>One seamless open world — walk from town to forest, lake, village, hills, and gym with no loading screens.</li>
                  <li>Move smoothly with WASD / arrow keys, or drag the on-screen joystick. Press E near people, signs, and doors.</li>
                  <li>Each area has its own wild monsters and levels — tall grass near town is gentle, the summit is not.</li>
                  <li>Weather rotates every 3 game hours and night falls at 18:00 — Shade types prowl at night, Splash types surface in rain, Spark types stir in storms. Heal free at red-roofed centers in Bramblevale and Pebblebrook, then challenge Captain Marisol far northeast, then Gym Leader Pyra in Emberfall Basin far southeast!</li>
                  <li>Shops in both towns (or the hotbar store button) sell better balls, tonics, revives, battle charms, XP candy, and an evolution stone — and buy items back at half price.</li>
                  <li>Monsters evolve as they level up — starters at Lv16 and Lv36, others at Lv18–28. Press B during evolution to cancel it until the next level-up.</li>
                  <li>Wild spawns roll by stage weight — Base 75 (~50%), Stage 2 50 (~33%), Final form 25 (~17%) where each stage is eligible.</li>
                  <li>✨ Shiny monsters: every wild encounter (and shrine challenge) has a 1 in 500 chance to be shiny — alternate colors with sparkles. Same stats and catch rate; it stays shiny in your party, as your follower, and through evolution.</li>
                </ul>
                {status && <p className="mt-3 text-sm font-black text-[#ffb199]" aria-live="polite">{status}</p>}
              </section>
            </main>
          )}
        </div>
      </div>
  ) : (
      <div className="relative w-full overflow-hidden bg-[#5db9f2]"
        style={{ height: 'calc(100dvh - var(--safe-area-inset-top))' }}>
        <h1 className="sr-only">{battle ? `Battle: ${battle.title}` : location}</h1>

        <div className={battle ? 'invisible' : ''} aria-hidden={!!battle}>
            <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full"
              aria-label="Bramblevale overworld. Move with WASD or arrow keys, press E to interact." />
            <canvas ref={glRef} className="pointer-events-none absolute inset-0 z-[5] block h-full w-full opacity-0 transition-opacity duration-500" aria-hidden="true" />
            {/* day-clock lighting tint + sun glow */}
            <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true"
              style={{
                background: `radial-gradient(ellipse 60% 45% at 18% 0%, rgba(255,240,190,.28), transparent 70%), linear-gradient(180deg, transparent 55%, rgba(20,60,40,.14))`,
                boxShadow: (() => {
                  const hour = parseInt(clock.slice(0, 2), 10);
                  return hour >= 18 || hour < 6
                    ? 'inset 0 0 0 999px rgba(30,40,110,.20)'
                    : hour >= 16 ? 'inset 0 0 0 999px rgba(255,140,60,.12)' : 'none';
                })(),
              }} />
        </div>

{!battle && (() => { const mins = parseInt(clock.slice(0, 2), 10) * 60 + parseInt(clock.slice(3, 5), 10); const w = weatherAtMinute(mins);
          if (w === 'Sunny') return null;
          const bg = w === 'Rain' || w === 'Storm'
            ? 'repeating-linear-gradient(105deg, transparent 0 18px, rgba(180,220,255,.20) 18px 19px, transparent 20px 36px)'
            : w === 'Snow'
            ? 'radial-gradient(circle, rgba(255,255,255,.85) 1.5px, transparent 2.5px)'
            : 'linear-gradient(180deg, rgba(230,238,245,.38), rgba(230,238,245,.18))';
          return <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true"
            style={{ background: bg, backgroundSize: w === 'Snow' ? '90px 90px' : undefined, opacity: w === 'Storm' ? 0.9 : 0.65 }} />;
        })()}

        {/* ---------- battle scene ---------- */}
        {battle && enemy && activeMon && (
          <div className="battle-scene anim-pop absolute inset-0 overflow-hidden" style={shakeKey ? { animation: `${shakeKey % 2 ? 'bv-shake' : 'bv-shake2'} .45s ease` } : undefined}>
            <style>{`
              @media (orientation: landscape) and (max-height: 540px) {
                .hud-card { transform: scale(.7); transform-origin: top left; }
                .minimap-wrap { transform: scale(.66); transform-origin: top right; }
                .joy-left, .joy-right { width: 92px !important; height: 92px !important; bottom: 70px !important; }
                .joy-left { left: 14px !important; } .joy-right { right: 14px !important; }
                .hotbar-row { bottom: 6px !important; transform: translateX(-50%) scale(.82); transform-origin: bottom center; }
                .menu-row { top: 50% !important; bottom: auto !important; right: 8px !important; flex-direction: column !important; gap: 6px !important; transform: translateY(-50%) scale(.82); transform-origin: center right; }
              }
              @keyframes bv-shake { 0%,100%{transform:translate(0,0)} 20%{transform:translate(-7px,3px)} 40%{transform:translate(6px,-3px)} 60%{transform:translate(-5px,-2px)} 80%{transform:translate(4px,2px)} }
              @keyframes bv-shake2 { 0%,100%{transform:translate(0,0)} 20%{transform:translate(-7px,3px)} 40%{transform:translate(6px,-3px)} 60%{transform:translate(-5px,-2px)} 80%{transform:translate(4px,2px)} }
              @keyframes bv-burst { 0%{transform:translate(-50%,-50%) scale(.25);opacity:.95} 100%{transform:translate(-50%,-50%) scale(1.5);opacity:0} }
              @keyframes bv-rise { 0%{transform:translate(-50%,0) scale(.6);opacity:0} 25%{opacity:1} 100%{transform:translate(-50%,-90px) scale(1.25);opacity:0} }
              @keyframes bv-flash { 0%{opacity:.75} 100%{opacity:0} }
              @keyframes bv-enter-l { 0%{transform:translateX(-46vw);opacity:0} 100%{transform:translateX(0);opacity:1} }
              @keyframes bv-enter-r { 0%{transform:translateX(46vw);opacity:0} 100%{transform:translateX(0);opacity:1} }
              @keyframes bv-miss { 0%{transform:translate(-50%,0) rotate(-6deg);opacity:0} 25%{opacity:1} 100%{transform:translate(-30%,-56px) rotate(5deg);opacity:0} }
            `}</style>
            <svg className="anim-drift absolute left-0 top-0 h-[46%] w-[110%]" viewBox="0 0 1200 320" preserveAspectRatio="none" aria-hidden="true">
              <ellipse cx="180" cy="70" rx="120" ry="30" fill="rgba(255,255,255,.9)" />
              <ellipse cx="760" cy="48" rx="150" ry="34" fill="rgba(255,255,255,.85)" />
              <ellipse cx="1080" cy="96" rx="100" ry="26" fill="rgba(255,255,255,.8)" />
              <path d="M0 320 L0 230 Q200 140 420 215 Q620 285 820 200 Q1020 120 1200 215 L1200 320Z" fill="#5da34a" opacity="0.75" />
              <path d="M0 320 L0 268 Q260 195 520 255 Q780 312 1200 250 L1200 320Z" fill="#47873a" opacity="0.9" />
              {Array.from({ length: 14 }).map((_, i) => {
                const x = 30 + i * 86; const y = 238 + (i % 3) * 22; const h = 62 + (i % 4) * 14;
                return (
                  <g key={i}>
                    <rect x={x - 4} y={y} width="8" height="26" fill="#7a5230" />
                    <path d={`M${x - 30} ${y + 6} L${x} ${y - h} L${x + 30} ${y + 6}Z`} fill={i % 2 ? '#2c6e35' : '#358544'} />
                    <path d={`M${x - 21} ${y - h * 0.42} L${x} ${y - h - 26} L${x + 21} ${y - h * 0.42}Z`} fill="#419c50" />
                  </g>
                );
              })}
            </svg>
            <div className="battle-ground absolute inset-x-0 bottom-0 h-[54%]" />
            <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%] w-full" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
              {[-500, -250, 0, 250, 500, 750, 1000, 1250, 1500].map((x) => (
                <line key={x} x1="500" y1="0" x2={x} y2="400" stroke="rgba(255,255,255,.14)" strokeWidth="3" />
              ))}
              {[36, 84, 148, 232, 340].map((y) => (
                <path key={y} d={`M0 ${y} Q500 ${y - 26} 1000 ${y}`} fill="none" stroke="rgba(20,80,35,.18)" strokeWidth="4" />
              ))}
            </svg>

            {/* enemy */}
            <div className={`enemy-card mmo-panel absolute left-2 top-2 z-20 w-[min(62vw,280px)] px-3 py-2 sm:left-4 sm:top-4 ${speciesOf(enemy).legendary ? '!border-2 !border-[#ffd54d] shadow-[0_0_22px_rgba(255,213,77,.55)]' : ''}`}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="wrap-anywhere font-display text-lg font-bold leading-none">{speciesOf(enemy).name}</span>
                <TypeChip type={speciesOf(enemy).type} type2={speciesOf(enemy).type2} />
                <span className="text-xs font-black text-white/75">Lv {enemy.level}</span>
              </div>
              <div className="mt-1.5"><HpBar mon={enemy} showNumbers dark boss={!!speciesOf(enemy).legendary} /></div>
              {enemy.shiny && <p className="mt-1.5"><ShinyBadge /></p>}
              {(battle.rarity === 'stage2' || battle.rarity === 'final' || battle.rarity === 'legendary') && (
                <p className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-black"
                  style={{
                    background: battle.rarity === 'stage2' ? 'rgba(63,167,232,.35)' : 'rgba(245,185,33,.35)',
                    color: battle.rarity === 'stage2' ? '#a8ecff' : '#ffd54d',
                  }}>
                  {battle.rarity === 'final' ? '★ FINAL FORM'
                    : battle.rarity === 'legendary' ? '★ LEGENDARY' : '★ EVOLVED FORM'}
                </p>
              )}
              {battle.enemyTeam.length > 1 && (
                <div className="mt-1.5 flex gap-1" aria-label="Enemy team">
                  {battle.enemyTeam.map((m, i) => (
                    <span key={m.uid} className="h-2.5 w-2.5 rounded-full border border-white/70"
                      style={{ background: m.hp <= 0 ? '#5f7482' : i === battle.enemyIndex ? '#e63b2e' : '#f5b921' }} />
                  ))}
                </div>
              )}
            </div>
            <div key={enemy.uid} className={`enemy-mon absolute left-[6%] top-[17%] z-10 sm:left-[14%] ${lunge === 'enemy' ? 'anim-lunge-l' : ''} ${hitSide === 'enemy' ? 'anim-hit' : ''}`}
              style={{ animation: 'bv-enter-l .55s ease', ...(enemy.hp <= 0 ? { transform: 'translateY(34px) rotate(-14deg)', opacity: 0.35, transition: 'all .7s ease' } : {}) }}>
              <div className="battle-platform absolute -bottom-3 left-1/2 h-9 w-[118%] -translate-x-1/2 rounded-[50%]" />
              {(speciesOf(enemy).legendary || enemy.shiny) && enemy.hp > 0 && (
                <div aria-hidden="true" className="evo-glow-ring absolute left-1/2 top-1/2 h-[135%] w-[135%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
              )}
              <MonsterSprite species={speciesOf(enemy)} fainted={enemy.hp <= 0} shiny={!!enemy.shiny}
                scale={(speciesOf(enemy).scale ?? 1) * (speciesOf(enemy).legendary ? 1.18 : 1)}
                className="anim-bob relative h-40 w-40 sm:h-64 sm:w-64" />
              {enemy.shiny && enemy.hp > 0 && (
                <ShinySparkles burst={battle.phase === 'done' && battle.result === 'caught'} />
              )}
              {battleFx?.side === 'enemy' && (battleFx.miss ? (
                <div key={battleFx.key} className="pointer-events-none absolute left-1/2 top-6 z-30 font-display text-2xl font-black text-white/90 drop-shadow-[0_2px_0_rgba(0,0,0,.7)]" style={{ animation: 'bv-miss .75s ease forwards' }}>MISS!</div>
              ) : (
                <>
                  <div key={battleFx.key} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-36 w-36 rounded-full"
                    style={{ background: `radial-gradient(circle, #ffffffcc 0%, ${TYPE_COLORS[battleFx.type] || '#ffd54d'}aa 42%, transparent 70%)`, animation: 'bv-burst .55s ease-out forwards' }} />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 rounded-full bg-white" style={{ animation: 'bv-flash .35s ease-out forwards' }} />
                  <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-4 z-30 text-4xl" style={{ animation: 'bv-rise .7s ease-out forwards' }}>
                    {{ Ember: '🔥', Splash: '💧', Spark: '⚡', Leaf: '🍃', Frost: '❄️', Shade: '🌑', Gale: '💨', Stone: '🪨', Celestial: '✨', Void: '🌀', Time: '⏳', Aurora: '🌈' }[battleFx.type] || '💥'}
                  </div>
                </>
              ))}
              {dmgPop?.side === 'enemy' && (
                <div key={dmgPop.key} className="anim-toast pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 text-center">
                  <p className="font-display font-black drop-shadow-[0_2px_0_rgba(0,0,0,.7)]" style={{ fontSize: dmgPop.crit ? 40 : 30, color: dmgPop.crit ? '#ffd54d' : dmgPop.eff > 1 ? '#ff8a5c' : '#fff' }}>-{dmgPop.dmg}{dmgPop.crit ? ' CRIT!' : ''}</p>
                  {dmgPop.eff > 1 && <p className="text-xs font-black text-[#ffb199] drop-shadow">SUPER EFFECTIVE!</p>}
                  {dmgPop.eff < 1 && <p className="text-xs font-black text-white/80 drop-shadow">not very effective</p>}
                </div>
              )}
            </div>

            {/* player monster */}
            <div key={activeMon.uid} className={`player-mon absolute bottom-[31%] right-[3%] z-10 sm:bottom-[24%] sm:right-[10%] ${lunge === 'player' ? 'anim-lunge-r' : ''} ${hitSide === 'player' ? 'anim-hit' : ''}`}
              style={{ animation: 'bv-enter-r .55s ease', ...(activeMon.hp <= 0 ? { transform: 'translateY(34px) rotate(14deg)', opacity: 0.35, transition: 'all .7s ease' } : {}) }}>
              <div className="battle-platform absolute -bottom-4 left-1/2 h-11 w-[118%] -translate-x-1/2 rounded-[50%]" />
              {/* DEMO cosmetic: equipped battle aura */}
              {equippedAura && activeMon.hp > 0 && (
                <div aria-hidden="true" className="animate-pulse pointer-events-none absolute left-1/2 top-1/2 h-[118%] w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ background: `radial-gradient(circle, ${equippedAura.color}cc 0%, ${equippedAura.color}55 45%, transparent 72%)` }} />
              )}
              <MonsterSprite species={speciesOf(activeMon)} flip fainted={activeMon.hp <= 0} shiny={!!activeMon.shiny} scale={speciesOf(activeMon).scale ?? 1}
                className="anim-bob relative h-48 w-48 sm:h-80 sm:w-80" />
              {activeMon.shiny && activeMon.hp > 0 && <ShinySparkles />}
              {battleFx?.side === 'player' && (battleFx.miss ? (
                <div key={battleFx.key} className="pointer-events-none absolute left-1/2 top-6 z-30 font-display text-2xl font-black text-white/90 drop-shadow-[0_2px_0_rgba(0,0,0,.7)]" style={{ animation: 'bv-miss .75s ease forwards' }}>MISS!</div>
              ) : (
                <>
                  <div key={battleFx.key} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-36 w-36 rounded-full"
                    style={{ background: `radial-gradient(circle, #ffffffcc 0%, ${TYPE_COLORS[battleFx.type] || '#ffd54d'}aa 42%, transparent 70%)`, animation: 'bv-burst .55s ease-out forwards' }} />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 rounded-full bg-white" style={{ animation: 'bv-flash .35s ease-out forwards' }} />
                  <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-4 z-30 text-4xl" style={{ animation: 'bv-rise .7s ease-out forwards' }}>
                    {{ Ember: '🔥', Splash: '💧', Spark: '⚡', Leaf: '🍃', Frost: '❄️', Shade: '🌑', Gale: '💨', Stone: '🪨', Celestial: '✨', Void: '🌀', Time: '⏳', Aurora: '🌈' }[battleFx.type] || '💥'}
                  </div>
                </>
              ))}
              {dmgPop?.side === 'player' && (
                <div key={dmgPop.key} className="anim-toast pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 text-center">
                  <p className="font-display font-black drop-shadow-[0_2px_0_rgba(0,0,0,.7)]" style={{ fontSize: dmgPop.crit ? 40 : 30, color: dmgPop.crit ? '#ffd54d' : '#ff6a4d' }}>-{dmgPop.dmg}{dmgPop.crit ? ' CRIT!' : ''}</p>
                  {dmgPop.eff > 1 && <p className="text-xs font-black text-[#ffb199] drop-shadow">SUPER EFFECTIVE!</p>}
                </div>
              )}
            </div>
            <div className="player-card mmo-panel absolute bottom-[27%] right-2 z-20 w-[min(62vw,300px)] px-3 py-2 sm:bottom-6 sm:right-4" style={activeMon.hp > 0 && activeMon.hp / maxHp(activeMon) < 0.25 ? { borderColor: '#e63b2e', boxShadow: '0 0 18px rgba(230,59,46,.65)' } : undefined}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="wrap-anywhere font-display text-lg font-bold leading-none">{speciesOf(activeMon).name}</span>
                <TypeChip type={speciesOf(activeMon).type} type2={speciesOf(activeMon).type2} />
                <span className="text-xs font-black text-white/75">Lv {activeMon.level}</span>
              </div>
              <div className="mt-1.5"><HpBar mon={activeMon} showNumbers dark /></div>
              {activeMon.shiny && <p className="mt-1.5"><ShinyBadge /></p>}
              {(battle.boosts.atk > 0 || battle.boosts.def > 0 || battle.boosts.spd > 0 || battle.boosts.acc > 0) && (
                <p className="mt-1.5 flex flex-wrap gap-1">
                  {battle.boosts.atk > 0 && <span className="rounded-full bg-[#c92a1d]/70 px-2 py-0.5 text-[11px] font-black">⚔️ ATK ▲{battle.boosts.atk}</span>}
                  {battle.boosts.def > 0 && <span className="rounded-full bg-[#1668b8]/70 px-2 py-0.5 text-[11px] font-black">🛡️ DEF ▲{battle.boosts.def}</span>}
                  {battle.boosts.spd > 0 && <span className="rounded-full bg-[#2e8b7a]/70 px-2 py-0.5 text-[11px] font-black">💨 SPD ▲{battle.boosts.spd}</span>}
                  {battle.boosts.acc > 0 && <span className="rounded-full bg-[#8a6a1d]/80 px-2 py-0.5 text-[11px] font-black">🎯 ACC ▲{battle.boosts.acc}</span>}
                </p>
              )}
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-[10px] font-black text-white/70">XP</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full border border-black/50 bg-black/40">
                  <div className="hp-fill h-full bg-[#3fa7e8]" style={{ width: `${Math.min(100, (activeMon.xp / xpNeed(activeMon.level)) * 100)}%` }} />
                </div>
              </div>
            </div>

            {/* battle log */}
            <div className="battle-log mmo-panel absolute left-2 top-[41%] z-20 w-[56vw] px-3 py-1.5 text-left sm:left-1/2 sm:top-4 sm:w-[min(540px,94vw)] sm:-translate-x-1/2 sm:px-4 sm:py-2 sm:text-center" aria-live="polite">
              <p className="text-[10px] font-black tracking-[0.22em] text-[#7ec8f7]">{battle.title.toUpperCase()}</p>
              {battle.log.map((line, i) => (
                <p key={i} className="wrap-anywhere text-[13px] font-bold leading-snug sm:text-[15px]"
                  style={line.includes('critical') ? { color: '#ffd54d' }
                    : line.includes('super effective') ? { color: '#ffb199' }
                    : line.includes('fainted') ? { color: '#a5f29b' }
                    : i === 0 && enemy.shiny
                    ? { color: '#ffd54d' }
                    : i === 0 && battle.rarity && battle.rarity !== 'base'
                      ? { color: battle.rarity === 'stage2' ? '#a8ecff' : '#ffd54d' }
                      : undefined}>
                  {line}
                </p>
              ))}
            </div>

            {/* commands */}
            <div className={`battle-cmds absolute bottom-3 left-1/2 z-30 -translate-x-1/2 sm:bottom-6 ${battle.phase === 'items' || battle.phase === 'party' ? 'w-[min(600px,96vw)]' : 'w-[min(430px,96vw)]'}`}>
              {battle.phase === 'busy' && (
                <div className="mmo-panel flex items-center justify-center gap-3 px-4 py-4">
                  <span className="anim-shake inline-block"><CircleDot size={36} className="text-[#ff6a4d]" /></span>
                  <span className="font-display text-lg font-bold">Wiggle... wiggle...</span>
                </div>
              )}
              {battle.phase === 'menu' && (
                <div className="grid grid-cols-3 gap-2">
                  <span />
                  <button type="button" className="cmd-btn cmd-fight !min-h-[64px] text-xl" onClick={() => setBattle({ ...battle, phase: 'fight' })}>
                    <Swords size={22} /> FIGHT
                  </button>
                  <span />
                  <button type="button" className="cmd-btn cmd-party" onClick={() => setBattle({ ...battle, phase: 'party' })}>
                    <PawPrint size={20} /> PARTY
                  </button>
                  <button type="button" className="cmd-btn cmd-items" onClick={() => setBattle({ ...battle, phase: 'items' })}>
                    <Backpack size={20} /> ITEMS
                  </button>
                  <button type="button" className="cmd-btn cmd-run" onClick={runAway}>RUN</button>
                </div>
              )}
              {battle.phase === 'fight' && (
                <div className="grid grid-cols-2 gap-2">
                  {movesOf(activeMon).map((moveId) => {
                    const mv = MOVES[moveId];
                    const ppLeft = battle.pp[`${activeMon.uid}:${moveId}`] ?? ppMax(moveId);
                    return (
                      <button key={moveId} type="button" className="move-btn" disabled={ppLeft <= 0}
                        style={{ background: `linear-gradient(180deg, ${TYPE_COLORS[mv.type]}, ${TYPE_COLORS[mv.type]}bb)` }}
                        onClick={() => playerAttack(moveId)}>
                        <span className="min-w-0">
                          <span className="wrap-anywhere block leading-tight">{mv.name}</span>
                          <span className="block text-[11px] font-black text-white/85">{mv.type} · Pow {mv.power}{(() => { const e = effectiveness(mv.type, speciesOf(enemy).type) * (speciesOf(enemy).type2 ? effectiveness(mv.type, speciesOf(enemy).type2!) : 1); return e > 1 ? ' · 🔥 Super effective!' : e < 1 ? ' · weak vs foe' : ''; })()}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-black">PP {ppLeft}/{ppMax(moveId)}</span>
                      </button>
                    );
                  })}
                  <button type="button" className="cmd-btn cmd-run col-span-2 !min-h-[44px]" onClick={() => setBattle({ ...battle, phase: 'menu' })}>Back</button>
                </div>
              )}
              {battle.phase === 'items' && (
                <div className="mmo-panel max-h-[52dvh] overflow-y-auto p-2.5">
                  {([
                    ['🎾 Balls', ITEM_LIST.filter((i) => i.cat === 'balls')],
                    ['🧪 Healing — pick a target next', ITEM_LIST.filter((i) => i.cat === 'healing')],
                    ['⚔️ Battle boosts', ITEM_LIST.filter((i) => i.cat === 'battle')],
                  ] as [string, ItemDef[]][]).map(([groupLabel, items]) => (
                    <div key={groupLabel} className="mb-2.5 last:mb-0">
                      <p className="mb-1.5 text-[11px] font-black tracking-[0.16em] text-[#ffd54d]">{groupLabel.toUpperCase()}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {items.map((item) => {
                          const count = inventory[item.id] || 0;
                          const sub = item.cat === 'balls'
                            ? battle.kind === 'wild' || battle.kind === 'legendary'
                              ? item.guaranteed ? 'Never fails to catch 👑'
                                : `Catch chance ${Math.round(catchChanceForItem(item) * 100)}%${item.typeBoost ? ` · vs ${item.typeBoost}` : ''}`
                              : 'Wild monsters only'
                            : item.revive ? 'Revive fainted · half HP'
                            : item.fullHeal ? 'Full HP + cure status'
                            : item.heal ? `Restore ${item.heal} HP${item.cure ? ' + cure' : ''}`
                            : item.boostStat ? `${item.boostStat === 'atk' ? 'Attack' : item.boostStat === 'def' ? 'Defense' : item.boostStat === 'spd' ? 'Speed/evasion' : 'Accuracy'} ▲ stage ${battle.boosts[item.boostStat]}/3`
                            : item.ppRestore ? 'Restore all move PP'
                            : item.escape ? 'Guaranteed escape (wild)'
                            : item.desc;
                          return (
                            <button key={item.id} type="button" className="move-btn !min-h-[52px]"
                              style={{
                                background: `linear-gradient(180deg, ${item.color}, ${item.color}bb)`,
                                opacity: count > 0 ? 1 : 0.55,
                              }}
                              aria-label={`${item.name}, ${count} owned. ${sub}`}
                              onClick={() => item.cat === 'balls' ? throwBall(item.id)
                                : item.cat === 'healing' ? chooseBattleHealing(item.id)
                                : useBattleBoost(item.id)}>
                              <ItemIcon item={item} size={34} />
                              <span className="min-w-0 flex-1">
                                <span className="wrap-anywhere block leading-tight">{item.name} ×{count}</span>
                                <span className="block text-[11px] font-black text-white/85">{sub}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <button type="button" className="cmd-btn cmd-run w-full !min-h-[44px]" onClick={() => setBattle({ ...battle, phase: 'menu' })}>Back</button>
                </div>
              )}
              {battle.phase === 'party' && (
                <div className="mmo-panel grid max-h-[52dvh] gap-2 overflow-y-auto p-2 sm:grid-cols-2">
                  {battle.pendingItem && ITEMS[battle.pendingItem] && (
                    <p className="flex items-center gap-2 px-1 pt-1 font-black sm:col-span-2">
                      <ItemIcon item={ITEMS[battle.pendingItem]} size={30} />
                      Use {ITEMS[battle.pendingItem].name} ×{inventory[battle.pendingItem] || 0} on whom?
                    </p>
                  )}
                  {party.map((m, i) => (
                    <button key={m.uid} type="button" className="btn btn-soft !justify-start"
                      onClick={() => battle.pendingItem ? applyBattleItemTo(i) : switchMonster(i)}>
                      <MonsterSprite species={speciesOf(m)} fainted={m.hp <= 0} shiny={!!m.shiny} className="h-10 w-10 shrink-0" />
                      <span className="min-w-0 text-left">
                        <span className="wrap-anywhere block font-black">{speciesOf(m).name} · Lv {m.level}{m.shiny ? ' ★' : ''}{m.hp <= 0 ? ' · fainted' : ''}{i === battle.playerIndex ? ' · out now' : ''}</span>
                        <span className="block text-xs font-bold text-white/70">HP {Math.max(0, m.hp)}/{maxHp(m)}</span>
                      </span>
                    </button>
                  ))}
                  <button type="button" className="btn sm:col-span-2"
                    onClick={() => setBattle({ ...battle, phase: battle.pendingItem ? 'items' : 'menu', pendingItem: undefined })}>
                    Back
                  </button>
                </div>
              )}
              {battle.phase === 'done' && (
                <button type="button" className="cmd-btn cmd-fight w-full text-lg" onClick={finishBattle}>
                  {battle.result === 'lost' ? 'Return to the heal center' : 'Continue'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* quest / achievement banner (non-blocking, also in battle) */}
        {questNotice && (
          <p className="mmo-panel-solid anim-toast wrap-anywhere pointer-events-none absolute left-1/2 top-[7.5rem] z-40 w-max max-w-[92vw] -translate-x-1/2 px-4 py-2 text-center text-sm font-black text-[#ffe9a8] sm:top-3" aria-live="polite">
            {questNotice}
          </p>
        )}

        <style>{`
          .rotate-overlay { display: none; }
          @media (orientation: portrait) {
            .rotate-overlay { display: flex; }
          }
          @media (orientation: landscape) and (max-height: 540px) {
            .hud-card { transform: scale(.68) !important; transform-origin: top left !important; }
            .minimap-wrap { transform: scale(.62) !important; transform-origin: top right !important; }
            .joy-left, .joy-right { width: 96px !important; height: 96px !important; bottom: 14px !important; top: auto !important; }
            .joy-left { left: 14px !important; } .joy-right { right: 14px !important; }
            .hotbar-row { bottom: 8px !important; transform: translateX(-50%) scale(.8) !important; transform-origin: bottom center !important; }
            .enemy-card { transform: scale(.8); transform-origin: top left; }
            .battle-log { top: 6px !important; left: 50% !important; width: min(430px, 46vw) !important; transform: translateX(-50%) scale(.85) !important; transform-origin: top center; }
            .enemy-mon { top: 26% !important; left: 9% !important; }
            .enemy-mon .anim-bob { width: 150px !important; height: 150px !important; }
            .player-mon { bottom: 22% !important; right: 7% !important; }
            .player-mon .anim-bob { width: 176px !important; height: 176px !important; }
            .player-card { bottom: 8px !important; right: 8px !important; transform: scale(.8); transform-origin: bottom right; }
            .battle-cmds { bottom: 8px !important; left: 34% !important; transform: translateX(-50%) scale(.82) !important; transform-origin: bottom center; }
            .menu-row { top: 8px !important; bottom: auto !important; right: auto !important; left: 50% !important; flex-direction: row !important; gap: 6px !important; transform: translateX(-50%) scale(.8) !important; transform-origin: top center !important; }
          }
        `}</style>
        <div className="rotate-overlay absolute inset-0 z-[999] flex-col items-center justify-center gap-4 bg-[#0b1622]/95 px-8 text-center" role="alert">
          <div className="text-6xl">📱</div>
          <p className="font-display text-2xl font-black text-white">Rotate your phone</p>
          <p className="max-w-xs text-sm font-bold text-white/70">BeastRPG is landscape only. Turn your phone sideways, or tap here and we will rotate it for you.</p>
        </div>
        {/* ---------- HUD ---------- */}
        {!battle && (
          <>
            {/* player portrait panel */}
            <div className="hud-card mmo-panel absolute left-2 top-2 z-20 flex items-center gap-2.5 px-2.5 py-2 sm:left-3 sm:top-3">
              <div className="relative shrink-0">
                <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-full border-2 border-white/70 bg-gradient-to-b from-[#a8dcf7] to-[#b7e39a] sm:h-16 sm:w-16"
                  style={equippedFrame ? { borderColor: equippedFrame.color, borderWidth: 3, boxShadow: `0 0 12px ${equippedFrame.color}` } : undefined}>
                  {lead && <MonsterSprite species={speciesOf(lead)} shiny={!!lead.shiny} scale={Math.min(1.25, speciesOf(lead).scale ?? 1)} className="h-12 w-12 sm:h-14 sm:w-14" />}
                </div>
                {equippedFrame && (
                  <span aria-label={`Equipped ${equippedFrame.name}`} title={equippedFrame.name}
                    className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full border border-white bg-black/55 text-[13px] shadow">
                    {equippedFrame.emoji}
                  </span>
                )}
                {lead?.shiny && (
                  <span aria-label="Shiny lead monster" className="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-white bg-[#f5b921] text-[11px] font-black text-[#402c00] shadow-[0_0_8px_rgba(255,213,77,.8)]">★</span>
                )}
                <span className="absolute -bottom-1 -right-1 rounded-full border border-white bg-[#1668b8] px-1.5 text-[11px] font-black leading-4">
                  {playerLevel}
                </span>
              </div>
              <div className="min-w-0">
                <p className="wrap-anywhere font-display max-w-[9.5rem] text-base font-bold leading-tight sm:max-w-[12rem] sm:text-lg"
                  style={equippedNameColor ? { color: equippedNameColor.color, textShadow: `0 0 8px ${equippedNameColor.color}88` } : undefined}>
                  {trainerName || 'Trainer'} <span className="text-[#a5f29b]">Lv{playerLevel}</span>
                  {badge && <Trophy size={15} className="mb-0.5 ml-1 inline text-[#ffd54d]" />}
                </p>
                {lead && (
                  <>
                    <div className="mt-0.5 w-32 sm:w-40"><HpBar mon={lead} dark /></div>
                    <div className="mt-1 flex w-32 items-center gap-1.5 sm:w-40">
                      <span className="text-[9px] font-black text-white/70">XP</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full border border-black/50 bg-black/40">
                        <div className="hp-fill h-full bg-[#b388eb]" style={{ width: `${Math.min(100, (lead.xp / xpNeed(lead.level)) * 100)}%` }} />
                      </div>
                    </div>
                  </>
                )}
                <p className="mt-1 flex flex-wrap items-center gap-1 text-xs font-black text-[#ffd54d]">
                  <Coins size={13} /> {money}
                  <button type="button" onClick={() => openStore('gems')}
                    aria-label={`Vale Gems balance ${gems}. Open demo gem store`}
                    title="Vale Gems — open demo gem store (G)"
                    className="ml-1.5 inline-flex items-center gap-1 rounded-full border border-[#3fd9c9]/80 bg-[#0b3b4a]/80 px-2 py-0.5 text-[#8ff5e8] shadow-[0_0_8px_rgba(63,217,201,.45)] transition hover:brightness-150 active:scale-95">
                    💎 {gems.toLocaleString()} <Plus size={12} />
                  </button>
                  <span className="ml-1 hidden items-center gap-1 text-white/80 sm:inline-flex">
                    <CircleDot size={13} /> {balls} · <FlaskConical size={13} /> {potions}
                  </span>
                </p>
                <button type="button" onClick={() => openStore()}
                  aria-label="Open gem store"
                  className="gem-store-btn mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-black tracking-wide text-[#2b1a00] transition active:scale-95">
                  💎 GEM STORE <span className="rounded-full bg-[#7c2d12] px-1.5 py-px text-[9px] font-black text-white">TEST</span>
                </button>
                {(gemBoosts.xp2xUntil > storeNow || gemBoosts.shinyCharmUntil > storeNow) && (
                  <p className="mt-1 flex flex-wrap gap-1 text-[10px] font-black">
                    {gemBoosts.xp2xUntil > storeNow && (
                      <span className="rounded-full bg-[#f5b921]/85 px-1.5 py-px text-[#402c00]">⭐ 2× XP {formatCountdown(gemBoosts.xp2xUntil - storeNow)}</span>
                    )}
                    {gemBoosts.shinyCharmUntil > storeNow && (
                      <span className="rounded-full bg-[#b388eb]/85 px-1.5 py-px text-white">✨ Shiny 1/100 {formatCountdown(gemBoosts.shinyCharmUntil - storeNow)}</span>
                    )}
                  </p>
                )}
                <p className="mt-0.5 text-[11px] font-black leading-tight" aria-live="polite"
                  style={{ color: guestMode || autosaveStatus === 'error' ? '#ffb199' : autosaveStatus === 'saving' ? '#7ec8f7' : '#a5f29b' }}>
                  {autosaveLabel}
                </p>
              </div>
            </div>

            {/* minimap */}
            <div className="minimap-wrap absolute right-2 top-2 z-20 flex flex-col items-center sm:right-3 sm:top-3">
              <div className="relative overflow-hidden rounded-full border-[3px] border-white/80 shadow-[0_6px_18px_rgba(8,30,45,.4)]">
                <canvas ref={minimapRef} width={288} height={192} className="block h-[88px] w-[132px] sm:h-[104px] sm:w-[156px]" aria-label="Minimap of the whole open world" />
                <span className="absolute left-1/2 top-1 -translate-x-1/2 rounded bg-black/45 px-1 text-[10px] font-black text-white">N</span>
              </div>
              <div className="mmo-panel mt-1.5 px-2.5 py-1 text-center">
                <p className="font-display text-[13px] font-bold leading-tight">{location}</p>
                {(() => { const mins = parseInt(clock.slice(0, 2), 10) * 60 + parseInt(clock.slice(3, 5), 10); const w = weatherAtMinute(mins); return (
                  <p className="text-[11px] font-black tabular-nums text-[#7ec8f7]">{isNightMinute(mins) ? '🌙' : '☀️'} {clock} · {WEATHER_ICON[w]} {w}</p>
                ); })()}
              </div>
            </div>

            {/* quest tracker */}
            {questOpen && (
              <aside className="mmo-panel absolute left-2 top-[12.4rem] z-20 w-[13.75rem] max-w-[calc(100vw-1rem)] px-3 py-2.5 sm:left-auto sm:right-3 sm:top-[11.5rem] sm:w-64" aria-label="Quests">
                <p className="flex items-center gap-1.5 text-[11px] font-black tracking-[0.18em] text-[#ffd54d]">
                  <ScrollText size={13} /> QUESTS
                  {claimableCount > 0 && (
                    <span className="ml-auto rounded-full border border-white bg-gradient-to-b from-[#ff6a4d] to-[#c92a1d] px-2 py-px text-[10px] font-black tracking-normal text-white shadow-[0_0_10px_rgba(255,106,77,.8)]">
                      {claimableCount} to claim!
                    </span>
                  )}
                </p>
                <div className="mt-2 flex gap-1" role="tablist" aria-label="Quest tracker tabs">
                  {([['quests', 'Quests'], ['daily', 'Daily'], ['awards', 'Awards']] as const).map(([tab, label]) => (
                    <button key={tab} type="button" role="tab" aria-selected={questTab === tab}
                      onClick={() => setQuestTab(tab)}
                      className={`flex-1 rounded-lg border px-1 py-1.5 text-[12px] font-black transition active:scale-95 ${
                        questTab === tab
                          ? 'border-[#ffd54d] bg-[#f5b921]/85 text-[#402c00]'
                          : 'border-white/25 bg-white/10 text-white/75 hover:brightness-150'}`}>
                      {label}
                    </button>
                  ))}
                </div>
                {questTab === 'quests' && (
                  <ul className="mt-2 grid gap-1.5">
                    {objectives.map((o) => (
                      <li key={o.label} className="flex items-start gap-1.5 text-[13px] font-bold leading-tight">
                        {o.done
                          ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#57c84c]" />
                          : <Circle size={15} className="mt-0.5 shrink-0 text-white/50" />}
                        <span className="min-w-0">
                          <span className={o.done ? 'text-white/55 line-through' : ''}>{o.label}</span>
                          <span className="block text-[11px] font-black text-[#7ec8f7]">{o.progress}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {questTab === 'daily' && (
                  <div className="mt-2 grid gap-2">
                    {todaysDailyDefs.map((d) => {
                      const cur = Math.min(d.target, effectiveDaily.progress[d.id] || 0);
                      const claimed = effectiveDaily.claimed.includes(d.id);
                      const done = cur >= d.target;
                      return (
                        <div key={d.id} className={`rounded-xl border px-2.5 py-2 ${claimed ? 'border-white/15 bg-white/5 opacity-70' : done ? 'border-[#ffd54d]/80 bg-[#f5b921]/15' : 'border-white/20 bg-white/10'}`}>
                          <p className="wrap-anywhere text-[13px] font-black leading-tight">
                            <span aria-hidden="true">{d.icon}</span> {d.label}
                          </p>
                          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-black/50 bg-black/40" aria-label={`Progress ${cur} of ${d.target}`}>
                            <div className="hp-fill h-full rounded-full bg-gradient-to-r from-[#57c84c] to-[#a5f29b]" style={{ width: `${(cur / d.target) * 100}%` }} />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-black tabular-nums text-[#7ec8f7]">{cur}/{d.target}</span>
                            <span className="text-[11px] font-black text-[#ffd54d]">{rewardLabel(d)}</span>
                            {claimed
                              ? <span className="ml-auto text-[11px] font-black text-[#a5f29b]">✓ Claimed</span>
                              : done
                                ? <button type="button" onClick={() => claimDaily(d.id)} className="btn btn-gold ml-auto !min-h-[30px] !px-2.5 !py-1 text-xs">Claim</button>
                                : <span className="ml-auto text-[11px] font-black text-white/50">In progress</span>}
                          </div>
                        </div>
                      );
                    })}
                    <div className={`rounded-xl border px-2.5 py-2 ${effectiveDaily.claimed.includes('bonusChest') ? 'border-white/15 bg-white/5 opacity-70' : bonusReady ? 'border-[#ffd54d] bg-[#f5b921]/20 shadow-[0_0_12px_rgba(255,213,77,.45)]' : 'border-dashed border-white/30 bg-white/5'}`}>
                      <p className="text-[13px] font-black leading-tight">🎁 Bonus chest <span className="text-[#ffd54d]">💎 25</span></p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-white/65">Claim all 3 daily quests</span>
                        {effectiveDaily.claimed.includes('bonusChest')
                          ? <span className="ml-auto text-[11px] font-black text-[#a5f29b]">✓ Claimed</span>
                          : bonusReady
                            ? <button type="button" onClick={claimDailyBonus} className="btn btn-gold ml-auto !min-h-[30px] !px-2.5 !py-1 text-xs">Claim chest</button>
                            : <span className="ml-auto text-[11px] font-black text-white/50">🔒 Locked</span>}
                      </div>
                    </div>
                    <p className="text-[11px] font-bold leading-snug text-white/60">
                      Resets at midnight (your local time). Same 3 quests for every trainer today.
                      {guestMode ? ' Guest mode: progress is not saved.' : ''}
                    </p>
                  </div>
                )}
                {questTab === 'awards' && (
                  <div className="mt-2 grid max-h-[46dvh] gap-2 overflow-y-auto pr-1">
                    {guestMode && (
                      <p className="text-[11px] font-bold leading-snug text-[#ffb199]">Guest mode: achievement progress is not saved.</p>
                    )}
                    {[...achievements]
                      .sort((a, b) => (a.claimed ? 2 : a.complete ? 0 : 1) - (b.claimed ? 2 : b.complete ? 0 : 1))
                      .map((a) => (
                        <div key={a.id} className={`rounded-xl border px-2.5 py-2 ${a.claimed ? 'border-white/15 bg-white/5 opacity-70' : a.complete ? 'border-[#ffd54d]/80 bg-[#f5b921]/15' : 'border-white/20 bg-white/10'}`}>
                          <p className="wrap-anywhere text-[13px] font-black leading-tight">
                            <span aria-hidden="true">{a.complete || a.claimed ? a.icon : '🔒'}</span> {a.name}
                          </p>
                          <p className="wrap-anywhere text-[11px] font-bold leading-snug text-white/65">{a.desc}</p>
                          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-black/50 bg-black/40" aria-label={`Progress ${Math.min(a.current, a.target)} of ${a.target}`}>
                            <div className="hp-fill h-full rounded-full bg-gradient-to-r from-[#f5b921] to-[#ffe082]" style={{ width: `${Math.min(100, (a.current / a.target) * 100)}%` }} />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-black tabular-nums text-[#7ec8f7]">{Math.min(a.current, a.target).toLocaleString()}/{a.target.toLocaleString()}</span>
                            <span className="text-[11px] font-black text-[#ffd54d]">{rewardLabel(a)}</span>
                            {a.claimed
                              ? <span className="ml-auto text-[11px] font-black text-[#a5f29b]">✓ Claimed</span>
                              : a.complete
                                ? <button type="button" onClick={() => claimAchievement(a.id, a.name, a.coins, a.gems, a.complete)} className="btn btn-gold ml-auto !min-h-[30px] !px-2.5 !py-1 text-xs">Claim</button>
                                : <span className="ml-auto text-[11px] font-black text-white/50">🔒 Locked</span>}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </aside>
            )}

            {/* location toast */}
            {toast && (
              <div className="anim-toast pointer-events-none absolute inset-x-0 top-[25%] z-30 px-3 text-center" aria-live="polite">
                <p className="font-display text-[clamp(1.6rem,6vw,2.8rem)] font-extrabold leading-none text-white drop-shadow-[0_3px_0_rgba(20,70,110,.55)]">
                  {toast}
                </p>
                <div className="mx-auto mt-2 h-1 w-40 rounded-full bg-gradient-to-r from-transparent via-[#ffd54d] to-transparent" />
              </div>
            )}

            {/* interact prompt */}
            {prompt && !dialogue && !nearbyTrainerId && (
              <div className="pointer-events-none absolute inset-x-0 bottom-44 z-30 flex justify-center px-3 sm:bottom-40">
                <button type="button" onClick={interact}
                  className="mmo-panel-solid anim-pop pointer-events-auto flex items-center gap-2 px-4 py-2 font-black">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-[#f5b921] text-sm font-black text-[#402c00]">E</span>
                  {prompt}
                </button>
              </div>
            )}
            {notice && !dialogue && (
              <p className="mmo-panel wrap-anywhere absolute inset-x-0 bottom-[11.5rem] z-30 mx-auto w-max max-w-[92vw] px-4 py-1.5 text-center text-sm font-bold sm:bottom-52" aria-live="polite">
                {notice}
              </p>
            )}

            {/* nearby trainer prompt (non-blocking) */}
            {nearbyTrainerId && !dialogue && !panel && !storeOpen && !shrinePopup && (() => {
              const npc = NPCS.find((n) => n.id === nearbyTrainerId);
              if (!npc || flags[`trainer_${npc.id}`]) return null;
              return (
                <div className="anim-pop absolute inset-x-0 bottom-[11rem] z-30 mx-auto w-max max-w-[92vw] sm:bottom-48">
                  <button type="button" className="btn btn-primary !min-h-[48px] shadow-xl"
                    onClick={() => { nearbyTrainerRef.current = null; setNearbyTrainerId(null); startTrainer(npc); }}>
                    <Swords size={18} /> Battle {npc.name}
                  </button>
                  <p className="mt-1 text-center text-xs font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">or just walk away</p>
                </div>
              );
            })()}

            {/* dialogue */}
            {dialogue && (
              <div className="modal-overlay z-40" onClick={() => setDialogue(null)} role="presentation">
                <div className="mmo-panel-solid anim-pop modal-card px-4 py-3" aria-live="polite" onClick={(e) => e.stopPropagation()}>
                <p className="font-display text-base font-bold text-[#ffd54d]">{dialogue.name}</p>
                <p className="wrap-anywhere mt-0.5 text-[15px] font-semibold leading-snug">{dialogue.text}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {dialogue.actionId && (
                    <button type="button" className="btn btn-primary !min-h-[40px]" onClick={dialogueAction}>
                      <Swords size={16} /> {dialogue.actionLabel}
                    </button>
                  )}
                  <button type="button" className="btn btn-soft !min-h-[40px]" onClick={() => setDialogue(null)}>
                    {dialogue.actionId ? 'Not yet' : 'Close'}
                  </button>
                </div>
                </div>
              </div>
            )}

            {/* legendary shrine pop-up */}
            {shrinePopup && (() => {
              const shrine = shrineOf(shrinePopup);
              if (!shrine) return null;
              const sp = SPECIES[shrine.speciesId];
              const dormant = !!flags[`legend_caught_${sp.id}`];
              const seen = dex.seen.includes(sp.id) || dormant;
              const allFainted = party.every((m) => m.hp <= 0);
              return (
                <div className="modal-overlay z-40" onClick={() => setShrinePopup(null)} role="presentation">
                  <div className="mmo-panel-solid anim-pop modal-card px-5 py-4 text-center !border-2 !border-[#ffd54d]/70"
                    role="dialog" aria-label={`Shrine of ${sp.name}`} onClick={(e) => e.stopPropagation()}>
                    <p className="text-[11px] font-black tracking-[0.24em] text-[#ffd54d]">★ LEGENDARY SHRINE ★</p>
                    <div className="relative mx-auto flex h-44 items-center justify-center">
                      {!dormant && <div aria-hidden="true" className="evo-glow-ring absolute h-40 w-40 rounded-full" />}
                      <MonsterSprite species={sp} silhouette={!seen}
                        scale={Math.min(1.35, sp.scale ?? 1)} className="anim-bob relative h-40 w-40" />
                    </div>
                    <p className="font-display text-2xl font-extrabold leading-tight">
                      {dormant ? `${sp.name} · caught` : seen ? sp.name : `??? · ${sp.name} sleeps here`}
                      {dex.shinyCaught.includes(sp.id) && <> <ShinyBadge /></>}
                    </p>
                    <span className="mt-1 flex flex-wrap justify-center gap-1">
                      <TypeChip type={sp.type} type2={sp.type2} />
                      <span className="inline-block rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-black text-[#ffd54d]">
                        Lv {shrine.level} · {zoneAt(shrine.x, shrine.y)}
                      </span>
                    </span>
                    <p className="wrap-anywhere mt-2 text-sm font-semibold leading-snug text-white/85">{shrine.lore}</p>
                    <p className="mt-2 text-[13px] font-black text-[#7ec8f7]">
                      {dormant
                        ? 'This shrine is dormant — its legendary travels with you now.'
                        : `Signature move: ${MOVES[sp.evoMove!].name}. Very hard to catch — weaken it and use Ultra Balls (×${ultraBalls}). Running rarely works.`}
                    </p>
                    {party.length >= partyCap && !dormant && (
                      <p className="mt-1 text-[13px] font-black text-[#ffb199]">Your party is full ({partyCap}) — you can battle, but not catch, until a slot frees up.</p>
                    )}
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {!dormant && (
                        <button type="button" className="btn btn-primary" disabled={allFainted}
                          onClick={() => startShrineBattle(shrine)}>
                          <Swords size={17} /> {allFainted ? 'Heal your party first' : `Challenge ${sp.name}`}
                        </button>
                      )}
                      <button type="button" className="btn btn-soft" onClick={() => setShrinePopup(null)}>
                        {dormant ? 'Close' : 'Not yet'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* chat */}
            {chatOpen && !storeOpen && (
              <div className="mmo-panel absolute bottom-[264px] left-2 z-20 flex w-52 flex-col px-2.5 py-2 sm:left-3 sm:w-80">
                <div ref={chatScrollRef} className="chat-scroll h-24 overflow-y-auto pr-1 sm:h-28" aria-live="polite">
                  {chat.map((m, i) => (
                    <p key={i} className="wrap-anywhere text-[12.5px] font-semibold leading-snug">
                      <span className="font-black" style={{ color: m.color }}>[{m.channel}]</span>{' '}
                      <span className="font-black text-white">{m.from}:</span>{' '}
                      <span className="text-white/85">{m.text}</span>
                    </p>
                  ))}
                </div>
                <div className="mt-1.5 flex gap-1.5">
                  <input value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') sendChat(); }}
                    placeholder="Say something..."
                    aria-label="Chat message"
                    className="min-w-0 flex-1 rounded-lg border border-white/30 bg-black/40 px-2.5 py-1.5 text-sm font-semibold text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />
                  <button type="button" aria-label="Send chat message" onClick={sendChat}
                    className="grid w-10 shrink-0 place-items-center rounded-lg bg-[#1668b8] text-white transition hover:brightness-125 active:scale-95">
                    <Send size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* virtual joystick (bottom-left, transparent) */}
            {!dialogue && !panel && !currentEvo && !shrinePopup && !storeOpen && (
              <div
                ref={joyBaseRef}
                role="application"
                aria-label="Virtual joystick. Drag to move."
                className="joy-left absolute bottom-[124px] left-4 z-20 h-[124px] w-[124px] rounded-full border-2 border-white/50 bg-white/10 shadow-[0_6px_20px_rgba(8,30,45,.35),inset_0_1px_0_rgba(255,255,255,.35)] backdrop-blur-[3px] [touch-action:none] select-none"
                onPointerDown={joyStart}
                onPointerMove={(e) => { if (joyActiveRef.current) joyUpdate(e); }}
                onPointerUp={joyEnd}
                onPointerCancel={joyEnd}
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full border-2 border-white/60 bg-white/25 shadow-[0_3px_10px_rgba(8,30,45,.35),inset_0_1px_0_rgba(255,255,255,.5)]"
                  style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
              </div>
            )}

            {/* view joystick (bottom-right): drag to orbit camera, double-tap to reset */}
            {!dialogue && !panel && !currentEvo && !shrinePopup && !storeOpen && (
              <div
                ref={viewBaseRef}
                role="application"
                aria-label="View joystick. Drag to look around. Double tap to reset view."
                className="joy-right absolute bottom-[124px] right-4 z-20 h-[124px] w-[124px] rounded-full border-2 border-white/50 bg-white/10 shadow-[0_6px_20px_rgba(8,30,45,.35),inset_0_1px_0_rgba(255,255,255,.35)] backdrop-blur-[3px] [touch-action:none] select-none"
                onPointerDown={viewStart}
                onPointerMove={(e) => { if (viewActiveRef.current) viewUpdate(e); }}
                onPointerUp={viewEnd}
                onPointerCancel={viewEnd}
                onDoubleClick={() => { camYawRef.current = 0; camHeightRef.current = 9.5; }}
                onContextMenu={(e) => e.preventDefault()}
              >
                <div className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full border-2 border-white/60 bg-white/25 shadow-[0_3px_10px_rgba(8,30,45,.35),inset_0_1px_0_rgba(255,255,255,.5)]"
                  style={{ transform: `translate(calc(-50% + ${viewKnob.x}px), calc(-50% + ${viewKnob.y}px))` }} />
              </div>
            )}

            {/* hotbar */}
            <nav className="hotbar-row absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 gap-1.5 sm:gap-2" aria-label="Hotbar">
              <button type="button" className="hotbar-btn" aria-label="Open inventory" title="Inventory (B)" onClick={() => setPanel('bag')}>
                <span className="hotbar-key">B</span><Backpack size={24} />
              </button>
              <button type="button" className="hotbar-btn" aria-label="Open shop" title="Shop" onClick={() => { setShopMsg(''); setPanel('shop'); }}>
                <Store size={24} className="text-[#ffd54d]" />
              </button>
              <button type="button" className="hotbar-btn" aria-label="Open party" title="Party (P)" onClick={() => setPanel('party')}>
                <span className="hotbar-key">P</span><PawPrint size={24} />
                <span className="hotbar-count">{party.length}</span>
              </button>
              <button type="button" className="hotbar-btn" aria-label="Open map" title="Map (M)" onClick={() => setPanel('map')}>
                <span className="hotbar-key">M</span><MapIcon size={24} />
              </button>
              <button type="button" className="hotbar-btn" aria-label="Open Monster Dex" title="Monster Dex (K)" onClick={() => setPanel('dex')}>
                <span className="hotbar-key">K</span><BookOpen size={24} />
                <span className="hotbar-count">{dex.caught.length}</span>
              </button>
            </nav>

            {/* menu buttons */}
            <div className="menu-row absolute right-2 top-[10.8rem] z-20 flex flex-col gap-2 sm:bottom-3 sm:right-3 sm:top-auto sm:flex-row">
              <button type="button" className="menu-btn" aria-label="Save progress now" title="Save now (autosave is on)" onClick={() => void saveGame()}>
                <Save size={20} />
              </button>
              <button type="button" className="menu-btn relative" aria-label={claimableCount > 0 ? `Toggle quest tracker, ${claimableCount} rewards to claim` : 'Toggle quest tracker'} title="Quests" onClick={() => setQuestOpen((o) => !o)}>
                <ScrollText size={20} />
                {claimableCount > 0 && (
                  <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid min-h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-gradient-to-b from-[#ff6a4d] to-[#c92a1d] px-1 text-[11px] font-black leading-none text-white shadow-[0_0_10px_rgba(255,106,77,.85)]">
                    {claimableCount}
                  </span>
                )}
              </button>
              <button type="button" className="menu-btn" aria-label="Toggle chat" title="Chat" onClick={() => setChatOpen((o) => !o)}>
                <MessageCircle size={20} />
              </button>
              <button type="button" className="menu-btn" aria-label="Settings" title="Settings" onClick={() => setPanel('settings')}>
                <Settings size={20} />
              </button>
              <button type="button" className="menu-btn" aria-label="Help" title="Help" onClick={() => setPanel('help')}>
                <HelpCircle size={20} />
              </button>
              <button type="button" className="menu-btn" aria-label="Log out / switch trainer" title="Log out / switch trainer"
                onClick={() => void logout()}>
                <LogOut size={20} />
              </button>
            </div>
          </>
        )}

        {/* ---------- evolution ---------- */}
        {currentEvo && (() => {
          const from = SPECIES[currentEvo.fromId];
          const to = SPECIES[currentEvo.toId];
          const showNew = evoPhase === 'reveal' || (evoPhase === 'flash' && evoShowNew);
          const shown = showNew ? to : from;
          const evoShiny = !!party.find((m) => m.uid === currentEvo.uid)?.shiny;
          return (
            <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/80 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]"
              role="dialog" aria-label={`${from.name} is evolving`}>
              <div className="flex min-h-full items-center justify-center">
                <div className="anim-pop relative w-[min(94vw,520px)] overflow-hidden rounded-3xl border border-white/25 px-5 py-6 text-center text-white shadow-[0_18px_50px_rgba(0,0,0,.6)]"
                  style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 38%, #3a5a8a 0%, #16263e 55%, #0a1424 100%)' }}>
                  {[
                    [12, 18], [24, 62], [38, 12], [52, 74], [66, 16], [78, 58],
                    [88, 26], [18, 84], [84, 82], [46, 26], [60, 44], [30, 40],
                  ].map(([left, top], i) => (
                    <span key={i} aria-hidden="true" className="evo-sparkle"
                      style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${i * 0.22}s` }} />
                  ))}
                  <p className="font-display relative text-[clamp(1.35rem,5vw,1.9rem)] font-extrabold leading-tight" aria-live="polite">
                    {evoPhase === 'reveal'
                      ? `Congratulations! ${from.name} evolved into ${to.name}!`
                      : evoPhase === 'cancelled'
                        ? `Huh? ${from.name} stopped evolving!`
                        : `What? ${from.name} is evolving!`}
                  </p>
                  {evoQueue.length > 1 && (
                    <p className="relative mt-1 text-xs font-black text-white/60">
                      Evolution 1 of {evoQueue.length} waiting
                    </p>
                  )}
                  <div className="relative mx-auto flex h-64 items-center justify-center sm:h-72">
                    <div aria-hidden="true" className="evo-glow-ring absolute h-52 w-52 rounded-full sm:h-60 sm:w-60" />
                    <div className={evoPhase === 'reveal' ? 'anim-bob relative' : 'evo-pulse relative'}>
                      <MonsterSprite species={shown} shiny={evoShiny}
                        silhouette={showNew && evoPhase !== 'reveal'}
                        scale={evoPhase === 'reveal' ? (to.scale ?? 1) * 1.12 : showNew ? (to.scale ?? 1) : 1}
                        className="h-52 w-52 sm:h-60 sm:w-60" />
                    </div>
                  </div>
                  {evoPhase === 'reveal' && (
                    <div className="relative">
                      <span className="flex flex-wrap justify-center gap-1">
                        <TypeChip type={to.type} type2={to.type2} />
                        {evoShiny && <ShinyBadge />}
                      </span>
                      <p className="mt-2 text-sm font-bold text-white/85">
                        {stageLabel(to)} · HP {to.hp} · ATK {to.atk} · DEF {to.def} · SPD {to.spd}
                        {to.evoMove ? ` · Learned ${MOVES[to.evoMove].name}!` : ''}
                      </p>
                    </div>
                  )}
                  {evoPhase === 'cancelled' && (
                    <p className="relative text-sm font-bold text-white/80">
                      {from.name} will try evolving again at its next level-up.
                    </p>
                  )}
                  <div className="relative mt-4 flex justify-center">
                    {(evoPhase === 'intro' || evoPhase === 'flash') ? (
                      <button type="button" className="btn btn-soft" onClick={cancelEvolution}>
                        <X size={17} /> Cancel evolution (B)
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={finishEvolutionStep}>
                        <Sparkles size={17} /> Continue
                      </button>
                    )}
                  </div>
                  <div aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-white transition-opacity duration-500"
                    style={{ opacity: evoFlashWhite ? 1 : 0 }} />
                </div>
              </div>
            </div>
          );
        })()}

        {/* ---------- DEMO gem store (preview — no real money) ---------- */}
        {storeOpen && !battle && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">
            <div className="flex min-h-full items-center justify-center">
              <section className="anim-pop relative w-[min(94vw,760px)] overflow-hidden rounded-3xl border-2 border-[#ffd54d]/80 text-white shadow-[0_18px_50px_rgba(0,0,0,.6)]"
                role="dialog" aria-label="Demo gem store preview"
                style={{ background: 'linear-gradient(180deg, #2b1a4a 0%, #16263e 42%, #0d1b2e 100%)' }}>
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24"
                  style={{ background: 'radial-gradient(ellipse 70% 100% at 50% 0%, rgba(255,213,77,.35), transparent 70%)' }} aria-hidden="true" />
                <div className="relative px-4 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl font-extrabold leading-none">💎 Vale Gem Store</h2>
                    <span className="rounded-full bg-[#e63b2e] px-2.5 py-1 text-[11px] font-black tracking-wider text-white shadow">STRIPE TEST MODE</span>
                    <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#3fd9c9]/80 bg-black/45 px-3 py-1.5 font-black text-[#8ff5e8]" aria-label={`Vale Gems balance ${gems}`}>
                      💎 {gems.toLocaleString()}
                    </span>
                    <button type="button" aria-label="Close demo gem store" className="menu-btn shrink-0"
                      onClick={() => { setStoreOpen(false); setCheckout(null); }}>
                      <X size={19} />
                    </button>
                  </div>
                  <p className="mt-2 rounded-xl border border-[#ffb199]/70 bg-[#e63b2e]/25 px-3 py-2 text-center text-[13px] font-black leading-snug text-[#ffe3dc]">
                    Stripe test mode — use test card 4242 4242 4242 4242, any future date, any CVC. No real money moves until we switch to live keys.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Demo store tabs">
                    {([['gems', '💎 Gems'], ['cosmetics', '✨ Cosmetics'], ['boosts', '⭐ Boosts'], ['special', '🎁 Special']] as const).map(([id, label]) => (
                      <button key={id} type="button" role="tab" aria-selected={storeTab === id}
                        className={`rounded-full border-2 px-3.5 py-2 text-sm font-black transition active:scale-95 ${
                          storeTab === id
                            ? 'border-[#ffd54d] bg-gradient-to-b from-[#ffc93d] to-[#e89b0c] text-[#402c00] shadow-[0_0_12px_rgba(255,213,77,.5)]'
                            : 'border-white/30 bg-white/10 text-white hover:brightness-150'}`}
                        onClick={() => setStoreTab(id)}>
                        {label}
                      </button>
                    ))}
                  </div>
                  {storeMsg && (
                    <p className="wrap-anywhere anim-pop mt-3 rounded-2xl border border-white/25 bg-black/45 px-4 py-2.5 text-sm font-black text-[#a5f29b]" aria-live="polite">
                      {storeMsg}
                    </p>
                  )}

                  {storeTab === 'gems' && (
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {GEM_BUNDLES.map((bundle) => (
                        <div key={bundle.id} className={`store-card relative flex flex-col items-center rounded-2xl border px-3 py-3.5 text-center ${
                          bundle.badge === 'BEST VALUE' ? 'border-2 border-[#ffd54d] shadow-[0_0_16px_rgba(255,213,77,.45)]'
                          : bundle.badge ? 'border-2 border-[#3fd9c9]/80' : 'border-white/20'}`}
                          style={{ background: 'linear-gradient(180deg, rgba(63,217,201,.22), rgba(255,255,255,.06))' }}>
                          {bundle.badge && (
                            <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black tracking-wide shadow ${
                              bundle.badge === 'BEST VALUE' ? 'bg-[#ffd54d] text-[#402c00]' : 'bg-[#0e7c86] text-white'}`}>
                              {bundle.badge}
                            </span>
                          )}
                          <span className="gem-bob text-4xl" aria-hidden="true">{bundle.emoji}</span>
                          <p className="font-display mt-1 text-lg font-extrabold leading-tight">{bundle.label}</p>
                          {bundle.bonus
                            ? <p className="text-[11px] font-black text-[#7ee2c0]">{bundle.bonus}</p>
                            : <p className="text-[11px] font-black text-white/45">Starter pouch</p>}
                          <p className="mt-0.5 text-[12px] font-semibold leading-snug text-white/65">{bundle.desc}</p>
                          <button type="button" className="btn btn-gold mt-2.5 w-full !min-h-[42px]"
                            aria-label={`Demo checkout for ${bundle.label}, ${bundle.price}`}
                            onClick={() => void startStripeCheckout(bundle)}>
                            {bundle.price}
                          </button>
                        </div>
                      ))}
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/30 px-3 py-3.5 text-center">
                        <span className="text-3xl" aria-hidden="true">🪙</span>
                        <p className="mt-1 text-[13px] font-bold leading-snug text-white/70">
                          Coins are still earned free in game — gems are the premium-currency preview.
                        </p>
                      </div>
                    </div>
                  )}

                  {storeTab === 'cosmetics' && (
                    <div className="mt-1">
                      {COSMETIC_SLOTS.map((slot) => (
                        <div key={slot.id} className="mt-3.5">
                          <h3 className="font-display text-base font-extrabold text-[#ffd54d]">{slot.label}</h3>
                          <div className="mt-2 grid gap-2 sm:grid-cols-2">
                            {COSMETICS.filter((c) => c.slot === slot.id).map((c) => {
                              const owned = cosmeticsOwned.includes(c.id);
                              const equipped = cosmeticsEquipped[c.slot] === c.id;
                              return (
                                <div key={c.id} className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 ${
                                  equipped ? 'border-2 shadow-[0_0_12px_rgba(255,213,77,.35)]' : 'border-white/20'}`}
                                  style={{ background: 'rgba(255,255,255,.07)', borderColor: equipped ? c.color : undefined }}>
                                  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 text-xl"
                                    style={{ borderColor: c.color, background: `${c.color}33`, boxShadow: `0 0 10px ${c.color}66` }}>
                                    {c.emoji}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="wrap-anywhere font-black leading-tight" style={{ color: c.slot === 'nameColor' ? c.color : undefined }}>
                                      {c.name}
                                      {equipped && <span className="ml-2 rounded-full bg-[#57c84c] px-2 py-0.5 text-[10px] font-black text-white">EQUIPPED</span>}
                                      {owned && !equipped && <span className="ml-2 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-black text-[#7ee2c0]">OWNED</span>}
                                    </p>
                                    <p className="wrap-anywhere text-[12.5px] font-semibold leading-snug text-white/65">{c.desc}</p>
                                  </div>
                                  {owned ? (
                                    <button type="button" className={`btn shrink-0 !min-h-[40px] !px-3 text-sm ${equipped ? 'btn-soft' : 'btn-teal'}`}
                                      aria-label={`${equipped ? 'Unequip' : 'Equip'} ${c.name}`}
                                      onClick={() => toggleEquip(c)}>
                                      {equipped ? 'Unequip' : 'Equip'}
                                    </button>
                                  ) : (
                                    <button type="button" className="btn btn-gold shrink-0 !min-h-[40px] !px-3 text-sm"
                                      aria-label={`Buy ${c.name} for ${c.price} Vale Gems (demo)`}
                                      onClick={() => requestSpend('cosmetic', c.id, c.name, c.price)}>
                                      💎 {c.price}
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {storeTab === 'boosts' && (
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {GEM_BOOSTS.map((boost) => {
                        const activeUntil = boost.id === 'xp2x' ? gemBoosts.xp2xUntil
                          : boost.id === 'shinyCharm' ? gemBoosts.shinyCharmUntil : 0;
                        const active = activeUntil > storeNow;
                        const maxed = boost.id === 'extraSlot' && gemBoosts.extraSlots >= 2;
                        return (
                          <div key={boost.id} className={`store-card relative flex flex-col rounded-2xl border px-4 py-3.5 ${
                            active ? 'border-2 border-[#57c84c] shadow-[0_0_14px_rgba(87,200,76,.4)]' : 'border-white/20'}`}
                            style={{ background: 'linear-gradient(180deg, rgba(179,136,235,.20), rgba(255,255,255,.06))' }}>
                            <p className="font-display text-lg font-extrabold leading-tight">
                              <span aria-hidden="true">{boost.emoji}</span> {boost.name}
                            </p>
                            <p className="mt-0.5 flex-1 text-[13px] font-semibold leading-snug text-white/70">{boost.desc}</p>
                            {active && (
                              <p className="mt-1.5 inline-block w-max rounded-full bg-[#57c84c]/85 px-2.5 py-0.5 text-[12px] font-black text-white" aria-live="polite">
                                ⏳ Active · {formatCountdown(activeUntil - storeNow)} left
                              </p>
                            )}
                            {boost.id === 'extraSlot' && (
                              <p className="mt-1.5 text-[12px] font-black text-[#7ec8f7]">
                                Party cap now {partyCap}/8{maxed ? ' · maxed' : ''}
                              </p>
                            )}
                            <button type="button" className="btn btn-gold mt-2.5 w-full !min-h-[42px]"
                              disabled={maxed}
                              aria-label={`Buy ${boost.name} for ${boost.price} Vale Gems (demo)`}
                              onClick={() => requestSpend('boost', boost.id, boost.name, boost.price)}>
                              {maxed ? 'Maxed out' : `💎 ${boost.price}${active ? ' · extend +1h' : ''}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {storeTab === 'special' && (
                    <div className="mt-3 grid gap-2.5">
                      {SPECIAL_OFFERS.map((offer) => {
                        const passActive = offer.id === 'monthlyPass' && monthlyPass.until > storeNow;
                        const claimedToday = monthlyPass.lastClaimDay === new Date(storeNow).toISOString().slice(0, 10);
                        const midnight = new Date(storeNow); midnight.setHours(24, 0, 0, 0);
                        const leftMs = Math.max(0, midnight.getTime() - storeNow);
                        const leftH = Math.floor(leftMs / 3600000);
                        const leftM = Math.floor((leftMs % 3600000) / 60000);
                        const leftS = Math.floor((leftMs % 60000) / 1000);
                        return (
                          <div key={offer.id} className="store-card relative flex flex-wrap items-center gap-3 rounded-2xl border-2 px-4 py-3.5"
                            style={{
                              borderColor: offer.id === 'limitedBundle' ? '#ff8a3d' : offer.id === 'monthlyPass' ? '#3fd9c9' : '#ffd54d',
                              background: 'linear-gradient(120deg, rgba(255,213,77,.18), rgba(179,136,235,.14) 55%, rgba(255,255,255,.05))',
                            }}>
                            <span className="gem-bob text-4xl" aria-hidden="true">{offer.emoji}</span>
                            <div className="min-w-[180px] flex-1">
                              <p className="font-display text-lg font-extrabold leading-tight">
                                {offer.label}
                                {offer.badge && (
                                  <span className="ml-2 rounded-full bg-[#e63b2e] px-2 py-0.5 align-middle text-[10px] font-black tracking-wide text-white">{offer.badge}</span>
                                )}
                              </p>
                              <p className="wrap-anywhere text-[13px] font-semibold leading-snug text-white/75">{offer.desc}</p>
                              {offer.id === 'limitedBundle' && (
                                <p className="mt-1 inline-block rounded-full bg-black/50 px-2.5 py-0.5 text-[12px] font-black tabular-nums text-[#ffb199]" aria-live="polite">
                                  ⏰ Ends in {String(leftH).padStart(2, '0')}:{String(leftM).padStart(2, '0')}:{String(leftS).padStart(2, '0')} (demo timer)
                                </p>
                              )}
                              {passActive && (
                                <p className="mt-1 text-[12px] font-black text-[#7ee2c0]">
                                  Pass active until {new Date(monthlyPass.until).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                  {claimedToday ? ' · today’s 50 gems claimed ✓' : ' · today’s 50 gems ready!'}
                                </p>
                              )}
                            </div>
                            <div className="flex shrink-0 flex-col gap-1.5">
                              <button type="button" className="btn btn-gold !min-h-[42px]"
                                aria-label={`Demo checkout for ${offer.label}, ${offer.price}`}
                                onClick={() => void startStripeCheckout(offer)}>
                                {offer.price}
                              </button>
                              {offer.id === 'monthlyPass' && (
                                <button type="button" className="btn btn-teal !min-h-[40px] text-sm"
                                  aria-label="Claim daily 50 Vale Gems from Monthly Vale Pass (demo)"
                                  onClick={claimMonthlyPass}>
                                  Claim 💎 50 today
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* purchase history + restore */}
                  <div className="mt-5 rounded-2xl border border-white/20 bg-black/35 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-extrabold">🧾 Purchase history (demo)</h3>
                      <button type="button" className="btn btn-soft ml-auto !min-h-[38px] !px-3 text-sm" onClick={restorePurchases}>
                        <RefreshCw size={15} /> Restore purchases
                      </button>
                    </div>
                    {purchaseHistory.length === 0 ? (
                      <p className="mt-1.5 text-sm font-bold text-white/55">No demo purchases yet on this profile.</p>
                    ) : (
                      <ul className="chat-scroll mt-2 grid max-h-36 gap-1 overflow-y-auto pr-1">
                        {purchaseHistory.map((p) => (
                          <li key={p.id} className="flex flex-wrap items-baseline gap-x-2 text-[13px] font-bold">
                            <span className="wrap-anywhere min-w-0 flex-1">{p.label}</span>
                            <span className="text-[#ffd54d]">{p.price}</span>
                            <span className="text-white/50">
                              {new Date(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                              {' '}{new Date(p.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <p className="mt-3 text-center text-[11.5px] font-semibold leading-snug text-white/50">
                    Demo preview only — no real money, no real purchases, nothing is charged.
                    Illustrative prices in GBP, VAT included. If this were real, under-18s would
                    need a parent or guardian’s permission before buying. Gems and demo items
                    are saved to this trainer profile{guestMode ? ' — except guests, whose progress is not saved' : ' and autosave'}.
                  </p>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* spend-gems confirmation */}
        {pendingSpend && (
          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.72)', padding: 16 }} role="presentation" onClick={() => setPendingSpend(null)}>
            <div className="mmo-panel-solid anim-pop modal-card px-5 py-4 text-center" role="dialog"
              aria-label={`Confirm demo gem purchase of ${pendingSpend.name}`} onClick={(e) => e.stopPropagation()}>
              <p className="text-4xl" aria-hidden="true">💎</p>
              <h2 className="font-display wrap-anywhere mt-1 text-xl font-extrabold">Spend {pendingSpend.price} Vale Gems?</h2>
              <p className="wrap-anywhere mt-1 text-sm font-semibold leading-snug text-white/80">
                {pendingSpend.name} · balance 💎 {gems.toLocaleString()} → 💎 {(gems - pendingSpend.price).toLocaleString()}.
                Demo preview — no real money is involved.
              </p>
              <div className="mt-3.5 flex flex-wrap justify-center gap-2">
                <button type="button" className="btn btn-gold" onClick={confirmSpend}>
                  💎 Spend {pendingSpend.price} (Demo)
                </button>
                <button type="button" className="btn btn-soft" onClick={() => setPendingSpend(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* insufficient gems prompt */}
        {insufficient && (
          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.72)', padding: 16 }} role="presentation" onClick={() => setInsufficient(null)}>
            <div className="mmo-panel-solid anim-pop modal-card px-5 py-4 text-center" role="dialog"
              aria-label="Not enough Vale Gems" onClick={(e) => e.stopPropagation()}>
              <p className="text-4xl" aria-hidden="true">💎</p>
              <h2 className="font-display mt-1 text-xl font-extrabold">Not enough Vale Gems</h2>
              <p className="wrap-anywhere mt-1 text-sm font-semibold leading-snug text-white/80">
                {insufficient.name} costs 💎 {insufficient.price} — you have 💎 {gems.toLocaleString()}.
                Grab a demo gem bundle first (no real money).
              </p>
              <div className="mt-3.5 flex flex-wrap justify-center gap-2">
                <button type="button" className="btn btn-gold"
                  onClick={() => { setInsufficient(null); setStoreTab('gems'); setStoreOpen(true); }}>
                  💎 Get Gems (Demo)
                </button>
                <button type="button" className="btn btn-soft" onClick={() => setInsufficient(null)}>Not now</button>
              </div>
            </div>
          </div>
        )}

        {/* mock checkout sheet */}
        {checkout && (
          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.72)', padding: 16 }} role="presentation"
            onClick={() => { if (checkout.stage !== 'processing') setCheckout(null); }}>
            <div className="anim-pop modal-card relative overflow-hidden rounded-3xl border-2 border-[#ffd54d]/80 px-5 py-4 text-white shadow-[0_18px_50px_rgba(0,0,0,.6)]"
              role="dialog" aria-label={`Demo checkout for ${checkout.offer.label}`}
              style={{ background: 'linear-gradient(180deg, #2b1a4a 0%, #16263e 55%, #0d1b2e 100%)' }}
              onClick={(e) => e.stopPropagation()}>
              {checkout.stage === 'success' && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  {Array.from({ length: 28 }).map((_, i) => (
                    <span key={i} className="confetti-piece"
                      style={{
                        left: `${(i * 37) % 100}%`,
                        background: ['#ffd54d', '#3fd9c9', '#f29bb4', '#7ee2c0', '#b388eb'][i % 5],
                        animationDelay: `${(i % 9) * 0.12}s`,
                      }} />
                  ))}
                </div>
              )}
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-extrabold leading-none">Checkout</h2>
                  <span className="rounded-full bg-[#e63b2e] px-2.5 py-1 text-[11px] font-black tracking-wider text-white">DEMO / PREVIEW — NO REAL MONEY</span>
                </div>
                {checkout.stage === 'pay' && (
                  <>
                    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3">
                      <span className="text-4xl" aria-hidden="true">{checkout.offer.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="wrap-anywhere font-display text-lg font-extrabold leading-tight">{checkout.offer.label}</p>
                        <p className="wrap-anywhere text-[13px] font-semibold leading-snug text-white/70">{checkout.offer.desc}</p>
                      </div>
                      <p className="shrink-0 font-display text-xl font-extrabold text-[#ffd54d]">{checkout.offer.price}</p>
                    </div>
                    <p className="mt-2 text-[12.5px] font-bold text-white/65">
                      Price includes VAT (illustrative). This is a mock checkout — do not enter
                      real card details; there is nowhere to enter them and nothing is charged.
                    </p>
                    <p className="mt-3 text-[11px] font-black tracking-[0.16em] text-[#7ec8f7]">FAKE PAYMENT METHOD (DEMO)</p>
                    <div className="mt-1.5 grid gap-1.5">
                      {['Card (demo)', 'Apple Pay (demo)', 'Google Pay (demo)'].map((method) => (
                        <button key={method} type="button" aria-pressed={checkout.method === method}
                          className={`flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-left font-black transition active:scale-[.98] ${
                            checkout.method === method
                              ? 'border-[#ffd54d] bg-white/15 text-white'
                              : 'border-white/25 bg-white/5 text-white/70 hover:brightness-150'}`}
                          onClick={() => setCheckout({ ...checkout, method })}>
                          <span aria-hidden="true">{method.startsWith('Card') ? '💳' : method.startsWith('Apple') ? '🍎' : '📱'}</span>
                          {method}
                          <span className="ml-auto rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-black text-[#ffb199]">TEST</span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 flex items-baseline justify-between border-t border-white/20 pt-2.5 font-black">
                      <span>Total due today</span>
                      <span className="text-[#7ee2c0]">{checkout.offer.price} · Stripe test mode</span>
                    </div>
                    <button type="button" className="btn btn-gold mt-3 w-full text-base" onClick={payDemo}>
                      Pay {checkout.offer.price} with Stripe (test)
                    </button>
                    <button type="button" className="btn btn-soft mt-2 w-full" onClick={() => setCheckout(null)}>
                      Cancel
                    </button>
                  </>
                )}
                {checkout.stage === 'processing' && (
                  <div className="flex flex-col items-center gap-3 px-2 py-10 text-center" aria-live="polite">
                    <Loader2 className="animate-spin text-[#ffd54d]" size={42} />
                    <p className="font-display text-lg font-bold">Opening Stripe checkout…</p>
                    <p className="text-sm font-semibold text-white/70">
                      Talking to absolutely no payment provider. No money is moving.
                    </p>
                  </div>
                )}
                {checkout.stage === 'success' && (
                  <div className="text-center" aria-live="polite">
                    <p className="mt-2 text-5xl" aria-hidden="true">🎉</p>
                    <h3 className="font-display mt-1 text-2xl font-extrabold text-[#7ee2c0]">Demo purchase complete!</h3>
                    <div className="mx-auto mt-3 max-w-sm rounded-2xl border border-dashed border-white/40 bg-black/40 px-4 py-3 text-left text-sm font-bold">
                      <p className="text-center text-[11px] font-black tracking-[0.2em] text-white/55">— DEMO RECEIPT —</p>
                      <p className="wrap-anywhere mt-1.5 flex justify-between gap-2"><span>{checkout.offer.label}</span><span>{checkout.offer.price}</span></p>
                      <p className="flex justify-between gap-2 text-white/70"><span>Payment method</span><span>{checkout.method}</span></p>
                      <p className="flex justify-between gap-2 text-white/70"><span>VAT</span><span>included (illustrative)</span></p>
                      <p className="flex justify-between gap-2 text-[#7ee2c0]"><span>Actually charged</span><span>£0.00</span></p>
                      <p className="mt-1.5 flex justify-between gap-2 border-t border-white/20 pt-1.5">
                        <span>New gem balance</span><span className="text-[#8ff5e8]">💎 {gems.toLocaleString()}</span>
                      </p>
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-white/75">
                      Granted to {trainerName || 'your trainer'}’s profile and autosaved
                      {guestMode ? ' (guests: not saved)' : ''}. Added to purchase history below.
                    </p>
                    <button type="button" className="btn btn-gold mt-3.5 w-full text-base" onClick={() => setCheckout(null)}>
                      Done
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------- panels ---------- */}
        {panel && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">
            <div className="flex min-h-full items-center justify-center">
              <section className="mmo-panel-solid anim-pop modal-card px-5 py-5" role="dialog"
                style={panel === 'dex' || panel === 'party' || panel === 'map' || panel === 'bag' || panel === 'shop' ? { width: 'min(94vw, 720px)' } : undefined}
                aria-label={panel === 'party' ? 'Your party' : panel === 'bag' ? 'Inventory' : panel === 'shop' ? 'Shop' : panel === 'map' ? 'Map' : panel === 'dex' ? 'Monster Dex' : 'Help'}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-extrabold">
                    {panel === 'party' && `Your party (${party.length}/${partyCap})`}
                    {panel === 'bag' && '🎒 Inventory'}
                    {panel === 'shop' && '🏪 Vale Shop'}
                    {panel === 'map' && 'The Open Valley'}
                    {panel === 'dex' && 'Monster Dex'}
                    {panel === 'help' && 'How to play'}
                    {panel === 'settings' && '⚙️ Settings'}
                  </h2>
                  {(panel === 'shop' || panel === 'bag') && (
                    <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#ffd54d]/70 bg-black/40 px-3 py-1.5 font-black text-[#ffd54d]" aria-label={`Coin balance ${money}`}>
                      <Coins size={17} /> {money} coins
                    </span>
                  )}
                  <button type="button" aria-label="Close panel" className="menu-btn shrink-0" onClick={() => setPanel(null)}>
                    <X size={19} />
                  </button>
                </div>

                {panel === 'party' && (
                  <>
                    <p className="mt-1 text-sm font-bold text-white/70">
                      Inventory: {ITEM_LIST.filter((i) => i.cat === 'balls').reduce((sum, i) => sum + (inventory[i.id] || 0), 0)} balls · {balls} Vale · {ultraBalls} Ultra · {potions} Berry Tonics · {money} coins{badge ? ' · Sunpetal Badge' : ''}
                    </p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {party.map((m, i) => {
                        const s = speciesOf(m); const st = statsOf(m);
                        return (
                          <article key={m.uid} className={`rounded-2xl border bg-white/10 px-4 py-3 ${s.legendary || m.shiny ? 'border-2 border-[#ffd54d] shadow-[0_0_16px_rgba(255,213,77,.45)]' : 'border-white/20'}`}>
                            <div className="flex items-center gap-3">
                              <div className="relative shrink-0">
                                <MonsterSprite species={s} fainted={m.hp <= 0} shiny={!!m.shiny} scale={Math.min(1.35, s.scale ?? 1)} className="h-16 w-16" />
                                {m.shiny && m.hp > 0 && <ShinySparkles />}
                              </div>
                              <div className="min-w-0">
                                <p className="wrap-anywhere font-black">{s.name} <span className="text-white/60">Lv {m.level}</span>
                                  {m.shiny && <> <ShinyBadge className="ml-1" /></>}
                                  {s.legendary && <span className="ml-1.5 inline-block rounded-full bg-[#f5b921] px-2 py-0.5 align-middle text-[10px] font-black tracking-wide text-[#402c00]">★ LEGENDARY</span>}
                                </p>
                                <span className="flex flex-wrap gap-1"><TypeChip type={s.type} type2={s.type2} /></span>
                                <p className="mt-1 text-xs font-black text-white/60">ATK {st.atk} · DEF {st.def} · SPD {st.spd}</p>
                                <p className="text-xs font-black text-[#7ee2c0]">
                                  {stageLabel(s)}
                                  {EVOLUTIONS[s.id]
                                    ? ` · Evolves at Lv${EVOLUTIONS[s.id].level} into ${SPECIES[EVOLUTIONS[s.id].to].name}`
                                    : s.legendary ? ' · Does not evolve' : ' · Final form'}
                                </p>
                              </div>
                            </div>
                            <div className="mt-2"><HpBar mon={m} showNumbers dark /></div>
                            <p className="mt-2 text-sm font-bold">
                              {movesOf(m).map((mv) => `${MOVES[mv].name} (${MOVES[mv].type} ${MOVES[mv].power})`).join(' · ')}
                            </p>
                            <p className="text-xs font-bold text-white/60">XP {m.xp}/{xpNeed(m.level)} to next level</p>
                            <button type="button" className="btn btn-teal mt-2.5 w-full text-sm" onClick={() => usePotionOutside(i)}>
                              <Heart size={16} /> Use Berry Tonic (+25 HP) · {potions} left
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  </>
                )}

                {panel === 'bag' && (
                  <>
                    <p className="wrap-anywhere mt-1 text-sm font-bold text-white/70">
                      Trainer profile: <span className="text-white">{trainerName || 'Trainer'}</span>
                      {' '}· <span style={{ color: guestMode || autosaveStatus === 'error' ? '#ffb199' : '#a5f29b' }}>{autosaveLabel}</span>
                      {xpBoostLeft > 0 && <span className="text-[#ffd54d]"> · 🪔 XP Incense: next {xpBoostLeft} XP award{xpBoostLeft === 1 ? '' : 's'} doubled</span>}
                    </p>

                    {/* party picker for the chosen item */}
                    {pickerItem && ITEMS[pickerItem] && (
                      <div className="anim-pop mt-3 rounded-2xl border-2 border-[#ffd54d]/80 bg-black/35 px-4 py-3">
                        <p className="flex flex-wrap items-center gap-2 font-black">
                          <ItemIcon item={ITEMS[pickerItem]} size={34} />
                          Use {ITEMS[pickerItem].name} ×{inventory[pickerItem] || 0} on whom?
                        </p>
                        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                          {party.map((m, i) => (
                            <button key={m.uid} type="button" className="btn btn-soft !justify-start"
                              onClick={() => { if (useItemOutside(pickerItem, i)) setPickerItem(null); }}>
                              <MonsterSprite species={speciesOf(m)} fainted={m.hp <= 0} shiny={!!m.shiny} className="h-10 w-10 shrink-0" />
                              <span className="min-w-0 text-left">
                                <span className="wrap-anywhere block font-black">
                                  {speciesOf(m).name} · Lv {m.level}{m.shiny ? ' ★' : ''}{m.hp <= 0 ? ' · fainted' : ''}
                                </span>
                                <span className="block text-xs font-bold text-white/70">
                                  HP {Math.max(0, m.hp)}/{maxHp(m)} · XP {m.xp}/{xpNeed(m.level)}
                                  {EVOLUTIONS[resolveSpeciesId(m.speciesId)]
                                    ? ` · evolves Lv${EVOLUTIONS[resolveSpeciesId(m.speciesId)].level} → ${SPECIES[EVOLUTIONS[resolveSpeciesId(m.speciesId)].to].name}`
                                    : ''}
                                </span>
                              </span>
                            </button>
                          ))}
                        </div>
                        <button type="button" className="btn btn-soft mt-2.5 !min-h-[40px]" onClick={() => setPickerItem(null)}>
                          Cancel
                        </button>
                      </div>
                    )}

                    {ITEM_CATEGORIES.map((cat) => {
                      const owned = ITEM_LIST.filter((i) => i.cat === cat.id && (inventory[i.id] || 0) > 0);
                      return (
                        <div key={cat.id} className="mt-4">
                          <h3 className="font-display text-base font-extrabold text-[#ffd54d]">
                            {cat.id === 'balls' ? '🎾' : cat.id === 'healing' ? '🧪' : cat.id === 'battle' ? '⚔️' : cat.id === 'tools' ? '🎣' : '💎'} {cat.label}
                          </h3>
                          {owned.length === 0 ? (
                            <p className="mt-1 text-sm font-bold text-white/50">None — stock up at the shop.</p>
                          ) : (
                            <div className="mt-2 grid gap-2">
                              {owned.map((item) => {
                                const usableOutside = item.cat === 'healing' || item.cat === 'boosts';
                                return (
                                  <div key={item.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2.5">
                                    <ItemIcon item={item} size={42} />
                                    <div className="min-w-[150px] flex-1">
                                      <p className="wrap-anywhere font-black leading-tight">
                                        {item.name} <span className="rounded-full bg-black/40 px-2 py-0.5 text-xs text-[#ffd54d]">×{inventory[item.id]}</span>
                                      </p>
                                      <p className="wrap-anywhere text-[13px] font-semibold leading-snug text-white/70">{item.desc}</p>
                                    </div>
                                    {usableOutside ? (
                                      <button type="button" className="btn btn-teal !min-h-[42px] shrink-0"
                                        aria-label={`Use ${item.name}`}
                                        onClick={() => item.xpIncense ? useItemOutside(item.id, -1) : setPickerItem(item.id)}>
                                        Use
                                      </button>
                                    ) : (
                                      <span className="shrink-0 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-black text-white/65">
                                        {item.cat === 'balls' ? 'Throw in battle' : item.cat === 'tools' ? 'Use by water' : 'Battle only'}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button type="button" className="btn btn-gold" onClick={() => { setShopMsg(''); setPanel('shop'); }}>
                        <Store size={16} /> Open shop
                      </button>
                      <button type="button" className="btn btn-teal" onClick={() => void saveGame()}><Save size={16} /> Save now</button>
                      <button type="button" className={`btn col-span-2 ${logoutArmed ? 'btn-primary' : 'btn-soft'}`} onClick={() => void logout()}>
                        <LogOut size={16} /> {logoutArmed ? 'Log out anyway?' : 'Log out / switch trainer'}
                      </button>
                    </div>
                  </>
                )}

                {panel === 'shop' && (
                  <>
                    <p className="wrap-anywhere mt-1 text-sm font-bold text-white/70">
                      Shopkeeper June: “Everything’s fresh! I buy items back at half price.”
                      {' '}· <span style={{ color: guestMode || autosaveStatus === 'error' ? '#ffb199' : '#a5f29b' }}>{autosaveLabel}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Shop categories">
                      {ITEM_CATEGORIES.map((cat) => (
                        <button key={cat.id} type="button" role="tab" aria-selected={shopTab === cat.id}
                          className={`rounded-full border-2 px-3.5 py-2 text-sm font-black transition active:scale-95 ${
                            shopTab === cat.id
                              ? 'border-[#ffd54d] bg-[#f5b921] text-[#402c00]'
                              : 'border-white/30 bg-white/10 text-white hover:brightness-125'}`}
                          onClick={() => setShopTab(cat.id)}>
                          {cat.id === 'balls' ? '🎾 ' : cat.id === 'healing' ? '🧪 ' : cat.id === 'battle' ? '⚔️ ' : '💎 '}{cat.label}
                        </button>
                      ))}
                    </div>
                    {shopMsg && (
                      <p className="wrap-anywhere anim-pop mt-3 rounded-2xl border border-white/25 bg-black/40 px-4 py-2.5 text-sm font-black"
                        style={{ color: shopMsg.startsWith('✓') ? '#a5f29b' : '#ffb199' }} aria-live="polite">
                        {shopMsg}
                      </p>
                    )}
                    <div className="mt-3 grid gap-2">
                      {ITEM_LIST.filter((i) => i.cat === shopTab).map((item) => {
                        const owned = inventory[item.id] || 0;
                        const qty = Math.max(1, Math.min(99, shopQty[item.id] || 1));
                        const setQty = (n: number) =>
                          setShopQty((q) => ({ ...q, [item.id]: Math.max(1, Math.min(99, n)) }));
                        const cantAfford = money < item.price * qty;
                        return (
                          <div key={item.id} className={`flex flex-wrap items-center gap-3 rounded-2xl border bg-white/10 px-3.5 py-3 ${item.guaranteed ? 'border-2 border-[#ffd54d]/80 shadow-[0_0_14px_rgba(255,213,77,.35)]' : 'border-white/20'}`}>
                            <ItemIcon item={item} size={48} />
                            <div className="min-w-[160px] flex-1">
                              <p className="wrap-anywhere font-black leading-tight">
                                {item.name}
                                <span className="ml-2 rounded-full bg-black/40 px-2 py-0.5 text-xs font-black text-[#7ec8f7]">Owned ×{owned}</span>
                              </p>
                              <p className="wrap-anywhere text-[13px] font-semibold leading-snug text-white/70">{item.desc}</p>
                              <p className="mt-0.5 text-[13px] font-black text-[#ffd54d]">
                                {item.price} coins{item.sellable === false ? ' · no buy-back' : ` · sells for ${sellPriceOf(item)}`}
                              </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                              <div className="flex items-center gap-1 rounded-full border border-white/30 bg-black/35 px-1 py-1">
                                <button type="button" aria-label={`Decrease quantity of ${item.name}`}
                                  className="grid h-8 w-8 place-items-center rounded-full bg-white/15 font-black transition hover:brightness-150 active:scale-90"
                                  onClick={() => setQty(qty - 1)}>
                                  <Minus size={15} />
                                </button>
                                <span className="min-w-[2ch] text-center font-black tabular-nums" aria-label={`Quantity ${qty}`}>{qty}</span>
                                <button type="button" aria-label={`Increase quantity of ${item.name}`}
                                  className="grid h-8 w-8 place-items-center rounded-full bg-white/15 font-black transition hover:brightness-150 active:scale-90"
                                  onClick={() => setQty(qty + 1)}>
                                  <Plus size={15} />
                                </button>
                              </div>
                              {[1, 5, 10].map((n) => (
                                <button key={n} type="button" aria-label={`Set quantity of ${item.name} to ${n}`}
                                  className={`rounded-full px-2 py-1 text-[11px] font-black transition active:scale-95 ${qty === n ? 'bg-[#f5b921] text-[#402c00]' : 'bg-white/15 text-white/80 hover:brightness-150'}`}
                                  onClick={() => setQty(n)}>
                                  ×{n}
                                </button>
                              ))}
                              <button type="button" className="btn btn-gold !min-h-[42px] !px-3.5"
                                style={cantAfford ? { opacity: 0.65 } : undefined}
                                aria-label={`Buy ${qty} ${item.name} for ${item.price * qty} coins`}
                                onClick={() => buyItem(item.id, qty)}>
                                Buy · {item.price * qty}
                              </button>
                              <button type="button" className="btn btn-soft !min-h-[42px] !px-3.5"
                                style={owned < qty || item.sellable === false ? { opacity: 0.65 } : undefined}
                                aria-label={`Sell ${qty} ${item.name} for ${sellPriceOf(item) * qty} coins`}
                                onClick={() => sellItem(item.id, qty)}>
                                Sell · {sellPriceOf(item) * qty}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button type="button" className="btn btn-teal" onClick={() => setPanel('bag')}>
                        <Backpack size={16} /> View inventory
                      </button>
                      <button type="button" className="btn btn-soft" onClick={() => setPanel(null)}>Done shopping</button>
                    </div>
                  </>
                )}

                {panel === 'map' && (
                  <>
                    <div className="mt-3 overflow-hidden rounded-2xl border-2 border-white/40">
                      <canvas ref={bigmapRef} width={768} height={512} className="block h-auto w-full" aria-label="World map" />
                    </div>
                    <ul className="mt-3 grid gap-1.5 text-sm font-bold text-white/85 sm:grid-cols-2">
                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#d92c1a]" />Heal Centers — Bramblevale & Pebblebrook</li>
                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#1668b8]" />Shops — both towns</li>
                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#2e3f8f]" />Summit Gym — far northeast</li>
                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#3d7a34]" />Dark green — tall grass encounters</li>
                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#4aa8d9]" />Mirror Lake & river — cross by bridge</li>
                      <li><span className="mr-2 inline-block h-3 w-3 rounded-full bg-[#e63b2e]" />You are the red dot</li>
                      <li><span className="mr-1 text-[#ffd54d]">★</span> Gold stars — 8 legendary shrines ({SHRINES.filter((s) => flags[`shrine_discovered_${s.speciesId}`]).length}/8 discovered)</li>
                    </ul>
                    <div className="mt-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3">
                      <p className="font-black">Wild spawn rates</p>
                      <p className="mt-1 text-sm font-bold text-white/85">
                        Stage weights — Base {SPAWN_WEIGHTS.base} (~50%) · Stage 2 {SPAWN_WEIGHTS.stage2} (~33%) · Final form {SPAWN_WEIGHTS.final} (~17%)
                        where all three stages are eligible.
                      </p>
                      <p className="wrap-anywhere mt-1 text-sm font-bold text-[#7ec8f7]">
                        Here in {location}: {spawnStagePercents(location).map((e) => `${e.tier === 'base' ? 'Base' : e.tier === 'stage2' ? 'Stage 2' : 'Final form'} ~${e.percent.toFixed(1).replace(/\.0$/, '')}%`).join(' · ')}
                        {(LEGENDARY_RATES[location] ?? 0) > 0 ? ' · Legendary ~1%' : ''}
                      </p>
                      <p className="mt-1 text-sm font-bold text-white/70">
                        Base forms spawn everywhere, Stage 2 from Sunpetal Route onward, final forms from Whisperwood Forest / Mirror Lake onward. Where a stage can't spawn, the remaining weights renormalize.
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#ffd54d]">
                        ✨ Plus a 1 in 500 shiny chance on every wild encounter and shrine challenge, rolled independently.
                      </p>
                    </div>
                  </>
                )}

                {panel === 'dex' && (
                  <>
                    <p className="mt-1 text-sm font-bold text-white/70">
                      Seen {dex.seen.length}/{Object.keys(SPECIES).length} · Caught {dex.caught.length} · Evolved into {dex.evolved.length}
                      {' '}· <span className="text-[#ffd54d]">✨ Shiny seen {dex.shinySeen.length} · Shiny caught {dex.shinyCaught.length}</span>
                    </p>
                    {([
                      ['', Object.values(SPECIES).filter((s) => !s.legendary)],
                      [`★ Legendaries (${Object.values(SPECIES).filter((s) => s.legendary && dex.caught.includes(s.id)).length}/10 caught)`,
                        Object.values(SPECIES).filter((s) => s.legendary)],
                    ] as [string, Species[]][]).map(([sectionTitle, list]) => (
                      <div key={sectionTitle || 'main'}>
                        {sectionTitle && (
                          <h3 className="font-display mt-5 text-lg font-extrabold text-[#ffd54d]">{sectionTitle}</h3>
                        )}
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {list.map((s) => {
                        const seen = dex.seen.includes(s.id);
                        const caught = dex.caught.includes(s.id);
                        const evolvedInto = dex.evolved.includes(s.id);
                        const shinySeen = dex.shinySeen.includes(s.id);
                        const shinyCaught = dex.shinyCaught.includes(s.id);
                        const showShiny = shinySeen && dexShinyIds.includes(s.id);
                        return (
                          <article key={s.id} className={`rounded-2xl border bg-white/10 px-3 py-3 text-center ${s.legendary || shinyCaught ? 'border-2 border-[#ffd54d]/80 shadow-[0_0_12px_rgba(255,213,77,.35)]' : 'border-white/20'}`}>
                            <div className="relative flex justify-center">
                              <MonsterSprite species={s} silhouette={!seen} shiny={showShiny}
                                scale={Math.min(1.2, s.scale ?? 1)} className="h-20 w-20" />
                              {showShiny && <ShinySparkles />}
                              {shinySeen && (
                                <span aria-label="Shiny seen" title="Shiny seen"
                                  className="absolute right-0 top-0 grid h-6 w-6 place-items-center rounded-full border border-white bg-[#f5b921] text-[13px] font-black text-[#402c00] shadow-[0_0_8px_rgba(255,213,77,.8)]">★</span>
                              )}
                            </div>
                            <p className="wrap-anywhere mt-1 font-black leading-tight">{seen ? s.name : '???'}{caught && s.legendary ? ' ✓' : ''}{shinySeen ? ' ★' : ''}</p>
                            {shinySeen && (
                              <button type="button"
                                className="mt-1.5 rounded-full border border-[#ffd54d]/80 bg-black/35 px-2.5 py-1 text-[11px] font-black text-[#ffd54d] transition hover:brightness-150 active:scale-95"
                                aria-pressed={showShiny}
                                onClick={() => setDexShinyIds((ids) => ids.includes(s.id) ? ids.filter((id) => id !== s.id) : [...ids, s.id])}>
                                {showShiny ? 'View normal' : '✨ View shiny'}
                              </button>
                            )}
                            {seen ? (
                              <>
                                <span className="mt-1 flex flex-wrap justify-center gap-1">
                                  <TypeChip type={s.type} type2={s.type2} />
                                </span>
                                <p className="mt-1 text-[11px] font-black text-white/60">{stageLabel(s)}</p>
                                <p className="text-[11px] font-black text-[#7ee2c0]">
                                  {EVOLUTIONS[s.id]
                                    ? `Evolves at Lv${EVOLUTIONS[s.id].level}`
                                    : s.legendary ? 'Legendary · no evolution' : 'Final form'}
                                </p>
                              </>
                            ) : (
                              <p className="mt-1 text-[11px] font-black text-white/50">Not seen yet</p>
                            )}
                            <p className="mt-1.5 inline-block rounded-full bg-black/35 px-2 py-0.5 text-[11px] font-black"
                              style={{ color: evolvedInto ? '#ffd54d' : caught ? '#a5f29b' : seen ? '#7ec8f7' : 'rgba(255,255,255,.5)' }}>
                              {evolvedInto ? 'Evolved' : caught ? 'Caught' : seen ? 'Seen' : 'Unseen'}
                            </p>
                            {shinySeen && (
                              <p className="mt-1"><ShinyBadge />{' '}
                                <span className="text-[11px] font-black text-[#ffd54d]">{shinyCaught ? 'caught' : 'seen'}</span>
                              </p>
                            )}
                          </article>
                        );
                      })}
                    </div>
                      </div>
                    ))}
                  </>
                )}

                {panel === 'settings' && (
                  <div className="mt-2 grid gap-5">
                    <section>
                      <h3 className="font-display text-base font-extrabold">Avatar</h3>
                      <p className="mt-0.5 text-sm font-semibold text-white/65">Changes how your trainer looks in the world. Saved to your profile.</p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                        {([['boy', '👦 Boy'], ['girl', '👧 Girl']] as const).map(([id, label]) => {
                          const active = id === 'girl' ? !!flags.avatarGirl : !flags.avatarGirl;
                          return (
                            <button key={id} type="button" aria-pressed={active}
                              onClick={() => setFlags((f) => ({ ...f, avatarGirl: id === 'girl' }))}
                              className={`rounded-2xl border-2 px-4 py-3 text-left font-black transition active:scale-[.98] ${active ? 'border-[#ffd54d] bg-[#ffd54d]/15 text-white' : 'border-white/20 bg-white/10 text-white/75 hover:bg-white/15'}`}>
                              {label}{active && <span className="float-right text-[#ffd54d]">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </section>
                    <section>
                      <h3 className="font-display text-base font-extrabold">Companion pet</h3>
                      <p className="mt-0.5 text-sm font-semibold text-white/65">The starter that follows you around the world. This only changes your companion, your party stays exactly as it is.</p>
                      <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                        {STARTERS.map((id) => {
                          const sp = SPECIES[id];
                          const active = avatarRef.current.pet === id;
                          return (
                            <button key={id} type="button" aria-pressed={active}
                              onClick={() => setFlags((f) => ({ ...f, petSproutodon: id === 'sproutodon', petShellume: id === 'shellume' }))}
                              className={`rounded-2xl border-2 px-2 py-3 text-center transition active:scale-[.98] ${active ? 'border-[#ffd54d] bg-[#ffd54d]/15' : 'border-white/20 bg-white/10 hover:bg-white/15'}`}>
                              <MonsterSprite species={sp} className="mx-auto h-16 w-16" />
                              <span className="mt-1 block text-sm font-black text-white">{sp.name}{active && <span className="text-[#ffd54d]"> ✓</span>}</span>
                              <TypeChip type={sp.type} />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  </div>
                )}
                {panel === 'help' && (
                  <ul className="mt-3 grid gap-2 text-[15px] font-semibold text-white/85">
                    <li><strong className="text-white">Move:</strong> WASD / arrow keys (8 directions), or drag the joystick. One seamless world — the camera follows you everywhere.</li>
                    <li><strong className="text-white">Interact:</strong> E key or tap the prompt near people, signs, and building doors.</li>
                    <li><strong className="text-white">Catch:</strong> tall grass in every area hides different monsters (levels rise further from town); weaken them, then ITEMS → Vale Ball.</li>
                    <li><strong className="text-white">Heal & shop:</strong> red/blue-roofed buildings in Bramblevale (southwest) and Pebblebrook (across the lake bridge) — or open the shop any time from the hotbar store button. The shop has Balls, Healing, Battle, and Evolution/Boosts tabs, quantity controls, and buys items back at half price.</li>
                    <li><strong className="text-white">Items:</strong> Grand/Ultra/type-boost balls catch better (the 12,000-coin Crown Ball never fails). Tonics, revives, and full heals work from the inventory (B) with a party picker, or in battle via ITEMS. Battle charms raise Attack/Defense/Speed-evasion/accuracy for one battle and stack 3×; Focus Tea restores PP and a Smoke Pellet guarantees escape from wild monsters. Vale XP Candy, Level-Up Bonbons, XP Incense, and the Vale Evolution Stone (instant evolution, refunded if you cancel) live in Evolution/Boosts.</li>
                    <li><strong className="text-white">Gym:</strong> Summit Gym far northeast — Captain Marisol Lv16–19. Then Emberfall Gym far southeast in Emberfall Basin — Pyra Lv24–28, with its own heal center.</li>
                    <li><strong className="text-white">Evolution:</strong> starters evolve at Lv16 and Lv36; other monsters once at Lv18–28 (see the party screen). Press B or Cancel during the animation to stop it until the next level-up. Evolved forms are bigger, stronger, may gain a second type, and learn a new move.</li>
                    <li><strong className="text-white">Spawn rates:</strong> each wild encounter rolls its stage first by weight — Base 75 (~50%), Stage 2 / evolved 50 (~33%), Final form 25 (~17%) — then picks a habitat-matched species from that stage's pool. Base forms spawn everywhere, Stage 2 from Sunpetal Route onward, and final forms from Whisperwood Forest / Mirror Lake onward (levels scaled to the area, up to Lv36–42 at the summit); where a stage can't spawn, the remaining weights renormalize (e.g. Base + Stage 2 only = 60% / 40%, and Bramblevale Town is Base only). Evolved and final forms are harder to catch, so weaken them first. Sparkling roamers in the grass show their name and level — walk into one to battle it.</li>
                    <li><strong className="text-white">Legends:</strong> 10 legendaries in all. A golden phoenix rarely appears in the Cinder Hills and a deep-sea leviathan at Mirror Lake. The other 8 sleep at shrines marked with gold stars on the map (Lv45-55 boss battles) — examine a shrine to challenge one. Each shrine legendary can be caught only once; faint it or lose and it returns after you heal. They also have a 0.5% chance to roam their habitat grass. Bring Ultra Balls (800 coins) and weaken them first — running rarely works.</li>
                    <li><strong className="text-white">✨ Shiny monsters:</strong> every wild encounter — base, evolved, final form, even a shrine legendary when you challenge it — has a 1 in 500 (0.2%) chance to be shiny, rolled independently after the species/stage roll. Shinies wear alternate colors with animated sparkles (a shiny roamer sparkles in the grass, so keep your eyes open). They have the same stats and the same catch rate — no penalty — and stay shiny in your party, as your follower, and through evolution. The Dex tracks shiny seen/caught per species and unlocks a shiny sprite view.</li>
                    <li><strong className="text-white">Trainer profile &amp; autosave:</strong> your profile autosaves a few seconds after catches, battles, evolution, purchases, healing, and zone changes, and periodically while you explore — watch for “Saved ✓” under your portrait. Profiles are saved slots on this shared link with no password, so anyone with the link can open any profile. Log out from the round menu buttons (or the bag) to switch trainers; guest progress is not saved.</li>
                    <li><strong className="text-white">📅 Daily Quests &amp; 🏆 Achievements:</strong> open the quest tracker (scroll button) and use its Quests | Daily | Awards tabs. Three daily quests rotate at midnight (your local time) — the same set for every trainer — paying coins or gems, with a +25 gem bonus chest for claiming all three. Achievements are permanent one-time milestones (catches, Dex, evolutions, trainers, shrines, shinies, legendaries, levels, lifetime coins) paying coins and bigger gem rewards. A red badge on the scroll button counts rewards waiting to be claimed; claiming is one-time and autosaves to your profile (guests: progress is not saved).</li>
                    <li><strong className="text-white">Hotbar:</strong> B inventory · store button shop · P party · M map · K Monster Dex. Save now or log out from the round menu buttons.</li>
                    <li><strong className="text-white">💎 Gem Store (DEMO):</strong> the gold GEM STORE button under your portrait (or G key) opens a microtransactions <em>preview</em> — Vale Gems, cosmetics, boosts, and special bundles with a mock checkout. No real money is involved and it never asks for card details; demo gems/items save to your profile so you can see how it would feel.</li>
                  </ul>
                )}

                {status && <p className="wrap-anywhere mt-3 text-sm font-black text-[#7ee2c0]" aria-live="polite">{status}</p>}
              </section>
            </div>
          </div>
        )}
      </div>
  );

  return (
    <div data-safe-area-inset-root className="overflow-x-clip"
      style={{ boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)' }}>
      {screen}
    </div>
  );
}
