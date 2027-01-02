import { Backpack, BookOpen, CheckCircle2, Circle, CircleDot, Coins, FlaskConical, HelpCircle, LogOut, MessageCircle, PawPrint, Plus, Save, ScrollText, Send, Settings, Store, Swords, Trophy } from 'lucide-react';

import { Play, Search, Trash2, UserPlus } from 'lucide-react';

import { formatLastPlayed, legendaryCaughtCount, profileDisplayName, sbEnsureSession, sbFetch } from './game-systems';

import { ArrowLeftRight, Heart, Minus } from 'lucide-react';

import { EVOLUTIONS, ITEM_CATEGORIES, STARTERS, resolveSpeciesId, sellPriceOf, evOf, evTotal, ivOf, ivPercent, ivRating, statsOf } from './game-monsters';

import { LEGENDARY_RATES, MAP_H, MAP_W, SHRINES, SPAWN_WEIGHTS, spawnStagePercents, nearestSpawnPoint, speciesSpawnRegions, activeRegionId, REGION_NAMES } from './game-world';

import { Loader2, RefreshCw, Sparkles, X } from 'lucide-react';

import { stageLabel } from './game-monsters';

import { COSMETICS, COSMETIC_SLOTS, PREMIUM_PETS, PREMIUM_UPGRADES, GEM_BOOSTS, GEM_BUNDLES, SPECIAL_OFFERS } from './game-systems';

import { useEffect, useMemo, useRef, useState } from 'react';

import type * as React from 'react';

import { SHEETS, SPRITE_IMGS, preloadSprites } from './game-assets';

import { ITEMS, ITEM_LIST, MOVES, TYPE_COLORS, applyHit, abilityOf, natureOf, statusBlock, statusChip, STATUS_ICON, moveEffectLabel, getBattleWeather, damageCalc, effectiveness, maxHp, movesOf, ppMax, shinyFilter, speciesOf, xpNeed, SPECIES } from './game-monsters';

import type { ItemDef, Monster, Species } from './game-monsters';

import { ZERO_BOOSTS, formatCountdown, rewardLabel } from './game-systems';

import { NPCS, WEATHER_ICON, isNightMinute, shrineOf, weatherAtMinute, zoneAt } from './game-world';

import type { BattleBoosts } from './game-systems';


/* ---------------- sprites (original SVG creatures) ---------------- */


export function MonsterSpriteFallback({ species, flip, fainted, className }: { species: Species; flip?: boolean; fainted?: boolean; className?: string }) {

  const s = species;

  const gid = `g-${s.id}`;

  return (

    <svg viewBox="0 0 200 180" className={className} role="img" aria-label={s.name}

      style={{ transform: flip ? 'scaleX(-1)' : undefined, filter: fainted ? 'grayscale(1)' : undefined, opacity: fainted ? 0.65 : 1 }}>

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

export function ShinyBadge({ className = '' }: { className?: string }) {

  return (

    <span className={`inline-block rounded-full bg-gradient-to-b from-[#ffe082] to-[#ffd54d] px-2 py-0.5 align-middle text-[10px] font-black tracking-wide text-[#402c00] shadow-[0_0_10px_rgba(255,213,77,.75)] ${className}`}>

      ★ SHINY

    </span>

  );

}

/* Animated star sparkles layered over a shiny sprite (parent must be

   positioned). Reuses the evolution sparkle styling. */

export function ShinySparkles({ burst = false }: { burst?: boolean }) {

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


export function MonsterSprite({ species, flip, fainted, silhouette, scale, shiny, className }: {

  species: Species; flip?: boolean; fainted?: boolean; silhouette?: boolean; scale?: number; shiny?: boolean; className?: string;

}) {

  const [, setTick] = useState(0);

  useEffect(() => { preloadSprites(() => setTick((n) => n + 1)); }, []);

  species = species || SPECIES['cindervix'];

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

    <div role="img" aria-label={silhouette ? 'Unknown beast' : species.name} className={className}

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

          : species.apex ? 'saturate(1.35) contrast(1.08) drop-shadow(0 0 14px rgba(255,213,77,.85)) drop-shadow(0 10px 8px rgba(20,50,25,.35))'

          : 'drop-shadow(0 10px 8px rgba(20,50,25,.35))',

        opacity: fainted ? 0.65 : 1,

        transition: 'opacity .5s ease, filter .3s ease',

      }} />

    </>

  );

}


export function HpBar({ mon, showNumbers, dark, boss }: { mon: Monster; showNumbers?: boolean; dark?: boolean; boss?: boolean }) {

  const pct = Math.max(0, Math.min(100, (mon.hp / maxHp(mon)) * 100));

  const color = boss ? (pct > 50 ? '#ffd54d' : pct > 22 ? '#ff8a3d' : '#e63b2e')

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


export function TypeChip({ type, type2 }: { type: string; type2?: string }) {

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

export function ItemIcon({ item, size = 44 }: { item: ItemDef; size?: number }) {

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


/* resolveEnemyTurn lives in game-battles (moved to break the

   battles <-> ui import cycle that caused a TDZ load crash). */


/* ---------- virtual joystick handlers (shared by move + view sticks) ---------- */

export const JOY_MAX = 36; // knob travel radius in px

export function makeJoystickHandlers(

  baseRef: { current: HTMLElement | null },

  activeRef: { current: boolean },

  valueRef: { current: { x: number; y: number } },

  setKnob: (v: { x: number; y: number }) => void,

  horizontalOnly = false,

) {

  function update(e: React.PointerEvent) {

    const base = baseRef.current;

    if (!base) return;

    const r = base.getBoundingClientRect();

    let dx = e.clientX - (r.left + r.width / 2);

    let dy = e.clientY - (r.top + r.height / 2);

    if (horizontalOnly) { dy = 0; dx = Math.max(-JOY_MAX, Math.min(JOY_MAX, dx)); }

    else { const d = Math.hypot(dx, dy); if (d > JOY_MAX) { dx = (dx / d) * JOY_MAX; dy = (dy / d) * JOY_MAX; } }

    valueRef.current = { x: dx / JOY_MAX, y: dy / JOY_MAX };

    setKnob({ x: dx, y: dy });

  }

  function start(e: React.PointerEvent) {

    e.preventDefault();

    activeRef.current = true;

    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }

    update(e);

  }

  function end(e: React.PointerEvent) {

    if (!activeRef.current) return;

    activeRef.current = false;

    valueRef.current = { x: 0, y: 0 };

    setKnob({ x: 0, y: 0 });

    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }

  }

  return { start, update, end };

}



/* ---------- 3D battle arena (Three.js diorama behind the sprite beasts) ---------- */

let threeModulePromise: Promise<any> | null = null;

function loadThree() {

  if (!threeModulePromise) {

    const urls = [

      'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',

      'https://unpkg.com/three@0.160.0/build/three.module.js',

      'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js',

    ];

    threeModulePromise = (async () => {

      let lastErr: any = null;

      for (const u of urls) {

        try { return await import(/* @vite-ignore */ u); } catch (e) { lastErr = e; }

      }

      threeModulePromise = null;

      throw lastErr;

    })();

  }

  return threeModulePromise;

}

const ARENA_THEMES: Record<string, { sky: string; ground: string; disc: string; prop: string; prop2: string; kind: string }> = {

  forest: { sky: '#8fd0f2', ground: '#4d8f3e', disc: '#6db457', prop: '#2c6e35', prop2: '#7a5230', kind: 'tree' },

  lake: { sky: '#9fdcf5', ground: '#57a047', disc: '#79c465', prop: '#2e86c9', prop2: '#8a7968', kind: 'rock' },

  hills: { sky: '#a8d8f0', ground: '#7a9a4a', disc: '#97b85e', prop: '#8a7968', prop2: '#6b5a48', kind: 'rock' },

  basin: { sky: '#f2c48d', ground: '#9a5a38', disc: '#b5724a', prop: '#5a3a2a', prop2: '#e86a2a', kind: 'rock' },

  crystal: { sky: '#c9b8f2', ground: '#6a7a9a', disc: '#8a9ab8', prop: '#b48ae8', prop2: '#7ec8f7', kind: 'crystal' },

  storm: { sky: '#8aa8c8', ground: '#4a7a52', disc: '#63966c', prop: '#3d5a6a', prop2: '#ffd54d', kind: 'rock' },

  frost: { sky: '#cfe9f7', ground: '#e8f2f8', disc: '#ffffff', prop: '#7ec8f7', prop2: '#2c6e5a', kind: 'tree' },

  dune: { sky: '#f7dfae', ground: '#e0bc78', disc: '#eed096', prop: '#c9a45a', prop2: '#8a6a3a', kind: 'rock' },

  coral: { sky: '#a8ecf0', ground: '#e8d8a8', disc: '#f2e4bc', prop: '#e87a9a', prop2: '#3fa7c9', kind: 'crystal' },

  town: { sky: '#8fd0f2', ground: '#5da34a', disc: '#7cbf62', prop: '#2c6e35', prop2: '#c96a4a', kind: 'tree' },

};

function arenaTheme(title: string) {

  const t = title.toLowerCase();

  if (/forest|whisperwood|hollow|verdant/.test(t)) return ARENA_THEMES.forest;

  if (/lake|mirror|lagoon/.test(t)) return ARENA_THEMES.lake;

  if (/cinder|basin|emberfall|volcan/.test(t)) return ARENA_THEMES.basin;

  if (/crystal/.test(t)) return ARENA_THEMES.crystal;

  if (/storm|summit|peak|gym|arena/.test(t)) return ARENA_THEMES.storm;

  if (/frost|snow/.test(t)) return ARENA_THEMES.frost;

  if (/dune|desert|oasis/.test(t)) return ARENA_THEMES.dune;

  if (/coral|bay|beach|shore/.test(t)) return ARENA_THEMES.coral;

  if (/hill|route|cliff/.test(t)) return ARENA_THEMES.hills;

  return ARENA_THEMES.town;

}

export function BattleArena3D({ title, weather, lunge, hitSide, onReady, onFail }: { title: string; weather: string; lunge: string | null; hitSide: string | null; onReady?: () => void; onFail?: () => void }) {

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const fxRef = useRef({ lunge, hitSide, pulse: 0 });

  useEffect(() => { fxRef.current.lunge = lunge; fxRef.current.hitSide = hitSide; if (lunge || hitSide) fxRef.current.pulse = 1; }, [lunge, hitSide]);

  useEffect(() => {

    const canvas = canvasRef.current; if (!canvas) return;

    let raf = 0; let disposed = false; let renderer: any = null;

    (async () => {

      let THREE: any;

      try { THREE = await loadThree(); } catch { if (onFail) onFail(); else if (onReady) onReady(); return; }

      if (disposed || !canvasRef.current) return;

      const theme = arenaTheme(title);

      const dark = weather === 'Storm' || weather === 'Fog';

      /* device tiers: squeeze flagship phones, stay smooth on weak ones */

      const cores = navigator.hardwareConcurrency || 4;

      const mem = (navigator as any).deviceMemory || 4;

      const tier = cores >= 8 && mem >= 8 ? 3 : cores >= 6 && mem >= 4 ? 2 : cores >= 4 ? 1 : 0;

      const Q = [

        { pr: 1.25, shadow: 512, props: 14, grass: 0, flowers: 0, particles: 350, tex: 256 },

        { pr: 1.6, shadow: 1024, props: 20, grass: 350, flowers: 40, particles: 600, tex: 256 },

        { pr: 2.1, shadow: 2048, props: 28, grass: 900, flowers: 90, particles: 900, tex: 512 },

        { pr: 2.6, shadow: 2048, props: 36, grass: 1600, flowers: 150, particles: 1300, tex: 512 },

      ][tier];

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });

      renderer.setPixelRatio(Math.min(Q.pr, window.devicePixelRatio || 1));

      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      renderer.outputColorSpace = THREE.SRGBColorSpace;

      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = dark ? 1.02 : 1.18;

      const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      const scene = new THREE.Scene();

      scene.fog = new THREE.Fog(dark ? '#7a94b0' : theme.sky, 17, 42);

      const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 120);

      /* gradient sky dome */

      const skyMat = new THREE.ShaderMaterial({

        side: THREE.BackSide, depthWrite: false, fog: false,

        uniforms: { top: { value: new THREE.Color(dark ? '#5a7898' : theme.sky).multiplyScalar(0.82) }, mid: { value: new THREE.Color(dark ? '#8aa8c0' : theme.sky) }, bot: { value: new THREE.Color('#eaf6ff') } },

        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',

        fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = h > 0.18 ? mix(mid, top, smoothstep(0.18, 0.75, h)) : mix(bot, mid, smoothstep(-0.08, 0.18, h)); gl_FragColor = vec4(c, 1.0); }',

      });

      scene.add(new THREE.Mesh(new THREE.SphereGeometry(58, 24, 14), skyMat));

      const hemi = new THREE.HemisphereLight('#dff2ff', theme.ground, dark ? 0.8 : 1.1); scene.add(hemi);

      const sun = new THREE.DirectionalLight(weather === 'Sunny' ? '#fff0c4' : '#e8f2ff', dark ? 1.15 : 2.1);

      sun.position.set(7, 12, 5); sun.castShadow = true;

      sun.shadow.mapSize.set(Q.shadow, Q.shadow);

      sun.shadow.camera.left = -13; sun.shadow.camera.right = 13; sun.shadow.camera.top = 13; sun.shadow.camera.bottom = -13;

      sun.shadow.camera.near = 2; sun.shadow.camera.far = 34;

      sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;

      scene.add(sun);

      const fill = new THREE.DirectionalLight('#bfe0ff', 0.35); fill.position.set(-8, 6, 8); scene.add(fill);

      let seed = 11; const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

      /* procedural textures, painted per theme */

      const makeTex = (size: number, paint: (g: CanvasRenderingContext2D, s: number) => void, repeat = 1) => {

        const c = document.createElement('canvas'); c.width = c.height = size;

        paint(c.getContext('2d')!, size);

        const t = new THREE.CanvasTexture(c);

        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);

        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;

        return t;

      };

      const shade = (hex: string, f: number) => { const col = new THREE.Color(hex); col.multiplyScalar(f); return `#${col.getHexString()}`; };

      const speckle = (g: CanvasRenderingContext2D, s: number, base: string, n: number, alpha: number) => {

        g.fillStyle = base; g.fillRect(0, 0, s, s);

        for (let i = 0; i < n; i++) {

          g.fillStyle = shade(base, 0.78 + rand() * 0.5); g.globalAlpha = alpha * (0.5 + rand() * 0.5);

          const r = 1 + rand() * (s / 64);

          g.beginPath(); g.ellipse(rand() * s, rand() * s, r, r * 0.6, rand() * 3, 0, 7); g.fill();

        }

        g.globalAlpha = 1;

      };

      const groundTex = makeTex(Q.tex, (g, s) => {

        speckle(g, s, theme.ground, s * 7, 0.5);

        g.lineWidth = Math.max(1, s / 256);

        for (let i = 0; i < s * 5; i++) { /* grass strokes */

          const x = rand() * s; const y = rand() * s; const h = s / 42 + rand() * s / 30;

          g.strokeStyle = shade(theme.ground, 0.72 + rand() * 0.65); g.globalAlpha = 0.75;

          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rand() - 0.5) * 4, y - h * 0.6, x + (rand() - 0.5) * 7, y - h); g.stroke();

        }

        g.globalAlpha = 1;

      }, 14);

      const discTex = makeTex(Q.tex, (g, s) => {

        speckle(g, s, theme.disc, s * 6, 0.45);

        g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = s / 90;

        for (let r = s * 0.16; r < s * 0.52; r += s * 0.17) { g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.stroke(); }

      }, 1);

      const barkTex = makeTex(256, (g, s) => {

        speckle(g, s, '#7a5230', 900, 0.5);

        for (let i = 0; i < 90; i++) { const x = rand() * s; g.strokeStyle = shade('#7a5230', 0.55 + rand() * 0.6); g.lineWidth = 1 + rand() * 3; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, s * 0.33, x - 8, s * 0.66, x + 4, s); g.stroke(); }

      }, 1);

      const stoneTex = makeTex(256, (g, s) => {

        speckle(g, s, '#8d99a6', 1400, 0.5);

        g.strokeStyle = 'rgba(40,50,60,.35)'; g.lineWidth = 2;

        for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, (i + rand() * 0.5) * s / 7); g.lineTo(s, (i + rand() * 0.5) * s / 7); g.stroke(); }

        for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo((i + rand() * 0.5) * s / 7, 0); g.lineTo((i + rand() * 0.5) * s / 7, s); g.stroke(); }

      }, 2);

      const padTopTex = makeTex(512, (g, s) => {

        speckle(g, s, theme.disc, 2600, 0.4);

        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = s / 42;

        g.beginPath(); g.arc(s / 2, s / 2, s * 0.40, 0, 7); g.stroke();

        g.lineWidth = s / 90; g.beginPath(); g.arc(s / 2, s / 2, s * 0.30, 0, 7); g.stroke();

        g.fillStyle = 'rgba(255,255,255,.5)';

        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(s / 2 + Math.cos(a) * s * 0.35, s / 2 + Math.sin(a) * s * 0.35); g.rotate(a); g.fillRect(-s / 90, -s / 160, s / 45, s / 80); g.restore(); }

      }, 1);

      const mat = (c: string, rough = 0.9, flat = false) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, flatShading: flat });

      const ground = new THREE.Mesh(new THREE.CircleGeometry(34, 56), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }));

      ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

      const disc = new THREE.Mesh(new THREE.CircleGeometry(7.9, 56), new THREE.MeshStandardMaterial({ map: discTex, roughness: 0.95 }));

      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02; disc.receiveShadow = true; scene.add(disc);

      const ring = new THREE.Mesh(new THREE.RingGeometry(7.9, 8.22, 56), mat('#f4f8f2', 0.55));

      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.receiveShadow = true; scene.add(ring);

      const inner = new THREE.Mesh(new THREE.RingGeometry(2.15, 2.34, 44), mat('#f4f8f2', 0.55));

      inner.rotation.x = -Math.PI / 2; inner.position.y = 0.03; scene.add(inner);

      /* beast platforms under the sprite positions */

      for (const [px, pz] of [[-5.8, 2.8], [7.9, -1.7]] as const) {

        const side = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 });

        const top = new THREE.MeshStandardMaterial({ map: padTopTex, roughness: 0.8 });

        const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.80, 2.05, 0.34, 44), [side, top, side]);

        pad.position.set(px, 0.17, pz); pad.castShadow = true; pad.receiveShadow = true; scene.add(pad);

        const trim = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.055, 12, 48),

          new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, emissive: theme.prop, emissiveIntensity: 0.22 }));

        trim.rotation.x = Math.PI / 2; trim.position.set(px, 0.34, pz); scene.add(trim);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.45, 0.14, 44), side);

        base.position.set(px, 0.07, pz); base.receiveShadow = true; scene.add(base);

      }

      /* backdrop hills with soft colour variation */

      for (let i = 0; i < 8; i++) {

        const hill = new THREE.Mesh(new THREE.SphereGeometry(6.5 + (i % 3) * 2.6, 26, 16),

          new THREE.MeshStandardMaterial({ map: groundTex, color: shade('#ffffff', 0.86 + (i % 3) * 0.07), roughness: 1 }));

        hill.scale.y = 0.30 + (i % 2) * 0.05; hill.position.set(-23 + i * 6.6, -0.4, -18 - (i % 2) * 4.5); scene.add(hill);

      }

      /* themed props ringing the arena */

      const jitterGeo = (geo: any, amt: number) => {

        const pos = geo.attributes.position;

        for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + (rand() - 0.5) * amt, pos.getY(i) + (rand() - 0.5) * amt * 0.5, pos.getZ(i) + (rand() - 0.5) * amt);

        geo.computeVertexNormals(); return geo;

      };

      for (let i = 0; i < Q.props; i++) {

        const a = (i / Q.props) * Math.PI * 2 + rand() * 0.22;

        const r = 10.8 + rand() * 5.5;

        const x = Math.cos(a) * r; const z = Math.sin(a) * r - 3;

        if (z > 4.5) continue;

        const s = 0.85 + rand() * 1.0;

        if (theme.kind === 'tree') {

          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.26 * s, 1.5 * s, 9),

            new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1 }));

          trunk.position.set(x, 0.75 * s, z); trunk.castShadow = true; scene.add(trunk);

          const layers = tier >= 2 ? 4 : 3;

          for (let k = 0; k < layers; k++) {

            const cone = new THREE.Mesh(jitterGeo(new THREE.ConeGeometry((1.42 - k * 0.30) * s, 1.85 * s, 11, 3), 0.14 * s),

              mat(shade(theme.prop, 0.85 + k * 0.13 + rand() * 0.12), 0.95, true));

            cone.position.set(x + (rand() - 0.5) * 0.12, (1.75 + k * 0.88) * s, z + (rand() - 0.5) * 0.12);

            cone.rotation.y = rand() * 3; cone.castShadow = true; scene.add(cone);

          }

        } else if (theme.kind === 'crystal') {

          const col = i % 2 ? theme.prop : theme.prop2;

          const cry = new THREE.Mesh(jitterGeo(new THREE.OctahedronGeometry(0.92 * s, 0), 0.08),

            new THREE.MeshStandardMaterial({ color: col, roughness: 0.18, metalness: 0.15, emissive: col, emissiveIntensity: 0.32, flatShading: true }));

          cry.scale.y = 2.15; cry.position.set(x, 1.55 * s, z); cry.rotation.y = rand() * 3; cry.castShadow = true; scene.add(cry);

          const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.42 * s, 0), cry.material);

          shard.scale.y = 2; shard.position.set(x + 0.8 * s, 0.7 * s, z + 0.4); shard.rotation.z = 0.4; shard.castShadow = true; scene.add(shard);

        } else {

          const rock = new THREE.Mesh(jitterGeo(new THREE.DodecahedronGeometry(0.98 * s, 0), 0.22 * s),

            new THREE.MeshStandardMaterial({ map: stoneTex, color: i % 3 ? '#cbb9a4' : '#ffffff', roughness: 1, flatShading: true }));

          rock.position.set(x, 0.58 * s, z); rock.rotation.set(rand() * 3, rand() * 3, rand() * 3); rock.castShadow = true; rock.receiveShadow = true; scene.add(rock);

        }

      }

      /* instanced grass tufts + flowers on capable devices */

      if (Q.grass > 0) {

        const blade = new THREE.ConeGeometry(0.045, 0.30, 5);

        blade.translate(0, 0.15, 0);

        const grass = new THREE.InstancedMesh(blade, mat(shade(theme.ground, 1.28), 1, true), Q.grass);

        const dummy = new THREE.Object3D(); const col = new THREE.Color();

        let placed = 0;

        while (placed < Q.grass) {

          const a = rand() * Math.PI * 2; const r = 8.5 + rand() * 9;

          const x = Math.cos(a) * r; const z = Math.sin(a) * r - 2;

          if (z > 6) continue;

          dummy.position.set(x, 0, z);

          dummy.rotation.set((rand() - 0.5) * 0.45, rand() * 3, (rand() - 0.5) * 0.45);

          const sc = 0.7 + rand() * 1.1; dummy.scale.set(sc, sc * (0.8 + rand() * 0.7), sc);

          dummy.updateMatrix(); grass.setMatrixAt(placed, dummy.matrix);

          grass.setColorAt(placed, col.set(shade(theme.ground, 1.0 + rand() * 0.45)));

          placed++;

        }

        scene.add(grass);

      }

      if (Q.flowers > 0 && theme.kind === 'tree') {

        const head = new THREE.SphereGeometry(0.05, 8, 6); head.translate(0, 0.17, 0);

        const flowers = new THREE.InstancedMesh(head, mat('#ffffff', 0.7), Q.flowers);

        const dummy = new THREE.Object3D(); const col = new THREE.Color();

        const palette = ['#ffd54d', '#ff8fb2', '#ffffff', '#c9a7ff'];

        for (let i = 0; i < Q.flowers; i++) {

          const a = rand() * Math.PI * 2; const r = 8.6 + rand() * 7;

          dummy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 2);

          dummy.rotation.set(0, rand() * 3, 0); dummy.scale.setScalar(0.8 + rand() * 0.8);

          dummy.updateMatrix(); flowers.setMatrixAt(i, dummy.matrix);

          flowers.setColorAt(i, col.set(palette[i % palette.length]));

        }

        scene.add(flowers);

      }

      /* clouds */

      const clouds: any[] = [];

      for (let i = 0; i < 7; i++) {

        const cloud = new THREE.Group();

        const cm = new THREE.MeshStandardMaterial({ color: dark ? '#a9bccd' : '#ffffff', roughness: 1, transparent: true, opacity: 0.94 });

        for (let k = 0; k < 5; k++) {

          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.85 + rand() * 0.75, 16, 12), cm);

          puff.scale.y = 0.52; puff.position.set(k * 1.05 - 2.1, rand() * 0.35, rand() * 0.6); cloud.add(puff);

        }

        cloud.position.set(-18 + i * 6.2, 9 + rand() * 2.6, -16 - rand() * 6);

        scene.add(cloud); clouds.push(cloud);

      }

      /* weather particles */

      let points: any = null; let speeds: Float32Array | null = null;

      if (weather === 'Rain' || weather === 'Storm' || weather === 'Snow') {

        const N = Math.round(Q.particles * (weather === 'Snow' ? 0.55 : 1));

        const pos = new Float32Array(N * 3); speeds = new Float32Array(N);

        for (let i = 0; i < N; i++) { pos[i * 3] = (rand() - 0.5) * 27; pos[i * 3 + 1] = rand() * 13; pos[i * 3 + 2] = (rand() - 0.5) * 19; speeds[i] = weather === 'Snow' ? 0.9 + rand() : 9.5 + rand() * 5; }

        const geo = new THREE.BufferGeometry();

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

        points = new THREE.Points(geo, new THREE.PointsMaterial({ color: weather === 'Snow' ? '#ffffff' : '#cfe9ff', size: weather === 'Snow' ? 0.14 : 0.055, transparent: true, opacity: weather === 'Snow' ? 0.9 : 0.55 }));

        scene.add(points);

      }

      const resize = () => {

        const w = canvas.clientWidth || window.innerWidth; const h = canvas.clientHeight || window.innerHeight;

        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();

      };

      resize(); window.addEventListener('resize', resize);

      const clock = new THREE.Clock();

      let pixelScale = Math.min(Q.pr, window.devicePixelRatio || 1);

      const pixelFloor = tier >= 3 ? 1.75 : tier === 2 ? 1.5 : 1.0;

      let frameAcc = 0; let frameCount = 0;

      const tick = () => {

        if (disposed) return;

        raf = requestAnimationFrame(tick);

        const rawDt = clock.getDelta(); const dt = Math.min(0.05, rawDt); const t = clock.elapsedTime;

        frameAcc += rawDt; frameCount++;

        if (frameCount >= 45) {

          const avg = frameAcc / frameCount; frameAcc = 0; frameCount = 0;

          const cap = Math.min(Q.pr, window.devicePixelRatio || 1);

          if (avg > 0.027 && pixelScale > pixelFloor) { pixelScale = Math.max(pixelFloor, pixelScale - 0.25); renderer.setPixelRatio(pixelScale); resize(); }

          else if (avg < 0.015 && pixelScale < cap) { pixelScale = Math.min(cap, pixelScale + 0.25); renderer.setPixelRatio(pixelScale); resize(); }

        }

        fxRef.current.pulse = Math.max(0, fxRef.current.pulse - dt * 2.2);

        const pulse = fxRef.current.pulse;

        const sway = Math.sin(t * 0.35) * 0.55;

        camera.position.set(sway, 4.6 - pulse * 0.35, 12.4 - pulse * 1.15);

        camera.lookAt(fxRef.current.lunge === 'enemy' ? -1.2 : fxRef.current.lunge === 'player' ? 1.2 : 0, 1.35, -0.4);

        clouds.forEach((c, i) => { c.position.x += dt * (0.22 + i * 0.03); if (c.position.x > 24) c.position.x = -24; });

        if (points && speeds) {

          const arr = points.geometry.attributes.position.array;

          for (let i = 0; i < speeds.length; i++) {

            arr[i * 3 + 1] -= speeds[i] * dt;

            if (weather === 'Snow') arr[i * 3] += Math.sin(t * 2 + i) * dt * 0.35;

            if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 13;

          }

          points.geometry.attributes.position.needsUpdate = true;

        }

        renderer.render(scene, camera);

        if (!readyFired) { readyFired = true; if (onReady) onReady(); }

      };

      let readyFired = false;

      tick();

      (canvas as any)._arenaCleanup = () => { window.removeEventListener('resize', resize); };

    })().catch(() => { if (!disposed) { if (onFail) onFail(); else if (onReady) onReady(); } });

    return () => {

      disposed = true; cancelAnimationFrame(raf);

      if ((canvas as any)._arenaCleanup) (canvas as any)._arenaCleanup();

      if (renderer) {

        try { renderer.dispose(); } catch { /* noop */ }

        try { renderer.forceContextLoss(); } catch { /* noop */ }

      }

    };

  }, [title, weather]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;

}


