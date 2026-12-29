import { useEffect, useState } from 'react';
import type * as React from 'react';
import { SHEETS, SPRITE_IMGS, preloadSprites } from './game-assets';
import { MOVES, TYPE_COLORS, damageCalc, maxHp, movesOf, shinyFilter, speciesOf } from './game-monsters';
import type { ItemDef, Monster, Species } from './game-monsters';
import { ZERO_BOOSTS } from './game-systems';
import type { BattleBoosts } from './game-systems';

/* ---------------- sprites (original SVG creatures) ---------------- */

export function MonsterSpriteFallback({ species, flip, fainted, className }: { species: Species; flip?: boolean; fainted?: boolean; className?: string }) {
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
export function ShinyBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-block rounded-full bg-gradient-to-b from-[#ffe082] to-[#f5b921] px-2 py-0.5 align-middle text-[10px] font-black tracking-wide text-[#402c00] shadow-[0_0_10px_rgba(255,213,77,.75)] ${className}`}>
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

export function HpBar({ mon, showNumbers, dark, boss }: { mon: Monster; showNumbers?: boolean; dark?: boolean; boss?: boolean }) {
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

export function resolveEnemyTurn(partyIn: Monster[], activeIndex: number, enemy: Monster, boosts: BattleBoosts = ZERO_BOOSTS) {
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

/* ---------- virtual joystick handlers (shared by move + view sticks) ---------- */
export const JOY_MAX = 36; // knob travel radius in px
export function makeJoystickHandlers(
  baseRef: { current: HTMLElement | null },
  activeRef: { current: boolean },
  valueRef: { current: { x: number; y: number } },
  setKnob: (v: { x: number; y: number }) => void,
) {
  function update(e: React.PointerEvent) {
    const base = baseRef.current;
    if (!base) return;
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > JOY_MAX) { dx = (dx / d) * JOY_MAX; dy = (dy / d) * JOY_MAX; }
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
