import sheet1Url from './assets/sheets/monsters_sheet1_cutout.png';

import sheet2Url from './assets/sheets/monsters_sheet2_cutout.png';

import sheet3Url from './assets/sheets/monsters_sheet3_cutout.png';

import sheet4Url from './assets/sheets/monsters_sheet4_cutout.png';

import evoSheet1Url from './assets/sheets/evo_sheet1_cutout.png';

import evoSheet2Url from './assets/sheets/evo_sheet2_cutout.png';

import evoSheet3Url from './assets/sheets/evo_sheet3_cutout.png';

import evoSheet4Url from './assets/sheets/evo_sheet4_cutout.png';

import evoSheet5Url from './assets/sheets/evo_sheet5_cutout.png';

import legendarySheet1Url from './assets/sheets/legendary_sheet1_cutout.png';

import legendarySheet2Url from './assets/sheets/legendary_sheet2_cutout.png';

import wave2Sheet1Url from './assets/sheets/wave2_sheet1_cutout.png';

import wave2Sheet2Url from './assets/sheets/wave2_sheet2_cutout.png';

import wave2Sheet3Url from './assets/sheets/wave2_sheet3_cutout.png';

import wave2Sheet4Url from './assets/sheets/wave2_sheet4_cutout.png';

import batch2Sheet1Url from './assets/sheets/batch2_sheet1_cutout.png';

import batch2Sheet2Url from './assets/sheets/batch2_sheet2_cutout.png';

import batch2Sheet3Url from './assets/sheets/batch2_sheet3_cutout.png';

import batch2Sheet4Url from './assets/sheets/batch2_sheet4_cutout.png';

import batch3Sheet1Url from './assets/sheets/batch3_sheet1_cutout.png';

import batch3Sheet2Url from './assets/sheets/batch3_sheet2_cutout.png';

import batch3Sheet3Url from './assets/sheets/batch3_sheet3_cutout.png';

import batch3Sheet4Url from './assets/sheets/batch3_sheet4_cutout.png';

import batch4Sheet1Url from './assets/sheets/batch4_sheet1_cutout.png';

import batch4Sheet2Url from './assets/sheets/batch4_sheet2_cutout.png';

import batch4Sheet3Url from './assets/sheets/batch4_sheet3_cutout.png';

import batch4Sheet4Url from './assets/sheets/batch4_sheet4_cutout.png';

import batch5Sheet1Url from './assets/sheets/batch5_sheet1_cutout.png';

import batch5Sheet2Url from './assets/sheets/batch5_sheet2_cutout.png';

import batch5Sheet3Url from './assets/sheets/batch5_sheet3_cutout.png';

import batch5Sheet4Url from './assets/sheets/batch5_sheet4_cutout.png';

import batch6Sheet1Url from './assets/sheets/batch6_sheet1_cutout.png';

import batch6Sheet2Url from './assets/sheets/batch6_sheet2_cutout.png';

import batch6Sheet3Url from './assets/sheets/batch6_sheet3_cutout.png';

import batch6Sheet4Url from './assets/sheets/batch6_sheet4_cutout.png';

import batch7Sheet1Url from './assets/sheets/batch7_sheet1_cutout.png';

import finalSheet1Url from './assets/sheets/final_sheet1_cutout.png';

import finalSheet2Url from './assets/sheets/final_sheet2_cutout.png';

import apexSheet1Url from './assets/sheets/apex_sheet1_cutout.png';

import apexSheet2Url from './assets/sheets/apex_sheet2_cutout.png';

import apexSheet3Url from './assets/sheets/apex_sheet3_cutout.png';

import apexSheet4Url from './assets/sheets/apex_sheet4_cutout.png';

import apexSheet5Url from './assets/sheets/apex_sheet5_cutout.png';

import apexSheet6Url from './assets/sheets/apex_sheet6_cutout.png';

import apexSheet7Url from './assets/sheets/apex_sheet7_cutout.png';

import apexSheet8Url from './assets/sheets/apex_sheet8_cutout.png';

import apexSheet9Url from './assets/sheets/apex_sheet9_cutout.png';

import apexSheet10Url from './assets/sheets/apex_sheet10_cutout.png';

import final2Sheet1Url from './assets/sheets/final2_sheet1_cutout.png';

import final2Sheet2Url from './assets/sheets/final2_sheet2_cutout.png';

import final2Sheet3Url from './assets/sheets/final2_sheet3_cutout.png';

import final2Sheet4Url from './assets/sheets/final2_sheet4_cutout.png';

import astraSheet1Url from './assets/sheets/astra_sheet1_cutout.png';

import astraSheet2Url from './assets/sheets/astra_sheet2_cutout.png';

import astraSheet3Url from './assets/sheets/astra_sheet3_cutout.png';

import astraSheet4Url from './assets/sheets/astra_sheet4_cutout.png';

import astraSheet5Url from './assets/sheets/astra_sheet5_cutout.png';

import astraSheet6Url from './assets/sheets/astra_sheet6_cutout.png';

import astraSheet7Url from './assets/sheets/astra_sheet7_cutout.png';

import astraSheet8Url from './assets/sheets/astra_sheet8_cutout.png';

import astraSheet9Url from './assets/sheets/astra_sheet9_cutout.png';

import astraSheet10Url from './assets/sheets/astra_sheet10_cutout.png';

import astraSheet11Url from './assets/sheets/astra_sheet11_cutout.png';

import astraSheet12Url from './assets/sheets/astra_sheet12_cutout.png';

import astraSheet13Url from './assets/sheets/astra_sheet13_cutout.png';

import astraSheet14Url from './assets/sheets/astra_sheet14_cutout.png';

