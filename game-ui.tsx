import { Backpack, CircleDot, PawPrint, Swords } from 'lucide-react';
import { useEffect, useState } from 'react';
import type * as React from 'react';
import { SHEETS, SPRITE_IMGS, preloadSprites } from './game-assets';
import { ITEMS, ITEM_LIST, MOVES, TYPE_COLORS, damageCalc, effectiveness, maxHp, movesOf, ppMax, shinyFilter, speciesOf, xpNeed } from './game-monsters';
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

/* ---------- battle scene ---------- */
export function BattleScene(ctx: Record<string, any>) {
  const { activeMon, applyBattleItemTo, battle, battleFx, catchChanceForItem, chooseBattleHealing, dmgPop, enemy, equippedAura, finishBattle, hitSide, inventory, lunge, party, playerAttack, runAway, setBattle, shakeKey, switchMonster, throwBall, useBattleBoost } = ctx;
  return (
    <>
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
    </>
  );
}
