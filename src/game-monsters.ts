/* Diagnostic error trap: installed in the first-loaded module so a

   load-order crash in any later module shows on screen, not white. */

if (typeof window !== 'undefined' && !(window as any).__beastErrTrap) {

  (window as any).__beastErrTrap = true;

  const show = (msg: string) => { if (msg.includes('Error creating WebGL context')) return;

    const d = document.createElement('div');

    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#1a0b2e;color:#ffd7d7;padding:24px;font:14px monospace;white-space:pre-wrap;overflow:auto';

    d.textContent = 'Beast RPG hit a load error:\n\n' + msg;

    (document.body || document.documentElement).appendChild(d);

  };

  window.addEventListener('error', (e) => show(String((e as ErrorEvent).message || e) + '\n' + String((e as ErrorEvent).filename || '') + ':' + String((e as ErrorEvent).lineno || '')));

  window.addEventListener('unhandledrejection', (e) => show('Unhandled rejection: ' + String((e as PromiseRejectionEvent).reason)));

}


/* ---------------- data ---------------- */


export type MoveDef = { name: string; type: string; power: number; acc: number; fx?: string; pp?: number; priority?: number; status?: StatusKind; statusChance?: number; drain?: number; recoil?: number; heal?: number };

export const MOVES: Record<string, MoveDef> = {

  tackle: { name: 'Tackle', type: 'Plain', power: 38, acc: 100 },

  struggle: { name: 'Struggle', type: 'Plain', power: 50, acc: 100, pp: 999, recoil: 0.25, fx: 'Out of PP, it throws itself at the foe!' },

  hmcut: { name: 'Verdant Cut', type: 'Leaf', power: 70, acc: 95 },

  hmstrength: { name: 'Boulder Heave', type: 'Stone', power: 80, acc: 100 },

  hmsurf: { name: 'Mirror Surf', type: 'Splash', power: 90, acc: 100 },

  hmfly: { name: 'Sky Soar', type: 'Gale', power: 90, acc: 95 },

  quickjab: { name: 'Quick Jab', type: 'Plain', power: 34, acc: 100, pp: 20, priority: 1 },

  ember: { name: 'Ember Puff', type: 'Ember', power: 46, acc: 95, status: 'burn', statusChance: 0.1 },

  flamefang: { name: 'Flame Fang', type: 'Ember', power: 58, acc: 90, status: 'burn', statusChance: 0.15 },

  vine: { name: 'Vine Snap', type: 'Leaf', power: 46, acc: 95 },

  spore: { name: 'Spore Burst', type: 'Leaf', power: 56, acc: 88, status: 'poison', statusChance: 0.2 },

  bubble: { name: 'Bubble Jet', type: 'Splash', power: 46, acc: 95 },

  tide: { name: 'Tide Slap', type: 'Splash', power: 58, acc: 90 },

  zap: { name: 'Static Zap', type: 'Spark', power: 46, acc: 95, status: 'paralysis', statusChance: 0.1 },

  voltbite: { name: 'Volt Bite', type: 'Spark', power: 58, acc: 90, status: 'paralysis', statusChance: 0.15 },

  pebble: { name: 'Pebble Toss', type: 'Stone', power: 48, acc: 92 },

  rockroll: { name: 'Rock Roll', type: 'Stone', power: 60, acc: 86 },

  gust: { name: 'Gust Wing', type: 'Gale', power: 46, acc: 95 },

  cyclone: { name: 'Cyclone Spin', type: 'Gale', power: 58, acc: 88 },

  shade: { name: 'Shade Nip', type: 'Shade', power: 50, acc: 94, drain: 0.35 },

  umbral: { name: 'Umbral Claw', type: 'Shade', power: 60, acc: 88, recoil: 0.15 },

  frost: { name: 'Frost Breath', type: 'Frost', power: 48, acc: 94, status: 'freeze', statusChance: 0.08 },

  icicle: { name: 'Icicle Jab', type: 'Frost', power: 60, acc: 88, status: 'freeze', statusChance: 0.1 },

  coral: { name: 'Coral Spike', type: 'Splash', power: 54, acc: 92 },

  thorn: { name: 'Thorn Rush', type: 'Leaf', power: 56, acc: 90, recoil: 0.2 },

  fernlash: { name: 'Fern Lash', type: 'Leaf', power: 54, acc: 92 },

  hootgust: { name: 'Hoot Gust', type: 'Gale', power: 54, acc: 92 },

  mudsplash: { name: 'Mud Splash', type: 'Splash', power: 52, acc: 94 },

  reeddart: { name: 'Reed Dart', type: 'Gale', power: 52, acc: 94 },

  magmabite: { name: 'Magma Bite', type: 'Ember', power: 60, acc: 88 },

  basaltbash: { name: 'Basalt Bash', type: 'Stone', power: 62, acc: 86 },

  glintshard: { name: 'Glint Shard', type: 'Frost', power: 58, acc: 90 },

  petaldance: { name: 'Petal Dance', type: 'Gale', power: 56, acc: 92, status: 'sleep', statusChance: 0.12 },

  moonbeam: { name: 'Moonbeam', type: 'Shade', power: 58, acc: 92, drain: 0.4 },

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

  celestialjudgment: { name: 'Celestial Judgment', type: 'Celestial', power: 104, acc: 90, pp: 5, fx: 'Golden rings of light crash down from the heavens!' },

  voidcollapse: { name: 'Void Collapse', type: 'Void', power: 104, acc: 90, pp: 5, recoil: 0.2, fx: 'A galaxy-black rift tears open and implodes!' },

  tectonicwrath: { name: 'Tectonic Wrath', type: 'Earth', power: 106, acc: 88, pp: 5, recoil: 0.15, fx: 'The whole hillside rises up and slams down!' },

  auroraveil: { name: 'Aurora Veil', type: 'Aurora', power: 100, acc: 92, pp: 5, status: 'freeze', statusChance: 0.2, fx: 'Ribbons of aurora light freeze the air solid!' },

  tempestfang: { name: 'Tempest Fang', type: 'Spark', power: 102, acc: 90, pp: 5, status: 'paralysis', statusChance: 0.25, fx: 'A thunderhead bites down with fangs of lightning!' },

  bloomrequiem: { name: 'Bloom Requiem', type: 'Life', power: 100, acc: 92, pp: 5, drain: 0.5, fx: 'A storm of blossoms blooms and withers in one breath!' },

  magmaeruption: { name: 'Magma Eruption', type: 'Ember', power: 106, acc: 88, pp: 5, status: 'burn', statusChance: 0.25, fx: 'The ground splits and a volcano erupts beneath the foe!' },

  chronostrike: { name: 'Chrono Strike', type: 'Time', power: 102, acc: 90, pp: 5, priority: 1, fx: 'Clock hands spin backwards — the blow lands before it is thrown!' },

  /* ---- status / utility moves (power 0 = no direct damage) ---- */

  emberbrand: { name: 'Ember Brand', type: 'Ember', power: 0, acc: 85, pp: 10, status: 'burn', statusChance: 1 },

  sporecloud: { name: 'Spore Cloud', type: 'Leaf', power: 0, acc: 80, pp: 10, status: 'sleep', statusChance: 1 },

  venomspray: { name: 'Venom Spray', type: 'Leaf', power: 0, acc: 90, pp: 10, status: 'poison', statusChance: 1 },

  staticweb: { name: 'Static Web', type: 'Spark', power: 0, acc: 90, pp: 10, status: 'paralysis', statusChance: 1 },

  frostseal: { name: 'Frost Seal', type: 'Frost', power: 0, acc: 80, pp: 10, status: 'freeze', statusChance: 1 },

  moonlullaby: { name: 'Moon Lullaby', type: 'Shade', power: 0, acc: 80, pp: 10, status: 'sleep', statusChance: 1 },

  lifedrain: { name: 'Life Drain', type: 'Leaf', power: 52, acc: 95, pp: 10, drain: 0.6 },

  bloodfang: { name: 'Blood Fang', type: 'Shade', power: 58, acc: 92, pp: 10, drain: 0.5 },

  recklesscharge: { name: 'Reckless Charge', type: 'Plain', power: 78, acc: 90, pp: 10, recoil: 0.25 },

  galefeint: { name: 'Gale Feint', type: 'Gale', power: 42, acc: 100, pp: 15, priority: 1 },

  shadowstep: { name: 'Shadow Step', type: 'Shade', power: 44, acc: 100, pp: 15, priority: 1 },

  restorativebloom: { name: 'Restorative Bloom', type: 'Leaf', power: 0, acc: 100, pp: 5, heal: 0.5 },

  moonlitrest: { name: 'Moonlit Rest', type: 'Shade', power: 0, acc: 100, pp: 5, heal: 0.5 },

  tideblessing: { name: 'Tide Blessing', type: 'Splash', power: 0, acc: 100, pp: 5, heal: 0.5 },

  /* ---- final-form signature moves ---- */

  eclipsevanemove: { name: 'Eclipse Wing', type: 'Shade', power: 96, acc: 78, fx: 'Eclipsevane unleashes its final-form power!' },

  granititanmove: { name: 'Titan Slam', type: 'Stone', power: 80, acc: 94, fx: 'Granititan unleashes its final-form power!' },

  rosalunamove: { name: 'Moonrose Storm', type: 'Gale', power: 88, acc: 86, fx: 'Rosaluna unleashes its final-form power!' },

  frostpaladinmove: { name: 'Paladin Lance', type: 'Frost', power: 80, acc: 94, fx: 'Frostpaladin unleashes its final-form power!' },

  volcaniclawmove: { name: 'Volcano Claw', type: 'Ember', power: 90, acc: 84, fx: 'Volcaniclaw unleashes its final-form power!' },

  voltitanmove: { name: 'Titan Charge', type: 'Spark', power: 96, acc: 78, fx: 'Voltitan unleashes its final-form power!' },

  cosmovantmove: { name: 'Cosmic Nova', type: 'Shade', power: 92, acc: 82, fx: 'Cosmovant unleashes its final-form power!' },

  sporelordmove: { name: 'Spore Empire', type: 'Leaf', power: 86, acc: 88, fx: 'Sporelord unleashes its final-form power!' },

  helimanemove: { name: 'Helios Roar', type: 'Ember', power: 96, acc: 78, fx: 'Helimane unleashes its final-form power!' },

  aegititanmove: { name: 'Aegis Charge', type: 'Stone', power: 86, acc: 88, fx: 'Aegititan unleashes its final-form power!' },

  abyssagamove: { name: 'Abyss Spiral', type: 'Splash', power: 82, acc: 92, fx: 'Abyssaga unleashes its final-form power!' },

  crystagionmove: { name: 'Crystal Burst', type: 'Frost', power: 82, acc: 92, fx: 'Crystagion unleashes its final-form power!' },

  mirewraithmove: { name: 'Mire Lantern', type: 'Splash', power: 84, acc: 90, fx: 'Mirewraith unleashes its final-form power!' },

  calderatitanmove: { name: 'Caldera Quake', type: 'Ember', power: 82, acc: 92, fx: 'Calderatitan unleashes its final-form power!' },

  tempestferretmove: { name: 'Tempest Spiral', type: 'Gale', power: 88, acc: 86, fx: 'Tempestferret unleashes its final-form power!' },

  avalaharemove: { name: 'Avalanche Hop', type: 'Frost', power: 82, acc: 92, fx: 'Avalahare unleashes its final-form power!' },

  amperlynxmove: { name: 'Arc Crown', type: 'Spark', power: 90, acc: 84, fx: 'Amperlynx unleashes its final-form power!' },

  reefsovereignmove: { name: 'Coral Sovereign', type: 'Splash', power: 84, acc: 90, fx: 'Reefsovereign unleashes its final-form power!' },

  eclipsemothmove: { name: 'Eclipse Dust', type: 'Shade', power: 88, acc: 86, fx: 'Eclipsemoth unleashes its final-form power!' },

  oaksovereignmove: { name: 'Oak Sovereign', type: 'Leaf', power: 80, acc: 94, fx: 'Oaksovereign unleashes its final-form power!' },

  dewyrmmove: { name: 'Dew Rainbow', type: 'Splash', power: 78, acc: 96, fx: 'Dewyrm unleashes its final-form power!' },

  ashenfangmove: { name: 'Ashen Fang', type: 'Ember', power: 78, acc: 96, fx: 'Ashenfang unleashes its final-form power!' },

  galepetrelmove: { name: 'Gale Petrel', type: 'Gale', power: 94, acc: 80, fx: 'Galepetrel unleashes its final-form power!' },

  bouldertitanmove: { name: 'Boulder Titan', type: 'Stone', power: 88, acc: 86, fx: 'Bouldertitan unleashes its final-form power!' },

  lumenqueenmove: { name: 'Lumen Festival', type: 'Spark', power: 90, acc: 84, fx: 'Lumenqueen unleashes its final-form power!' },

  moonfangmove: { name: 'Moon Fang', type: 'Shade', power: 82, acc: 92, fx: 'Moonfang unleashes its final-form power!' },

  ursaglaciamove: { name: 'Glacier Ursa', type: 'Frost', power: 94, acc: 80, fx: 'Ursaglacia unleashes its final-form power!' },

  tidelordmove: { name: 'Tide Lord', type: 'Splash', power: 94, acc: 80, fx: 'Tidelord unleashes its final-form power!' },

  empressbloommove: { name: 'Empress Bloom', type: 'Leaf', power: 94, acc: 80, fx: 'Empressbloom unleashes its final-form power!' },

  magmadrakemove: { name: 'Magma Drake', type: 'Ember', power: 86, acc: 88, fx: 'Magmadrake unleashes its final-form power!' },

  tempestratmove: { name: 'Tempest Rat', type: 'Spark', power: 84, acc: 90, fx: 'Tempestrat unleashes its final-form power!' },

  elderhartmove: { name: 'Elder Hart', type: 'Leaf', power: 88, acc: 86, fx: 'Elderhart unleashes its final-form power!' },

  sonivampiremove: { name: 'Sonic Echo', type: 'Shade', power: 86, acc: 88, fx: 'Sonivampire unleashes its final-form power!' },

  saharawyrmmove: { name: 'Sahara Wyrm', type: 'Stone', power: 90, acc: 84, fx: 'Saharawyrm unleashes its final-form power!' },

  foamkingmove: { name: 'Foam King', type: 'Splash', power: 88, acc: 86, fx: 'Foamking unleashes its final-form power!' },

  briarlordmove: { name: 'Briar Lord', type: 'Leaf', power: 86, acc: 88, fx: 'Briarlord unleashes its final-form power!' },

  megalosharkmove: { name: 'Megalo Volt', type: 'Spark', power: 78, acc: 96, fx: 'Megaloshark unleashes its final-form power!' },

  floracentaurmove: { name: 'Flora Gallop', type: 'Leaf', power: 84, acc: 90, fx: 'Floracentaur unleashes its final-form power!' },

  permatitanmove: { name: 'Perma Titan', type: 'Frost', power: 86, acc: 88, fx: 'Permatitan unleashes its final-form power!' },

  tempestwolfmove: { name: 'Tempest Wolf', type: 'Gale', power: 82, acc: 92, fx: 'Tempestwolf unleashes its final-form power!' },

  kelptitanmove: { name: 'Kelp Titan', type: 'Splash', power: 96, acc: 78, fx: 'Kelptitan unleashes its final-form power!' },

  emberempressmove: { name: 'Ember Empress', type: 'Ember', power: 84, acc: 90, fx: 'Emberempress unleashes its final-form power!' },

  crystalordmove: { name: 'Crystal Lord', type: 'Frost', power: 88, acc: 86, fx: 'Crystalord unleashes its final-form power!' },

  tempesthoundmove: { name: 'Tempest Hound', type: 'Spark', power: 88, acc: 86, fx: 'Tempesthound unleashes its final-form power!' },

  mountaintitanmove: { name: 'Mountain Titan', type: 'Stone', power: 82, acc: 92, fx: 'Mountaintitan unleashes its final-form power!' },

  mistsovereignmove: { name: 'Mist Sovereign', type: 'Splash', power: 82, acc: 92, fx: 'Mistsovereign unleashes its final-form power!' },

  solarkoimove: { name: 'Solar Koi', type: 'Ember', power: 88, acc: 86, fx: 'Solarkoi unleashes its final-form power!' },

  sageowlmove: { name: 'Sage Wisdom', type: 'Leaf', power: 94, acc: 80, fx: 'Sageowl unleashes its final-form power!' },

  auroraempressmove: { name: 'Aurora Empress', type: 'Frost', power: 96, acc: 78, fx: 'Auroraempress unleashes its final-form power!' },

  galvadrakemove: { name: 'Galva Drake', type: 'Spark', power: 84, acc: 90, fx: 'Galvadrake unleashes its final-form power!' },

  reeflordmove: { name: 'Reef Lord', type: 'Splash', power: 80, acc: 94, fx: 'Reeflord unleashes its final-form power!' },

  granitelordmove: { name: 'Granite Lord', type: 'Stone', power: 80, acc: 94, fx: 'Granitelord unleashes its final-form power!' },

  tsunamilordmove: { name: 'Tsunami Lord', type: 'Splash', power: 88, acc: 86, fx: 'Tsunamilord unleashes its final-form power!' },

  pyrelordmove: { name: 'Pyre Lord', type: 'Ember', power: 82, acc: 92, fx: 'Pyrelord unleashes its final-form power!' },

};