import astraSheet15Url from './assets/sheets/astra_sheet15_cutout.png';

import astraSheet16Url from './assets/sheets/astra_sheet16_cutout.png';

import terrain1Url from './assets/world/terrain1.png';

import terrain2Url from './assets/world/terrain2.png';

import terrain3Url from './assets/world/terrain3.png';

import buildings1Url from './assets/world/buildings1_cutout.png';

import buildings2Url from './assets/world/buildings2_cutout.png';

import buildings3Url from './assets/world/buildings3_cutout.png';

import buildings4Url from './assets/world/buildings4_cutout.png';

import props1Url from './assets/world/props1_cutout.png';

import props2Url from './assets/world/props2_cutout.png';

import props3Url from './assets/world/props3_cutout.png';

import props4Url from './assets/world/props4_cutout.png';


/* Supplied transparent sprite sheets, each a 2x2 grid. A species stores its

   sheet + quadrant (col,row); DOM sprites slice via background-position and

   canvas sprites via drawImage source-rect = that quarter of the sheet.

   Sheet 1 bottom-right quadrant is deliberately never referenced.

   All sprite sheets are bundled, so every species, base, stage 2,

   final and legendary forms, renders from painted art.

   The SVG creature is only a loading/error fallback. */


export const ASTRA_SPRITES: Record<string, string> = {}; /* Astra is sheet-based: species use sheet/col/row into SHEETS[52..67] */


export const ASTRA_IMGS: Record<string, HTMLImageElement | null> = {};


export const SHEETS = [

  sheet1Url, sheet2Url, sheet3Url, sheet4Url, /* sheets 0-3 */

  evoSheet1Url, evoSheet2Url, evoSheet3Url, evoSheet4Url, evoSheet5Url, /* sheets 4-8: evolutions */

  legendarySheet1Url, legendarySheet2Url, /* sheets 9-10: shrine legendaries */

  wave2Sheet1Url, wave2Sheet2Url, wave2Sheet3Url, wave2Sheet4Url, /* sheets 11-14: wave 2 */

  batch2Sheet1Url, batch2Sheet2Url, batch2Sheet3Url, batch2Sheet4Url, /* sheets 15-18: batch 2 */

  batch3Sheet1Url, batch3Sheet2Url, batch3Sheet3Url, batch3Sheet4Url, /* sheets 19-22: batch 3 */

  batch4Sheet1Url, batch4Sheet2Url, batch4Sheet3Url, batch4Sheet4Url, /* sheets 23-26: batch 4 */

  batch5Sheet1Url, batch5Sheet2Url, batch5Sheet3Url, batch5Sheet4Url, /* sheets 27-30: batch 5 */

  batch6Sheet1Url, batch6Sheet2Url, batch6Sheet3Url, batch6Sheet4Url, /* sheets 31-34: batch 6 */

  batch7Sheet1Url, /* sheet 35: batch 7, monster 100 */

  finalSheet1Url, finalSheet2Url, /* sheets 36-37: final forms */

  apexSheet1Url, apexSheet2Url, apexSheet3Url, apexSheet4Url, apexSheet5Url, apexSheet6Url, apexSheet7Url, apexSheet8Url, apexSheet9Url, apexSheet10Url, /* sheets 38-47: apex finals 1-40 */

  final2Sheet1Url, final2Sheet2Url, final2Sheet3Url, final2Sheet4Url, /* sheets 48-51: last final forms */

  astraSheet1Url, astraSheet2Url, astraSheet3Url, astraSheet4Url, astraSheet5Url, astraSheet6Url, astraSheet7Url, astraSheet8Url, astraSheet9Url, astraSheet10Url, astraSheet11Url, astraSheet12Url, astraSheet13Url, astraSheet14Url, astraSheet15Url, astraSheet16Url, /* sheets 52-67: Astra */


];


export const SPRITE_IMGS: (HTMLImageElement | null)[] = SHEETS.map(() => null);


/* painted terrain textures: 3 sheets, each a 2x2 of ground textures */

export const TERRAIN_URLS = [terrain1Url, terrain2Url, terrain3Url];


export const TERRAIN_IMGS: (HTMLImageElement | null)[] = TERRAIN_URLS.map(() => null);


export const BUILDING_URLS = [buildings1Url, buildings2Url, buildings3Url, buildings4Url];


export const BUILDING_IMGS: (HTMLImageElement | null)[] = BUILDING_URLS.map(() => null);


export const PROP_URLS = [props1Url, props2Url, props3Url, props4Url];


export const PROP_IMGS: (HTMLImageElement | null)[] = PROP_URLS.map(() => null);


/* tile char -> [sheet, col, row] */

export const TILE_TEXTURE: Record<string, [number, number, number]> = {

  '.': [0, 0, 0], 'f': [0, 1, 0], ',': [0, 0, 1], 'F': [0, 1, 1],

  '=': [1, 0, 0], 'P': [2, 1, 1], 'r': [1, 1, 0], 'R': [1, 1, 0], 'M': [1, 1, 0], 's': [1, 0, 1], 'd': [1, 0, 1], 'n': [1, 1, 1],

  'W': [2, 0, 0], 'l': [2, 1, 0], 'c': [2, 0, 1], 'B': [2, 1, 1],

};


export function preloadSprites(onReady?: () => void) {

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

  Object.entries(ASTRA_SPRITES).forEach(([id, url]) => {

    if (ASTRA_IMGS[id]) { if (ASTRA_IMGS[id]!.complete && onReady) onReady(); return; }

    const img = new Image();

    img.onload = () => { if (onReady) onReady(); };

    img.src = url;

    ASTRA_IMGS[id] = img;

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