/* ---------- battle scene ---------- */

export function BattleScene(ctx: Record<string, any>) {

  const { battleWarmed, setBattleWarmed, activeMon, applyBattleItemTo, battle, battleFx, catchChanceForItem, chooseBattleHealing, dmgPop, enemy, equippedAura, finishBattle, hitSide, inventory, lunge, party, playerAttack, runAway, setBattle, shakeKey, switchMonster, throwBall, useBattleBoost, battleSpeed, setBattleSpeed } = ctx;

  useEffect(() => {

    if (!battle || battleWarmed) return;

    const t = setTimeout(() => setBattleWarmed(true), 10000);

    return () => clearTimeout(t);

  }, [battle, battleWarmed]);

  return (

    <>

        {battle && enemy && activeMon && (

          <div className="battle-scene anim-pop absolute inset-0 overflow-hidden" style={shakeKey ? { animation: `${shakeKey % 2 ? 'bv-shake' : 'bv-shake2'} .45s ease` } : undefined}>

            <style>{`

              @media (orientation: landscape) and (max-height: 540px) {

                .hud-card { transform: scale(.82); transform-origin: top left; }

                .minimap-wrap { transform: scale(1); transform-origin: top right; }

                .joy-left, .joy-right { width: 108px !important; height: 108px !important; bottom: 44px !important; }

                .joy-left { left: 44px !important; } .joy-right { right: 44px !important; }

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

              @keyframes bv-ball-throw { 0%{transform:translate(0,0) rotate(0deg) scale(.7);opacity:0} 12%{opacity:1} 55%{transform:translate(32vw,-30vh) rotate(320deg) scale(1)} 100%{transform:translate(65vw,-15vh) rotate(640deg) scale(1.05);opacity:1} }

              @keyframes bv-ball-drop { 0%{transform:translateY(-17vh) rotate(0deg)} 55%{transform:translateY(0) rotate(-14deg)} 72%{transform:translateY(-14px) rotate(10deg)} 100%{transform:translateY(0) rotate(0deg)} }

              @keyframes bv-ball-wiggle { 0%,100%{transform:rotate(0deg)} 18%{transform:rotate(-22deg)} 38%{transform:rotate(18deg)} 58%{transform:rotate(-14deg)} 78%{transform:rotate(9deg)} }

              @keyframes bv-suck { 0%{transform:scale(1);opacity:1;filter:brightness(1.6)} 100%{transform:scale(.08) translateY(60px);opacity:0;filter:brightness(2.4)} }

              @keyframes bv-breakout { 0%{transform:scale(.2);opacity:0;filter:brightness(2.2)} 60%{transform:scale(1.12);opacity:1} 100%{transform:scale(1);opacity:1;filter:brightness(1)} }

              @keyframes bv-caught-glow { 0%{box-shadow:0 0 0 0 rgba(255,213,77,.85)} 100%{box-shadow:0 0 0 34px rgba(255,213,77,0)} }

              @keyframes bv-miss { 0%{transform:translate(-50%,0) rotate(-6deg);opacity:0} 25%{opacity:1} 100%{transform:translate(-30%,-56px) rotate(5deg);opacity:0} }

            `}</style>

            <BattleArena3D title={battle.title} weather={getBattleWeather()} lunge={lunge} hitSide={hitSide} onReady={() => setBattleWarmed(true)} onFail={() => setBattleWarmed(true)} />

            {!battleWarmed && (

              <div className="absolute inset-0 z-40 grid place-items-center bg-gradient-to-b from-[#123a6b] via-[#1b5e8a] to-[#0d2b4d]" role="status" aria-label="Loading battle">

                <div className="px-6 text-center">

                  <p className="font-display text-4xl font-black tracking-wide text-white drop-shadow-[0_4px_0_rgba(0,0,0,.35)]">⚔️ Battle</p>

                  <div className="mx-auto mt-6 h-12 w-12 animate-spin rounded-full border-4 border-white/25 border-t-[#ffd54d]" />

                  <p className="mt-5 text-base font-black text-white">Preparing the arena…</p>

                  <p className="mt-1 text-sm font-bold text-white/60">First battle this login only.</p>

                </div>

              </div>

            )}

            <svg className="anim-drift absolute left-0 top-0 h-[46%] w-[110%] hidden" viewBox="0 0 1200 320" preserveAspectRatio="none" aria-hidden="true">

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

            <div className="battle-ground absolute inset-x-0 bottom-0 h-[54%] hidden" />

            <button type="button" aria-label="Toggle battle animation speed"

              className="absolute left-1/2 top-2 z-30 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1.5 text-sm font-black text-white backdrop-blur transition hover:bg-black/75 sm:top-3"

              onClick={() => setBattleSpeed(battleSpeed === 2 ? 1 : 2)}>

              {battleSpeed === 2 ? '⏩ 2× speed' : '▶ 1× speed'}

            </button>

            <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%] w-full hidden" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">

              {[-500, -250, 0, 250, 500, 750, 1000, 1250, 1500].map((x) => (

                <line key={x} x1="500" y1="0" x2={x} y2="400" stroke="rgba(255,255,255,.14)" strokeWidth="3" />

              ))}

              {[36, 84, 148, 232, 340].map((y) => (

                <path key={y} d={`M0 ${y} Q500 ${y - 26} 1000 ${y}`} fill="none" stroke="rgba(20,80,35,.18)" strokeWidth="4" />

              ))}

            </svg>


            {/* enemy */}

            <div className={`enemy-card mmo-panel absolute left-2 top-[19%] z-20 w-[min(48vw,190px)] px-2 py-1.5 sm:left-auto sm:right-[6%] sm:top-2.5 sm:w-[min(23vw,190px)] ${speciesOf(enemy).legendary ? '!border-2 !border-[#ffd54d] shadow-[0_0_22px_rgba(255,213,77,.55)]' : ''}`}>

              <div className="flex items-center gap-x-1.5">

                <span className="min-w-0 flex-1 truncate font-display text-[15px] font-bold leading-none">{speciesOf(enemy).name}</span>

                <span className="shrink-0 text-[11px] font-black text-white/75">Lv {enemy.level}</span>

              </div>

              <div className="mt-1 flex flex-wrap items-center gap-1">

                <TypeChip type={speciesOf(enemy).type} type2={speciesOf(enemy).type2} />

                {enemy.status && <span className="rounded-full bg-black/45 px-1.5 py-0.5 text-[11px] font-black">{STATUS_ICON[enemy.status]} {enemy.status}</span>}

                {(battle.rarity === 'stage2' || battle.rarity === 'final' || battle.rarity === 'legendary') && (

                  <span className="inline-block rounded-full px-1.5 py-0.5 text-[10px] font-black"

                    style={{

                      background: battle.rarity === 'stage2' ? 'rgba(63,167,232,.35)' : 'rgba(245,185,33,.35)',

                      color: battle.rarity === 'stage2' ? '#a8ecff' : '#ffd54d',

                    }}>

                    {battle.rarity === 'final' ? '★ FINAL FORM'

                      : battle.rarity === 'legendary' ? '★ LEGENDARY' : '★ EVOLVED FORM'}

                  </span>

                )}

              </div>

              <div className="mt-1"><HpBar mon={enemy} showNumbers dark boss={!!speciesOf(enemy).legendary} /></div>

              {enemy.shiny && <p className="mt-1"><ShinyBadge /></p>}

              {battle.enemyTeam.length > 1 && (

                <div className="mt-1 flex gap-1" aria-label="Enemy team">

                  {battle.enemyTeam.map((m, i) => (

                    <span key={m.uid} className="h-2.5 w-2.5 rounded-full border border-white/70"

                      style={{ background: m.hp <= 0 ? '#5f7482' : i === battle.enemyIndex ? '#e63b2e' : '#ffd54d' }} />

                  ))}

                </div>

              )}

            </div>

            <div key={enemy.uid} className={`enemy-mon absolute right-[4%] top-[21%] z-10 sm:right-[11%] sm:top-[20%] ${lunge === 'enemy' ? 'anim-lunge-l' : ''} ${hitSide === 'enemy' ? 'anim-hit' : ''}`}

              style={{ animation: battle.capture?.stage === 'suck' ? 'bv-suck .6s ease forwards'

                : battle.capture && (battle.capture.stage === 'wiggle' || battle.capture.stage === 'caught') ? 'bv-suck .01s ease forwards'

                : battle.capture?.stage === 'break' ? 'bv-breakout .55s ease'

                : 'bv-enter-r .55s ease', ...(enemy.hp <= 0 ? { transform: 'translateY(34px) rotate(14deg)', opacity: 0.35, transition: 'all .7s ease' } : {}) }}>

              <div className="absolute -bottom-2 left-1/2 h-7 w-[92%] -translate-x-1/2 rounded-[50%] bg-black/30 blur-[6px]" />

              {(speciesOf(enemy).legendary || enemy.shiny) && enemy.hp > 0 && (

                <div aria-hidden="true" className="animate-pulse pointer-events-none absolute left-1/2 top-1/2 h-[128%] w-[128%] -translate-x-1/2 -translate-y-1/2 rounded-full"

                  style={{ background: `radial-gradient(circle, ${speciesOf(enemy).legendary ? '#ffd54d' : '#7ec8f7'}b8 0%, ${speciesOf(enemy).legendary ? '#ffd54d' : '#7ec8f7'}4d 45%, transparent 72%)` }} />

              )}

              <MonsterSprite species={speciesOf(enemy)} flip fainted={enemy.hp <= 0} shiny={!!enemy.shiny}

                scale={(speciesOf(enemy).scale ?? 1) * (speciesOf(enemy).legendary ? 1.18 : 1)}

                className="anim-bob relative h-[34dvh] max-h-56 w-[34dvh] max-w-56" />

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

                        {battle.capture && ITEMS[battle.capture.itemId] && (

              <div key={`${battle.capture.key}-${battle.capture.stage}`} aria-hidden="true" className="pointer-events-none absolute z-20"

                style={battle.capture.stage === 'throw'

                  ? { left: '19%', top: '57%', animation: `bv-ball-throw ${0.65 / battleSpeed}s cubic-bezier(.3,.7,.4,1) forwards` }

                  : { left: '80%', top: '41%', animation: battle.capture.stage === 'suck' ? `bv-ball-drop ${0.65 / battleSpeed}s ease forwards`

                      : battle.capture.stage === 'wiggle' ? `bv-ball-wiggle ${0.65 / battleSpeed}s ease-in-out infinite`

                      : battle.capture.stage === 'caught' ? 'bv-caught-glow .9s ease-out 2' : undefined,

                      borderRadius: '50%' }}>

                <ItemIcon item={ITEMS[battle.capture.itemId]} size={54} />

              </div>

            )}

<div key={activeMon.uid} className={`player-mon absolute bottom-[28%] left-[4%] z-10 sm:bottom-[19%] sm:left-[8%] ${lunge === 'player' ? 'anim-lunge-r' : ''} ${hitSide === 'player' ? 'anim-hit' : ''}`}

              style={{ animation: 'bv-enter-l .55s ease', ...(activeMon.hp <= 0 ? { transform: 'translateY(34px) rotate(-14deg)', opacity: 0.35, transition: 'all .7s ease' } : {}) }}>

              <div className="absolute -bottom-2 left-1/2 h-7 w-[92%] -translate-x-1/2 rounded-[50%] bg-black/30 blur-[6px]" />

              {/* Cosmetic: equipped battle aura */}

              {equippedAura && activeMon.hp > 0 && (

                <div aria-hidden="true" className="animate-pulse pointer-events-none absolute left-1/2 top-1/2 h-[118%] w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full"

                  style={{ background: `radial-gradient(circle, ${equippedAura.color}cc 0%, ${equippedAura.color}55 45%, transparent 72%)` }} />

              )}

              <MonsterSprite species={speciesOf(activeMon)} fainted={activeMon.hp <= 0} shiny={!!activeMon.shiny} scale={speciesOf(activeMon).scale ?? 1}

                className="anim-bob relative h-[42dvh] max-h-72 w-[42dvh] max-w-72" />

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

            <div className="player-card mmo-panel absolute bottom-32 left-2 z-20 w-[min(48vw,190px)] px-2 py-1.5 sm:bottom-3 sm:left-[2.5%] sm:w-[min(23vw,190px)]" style={activeMon.hp > 0 && activeMon.hp / maxHp(activeMon) < 0.25 ? { borderColor: '#e63b2e', boxShadow: '0 0 18px rgba(230,59,46,.65)' } : undefined}>

              <div className="flex items-center gap-x-1.5">

                <span className="min-w-0 flex-1 truncate font-display text-[15px] font-bold leading-none">{speciesOf(activeMon).name}</span>

                <span className="shrink-0 text-[11px] font-black text-white/75">Lv {activeMon.level}</span>

              </div>

              <div className="mt-1 flex flex-wrap items-center gap-1">

                <TypeChip type={speciesOf(activeMon).type} type2={speciesOf(activeMon).type2} />

                {activeMon.status && <span className="rounded-full bg-black/45 px-1.5 py-0.5 text-[11px] font-black">{STATUS_ICON[activeMon.status]} {activeMon.status}</span>}

              </div>

              <div className="mt-1"><HpBar mon={activeMon} showNumbers dark /></div>

              {activeMon.shiny && <p className="mt-1"><ShinyBadge /></p>}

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

                  <div className="hp-fill h-full bg-[#b388eb]" style={{ width: `${Math.min(100, (activeMon.xp / xpNeed(activeMon.level)) * 100)}%` }} />

                </div>

              </div>

            </div>


            {/* battle log */}

            <div className="battle-log mmo-panel absolute left-2 top-2 z-20 max-h-[16dvh] w-[72vw] overflow-y-auto px-3 py-1.5 text-left sm:left-3 sm:top-3 sm:max-h-[24dvh] sm:w-[min(340px,31vw)] sm:px-3.5 sm:py-2" aria-live="polite">

              <p className="text-[9px] font-black tracking-[0.22em] text-[#7ec8f7]">{battle.title.toUpperCase()} · {WEATHER_ICON[getBattleWeather() as keyof typeof WEATHER_ICON]} {getBattleWeather()}</p>

              {battle.log.map((line, i) => (

                <p key={i} className="wrap-anywhere text-[12px] font-bold leading-snug sm:text-[13px]"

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

            <div className={`battle-cmds absolute bottom-3 left-1/2 z-30 -translate-x-1/2 sm:bottom-4 ${battle.phase === 'items' || battle.phase === 'party' ? 'w-[min(600px,96vw)] sm:w-[min(520px,56vw)]' : battle.phase === 'menu' ? 'w-[min(560px,96vw)] sm:w-[min(500px,52vw)]' : 'w-[min(440px,96vw)] sm:w-[min(400px,48vw)]'}`}>

              {battle.phase === 'busy' && (

                <div className="mmo-panel flex items-center justify-center gap-3 px-4 py-4">

                  <span className="anim-shake inline-block"><CircleDot size={36} className="text-[#ff6a4d]" /></span>

                  <span className="font-display text-lg font-bold">{battle.capture?.stage === 'throw' ? 'Here goes...' : battle.capture?.stage === 'suck' ? 'Got it in the ball...' : battle.capture?.stage === 'break' ? 'It broke free!' : 'Wiggle... wiggle...'}</span>

                </div>

              )}

              {battle.phase === 'menu' && (

                <div className="grid grid-cols-4 gap-1.5 sm:gap-2">

                  <button type="button" className="cmd-btn cmd-fight !min-h-[58px] text-base sm:text-lg" onClick={() => setBattle({ ...battle, phase: 'fight' })}>

                    <Swords size={20} /> FIGHT

                  </button>

                  <button type="button" className="cmd-btn cmd-party text-sm sm:text-base" onClick={() => setBattle({ ...battle, phase: 'party' })}>

                    <PawPrint size={18} /> PARTY

                  </button>

                  <button type="button" className="cmd-btn cmd-items text-sm sm:text-base" onClick={() => setBattle({ ...battle, phase: 'items' })}>

                    <Backpack size={18} /> ITEMS

                  </button>

                  <button type="button" className="cmd-btn cmd-run text-sm sm:text-base" onClick={runAway}>RUN</button>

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

                          <span className="block text-[11px] font-black text-white/85">{mv.type} · {mv.power > 0 ? `Pow ${mv.power}` : mv.heal ? 'Heal' : 'Status'}{moveEffectLabel(mv) ? ` · ${moveEffectLabel(mv)}` : ''}{mv.power > 0 ? (() => { const e = effectiveness(mv.type, speciesOf(enemy).type) * (speciesOf(enemy).type2 ? effectiveness(mv.type, speciesOf(enemy).type2!) : 1); return e > 1 ? ' · 🔥 Super effective!' : e < 1 ? ' · weak vs foe' : ''; })() : ''} · Acc {mv.acc}</span>

                        </span>

                        <span className="shrink-0 rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-black">PP {ppLeft}/{ppMax(moveId)}</span>

                      </button>

                    );

                  })}

                  {movesOf(activeMon).every((id) => (battle.pp[`${activeMon.uid}:${id}`] ?? ppMax(id)) <= 0) && (
                    <button type="button" className="move-btn col-span-2" style={{ background: 'linear-gradient(180deg,#8a8a8a,#5c5c5c)' }} onClick={() => playerAttack('struggle')}>
                      <span className="min-w-0"><span className="wrap-anywhere block leading-tight">Struggle</span>
                      <span className="block text-[11px] font-black text-white/85">Plain · Pow 50 · recoil · no PP left!</span></span>
                      <span className="shrink-0 rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-black">PP ∞</span>
                    </button>
                  )}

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

    </>

  );

}



/* Floating panel notification: overlays the top of whatever panel is

   open, so feedback from a button deep in a scrolled list (Propose,

   Buy, Claim) is never missed off-screen. Tap to dismiss; auto-clears. */

export function FloatingMsg({ msg, onClose, tone }: { msg: string; onClose: () => void; tone?: string }) {

  useEffect(() => {

    if (!msg) return;

    const t = setTimeout(onClose, 6000);

    return () => clearTimeout(t);

  }, [msg]);

  if (!msg) return null;

  return (

    <div className="pointer-events-none fixed inset-x-0 bottom-[max(6rem,var(--safe-area-inset-top))] z-[80] flex justify-center px-3">

      <button type="button" onClick={onClose} aria-live="polite" aria-label={`${msg} Tap to dismiss`}

        className="mmo-panel-solid anim-pop pointer-events-auto wrap-anywhere max-w-[min(92vw,30rem)] px-4 py-2.5 text-center text-sm font-black shadow-[0_14px_36px_rgba(0,0,0,.55)]"

        style={{ color: tone || (msg.startsWith('✓') || msg.startsWith('✅') ? '#a5f29b' : msg.startsWith('❌') || msg.startsWith('⚠️') ? '#ffb199' : '#ffffff') }}>

        {msg} <span aria-hidden="true" className="ml-1 text-white/50">×</span>

      </button>

    </div>

  );

}


/* ---------- HUD (portrait, minimap, quests, dialogue, chat, joysticks, hotbar) ---------- */

export function Hud(ctx: Record<string, any>) {

  const [returnArmedUid, setReturnArmedUid] = useState<string | null>(null);

  const [cardOpen, setCardOpen] = useState(true); /* trainer card open by default each session */

  const { lead, knob, toast, gatePopup, closeGatePopup, balls, ultraBalls, potions, achievements, autosaveLabel, autosaveStatus, badge, battle, bonusReady, camHeightRef, camYawRef, chat, chatInput, chatOpen, chatScrollRef, claimAchievement, claimDaily, claimDailyBonus, claimableCount, clock, currentEvo, dex, dialogue, dialogueAction, effectiveDaily, equippedFrame, equippedNameColor, flags, gemBoosts, gems, guestMode, interact, inventory, joyActiveRef, joyBaseRef, joyEnd, joyStart, joyUpdate, location, logout, minimapRef, money, nearbyTrainerId, nearbyTrainerRef, notice, objectives, openStore, panel, party, box, setBox, setParty, setFlags, showNotice, partyCap, playerLevel, trainerXpInto, trainerXpNeedNext, prompt, questOpen, questTab, saveGame, sendChat, setChatInput, setChatOpen, setDialogue, setNearbyTrainerId, setPanel, setQuestOpen, setQuestTab, setShopMsg, setShrinePopup, shrinePopup, startShrineBattle, startTrainer, storeNow, storeOpen, todaysDailyDefs, trainerName, viewActiveRef, viewEnd, viewStart, viewUpdate, pinnedQuest, setPinnedQuest, mapMarker, setMapMarker } = ctx;

  return (

    <>

        {!battle && (

          <>

            {/* player portrait panel: minimised to avatar + name + level,

                tap to expand the full trainer card, tap its header to shrink */}

            {!cardOpen && (

              <button type="button" onClick={() => setCardOpen(true)} aria-expanded={false}

                aria-label={`Trainer ${trainerName || 'Trainer'}, level ${playerLevel}. Tap to expand trainer card`}

                className="hud-card absolute left-2 top-2 z-20 flex items-center gap-2 overflow-hidden rounded-full border border-[#ffd54d]/60 py-1 pl-1 pr-3 shadow-[0_10px_30px_rgba(4,18,32,.55)] backdrop-blur-md transition active:scale-95 sm:left-3 sm:top-3"

                style={{ background: 'linear-gradient(135deg, rgba(10,32,54,.92) 0%, rgba(14,54,84,.90) 55%, rgba(8,40,52,.92) 100%)' }}>

                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#ffd54d]/80 bg-gradient-to-b from-[#a8dcf7] to-[#b7e39a]"

                  style={equippedFrame ? { borderColor: equippedFrame.color, boxShadow: `0 0 12px ${equippedFrame.color}` } : undefined}>

                  {lead && <MonsterSprite species={speciesOf(lead)} shiny={!!lead.shiny} scale={Math.min(1.35, speciesOf(lead).scale ?? 1)} className="h-9 w-9" />}

                </span>

                <span className="font-display max-w-[8rem] truncate text-base font-bold leading-tight"

                  style={equippedNameColor ? { color: equippedNameColor.color, textShadow: `0 0 8px ${equippedNameColor.color}88` } : undefined}>

                  {trainerName || 'Trainer'} <span className="text-[#a5f29b]">Lv{playerLevel}</span>

                </span>

                <span aria-hidden="true" className="text-[11px] font-black text-[#ffd54d]">▾</span>

              </button>

            )}

            {cardOpen && (

            <div className="hud-card absolute left-2 top-2 z-20 overflow-hidden rounded-2xl border border-[#ffd54d]/60 shadow-[0_10px_30px_rgba(4,18,32,.55),inset_0_1px_0_rgba(255,255,255,.25)] backdrop-blur-md sm:left-3 sm:top-3"

              style={{ background: 'linear-gradient(135deg, rgba(10,32,54,.92) 0%, rgba(14,54,84,.90) 55%, rgba(8,40,52,.92) 100%)' }}>

              <div role="button" tabIndex={0} aria-expanded={true} aria-label="Minimise trainer card" title="Tap to minimise" onClick={() => setCardOpen(false)} className="flex cursor-pointer items-center justify-between gap-3 bg-gradient-to-r from-[#8a6a14] via-[#ffd54d] to-[#8a6a14] px-3 py-1">

                <span className="text-[10px] font-black tracking-[0.28em] text-[#2b1a00]">BEASTRPG TRAINER CARD</span>

                <span className="text-[10px] font-black tracking-[0.18em] text-[#2b1a00]/80">EST. BRAMBLEVALE ▴</span>

              </div>

              <div className="flex items-center gap-2.5 px-2.5 py-2">

              <div className="relative shrink-0">

                <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl border-2 border-[#ffd54d]/80 shadow-[inset_0_0_0_2px_rgba(0,0,0,.25)] bg-gradient-to-b from-[#a8dcf7] to-[#b7e39a] sm:h-16 sm:w-16"

                  style={equippedFrame ? { borderColor: equippedFrame.color, borderWidth: 3, boxShadow: `0 0 12px ${equippedFrame.color}` } : undefined}>

                  {lead && <MonsterSprite species={speciesOf(lead)} shiny={!!lead.shiny} scale={Math.min(1.35, speciesOf(lead).scale ?? 1)} className="h-12 w-12 sm:h-14 sm:w-14" />}

                </div>

                {equippedFrame && (

                  <span aria-label={`Equipped ${equippedFrame.name}`} title={equippedFrame.name}

                    className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full border border-white bg-black/55 text-[13px] shadow">

                    {equippedFrame.emoji}

                  </span>

                )}

                {lead?.shiny && (

                  <span aria-label="Shiny lead beast" className="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-white bg-[#ffd54d] text-[11px] font-black text-[#402c00] shadow-[0_0_8px_rgba(255,213,77,.8)]">★</span>

                )}

                <span className="absolute -bottom-1 -right-1 rounded-full border border-white bg-[#1668b8] px-1.5 text-[11px] font-black leading-4">

                  {playerLevel}

                </span>

              </div>

              <div className="min-w-0">

                <p className="wrap-anywhere font-display max-w-[9.5rem] text-base font-bold leading-tight sm:max-w-[12rem] sm:text-lg"

                  style={equippedNameColor ? { color: equippedNameColor.color, textShadow: `0 0 8px ${equippedNameColor.color}88` } : undefined}>

                  {trainerName || 'Trainer'} <span className="text-[#a5f29b]">Lv{playerLevel}</span>

                  <span className="ml-1 align-middle text-[10px] font-black text-white/70">{trainerXpNeedNext > 0 ? `${trainerXpInto}/${trainerXpNeedNext} XP` : 'MAX'}</span>

                  {badge && <Trophy size={15} className="mb-0.5 ml-1 inline text-[#ffd54d]" />}

                </p>

                <div className="mt-1 flex w-32 items-center gap-1.5 sm:w-40" aria-label="Trainer experience progress">

                    <span className="text-[10px] font-black tracking-wider text-[#ffd54d]">TR</span>

                    <div className="h-1.5 flex-1 overflow-hidden rounded-full border border-black/50 bg-black/40">

                      <div className="h-full bg-gradient-to-r from-[#ffd54d] to-[#ffd54d]" style={{ width: `${trainerXpNeedNext > 0 ? Math.min(100, (trainerXpInto / trainerXpNeedNext) * 100) : 100}%` }} />

                    </div>

                  </div>

                {lead && (

                  <>

                    <div className="mt-1 w-32 sm:w-40"><HpBar mon={lead} dark /></div>

                    <div className="mt-1 flex w-32 items-center gap-1.5 sm:w-40">

                      <span className="text-[10px] font-black text-white/70">XP</span>

                      <div className="h-2 flex-1 overflow-hidden rounded-full border border-black/50 bg-black/40">

                        <div className="hp-fill h-full bg-[#b388eb]" style={{ width: `${Math.min(100, (lead.xp / xpNeed(lead.level)) * 100)}%` }} />

                      </div>

                    </div>

                  </>

                )}

                <p className="mt-1 flex flex-wrap items-center gap-1 text-xs font-black text-[#ffd54d]">

                  <Coins size={13} /> {money}

                  <button type="button" onClick={() => openStore('gems')}

                    aria-label={`Beast Gems balance ${gems}. Open gem store`}

                    title="Beast Gems — open gem store (G)"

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

                  💎 GEM STORE <span className="rounded-full bg-[#7c2d12] px-1.5 py-px text-[10px] font-black text-white">TEST</span>

                </button>

                {(gemBoosts.xp2xUntil > storeNow || gemBoosts.shinyCharmUntil > storeNow) && (

                  <p className="mt-1 flex flex-wrap gap-1 text-[10px] font-black">

                    {gemBoosts.xp2xUntil > storeNow && (

                      <span className="rounded-full bg-[#ffd54d]/85 px-1.5 py-px text-[#402c00]">⭐ 2× XP {formatCountdown(gemBoosts.xp2xUntil - storeNow)}</span>

                    )}

                    {gemBoosts.shinyCharmUntil > storeNow && (

                      <span className="rounded-full bg-[#b388eb]/85 px-1.5 py-px text-white">✨ Shiny 1/250 {formatCountdown(gemBoosts.shinyCharmUntil - storeNow)}</span>

                    )}

                  </p>

                )}

                <p className="mt-0.5 text-[11px] font-black leading-tight" aria-live="polite"

                  style={{ color: guestMode || autosaveStatus === 'error' ? '#ffb199' : autosaveStatus === 'saving' ? '#7ec8f7' : '#a5f29b' }}>

                  {autosaveLabel}

                </p>

              </div>

              </div>

            </div>

            )}


            {/* minimap */}

            <button type="button" onClick={() => setPanel('map')} aria-label="Open map" title="Map (M)" className="minimap-wrap absolute right-2 top-2 z-20 flex cursor-pointer flex-col items-center sm:right-3 sm:top-3">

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

            </button>


            {/* quest tracker */}

            {questOpen && (<>

              <div className="absolute inset-0 z-30 bg-black/40" onClick={() => setQuestOpen(false)} aria-hidden="true" />

              <aside className="mmo-panel anim-pop absolute left-1/2 top-1/2 z-40 max-h-[86dvh] w-[min(27rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto px-4 py-3.5" aria-label="Quests">

                <p className="flex items-center gap-1.5 text-[11px] font-black tracking-[0.18em] text-[#ffd54d]">

                  <ScrollText size={13} /> QUESTS

                  {claimableCount > 0 && (

                    <span className="ml-2 rounded-full border border-white bg-gradient-to-b from-[#ff6a4d] to-[#c92a1d] px-2 py-px text-[10px] font-black tracking-normal text-white shadow-[0_0_10px_rgba(255,106,77,.8)]">

                      {claimableCount} to claim!

                    </span>

                  )}

                  <button type="button" onClick={() => setQuestOpen(false)} aria-label="Close quests"

                    className="ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-full bg-black/25 text-lg font-black leading-none text-white active:scale-95">×</button>

                </p>

                <div className="mt-2 flex gap-1" role="tablist" aria-label="Quest tracker tabs">

                  {([['quests', 'Quests'], ['daily', 'Daily'], ['awards', 'Awards']] as const).map(([tab, label]) => (

                    <button key={tab} type="button" role="tab" aria-selected={questTab === tab}

                      onClick={() => setQuestTab(tab)}

                      className={`flex-1 rounded-lg border px-1 py-1.5 text-[12px] font-black transition active:scale-95 ${

                        questTab === tab

                          ? 'border-[#ffd54d] bg-[#ffd54d]/85 text-[#402c00]'

                          : 'border-white/25 bg-white/10 text-white/75 hover:brightness-150'}`}>

                      {label}

                    </button>

                  ))}

                </div>

                {questTab === 'quests' && (

                  <>

                  <ul className="mt-2 grid gap-1.5">

                    {objectives.filter((o) => !o.done).map((o) => (

                      <li key={o.label} className="flex items-start gap-1.5 text-[13px] font-bold leading-tight">

                        {o.done

                          ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#57c84c]" />

                          : <Circle size={15} className="mt-0.5 shrink-0 text-white/50" />}

                        <button type="button" aria-label={pinnedQuest === o.label ? 'Unpin quest' : 'Pin quest to HUD'} aria-pressed={pinnedQuest === o.label}

                          onClick={() => setPinnedQuest(pinnedQuest === o.label ? null : o.label)}

                          className={`shrink-0 rounded px-1 text-[12px] leading-none ${pinnedQuest === o.label ? 'text-[#ffd54d]' : 'text-white/40'}`}>📌</button>

                        <span className="min-w-0">

                          <span className={o.done ? 'text-white/55 line-through' : ''}>{o.label}</span>

                          <span className="block text-[11px] font-black text-[#7ec8f7]">{o.progress}</span>

                        </span>

                      </li>

                    ))}

                  </ul>

                  {objectives.some((o) => o.done) && (

                    <>

                      <p className="mt-3 text-[11px] font-black tracking-[0.18em] text-[#57c84c]">✓ COMPLETED ({objectives.filter((o) => o.done).length})</p>

                      <ul className="mt-1.5 grid gap-1.5 opacity-80">

                        {objectives.filter((o) => o.done).map((o) => (

                          <li key={o.label} className="flex items-start gap-1.5 text-[13px] font-bold leading-tight">

                            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#57c84c]" />

                            <span className="min-w-0">

                              <span className="text-white/55 line-through">{o.label}</span>

                              <span className="block text-[11px] font-black text-[#7ec8f7]">{o.progress}</span>

                            </span>

                          </li>

                        ))}

                      </ul>

                    </>

                  )}

                  </>

                )}

                {questTab === 'daily' && (

                  <div className="mt-2 grid gap-2">

                    {todaysDailyDefs.map((d) => {

                      const cur = Math.min(d.target, effectiveDaily.progress[d.id] || 0);

                      const claimed = effectiveDaily.claimed.includes(d.id);

                      const done = cur >= d.target;

                      return (

                        <div key={d.id} className={`rounded-xl border px-2.5 py-2 ${claimed ? 'border-white/15 bg-white/5 opacity-70' : done ? 'border-[#ffd54d]/80 bg-[#ffd54d]/15' : 'border-white/20 bg-white/10'}`}>

                          <p className="wrap-anywhere text-[13px] font-black leading-tight">

                            <span aria-hidden="true">{d.icon}</span> {d.label}

                          </p>

                          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-black/50 bg-black/40" aria-label={`Progress ${cur} of ${d.target}`}>

                            <div className="hp-fill h-full rounded-full bg-gradient-to-r from-[#57c84c] to-[#a5f29b]" style={{ width: `${Math.min(100, (cur / d.target) * 100)}%` }} />

                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">

                            <span className="text-[11px] font-black tabular-nums text-[#7ec8f7]">{cur}/{d.target}</span>

                            <span className="text-[11px] font-black text-[#ffd54d]">{rewardLabel(d)}</span>

                            {claimed

                              ? <span className="ml-auto text-[11px] font-black text-[#a5f29b]">✓ Claimed</span>

                              : done

                                ? <button type="button" onClick={() => claimDaily(d.id)} className="btn btn-gold ml-auto !min-h-[40px] !px-2.5 !py-1 text-xs">Claim</button>

                                : <span className="ml-auto text-[11px] font-black text-white/50">In progress</span>}

                          </div>

                        </div>

                      );

                    })}

                    <div className={`rounded-xl border px-2.5 py-2 ${effectiveDaily.claimed.includes('bonusChest') ? 'border-white/15 bg-white/5 opacity-70' : bonusReady ? 'border-[#ffd54d] bg-[#ffd54d]/20 shadow-[0_0_12px_rgba(255,213,77,.45)]' : 'border-dashed border-white/30 bg-white/5'}`}>

                      <p className="text-[13px] font-black leading-tight">🎁 Bonus chest <span className="text-[#ffd54d]">💎 25</span></p>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5">

                        <span className="text-[11px] font-bold text-white/65">Claim all 3 daily quests</span>

                        {effectiveDaily.claimed.includes('bonusChest')

                          ? <span className="ml-auto text-[11px] font-black text-[#a5f29b]">✓ Claimed</span>

                          : bonusReady

                            ? <button type="button" onClick={claimDailyBonus} className="btn btn-gold ml-auto !min-h-[40px] !px-2.5 !py-1 text-xs">Claim chest</button>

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

                  <div className="mt-2 grid max-h-[58dvh] gap-2 overflow-y-auto pr-1">

                    {guestMode && (

                      <p className="text-[11px] font-bold leading-snug text-[#ffb199]">Guest mode: achievement progress is not saved.</p>

                    )}

                    {[...achievements]

                      .sort((a, b) => (a.claimed ? 2 : a.complete ? 0 : 1) - (b.claimed ? 2 : b.complete ? 0 : 1))

                      .map((a) => (

                        <div key={a.id} className={`rounded-xl border px-2.5 py-2 ${a.claimed ? 'border-white/15 bg-white/5 opacity-70' : a.complete ? 'border-[#ffd54d]/80 bg-[#ffd54d]/15' : 'border-white/20 bg-white/10'}`}>

                          <p className="wrap-anywhere text-[13px] font-black leading-tight">

                            <span aria-hidden="true">{a.complete || a.claimed ? a.icon : '🔒'}</span> {a.name}

                          </p>

                          <p className="wrap-anywhere text-[11px] font-bold leading-snug text-white/65">{a.desc}</p>

                          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-black/50 bg-black/40" aria-label={`Progress ${Math.min(a.current, a.target)} of ${a.target}`}>

                            <div className="hp-fill h-full rounded-full bg-gradient-to-r from-[#ffd54d] to-[#ffe082]" style={{ width: `${Math.min(100, (a.current / a.target) * 100)}%` }} />

                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">

                            <span className="text-[11px] font-black tabular-nums text-[#7ec8f7]">{Math.min(a.current, a.target).toLocaleString()}/{a.target.toLocaleString()}</span>

                            <span className="text-[11px] font-black text-[#ffd54d]">{rewardLabel(a)}</span>

                            {a.claimed

                              ? <span className="ml-auto text-[11px] font-black text-[#a5f29b]">✓ Claimed</span>

                              : a.complete

                                ? <button type="button" onClick={() => claimAchievement(a.id, a.name, a.coins, a.gems, a.complete)} className="btn btn-gold ml-auto !min-h-[40px] !px-2.5 !py-1 text-xs">Claim</button>

                                : <span className="ml-auto text-[11px] font-black text-white/50">🔒 Locked</span>}

                          </div>

                        </div>

                      ))}

                  </div>

                )}

              </aside>

            </>)}


            {!questOpen && pinnedQuest && (() => { const o = objectives.find((q: any) => q.label === pinnedQuest); if (!o || o.done) return null; return (

              <div className="mmo-panel absolute left-2 top-16 z-20 max-w-[13.75rem] px-3 py-2 sm:left-auto sm:right-3 sm:top-[11.5rem]">

                <p className="text-[13px] font-bold leading-tight">📌 {o.label}</p>

                <p className="text-[11px] font-black text-[#7ec8f7]">{o.progress}</p>

              </div> ); })()}

            {mapMarker && (

              <button type="button" onClick={() => setMapMarker(null)} aria-label="Clear map marker"

                className="mmo-panel absolute bottom-40 left-2 z-20 px-3 py-1.5 text-[12px] font-black text-[#ffd54d] sm:bottom-36">

                📍 Following marker · tap to clear

              </button>

            )}

                        {gatePopup && (

              <div className="pointer-events-none absolute inset-x-0 bottom-[68px] z-50 flex justify-center px-4" role="dialog" aria-label="Badge gate">

                <div className="mmo-panel-solid anim-pop pointer-events-auto relative w-full max-w-sm px-5 py-4 text-center">

                  <button type="button" onClick={closeGatePopup} aria-label="Close"

                    className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-black/25 text-lg font-black text-white">×</button>

                  <div className="text-3xl" aria-hidden="true">🔒</div>

                  <p className="mt-1 text-[15px] font-bold leading-snug text-white">{gatePopup}</p>

                  <button type="button" onClick={closeGatePopup}

                    className="mt-3 rounded-full bg-[#ffd54d] px-6 py-2 text-sm font-black text-[#402c00]">Got it</button>

                </div>

              </div>

            )}

            {/* location toast */}

            {toast && (

              <div className="anim-toast pointer-events-none absolute inset-x-0 top-[54px] z-30 px-3 text-center" aria-live="polite">

                <p className="font-display text-[clamp(1.4rem,4.5vw,2.2rem)] font-extrabold leading-none text-white drop-shadow-[0_3px_0_rgba(20,70,110,.55)]">

                  {toast}

                </p>

                <div className="mx-auto mt-2 h-1 w-40 rounded-full bg-gradient-to-r from-transparent via-[#ffd54d] to-transparent" />

              </div>

            )}


            {/* interact prompt */}

            {prompt && !dialogue && !nearbyTrainerId && (

              <div className="pointer-events-none absolute inset-x-0 bottom-[62px] z-30 flex justify-center px-3 sm:bottom-[68px]">

                <button type="button" onClick={interact}

                  className="mmo-panel-solid anim-pop pointer-events-auto flex items-center gap-2 px-4 py-2 font-black">

                  <span className="grid h-6 w-6 place-items-center rounded-md bg-[#ffd54d] text-sm font-black text-[#402c00]">{typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches ? '👆' : 'E'}</span>

                  {prompt}

                </button>

              </div>

            )}

            {notice && !dialogue && (

              <p className="mmo-panel wrap-anywhere absolute inset-x-0 bottom-[110px] z-30 mx-auto w-max max-w-[92vw] px-4 py-1.5 text-center text-sm font-bold sm:bottom-[116px]" aria-live="polite">

                {notice}

              </p>

            )}


            {/* nearby trainer prompt (non-blocking) */}

            {nearbyTrainerId && !dialogue && !panel && !storeOpen && !shrinePopup && (() => {

              const npc = NPCS.find((n) => n.id === nearbyTrainerId);

              if (!npc || flags[`trainer_${npc.id}`]) return null;

              return (

                <div className="anim-pop absolute inset-x-0 bottom-[62px] z-30 mx-auto w-max max-w-[92vw] text-center sm:bottom-[68px]">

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

                      <Swords size={16} /> {String(dialogue.actionLabel).replace(/^⚔️\s*/, '')}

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

              const caught = !!flags[`legend_caught_${sp.id}`];

              const sealed = !!shrine.dormant;

              const archonLocked = !!shrine.requiresArchon && !flags.archon_defeated;

              const dormant = caught || sealed || archonLocked;

              const seen = dex.seen.includes(sp.id) || caught;

              const allFainted = party.every((m) => m.hp <= 0);

              const ownedInParty = party.find((m: any) => m.speciesId === sp.id);

              const ownedInBox = (box || []).find((m: any) => m.speciesId === sp.id);

              const owned = ownedInParty || ownedInBox;

              const returnBlocked = !!ownedInParty && party.length <= 1 && !(box || []).length;

              return (

                <div className="modal-overlay z-40" onClick={() => setShrinePopup(null)} role="presentation">

                  <div className="mmo-panel-solid anim-pop modal-card max-h-[calc(100dvh-12px)] w-[min(94vw,520px)] overflow-y-auto px-4 py-2.5 text-center !border-2 !border-[#ffd54d]/70 sm:px-5 sm:py-3"

                    role="dialog" aria-label={`Shrine of ${sp.name}`} onClick={(e) => e.stopPropagation()}>

                    <p className="text-[11px] font-black tracking-[0.24em] text-[#ffd54d]">{sealed ? '⛩ SEALED ANCIENT SHRINE ⛩' : archonLocked ? '★ CITADEL SHRINE · SEALED ★' : '★ LEGENDARY SHRINE ★'}</p>

                    <div className="relative mx-auto flex h-28 items-center justify-center overflow-hidden sm:h-36">

                      {!dormant && <div aria-hidden="true" className="evo-glow-ring absolute h-24 w-24 rounded-full sm:h-32 sm:w-32" />}

                      <MonsterSprite species={sp} silhouette={sealed || !seen}

                        scale={Math.min(1.35, sp.scale ?? 1)} className="anim-bob relative h-24 w-24 sm:h-32 sm:w-32" />

                    </div>

                    <p className="font-display text-xl font-extrabold leading-tight sm:text-2xl">

                      {sealed ? 'Sealed Ancient Shrine' : archonLocked ? `${sp.name} · sealed` : caught ? `${sp.name} · caught` : seen ? sp.name : `??? · ${sp.name} sleeps here`}

                      {dex.shinyCaught.includes(sp.id) && <> <ShinyBadge /></>}

                    </p>

                    <span className="mt-1 flex flex-wrap justify-center gap-1">

                      <TypeChip type={sp.type} type2={sp.type2} />

                      <span className="inline-block rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-black text-[#ffd54d]">

                        {sealed ? `Sealed · ${zoneAt(shrine.x, shrine.y)}` : `Lv ${shrine.level} · ${zoneAt(shrine.x, shrine.y)}${archonLocked ? ' · defeat the Archon first' : ''}`}

                      </span>

                    </span>

                    <p className="wrap-anywhere mt-1.5 text-xs font-semibold leading-snug text-white/85 sm:text-sm">{shrine.lore}</p>

                    <p className="mt-1.5 text-xs font-black leading-snug text-[#7ec8f7] sm:text-[13px]">

                      {sealed

                        ? 'This shrine is sealed and dormant. No legendary can be challenged here.'

                        : archonLocked

                          ? 'Citadarch sleeps behind the seal. Defeat the Archon in the Astral Citadel, then return to challenge it.'

                          : caught

                            ? owned

                              ? `This shrine is dormant. Return your Lv ${owned.level}${owned.shiny ? ' ✨shiny' : ''} ${sp.name} to the shrine and it will awaken again — but that ${sp.name}, its build and held item are gone for good.`

                              : 'This shrine is dormant — its legendary travels with you now. Bring that legendary here if you ever want to return it and awaken the shrine again.'

                            : `Signature move: ${MOVES[sp.evoMove ?? sp.moves[0]].name}. Very hard to catch — weaken it and use Ultra Balls (×${ultraBalls}). Running rarely works.`}

                    </p>

                    {party.length >= partyCap && !dormant && (

                      <p className="mt-1 text-xs font-black leading-snug text-[#ffb199] sm:text-[13px]">Your party is full ({partyCap}) — a catch will go to your Beast Box.</p>

                    )}

                    <div className="mt-2 flex flex-wrap justify-center gap-2">

                      {!dormant && (

                        <button type="button" className="btn btn-primary !min-h-[40px] !py-1.5" disabled={allFainted}

                          onClick={() => startShrineBattle(shrine)}>

                          <Swords size={17} /> {allFainted ? 'Heal your party first' : `Challenge ${sp.name}`}

                        </button>

                      )}

                      {caught && !sealed && owned && (

                        <button type="button" className="btn !bg-gradient-to-b !from-[#ff8a5c] !to-[#c93a12] text-white" disabled={returnBlocked}

                          onClick={() => {

                            if (returnArmedUid !== owned.uid) { setReturnArmedUid(owned.uid); return; }

                            setReturnArmedUid(null);

                            if (ownedInParty) {

                              if (party.length <= 1 && (box || []).length) {

                                setParty([box[0]]); setBox(box.slice(1));

                              } else {

                                setParty(party.filter((m: any) => m.uid !== owned.uid));

                              }

                            } else {

                              setBox((box || []).filter((m: any) => m.uid !== owned.uid));

                            }

                            setFlags((f: any) => ({ ...f, [`legend_caught_${sp.id}`]: false }));

                            if (showNotice) showNotice(`★ ${sp.name} returned — the shrine awakens!`);

                          }}>

                          {returnBlocked ? 'It is your only beast — catch another first'

                            : returnArmedUid === owned.uid ? `Tap again to return ${sp.name} forever`

                            : `↩ Return ${sp.name} to the shrine`}

                        </button>

                      )}

                      <button type="button" className="btn btn-soft !min-h-[40px] !py-1.5" onClick={() => { setReturnArmedUid(null); setShrinePopup(null); }}>

                        {dormant ? 'Close' : 'Not yet'}

                      </button>

                    </div>

                  </div>

                </div>

              );

            })()}


            {/* chat */}

            {chatOpen && !storeOpen && (

              <div id="bv-chat-panel" className="mmo-panel absolute bottom-[264px] left-2 z-20 flex w-52 flex-col px-2.5 py-2 sm:left-3 sm:w-80">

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

                    onFocus={() => { (window as any).__bvChatWasFullscreen = !!document.fullscreenElement; }}

                    onKeyDown={(e) => { if ((e.key || '') === 'Enter') sendChat(); }}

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

            {!battle && !dialogue && !panel && !currentEvo && !shrinePopup && !storeOpen && (

              <div

                ref={joyBaseRef}

                role="application"

                aria-label="Virtual joystick. Drag to move."

                className="joy-left absolute bottom-[104px] left-10 z-20 h-[124px] w-[124px] rounded-full border-2 border-white/50 bg-white/10 shadow-[0_6px_20px_rgba(8,30,45,.35),inset_0_1px_0_rgba(255,255,255,.35)] backdrop-blur-[3px] [touch-action:none] select-none"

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


            {/* drag-look: right half of screen adjusts view horizontally and vertically, double-tap resets */}

            {!battle && !dialogue && !panel && !currentEvo && !shrinePopup && !storeOpen && (

              <div role="application" aria-label="Drag to adjust camera view. Double tap to reset view."

                className="absolute bottom-0 right-0 top-0 z-10 w-1/2 [touch-action:none] select-none"

                onPointerDown={viewStart} onPointerMove={viewUpdate} onPointerUp={viewEnd} onPointerCancel={viewEnd}

                onDoubleClick={() => { camYawRef.current = 0; camHeightRef.current = 9.5; }}

                onContextMenu={(e) => e.preventDefault()} />

            )}


            {/* hotbar */}

            <nav className="hotbar-row absolute bottom-3 left-1/2 z-30 flex max-w-[100vw] -translate-x-1/2 gap-1.5 overflow-x-auto px-2 sm:gap-2" aria-label="Hotbar">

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

              <button type="button" className="hotbar-btn" aria-label="Open Beast Box" title="Beast Box (X)" onClick={() => setPanel('box')}>

                <span className="hotbar-key">X</span><span className="text-[22px] leading-none">📦</span>

                <span className="hotbar-count">{(box || []).length}</span>

              </button>

              <button type="button" className="hotbar-btn" aria-label="Open Beast Dex" title="Beast Dex (K)" onClick={() => setPanel('dex')}>

                <span className="hotbar-key">K</span><BookOpen size={24} />

                <span className="hotbar-count">{dex.caught.length}</span>

              </button>

              <button type="button" className="hotbar-btn" aria-label="Open Trade Centre" title="Trades (T)" onClick={() => setPanel('trade')}>

                <span className="hotbar-key">T</span><ArrowLeftRight size={24} className="text-[#7ee2c0]" />

              </button>

            </nav>


            {/* menu buttons */}

            <div className="menu-row absolute right-3 top-[10.8rem] z-20 flex max-h-[calc(100dvh-11.5rem)] flex-col gap-2 overflow-y-auto pr-0.5 sm:bottom-3 sm:right-3 sm:top-auto sm:max-h-none sm:flex-row sm:overflow-visible">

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

              <button type="button" className="menu-btn" aria-label="Toggle fullscreen" title="Fullscreen on/off"

                onClick={() => {

                  try {

                    if (document.fullscreenElement) {

                      void document.exitFullscreen().catch(() => {});

                      try { (screen.orientation as any)?.unlock?.(); } catch { /* ignore */ }

                    } else {

                      const el: any = document.documentElement;

                      const req = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;

                      const lock = () => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } };

                      if (req && req.then) req.then(lock).catch(() => {}); else lock();

                    }

                  } catch { /* ignore */ }

                }}>

                <span aria-hidden="true" className="text-lg leading-none">⛶</span>

              </button>

              <button type="button" className="menu-btn" aria-label="Reload game" title="Reload game"

                onClick={() => { void Promise.resolve(saveGame()).then((ok: any) => { if (ok !== false) window.location.reload(); }); }}>

                <RefreshCw size={20} />

              </button>

              <button type="button" className="menu-btn" aria-label="Log out / switch trainer" title="Log out / switch trainer"

                onClick={() => void logout()}>

                <LogOut size={20} />

              </button>

            </div>

          </>

        )}

    </>

  );

}


export function EvolutionOverlay(ctx: Record<string, any>) {

  const { cancelEvolution, currentEvo, evoFlashWhite, evoPhase, evoQueue, evoShowNew, finishEvolutionStep, party } = ctx;

  return (

    <>

        {currentEvo && (() => {

          const from = SPECIES[currentEvo.fromId];

          const to = SPECIES[currentEvo.toId];

          const showNew = evoPhase === 'reveal' || (evoPhase === 'flash' && evoShowNew);

          const shown = showNew ? to : from;

          const evoShiny = !!party.find((m) => m.uid === currentEvo.uid)?.shiny;

          return (

            <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/80 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]"

              role="dialog" aria-label={`${from.name} is evolving`}>

              <div className="flex min-h-full justify-center">

                <div className="anim-pop relative w-[min(94vw,520px)] overflow-hidden rounded-3xl border border-white/25 px-5 py-6 text-center text-white shadow-[0_18px_50px_rgba(0,0,0,.6)]"

                  style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 38%, #3a5a8a 0%, #16263e 55%, #0a1424 100%)' }}>

                  {[

                    [12, 18], [24, 62], [38, 12], [52, 74], [66, 16], [78, 58],

                    [88, 26], [18, 84], [84, 82], [46, 26], [60, 44], [30, 40],

                  ].map(([left, top], i) => (

                    <span key={i} aria-hidden="true" className="evo-sparkle"

                      style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${i * 0.22}s` }} />

                  ))}

                  <p className="font-display relative z-10 text-[clamp(1.35rem,5vw,1.9rem)] font-extrabold leading-tight" aria-live="polite">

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

                  <div className="relative mx-auto mt-2 flex h-64 items-center justify-center overflow-hidden sm:h-72">

                    <div aria-hidden="true" className="evo-glow-ring absolute h-52 w-52 rounded-full sm:h-60 sm:w-60" />

                    <div className={evoPhase === 'reveal' ? 'anim-bob relative' : 'evo-pulse relative'}>

                      <MonsterSprite species={shown} shiny={evoShiny}

                        silhouette={showNew && evoPhase !== 'reveal'}

                        scale={Math.min(1, evoPhase === 'reveal' ? (to.scale ?? 1) * 1.12 : showNew ? (to.scale ?? 1) : 1)}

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

    </>

  );

}



export function GemStore(ctx: Record<string, any>) {

  const { badge, battle, chat, checkout, claimMonthlyPass, confirmSpend, cosmeticsEquipped, cosmeticsOwned, gemBoosts, gems, guestMode, insufficient, money, 
monthlyPass, panel, partyCap, payDemo, pendingSpend, prompt, purchaseHistory, requestSpend, restorePurchases, setCheckout, setInsufficient, setPendingSpend, 
setStoreOpen, setStoreTab, startStripeCheckout, storeMsg, setStoreMsg, storeNow, storeOpen, storeTab, toggleEquip, trainerName } = ctx;

  return (

    <>

        {storeOpen && !battle && (

          <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/60 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">

            <div className="flex min-h-full items-center justify-center">

              <section className="anim-pop relative w-[min(94vw,760px)] overflow-hidden rounded-3xl border-2 border-[#ffd54d]/80 text-white shadow-[0_18px_50px_rgba(0,0,0,.6)]"

                role="dialog" aria-label="Beast Gem Store"

                style={{ background: 'linear-gradient(180deg, #2b1a4a 0%, #16263e 42%, #0d1b2e 100%)' }}>

                <div className="pointer-events-none absolute inset-x-0 top-0 h-24"

                  style={{ background: 'radial-gradient(ellipse 70% 100% at 50% 0%, rgba(255,213,77,.35), transparent 70%)' }} aria-hidden="true" />

                <div className="relative px-4 py-4 sm:px-6">

                  <div className="flex flex-wrap items-center gap-2">

                    <h2 className="font-display text-2xl font-extrabold leading-none">💎 Beast Gem Store</h2>

                    <span className="rounded-full bg-[#e63b2e] px-2.5 py-1 text-[11px] font-black tracking-wider text-white shadow">TEST CHECKOUT</span>

                    <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#3fd9c9]/80 bg-black/45 px-3 py-1.5 font-black text-[#8ff5e8]" aria-label={`Beast Gems balance ${gems}`}>

                      💎 {gems.toLocaleString()}

                    </span>

                    <button type="button" aria-label="Close gem store" className="menu-btn shrink-0"

                      onClick={() => { setStoreOpen(false); setCheckout(null); }}>

                      <X size={19} />

                    </button>

                  </div>

                  <p className="mt-2 rounded-xl border border-[#ffb199]/70 bg-[#e63b2e]/25 px-3 py-2 text-center text-[13px] font-black leading-snug text-[#ffe3dc]">

                    Stripe test checkout: no real money is taken. Prices include VAT.

                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Store tabs">

                    {([['gems', '💎 Gems'], ['cosmetics', '✨ Cosmetics'], ['boosts', '⭐ Boosts'], ['premium', '👑 Premium'], ['special', '🎁 Special']] as const).map(([id, label]) => (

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

                  <FloatingMsg msg={storeMsg} onClose={() => setStoreMsg('')} />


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

                            aria-label={`Checkout for ${bundle.label}, ${bundle.price}`}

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

                      <div className="mt-3.5">

                        <h3 className="font-display text-base font-extrabold text-[#ffd54d]">★ Legendary pets</h3>

                        <div className="mt-2 grid gap-2 sm:grid-cols-2">

                          {PREMIUM_PETS.map((pet) => {

                            const owned = cosmeticsOwned.includes(pet.id);

                            return (

                              <div key={pet.id} className="flex items-center gap-3 rounded-2xl border-2 border-[#ffd54d]/70 px-3.5 py-2.5 shadow-[0_0_14px_rgba(255,213,77,.30)]" style={{ background: 'linear-gradient(135deg, rgba(245,185,33,.18), rgba(179,136,235,.14))' }}>

                                <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#ffd54d] bg-black/35 text-xl">{pet.emoji}</span>

                                <div className="min-w-0 flex-1">

                                  <p className="wrap-anywhere font-black leading-tight">{pet.name}{owned && <span className="ml-2 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-black text-[#7ee2c0]">OWNED</span>}</p>

                                  <p className="wrap-anywhere text-[12.5px] font-semibold leading-snug text-white/65">{pet.desc}</p>

                                </div>

                                <button type="button" disabled={owned} className="btn btn-gold shrink-0 !min-h-[40px] !px-3 text-sm disabled:opacity-50"

                                  aria-label={owned ? `${pet.name} already owned` : `Buy ${pet.name} for ${pet.price} Beast Gems `}

                                  onClick={() => requestSpend('pet', pet.id, pet.name, pet.price)}>

                                  {owned ? 'Owned' : `💎 ${pet.price.toLocaleString()}`}

                                </button>

                              </div>

                            );

                          })}

                        </div>

                      </div>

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

                                      aria-label={`Buy ${c.name} for ${c.price} Beast Gems `}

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

                        const maxed = (boost.id === 'extraSlot' && gemBoosts.extraSlots >= 2)

                          || (boost.id === 'tradeRefresh5' && (gemBoosts.tradeRefreshTier || 0) >= 1)

                          || (boost.id === 'tradeRefresh7' && (gemBoosts.tradeRefreshTier || 0) >= 2);

                        const locked = boost.id === 'tradeRefresh7' && (gemBoosts.tradeRefreshTier || 0) < 1;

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

                            {(boost.id === 'tradeRefresh5' || boost.id === 'tradeRefresh7') && (

                              <p className="mt-1.5 text-[12px] font-black text-[#7ec8f7]">

                                Refreshes now {(gemBoosts.tradeRefreshTier || 0) >= 2 ? 7 : (gemBoosts.tradeRefreshTier || 0) >= 1 ? 5 : 3}/day{locked ? ' · buy ×5 first' : maxed ? ' · owned' : ''}

                              </p>

                            )}

                            {boost.id === 'extraSlot' && (

                              <p className="mt-1.5 text-[12px] font-black text-[#7ec8f7]">

                                Party cap now {partyCap}/8{maxed ? ' · maxed' : ''}

                              </p>

                            )}

                            <button type="button" className="btn btn-gold mt-2.5 w-full !min-h-[42px]"

                              disabled={maxed || locked}

                              aria-label={`Buy ${boost.name} for ${boost.price} Beast Gems `}

                              onClick={() => requestSpend('boost', boost.id, boost.name, boost.price)}>

                              {maxed ? 'Owned' : locked ? '🔒 Requires ×5' : `💎 ${boost.price}${active ? ' · extend +1h' : ''}`}

                            </button>

                          </div>

                        );

                      })}

                    </div>

                  )}


                  {storeTab === 'premium' && (

                    <div className="mt-3">

                      <h3 className="font-display text-base font-extrabold text-[#ffd54d]">👑 Premium permanent upgrades</h3>

                      <p className="mt-0.5 text-[13px] font-semibold text-white/65">Buy once, keep forever. These never expire.</p>

                      <div className="mt-2 grid gap-2.5 sm:grid-cols-2">

                        {PREMIUM_UPGRADES.map((item) => {

                          const tier = gemBoosts.tradeRefreshTier || 0;

                          const owned = (item.id === 'tradeRefresh5' && tier >= 1) || (item.id === 'tradeRefresh7' && tier >= 2);

                          const locked = item.id === 'tradeRefresh7' && tier < 1;

                          return (

                            <div key={item.id} className="store-card relative flex flex-col rounded-2xl border-2 border-[#ffd54d] px-4 py-3.5 shadow-[0_0_16px_rgba(255,213,77,.35)]"

                              style={{ background: 'linear-gradient(180deg, rgba(255,213,77,.22), rgba(179,136,235,.14))' }}>

                              <span className="absolute -top-2.5 left-3 rounded-full bg-[#ffd54d] px-2 py-0.5 text-[10px] font-black tracking-wide text-[#402c00] shadow">👑 PREMIUM · PERMANENT</span>

                              <p className="font-display mt-1 text-lg font-extrabold leading-tight"><span aria-hidden="true">{item.emoji}</span> {item.name}</p>

                              <p className="mt-0.5 flex-1 text-[13px] font-semibold leading-snug text-white/75">{item.desc}</p>

                              <p className="mt-1.5 text-[12px] font-black text-[#7ec8f7]">Refreshes now {tier >= 2 ? 7 : tier >= 1 ? 5 : 3}/day{locked ? ' · buy ×5 first' : owned ? ' · owned' : ''}</p>

                              <button type="button" className="btn btn-gold mt-2.5 w-full !min-h-[42px]" disabled={owned || locked}

                                aria-label={`Buy ${item.name} for ${item.price} Beast Gems`}

                                onClick={() => requestSpend('boost', item.id, item.name, item.price)}>

                                {owned ? '✓ Owned forever' : locked ? '🔒 Requires ×5' : `💎 ${item.price}`}

                              </button>

                            </div>

                          );

                        })}

                      </div>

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

                                  ⏰ Ends in {String(leftH).padStart(2, '0')}:{String(leftM).padStart(2, '0')}:{String(leftS).padStart(2, '0')} 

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

                                aria-label={`${passActive ? 'Extend' : 'Checkout for'} ${offer.label}, ${offer.price}`}

                                onClick={() => void startStripeCheckout(offer)}>

                                {passActive ? `Extend ${offer.price}` : offer.price}

                              </button>

                              {passActive && (

                                <button type="button" className="btn btn-teal !min-h-[40px] text-sm"

                                  aria-label="Claim daily 50 Beast Gems from Monthly Beast Pass "

                                  disabled={claimedToday} onClick={claimMonthlyPass}>

                                  {claimedToday ? 'Claimed 💎 50 today ✓' : 'Claim 💎 50 today'}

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

                      <h3 className="font-display text-base font-extrabold">🧾 Purchase history </h3>

                      <button type="button" className="btn btn-soft ml-auto !min-h-[40px] !px-3 text-sm" onClick={restorePurchases}>

                        <RefreshCw size={15} /> Restore purchases

                      </button>

                    </div>

                    {purchaseHistory.length === 0 ? (

                      <p className="mt-1.5 text-sm font-bold text-white/55">No purchases yet on this profile.</p>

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

                    Prices in GBP, VAT included. Under-18s need a parent or guardian’s permission before buying. Gems and items are saved to this trainer profile{guestMode ? ' — except guests, whose progress is not saved' : ' and autosave'}.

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

              aria-label={`Confirm gem purchase of ${pendingSpend.name}`} onClick={(e) => e.stopPropagation()}>

              <p className="text-4xl" aria-hidden="true">💎</p>

              <h2 className="font-display wrap-anywhere mt-1 text-xl font-extrabold">Spend {pendingSpend.price} Beast Gems?</h2>

              <p className="wrap-anywhere mt-1 text-sm font-semibold leading-snug text-white/80">

                {pendingSpend.name} · balance 💎 {gems.toLocaleString()} → 💎 {(gems - pendingSpend.price).toLocaleString()}.

                

              </p>

              <div className="mt-3.5 flex flex-wrap justify-center gap-2">

                <button type="button" className="btn btn-gold" onClick={confirmSpend}>

                  💎 Spend {pendingSpend.price} 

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

              aria-label="Not enough Beast Gems" onClick={(e) => e.stopPropagation()}>

              <p className="text-4xl" aria-hidden="true">💎</p>

              <h2 className="font-display mt-1 text-xl font-extrabold">Not enough Beast Gems</h2>

              <p className="wrap-anywhere mt-1 text-sm font-semibold leading-snug text-white/80">

                {insufficient.name} costs 💎 {insufficient.price} — you have 💎 {gems.toLocaleString()}.

                Grab a gem bundle first.

              </p>

              <div className="mt-3.5 flex flex-wrap justify-center gap-2">

                <button type="button" className="btn btn-gold"

                  onClick={() => { setInsufficient(null); setStoreTab('gems'); setStoreOpen(true); }}>

                  💎 Get Gems 

                </button>

                <button type="button" className="btn btn-soft" onClick={() => setInsufficient(null)}>Not now</button>

              </div>

            </div>

          </div>

        )}


        {/* checkout sheet */}

        {checkout && (

          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.72)', padding: 16 }} role="presentation"

            onClick={() => { if (checkout.stage !== 'processing') setCheckout(null); }}>

            <div className="anim-pop modal-card relative overflow-hidden rounded-3xl border-2 border-[#ffd54d]/80 px-5 py-4 text-white shadow-[0_18px_50px_rgba(0,0,0,.6)]"

              role="dialog" aria-label={`Checkout for ${checkout.offer.label}`}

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

                  <span className="rounded-full bg-[#e63b2e] px-2.5 py-1 text-[11px] font-black tracking-wider text-white">TEST STRIPE CHECKOUT</span>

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

                      Price includes VAT. You will be redirected to Stripe to pay securely.

                    </p>

                    <p className="mt-3 text-[11px] font-black tracking-[0.16em] text-[#7ec8f7]">PAYMENT METHOD</p>

                    <div className="mt-1.5 grid gap-1.5">

                      {['Card ', 'Apple Pay ', 'Google Pay '].map((method) => (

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

                      <span className="text-[#7ee2c0]">{checkout.offer.price} · via Stripe</span>

                    </div>

                    <button type="button" className="btn btn-gold mt-3 w-full text-base" onClick={payDemo}>

                      Pay {checkout.offer.price} with Stripe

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

                      Redirecting you to Stripe test checkout…

                    </p>

                  </div>

                )}

                {checkout.stage === 'success' && (

                  <div className="text-center" aria-live="polite">

                    <p className="mt-2 text-5xl" aria-hidden="true">🎉</p>
                    <h3 className="font-display mt-1 text-2xl font-extrabold text-[#7ee2c0]">Purchase complete!</h3>

                    <div className="mx-auto mt-3 max-w-sm rounded-2xl border border-dashed border-white/40 bg-black/40 px-4 py-3 text-left text-sm font-bold">

                      <p className="text-center text-[11px] font-black tracking-[0.2em] text-white/55">— RECEIPT —</p>

                      <p className="wrap-anywhere mt-1.5 flex justify-between gap-2"><span>{checkout.offer.label}</span><span>{checkout.offer.price}</span></p>

                      <p className="flex justify-between gap-2 text-white/70"><span>Payment method</span><span>{checkout.method}</span></p>

                      <p className="flex justify-between gap-2 text-white/70"><span>VAT</span><span>included</span></p>

                      <p className="flex justify-between gap-2 text-[#7ee2c0]"><span>Charged</span><span>{checkout.offer.price}</span></p>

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

    </>

  );

}


export function Panels(ctx: Record<string, any>) {

  const { autosaveLabel, autosaveStatus, avatarRef, balls, bigmapRef, buyItem, dex, dexShinyIds, flags, gems, guestMode, inventory, location, logout, 
logoutArmed, money, panel, party, box, setBox, partyCap, pickerItem, potions, saveGame, sellItem, setDexShinyIds, setFlags, setPanel, setPickerItem, setShopMsg,
 setShopQty, setShopTab, shopMsg, shopQty, shopTab, status, trainerName, ultraBalls, useItemOutside, usePotionOutside, xpBoostLeft, setParty, startArena, 
arenaStreak, counters, badge, mapMarker, setMapMarker, cosmeticsOwned, cosmeticsEquipped, toggleEquip, openStore, setStoreTab, markDex, setChat, setCounters, bumpCounters, scheduleSaveSoon, 
gemBoosts, saveId, posRef, showNotice } = ctx;

  const [gfxMode, setGfxMode] = useState<string>(() => { try { return localStorage.getItem('bv-gfx-mode') || 'auto'; } catch { return 'auto'; } });

  const [dexQuery, setDexQuery] = useState('');

  const [dexFilter, setDexFilter] = useState<'all' | 'caught' | 'seen' | 'unseen' | 'shiny'>('all');

  const [dexType, setDexType] = useState('all');

  const [dexRegion, setDexRegion] = useState<'all' | 'vale' | 'astra'>('all');

  /* Spawn regions: a beast shows under every region it spawns wild in,
     so the 8 Vale familiar-line beasts also appear under Astra Reach. */
  const dexSpawnRegions = useMemo(() => {

    const m = new Map<string, string[]>();

    Object.values(SPECIES).forEach((s) => m.set(s.id, speciesSpawnRegions(s.id)));

    return m;

  }, []);

  const dexInRegion = (s: Species, r: 'all' | 'vale' | 'astra') => r === 'all' || (dexSpawnRegions.get(s.id) || []).includes(r);

  const dexRegionSpecies = Object.values(SPECIES).filter((s) => dexInRegion(s, dexRegion));

  const dexRegionIds = new Set(dexRegionSpecies.map((s) => s.id));

  const [expandedUid, setExpandedUid] = useState<string | null>(null);

  const [releaseUid, setReleaseUid] = useState<string | null>(null);

  const [boxQuery, setBoxQuery] = useState('');

  const [boxSort, setBoxSort] = useState<'recent' | 'level' | 'name' | 'iv'>('recent');

  const [boxShinyOnly, setBoxShinyOnly] = useState(false);

  const beastCard = (m: any, loc: 'party' | 'box', i: number) => {

    const s = speciesOf(m); const st = statsOf(m); const open = expandedUid === m.uid;

    const iv = ivOf(m); const ev = evOf(m);

    const usable = ITEM_LIST.filter((it: any) => (it.held || it.teachMove) && (inventory[it.id] || 0) > 0);

    return (

      <article key={m.uid} className={`rounded-2xl border bg-white/10 px-3 py-2 ${open ? 'sm:col-span-2' : ''} ${s.legendary || m.shiny ? 'border-2 border-[#ffd54d] shadow-[0_0_16px_rgba(255,213,77,.45)]' : 'border-white/20'}`}>

        <button type="button" className="flex w-full items-center gap-3 text-left" aria-expanded={open}

          onClick={() => setExpandedUid(open ? null : m.uid)}>

          <span className="relative shrink-0">

            <MonsterSprite species={s} fainted={m.hp <= 0} shiny={!!m.shiny} scale={Math.min(1.35, s.scale ?? 1)} className="h-14 w-14" />

            {m.shiny && m.hp > 0 && <ShinySparkles />}

          </span>

          <span className="min-w-0 flex-1">

            <span className="wrap-anywhere block font-black">{loc === 'party' && i === 0 ? '★ ' : ''}{s.name} <span className="text-white/60">Lv {m.level}</span>

              {m.shiny && <> <ShinyBadge className="ml-1" /></>}

              {s.legendary && <span className="ml-1.5 inline-block rounded-full bg-[#ffd54d] px-2 py-0.5 align-middle text-[10px] font-black tracking-wide text-[#402c00]">★ LEGENDARY</span>}

            </span>

            <span className="flex flex-wrap gap-1"><TypeChip type={s.type} type2={s.type2} /></span>

            <span className="mt-1 block"><HpBar mon={m} showNumbers dark /></span>

          </span>

          <span className="shrink-0 text-lg font-black text-white/60">{open ? '▾' : '▸'}</span>

        </button>

        {open && (<div className="mt-2 grid gap-x-4 sm:grid-cols-2 [&>*]:min-w-0">

          <p className="text-xs font-black text-white/60">ATK {st.atk} · DEF {st.def} · SPD {st.spd} · HP {m.hp}/{st.hp}</p>

          <p className="text-xs font-black text-[#7ee2c0]">{stageLabel(s)}{EVOLUTIONS[s.id] ? ` · Evolves at Lv${EVOLUTIONS[s.id].level} into ${SPECIES[EVOLUTIONS[s.id].to].name}` : s.legendary ? ' · Does not evolve' : ' · Final form'}</p>

          <p className="mt-2 text-sm font-bold">{movesOf(m).map((mv: string) => `${MOVES[mv].name} (${MOVES[mv].type}${MOVES[mv].power > 0 ? ` ${MOVES[mv].power}` : ''}${moveEffectLabel(MOVES[mv]) ? ` · ${moveEffectLabel(MOVES[mv])}` : ''})`).join(' · ')}</p>

          <div className="mt-2 rounded-xl bg-black/25 px-3 py-2">

            <p className="text-xs font-black">{ivRating(m)} IVs · {ivPercent(m)}% <span className="text-white/50">· EVs {evTotal(m)}/510</span></p>

            <div className="mt-1 grid grid-cols-4 gap-1 text-center text-[11px] font-black">

              {(['hp', 'atk', 'def', 'spd'] as const).map((k) => (

                <span key={k} className="rounded-lg bg-white/10 px-1 py-1">

                  <span className="block text-white/50">{k.toUpperCase()}</span>

                  <span className={iv[k] === 31 ? 'text-[#ffd54d]' : iv[k] >= 25 ? 'text-[#7ee2c0]' : ''}>{iv[k]}</span>

                  <span className="block text-white/45">EV {ev[k]}</span>

                </span>))}

            </div>

          </div>

          <p className="mt-1.5 text-xs font-bold text-white/70">✨ <span className="text-[#ffd54d]">{abilityOf(m).name}</span> — {abilityOf(m).desc}<br />🧬 Nature: <span className="text-[#ffd54d]">{natureOf(m).name}</span>{natureOf(m).up ? ` (+${natureOf(m).up!.toUpperCase()} −${natureOf(m).down!.toUpperCase()})` : ' (neutral)'}{m.status ? ` · ${STATUS_ICON[m.status]} ${m.status}` : ''}</p>

          <p className="text-xs font-bold text-white/70">{m.heldItem && ITEMS[m.heldItem] ? `${ITEMS[m.heldItem].emoji} Holding: ${ITEMS[m.heldItem].name}` : '🎒 Holding: nothing'}</p>

          <p className="text-xs font-bold text-white/60">XP {m.xp}/{xpNeed(m.level)} to next level</p>

          {usable.length > 0 && (<div className="mt-2 sm:col-span-2">

            <p className="text-xs font-black text-white/60">Use held item / TM / HM:</p>

            <div className="mt-1 flex flex-wrap gap-1.5">

              {usable.map((it: any) => (

                <button key={it.id} type="button" className="btn btn-soft !min-h-[40px] text-xs"

                  onClick={() => useItemOutside(it.id, i, loc)}>{it.emoji} {it.name} ×{inventory[it.id]}</button>))}

            </div>

          </div>)}

          <div className="mt-2 flex flex-wrap gap-1.5 sm:col-span-2">

            {m.heldItem && <button type="button" className="btn btn-soft !min-h-[40px] text-xs" onClick={() => useItemOutside('__unequip', i, loc)}>Take held item</button>}

            {loc === 'party' && <button type="button" className="btn btn-teal !min-h-[40px] text-xs" onClick={() => usePotionOutside(i)}><Heart size={14} /> Berry Tonic · {potions} left</button>}

          </div>

          {panel === 'box' && loc === 'party' && (

            <div className="mt-2 flex gap-2 sm:col-span-2">

              <button type="button" className="btn btn-soft !min-h-[40px] flex-1 text-sm" disabled={i === 0}

                onClick={() => setParty((p: any[]) => { const n = [...p]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })}>↑ Up</button>

              <button type="button" className="btn btn-soft !min-h-[40px] flex-1 text-sm" disabled={i === party.length - 1}

                onClick={() => setParty((p: any[]) => { const n = [...p]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; return n; })}>↓ Down</button>

              {i !== 0 && <button type="button" className="btn btn-soft !min-h-[40px] flex-1 text-sm"

                onClick={() => setParty((p: any[]) => [p[i], ...p.filter((_, j) => j !== i)])}>★ Lead</button>}

              <button type="button" className="btn btn-soft !min-h-[40px] flex-1 text-sm" disabled={party.length <= 1}

                onClick={() => { setBox((bx: any[]) => [...bx, m]); setParty((p: any[]) => p.filter((_, j) => j !== i)); }}>📦 To Box</button>

            </div>)}

          {panel === 'box' && loc === 'box' && (

            <div className="mt-2 flex gap-2 sm:col-span-2">

              <button type="button" className="btn btn-soft !min-h-[40px] flex-1 text-sm" disabled={party.length >= partyCap}

                onClick={() => { setParty((p: any[]) => [...p, m]); setBox((bx: any[]) => bx.filter((_, j) => j !== i)); }}>➕ Add to Party</button>

              <button type="button" className="btn btn-soft !min-h-[40px] flex-1 text-sm"

                onClick={() => { const lead = party[0]; setParty((p: any[]) => [m, ...p.slice(1)]); setBox((bx: any[]) => bx.map((x, j) => j === i ? lead : x)); }}>⇄ Swap Lead</button>

              <button type="button" className={`btn !min-h-[40px] flex-1 text-sm ${releaseUid === m.uid ? 'btn-gold' : 'btn-soft'}`}

                onClick={() => { if (releaseUid === m.uid) { setBox((bx: any[]) => bx.filter((_, j) => j !== i)); setReleaseUid(null); } else setReleaseUid(m.uid); }}>

                {releaseUid === m.uid ? '⚠️ Tap again to release' : 'Release'}</button>

            </div>)}

        </div>)}

      </article> );

  };


  /* ---------- Trade Centre: trainers post offers, you propose a swap ---------- */

  const TRADE_NAMES = ['LunaMoon', 'xXNovaXx', 'MossQueen', 'Rexford', 'PetalPip', 'VoltVince', 'CoralKai', 'EmberElsie', 'FrostFinn', 'GaleGwen'];

  const tradeValue = (speciesId: string, level: number, shiny?: boolean) => {

    const s = SPECIES[speciesId]; if (!s) return 0;

    const stage = s.legendary ? 3.2 : stageLabel(s).includes('Final') ? 1.9 : stageLabel(s).includes('Stage 2') ? 1.35 : 1;

    return Math.round((s.hp + s.atk + s.def + s.spd + level * 9) * stage * (shiny ? 3.5 : 1));

  };

  const makeOffers = (seed: number) => {

    let r = seed * 9301 + 49297;

    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };

    const avg = Math.max(5, Math.round(party.reduce((a: number, m: any) => a + m.level, 0) / Math.max(1, party.length)));

    const pool = Object.values(SPECIES).filter((s: any) => !s.legendary);

    return Array.from({ length: 6 }, (_, i) => {

      const roll = rnd();

      const wantStage = roll < 0.65 ? 'Stage 1' : roll < 0.95 ? 'Stage 2' : 'Final';

      const cands = pool.filter((s: any) => stageLabel(s).includes(wantStage));

      const sp: any = cands[Math.floor(rnd() * cands.length)] || pool[Math.floor(rnd() * pool.length)];

      const level = Math.max(3, Math.min(95, avg + Math.floor(rnd() * 17) - 6));

      const shiny = rnd() < 0.0025;

      const types = ['Ember', 'Splash', 'Leaf', 'Spark', 'Frost', 'Stone', 'Gale', 'Shade'];

      return { id: `${seed}-${i}`, trainer: TRADE_NAMES[Math.floor(rnd() * TRADE_NAMES.length)],

        speciesId: sp.id, level, shiny, wantType: types[Math.floor(rnd() * types.length)],

        patience: 3, note: ['Looking for a fair swap!', 'Raised this one myself 💪', 'Need to finish my Beast Dex!', 'Open to offers, no lowballs 😤', 'Trading my spare!', 'Make me an offer!'][Math.floor(rnd() * 6)] };

    });

  };

  const [tradeSeed, setTradeSeed] = useState(() => Math.floor(Date.now() / 3600000));

  const [tradeOffers, setTradeOffers] = useState<any[]>(() => makeOffers(Math.floor(Date.now() / 3600000)));

  const [tradePick, setTradePick] = useState<string | null>(null);

  const [tradeMine, setTradeMine] = useState<string | null>(null);

  const [tradeMsg, setTradeMsg] = useState('');

  const [tradeConfirm, setTradeConfirm] = useState(false);

  const tradeRefreshLimit = (gemBoosts?.tradeRefreshTier || 0) >= 2 ? 7 : (gemBoosts?.tradeRefreshTier || 0) >= 1 ? 5 : 3;

  const [tradeRefreshes, setTradeRefreshes] = useState(() => {

    try { const v = JSON.parse(localStorage.getItem('beast-rpg-trade-refresh') || 'null');

      return v && v.day === new Date().toDateString() ? Math.min(7, v.count || 0) : 0; } catch { return 0; }

  });

  /* new offer set every hour, even if the panel stays open */

  useEffect(() => {

    const id = setInterval(() => {

      const hourSeed = Math.floor(Date.now() / 3600000);

      setTradeSeed((s) => { if (s < hourSeed) { setTradeOffers(makeOffers(hourSeed)); setTradePick(null); return hourSeed; } return s; });

    }, 30000);

    return () => clearInterval(id);

  }, [party.length]);

  /* ---------- Player trades via Supabase (trades table) ---------- */

  const [tradeTab, setTradeTab] = useState<'trainers' | 'players'>('trainers');

  const [playerListings, setPlayerListings] = useState<any[]>([]);

  const [myListings, setMyListings] = useState<any[]>([]);

  const [playerMsg, setPlayerMsg] = useState('');

  const [playerBusy, setPlayerBusy] = useState(false);

  const playerBusyRef = useRef(false);

  const setBusy = (v: boolean) => { playerBusyRef.current = v; setPlayerBusy(v); };

  const [listPick, setListPick] = useState<string | null>(null);

  const [acceptPick, setAcceptPick] = useState<string | null>(null);

  const [acceptMine, setAcceptMine] = useState<string | null>(null);

  /* Trades preserve the beast: IVs, EVs, nature, TM/HM moves, held item
     and XP travel with it (all clamped, so a fake listing cannot inject
     impossible stats). */
  const cleanMon = (m: any) => {
    const spread = (v: any, max: number) => v && typeof v === 'object'
      ? { hp: Math.max(0, Math.min(max, Math.floor(Number(v.hp) || 0))), atk: Math.max(0, Math.min(max, Math.floor(Number(v.atk) || 0))),
          def: Math.max(0, Math.min(max, Math.floor(Number(v.def) || 0))), spd: Math.max(0, Math.min(max, Math.floor(Number(v.spd) || 0))) }
      : undefined;
    return { speciesId: resolveSpeciesId(String(m?.speciesId || '')), level: Math.max(1, Math.min(100, Math.round(Number(m?.level) || 1))),
      shiny: !!m?.shiny, xp: Math.max(0, Math.floor(Number(m?.xp) || 0)),
      ivs: spread(m?.ivs, 31), evs: spread(m?.evs, 252),
      nature: typeof m?.nature === 'string' ? m.nature.slice(0, 24) : undefined,
      tmMoves: Array.isArray(m?.tmMoves) ? m.tmMoves.filter((id: any) => typeof id === 'string' && MOVES[id]).slice(0, 2) : undefined,
      heldItem: m?.heldItem && ITEMS[m.heldItem]?.held ? m.heldItem : undefined };
  };

  const loadPlayerTrades = async (force = false) => {

    const session = await sbEnsureSession();

    if (!session) { setPlayerMsg('Log in with your account to trade with real players. Guest mode cannot use player trades.'); return; }

    if (playerBusyRef.current && !force) return; setBusy(true);

    try {

      const rows = await sbFetch('/rest/v1/trades?select=*&order=created_at.desc&limit=60', {}, session.access_token);

      setPlayerListings((rows || []).filter((r: any) => r.status === 'open' && r.from_user !== session.user.id));

      setMyListings((rows || []).filter((r: any) => r.from_user === session.user.id && (r.status === 'open' || r.status === 'accepted')));

      setPlayerMsg('');

    } catch (e: any) { setPlayerMsg(`Could not load player trades: ${e.message}. Has the trades table been created in Supabase?`); }

    setBusy(false);

  };

  useEffect(() => { if (panel === 'trade' && tradeTab === 'players') void loadPlayerTrades(); }, [panel, tradeTab]);

  const createListing = async () => {

    const mine = party.find((m: any) => m.uid === listPick);

    if (!mine || party.length < 2) return;

    const session = await sbEnsureSession(); if (!session) { setPlayerMsg('Log in first.'); return; }

    if (playerBusyRef.current) return; setBusy(true);

    try {

      await sbFetch('/rest/v1/rpc/list_trade', { method: 'POST',

        body: JSON.stringify({ p_from_name: trainerName || 'Trainer', p_offer: cleanMon(mine) }) }, session.access_token);

      setParty((p: any[]) => p.filter((m) => m.uid !== mine.uid)); scheduleSaveSoon?.();

      setListPick(null); setPlayerMsg(`✅ Listed your ${speciesOf(mine).name}. It is held safely in the listing until traded or cancelled, with its IVs, EVs, nature, TM/HM moves and held item.`);

      await loadPlayerTrades(true);

    } catch (e: any) { setPlayerMsg(`Listing failed, your beast stays with you: ${e.message}`); }

    setBusy(false);

  };

  const cancelListing = async (row: any) => {

    if (row.status !== 'open') return;

    const session = await sbEnsureSession(); if (!session) return;

    if (playerBusyRef.current) return; setBusy(true);

    try {

      const rpcRow = await sbFetch('/rest/v1/rpc/cancel_trade', { method: 'POST',

        body: JSON.stringify({ p_trade_id: row.id }) }, session.access_token);

      const rows = rpcRow ? [rpcRow] : [];

      if (!rows?.length) { setPlayerMsg('That listing was just accepted by someone. Refresh to claim your trade.'); }

      else {

        const back = { uid: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, ...cleanMon(row.offer), hp: 0 }; back.hp = maxHp(back as any);

        const toBox = party.length >= partyCap;
        if (toBox) setBox((bx: any[]) => [...bx, back]); else setParty((p: any[]) => [...p, back]);
        scheduleSaveSoon?.();
        setPlayerMsg(`Listing cancelled, ${SPECIES[back.speciesId]?.name} returned to your ${toBox ? 'Beast Box (party full)' : 'party'}.`);

      }

      await loadPlayerTrades(true);

    } catch (e: any) { setPlayerMsg(`Cancel failed: ${e.message}`); }

    setBusy(false);

  };

  const acceptListing = async (row: any) => {

    const mine = party.find((m: any) => m.uid === acceptMine);

    if (!mine || party.length < 2 || row.status !== 'open') return;

    const session = await sbEnsureSession(); if (!session) return;

    if (playerBusyRef.current) return; setBusy(true);

    try {

      const rpcRow = await sbFetch('/rest/v1/rpc/accept_trade', { method: 'POST',

        body: JSON.stringify({ p_trade_id: row.id, p_to_name: trainerName || 'Trainer', p_counter: cleanMon(mine) }) }, session.access_token);

      const rows = rpcRow ? [rpcRow] : [];

      if (!rows?.length) { setPlayerMsg('Too late, someone else took that trade. Refreshing offers.'); }

      else {

        const got = { uid: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, ...cleanMon(row.offer), hp: 0 }; got.hp = maxHp(got as any);

        setParty((p: any[]) => p.map((m) => m.uid === mine.uid ? got : m));

        markDex?.('caught', [got.speciesId], !!got.shiny);

        bumpCounters?.({ trades: 1 }); scheduleSaveSoon?.();

        setPlayerMsg(`✅ Trade done with ${row.from_name}! Their ${got.shiny ? '✨ SHINY ' : ''}${SPECIES[got.speciesId]?.name} Lv${got.level} is yours. Your 
${speciesOf(mine).name} is waiting for them to claim.`);

        setAcceptPick(null); setAcceptMine(null);

      }

      await loadPlayerTrades(true);
    } catch (e: any) { setPlayerMsg(`Trade failed, nothing changed: ${e.message}`); }

    setBusy(false);

  };

  const claimListing = async (row: any) => {

    if (row.status !== 'accepted') return;

    const session = await sbEnsureSession(); if (!session) return;

    if (playerBusyRef.current) return; setBusy(true);

    try {

      const rpcRow = await sbFetch('/rest/v1/rpc/claim_trade', { method: 'POST',

        body: JSON.stringify({ p_trade_id: row.id }) }, session.access_token);

      const rows = rpcRow ? [rpcRow] : [];

      if (!rows?.length) { setPlayerMsg('Already claimed. Refreshing.'); }

      else {

        const got = { uid: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, ...cleanMon(row.counter), hp: 0 }; got.hp = maxHp(got as any);

        const toBox = party.length >= partyCap;

        if (toBox) setBox((bx: any[]) => [...bx, got]); else setParty((p: any[]) => [...p, got]);

        markDex?.('caught', [got.speciesId], !!got.shiny);

        bumpCounters?.({ trades: 1 }); scheduleSaveSoon?.();

        setPlayerMsg(`✅ Claimed! ${row.to_name || 'A trainer'} traded you their ${got.shiny ? '✨ SHINY ' : ''}${SPECIES[got.speciesId]?.name} Lv${got.level}${toBox ? ' — sent to your Beast Box' : ''}.`);

      }

      await loadPlayerTrades(true);

    } catch (e: any) { setPlayerMsg(`Claim failed: ${e.message}`); }

    setBusy(false);

  };

  return (

    <>

        {panel && (

          <div className="fixed inset-0 z-[60] bg-black/55 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]">

            <div className="flex h-full items-center justify-center">

              <section className="mmo-panel-solid anim-pop modal-card flex max-h-full flex-col overflow-hidden px-4 py-3 sm:px-5 sm:py-4" role="dialog"

                style={panel === 'dex' || panel === 'party' || panel === 'box' || panel === 'map' || panel === 'bag' || panel === 'shop' || panel === 'trade' ? { width: 'min(94vw, 720px)' } : undefined}

                aria-label={panel === 'party' ? 'Your party' : panel === 'bag' ? 'Inventory' : panel === 'shop' ? 'Shop' : panel === 'map' ? 'Map' : panel === 'dex' ? 'Beast Dex' : 'Help'}>

                <div className="z-10 -mx-4 -mt-3 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-t-[inherit] px-4 pb-2 pt-3 sm:-mx-5 sm:-mt-4 sm:px-5 sm:pt-4" style={{ background: 'rgba(13,27,38,.98)' }}>

                  <h2 className="font-display text-xl font-extrabold sm:text-2xl">

                    {panel === 'party' && `Your party (${party.length}/${partyCap})`}

                    {panel === 'box' && `📦 Beast Box (${(box || []).length})`}

                    {panel === 'bag' && '🎒 Inventory'}

                    {panel === 'shop' && '🏪 Beast Shop'}

                    {panel === 'map' && '🗺️ BeastRPG Map'}

                    {panel === 'dex' && 'Beast Dex'}

                    {panel === 'help' && 'How to play'}

                    {panel === 'settings' && '⚙️ Settings'}

                    {panel === 'trade' && '🔁 Trade Centre'}

                  </h2>

                  {(panel === 'shop' || panel === 'bag') && (

                    <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#ffd54d]/70 bg-black/40 px-3 py-1.5 font-black text-[#ffd54d]" aria-label={`Coin balance ${money}`}>

                      <Coins size={17} /> {money} Beast Coins

                    </span>

                  )}

                  <button type="button" aria-label="Close panel" className="menu-btn shrink-0" onClick={() => setPanel(null)}>

                    <X size={19} />

                  </button>

                </div>


                <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 pb-1 sm:-mx-5 sm:px-5">

                {panel === 'party' && (

                  <>

                    <p className="mt-1 text-sm font-bold text-white/70">

                      Inventory: {ITEM_LIST.filter((i) => i.cat === 'balls').reduce((sum, i) => sum + (inventory[i.id] || 0), 0)} balls · {balls} Beast · {ultraBalls} Ultra · {potions} Berry Tonics · {money} Beast Coins{badge ? ' · Summit Badge' : ''}

                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">

                      <button type="button" className="btn btn-soft !min-h-[40px] text-sm"

                        onClick={() => setParty((p: any[]) => [...p].sort((a, b) => b.level - a.level))}>

                        ↕ Sort by level

                      </button>

                      <span className="text-xs font-bold text-white/60">Use ↑ ↓ on a card to reorder. Your first healthy beast leads battles.</span>

                    </div>

                    <div className="mt-2 rounded-2xl border-2 border-[#ffd54d]/70 bg-black/35 px-3 py-2">

                      <p className="font-display text-lg font-extrabold text-[#ffd54d]">🏟️ Champion Arena</p>

                      <p className="mt-0.5 text-sm font-bold text-white/75">

                        Endless streak battles vs final-form teams (Lv {Math.min(92, 55 + arenaStreak * 3)}+, +3 per win).

                        Current streak: <span className="text-white">{arenaStreak}</span>

                        {counters?.arenaWins ? <> · Arena wins: <span className="text-white">{counters.arenaWins}</span></> : null}

                        {counters?.rematchWins ? <> · Gym rematches won: <span className="text-white">{counters.rematchWins}</span></> : null}

                      </p>

                      <button type="button" className="btn btn-gold mt-2 w-full"

                        disabled={!party.some((m: any) => m.hp > 0)}

                        onClick={() => startArena(arenaStreak)}>

                        ⚔️ {arenaStreak > 0 ? `Continue streak ${arenaStreak}` : 'Start arena streak'} · win {800 + arenaStreak * 400} Beast Coins

                      </button>

                      <p className="mt-1 text-xs font-bold text-white/55">Losing ends the streak, but arena medics heal your team free. No coin penalty, no trip home.</p>

                    </div>

                    <div className="mt-2 grid gap-2 sm:grid-cols-2">

                      {party.map((m: any, i: number) => beastCard(m, 'party', i))}

                    </div>

                    <p className="mt-3 text-xs font-bold text-white/60">Tap a card for details. Edit your team in the 📦 Beast Box (X).</p>

                  </>

                )}


                {panel === 'box' && (

                  <>

                    <p className="mt-0.5 text-xs font-bold text-white/70 sm:text-sm">Your team ({party.length}/{partyCap}) — tap a card for details, IVs, EVs, nature, held items and TM/HM.</p>

                    <div className="mt-2 grid gap-2 sm:grid-cols-2">

                      {party.map((m: any, i: number) => beastCard(m, 'party', i))}

                    </div>

                    <p className="mt-4 font-display text-lg font-extrabold">Stored beasts <span className="text-white/60">({(box || []).length})</span></p>

                    <p className="mt-0.5 text-sm font-bold text-white/70">Catches land here when your party is full.</p>

                    {(box || []).length === 0

                      ? <p className="mt-2 rounded-2xl border border-white/15 bg-black/25 px-4 py-3 text-sm font-bold text-white/60">Empty for now. Catch more beasts than your party can hold and they will wait here.</p>

                      : <>

                          <div className="mt-3 flex flex-wrap items-center gap-2">

                            <input value={boxQuery} onChange={(e) => setBoxQuery(e.target.value)} placeholder="Search name or type…"

                              aria-label="Search Beast Box" className="min-h-[40px] flex-1 rounded-full border border-white/25 bg-black/35 px-4 text-sm font-bold text-white placeholder:text-white/40" />

                            <select value={boxSort} onChange={(e) => setBoxSort(e.target.value as any)} aria-label="Sort Beast Box"

                              className="min-h-[40px] rounded-full border border-white/25 bg-black/35 px-3 text-sm font-bold text-white">

                              <option value="recent">Recent</option><option value="level">Level</option>

                              <option value="name">Name</option><option value="iv">Best IVs</option>

                            </select>

                            <button type="button" aria-pressed={boxShinyOnly} onClick={() => setBoxShinyOnly((v) => !v)}

                              className={`btn !min-h-[40px] text-sm ${boxShinyOnly ? 'btn-gold' : 'btn-soft'}`}>✨ Shiny</button>

                          </div>

                          <div className="mt-3 grid gap-3 sm:grid-cols-2">

                            {(box || []).map((m: any, i: number) => ({ m, i }))

                              .filter(({ m }: any) => (!boxShinyOnly || m.shiny) && (!boxQuery.trim() || speciesOf(m).name.toLowerCase().includes(boxQuery.trim().toLowerCase()) || speciesOf(m).type.toLowerCase().includes(boxQuery.trim().toLowerCase()) || (speciesOf(m).type2 || '').toLowerCase().includes(boxQuery.trim().toLowerCase())))

                              .sort((x: any, y: any) => boxSort === 'level' ? y.m.level - x.m.level : boxSort === 'name' ? speciesOf(x.m).name.localeCompare(speciesOf(y.m).name) : boxSort === 'iv' ? ivPercent(y.m) - ivPercent(x.m) : y.i - x.i)

                              .map(({ m, i }: any) => beastCard(m, 'box', i))}

                          </div>

                        </>}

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

                    {ITEM_LIST.every((i) => !(inventory[i.id] > 0)) && (

                      <p className="mt-3 rounded-2xl border border-white/15 bg-black/25 px-4 py-3 text-sm font-bold text-white/60">Your bag is empty — stock up at the shop.</p>

                    )}

                    {ITEM_CATEGORIES.map((cat) => {

                      const owned = ITEM_LIST.filter((i) => i.cat === cat.id && (inventory[i.id] || 0) > 0);

                      if (owned.length === 0) return null;

                      return (

                        <div key={cat.id} className="mt-3">

                          <h3 className="font-display text-base font-extrabold text-[#ffd54d]">

                            {cat.id === 'balls' ? '🎾' : cat.id === 'healing' ? '🧪' : cat.id === 'battle' ? '⚔️' : cat.id === 'tools' ? '🎣' : cat.id === 'tms' ? '💿' : cat.id === 'held' ? '🎒' : '💎'} {cat.label}

                          </h3>

                          {owned.length === 0 ? (

                            <p className="mt-1 text-sm font-bold text-white/50">None — stock up at the shop.</p>

                          ) : (

                            <div className="mt-2 grid gap-2">

                              {owned.map((item) => {

                                const usableOutside = item.cat === 'healing' || item.cat === 'boosts' || item.cat === 'tms' || item.cat === 'held';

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


                    <div className="mt-4 grid grid-cols-1 gap-2">

                      <button type="button" className="btn btn-gold" onClick={() => { setShopMsg(''); setPanel('shop'); }}>

                        <Store size={16} /> Open shop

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

                              ? 'border-[#ffd54d] bg-[#ffd54d] text-[#402c00]'

                              : 'border-white/30 bg-white/10 text-white hover:brightness-125'}`}

                          onClick={() => setShopTab(cat.id)}>

                          {cat.id === 'balls' ? '🎾 ' : cat.id === 'healing' ? '🧪 ' : cat.id === 'battle' ? '⚔️ ' : '💎 '}{cat.label}

                        </button>

                      ))}

                    </div>

                    <FloatingMsg msg={shopMsg} onClose={() => setShopMsg('')} />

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

                                {item.price} Beast Coins{item.sellable === false ? ' · no buy-back' : ` · sells for ${sellPriceOf(item)}`}

                              </p>

                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">

                              <div className="flex items-center gap-1 rounded-full border border-white/30 bg-black/35 px-1 py-1">

                                <button type="button" aria-label={`Decrease quantity of ${item.name}`}

                                  className="grid h-10 w-10 place-items-center rounded-full bg-white/15 font-black transition hover:brightness-150 active:scale-90"

                                  onClick={() => setQty(qty - 1)}>

                                  <Minus size={15} />

                                </button>

                                <span className="min-w-[2ch] text-center font-black tabular-nums" aria-label={`Quantity ${qty}`}>{qty}</span>

                                <button type="button" aria-label={`Increase quantity of ${item.name}`}

                                  className="grid h-10 w-10 place-items-center rounded-full bg-white/15 font-black transition hover:brightness-150 active:scale-90"

                                  onClick={() => setQty(qty + 1)}>

                                  <Plus size={15} />

                                </button>

                              </div>

                              {[1, 5, 10].map((n) => (

                                <button key={n} type="button" aria-label={`Set quantity of ${item.name} to ${n}`}

                                  className={`rounded-full px-2 py-1 text-[11px] font-black transition active:scale-95 ${qty === n ? 'bg-[#ffd54d] text-[#402c00]' : 'bg-white/15 text-white/80 hover:brightness-150'}`}

                                  onClick={() => setQty(n)}>

                                  ×{n}

                                </button>

                              ))}

                              <button type="button" className="btn btn-gold !min-h-[42px] !px-3.5"

                                style={cantAfford ? { opacity: 0.65 } : undefined}

                                aria-label={`Buy ${qty} ${item.name} for ${item.price * qty} Beast Coins`}

                                onClick={() => buyItem(item.id, qty)}>

                                Buy · {item.price * qty}

                              </button>

                              <button type="button" className="btn btn-soft !min-h-[42px] !px-3.5"

                                style={owned < qty || item.sellable === false ? { opacity: 0.65 } : undefined}

                                aria-label={`Sell ${qty} ${item.name} for ${sellPriceOf(item) * qty} Beast Coins`}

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

                      <canvas ref={bigmapRef} width={768} height={512} className="block h-auto w-full cursor-pointer" aria-label="World map. Tap to place a marker"

                        onClick={(e) => { const r = (e.currentTarget as HTMLCanvasElement).getBoundingClientRect(); setMapMarker({ x: Math.max(1, Math.min(MAP_W - 1, ((e.clientX - r.left) / r.width) * MAP_W)), y: Math.max(1, Math.min(MAP_H - 1, ((e.clientY - r.top) / r.height) * MAP_H)) }); }} />

                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">

                      <p className="text-sm font-bold text-white/85">📍 Tap anywhere on the map to place a marker. A gold dotted trail will guide you there by a walkable route (bridges and paths, not across water) in the world and on the minimap. It clears itself when you arrive.</p>

                      {mapMarker && <button type="button" className="btn btn-soft !min-h-[40px] text-sm" onClick={() => setMapMarker(null)}>Clear marker</button>}

                    </div>

                    <ul className="mt-3 grid gap-1.5 text-sm font-bold text-white/85 sm:grid-cols-2">

                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#d92c1a]" />Heal Centers — in every town</li>

                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#1668b8]" />Shops — both towns</li>

                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#2e3f8f]" />Summit Gym — far northeast</li>

                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#3d7a34]" />Dark green — tall grass encounters</li>

                      <li><span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#4aa8d9]" />Mirror Lake & river — cross by bridge</li>

                      <li><span className="mr-2 inline-block h-3 w-3 rounded-full bg-[#e63b2e]" />You are the red dot</li>

                      <li><span className="mr-1 font-black text-[#ffd54d]">+ ♥</span> Heal · <span className="font-black text-[#7ec8f7]">S</span> Shop · <span className="font-black text-[#b9c6ff]">G</span> Gym</li>

                      <li><span className="mr-1 font-black text-[#e63b2e]">✕</span> Your marked location, with gold trail</li>

                      <li><span className="mr-1 text-[#ffd54d]">★</span> Gold stars — {SHRINES.filter((s) => !s.dormant).length} active legendary shrine{SHRINES.filter((s) => !s.dormant).length === 1 ? '' : 's'} ({SHRINES.filter((s) => !s.dormant && flags[`shrine_discovered_${s.speciesId}`]).length}/{SHRINES.filter((s) => !s.dormant).length} discovered){SHRINES.some((s) => s.dormant) ? ' · gray stars are sealed ancient shrines' : ''}</li>

                    </ul>

                    <div className="mt-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3">

                      <p className="font-black">Wild spawn rates</p>

                      <p className="mt-1 text-sm font-bold text-white/85">

                        Spawn rates — Base {SPAWN_WEIGHTS.base}% · Stage 2 {SPAWN_WEIGHTS.stage2}% · Final form {SPAWN_WEIGHTS.final}% · Legendary 1%

                        where all three stages are eligible.

                      </p>

                      <p className="wrap-anywhere mt-1 text-sm font-bold text-[#7ec8f7]">

                        Here in {location}: {spawnStagePercents(location).map((e) => `${e.tier === 'base' ? 'Base' : e.tier === 'stage2' ? 'Stage 2' : 'Final form'} ~${e.percent.toFixed(1).replace(/\.0$/, '')}%`).join(' · ')}

                        {(LEGENDARY_RATES[location] ?? 0) > 0 ? ' · Legendary ~1%' : ''}

                      </p>

                      <p className="mt-1 text-sm font-bold text-white/70">

                        Base forms spawn everywhere, Stage 2 from Sunpetal Fields onward, final forms from Whisperwood Forest / Mirror Lake onward. Where a stage can't spawn, the remaining weights renormalize.

                      </p>

                      <p className="mt-1 text-sm font-bold text-[#ffd54d]">

                        ✨ Plus a 1 in 2,500 shiny chance on every wild encounter and shrine challenge, rolled independently.

                      </p>

                    </div>

                  </>

                )}


                {panel === 'dex' && (

                  <>

                    <p className="mt-1 text-sm font-bold text-white/70">

                      Seen {dex.seen.filter((id) => dexRegionIds.has(id)).length}/{dexRegionSpecies.length} · Caught {dex.caught.filter((id) => dexRegionIds.has(id)).length} · Evolved into {dex.evolved.filter((id) => dexRegionIds.has(id)).length}

                      {' '}· <span className="text-[#ffd54d]">✨ Shiny seen {dex.shinySeen.filter((id) => dexRegionIds.has(id)).length} · Shiny caught {dex.shinyCaught.filter((id) => dexRegionIds.has(id)).length}</span>

                    </p>

                    <div className="mt-3 grid gap-2">

                      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Filter by region">

                        {(['all', 'vale', 'astra'] as const).map((r) => {

                          const total = Object.values(SPECIES).filter((s) => dexInRegion(s, r)).length;

                          const caught = dex.caught.filter((id) => { const s = SPECIES[id]; return s && dexInRegion(s, r); }).length;

                          return (

                            <button key={r} type="button" aria-pressed={dexRegion === r} onClick={() => setDexRegion(r)}

                              className={`rounded-xl border px-2 py-2 text-[12px] font-black leading-tight ${dexRegion === r ? 'border-[#3fd9c9] bg-[#3fd9c9]/85 text-[#04302b]' : 'border-white/25 bg-white/10 text-white/75'}`}>

                              {r === 'all' ? 'All regions' : r === 'vale' ? 'Vale' : 'Astra Reach'}

                              <span className="block text-[10px] font-bold opacity-75">{caught}/{total} caught</span>

                            </button>

                          );

                        })}

                      </div>

                      <input value={dexQuery} onChange={(e) => setDexQuery(e.target.value)} placeholder="🔍 Search by name…"

                        aria-label="Search Beast Dex by name"

                        className="w-full rounded-xl border border-white/25 bg-black/35 px-3 py-2.5 font-bold text-white placeholder:text-white/45" />

                      <div className="flex flex-wrap gap-1.5">

                        {(['all', 'caught', 'seen', 'unseen', 'shiny'] as const).map((f) => (

                          <button key={f} type="button" aria-pressed={dexFilter === f} onClick={() => setDexFilter(f)}

                            className={`rounded-full border px-3 py-1.5 text-[12px] font-black capitalize ${dexFilter === f ? 'border-[#ffd54d] bg-[#ffd54d]/85 text-[#402c00]' : 'border-white/25 bg-white/10 text-white/75'}`}>{f}</button>

                        ))}

                        <select value={dexType} onChange={(e) => setDexType(e.target.value)} aria-label="Filter by type"

                          className="rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-[12px] font-black text-white">

                          <option value="all">All types</option>

                          {[...new Set(Object.values(SPECIES).flatMap((s) => [s.type, s.type2].filter(Boolean)))].sort().map((t) => <option key={t as string} value={t as string}>{t as string}</option>)}

                        </select>

                      </div>

                    </div>

                    {([

                      ['', Object.values(SPECIES).filter((s) => !s.legendary)],

                      [`★ Legendaries (${Object.values(SPECIES).filter((s) => s.legendary && dexRegionIds.has(s.id) && dex.caught.includes(s.id)).length}/${Object.values(SPECIES).filter((s) => s.legendary && dexRegionIds.has(s.id)).length} caught)`,

                        Object.values(SPECIES).filter((s) => s.legendary)],

                    ] as [string, Species[]][])

                      .map(([sectionTitle, list]) => [sectionTitle, list.filter((s) =>

                        (!dexQuery.trim() || (dex.seen.includes(s.id) && s.name.toLowerCase().includes(dexQuery.trim().toLowerCase()))) &&

                        dexInRegion(s, dexRegion) &&

                        (dexType === 'all' || s.type === dexType || s.type2 === dexType) &&

                        (dexFilter === 'all' || (dexFilter === 'caught' && dex.caught.includes(s.id)) || (dexFilter === 'seen' && dex.seen.includes(s.id) && !dex.caught.includes(s.id)) || (dexFilter === 'unseen' && !dex.seen.includes(s.id)) || (dexFilter === 'shiny' && dex.shinySeen.includes(s.id))))] as [string, Species[]])

                      .filter(([, list]) => list.length > 0)

                      .map(([sectionTitle, list]) => (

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

                        const showShiny = seen && dexShinyIds.includes(s.id); /* shiny colour preview before finding one */

                        return (

                          <article key={s.id} className={`rounded-2xl border bg-white/10 px-3 py-3 text-center ${s.legendary || shinyCaught ? 'border-2 border-[#ffd54d]/80 shadow-[0_0_12px_rgba(255,213,77,.35)]' : 'border-white/20'}`}>

                            <div className="relative flex justify-center">

                              <MonsterSprite species={s} silhouette={!seen} shiny={showShiny}

                                scale={Math.min(1.2, s.scale ?? 1)} className="h-20 w-20" />

                              {showShiny && <ShinySparkles />}

                              {shinySeen && (

                                <span aria-label="Shiny seen" title="Shiny seen"

                                  className="absolute right-0 top-0 grid h-6 w-6 place-items-center rounded-full border border-white bg-[#ffd54d] text-[13px] font-black text-[#402c00] shadow-[0_0_8px_rgba(255,213,77,.8)]">★</span>

                              )}

                            </div>

                            <p className="wrap-anywhere mt-1 font-black leading-tight">{seen ? s.name : '???'}{caught && s.legendary ? ' ✓' : ''}{shinySeen ? ' ★' : ''}</p>

                            {seen && (

                              <button type="button"

                                className="mt-1.5 rounded-full border border-[#ffd54d]/80 bg-black/35 px-2.5 py-1 text-[11px] font-black text-[#ffd54d] transition hover:brightness-150 active:scale-95"

                                aria-pressed={showShiny}

                                onClick={() => setDexShinyIds((ids) => ids.includes(s.id) ? ids.filter((id) => id !== s.id) : [...ids, s.id])}>

                                {showShiny ? 'View normal' : shinySeen ? '✨ View shiny' : '✨ Preview shiny'}

                              </button>

                            )}

                            {seen && (

                              <button type="button"

                                className="ml-1.5 mt-1.5 rounded-full border border-[#3fd9c9]/80 bg-black/35 px-2.5 py-1 text-[11px] font-black text-[#8ff5e8] transition hover:brightness-150 active:scale-95"

                                aria-label={`Track nearest wild ${s.name} spawn`}

                                onClick={() => {

                                  const spot = nearestSpawnPoint(s.id, posRef.current);

                                  if (spot) { setMapMarker({ x: spot.x, y: spot.y }); setPanel(null); showNotice(`📍 Tracking ${s.name} — nearest spawn: ${spot.zone}`); }

                                  else {

                                    const regions = speciesSpawnRegions(s.id);

                                    const other = regions.find((r) => r !== activeRegionId);

                                    showNotice(other

                                      ? `${s.name} spawns in ${REGION_NAMES[other]}, not ${REGION_NAMES[activeRegionId]}.`

                                      : `${s.name} has no wild spawn — it is obtained by evolution.`);

                                  }

                                }}>

                                📍 Track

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



                {panel === 'trade' && (() => {

                  const offer = tradeOffers.find((o) => o.id === tradePick);

                  const mine = party.find((m: any) => m.uid === tradeMine);

                  const offerVal = offer ? tradeValue(offer.speciesId, offer.level, offer.shiny) : 0;

                  const mySpecies = mine ? speciesOf(mine) : null;

                  const wantBonus = offer && mySpecies && (mySpecies.type === offer.wantType || mySpecies.type2 === offer.wantType) ? 1.25 : 1;

                  const myVal = mine ? Math.round(tradeValue(mine.speciesId, mine.level, mine.shiny) * wantBonus) : 0;

                  const ratio = offerVal ? myVal / offerVal : 0;

                  const acceptChance = ratio >= 0.88 ? 1 : ratio >= 0.7 ? 0.05 + ((ratio - 0.7) / 0.18) * 0.35 : 0;

                  const verdict = !mine ? '' : ratio >= 1.15 ? 'Generous offer — they will love this' : ratio >= 0.88 ? 'Fair trade — guaranteed' : ratio >= 0.7 ? `A bit light — ${Math.round(acceptChance * 100)}% chance they accept` : 'Lowball — expect a no';

                  const propose = () => {

                    if (!offer || !mine) return;

                    if ((mine.shiny || mySpecies?.legendary) && !tradeConfirm) { setTradeConfirm(true); setTradeMsg(`⚠️ You are offering a ${mine.shiny ? 'SHINY ' : ''}${mySpecies?.legendary ? 'LEGENDARY ' : ''}${mySpecies?.name}. Tap Propose again to confirm.`); return; }

                    setTradeConfirm(false);

                    if (Math.random() < acceptChance) {

                      const received = { uid: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, speciesId: offer.speciesId, level: offer.level, xp: 0, hp: 0, shiny: offer.shiny || undefined };

                      received.hp = maxHp(received as any);

                      setParty((p: any[]) => p.map((m) => m.uid === mine.uid ? received : m));

                      markDex?.('caught', [offer.speciesId], !!offer.shiny);

                      bumpCounters?.({ trades: 1 }); scheduleSaveSoon?.();

                      setChat?.((c: any[]) => [...c.slice(-28),

                        { channel: 'World', color: '#7ee2c0', from: offer.trainer, text: `traded my ${SPECIES[offer.speciesId].name} to ${trainerName || 'a trainer'} for their ${mySpecies?.name}. Pleasure doing business 🤝` }]);

                      setTradeMsg(`✅ Trade complete! ${mySpecies?.name} went to ${offer.trainer}, and their ${offer.shiny ? '✨ SHINY ' : ''}${SPECIES[offer.speciesId].name} Lv${offer.level} joined your party.`);

                      setTradeOffers((os) => os.filter((o) => o.id !== offer.id));

                      setTradePick(null); setTradeMine(null);

                    } else {

                      const left = offer.patience - 1;

                      if (left <= 0) { setTradeOffers((os) => os.filter((o) => o.id !== offer.id)); setTradePick(null); setTradeMsg(`❌ ${offer.trainer} walked away. That offer is gone.`); }

                      else { setTradeOffers((os) => os.map((o) => o.id === offer.id ? { ...o, patience: left } : o));

                        setTradeMsg(`❌ ${offer.trainer}: "That's not enough for my ${SPECIES[offer.speciesId].name}. ${wantBonus > 1 ? 'Love the type though!' : `I really want a ${offer.wantType} type.`}" (${left} ${left === 1 ? 'chance' : 'chances'} left)`); }

                    }

                  };

                  return (

                    <>

                      <div className="mt-2 flex gap-2">

                        <button type="button" className={`btn !min-h-[40px] flex-1 text-sm ${tradeTab === 'trainers' ? 'btn-gold' : 'btn-soft'}`} onClick={() => setTradeTab('trainers')}>🤖 Trainers</button>

                        <button type="button" className={`btn !min-h-[40px] flex-1 text-sm ${tradeTab === 'players' ? 'btn-gold' : 'btn-soft'}`} onClick={() => setTradeTab('players')}>👥 Real players{myListings.some((r) => r.status === 'accepted') ? ' 🔔' : ''}</button>

                      </div>

                      {tradeTab === 'players' ? (

                        <>

                          <p className="mt-2 text-sm font-bold text-white/70">List a beast and it is held in the listing. Another player swaps one of theirs for it, then you claim theirs here. First to accept wins.</p>

                          <div className="mt-2 flex items-center gap-2">

                            <button type="button" className="btn btn-soft !min-h-[40px] text-xs" disabled={playerBusy} onClick={() => void loadPlayerTrades()}>↻ Refresh listings</button>

                            {playerBusy && <span className="text-xs font-bold text-white/60">Working…</span>}

                          </div>

                          <FloatingMsg msg={playerMsg} onClose={() => setPlayerMsg('')} />

                          {myListings.length > 0 && (

                            <div className="mt-3 grid gap-2">

                              <p className="font-display font-extrabold text-[#ffd54d]">Your listings</p>

                              {myListings.map((r) => { const s = SPECIES[cleanMon(r.offer).speciesId]; const c = r.counter ? SPECIES[cleanMon(r.counter).speciesId] : null; return (

                                <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#ffd54d]/50 bg-black/35 px-3 py-2.5">

                                  {s && <MonsterSprite species={s} shiny={!!r.offer.shiny} className="h-12 w-12" />}

                                  <p className="min-w-0 flex-1 text-sm font-bold">{s?.name} Lv{r.offer.level}{r.offer.shiny ? ' ★' : ''} · {r.status === 'open' ? 'waiting for a player…' : `${r.to_name || 'A player'} accepted with ${c?.name} Lv${r.counter.level}${r.counter.shiny ? ' ★' : ''}`}</p>

                                  {r.status === 'open'

                                    ? <button type="button" className="btn btn-soft !min-h-[40px] text-xs" disabled={playerBusy} onClick={() => void cancelListing(r)}>Cancel &amp; take back</button>

                                    : <button type="button" className="btn btn-gold !min-h-[40px] text-xs" disabled={playerBusy} onClick={() => void claimListing(r)}>🎁 Claim {c?.name}</button>}

                                </div> ); })}

                            </div>

                          )}

                          <div className="mt-3 rounded-2xl border border-white/20 bg-white/10 px-3 py-3">

                            <p className="font-display font-extrabold">List one of yours</p>

                            <div className="mt-2 flex flex-wrap gap-2">

                              {party.map((m: any) => { const s = speciesOf(m); return (

                                <button key={m.uid} type="button" disabled={party.length < 2} onClick={() => setListPick(m.uid)}

                                  className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-black transition active:scale-95 ${listPick === m.uid ? 'border-[#ffd54d] bg-[#ffd54d]/20 text-[#ffd54d]' : 'border-white/25 bg-white/10'}`}>

                                  <MonsterSprite species={s} shiny={!!m.shiny} className="h-8 w-8" />{s.name} Lv{m.level}{m.shiny ? ' ★' : ''}

                                </button> ); })}

                            </div>

                            <button type="button" className="btn btn-gold mt-3 w-full" disabled={!listPick || party.length < 2 || playerBusy} onClick={() => void createListing()}>📋 Post listing</button>

                          </div>

                          <p className="mt-4 font-display font-extrabold text-[#7ee2c0]">Player listings</p>

                          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">

                            {playerListings.map((r) => { const s = SPECIES[cleanMon(r.offer).speciesId]; if (!s) return null; return (

                              <button key={r.id} type="button" onClick={() => { setAcceptPick(r.id); setAcceptMine(null); }}

                                className={`rounded-2xl border px-3 py-3 text-left transition active:scale-[.98] ${acceptPick === r.id ? 'border-2 border-[#7ee2c0] bg-[#7ee2c0]/15' : 'border-white/20 bg-white/10'}`}>

                                <div className="flex items-center gap-3">

                                  <div className="relative shrink-0"><MonsterSprite species={s} shiny={!!r.offer.shiny} className="h-16 w-16" />{r.offer.shiny && <ShinySparkles />}</div>

                                  <div className="min-w-0">

                                    <p className="font-black">{s.name} <span className="text-white/60">Lv {r.offer.level}</span>{r.offer.shiny && <> <ShinyBadge className="ml-1" /></>}</p>

                                    <span className="flex flex-wrap gap-1"><TypeChip type={s.type} type2={s.type2} /></span>

                                    <p className="mt-0.5 text-xs font-bold text-white/60">{stageLabel(s)} · from <span className="text-[#7ee2c0]">{r.from_name}</span></p>

                                  </div>

                                </div>

                              </button> ); })}

                            {playerListings.length === 0 && <p className="text-sm font-bold text-white/60">No player listings yet. Post the first one!</p>}

                          </div>

                          {acceptPick && playerListings.some((r) => r.id === acceptPick) && (

                            <div className="mt-4 rounded-2xl border-2 border-[#7ee2c0]/60 bg-black/35 px-4 py-3">

                              <p className="font-display text-lg font-extrabold">Swap one of yours for it:</p>

                              <div className="mt-2 flex flex-wrap gap-2">

                                {party.map((m: any) => { const s = speciesOf(m); return (

                                  <button key={m.uid} type="button" disabled={party.length < 2} onClick={() => setAcceptMine(m.uid)}

                                    className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-black transition active:scale-95 ${acceptMine === m.uid ? 'border-[#ffd54d] bg-[#ffd54d]/20 text-[#ffd54d]' : 'border-white/25 bg-white/10'}`}>

                                    <MonsterSprite species={s} shiny={!!m.shiny} className="h-8 w-8" />{s.name} Lv{m.level}{m.shiny ? ' ★' : ''}

                                  </button> ); })}

                              </div>

                              <button type="button" className="btn btn-gold mt-3 w-full" disabled={!acceptMine || party.length < 2 || playerBusy}

                                onClick={() => { const row = playerListings.find((r) => r.id === acceptPick); if (row) void acceptListing(row); }}>🔁 Confirm swap</button>

                            </div>

                          )}

                        </>

                      ) : (

                        <>

                      <p className="mt-2 text-sm font-bold text-white/70">Trainers post beasts for trade. Pick an offer, choose one of yours, and propose the swap. Matching their wanted type counts for extra. New offers every hour.</p>

                      <div className="mt-2 flex items-center gap-2">

                        <span className="rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-black text-[#7ee2c0]">Trades completed: {counters?.trades || 0}</span>

                        <button type="button" className="btn btn-soft !min-h-[40px] text-xs" disabled={tradeRefreshes >= tradeRefreshLimit}

                          onClick={() => { const used = tradeRefreshes + 1; setTradeRefreshes(used);

                            try { localStorage.setItem('beast-rpg-trade-refresh', JSON.stringify({ day: new Date().toDateString(), count: used })); } catch {}

                            const s = tradeSeed + 1000 + used; setTradeOffers(makeOffers(s)); setTradePick(null);

                            setTradeMsg(`Fresh offers posted! ${tradeRefreshLimit - used} refresh${tradeRefreshLimit - used === 1 ? '' : 'es'} left today.`); }}>

                          ↻ Refresh offers ({Math.max(0, tradeRefreshLimit - tradeRefreshes)}/{tradeRefreshLimit} left today)</button>

                      </div>

                      <FloatingMsg msg={tradeMsg} onClose={() => setTradeMsg('')} />

                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">

                        {tradeOffers.map((o) => { const s = SPECIES[o.speciesId]; return (

                          <button key={o.id} type="button" onClick={() => { setTradePick(o.id); setTradeConfirm(false); }}

                            className={`rounded-2xl border px-3 py-3 text-left transition active:scale-[.98] ${tradePick === o.id ? 'border-2 border-[#7ee2c0] bg-[#7ee2c0]/15' : 'border-white/20 bg-white/10'}`}>

                            <div className="flex items-center gap-3">

                              <div className="relative shrink-0">

                                <MonsterSprite species={s} shiny={o.shiny} className="h-16 w-16" />

                                {o.shiny && <ShinySparkles />}

                              </div>

                              <div className="min-w-0">

                                <p className="font-black">{s.name} <span className="text-white/60">Lv {o.level}</span>{o.shiny && <> <ShinyBadge className="ml-1" /></>}</p>

                                <span className="flex flex-wrap gap-1"><TypeChip type={s.type} type2={s.type2} /></span>

                                <p className="mt-0.5 text-xs font-bold text-white/60">{stageLabel(s)} · from <span className="text-[#7ee2c0]">{o.trainer}</span></p>

                                <p className="text-xs font-bold text-white/75">Wants: <span className="text-[#ffd54d]">{o.wantType} type</span> · “{o.note}”</p>

                              </div>

                            </div>

                          </button> ); })}

                        {tradeOffers.length === 0 && <p className="text-sm font-bold text-white/60">No offers left. Refresh for fresh ones.</p>}

                      </div>

                      {offer && (

                        <div className="mt-4 rounded-2xl border-2 border-[#7ee2c0]/60 bg-black/35 px-4 py-3">

                          <p className="font-display text-lg font-extrabold">Offer {offer.trainer} one of yours for their {SPECIES[offer.speciesId].name} Lv{offer.level}:</p>

                          <div className="mt-2 flex flex-wrap gap-2">

                            {party.map((m: any) => { const s = speciesOf(m); return (

                              <button key={m.uid} type="button" disabled={party.length < 2} onClick={() => { setTradeMine(m.uid); setTradeConfirm(false); }}

                                className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-black transition active:scale-95 ${tradeMine === m.uid ? 'border-[#ffd54d] bg-[#ffd54d]/20 text-[#ffd54d]' : 'border-white/25 bg-white/10'}`}>

                                <MonsterSprite species={s} shiny={!!m.shiny} className="h-8 w-8" />

                                {s.name} Lv{m.level}{m.shiny ? ' ★' : ''}{(s.type === offer.wantType || s.type2 === offer.wantType) ? ' 💛' : ''}

                              </button> ); })}

                          </div>

                          {party.length < 2 && <p className="mt-2 text-xs font-bold text-[#ffb199]">You need at least 2 beasts to trade — you cannot trade away your only one.</p>}

                          {mine && (

                            <>

                              <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/15">

                                <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, ratio * 80)}%`, background: ratio >= 0.88 ? '#7ee2c0' : ratio >= 0.7 ? '#ffd54d' : '#ff8a70' }} />

                              </div>

                              <p className="mt-1 text-xs font-black text-white/75">{verdict}{wantBonus > 1 ? ` · 💛 ${offer.wantType} type match bonus` : ''}</p>

                            </>

                          )}

                          <button type="button" className="btn btn-gold mt-3 w-full" disabled={!mine || party.length < 2} onClick={propose}>

                            🔁 {tradeConfirm ? 'Tap again to confirm trade' : 'Propose trade'}

                          </button>

                        </div>

                      )}

                        </>

                      )}

                    </>

                  );

                })()}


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

                      <h3 className="font-display text-base font-extrabold">👑 Premium avatars</h3>

                      <p className="mt-0.5 text-sm font-semibold text-white/65">Realistic premium figures in designer outfits. Unlock in the Gem Store, then equip here.</p>

                      <div className="mt-2.5 grid grid-cols-3 gap-2.5">

                        {COSMETICS.filter((c) => ['charAurum', 'charCrimson', 'charAzure'].includes(c.id)).map((c) => {

                          const owned = (cosmeticsOwned || []).includes(c.id);

                          const active = cosmeticsEquipped?.character === c.id;

                          return (

                            <button key={c.id} type="button" aria-pressed={active}

                              onClick={() => { if (owned) toggleEquip(c); else { setPanel(null); setStoreTab('cosmetics'); openStore(); } }}

                              className={`rounded-2xl border-2 px-2 py-3 text-center transition active:scale-[.98] ${active ? 'border-[#ffd54d] bg-[#ffd54d]/15' : 'border-white/20 bg-white/10 hover:bg-white/15'}`}>

                              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-4xl" style={{ background: `radial-gradient(circle at 50% 35%, ${c.color}55, transparent 70%)` }}>{c.emoji}</span>

                              <span className="mt-1 block text-sm font-black leading-tight text-white">{c.name}{active && <span className="text-[#ffd54d]"> ✓</span>}</span>

                              <span className="mt-1 block text-xs font-black text-[#8ff5e8]">{owned ? (active ? 'Equipped' : 'Tap to equip') : `🔒 💎 ${c.price.toLocaleString()}`}</span>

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

                    <section>

                      <h3 className="font-display text-base font-extrabold">Graphics</h3>

                      <p className="mt-0.5 text-sm font-semibold text-white/65">Auto adjusts to your device as you play. Pick a level to lock it in. Applies straight away and is remembered on this device.</p>

                      <div className="mt-2.5 grid grid-cols-5 gap-2">

                        {([['auto', 'Auto'], ['low', 'Low'], ['mid', 'Mid'], ['high', 'High'], ['ultra', 'Ultra']] as const).map(([id, label]) => {

                          const active = gfxMode === id;

                          return (

                            <button key={id} type="button" aria-pressed={active}

                              onClick={() => { setGfxMode(id); try { localStorage.setItem('bv-gfx-mode', id); } catch { /* noop */ } window.dispatchEvent(new CustomEvent('bv-gfx-mode', { detail: id })); }}

                              className={`rounded-2xl border-2 px-2 py-3 text-center text-sm font-black transition active:scale-[.98] ${active ? 'border-[#ffd54d] bg-[#ffd54d]/15 text-white' : 'border-white/20 bg-white/10 text-white/75 hover:bg-white/15'}`}>

                              {label}{active && <span className="block text-[#ffd54d]">✓</span>}

                            </button>

                          );

                        })}

                      </div>

                    </section>

                    <section>

                      <h3 className="font-display text-base font-extrabold">Account</h3>

                      <p className="mt-0.5 text-sm font-semibold text-white/65">Autosave is on. Save manually or switch trainer here.</p>

                      <div className="mt-2.5 grid grid-cols-2 gap-2">

                        <button type="button" className="btn btn-teal" onClick={() => void saveGame()}><Save size={16} /> Save now</button>

                        <button type="button" className={`btn ${logoutArmed ? 'btn-primary' : 'btn-soft'}`} onClick={() => void logout()}>

                          <LogOut size={16} /> {logoutArmed ? 'Log out anyway?' : 'Log out / switch trainer'}

                        </button>

                      </div>

                    </section>

                  </div>

                )}

                {panel === 'help' && (

                  <ul className="mt-3 grid gap-2 text-[15px] font-semibold text-white/85">

                    <li><strong className="text-white">Move:</strong> WASD / arrow keys (8 directions), or drag the joystick. One seamless world — the camera follows you everywhere.</li>

                    <li><strong className="text-white">Interact:</strong> E key or tap the prompt near people, signs, and building doors.</li>

                    <li><strong className="text-white">Catch:</strong> tall grass in every area hides different monsters (levels rise further from town); weaken them, then ITEMS → Beast Ball.</li>

                    <li><strong className="text-white">Heal & shop:</strong> red/blue-roofed buildings in every town (none in Sunpetal Fields or Pebblebrook Crossing) — or open the shop any time from the hotbar store button. The shop has Balls, Healing, Battle, Evolution/Boosts, Tools, TMs & HMs, and Held Items tabs, quantity controls, and buys items back at half price.</li>

                    <li><strong className="text-white">Items:</strong> Grand/Ultra/type-boost balls catch better (the 12,000-coin Crown Ball never fails). Tonics, revives, and full heals work from the inventory (B) with a party picker, or in battle via ITEMS. Battle charms raise Attack/Defense/Speed-evasion/accuracy for one battle and stack 3×; Focus Tea restores PP and a Smoke Pellet guarantees escape from wild monsters. Beast XP Candy, Level-Up Bonbons, XP Incense, and the Beast Evolution Stone (instant evolution, refunded if you cancel) live in Evolution/Boosts.</li>

                    <li><strong className="text-white">Gyms:</strong> 8 badge gyms in order, each unlocking the next region — Sylva in Verdant Hollow, Marina in Mirrorport, Volta in Stormreach, Marisol at the Summit, Vesper in Crystalford, Pyra in Emberfall Basin, Nami in Coral Bay, and the Dune Badge in Dunehaven. Leaders run from about Lv13 up to the low 60s.</li>

                    <li><strong className="text-white">Evolution:</strong> starters evolve at Lv16 and Lv36; other monsters once at Lv18–28 (see the party screen). Press B or Cancel during the animation to stop it until the next level-up. Evolved forms are bigger, stronger, may gain a second type, and learn a new move.</li>

                    <li><strong className="text-white">Spawn rates:</strong> each wild encounter rolls its stage first by weight — Base 60%, Stage 2 / evolved 30%, Final form 9%, Legendary 1% — then picks a habitat-matched species from that stage's pool. Base forms spawn everywhere, Stage 2 from Sunpetal Fields onward, and final forms from Whisperwood Forest / Mirror Lake onward (levels scaled to the area, from about Lv20 in the mid areas to Lv58–62 in Dunehaven); where a stage can't spawn, the remaining weights renormalize (e.g. Base + Stage 2 only = 66.7% / 33.3%, and Bramblevale Town is Base only). Evolved and final forms are harder to catch, so weaken them first. Sparkling roamers in the grass show their name and level — walk into one to battle it.</li>

                    <li><strong className="text-white">Legends:</strong> 14 legendaries in all. A golden phoenix rarely appears in the Cinder Hills and a deep-sea leviathan at Mirror Lake. Eight more sleep at Vale shrines marked with gold stars on the map (Lv45-55 boss battles) — examine a shrine to challenge one. Each shrine legendary can be caught only once; faint it or lose and it returns after you heal. They also have a 0.5% chance to roam their habitat grass. The Astra Reach adds 4 more: Aurorath, Eclipsara, Astralsteed, and Citadarch at the Citadel after the Archon. Bring Ultra Balls (800 Beast Coins) and weaken them first — running rarely works.</li>

                    <li><strong className="text-white">✨ Shiny beasts:</strong> every wild encounter — base, evolved, final form, even a shrine legendary when you challenge it — has a 1 in 2,500 (0.04%) chance to be shiny, or 1 in 250 with a Shiny Charm active, rolled independently after the species/stage roll. Shinies wear alternate colors with animated sparkles (a shiny roamer sparkles in the grass, so keep your eyes open). They have the same stats and the same catch rate — no penalty — and stay shiny in your party, as your follower, and through evolution. The Beast Dex tracks shiny seen/caught per species and unlocks a shiny sprite view.</li>

                    <li><strong className="text-white">🏟️ Champion Arena &amp; gym rematches:</strong> after earning a badge, revisit that gym to rematch the leader with a team about 20 levels stronger, repeatable for Beast Coins. The Champion Arena in your party screen is an endless streak mode vs final-form teams that scale +3 levels per win.</li>

                    <li><strong className="text-white">📦 Beast Box:</strong> open it from the hotbar (X key). Catches, trade claims and premium pets land there when your party is full. Edit your team there: add stored beasts to your party, swap your lead, send party members to the box, search and sort your collection. Tap any beast card, in Party or Box, to expand IVs, EVs, nature, ability, moves, and to use held items and TM/HM on it.</li>

                    <li><strong className="text-white">Party order &amp; battle speed:</strong> reorder your party with ↑ ↓ or ★ Lead in the Beast Box, sort by level in one tap from the party screen, and toggle 1×/2× battle animation speed with the button in the top corner of any battle.</li>

                    <li><strong className="text-white">Trainer profile &amp; autosave:</strong> your profile autosaves a few seconds after catches, battles, evolution, purchases, healing, and zone changes, and periodically while you explore — watch for “Saved ✓” under your portrait. Profiles are saved slots on this shared link with no password, so anyone with the link can open any profile. Log out from the round menu buttons (or the bag) to switch trainers; guest progress is not saved.</li>

                    <li><strong className="text-white">📍 Map marker &amp; trail:</strong> open the map and tap anywhere to drop a marker. A gold dotted trail guides you there in the world and on the minimap, with a light beacon at the destination. It clears when you arrive, or tap the marker chip to clear it early. Pin a quest with 📌 in the tracker to keep it on your HUD.</li>

                    <li><strong className="text-white">📅 Daily Quests &amp; 🏆 Achievements:</strong> open the quest tracker (scroll button) and use its Quests | Daily | Awards tabs. Three daily quests rotate at midnight (your local time) — the same set for every trainer — paying Beast Coins or gems, with a +25 gem bonus chest for claiming all three. Achievements are permanent one-time milestones (catches, Beast Dex, evolutions, trainers, shrines, shinies, legendaries, levels, lifetime Beast Coins) paying Beast Coins and bigger gem rewards. A red badge on the scroll button counts rewards waiting to be claimed; claiming is one-time and autosaves to your profile (guests: progress is not saved).</li>

                    <li><strong className="text-white">Hotbar:</strong> B inventory · store button shop · P party · M map · K Beast Dex. Save now or log out from the round menu buttons.</li>

                    <li><strong className="text-white">Save ID:</strong> <span className="select-all break-all">{saveId || 'guest (no save ID)'}</span></li>

                    <li><strong className="text-white">💎 Gem Store:</strong> the gold GEM STORE button under your portrait (or G key) opens a shop — Beast Gems, cosmetics, boosts, and special bundles with Stripe checkout. Payments are currently in test mode, so no real money is taken; use Stripe test card details only until public launch.</li>

                  </ul>

                )}


                {status && <p className="wrap-anywhere mt-3 text-sm font-black text-[#7ee2c0]" aria-live="polite">{status}</p>}

                </div>

              </section>

            </div>

          </div>

        )}

    </>

  );

}


export function TitleScreens(ctx: Record<string, any>) {

  const { authBusy, authEmail, authFlow, authPassword, chooseStarter, confirmCreateName, createNameError, creatingProfile, deleteConfirmText, deleteError, deleteProfile, deleteTarget, filteredProfiles, guestMode, guestRef, handleAuth, handleForgotPassword, handleResetPassword, nameAvailability, recoveryPassword, setRecoveryPassword, recoveryConfirm, setRecoveryConfirm, handleSignOutAccount, loadProfiles, loadingSave, loginProfile, newTrainerName, openProfile, pendingTrainerName, playGuest, profiles, profilesError, renameError, renameTarget, renameText, sbUser, searchQuery, setAuthEmail, setAuthFlow, setAuthPassword, setDeleteConfirmText, setDeleteError, setDeleteTarget, setGuestMode, setNewTrainerName, setRenameError, setRenameTarget, setRenameText, setSearchQuery, setStatus, status, submitRename } = ctx;

  return (

    <>

      <div className="min-h-dvh overflow-x-clip">

        <div className="mx-auto w-full max-w-6xl px-3 pb-10 pt-5 sm:px-5">

          <p className="font-display text-sm font-bold tracking-[0.3em] text-white drop-shadow">BEASTRPG</p>

          <h1 className="font-display mt-1 text-[clamp(1.7rem,5vw,2.8rem)] font-extrabold leading-tight text-white drop-shadow-[0_3px_0_rgba(20,70,110,.45)]">

            {loadingSave ? 'Connecting to Bramblevale...'

              : authFlow === 'create' ? 'Create your trainer account'

              : authFlow === 'starter' ? 'Choose your first partner'

              : authFlow === 'forgot' ? 'Forgot your password?'

              : authFlow === 'reset' ? 'Set a new password'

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

                  {authFlow === 'reset'

                    ? 'Choose a new password for your account.'

                    : authFlow === 'forgot'

                    ? 'Enter your trainer username or the email on your account and we will send a reset link to that email.'

                    : sbUser

                    ? `Signed in as ${sbUser.email || 'your account'}. Your trainer autosaves to the cloud, so you can play on any device.`

                    : 'Log in with your email and password. Your trainer and progress are saved to your account in the cloud.'}

                </p>

                {sbUser && authFlow !== 'reset' && (

                  <button type="button" className="btn btn-soft mt-3 !min-h-[40px] text-sm" onClick={() => void handleSignOutAccount()}>

                    Sign out

                  </button>

                )}

                {profilesError && (

                  <div className="mt-4 rounded-2xl border border-[#ffb199]/60 bg-[#e63b2e]/20 px-4 py-3">

                    <p className="wrap-anywhere text-sm font-bold text-[#ffd9d2]">{profilesError}</p>

                    <div className="mt-2.5 flex flex-wrap gap-2">

                      <button type="button" className="btn btn-teal !min-h-[40px]" onClick={() => void loadProfiles(true)}>

                        <RefreshCw size={16} /> Retry

                      </button>

                      <button type="button" className="btn btn-soft !min-h-[40px]" onClick={playGuest}>

                        <Play size={16} /> Play offline (not saved)

                      </button>

                    </div>

                  </div>

                )}

{authFlow === 'reset' ? (

                  <div className="mt-4">

                    <label htmlFor="reset-password" className="font-display text-lg font-bold">New password</label>

                    <input id="reset-password" type="password" value={recoveryPassword} autoComplete="new-password"

                      onChange={(e) => { setRecoveryPassword(e.target.value); setStatus(''); }}

                      placeholder="At least 6 characters"

                      className="mt-2 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />

                    <label htmlFor="reset-confirm" className="font-display mt-4 block text-lg font-bold">Confirm new password</label>

                    <input id="reset-confirm" type="password" value={recoveryConfirm} autoComplete="new-password"

                      onChange={(e) => { setRecoveryConfirm(e.target.value); setStatus(''); }}

                      onKeyDown={(e) => { if ((e.key || '') === 'Enter' && !authBusy) void handleResetPassword(); }}

                      placeholder="Type it again"

                      className="mt-2 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />

                    {status && <p className="wrap-anywhere mt-2 text-sm font-black text-[#ffb199]" aria-live="polite">{status}</p>}

                    <div className="mt-4 flex flex-wrap gap-2">

                      <button type="button" className="btn btn-primary" disabled={authBusy} onClick={() => void handleResetPassword()}>

                        <Play size={18} /> {authBusy ? 'Please wait...' : 'Save new password'}

                      </button>

                    </div>

                  </div>

                ) : !sbUser ? (

                  <div className="mt-4">

                    <label htmlFor="auth-email" className="font-display text-lg font-bold">Username or email</label>

                    <input id="auth-email" type="text" value={authEmail} autoComplete="username"

                      onChange={(e) => { setAuthEmail(e.target.value); setStatus(''); }} onInput={(e) => setAuthEmail((e.target as HTMLInputElement).value)}

                      placeholder="Trainer username or you@example.com"

                      className="mt-2 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />

                    {authFlow !== 'forgot' && (<>

                    <label htmlFor="auth-password" className="font-display mt-4 block text-lg font-bold">Password</label>

                    <input id="auth-password" type="password" value={authPassword} autoComplete="current-password"

                      onChange={(e) => { setAuthPassword(e.target.value); setStatus(''); }} onInput={(e) => setAuthPassword((e.target as HTMLInputElement).value)}

                      onKeyDown={(e) => { if ((e.key || '') === 'Enter' && !authBusy) void handleAuth('login'); }}

                      placeholder="At least 6 characters"

                      className="mt-2 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-3 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />

                    </>)}

                    {status && <p className="wrap-anywhere mt-2 text-sm font-black text-[#ffb199]" aria-live="polite">{status}</p>}

                    {authFlow === 'forgot' ? (

                      <div className="mt-4 flex flex-wrap gap-2">

                        <button type="button" className="btn btn-primary" disabled={authBusy} onClick={() => void handleForgotPassword()}>

                          <Play size={18} /> {authBusy ? 'Please wait...' : 'Send reset link'}

                        </button>

                        <button type="button" className="btn btn-soft" disabled={authBusy} onClick={() => { setAuthFlow('login'); setStatus(''); }}>

                          Back to log in

                        </button>

                      </div>

                    ) : (

                    <div className="mt-4 flex flex-wrap gap-2">

                      <button type="button" className="btn btn-primary" disabled={authBusy} onClick={() => void handleAuth('login')}>

                        <Play size={18} /> {authBusy ? 'Please wait...' : 'Log in'}

                      </button>

                      <button type="button" className="btn btn-teal" disabled={authBusy} onClick={() => void handleAuth('signup')}>

                        <UserPlus size={18} /> Create account

                      </button>

                      <button type="button" className="btn btn-soft" disabled={authBusy} onClick={() => { setAuthFlow('forgot'); setStatus(''); }}>

                        Forgot password?

                      </button>

                      <button type="button" className="btn btn-soft" onClick={playGuest}>

                        Play as guest (not saved)

                      </button>

                    </div>

                    )}

                  </div>

                ) : authFlow === 'create' ? (

                  <div className="mt-4">

                    <label htmlFor="trainer-name" className="font-display text-lg font-bold">Trainer username</label>

                    <input id="trainer-name" value={newTrainerName} maxLength={16} autoComplete="off"

                      onChange={(e) => { setNewTrainerName(e.target.value); setStatus(''); }}

                      onKeyDown={(e) => { if ((e.key || '') === 'Enter' && !createNameError && newTrainerName) void confirmCreateName(); }}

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

                    {newTrainerName && !createNameError && nameAvailability === 'checking' && (

                      <p className="mt-2 text-sm font-black text-white/70">Checking if “{newTrainerName.trim()}” is available…</p>

                    )}

                    {newTrainerName && !createNameError && nameAvailability === 'available' && (

                      <p className="mt-2 text-sm font-black text-[#a5f29b]">✓ “{newTrainerName.trim()}” is available.</p>

                    )}

                    {newTrainerName && !createNameError && nameAvailability === 'unknown' && (

                      <p className="mt-2 text-sm font-black text-[#ffd54d]">Could not check availability right now. We will check again when you continue.</p>

                    )}

                    <div className="mt-4 flex flex-wrap gap-2">

                      <button type="button" className="btn btn-primary" disabled={!newTrainerName || !!createNameError || authBusy || nameAvailability === 'checking'}

                        onClick={() => void confirmCreateName()}>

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

                          <article key={profile.id} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-[#ffd54d]/50 px-3.5 py-3 shadow-[0_8px_24px_rgba(4,18,32,.45),inset_0_1px_0_rgba(255,255,255,.22)]" style={{ background: 'linear-gradient(135deg, rgba(10,32,54,.94), rgba(14,54,84,.92) 55%, rgba(8,40,52,.94))' }}>

                            <p className="col-span-2 -mb-1 text-[10px] font-black tracking-[0.28em] text-[#ffd54d]">BEASTRPG TRAINER CARD</p>

                            <div className="relative shrink-0">

                              <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-full border-2 border-white/60 bg-gradient-to-b from-[#a8dcf7] to-[#b7e39a]">

                                <MonsterSprite species={leadSpecies} shiny={!!leadMon.shiny}

                                  scale={Math.min(1.25, leadSpecies.scale ?? 1)} className="h-14 w-14" />

                              </div>

                              {leadMon.shiny && (

                                <span aria-label="Shiny lead beast" className="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-white bg-[#ffd54d] text-[11px] font-black text-[#402c00]">★</span>

                              )}

                            </div>

                            <div className="min-w-0 flex-1">

                              <p className="wrap-anywhere font-display text-lg font-extrabold leading-tight">

                                {profileDisplayName(profile)}

                                {v.badge && <Trophy size={15} className="mb-0.5 ml-1.5 inline text-[#ffd54d]" aria-label="Summit Badge earned" />}

                              </p>

                              <p className="wrap-anywhere text-[13px] font-bold leading-snug text-white/75">

                                {leadSpecies.name} Lv {leadMon.level} · Party {v.party.length}/{6 + Math.min(2, v.gemBoosts?.extraSlots || 0)} · {v.money ?? 0} Beast Coins{(v.gems ?? 0) > 0 ? ` · 💎 ${v.gems}` : ''}

                                {v.badge ? ' · Summit Badge' : ''}

                                {legends > 0 ? ` · ★ ${legends}/14 legendaries` : ''}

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

                      onKeyDown={(e) => { if ((e.key || '') === 'Enter' && renameText) void submitRename(); }}

                      placeholder="e.g. Ash_Ketchum99"

                      className="mt-1.5 w-full rounded-xl border border-white/30 bg-black/40 px-3.5 py-2.5 text-base font-bold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7ec8f7]" />

                    {renameError && <p className="wrap-anywhere mt-2 text-sm font-black text-[#ffb199]" aria-live="polite">{renameError}</p>}

                    <div className="mt-3.5 flex flex-wrap gap-2">

                      <button type="button" className="btn btn-primary" disabled={!renameText} onClick={() => void submitRename()}>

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

                      This permanently deletes only this trainer profile — its party, Beast Dex, coins,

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

                  <li>Weather rotates every 3 game hours and night falls at 18:00 — Shade types prowl at night, Splash types surface in rain, Spark types stir in storms. Heal free at red-roofed centers in every town. Weather also affects battle: sun boosts Ember, rain boosts Splash, storms boost Spark, snow boosts Frost, fog boosts Shade.</li>

                  <li>Shops (or the hotbar store button) sell balls, tonics, battle charms, TMs & HMs, held items and EV vitamins — and buy items back at half price. Every beast has IVs, EVs, a nature and an ability: check its party card, ask Judge Vera in Bramblevale to read its IVs, or pay Tutor Kai to teach it a move.</li>

                  <li>Monsters evolve as they level up — starters at Lv16 and Lv36, others at Lv18–28. Press B during evolution to cancel it until the next level-up.</li>

                  <li>Wild spawns roll by stage weight — Base 60%, Stage 2 30%, Final form 9%, Legendary 1% where each stage is eligible.</li>

                  <li>🔁 Trades: open the Trade Centre (T or the hotbar arrows). Trainers post beasts hourly; offer one of yours, match their wanted type for a bonus, and keep it fair or they walk away.</li>

                      <li>✨ Shiny beasts: every wild encounter (and shrine challenge) has a 1 in 2,500 chance to be shiny — alternate colors with sparkles. Same stats and catch rate; it stays shiny in your party, as your follower, and through evolution.</li>

                </ul>

                {status && <p className="mt-3 text-sm font-black text-[#ffb199]" aria-live="polite">{status}</p>}

              </section>

            </main>

          )}

        </div>

      </div>

    </>

  );

}