export const TYPE_POWER: Record<string, string> = {

  Ember: 'flamefang', Leaf: 'spore', Splash: 'tide', Spark: 'voltbite',

  Stone: 'rockroll', Gale: 'cyclone', Shade: 'umbral', Frost: 'icicle', Plain: 'tackle',

  Celestial: 'celestialjudgment', Void: 'voidcollapse', Earth: 'tectonicwrath',

  Aurora: 'auroraveil', Life: 'bloomrequiem', Time: 'chronostrike',

};


export type Species = {

  id: string; name: string; type: string; type2?: string; desc: string;

  hp: number; atk: number; def: number; spd: number;

  moves: [string, string]; body: string; accent: string; belly: string; feature: string;

  sheet: number; col: number; row: number;

  stage?: number; scale?: number; evoMove?: string; legendary?: boolean; apex?: boolean;

  /* Optional tighter crop inside the quadrant (fractions of the quadrant),

     used where a quadrant carries a background rectangle to exclude. */

  crop?: { x: number; y: number; w: number; h: number };

};

export const SPECIES: Record<string, Species> = {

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

  infernovix: { id: 'infernovix', name: 'Infernovix', type: 'Ember', type2: 'Gale', desc: 'A nine-tailed inferno fox said to light lost travellers home.', hp: 92, atk: 109, def: 78, spd: 96, moves: ['flamefang', 'cyclone'], body: '#e85a1d', accent: '#8a2408', belly: '#ffe3c2', feature: 'ears', sheet: 7, col: 1, row: 1, stage: 3, scale: 1.34, evoMove: 'solarinferno' , apex: true },

  sylvatitan: { id: 'sylvatitan', name: 'Sylvatitan', type: 'Leaf', type2: 'Stone', desc: 'An eldergrove titan with a miniature forest growing on its back.', hp: 105, atk: 104, def: 98, spd: 68, moves: ['spore', 'rockroll'], body: '#3d8a44', accent: '#1c4a26', belly: '#eef7cf', feature: 'leafcap', sheet: 8, col: 0, row: 0, stage: 3, scale: 1.34, evoMove: 'eldergrove' , apex: true },

  aegislume: { id: 'aegislume', name: 'Aegislume', type: 'Splash', type2: 'Stone', desc: 'A fortress turtle whose pearl crown can calm any storm.', hp: 99, atk: 104, def: 96, spd: 76, moves: ['tide', 'icicle'], body: '#2e96c9', accent: '#14548a', belly: '#e3f6fd', feature: 'shell', sheet: 8, col: 1, row: 0, stage: 3, scale: 1.34, evoMove: 'aegistide' , apex: true },

  solarix: { id: 'solarix', name: 'Solarix', type: 'Ember', type2: 'Gale', desc: 'A legendary golden phoenix glimpsed over sun-baked rocky hills.', hp: 92, atk: 102, def: 84, spd: 98, moves: ['solflare', 'cyclone'], body: '#f2b33d', accent: '#d92c1a', belly: '#fff3c4', feature: 'wings', sheet: 8, col: 0, row: 1, stage: 1, scale: 1.42, evoMove: 'phoenixflare', legendary: true },

  pelagorath: { id: 'pelagorath', name: 'Pelagorath', type: 'Splash', type2: 'Shade', desc: 'A legendary deep-sea leviathan sleeping beneath Mirror Lake.', hp: 98, atk: 100, def: 92, spd: 78, moves: ['tidewyrm', 'umbral'], body: '#1668b8', accent: '#0c2c54', belly: '#cdeef7', feature: 'fins', sheet: 8, col: 1, row: 1, stage: 1, scale: 1.46, evoMove: 'leviathansurge', legendary: true },

  /* ---- 8 shrine legendaries: sheets 9-10 are the supplied legendary sheets ---- */

  solmira: { id: 'solmira', name: 'Solmira', type: 'Celestial', type2: 'Gale', desc: 'A celestial white-gold dragon wreathed in rings of dawn light, said to judge the worthy from the sunny heights.', hp: 122, atk: 124, def: 112, spd: 118, moves: ['solflare', 'cyclone'], body: '#f7ead0', accent: '#d9a400', belly: '#fffaf0', feature: 'wings', sheet: 9, col: 0, row: 0, stage: 1, scale: 1.55, evoMove: 'celestialjudgment', legendary: true },

  nyxalor: { id: 'nyxalor', name: 'Nyxalor', type: 'Void', type2: 'Shade', desc: 'A void galaxy serpent whose coils hold a pocket of deep space; stars go out where its shadow passes.', hp: 118, atk: 128, def: 108, spd: 122, moves: ['moonbeam', 'umbral'], body: '#3b1a6a', accent: '#12082e', belly: '#7a3fd1', feature: 'fins', sheet: 9, col: 1, row: 0, stage: 1, scale: 1.55, evoMove: 'voidcollapse', legendary: true },

  terrathos: { id: 'terrathos', name: 'Terrathos', type: 'Earth', type2: 'Stone', desc: 'A mountain titan golem with pine forests on its shoulders and glowing runes carved by the first miners.', hp: 140, atk: 122, def: 136, spd: 62, moves: ['basaltbash', 'rockroll'], body: '#8a7968', accent: '#4a3a28', belly: '#c9b896', feature: 'spikes', sheet: 9, col: 0, row: 1, stage: 1, scale: 1.6, evoMove: 'tectonicwrath', legendary: true },

  aurorune: { id: 'aurorune', name: 'Aurorune', type: 'Aurora', type2: 'Frost', desc: 'An aurora ice stag whose crystal antlers paint ribbons of light over the far shore of Mirror Lake.', hp: 116, atk: 118, def: 110, spd: 124, moves: ['glintshard', 'icicle'], body: '#cdeef7', accent: '#5b4a9a', belly: '#ffffff', feature: 'horns', sheet: 9, col: 1, row: 1, stage: 1, scale: 1.5, evoMove: 'auroraveil', legendary: true, crop: { x: 0.08, y: 0.36, w: 0.84, h: 0.64 } },

  voltris: { id: 'voltris', name: 'Voltris', type: 'Spark', type2: 'Gale', desc: 'A storm thunder tiger that races the route hills inside its own personal thunderstorm.', hp: 114, atk: 126, def: 104, spd: 134, moves: ['voltbite', 'cyclone'], body: '#2e4a9a', accent: '#16265c', belly: '#cdd9ff', feature: 'ears', sheet: 10, col: 0, row: 0, stage: 1, scale: 1.5, evoMove: 'tempestfang', legendary: true },

  sakuriel: { id: 'sakuriel', name: 'Sakuriel', type: 'Life', type2: 'Leaf', desc: 'A blossom life guardian deer; wherever its hooves touch, the forest flowers out of season.', hp: 124, atk: 116, def: 114, spd: 112, moves: ['petaldance', 'spore'], body: '#f7e8ef', accent: '#c9577b', belly: '#ffffff', feature: 'horns', sheet: 10, col: 1, row: 0, stage: 1, scale: 1.5, evoMove: 'bloomrequiem', legendary: true },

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


  thornsovereign: { id: 'thornsovereign', name: 'Thornsovereign', type: 'Leaf', type2: 'Stone', desc: 'The rose-crowned sovereign of the briars; every hedge in Bramblevale bows when it passes.', hp: 96, atk: 108, def: 102, spd: 78, moves: ['rosestorm', 'rockroll'], body: '#3d7a2e', accent: '#b83a2a', belly: '#f2e8cf', feature: 'spikes', sheet: 36, col: 0, row: 0, stage: 3, scale: 1.38 , apex: true },


  polarisfox: { id: 'polarisfox', name: 'Polarisfox', type: 'Frost', desc: 'Nine aurora tails and a star crown; sailors and summit climbers alike navigate by its light.', hp: 92, atk: 112, def: 84, spd: 112, moves: ['glaciallance', 'auroraveil'], body: '#eef6fb', accent: '#2eb8a8', belly: '#ffffff', feature: 'ears', sheet: 36, col: 1, row: 0, stage: 3, scale: 1.38 , apex: true },


  solpanther: { id: 'solpanther', name: 'Solpanther', type: 'Ember', type2: 'Shade', desc: 'A sun-maned panther; dawn breaks a little earlier wherever it sleeps.', hp: 98, atk: 118, def: 88, spd: 104, moves: ['solarinferno', 'umbral'], body: '#2e2626', accent: '#f2a61a', belly: '#8a6a5e', feature: 'ears', sheet: 36, col: 0, row: 1, stage: 3, scale: 1.38 , apex: true },


  abyssbasilisk: { id: 'abyssbasilisk', name: 'Abyssbasilisk', type: 'Shade', desc: 'Galaxies turn inside its frill; looking into its eyes is looking into deep space.', hp: 100, atk: 118, def: 94, spd: 86, moves: ['voidcollapse', 'galaxynova'], body: '#1a2a7a', accent: '#7a3fd1', belly: '#e8e2f7', feature: 'spikes', sheet: 36, col: 1, row: 1, stage: 3, scale: 1.38 , apex: true },


  tsukikitsune: { id: 'tsukikitsune', name: 'Tsukikitsune', type: 'Shade', desc: 'The moon fox of Whisperwood; a crescent hangs on each of its nine silver tails.', hp: 96, atk: 116, def: 88, spd: 112, moves: ['galaxynova', 'moonbeam'], body: '#e8ecf2', accent: '#c9a83d', belly: '#ffffff', feature: 'ears', sheet: 37, col: 0, row: 0, stage: 3, scale: 1.38 , apex: true },


  worldrootwyrm: { id: 'worldrootwyrm', name: 'Worldrootwyrm', type: 'Leaf', type2: 'Gale', desc: 'A flowering world-tree grows from its back; its roots are said to hold the whole forest together.', hp: 106, atk: 114, def: 98, spd: 92, moves: ['eldergrove', 'cyclone'], body: '#5e9a3a', accent: '#3d7a2e', belly: '#f2f9d8', feature: 'wings', sheet: 37, col: 1, row: 0, stage: 3, scale: 1.38 , apex: true },


  polariswolf: { id: 'polariswolf', name: 'Polariswolf', type: 'Frost', type2: 'Spark', desc: 'Aurora wings and the north star on its brow; lost climbers follow it down from the Summit.', hp: 100, atk: 116, def: 92, spd: 110, moves: ['auroraveil', 'tempestfang'], body: '#eef6fb', accent: '#3aa8c9', belly: '#ffffff', feature: 'wings', sheet: 37, col: 0, row: 1, stage: 3, scale: 1.38 , apex: true },


  /* ---- apex final forms for every two-stage line (reuse stage-2 art, golden aura) ---- */


  eclipsevane: { id: 'eclipsevane', name: 'Eclipsevane', type: 'Gale', type2: 'Shade', desc: 'Its wings blot out the moon; Whisperwood goes silent when it crosses the sky.', hp: 89, atk: 105, def: 79, spd: 102, moves: ['umbral', 'cyclone'], body: '#612ea9', accent: '#230e43', belly: '#cbbde8', feature: 'wings', sheet: 38, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'eclipsevanemove', apex: true },


  granititan: { id: 'granititan', name: 'Granititan', type: 'Stone', desc: 'A mountain of a hound; wildflower meadows grow across its granite back.', hp: 106, atk: 99, def: 105, spd: 65, moves: ['rockroll', 'tackle'], body: '#8d7054', accent: '#49321b', belly: '#e8ded0', feature: 'ears', sheet: 38, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'granititanmove', apex: true },


  rosaluna: { id: 'rosaluna', name: 'Rosaluna', type: 'Gale', type2: 'Leaf', desc: 'The moon-rose empress; her wings bloom with a new rose for every admirer.', hp: 93, atk: 104, def: 78, spd: 100, moves: ['petaldance', 'vine'], body: '#db749a', accent: '#932e51', belly: '#ffe9ef', feature: 'wings', sheet: 38, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'rosalunamove', apex: true },


  frostpaladin: { id: 'frostpaladin', name: 'Frostpaladin', type: 'Frost', type2: 'Stone', desc: 'A glacier-armoured paladin whose lance has never once melted.', hp: 99, atk: 106, def: 88, spd: 82, moves: ['icicle', 'bubble'], body: '#2a9ab8', accent: '#185486', belly: '#ffffff', feature: 'wings', sheet: 38, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'frostpaladinmove', apex: true },


  volcaniclaw: { id: 'volcaniclaw', name: 'Volcaniclaw', type: 'Ember', type2: 'Stone', desc: 'A living volcano crab; rivers of lava run between the plates of its shell.', hp: 101, atk: 109, def: 97, spd: 68, moves: ['magmabite', 'basaltbash'], body: '#b8261a', accent: '#490c06', belly: '#ffd9c2', feature: 'spikes', sheet: 39, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'volcaniclawmove', apex: true },


  voltitan: { id: 'voltitan', name: 'Voltitan', type: 'Spark', type2: 'Gale', desc: 'A thunder titan ram; its charge is heard three valleys away.', hp: 100, atk: 107, def: 88, spd: 80, moves: ['stormwool', 'voltbite'], body: '#decaa0', accent: '#5486a5', belly: '#ffffff', feature: 'horns', sheet: 39, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'voltitanmove', apex: true },


  cosmovant: { id: 'cosmovant', name: 'Cosmovant', type: 'Shade', type2: 'Spark', desc: 'It has seen the first star born and keeps the memory behind its eyes.', hp: 93, atk: 107, def: 83, spd: 92, moves: ['moonbeam', 'zap'], body: '#1f3570', accent: '#0c1636', belly: '#cdd9ff', feature: 'wings', sheet: 39, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'cosmovantmove', apex: true },


  sporelord: { id: 'sporelord', name: 'Sporelord', type: 'Leaf', type2: 'Shade', desc: 'Emperor of the pond court; its cap carries a whole glowing mushroom city.', hp: 106, atk: 105, def: 90, spd: 74, moves: ['spore', 'mudsplash'], body: '#389a45', accent: '#1c4924', belly: '#eef7cf', feature: 'leafcap', sheet: 39, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'sporelordmove', apex: true },


  helimane: { id: 'helimane', name: 'Helimane', type: 'Ember', type2: 'Gale', desc: 'The sun lion king; noon lasts a little longer wherever it roars.', hp: 93, atk: 109, def: 81, spd: 92, moves: ['solflare', 'flamefang'], body: '#d58e1a', accent: '#a03b17', belly: '#fff3c4', feature: 'tail', sheet: 40, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'helimanemove', apex: true },


  aegititan: { id: 'aegititan', name: 'Aegititan', type: 'Stone', type2: 'Spark', desc: 'A fortress beetle; lightning dances harmlessly across its polished shell.', hp: 100, atk: 106, def: 110, spd: 64, moves: ['steelhorn', 'basaltbash'], body: '#8a959e', accent: '#384149', belly: '#e8eef2', feature: 'horns', sheet: 40, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'aegititanmove', apex: true },


  abyssaga: { id: 'abyssaga', name: 'Abyssaga', type: 'Splash', type2: 'Gale', desc: 'A deep-lake dragon whose spirals can pull mist down from the clouds.', hp: 94, atk: 106, def: 84, spd: 96, moves: ['tidewyrm', 'tide'], body: '#1ba99a', accent: '#0e437b', belly: '#d8f5e8', feature: 'fins', sheet: 40, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'abyssagamove', apex: true },


  crystagion: { id: 'crystagion', name: 'Crystagion', type: 'Frost', type2: 'Shade', desc: 'Its crystal antlers hold a captured rainbow that never fades.', hp: 96, atk: 108, def: 88, spd: 104, moves: ['crystalprance', 'icicle'], body: '#7e44c7', accent: '#381963', belly: '#e9dcff', feature: 'horns', sheet: 40, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'crystagionmove', apex: true },

  mirewraith: { id: 'mirewraith', name: 'Mirewraith', type: 'Splash', type2: 'Shade', desc: 'The marsh wraith; its lantern eyes now burn through any fog.', hp: 94, atk: 108, def: 84, spd: 94, moves: ['tide', 'umbral'], body: '#304973', accent: '#111c31', belly: '#a8c8e8', feature: 'wings', sheet: 41, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'mirewraithmove', apex: true },

  calderatitan: { id: 'calderatitan', name: 'Calderatitan', type: 'Ember', type2: 'Stone', desc: 'A walking mountain caldera; hot springs bubble up in its footprints.', hp: 108, atk: 106, def: 104, spd: 60, moves: ['lavaclaw', 'basaltbash'], body: '#7e381f', accent: '#341409', belly: '#ffd9b8', feature: 'spikes', sheet: 41, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'calderatitanmove', apex: true },

  tempestferret: { id: 'tempestferret', name: 'Tempestferret', type: 'Gale', type2: 'Spark', desc: 'It rides the heart of a tornado and steers it like a boat.', hp: 90, atk: 102, def: 78, spd: 112, moves: ['cyclone', 'voltbite'], body: '#83c6b8', accent: '#165548', belly: '#f2fffb', feature: 'longears', sheet: 41, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'tempestferretmove', apex: true },

  avalahare: { id: 'avalahare', name: 'Avalahare', type: 'Gale', type2: 'Frost', desc: 'Every hop triggers a friendly avalanche that buries only snowmen.', hp: 92, atk: 104, def: 80, spd: 110, moves: ['icicle', 'cyclone'], body: '#bcd6e3', accent: '#306193', belly: '#ffffff', feature: 'longears', sheet: 41, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'avalaharemove', apex: true },

  amperlynx: { id: 'amperlynx', name: 'Amperlynx', type: 'Spark', type2: 'Shade', desc: 'Blue lightning forms a crown between its ears when it purrs.', hp: 90, atk: 110, def: 78, spd: 106, moves: ['voltbite', 'umbral'], body: '#d5a938', accent: '#2f3b61', belly: '#fff3c4', feature: 'ears', sheet: 42, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'amperlynxmove', apex: true },

  reefsovereign: { id: 'reefsovereign', name: 'Reefsovereign', type: 'Splash', type2: 'Leaf', desc: 'Sovereign of the reef; coral castles grow wherever it rests.', hp: 102, atk: 102, def: 98, spd: 78, moves: ['coral', 'tide'], body: '#d57056', accent: '#6e251b', belly: '#fff0e6', feature: 'horns', sheet: 42, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'reefsovereignmove', apex: true },

  eclipsemoth: { id: 'eclipsemoth', name: 'Eclipsemoth', type: 'Gale', type2: 'Shade', desc: 'Its wings carry a permanent eclipse; moths gather to worship the dark.', hp: 92, atk: 108, def: 80, spd: 100, moves: ['umbral', 'cyclone'], body: '#563d8a', accent: '#1c1133', belly: '#cbbde8', feature: 'wings', sheet: 42, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'eclipsemothmove', apex: true },

  oaksovereign: { id: 'oaksovereign', name: 'Oaksovereign', type: 'Leaf', type2: 'Stone', desc: 'The first oak of Whisperwood walks again, crowned in golden leaves.', hp: 104, atk: 103, def: 103, spd: 65, moves: ['fernlash', 'rockroll'], body: '#704b2c', accent: '#30481b', belly: '#c9a876', feature: 'horns', sheet: 42, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'oaksovereignmove', apex: true },

  dewyrm: { id: 'dewyrm', name: 'Dewyrm', type: 'Gale', type2: 'Splash', desc: 'A mist dragon that weaves rainbows through morning fog over the lake.', hp: 92, atk: 106, def: 78, spd: 104, moves: ['tide', 'cyclone'], body: '#448dc6', accent: '#163b61', belly: '#eaf7ff', feature: 'fins', sheet: 43, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'dewyrmmove', apex: true },

  ashenfang: { id: 'ashenfang', name: 'Ashenfang', type: 'Ember', type2: 'Shade', desc: 'Its flame mane burns white-hot; shepherds swear it guards the whole hills.', hp: 96, atk: 110, def: 80, spd: 98, moves: ['flamefang', 'shade'], body: '#656168', accent: '#281e21', belly: '#e8e0d8', feature: 'ears', sheet: 43, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'ashenfangmove', apex: true },

  galepetrel: { id: 'galepetrel', name: 'Galepetrel', type: 'Gale', type2: 'Spark', desc: 'It outflies storms and laughs at lightning from inside the clouds.', hp: 90, atk: 106, def: 76, spd: 114, moves: ['cyclone', 'zap'], body: '#19707f', accent: '#092e3b', belly: '#eafbfb', feature: 'wings', sheet: 43, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'galepetrelmove', apex: true },

  bouldertitan: { id: 'bouldertitan', name: 'Bouldertitan', type: 'Stone', type2: 'Leaf', desc: 'A mountain toad; the pine on its back is now a whole forest.', hp: 111, atk: 100, def: 110, spd: 54, moves: ['rockroll', 'vine'], body: '#7e7e86', accent: '#36393e', belly: '#e2e0d2', feature: 'spikes', sheet: 43, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'bouldertitanmove', apex: true },

  lumenqueen: { id: 'lumenqueen', name: 'Lumenqueen', type: 'Spark', type2: 'Gale', desc: 'Queen of lamplight; villages light festivals in her honour.', hp: 90, atk: 107, def: 75, spd: 103, moves: ['zap', 'gust'], body: '#e3d7bf', accent: '#a07424', belly: '#ffffff', feature: 'wings', sheet: 44, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'lumenqueenmove', apex: true },

  moonfang: { id: 'moonfang', name: 'Moonfang', type: 'Shade', desc: 'The moon wolf; its crescent brow is always full.', hp: 94, atk: 112, def: 78, spd: 108, moves: ['umbral', 'quickjab'], body: '#2a213e', accent: '#0b0818', belly: '#7a68a8', feature: 'ears', sheet: 44, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'moonfangmove', apex: true },

  ursaglacia: { id: 'ursaglacia', name: 'Ursaglacia', type: 'Frost', type2: 'Stone', desc: 'A glacier bear so vast that summit climbers camp in its shadow.', hp: 108, atk: 108, def: 100, spd: 68, moves: ['icicle', 'rockroll'], body: '#d7e0e6', accent: '#4b769c', belly: '#ffffff', feature: 'spikes', sheet: 44, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'ursaglaciamove', apex: true },

  tidelord: { id: 'tidelord', name: 'Tidelord', type: 'Splash', type2: 'Stone', desc: 'Lord of the tides; Mirror Lake rises to greet it.', hp: 101, atk: 109, def: 101, spd: 64, moves: ['tide', 'rockroll'], body: '#197f8d', accent: '#093641', belly: '#e2f7f5', feature: 'antenna', sheet: 44, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'tidelordmove', apex: true },

  empressbloom: { id: 'empressbloom', name: 'Empressbloom', type: 'Life', type2: 'Leaf', desc: 'Empress of Sunpetal; her gown is a garden that blooms year-round.', hp: 93, atk: 108, def: 78, spd: 96, moves: ['petaldance', 'cyclone'], body: '#e3c56a', accent: '#6e4e10', belly: '#fff8e2', feature: 'wings', sheet: 45, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'empressbloommove', apex: true },

  magmadrake: { id: 'magmadrake', name: 'Magmadrake', type: 'Ember', type2: 'Splash', desc: 'A magma drake that swims through lava like warm bathwater.', hp: 104, atk: 111, def: 91, spd: 69, moves: ['magmabite', 'tide'], body: '#442e22', accent: '#180e09', belly: '#f2a65a', feature: 'spikes', sheet: 45, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'magmadrakemove', apex: true },

  tempestrat: { id: 'tempestrat', name: 'Tempestrat', type: 'Spark', desc: 'The storm rat king; thunder is just it clearing its throat.', hp: 90, atk: 110, def: 74, spd: 114, moves: ['voltbite', 'quickjab'], body: '#707e93', accent: '#242e3e', belly: '#e2ecf7', feature: 'ears', sheet: 45, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'tempestratmove', apex: true },

  elderhart: { id: 'elderhart', name: 'Elderhart', type: 'Leaf', desc: 'The forest hart; spring follows wherever its flowering antlers pass.', hp: 102, atk: 108, def: 90, spd: 88, moves: ['fernlash', 'thorn'], body: '#a98d68', accent: '#3e5524', belly: '#fbf3e2', feature: 'horns', sheet: 45, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'elderhartmove', apex: true },

  sonivampire: { id: 'sonivampire', name: 'Sonivampire', type: 'Shade', type2: 'Gale', desc: 'Its echo can map the whole valley and every heartbeat in it.', hp: 92, atk: 110, def: 76, spd: 110, moves: ['umbral', 'cyclone'], body: '#442a70', accent: '#180e2c', belly: '#b8a3dd', feature: 'wings', sheet: 46, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'sonivampiremove', apex: true },

  saharawyrm: { id: 'saharawyrm', name: 'Saharawyrm', type: 'Stone', type2: 'Gale', desc: 'A desert wyrm whose back carries a travelling oasis.', hp: 102, atk: 110, def: 92, spd: 84, moves: ['rockroll', 'cyclone'], body: '#caa068', accent: '#6e4c24', belly: '#f7ead2', feature: 'fins', sheet: 46, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'saharawyrmmove', apex: true },

  foamking: { id: 'foamking', name: 'Foamking', type: 'Splash', desc: 'King of Mirror Lake; even the waves bow as he passes.', hp: 98, atk: 108, def: 86, spd: 83, moves: ['tide', 'bubble'], body: '#50a939', accent: '#234b1b', belly: '#f2f9d8', feature: 'antenna', sheet: 46, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'foamkingmove', apex: true },

  briarlord: { id: 'briarlord', name: 'Briarlord', type: 'Leaf', type2: 'Stone', desc: 'Lord of the briars; its flowering coat is a fortress of thorns.', hp: 101, atk: 106, def: 102, spd: 66, moves: ['thorn', 'rockroll'], body: '#7e6144', accent: '#372616', belly: '#efe0c9', feature: 'spikes', sheet: 46, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'briarlordmove', apex: true },

  megaloshark: { id: 'megaloshark', name: 'Megaloshark', type: 'Spark', type2: 'Splash', desc: 'A lightning megalodon of the lake; storms follow its grin.', hp: 96, atk: 114, def: 78, spd: 106, moves: ['voltbite', 'tide'], body: '#1970c6', accent: '#c1ac30', belly: '#eaf7ff', feature: 'fins', sheet: 47, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'megalosharkmove', apex: true },

  floracentaur: { id: 'floracentaur', name: 'Floracentaur', type: 'Leaf', type2: 'Gale', desc: 'Where it gallops, a road of roses grows and never wilts.', hp: 96, atk: 108, def: 80, spd: 108, moves: ['petaldance', 'cyclone'], body: '#ceaa7e', accent: '#932e21', belly: '#fdf3e2', feature: 'horns', sheet: 47, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'floracentaurmove', apex: true },

  permatitan: { id: 'permatitan', name: 'Permatitan', type: 'Frost', type2: 'Stone', desc: 'Eternal ice armour; winter itself seems to follow it around.', hp: 110, atk: 106, def: 108, spd: 58, moves: ['icicle', 'basaltbash'], body: '#cfdce5', accent: '#306f9c', belly: '#ffffff', feature: 'spikes', sheet: 47, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'permatitanmove', apex: true },

  tempestwolf: { id: 'tempestwolf', name: 'Tempestwolf', type: 'Gale', desc: 'A wolf wreathed in a permanent cyclone; leaves orbit it like moons.', hp: 96, atk: 112, def: 80, spd: 112, moves: ['cyclone', 'quickjab'], body: '#dae0e3', accent: '#4b7693', belly: '#ffffff', feature: 'ears', sheet: 47, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'tempestwolfmove', apex: true },

  kelptitan: { id: 'kelptitan', name: 'Kelptitan', type: 'Splash', type2: 'Leaf', desc: 'A kelp titan; an underwater forest drifts in its wake.', hp: 102, atk: 110, def: 90, spd: 88, moves: ['tide', 'fernlash'], body: '#2aa99a', accent: '#16612e', belly: '#eafaf2', feature: 'fins', sheet: 48, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'kelptitanmove', apex: true },

  emberempress: { id: 'emberempress', name: 'Emberempress', type: 'Ember', type2: 'Gale', desc: 'Empress of embers; tiny volcanoes crown her wings.', hp: 94, atk: 114, def: 78, spd: 100, moves: ['magmabite', 'cyclone'], body: '#2e2226', accent: '#c14814', belly: '#8a6a5e', feature: 'wings', sheet: 48, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'emberempressmove', apex: true },

  crystalord: { id: 'crystalord', name: 'Crystalord', type: 'Frost', type2: 'Shade', desc: 'Lord of crystal wings; its rainbows can be seen from the next valley.', hp: 92, atk: 110, def: 80, spd: 108, moves: ['icicle', 'umbral'], body: '#7ea9d5', accent: '#3b54a0', belly: '#eef6ff', feature: 'wings', sheet: 48, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'crystalordmove', apex: true },

  tempesthound: { id: 'tempesthound', name: 'Tempesthound', type: 'Spark', type2: 'Gale', desc: 'It herds thunderheads like sheep and barks lightning into line.', hp: 98, atk: 114, def: 82, spd: 110, moves: ['voltbite', 'cyclone'], body: '#56708d', accent: '#24364b', belly: '#e8f0f7', feature: 'ears', sheet: 48, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'tempesthoundmove', apex: true },

  mountaintitan: { id: 'mountaintitan', name: 'Mountaintitan', type: 'Stone', desc: 'A gentle mountain; villages have been built in the shade of its ears.', hp: 114, atk: 108, def: 106, spd: 56, moves: ['basaltbash', 'rockroll'], body: '#7e7972', accent: '#3e3b36', belly: '#e8e2d8', feature: 'ears', sheet: 49, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'mountaintitanmove', apex: true },

  mistsovereign: { id: 'mistsovereign', name: 'Mistsovereign', type: 'Splash', type2: 'Shade', desc: 'Sovereign of mist; it can vanish a whole lake into fog.', hp: 94, atk: 112, def: 78, spd: 112, moves: ['tide', 'umbral'], body: '#a0afbb', accent: '#4b5b6a', belly: '#eef4f8', feature: 'ears', sheet: 49, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'mistsovereignmove', apex: true },

  solarkoi: { id: 'solarkoi', name: 'Solarkoi', type: 'Ember', type2: 'Splash', desc: 'A solar koi whose fire wings light the lake like a second sunrise.', hp: 96, atk: 114, def: 80, spd: 104, moves: ['flamefang', 'tide'], body: '#de5217', accent: '#932e09', belly: '#fff0dd', feature: 'wings', sheet: 49, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'solarkoimove', apex: true },

  sageowl: { id: 'sageowl', name: 'Sageowl', type: 'Leaf', type2: 'Shade', desc: 'The sage of Whisperwood; even the wind asks it for advice.', hp: 98, atk: 110, def: 88, spd: 90, moves: ['fernlash', 'umbral'], body: '#8d7052', accent: '#3e5524', belly: '#f7efdd', feature: 'wings', sheet: 49, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'sageowlmove', apex: true },

  auroraempress: { id: 'auroraempress', name: 'Auroraempress', type: 'Aurora', type2: 'Frost', desc: 'Empress of the aurora; the whole sky dresses up when she flies.', hp: 92, atk: 112, def: 78, spd: 106, moves: ['icicle', 'cyclone'], body: '#d5e0e6', accent: '#246f7b', belly: '#ffffff', feature: 'wings', sheet: 50, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'auroraempressmove', apex: true },

  galvadrake: { id: 'galvadrake', name: 'Galvadrake', type: 'Spark', type2: 'Splash', desc: 'A lightning drake; power lines hum in harmony as it passes.', hp: 96, atk: 114, def: 80, spd: 102, moves: ['voltbite', 'tide'], body: '#19447f', accent: '#2e86b9', belly: '#dff4fd', feature: 'fins', sheet: 50, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'galvadrakemove', apex: true },

  reeflord: { id: 'reeflord', name: 'Reeflord', type: 'Splash', type2: 'Leaf', desc: 'Lord of the reef; a living coral reef walks at its side.', hp: 96, atk: 110, def: 84, spd: 100, moves: ['tide', 'fernlash'], body: '#2aa99a', accent: '#b96048', belly: '#eafaf5', feature: 'ears', sheet: 50, col: 0, row: 1, stage: 3, scale: 1.38, evoMove: 'reeflordmove', apex: true },

  granitelord: { id: 'granitelord', name: 'Granitelord', type: 'Stone', type2: 'Gale', desc: 'Lord of the summit winds; its crystal talons carve the clouds.', hp: 98, atk: 112, def: 96, spd: 100, moves: ['basaltbash', 'cyclone'], body: '#656168', accent: '#2e2b31', belly: '#d8d2cc', feature: 'wings', sheet: 50, col: 1, row: 1, stage: 3, scale: 1.38, evoMove: 'granitelordmove', apex: true },

  tsunamilord: { id: 'tsunamilord', name: 'Tsunamilord', type: 'Splash', type2: 'Gale', desc: 'It carries a tsunami on its back and sets it down gently.', hp: 100, atk: 114, def: 84, spd: 106, moves: ['tide', 'cyclone'], body: '#1970c6', accent: '#093b6f', belly: '#eaf7ff', feature: 'ears', sheet: 51, col: 0, row: 0, stage: 3, scale: 1.38, evoMove: 'tsunamilordmove', apex: true },

  pyrelord: { id: 'pyrelord', name: 'Pyrelord', type: 'Ember', type2: 'Gale', desc: 'Lord of the pyre; phoenix fire trails from its wings over Emberfall.', hp: 94, atk: 116, def: 78, spd: 110, moves: ['flamefang', 'cyclone'], body: '#701717', accent: '#c14814', belly: '#f2c49a', feature: 'wings', sheet: 51, col: 1, row: 0, stage: 3, scale: 1.38, evoMove: 'pyrelordmove', apex: true },

  nebulapanther: { id: 'nebulapanther', name: 'Nebulapanther', type: 'Shade', type2: 'Spark', desc: 'A galaxy mane swirls around it; new stars are born in its fur and drift away at night.', hp: 102, atk: 120, def: 94, spd: 112, moves: ['galaxynova', 'tempestfang'], body: '#17102a', accent: '#7a3fd1', belly: '#6a5a9a', feature: 'ears', sheet: 37, col: 1, row: 1, stage: 3, scale: 1.38 , apex: true },

  soluma: { id: 'soluma', name: 'Soluma', type: 'Aurora', type2: 'Gale', desc: 'A dawn moth whose wings scatter first light.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['frost', 'gust'], body: '#f7d774', accent: '#e08a2e', belly: '#fff3d6', feature: 'wings', sheet: 52, col: 0, row: 0, stage: 1 },

  dawnsilk: { id: 'dawnsilk', name: 'Dawnsilk', type: 'Aurora', type2: 'Gale', desc: 'Its silk wings now trail ribbons of dawn that linger after it passes.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['frost', 'gust'], body: '#f7d774', accent: '#e08a2e', belly: '#fff3d6', feature: 'wings', sheet: 52, col: 1, row: 0, stage: 2, scale: 1.18 },

  solmothra: { id: 'solmothra', name: 'Solmothra', type: 'Aurora', type2: 'Gale', desc: 'A majestic moth whose wingbeats scatter first light across whole valleys.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['auroraveil', 'cyclone'], body: '#f7d774', accent: '#e08a2e', belly: '#fff3d6', feature: 'wings', sheet: 52, col: 0, row: 1, stage: 3, scale: 1.38 },

  glimfaun: { id: 'glimfaun', name: 'Glimfaun', type: 'Aurora', type2: 'Leaf', desc: 'A glow deer with lantern-bright antlers.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['frost', 'vine'], body: '#b8e6a0', accent: '#4c9a4c', belly: '#f4ffd6', feature: 'antlers', sheet: 52, col: 1, row: 1, stage: 1 },

  glowstag: { id: 'glowstag', name: 'Glowstag', type: 'Aurora', type2: 'Leaf', desc: 'Its antlers burn brighter, guiding lost travellers through Verdigris nights.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['frost', 'vine'], body: '#b8e6a0', accent: '#4c9a4c', belly: '#f4ffd6', feature: 'antlers', sheet: 53, col: 0, row: 0, stage: 2, scale: 1.22 },

  radiantler: { id: 'radiantler', name: 'Radiantler', type: 'Aurora', type2: 'Leaf', desc: 'A radiant stag whose crown of light can be seen from three towns away.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['auroraveil', 'spore'], body: '#b8e6a0', accent: '#4c9a4c', belly: '#f4ffd6', feature: 'antlers', sheet: 53, col: 1, row: 0, stage: 3, scale: 1.38 },

  prislet: { id: 'prislet', name: 'Prislet', type: 'Splash', type2: 'Stone', desc: 'A crystal otter that polishes river gems on its belly.', hp: 56, atk: 54, def: 48, spd: 52, moves: ['bubble', 'pebble'], body: '#7fd4e8', accent: '#2e86c9', belly: '#e3f6fd', feature: 'tail', sheet: 55, col: 1, row: 1, stage: 1 },

  crystotter: { id: 'crystotter', name: 'Crystotter', type: 'Splash', type2: 'Stone', desc: 'It juggles polished gems to show off, and rarely drops one.', hp: 74, atk: 74, def: 66, spd: 70, moves: ['bubble', 'pebble'], body: '#7fd4e8', accent: '#2e86c9', belly: '#e3f6fd', feature: 'tail', sheet: 56, col: 0, row: 0, stage: 2, scale: 1.2 },

  prismotter: { id: 'prismotter', name: 'Prismotter', type: 'Splash', type2: 'Stone', desc: 'A prismatic otter whose crystal coat splits sunlight into rainbows.', hp: 98, atk: 102, def: 90, spd: 94, moves: ['tide', 'rockroll'], body: '#7fd4e8', accent: '#2e86c9', belly: '#e3f6fd', feature: 'tail', sheet: 56, col: 1, row: 0, stage: 3, scale: 1.38 },

  lunajell: { id: 'lunajell', name: 'Lunajell', type: 'Splash', type2: 'Shade', desc: 'A tide jelly that glows with moonlight.', hp: 56, atk: 54, def: 48, spd: 52, moves: ['bubble', 'shade'], body: '#a8c8f0', accent: '#5a4a9a', belly: '#e8f0ff', feature: 'tentacles', sheet: 56, col: 0, row: 1, stage: 1 },

  tideveil: { id: 'tideveil', name: 'Tideveil', type: 'Splash', type2: 'Shade', desc: 'Its veil-like bell drifts with the tide, glowing brighter as the moon rises.', hp: 74, atk: 74, def: 66, spd: 70, moves: ['bubble', 'shade'], body: '#a8c8f0', accent: '#5a4a9a', belly: '#e8f0ff', feature: 'tentacles', sheet: 56, col: 1, row: 1, stage: 2, scale: 1.18 },

  mareluna: { id: 'mareluna', name: 'Mareluna', type: 'Splash', type2: 'Shade', desc: 'A moonlit jelly whose glow waxes and wanes with the lunar cycle.', hp: 98, atk: 102, def: 90, spd: 94, moves: ['tide', 'umbral'], body: '#a8c8f0', accent: '#5a4a9a', belly: '#e8f0ff', feature: 'tentacles', sheet: 57, col: 0, row: 0, stage: 3, scale: 1.38 },

  embertle: { id: 'embertle', name: 'Embertle', type: 'Ember', type2: 'Stone', desc: 'A magma tortoise with a vaulted obsidian shell.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['ember', 'pebble'], body: '#e88a4a', accent: '#8a3a1a', belly: '#ffe3c2', feature: 'shell', sheet: 57, col: 1, row: 0, stage: 1 },

  magmatle: { id: 'magmatle', name: 'Magmatle', type: 'Ember', type2: 'Stone', desc: 'Magma seams glow through cracks in its obsidian shell when it is angry.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['ember', 'pebble'], body: '#e88a4a', accent: '#8a3a1a', belly: '#ffe3c2', feature: 'shell', sheet: 57, col: 0, row: 1, stage: 2, scale: 1.24 },

  vaultortoise: { id: 'vaultortoise', name: 'Vaultortoise', type: 'Ember', type2: 'Stone', desc: 'A living vault: its shell door has never been forced open.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['flamefang', 'rockroll'], body: '#e88a4a', accent: '#8a3a1a', belly: '#ffe3c2', feature: 'shell', sheet: 57, col: 1, row: 1, stage: 3, scale: 1.38 },

  cindbug: { id: 'cindbug', name: 'Cindbug', type: 'Ember', type2: 'Stone', desc: 'A forge beetle that hammers hot metal with its horn.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['ember', 'pebble'], body: '#c96a3a', accent: '#5a3a2a', belly: '#ffd9b0', feature: 'horn', sheet: 58, col: 0, row: 0, stage: 1 },

  forgebeetle: { id: 'forgebeetle', name: 'Forgebeetle', type: 'Ember', type2: 'Stone', desc: 'Smiths prize its shed horn-caps, which hold an edge like good steel.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['ember', 'pebble'], body: '#c96a3a', accent: '#5a3a2a', belly: '#ffd9b0', feature: 'horn', sheet: 58, col: 1, row: 0, stage: 2, scale: 1.2 },

  anvilisk: { id: 'anvilisk', name: 'Anvilisk', type: 'Ember', type2: 'Stone', desc: 'A walking anvil whose hammer blows ring across Cindervault at dawn.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['flamefang', 'rockroll'], body: '#c96a3a', accent: '#5a3a2a', belly: '#ffd9b0', feature: 'horn', sheet: 58, col: 0, row: 1, stage: 3, scale: 1.38 },

  verdlet: { id: 'verdlet', name: 'Verdlet', type: 'Leaf', type2: 'Stone', desc: 'A verdigris statue golem overgrown with moss.', hp: 56, atk: 54, def: 48, spd: 52, moves: ['vine', 'pebble'], body: '#7ab8a0', accent: '#3a7a6a', belly: '#e0f0e8', feature: 'crown', sheet: 58, col: 1, row: 1, stage: 1 },

  patinolem: { id: 'patinolem', name: 'Patinolem', type: 'Leaf', type2: 'Stone', desc: 'Moss and copper-green patina spread across its statue-still frame.', hp: 74, atk: 74, def: 66, spd: 70, moves: ['vine', 'pebble'], body: '#7ab8a0', accent: '#3a7a6a', belly: '#e0f0e8', feature: 'crown', sheet: 59, col: 0, row: 0, stage: 2, scale: 1.24 },

  verdigrarch: { id: 'verdigrarch', name: 'Verdigrarch', type: 'Leaf', type2: 'Stone', desc: 'An ancient verdigris archon; birds nest in the moss on its shoulders.', hp: 98, atk: 102, def: 90, spd: 94, moves: ['spore', 'rockroll'], body: '#7ab8a0', accent: '#3a7a6a', belly: '#e0f0e8', feature: 'crown', sheet: 59, col: 1, row: 0, stage: 3, scale: 1.38 },

  sproutail: { id: 'sproutail', name: 'Sproutail', type: 'Leaf', type2: 'Gale', desc: 'A vine peacock with a copper-green tail fan.', hp: 56, atk: 54, def: 48, spd: 52, moves: ['vine', 'gust'], body: '#6ac88a', accent: '#2a7a5a', belly: '#e8ffd6', feature: 'tail', sheet: 59, col: 0, row: 1, stage: 1 },

  peavine: { id: 'peavine', name: 'Peavine', type: 'Leaf', type2: 'Gale', desc: 'Its tail fan unfurls copper-green eyespots that shimmer like wet leaves.', hp: 74, atk: 74, def: 66, spd: 70, moves: ['vine', 'gust'], body: '#6ac88a', accent: '#2a7a5a', belly: '#e8ffd6', feature: 'tail', sheet: 59, col: 1, row: 1, stage: 2, scale: 1.2 },

  patinacock: { id: 'patinacock', name: 'Patinacock', type: 'Leaf', type2: 'Gale', desc: 'A proud peacock whose patina fan turns sunlight into green fire.', hp: 98, atk: 102, def: 90, spd: 94, moves: ['spore', 'cyclone'], body: '#6ac88a', accent: '#2a7a5a', belly: '#e8ffd6', feature: 'tail', sheet: 60, col: 0, row: 0, stage: 3, scale: 1.38 },

  zephlet: { id: 'zephlet', name: 'Zephlet', type: 'Gale', type2: 'Spark', desc: 'A storm falcon that rides thunderheads.', hp: 46, atk: 54, def: 48, spd: 62, moves: ['gust', 'zap'], body: '#a8d8f0', accent: '#3a6ac9', belly: '#ffffff', feature: 'wings', sheet: 60, col: 1, row: 0, stage: 1 },

  galewing: { id: 'galewing', name: 'Galewing', type: 'Gale', type2: 'Spark', desc: 'It stoops through thunderheads, wings crackling with static.', hp: 64, atk: 74, def: 66, spd: 80, moves: ['gust', 'zap'], body: '#a8d8f0', accent: '#3a6ac9', belly: '#ffffff', feature: 'wings', sheet: 60, col: 0, row: 1, stage: 2, scale: 1.18 },

  galestrel: { id: 'galestrel', name: 'Galestrel', type: 'Gale', type2: 'Spark', desc: 'A storm falcon said to outfly the gales it was born in.', hp: 88, atk: 102, def: 90, spd: 104, moves: ['cyclone', 'voltbite'], body: '#a8d8f0', accent: '#3a6ac9', belly: '#ffffff', feature: 'wings', sheet: 60, col: 1, row: 1, stage: 3, scale: 1.38 },

  breezray: { id: 'breezray', name: 'Breezray', type: 'Gale', type2: 'Splash', desc: 'A kite ray that glides on cliff updrafts.', hp: 46, atk: 54, def: 48, spd: 62, moves: ['gust', 'bubble'], body: '#b0e0e8', accent: '#4a8ab8', belly: '#f0fbff', feature: 'wings', sheet: 61, col: 0, row: 0, stage: 1 },

  kitely: { id: 'kitely', name: 'Kitely', type: 'Gale', type2: 'Splash', desc: 'It rides cliff updrafts for hours without a single flap.', hp: 64, atk: 74, def: 66, spd: 80, moves: ['gust', 'bubble'], body: '#b0e0e8', accent: '#4a8ab8', belly: '#f0fbff', feature: 'wings', sheet: 61, col: 1, row: 0, stage: 2, scale: 1.18 },

  stratoray: { id: 'stratoray', name: 'Stratoray', type: 'Gale', type2: 'Splash', desc: 'A vast ray that cruises the stratosphere above Galewatch.', hp: 88, atk: 102, def: 90, spd: 104, moves: ['cyclone', 'tide'], body: '#b0e0e8', accent: '#4a8ab8', belly: '#f0fbff', feature: 'wings', sheet: 61, col: 0, row: 1, stage: 3, scale: 1.38 },

  rimekit: { id: 'rimekit', name: 'Rimekit', type: 'Frost', type2: 'Aurora', desc: 'An aurora fox whose tail paints the night sky.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['frost', 'gust'], body: '#d8f0ff', accent: '#6ac8a8', belly: '#ffffff', feature: 'ears', sheet: 61, col: 1, row: 1, stage: 1 },

  rimelune: { id: 'rimelune', name: 'Rimelune', type: 'Frost', type2: 'Aurora', desc: 'Its tail paints aurora ribbons that fade only at sunrise.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['frost', 'gust'], body: '#d8f0ff', accent: '#6ac8a8', belly: '#ffffff', feature: 'ears', sheet: 62, col: 0, row: 0, stage: 2, scale: 1.2 },

  boreavix: { id: 'boreavix', name: 'Boreavix', type: 'Frost', type2: 'Aurora', desc: 'A nine-tailed aurora fox; each tail holds a different colour of the northern lights.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['icicle', 'auroraveil'], body: '#d8f0ff', accent: '#6ac8a8', belly: '#ffffff', feature: 'ears', sheet: 62, col: 1, row: 0, stage: 3, scale: 1.38 },

  glacub: { id: 'glacub', name: 'Glacub', type: 'Frost', type2: 'Shade', desc: 'A snow leopard that hunts by starlight.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['frost', 'shade'], body: '#e8eef8', accent: '#3a4a6a', belly: '#ffffff', feature: 'ears', sheet: 62, col: 0, row: 1, stage: 1 },

  snowpard: { id: 'snowpard', name: 'Snowpard', type: 'Frost', type2: 'Shade', desc: 'It stalks Frostveil drifts, visible only by its starlit spots.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['frost', 'shade'], body: '#e8eef8', accent: '#3a4a6a', belly: '#ffffff', feature: 'ears', sheet: 62, col: 1, row: 1, stage: 2, scale: 1.22 },

  noctipard: { id: 'noctipard', name: 'Noctipard', type: 'Frost', type2: 'Shade', desc: 'A night leopard whose spots are a perfect map of the winter sky.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['icicle', 'umbral'], body: '#e8eef8', accent: '#3a4a6a', belly: '#ffffff', feature: 'ears', sheet: 63, col: 0, row: 0, stage: 3, scale: 1.38 },

  shroomlet: { id: 'shroomlet', name: 'Shroomlet', type: 'Shade', type2: 'Leaf', desc: 'A fungus toad crowned with glowing mushrooms.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['shade', 'vine'], body: '#a88ac8', accent: '#4a3a6a', belly: '#e8e0f8', feature: 'cap', sheet: 63, col: 1, row: 0, stage: 1 },

  fungoad: { id: 'fungoad', name: 'Fungoad', type: 'Shade', type2: 'Leaf', desc: 'Glowing mushrooms sprout along its back in a crooked crown.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['shade', 'vine'], body: '#a88ac8', accent: '#4a3a6a', belly: '#e8e0f8', feature: 'cap', sheet: 63, col: 0, row: 1, stage: 2, scale: 1.2 },

  mycelord: { id: 'mycelord', name: 'Mycelord', type: 'Shade', type2: 'Leaf', desc: 'A fungus lord whose spores light Umbrafen paths for those it favours.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['umbral', 'spore'], body: '#a88ac8', accent: '#4a3a6a', belly: '#e8e0f8', feature: 'cap', sheet: 63, col: 1, row: 1, stage: 3, scale: 1.38 },

  shadlet: { id: 'shadlet', name: 'Shadlet', type: 'Shade', type2: 'Splash', desc: 'A shadow eel from black marsh water.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['shade', 'bubble'], body: '#5a6aa8', accent: '#222a4a', belly: '#c8d0f0', feature: 'fins', sheet: 64, col: 0, row: 0, stage: 1 },

  umbraeel: { id: 'umbraeel', name: 'Umbraeel', type: 'Shade', type2: 'Splash', desc: 'It slips through black water leaving no ripple, only colder water.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['shade', 'bubble'], body: '#5a6aa8', accent: '#222a4a', belly: '#c8d0f0', feature: 'fins', sheet: 64, col: 1, row: 0, stage: 2, scale: 1.18 },

  abyssombra: { id: 'abyssombra', name: 'Abyssombra', type: 'Shade', type2: 'Splash', desc: 'A shadow eel so dark that lantern light bends around it.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['umbral', 'tide'], body: '#5a6aa8', accent: '#222a4a', belly: '#c8d0f0', feature: 'fins', sheet: 64, col: 0, row: 1, stage: 3, scale: 1.38 },


  novlet: { id: 'novlet', name: 'Novlet', type: 'Celestial', type2: 'Stone', desc: 'A star knight sworn to the Astral Citadel.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['shade', 'pebble'], body: '#f0e0a8', accent: '#8a7a3a', belly: '#fffbe8', feature: 'horn', sheet: 64, col: 1, row: 1, stage: 1 },


  astralancer: { id: 'astralancer', name: 'Astralancer', type: 'Celestial', type2: 'Stone', desc: 'Its star-lance never dulls; it drills at dawn outside the Citadel.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['shade', 'pebble'], body: '#f0e0a8', accent: '#8a7a3a', belly: '#fffbe8', feature: 'horn', sheet: 65, col: 0, row: 0, stage: 2, scale: 1.22 },


  celestiknight: { id: 'celestiknight', name: 'Celestiknight', type: 'Celestial', type2: 'Stone', desc: 'A celestial knight whose oath is written in constellations.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['celestialjudgment', 'rockroll'], body: '#f0e0a8', accent: '#8a7a3a', belly: '#fffbe8', feature: 'horn', sheet: 65, col: 1, row: 0, stage: 3, scale: 1.38 },


  comlet: { id: 'comlet', name: 'Comlet', type: 'Celestial', type2: 'Gale', desc: 'A comet dragon trailing stardust.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['shade', 'gust'], body: '#c8b8f0', accent: '#5a4a9a', belly: '#f0eaff', feature: 'wings', sheet: 65, col: 0, row: 1, stage: 1 },


  cometdrake: { id: 'cometdrake', name: 'Cometdrake', type: 'Celestial', type2: 'Gale', desc: 'Its stardust trail burns brighter the faster it flies.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['shade', 'gust'], body: '#c8b8f0', accent: '#5a4a9a', belly: '#f0eaff', feature: 'wings', sheet: 65, col: 1, row: 1, stage: 2, scale: 1.24 },


  astralagon: { id: 'astralagon', name: 'Astralagon', type: 'Celestial', type2: 'Gale', desc: 'A comet dragon that circles Astra Reach once a year, trailing a meteor shower.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['celestialjudgment', 'cyclone'], body: '#c8b8f0', accent: '#5a4a9a', belly: '#f0eaff', feature: 'wings', sheet: 66, col: 0, row: 0, stage: 3, scale: 1.38 },


  solkit: { id: 'solkit', name: 'Solkit', type: 'Ember', type2: 'Aurora', desc: 'A solar lion cub with a sunrise mane.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['ember', 'frost'], body: '#f7b84a', accent: '#c65a1a', belly: '#fff0d6', feature: 'mane', sheet: 53, col: 0, row: 1, stage: 1 },


  embermane: { id: 'embermane', name: 'Embermane', type: 'Ember', type2: 'Aurora', desc: 'Its mane flares at noon and dims to embers at dusk.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['ember', 'frost'], body: '#f7b84a', accent: '#c65a1a', belly: '#fff0d6', feature: 'mane', sheet: 54, col: 1, row: 0, stage: 2, scale: 1.22 },


  heliorion: { id: 'heliorion', name: 'Heliorion', type: 'Ember', type2: 'Aurora', desc: 'A solar lion whose roar is said to raise the sun over the Citadel.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['flamefang', 'auroraveil'], body: '#f7b84a', accent: '#c65a1a', belly: '#fff0d6', feature: 'mane', sheet: 54, col: 0, row: 1, stage: 3, scale: 1.38 },


  lunaxo: { id: 'lunaxo', name: 'Lunaxo', type: 'Splash', type2: 'Shade', desc: 'A lunar axolotl that dreams in moonpools.', hp: 56, atk: 54, def: 48, spd: 52, moves: ['bubble', 'shade'], body: '#f0c8e0', accent: '#7a4a8a', belly: '#fff0f8', feature: 'fins', sheet: 53, col: 1, row: 1, stage: 1 },


  tidelotl: { id: 'tidelotl', name: 'Tidelotl', type: 'Splash', type2: 'Shade', desc: 'It dreams in moonpools, gills glowing with reflected moonlight.', hp: 74, atk: 74, def: 66, spd: 70, moves: ['bubble', 'shade'], body: '#f0c8e0', accent: '#7a4a8a', belly: '#fff0f8', feature: 'fins', sheet: 54, col: 1, row: 1, stage: 2, scale: 1.18 },


  selenotl: { id: 'selenotl', name: 'Selenotl', type: 'Splash', type2: 'Shade', desc: 'A lunar axolotl whose dreams are said to predict the tides.', hp: 98, atk: 102, def: 90, spd: 94, moves: ['tide', 'umbral'], body: '#f0c8e0', accent: '#7a4a8a', belly: '#fff0f8', feature: 'fins', sheet: 55, col: 0, row: 0, stage: 3, scale: 1.38 },


  stellit: { id: 'stellit', name: 'Stellit', type: 'Spark', type2: 'Celestial', desc: 'A stellar sparrow that sings at dusk.', hp: 46, atk: 54, def: 48, spd: 62, moves: ['zap', 'shade'], body: '#f7e08a', accent: '#c9a02e', belly: '#fffbe0', feature: 'wings', sheet: 54, col: 0, row: 0, stage: 1 },


  novawing: { id: 'novawing', name: 'Novawing', type: 'Spark', type2: 'Celestial', desc: 'Its dusk song carries across Prismere like a struck bell.', hp: 64, atk: 74, def: 66, spd: 80, moves: ['zap', 'shade'], body: '#f7e08a', accent: '#c9a02e', belly: '#fffbe0', feature: 'wings', sheet: 55, col: 1, row: 0, stage: 2, scale: 1.2 },


  astralark: { id: 'astralark', name: 'Astralark', type: 'Spark', type2: 'Celestial', desc: 'A stellar ark-bird; sailors navigate by the star chart on its wings.', hp: 88, atk: 102, def: 90, spd: 104, moves: ['voltbite', 'celestialjudgment'], body: '#f7e08a', accent: '#c9a02e', belly: '#fffbe0', feature: 'wings', sheet: 55, col: 0, row: 1, stage: 3, scale: 1.38 },


  neblet: { id: 'neblet', name: 'Neblet', type: 'Celestial', type2: 'Shade', desc: 'A nebula snail carrying a tiny galaxy.', hp: 50, atk: 54, def: 48, spd: 52, moves: ['shade', 'tackle'], body: '#b8a8e8', accent: '#4a3a8a', belly: '#efeaff', feature: 'shell', sheet: 66, col: 1, row: 0, stage: 1 },


  staraslug: { id: 'staraslug', name: 'Staraslug', type: 'Celestial', type2: 'Shade', desc: 'The galaxy on its shell has grown spiral arms.', hp: 68, atk: 74, def: 66, spd: 70, moves: ['shade', 'tackle'], body: '#b8a8e8', accent: '#4a3a8a', belly: '#efeaff', feature: 'shell', sheet: 66, col: 0, row: 1, stage: 2, scale: 1.18 },


  galaxopod: { id: 'galaxopod', name: 'Galaxopod', type: 'Celestial', type2: 'Shade', desc: 'A nebula snail carrying a whole galaxy; astronomers follow its trail.', hp: 92, atk: 102, def: 90, spd: 94, moves: ['celestialjudgment', 'umbral'], body: '#b8a8e8', accent: '#4a3a8a', belly: '#efeaff', feature: 'shell', sheet: 66, col: 1, row: 1, stage: 3, scale: 1.38 },


  aurorath: { id: 'aurorath', name: 'Aurorath', type: 'Frost', type2: 'Aurora', desc: 'An aurora whale that swims through Frostveil skies.', hp: 110, atk: 118, def: 104, spd: 100, moves: ['icicle', 'auroraveil'], body: '#b8e8f8', accent: '#3a9a8a', belly: '#ffffff', feature: 'fins', sheet: 67, col: 0, row: 0, stage: 3, scale: 1.5, evoMove: 'auroraveil', legendary: true },


  eclipsara: { id: 'eclipsara', name: 'Eclipsara', type: 'Shade', type2: 'Aurora', desc: 'An eclipse moth that blots out the moon.', hp: 110, atk: 118, def: 104, spd: 100, moves: ['umbral', 'auroraveil'], body: '#4a3a6a', accent: '#f7d774', belly: '#cbbde8', feature: 'wings', sheet: 67, col: 1, row: 0, stage: 3, scale: 1.5, evoMove: 'auroraveil', legendary: true },


  citadarch: { id: 'citadarch', name: 'Citadarch', type: 'Celestial', type2: 'Stone', desc: 'A celestial guardian golem of the Astral Citadel.', hp: 110, atk: 118, def: 104, spd: 100, moves: ['celestialjudgment', 'rockroll'], body: '#e8dcc0', accent: '#8a7a4a', belly: '#fffbe8', feature: 'crown', sheet: 67, col: 0, row: 1, stage: 3, scale: 1.5, evoMove: 'celestialjudgment', legendary: true },


  astralsteed: { id: 'astralsteed', name: 'Astralsteed', type: 'Celestial', type2: 'Gale', desc: 'A comet horse that gallops between regions.', hp: 110, atk: 118, def: 104, spd: 100, moves: ['celestialjudgment', 'cyclone'], body: '#d8ccf8', accent: '#6a5ac9', belly: '#ffffff', feature: 'mane', sheet: 67, col: 1, row: 1, stage: 3, scale: 1.5, evoMove: 'celestialjudgment', legendary: true },


};


export const SHRINE_LEGENDARIES = ['solmira', 'nyxalor', 'terrathos', 'aurorune', 'voltris', 'sakuriel', 'pyrovex', 'chronowl', 'aurorath', 'eclipsara', 'astralsteed', 'citadarch'];


/* Evolution chains: starters evolve at Lv16 and Lv36; the other twelve


   evolve once, weaker early-route species sooner, rarer ones later. */


export const EVOLUTIONS: Record<string, { to: string; level: number }> = {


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


  umbrivane: { to: 'eclipsevane', level: 38 },


  granipaw: { to: 'granititan', level: 36 },


  rosalume: { to: 'rosaluna', level: 36 },


  glacialier: { to: 'frostpaladin', level: 38 },


  erupticlaw: { to: 'volcaniclaw', level: 40 },


  voltiram: { to: 'voltitan', level: 36 },


  cosmihoot: { to: 'cosmovant', level: 40 },


  myceliking: { to: 'sporelord', level: 36 },


  solmane: { to: 'helimane', level: 41 },


  aegihorn: { to: 'aegititan', level: 42 },


  lagoonaga: { to: 'abyssaga', level: 42 },


  prismastag: { to: 'crystagion', level: 42 },


  mirephantasm: { to: 'mirewraith', level: 38 },


  calderamole: { to: 'calderatitan', level: 40 },


  cycloferret: { to: 'tempestferret', level: 36 },


  blizzabbit: { to: 'avalahare', level: 38 },


  ampercat: { to: 'amperlynx', level: 37 },


  reefhound: { to: 'reefsovereign', level: 39 },


  umbramoth: { to: 'eclipsemoth', level: 39 },


  oakwarden: { to: 'oaksovereign', level: 38 },


  dewserpent: { to: 'dewyrm', level: 37 },


  ashhound: { to: 'ashenfang', level: 38 },


  stormpetrel: { to: 'galepetrel', level: 36 },


  boulderback: { to: 'bouldertitan', level: 39 },


  lumenmoth: { to: 'lumenqueen', level: 36 },


  nightfang: { to: 'moonfang', level: 39 },


  glacierbear: { to: 'ursaglacia', level: 40 },


  tideclaws: { to: 'tidelord', level: 39 },


  queenbloom: { to: 'empressbloom', level: 37 },


  magmasalamander: { to: 'magmadrake', level: 40 },


  thunderrat: { to: 'tempestrat', level: 38 },


  elderstag: { to: 'elderhart', level: 40 },


  echovampire: { to: 'sonivampire', level: 39 },


  dunewyrm: { to: 'saharawyrm', level: 39 },


  foamprince: { to: 'foamking', level: 38 },


  briarhog: { to: 'briarlord', level: 38 },


  galvashark: { to: 'megaloshark', level: 40 },


  rosecentaur: { to: 'floracentaur', level: 39 },

  permafrost: { to: 'permatitan', level: 40 },

  cyclonewolf: { to: 'tempestwolf', level: 39 },

  kelpleviathan: { to: 'kelptitan', level: 40 },

  volcanomoth: { to: 'emberempress', level: 40 },

  prismabat: { to: 'crystalord', level: 39 },

  stormhound: { to: 'tempesthound', level: 39 },

  mountainmastiff: { to: 'mountaintitan', level: 41 },

  mistlynx: { to: 'mistsovereign', level: 39 },

  phoenixkoi: { to: 'solarkoi', level: 40 },

  elderowl: { to: 'sageowl', level: 40 },

  auroramoth: { to: 'auroraempress', level: 39 },

  galvanewt: { to: 'galvadrake', level: 40 },

  reeflynx: { to: 'reeflord', level: 40 },

  granitehawk: { to: 'granitelord', level: 40 },

  tsunamihound: { to: 'tsunamilord', level: 40 },

  pyrebat: { to: 'pyrelord', level: 41 },

  /* ---- Astra Reach set (sprites: Astra sheets 52-67 in game-assets) ---- */

  soluma: { to: 'dawnsilk', level: 18 },

  dawnsilk: { to: 'solmothra', level: 36 },

  glimfaun: { to: 'glowstag', level: 18 },

  glowstag: { to: 'radiantler', level: 36 },

  prislet: { to: 'crystotter', level: 18 },

  crystotter: { to: 'prismotter', level: 36 },

  lunajell: { to: 'tideveil', level: 18 },

  tideveil: { to: 'mareluna', level: 36 },

  embertle: { to: 'magmatle', level: 18 },

  magmatle: { to: 'vaultortoise', level: 36 },

  cindbug: { to: 'forgebeetle', level: 18 },

  forgebeetle: { to: 'anvilisk', level: 36 },

  verdlet: { to: 'patinolem', level: 18 },

  patinolem: { to: 'verdigrarch', level: 36 },

  sproutail: { to: 'peavine', level: 18 },

  peavine: { to: 'patinacock', level: 36 },

  zephlet: { to: 'galewing', level: 18 },

  galewing: { to: 'galestrel', level: 36 },

  breezray: { to: 'kitely', level: 18 },

  kitely: { to: 'stratoray', level: 36 },

  rimekit: { to: 'rimelune', level: 18 },

  rimelune: { to: 'boreavix', level: 36 },

  glacub: { to: 'snowpard', level: 18 },

  snowpard: { to: 'noctipard', level: 36 },

  shroomlet: { to: 'fungoad', level: 18 },

  fungoad: { to: 'mycelord', level: 36 },

  shadlet: { to: 'umbraeel', level: 18 },

  umbraeel: { to: 'abyssombra', level: 36 },

  novlet: { to: 'astralancer', level: 18 },

  astralancer: { to: 'celestiknight', level: 36 },

  comlet: { to: 'cometdrake', level: 18 },

  cometdrake: { to: 'astralagon', level: 36 },

  solkit: { to: 'embermane', level: 18 },

  embermane: { to: 'heliorion', level: 36 },

  lunaxo: { to: 'tidelotl', level: 18 },

  tidelotl: { to: 'selenotl', level: 36 },

  stellit: { to: 'novawing', level: 18 },

  novawing: { to: 'astralark', level: 36 },

  neblet: { to: 'staraslug', level: 18 },

  staraslug: { to: 'galaxopod', level: 36 },

};

export const stageOf = (s: Species) => s.stage ?? 1;

export const stageLabel = (s: Species) => (s.legendary ? 'Legendary' : `Stage ${stageOf(s)}${stageOf(s) >= 3 ? ' · Final form' : ''}`);

export const ASTRA_STARTERS = ['solkit', 'lunaxo', 'stellit'];

export const STARTERS = ['cindervix', 'sproutodon', 'shellume'];

/* Old saves keep their levels/HP, mapped onto the new sprite species. */

export const LEGACY_SPECIES: Record<string, string> = {

  embercub: 'cindervix', sproutle: 'sproutodon', bubblit: 'shellume', voltik: 'nimbwool',

  pebblit: 'pebblepaw', gustrel: 'petalume', shadimp: 'noctivane', frostnip: 'chillipen',

  mossprite: 'caphopper', coralisk: 'lagoonix', thornpup: 'pebblepaw', cindertail: 'solcub',

  fernimp: 'caphopper', hootle: 'astrhoot', puddlet: 'caphopper', reeduck: 'petalume',

  magmole: 'magmaclaw', basaltle: 'alloyhorn', glintfox: 'crystafawn',

};

export const resolveSpeciesId = (id: string) => (SPECIES[id] ? id : LEGACY_SPECIES[id] || 'cindervix');


export const TYPE_COLORS: Record<string, string> = {

  Ember: '#e4572e', Leaf: '#4c9a4c', Splash: '#2e86c9', Spark: '#d9a400',

  Stone: '#8a7968', Gale: '#2e8b7a', Shade: '#5b4a7a', Frost: '#6aa8cf', Plain: '#8b8b7a',

  Celestial: '#d9a400', Void: '#3b1a6a', Earth: '#7a5a34', Aurora: '#7a3fd1', Life: '#c9577b', Time: '#8a6a1d',

};

/* STRONG is the single source of truth; WEAK below is derived as its

   exact inverse so matchups can never be one-directional. */

export const STRONG: Record<string, string[]> = {

  Ember: ['Leaf', 'Frost', 'Aurora', 'Life'], Leaf: ['Splash', 'Stone', 'Earth'],

  Splash: ['Ember', 'Stone', 'Earth'], Spark: ['Splash', 'Gale'],

  Stone: ['Ember', 'Spark', 'Gale', 'Frost', 'Plain'], Gale: ['Leaf', 'Shade', 'Aurora'],

  Frost: ['Gale', 'Leaf', 'Life'], Shade: ['Shade', 'Celestial', 'Aurora'],

  Plain: [], Celestial: ['Shade', 'Void'],

  Void: ['Celestial', 'Shade', 'Time'], Earth: ['Ember', 'Spark'],

  Aurora: ['Shade', 'Gale'], Life: ['Stone', 'Splash'],

  Time: ['Gale', 'Shade'],

};

export const WEAK: Record<string, string[]> = (() => {

  const w: Record<string, string[]> = {};

  for (const t of Object.keys(STRONG)) w[t] = [];

  for (const [a, bs] of Object.entries(STRONG)) for (const b of bs) (w[b] ??= []).push(a);

  return w;

})();


export type StatKey = 'hp' | 'atk' | 'def' | 'spd';

export type StatSpread = Record<StatKey, number>;

export type Monster = { uid: string; speciesId: string; level: number; xp: number; hp: number; shiny?: boolean; ivs?: StatSpread; evs?: StatSpread; tmMoves?: string[]; heldItem?: string; nature?: string; status?: StatusKind; statusTurns?: number };

/* IVs: innate 0-31 per stat, rolled at birth. EVs: trained 0-252 per

   stat, 510 total, earned by defeating foes. Old saves have neither:

   IVs derive deterministically from uid so a beast keeps its genes,

   EVs start at 0. */

const hashStr = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

export const ivOf = (m: Monster): StatSpread => m.ivs ?? {

  hp: hashStr(m.uid + 'hp') % 32, atk: hashStr(m.uid + 'atk') % 32,

  def: hashStr(m.uid + 'def') % 32, spd: hashStr(m.uid + 'spd') % 32,

};

export const evOf = (m: Monster): StatSpread => ({ hp: 0, atk: 0, def: 0, spd: 0, ...(m.evs ?? {}) });

export const evTotal = (m: Monster) => { const e = evOf(m); return e.hp + e.atk + e.def + e.spd; };

export const ivPercent = (m: Monster) => { const i = ivOf(m); return Math.round(((i.hp + i.atk + i.def + i.spd) / 124) * 100); };

export const ivRating = (m: Monster) => { const p = ivPercent(m); return p >= 95 ? '👑 Flawless' : p >= 85 ? '⭐ Amazing' : p >= 70 ? '💪 Great' : p >= 50 ? '👍 Good' : p >= 30 ? '🙂 Decent' : '🌱 Humble'; };

export type StatusKind = 'burn' | 'poison' | 'paralysis' | 'sleep' | 'freeze';

export const STATUS_ICON: Record<StatusKind, string> = { burn: '🔥', poison: '☠️', paralysis: '⚡', sleep: '💤', freeze: '🧊' };

export const STATUS_LABEL: Record<StatusKind, string> = { burn: 'burned', poison: 'poisoned', paralysis: 'paralyzed', sleep: 'put to sleep', freeze: 'frozen' };

export function moveEffectLabel(move: MoveDef): string {

  const parts: string[] = [];

  if (move.priority) parts.push('⚡ First');

  if (move.heal) parts.push(`💚 Heal ${Math.round(move.heal * 100)}%`);

  if (move.status) parts.push(`${STATUS_ICON[move.status]} ${move.status}${move.statusChance && move.statusChance < 1 ? ` ${Math.round(move.statusChance * 100)}%` : ''}`);

  if (move.drain) parts.push(`🩸 Drain ${Math.round(move.drain * 100)}%`);

  if (move.recoil) parts.push(`↩ Recoil ${Math.round(move.recoil * 100)}%`);

  return parts.join(' · ');

}

/* Type immunities keep status moves from being universal: Ember cannot
   burn, Frost cannot freeze, Spark cannot be paralyzed, Leaf cannot be
   poisoned or put to sleep by spores. */

export function statusImmune(mon: Monster, status: StatusKind): boolean {

  const s = speciesOf(mon); const types = [s.type, s.type2].filter(Boolean) as string[];

  if (status === 'burn') return types.includes('Ember');

  if (status === 'freeze') return types.includes('Frost');

  if (status === 'paralysis') return types.includes('Spark');

  if (status === 'poison' || status === 'sleep') return types.includes('Leaf');

  return false;

}

export function applyStatus(mon: Monster, status: StatusKind): { mon: Monster; applied: boolean; log?: string } {

  const name = speciesOf(mon).name;

  if (mon.hp <= 0) return { mon, applied: false };

  if (mon.status) return { mon, applied: false, log: `${name} already has a status condition!` };

  if (statusImmune(mon, status)) return { mon, applied: false, log: `${name} is immune to ${status}!` };

  const turns = status === 'sleep' ? 2 + Math.floor(Math.random() * 2) : status === 'freeze' ? 2 : undefined;

  return { mon: { ...mon, status, statusTurns: turns }, applied: true, log: `${STATUS_ICON[status]} ${name} was ${STATUS_LABEL[status]}!` };

}

export const NATURES: { name: string; up?: StatKey; down?: StatKey }[] = [

  { name: 'Hardy' }, { name: 'Docile' }, { name: 'Serious' },

  { name: 'Adamant', up: 'atk', down: 'spd' }, { name: 'Brave', up: 'atk', down: 'def' },

  { name: 'Bold', up: 'def', down: 'atk' }, { name: 'Impish', up: 'def', down: 'spd' },

  { name: 'Timid', up: 'spd', down: 'atk' }, { name: 'Jolly', up: 'spd', down: 'def' },


];

export const natureOf = (mon: Monster) => NATURES.find((n) => n.name === ({ Careful: 'Bold', Naughty: 'Brave', Lonely: 'Brave', Hasty: 'Jolly', Modest: 'Jolly' } as Record<string, string>)[mon.nature ?? ''] ?? mon.nature) ?? NATURES[hashStr(mon.uid + 'nature') % NATURES.length];

const natureMult = (mon: Monster, k: StatKey) => { const n = natureOf(mon); return n.up === k ? 1.1 : n.down === k ? 0.9 : 1; };

let battleWeather = 'Sunny';

export function setBattleWeather(w: string) { battleWeather = w; }

export const getBattleWeather = () => battleWeather;

export function statusBlock(mon: Monster): { mon: Monster; canMove: boolean; logs: string[] } {

  const name = speciesOf(mon).name; let next = { ...mon };

  if (mon.status === 'sleep' || mon.status === 'freeze') {

    const left = (mon.statusTurns ?? 2) - 1;

    if (left <= 0) { next = { ...next, status: undefined, statusTurns: undefined }; return { mon: next, canMove: true, logs: [`${name} ${mon.status === 'sleep' ? 'woke up' : 'thawed out'}!`] }; }

    next.statusTurns = left;

    return { mon: next, canMove: false, logs: [`${STATUS_ICON[mon.status]} ${name} is ${mon.status === 'sleep' ? 'fast asleep' : 'frozen solid'}!`] };

  }

  if (mon.status === 'paralysis' && Math.random() < 0.25) return { mon: next, canMove: false, logs: [`⚡ ${name} is paralyzed and can't move!`] };

  return { mon: next, canMove: true, logs: [] };

}

export function statusChip(mon: Monster): { mon: Monster; logs: string[] } {

  if ((mon.status !== 'burn' && mon.status !== 'poison') || mon.hp <= 1) return { mon, logs: [] };

  const dmg = Math.max(1, Math.floor(maxHp(mon) / 16));

  const next = { ...mon, hp: Math.max(1, mon.hp - dmg) };

  return { mon: next, logs: [`${STATUS_ICON[mon.status]} ${speciesOf(mon).name} took ${dmg} ${mon.status} damage!`] };

}

const ivBonus = (iv: number, level: number) => Math.floor((iv * level) / 100);

const evBonus = (ev: number, level: number) => Math.floor((Math.floor(ev / 4) * level) / 100);

export function awardEvs(mon: Monster, foe: Monster): { mon: Monster; logs: string[] } {

  const fs = speciesOf(foe);

  const key = (['hp', 'atk', 'def', 'spd'] as StatKey[]).reduce((a, b) => (fs[b] > fs[a] ? b : a));

  const amount = fs.legendary ? 8 : (fs.stage ?? 1) * 2 + 2;

  const evs = evOf(mon); const total = evTotal(mon);

  const gain = Math.max(0, Math.min(amount, 252 - evs[key], 510 - total));

  if (!gain) return { mon, logs: [] };

  const next = { ...mon, evs: { ...evs, [key]: evs[key] + gain } };

  if (key === 'hp') next.hp = Math.min(maxHp(next), next.hp + (maxHp(next) - maxHp(mon)));

  return { mon: next, logs: [`💪 +${gain} ${key.toUpperCase()} EV (${next.evs[key]}/252)`] };

}

/* Shiny monsters: a rare alternate-color variant. Rolled independently

   (after the species/stage/legendary roll) for every wild encounter,

   shrine challenge, and visible grass roamer. Same stats and catch rate. */

export const SHINY_RATE = 1 / 2500;

/* Gem-store Shiny Charm: while active (timestamp set from the

   profile's saved boost state) shiny odds improve to 1/250. */

let shinyCharmUntilMs = 0;

export function setShinyCharmUntilMs(v: number) { shinyCharmUntilMs = v; }

export const rollShiny = () => Math.random() < (Date.now() < shinyCharmUntilMs ? 1 / 250 : SHINY_RATE);

/* One deterministic hue shift per species, shared by DOM sprites (CSS

   filter) and canvas drawing (ctx.filter) so a shiny looks the same

   everywhere — clearly different, still recognizable. */

export function shinyFilter(speciesId: string) {

  let hash = 0;

  for (let i = 0; i < speciesId.length; i++) hash = (hash * 31 + speciesId.charCodeAt(i)) % 997;

  const hue = 80 + (hash % 160);

  return `hue-rotate(${hue}deg) saturate(1.45) brightness(1.08)`;

}

export const speciesOf = (m: Monster) => SPECIES[resolveSpeciesId(m.speciesId)] || SPECIES['cindervix'];

export const BEAST_LEVEL_CAP = 100;

export const maxHp = (m: Monster) => speciesOf(m).hp + m.level * 5 + ivBonus(ivOf(m).hp, m.level) + evBonus(evOf(m).hp, m.level);

export const statsOf = (m: Monster) => {

  const s = speciesOf(m); const iv = ivOf(m); const ev = evOf(m);

  const calc = (base: number, k: StatKey) => Math.floor((base + m.level * 2 + ivBonus(iv[k], m.level) + evBonus(ev[k], m.level)) * natureMult(m, k) * (k === 'atk' && m.status === 'burn' ? 0.5 : 1) * (k === 'spd' && m.status === 'paralysis' ? 0.5 : 1));

  return { atk: calc(s.atk, 'atk'), def: calc(s.def, 'def'), spd: calc(s.spd, 'spd') };

};

/* Steepening curve (feature53): a same-level win is ~1 level early,

   ~3 wins/level at 50, ~5 at 90, so beasts no longer outrace the

   trainer-level gates. */

export const xpNeed = (level: number) => Math.round(30 + level * 12 + level * level * 0.45);

const TYPE_UTILITY: Record<string, string> = {

  Ember: 'emberbrand', Leaf: 'sporecloud', Splash: 'tideblessing', Spark: 'staticweb',

  Stone: 'recklesscharge', Gale: 'galefeint', Shade: 'moonlullaby', Frost: 'frostseal',

  Plain: 'recklesscharge', Celestial: 'moonlitrest', Void: 'bloodfang', Earth: 'recklesscharge',

  Aurora: 'frostseal', Life: 'restorativebloom', Time: 'shadowstep',

};

export function movesOf(m: Monster): string[] {

  const s = speciesOf(m);

  /* Evolved forms lead with the stronger move learned on evolution,

     which takes the slot of the weakest old move. The fourth slot is a

     type utility move (status / priority / drain / heal), so every beast

     has a non-damage option; taught TM/HM moves still take precedence. */

  const utility = TYPE_UTILITY[s.type] || 'quickjab';

  const coreCandidates = s.evoMove

    ? [s.evoMove, TYPE_POWER[s.type], s.moves[0], s.moves[1]]

    : [s.moves[0], TYPE_POWER[s.type], s.moves[1]];

  const core: string[] = [];

  for (const id of coreCandidates) if (MOVES[id] && id !== utility && !core.includes(id) && core.length < 3) core.push(id);

  if (core.length < 3 && !core.includes('quickjab')) core.push('quickjab');

  const list = [...core.slice(0, 3), utility];

  const out: string[] = [];

  for (const id of [...(m.tmMoves ?? []), ...list]) if (MOVES[id] && !out.includes(id)) out.push(id);

  if (out.length < 4 && !out.includes('tackle')) out.push('tackle');

  return out.slice(0, 4);

}

export const HM_MOVE_IDS = ['hmcut', 'hmstrength', 'hmsurf', 'hmfly'];

export const canLearnMove = (mon: Monster, moveId: string) => {

  const mv = MOVES[moveId]; const s = speciesOf(mon);

  return !!mv && (mv.type === 'Plain' || mv.type === s.type || mv.type === s.type2);

};

export function teachMove(mon: Monster, moveId: string): { mon: Monster; forgot?: string } | { error: string } {

  const s = speciesOf(mon); const mv = MOVES[moveId];

  if (!mv) return { error: 'That disc is blank.' };

  if (movesOf(mon).includes(moveId)) return { error: `${s.name} already knows ${mv.name}.` };

  if (!canLearnMove(mon, moveId)) return { error: `${s.name} (${s.type}${s.type2 ? '/' + s.type2 : ''}) can't learn ${mv.type}-type ${mv.name}.` };

  const taught = [...(mon.tmMoves ?? [])];

  let forgot: string | undefined;

  if (taught.length >= 2) {

    const idx = taught.findIndex((id) => !HM_MOVE_IDS.includes(id));

    if (idx < 0) return { error: `${s.name} knows two HM moves, and HM moves can't be forgotten.` };

    forgot = MOVES[taught[idx]].name;

    taught.splice(idx, 1);

  }

  taught.push(moveId);

  return { mon: { ...mon, tmMoves: taught }, forgot };

}

export const ppMax = (moveId: string) => MOVES[moveId]?.pp ?? ((MOVES[moveId]?.power ?? 0) >= 56 ? 10 : (MOVES[moveId]?.power ?? 0) >= 44 ? 15 : 25);


/* ---------------- items / shop catalog ---------------- */


export type ItemCategory = 'balls' | 'healing' | 'battle' | 'boosts' | 'tools' | 'tms' | 'held';

export const ITEM_CATEGORIES: { id: ItemCategory; label: string }[] = [

  { id: 'balls', label: 'Balls' },

  { id: 'healing', label: 'Healing' },

  { id: 'battle', label: 'Battle' },

  { id: 'boosts', label: 'Evolution/Boosts' },

  { id: 'tools', label: 'Tools' },

  { id: 'tms', label: 'TMs & HMs' },

  { id: 'held', label: 'Held Items' },

];

export type ItemDef = {

  id: string; name: string; cat: ItemCategory; price: number; emoji: string; color: string;

  desc: string; sellable?: boolean;

  ballMult?: number; typeBoost?: string; guaranteed?: boolean;

  heal?: number; revive?: boolean; fullHeal?: boolean; cure?: boolean;

  boostStat?: 'atk' | 'def' | 'spd' | 'acc'; ppRestore?: boolean; escape?: boolean;

  xp?: number; levelUp?: boolean; evoStone?: boolean; xpIncense?: boolean; keyItem?: boolean; bait?: boolean; teachMove?: string; hm?: boolean; held?: boolean; evStat?: StatKey;

};

export const ITEMS: Record<string, ItemDef> = {

  valeBall: { id: 'valeBall', name: 'Beast Ball', cat: 'balls', price: 50, emoji: '🔴', color: '#d92c1a', ballMult: 1, desc: 'The trusty standard ball for catching wild monsters.' },

  grandBall: { id: 'grandBall', name: 'Grand Beast Ball', cat: 'balls', price: 200, emoji: '🔵', color: '#1668b8', ballMult: 1.8, desc: 'A sturdier ball with a 1.8× catch rate. Great for evolved forms.' },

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

  xpCandy: { id: 'xpCandy', name: 'Beast XP Candy', cat: 'boosts', price: 500, emoji: '🍬', color: '#e77fa2', xp: 150, desc: 'A sweet training treat that grants 150 XP to one monster.' },

  levelBonbon: { id: 'levelBonbon', name: 'Level-Up Bonbon', cat: 'boosts', price: 2500, emoji: '🍭', color: '#b388eb', levelUp: true, desc: 'A rare bonbon that raises one monster by a whole level.' },

  valeStone: { id: 'valeStone', name: 'Beast Evolution Stone', cat: 'boosts', price: 3000, emoji: '💎', color: '#3fa7e8', evoStone: true, desc: 'Triggers evolution right away for a monster that still has a form to grow into — no level needed. Refunded if you cancel the evolution.' },

  xpIncense: { id: 'xpIncense', name: 'XP Incense', cat: 'boosts', price: 700, emoji: '🪔', color: '#e89b0c', xpIncense: true, desc: 'Light it to double the next 3 XP awards your party earns in battle.' },

  valeRod: { id: 'valeRod', name: 'Beast Fishing Rod', cat: 'tools', price: 500, emoji: '🎣', color: '#2e86c9', keyItem: true, sellable: false, desc: 'Key item. Stand by any water — Mirror Lake, the river — and press E to cast. Splash monsters you cannot find in grass bite here!' },

  sweetBait: { id: 'sweetBait', name: 'Sweet Bait', cat: 'tools', price: 60, emoji: '🪱', color: '#c9577b', bait: true, desc: 'Used automatically when fishing: guarantees a bite and doubles the chance of a rare catch. One per cast.' },

  tm01: { id: 'tm01', name: 'TM01 Flame Fang', cat: 'tms', price: 2500, emoji: '💿', color: '#e4572e', teachMove: 'flamefang', desc: 'Teaches Flame Fang (Ember, 58 power) to a Ember-type beast. One use. A beast can hold 2 taught moves.' },

  tm02: { id: 'tm02', name: 'TM02 Spore Burst', cat: 'tms', price: 2500, emoji: '💿', color: '#4c9a4c', teachMove: 'spore', desc: 'Teaches Spore Burst (Leaf, 56 power) to a Leaf-type beast. One use. A beast can hold 2 taught moves.' },

  tm03: { id: 'tm03', name: 'TM03 Tide Slap', cat: 'tms', price: 2500, emoji: '💿', color: '#2e86c9', teachMove: 'tide', desc: 'Teaches Tide Slap (Splash, 58 power) to a Splash-type beast. One use. A beast can hold 2 taught moves.' },

  tm04: { id: 'tm04', name: 'TM04 Volt Bite', cat: 'tms', price: 2500, emoji: '💿', color: '#d9a400', teachMove: 'voltbite', desc: 'Teaches Volt Bite (Spark, 58 power) to a Spark-type beast. One use. A beast can hold 2 taught moves.' },

  tm05: { id: 'tm05', name: 'TM05 Rock Roll', cat: 'tms', price: 2500, emoji: '💿', color: '#8a6a4a', teachMove: 'rockroll', desc: 'Teaches Rock Roll (Stone, 60 power) to a Stone-type beast. One use. A beast can hold 2 taught moves.' },

  tm06: { id: 'tm06', name: 'TM06 Cyclone Spin', cat: 'tms', price: 2500, emoji: '💿', color: '#2e8b7a', teachMove: 'cyclone', desc: 'Teaches Cyclone Spin (Gale, 58 power) to a Gale-type beast. One use. A beast can hold 2 taught moves.' },

  tm07: { id: 'tm07', name: 'TM07 Umbral Claw', cat: 'tms', price: 2500, emoji: '💿', color: '#5b3a8a', teachMove: 'umbral', desc: 'Teaches Umbral Claw (Shade, 60 power) to a Shade-type beast. One use. A beast can hold 2 taught moves.' },

  tm08: { id: 'tm08', name: 'TM08 Icicle Jab', cat: 'tms', price: 2500, emoji: '💿', color: '#3fa7c9', teachMove: 'icicle', desc: 'Teaches Icicle Jab (Frost, 60 power) to a Frost-type beast. One use. A beast can hold 2 taught moves.' },

  tm09: { id: 'tm09', name: 'TM09 Pyre Whirl', cat: 'tms', price: 7000, emoji: '💿', color: '#e4572e', teachMove: 'pyrewhirl', desc: 'Teaches Pyre Whirl (Ember, 72 power) to a Ember-type beast. One use. A beast can hold 2 taught moves.' },

  tm10: { id: 'tm10', name: 'TM10 Verdant Quake', cat: 'tms', price: 7000, emoji: '💿', color: '#4c9a4c', teachMove: 'verdantquake', desc: 'Teaches Verdant Quake (Leaf, 74 power) to a Leaf-type beast. One use. A beast can hold 2 taught moves.' },

  tm11: { id: 'tm11', name: 'TM11 Tidal Surge', cat: 'tms', price: 7000, emoji: '💿', color: '#2e86c9', teachMove: 'tidalsurge', desc: 'Teaches Tidal Surge (Splash, 74 power) to a Splash-type beast. One use. A beast can hold 2 taught moves.' },

  tm12: { id: 'tm12', name: 'TM12 Tempest Ram', cat: 'tms', price: 7500, emoji: '💿', color: '#d9a400', teachMove: 'tempestram', desc: 'Teaches Tempest Ram (Spark, 76 power) to a Spark-type beast. One use. A beast can hold 2 taught moves.' },

  tm13: { id: 'tm13', name: 'TM13 Granite Slam', cat: 'tms', price: 7500, emoji: '💿', color: '#8a6a4a', teachMove: 'graniteslam', desc: 'Teaches Granite Slam (Stone, 76 power) to a Stone-type beast. One use. A beast can hold 2 taught moves.' },

  tm14: { id: 'tm14', name: 'TM14 Rose Storm', cat: 'tms', price: 7000, emoji: '💿', color: '#2e8b7a', teachMove: 'rosestorm', desc: 'Teaches Rose Storm (Gale, 74 power) to a Gale-type beast. One use. A beast can hold 2 taught moves.' },

  tm15: { id: 'tm15', name: 'TM15 Galaxy Nova', cat: 'tms', price: 8000, emoji: '💿', color: '#5b3a8a', teachMove: 'galaxynova', desc: 'Teaches Galaxy Nova (Shade, 78 power) to a Shade-type beast. One use. A beast can hold 2 taught moves.' },

  tm16: { id: 'tm16', name: 'TM16 Prisma Burst', cat: 'tms', price: 8000, emoji: '💿', color: '#3fa7c9', teachMove: 'prismaburst', desc: 'Teaches Prisma Burst (Frost, 78 power) to a Frost-type beast. One use. A beast can hold 2 taught moves.' },

  hm01: { id: 'hm01', name: 'HM01 Verdant Cut', cat: 'tms', price: 6000, emoji: '📀', color: '#4c9a4c', teachMove: 'hmcut', hm: true, sellable: false, desc: 'Hidden Machine: teaches Verdant Cut (Leaf, 70 power). Reusable forever, never consumed, and HM moves cannot be forgotten.' },

  hm02: { id: 'hm02', name: 'HM02 Boulder Heave', cat: 'tms', price: 10000, emoji: '📀', color: '#8a6a4a', teachMove: 'hmstrength', hm: true, sellable: false, desc: 'Hidden Machine: teaches Boulder Heave (Stone, 80 power). Reusable forever, never consumed, and HM moves cannot be forgotten.' },

  hm03: { id: 'hm03', name: 'HM03 Mirror Surf', cat: 'tms', price: 15000, emoji: '📀', color: '#2e86c9', teachMove: 'hmsurf', hm: true, sellable: false, desc: 'Hidden Machine: teaches Mirror Surf (Splash, 90 power). Reusable forever, never consumed, and HM moves cannot be forgotten.' },

  hm04: { id: 'hm04', name: 'HM04 Sky Soar', cat: 'tms', price: 15000, emoji: '📀', color: '#2e8b7a', teachMove: 'hmfly', hm: true, sellable: false, desc: 'Hidden Machine: teaches Sky Soar (Gale, 90 power). Reusable forever, never consumed, and HM moves cannot be forgotten.' },

  leftovers: { id: 'leftovers', name: 'Leftovers', cat: 'held', price: 4000, emoji: '🍱', color: '#c98a4a', held: true, desc: 'Held: restores 1/16 max HP at the end of each turn. Use from the bag to equip; equipping another swaps it back.' },

  muscleBand: { id: 'muscleBand', name: 'Muscle Band', cat: 'held', price: 3500, emoji: '💪', color: '#c92a1d', held: true, desc: 'Held: all moves deal 10% more damage. Use from the bag to equip; equipping another swaps it back.' },

  expertBelt: { id: 'expertBelt', name: 'Expert Belt', cat: 'held', price: 5000, emoji: '🥋', color: '#5b3a8a', held: true, desc: 'Held: super-effective moves deal 20% more damage. Use from the bag to equip; equipping another swaps it back.' },

  scopeLens: { id: 'scopeLens', name: 'Scope Lens', cat: 'held', price: 4000, emoji: '🔭', color: '#2e86c9', held: true, desc: 'Held: critical hits happen twice as often. Use from the bag to equip; equipping another swaps it back.' },

  focusSash: { id: 'focusSash', name: 'Focus Sash', cat: 'held', price: 3000, emoji: '🎗️', color: '#d92c6a', held: true, desc: 'Held: if hit from full HP would faint it, survives on 1 HP. Consumed. Use from the bag to equip; equipping another swaps it back.' },

  sitrusBerry: { id: 'sitrusBerry', name: 'Sitrus Berry', cat: 'held', price: 800, emoji: '🍋', color: '#d9a400', held: true, desc: 'Held: eats it below half HP to restore 25% HP. Consumed. Use from the bag to equip; equipping another swaps it back.' },

  quickPowder: { id: 'quickPowder', name: 'Swift Feather', cat: 'held', price: 2500, emoji: '🪶', color: '#2e8b7a', held: true, desc: 'Held: Gale-style speed — moves deal 10% more if faster than the foe. Use from the bag to equip; equipping another swaps it back.' },

  hpVitamin: { id: 'hpVitamin', name: 'HP Vitamin', cat: 'boosts', price: 1200, emoji: '❤️', color: '#3fa7e8', evStat: 'hp', desc: 'Grants +10 HP EVs to one beast (caps: 252 per stat, 510 total).' },

  atkVitamin: { id: 'atkVitamin', name: 'Attack Vitamin', cat: 'boosts', price: 1200, emoji: '⚔️', color: '#3fa7e8', evStat: 'atk', desc: 'Grants +10 ATK EVs to one beast (caps: 252 per stat, 510 total).' },

  defVitamin: { id: 'defVitamin', name: 'Defense Vitamin', cat: 'boosts', price: 1200, emoji: '🛡️', color: '#3fa7e8', evStat: 'def', desc: 'Grants +10 DEF EVs to one beast (caps: 252 per stat, 510 total).' },

  spdVitamin: { id: 'spdVitamin', name: 'Speed Vitamin', cat: 'boosts', price: 1200, emoji: '💨', color: '#3fa7e8', evStat: 'spd', desc: 'Grants +10 SPD EVs to one beast (caps: 252 per stat, 510 total).' },

};

export const ITEM_LIST = Object.values(ITEMS);

export const sellPriceOf = (item: ItemDef) => Math.floor(item.price / 2);

export type Inventory = Record<string, number>;

export const emptyInventory = (): Inventory => Object.fromEntries(ITEM_LIST.map((i) => [i.id, 0]));

export const starterInventory = (): Inventory => ({ ...emptyInventory(), valeBall: 8, ultraBall: 1, berryTonic: 3 });

/* Old saves have only balls/ultraBalls/potions; new saves carry the full

   inventory map. Either way every item gets a sane non-negative count. */

export function normalizeInventory(v: { inventory?: Record<string, number>; balls?: number; ultraBalls?: number; potions?: number }): Inventory {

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

export function makeMonster(speciesId: string, levelIn: number, shiny = false): Monster {

  const level = Math.max(1, Math.min(BEAST_LEVEL_CAP, Math.round(levelIn) || 1));

  const rollIv = () => Math.floor(Math.random() * 32);

  const ivs: StatSpread = { hp: rollIv(), atk: rollIv(), def: rollIv(), spd: rollIv() };

  const sp = SPECIES[resolveSpeciesId(speciesId)];

  if (sp?.legendary) { const keys: StatKey[] = ['hp', 'atk', 'def', 'spd']; for (let i = 0; i < 3; i++) ivs[keys.splice(Math.floor(Math.random() * keys.length), 1)[0]] = 31; }

  const m: Monster = { uid: `m${Date.now()}-${uidCounter++}-${Math.random().toString(36).slice(2, 8)}`, speciesId, level, xp: 0, hp: 1, shiny: shiny || undefined, ivs, evs: { hp: 0, atk: 0, def: 0, spd: 0 }, nature: NATURES[Math.floor(Math.random() * NATURES.length)].name };

  m.hp = maxHp(m);

  return m;

}

export function awardXp(mon: Monster, amount: number): { mon: Monster; logs: string[] } {

  let m = { ...mon, xp: mon.xp + amount };

  const logs = [`${speciesOf(m).name} gained ${amount} XP.`];

  while (m.level < BEAST_LEVEL_CAP && m.xp >= xpNeed(m.level)) {

    m = { ...m, xp: m.xp - xpNeed(m.level), level: m.level + 1 };

    m = { ...m, hp: Math.max(m.hp, Math.min(maxHp(m), m.hp + 6)) };

    logs.push(`${speciesOf(m).name} grew to level ${m.level}!`);

  }

  if (m.level >= BEAST_LEVEL_CAP) m = { ...m, level: BEAST_LEVEL_CAP, xp: 0 };

  return { mon: m, logs };

}

export function effectiveness(moveType: string, defType: string) {

  if ((STRONG[moveType] || []).includes(defType)) return 1.6;

  if ((WEAK[moveType] || []).includes(defType)) return 0.6;

  return 1;

}

export const ABILITIES: Record<string, { name: string; desc: string }> = {

  Ember: { name: 'Flash Fire', desc: 'Immune to Ember moves; Ember moves hit 30% harder below 1/3 HP.' },

  Leaf: { name: 'Overgrow', desc: 'Leaf moves hit 30% harder below 1/3 HP.' },

  Splash: { name: 'Water Absorb', desc: 'Splash moves heal it instead of hurting; Splash moves hit 30% harder below 1/3 HP.' },

  Spark: { name: 'Volt Absorb', desc: 'Immune to Spark moves; its Spark moves hit 10% harder.' },

  Stone: { name: 'Sturdy', desc: 'Survives a knockout hit from full HP on 1 HP.' },

  Gale: { name: 'Swift Wings', desc: 'Moves hit 10% harder while faster than the foe.' },

  Shade: { name: 'Sniper', desc: 'Critical hits happen twice as often.' },

  Frost: { name: 'Snow Veil', desc: 'Takes 10% less damage; Frost moves hit 10% harder.' },

  Plain: { name: 'Adaptability', desc: 'Same-type moves get a bigger bonus (1.5x).' },

  Aurora: { name: 'Cosmic Aura', desc: 'Its own-type moves hit 15% harder.' },

  Life: { name: 'Overgrow', desc: 'Life moves hit 30% harder below 1/3 HP.' },

};

export const abilityOf = (mon: Monster) => ABILITIES[speciesOf(mon).type] ?? { name: 'Cosmic Aura', desc: 'Its own-type moves hit 15% harder.' };

/* Apply a hit: ability immunities/absorbs, Sturdy, Focus Sash, Sitrus. */

export function applyHit(def: Monster, move: MoveDef, dmg: number): { mon: Monster; logs: string[] } {

  const s = speciesOf(def); const ab = abilityOf(def).name; const logs: string[] = [];

  let mon = { ...def };

  if ((ab === 'Flash Fire' && move.type === 'Ember') || (ab === 'Volt Absorb' && move.type === 'Spark')) {

    logs.push(`✨ ${s.name}'s ${ab} made it immune!`); return { mon, logs };

  }

  if (ab === 'Water Absorb' && move.type === 'Splash') {

    mon.hp = Math.min(maxHp(mon), mon.hp + Math.floor(maxHp(mon) / 4));

    logs.push(`💧 ${s.name}'s Water Absorb healed it!`); return { mon, logs };

  }

  if (move.power <= 0) {

    if (move.status && Math.random() < (move.statusChance ?? 1)) {

      const st = applyStatus(mon, move.status); mon = st.mon; if (st.log) logs.push(st.log);

    } else if (move.status) logs.push('But it failed!');

    return { mon, logs };

  }

  const wasFull = mon.hp >= maxHp(mon);

  mon.hp = Math.max(0, mon.hp - dmg);

  if (mon.hp <= 0 && wasFull && ab === 'Sturdy') { mon.hp = 1; logs.push(`🪨 ${s.name} hung on with Sturdy!`); }

  else if (mon.hp <= 0 && wasFull && mon.heldItem === 'focusSash') { mon.hp = 1; mon.heldItem = undefined; logs.push(`🎗️ ${s.name} hung on with its Focus Sash!`); }

  if (mon.hp > 0 && mon.heldItem === 'sitrusBerry' && mon.hp < maxHp(mon) / 2) {

    mon.hp = Math.min(maxHp(mon), mon.hp + Math.floor(maxHp(mon) / 4)); mon.heldItem = undefined;

    logs.push(`🍋 ${s.name} ate its Sitrus Berry and recovered HP!`);

  }

  if (mon.hp <= 0) { mon.status = undefined; mon.statusTurns = undefined; }

  if (mon.hp > 0 && !mon.status) {

    const table: Record<string, [StatusKind, number]> = { Ember: ['burn', 0.1], Leaf: ['poison', 0.1], Spark: ['paralysis', 0.1], Frost: ['freeze', 0.1], Shade: ['sleep', 0.06] };

    const roll: [StatusKind, number] | undefined = move.status ? [move.status, move.statusChance ?? 1] : table[move.type];

    if (roll && (move.status || (s.type !== move.type && s.type2 !== move.type)) && Math.random() < roll[1]) {

      const st = applyStatus(mon, roll[0]); mon = st.mon; if (st.log) logs.push(st.log);

    }

  }

  return { mon, logs };

}

export function damageCalc(attacker: Monster, defender: Monster, move: MoveDef, atkMult = 1, defMult = 1) {

  const a = statsOf(attacker); const d = statsOf(defender);

  const defSpecies = speciesOf(defender);

  const eff = effectiveness(move.type, defSpecies.type)

    * (defSpecies.type2 ? effectiveness(move.type, defSpecies.type2) : 1);

  const atkSpecies = speciesOf(attacker);

  const abName = abilityOf(attacker).name;

  const stab = move.type === atkSpecies.type || move.type === atkSpecies.type2 ? (abName === 'Adaptability' ? 1.5 : 1.2) : 1;

  let bonus = 1;

  if ((abName === 'Flash Fire' || abName === 'Overgrow' || abName === 'Water Absorb') && move.type === atkSpecies.type && attacker.hp <= maxHp(attacker) / 3) bonus *= 1.3;

  if (abName === 'Volt Absorb' && move.type === 'Spark') bonus *= 1.1;

  if (abName === 'Snow Veil' && move.type === 'Frost') bonus *= 1.1;

  if (abName === 'Cosmic Aura' && move.type === atkSpecies.type) bonus *= 1.15;

  if ((abName === 'Swift Wings' || attacker.heldItem === 'quickPowder') && a.spd > d.spd) bonus *= 1.1;

  if (attacker.heldItem === 'muscleBand') bonus *= 1.1;

  if (attacker.heldItem === 'expertBelt' && eff > 1) bonus *= 1.2;

  if (abilityOf(defender).name === 'Snow Veil') bonus *= 0.9;

  if (battleWeather === 'Sunny') { if (move.type === 'Ember') bonus *= 1.3; if (move.type === 'Splash') bonus *= 0.7; }

  if (battleWeather === 'Rain') { if (move.type === 'Splash') bonus *= 1.3; if (move.type === 'Ember') bonus *= 0.7; }

  if (battleWeather === 'Storm' && move.type === 'Spark') bonus *= 1.3;

  if (battleWeather === 'Snow' && move.type === 'Frost') bonus *= 1.3;

  if (battleWeather === 'Fog' && move.type === 'Shade') bonus *= 1.2;

  const critChance = (abName === 'Sniper' || attacker.heldItem === 'scopeLens') ? 1 / 8 : 1 / 16;

  const crit = Math.random() < critChance ? 1.5 : 1;

  const rand = 0.88 + Math.random() * 0.24;

  const dmg = move.power <= 0 ? 0 : Math.max(1, Math.round(move.power * ((a.atk * atkMult) / (d.def * defMult)) * (0.30 + attacker.level * 0.019) * eff * stab * bonus * crit * rand));

  return { dmg, eff, crit: crit > 1 };

}

