import { EVOLUTIONS, ITEMS, MOVES, SHRINE_LEGENDARIES, SPECIES, awardEvs, awardXp, damageCalc, effectiveness, makeMonster, maxHp, movesOf, ppMax, rollShiny, speciesOf, stageOf, statsOf, applyHit, setBattleWeather, statusBlock, statusChip, statusImmune } from './game-monsters';

import type { ItemDef, Monster } from './game-monsters';

import { ENCOUNTERS, FINAL_LEVELS, FINAL_POOLS, GYM2_TEAM, GYM3_TEAM, GYM4_TEAM, GYM5_TEAM, GYM6_TEAM, GYM7_TEAM, GYM8_TEAM, GYM_TEAM, LEGENDARY_RATES, NIGHT_POOL, SHRINES, STAGE2_LEVELS, STAGE2_POOLS, TRAINERS, WEATHER_POOLS, astraWildBand, REGION_ARRIVAL, WARDENS, ARCHON_TEAM, ASTRA_LEGENDARIES, SEAL_BANDS, WARDEN_FLAGS, eligibleSpawnWeights, isNightMinute, pick, randLevel, weatherAtMinute, zoneAt } from './game-world';

import type { Npc, RarityTier, Shrine } from './game-world';

import { useRef } from 'react';

import { GYM_GATES, ZERO_BOOSTS } from './game-systems';

import type { Battle, BattleBoosts } from './game-systems';


export function chooseEnemyMove(enemy: Monster, target: Monster): string {

  const moves = movesOf(enemy); const ts = speciesOf(target);

  const scored = moves.map((id) => {

    const mv = MOVES[id]; let score: number;

    if (mv.heal) score = enemy.hp < maxHp(enemy) * 0.35 ? 95 : enemy.hp < maxHp(enemy) * 0.6 ? 55 : -50;

    else if (mv.power <= 0 && mv.status) {

      score = target.status || statusImmune(target, mv.status) ? -40

        : mv.status === 'sleep' || mv.status === 'freeze' ? 82

        : mv.status === 'paralysis' ? 72 : 68;

      score *= mv.acc / 100;

    } else {

      score = mv.power * effectiveness(mv.type, ts.type) * (ts.type2 ? effectiveness(mv.type, ts.type2) : 1) * (mv.acc / 100);

      if (mv.priority && target.hp < maxHp(target) * 0.3) score += 18;

      if (mv.drain && enemy.hp < maxHp(enemy) * 0.6) score += 10;

      if (mv.recoil) score -= 6;

      if (mv.status && !target.status && !statusImmune(target, mv.status)) score += 4;

    }

    return { id, score };

  }).sort((a, b) => b.score - a.score);

  if (speciesOf(enemy).legendary && Math.random() < 0.5 && scored.find((x) => x.id === moves[0])!.score > -20) return moves[0];

  if (Math.random() < 0.7) return scored[0].id;

  const usable = scored.filter((x) => x.score > -20);

  return (usable.length ? usable : scored)[Math.floor(Math.random() * (usable.length ? usable.length : scored.length))].id;

}

function applyDrainRecoil(attacker: Monster, dealt: number, move: (typeof MOVES)[string], logs: string[]) {

  if (dealt <= 0 || attacker.hp <= 0) return;

  if (move.drain) {

    const healed = Math.min(maxHp(attacker) - attacker.hp, Math.max(1, Math.floor(dealt * move.drain)));

    if (healed > 0) { attacker.hp += healed; logs.push(`🩸 ${speciesOf(attacker).name} drained ${healed} HP!`); }

  }

  if (move.recoil) {

    const recoil = Math.min(Math.max(0, attacker.hp - 1), Math.max(1, Math.floor(dealt * move.recoil)));

    if (recoil > 0) { attacker.hp -= recoil; logs.push(`↩ ${speciesOf(attacker).name} took ${recoil} recoil damage!`); }

  }

}

function applyHealMove(user: Monster, move: (typeof MOVES)[string], logs: string[]) {

  const amount = Math.floor(maxHp(user) * (move.heal ?? 0));

  const healed = Math.min(maxHp(user) - user.hp, amount);

  if (healed > 0) { user.hp += healed; logs.push(`💚 ${speciesOf(user).name} restored ${healed} HP!`); }

  else logs.push(`${speciesOf(user).name} is already at full HP!`);

}

/* End-of-turn burn/poison chip + Leftovers, applied symmetrically to
   whichever beast just acted / survived the turn. Chip never faints. */
function endTurnChip(mon: Monster, logs: string[]) {
  const chip = statusChip(mon); Object.assign(mon, chip.mon); logs.push(...chip.logs);
  if (mon.heldItem === 'leftovers' && mon.hp > 0 && mon.hp < maxHp(mon)) {
    mon.hp = Math.min(maxHp(mon), mon.hp + Math.max(1, Math.floor(maxHp(mon) / 16)));
    logs.push(`🍱 ${speciesOf(mon).name} restored HP with its Leftovers!`);
  }
}

export function resolveEnemyTurn(partyIn: Monster[], activeIndex: number, enemy: Monster, boosts: BattleBoosts = ZERO_BOOSTS, forcedMoveId?: string) {

  const party = partyIn.map((m) => ({ ...m }));

  const logs: string[] = [];

  if (enemy.hp <= 0) return { party, activeIndex, logs, lost: false, hit: undefined };

  if (!party[activeIndex] || party[activeIndex].hp <= 0) {

    const next = party.findIndex((m) => m.hp > 0);

    if (next === -1) return { party, activeIndex: Math.max(0, activeIndex), logs, lost: true, hit: undefined };

    logs.push(`Go, ${speciesOf(party[next]).name}!`);

    return { party, activeIndex: next, logs, lost: false, hit: undefined };

  }

  const enemyMoves = movesOf(enemy);

  const moveId = forcedMoveId && enemyMoves.includes(forcedMoveId) ? forcedMoveId : chooseEnemyMove(enemy, party[activeIndex]);

  const move = MOVES[moveId];

  const target = party[activeIndex];

  const enemyCheck = statusBlock(enemy); Object.assign(enemy, enemyCheck.mon);

  if (!enemyCheck.canMove) {

    logs.push(...enemyCheck.logs);

    endTurnChip(enemy, logs); endTurnChip(target, logs);

    return { party, activeIndex, logs, lost: false, hit: undefined as undefined | { dmg: number; crit: boolean; eff: number; type: string } };

  }

  logs.push(...enemyCheck.logs);

  logs.push(`${speciesOf(enemy).name} used ${move.name}!`);

  if (move.fx) logs.push(move.fx);

  /* Swift Charm stages raise evasion, so foe accuracy drops. */

  if (Math.random() * 100 > move.acc * (1 - 0.12 * boosts.spd)) {

    logs.push(boosts.spd > 0 ? `But ${speciesOf(target).name} dodged it!` : 'But it missed!');

    endTurnChip(enemy, logs); endTurnChip(target, logs);

    return { party, activeIndex, logs, lost: false, hit: undefined as undefined | { dmg: number; crit: boolean; eff: number; type: string } };

  }

  if (move.heal) {

    applyHealMove(enemy, move, logs);

    endTurnChip(enemy, logs); endTurnChip(target, logs);

    return { party, activeIndex, logs, lost: false, hit: undefined as undefined | { dmg: number; crit: boolean; eff: number; type: string } };

  }

  const targetHpBefore = target.hp;

  const { dmg, eff, crit } = damageCalc(enemy, target, move, 1, 1 + 0.3 * boosts.def);

  const hitRes = applyHit(target, move, dmg); Object.assign(target, hitRes.mon); logs.push(...hitRes.logs);

  applyDrainRecoil(enemy, Math.max(0, targetHpBefore - target.hp), move, logs);

  const dealt = Math.max(0, targetHpBefore - target.hp);

  if (dealt > 0 && crit) logs.push('A critical hit!');

  if (dealt > 0 && eff > 1) logs.push("It's super effective!");

  if (dealt > 0 && eff < 1) logs.push("It's not very effective...");

  if (target.hp <= 0) {

    logs.push(`${speciesOf(target).name} fainted!`);

    const next = party.findIndex((m) => m.hp > 0);

    if (next === -1) return { party, activeIndex, logs, lost: true, hit: dealt > 0 ? { dmg: dealt, crit, eff, type: move.type } : undefined };

    logs.push(`Go, ${speciesOf(party[next]).name}!`);

    return { party, activeIndex: next, logs, lost: false, hit: dealt > 0 ? { dmg: dealt, crit, eff, type: move.type } : undefined };

  }

  endTurnChip(enemy, logs); endTurnChip(target, logs);

  return { party, activeIndex, logs, lost: false, hit: dealt > 0 ? { dmg: dealt, crit, eff, type: move.type } : undefined };

}


/* ---------- battle starters hook ---------- */

export function useBattleStarters(ctx: Record<string, any>) {

  const { setDialogue, setPanel, markDex, party, setBattle, trackDaily, announceLegend, announceShiny, setShrinePopup, posRef, flags, badge, playerLevel, showNotice, clockMinRef } = ctx;

  function firstAlive(p: Monster[]) { const i = p.findIndex((m) => m.hp > 0); return i === -1 ? 0 : i; }

  function startBattle(kind: Battle['kind'], team: Monster[], title: string, intro: string, trainerId?: string, rarity?: RarityTier) {

    if (!party.length || !team.length) { showNotice('Choose your Astra partner first!'); return; }

    if (!party.some((m) => m.hp > 0)) { showNotice('Your whole party has fainted — heal at a red-roofed center first!'); return; }

    setDialogue(null); setPanel(null);

    markDex('seen', team.map((m) => m.speciesId));

    const shinyIds = team.filter((m) => m.shiny).map((m) => m.speciesId);

    if (shinyIds.length) markDex('seen', shinyIds, true);

    const idx = firstAlive(party);

    const pp: Record<string, number> = {};

    movesOf(party[idx]).forEach((id) => { pp[`${party[idx].uid}:${id}`] = ppMax(id); });

    setBattleWeather(weatherAtMinute(clockMinRef.current));

    if (kind === 'wild') team.forEach((mm) => { const r = Math.random(); if (!mm.heldItem && r < 0.1) mm.heldItem = 'sitrusBerry'; else if (!mm.heldItem && r < 0.12) mm.heldItem = 'leftovers'; else if (!mm.heldItem && r < 0.14) mm.heldItem = 'muscleBand'; });

    setBattle({ kind, trainerId, title, rarity, enemyTeam: team, enemyIndex: 0, playerIndex: idx, log: [intro], phase: 'menu', pp, boosts: { ...ZERO_BOOSTS } });

  }

  /* Shared wild-encounter entry (grass rolls + visible roamers). Dex seen

     is marked in startBattle; a catch keeps the evolved form in party,

     and a caught starter stage 2 still evolves to its final at Lv36. */

  function startEncounter(speciesId: string, level: number, rarity: RarityTier, zone: string, shiny = rollShiny()) {

    trackDaily('encounter');

    const name = (SPECIES[speciesId] || SPECIES['cindervix']).name;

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

    if (shrine.dormant) { setShrinePopup(null); showNotice('⛩️ This ancient shrine is sealed. Nothing answers from within.'); return; }

    if (shrine.requiresArchon && !flags.archon_defeated) { setShrinePopup(null); showNotice('⛩️ Citadarch will wake only for a trainer who has defeated the Archon.'); return; }

    if (flags[`legend_caught_${shrine.speciesId}`]) { setShrinePopup(null); showNotice('⛩️ This shrine is dormant — its legendary travels with you.'); return; }

    setShrinePopup(null);

    announceLegend('encounter', shrine.speciesId);

    /* Shrine legendaries roll shiny at the same 1/2500 rate when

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

    const rawTable = ENCOUNTERS[zone]; const band = astraWildBand(zone, flags); const table = band && rawTable ? { ...rawTable, min: band[0], max: band[1] } : rawTable;

    /* Tiny roaming chance: 0.5% of encounters in a shrine legendary's

       habitat are that legendary instead of the normal weighted roll

       (skipped once it has been caught — one per save). */

    const roaming = SHRINES.filter((s) => !s.dormant && !s.requiresArchon && zoneAt(s.x, s.y) === zone && !flags[`legend_caught_${s.speciesId}`]);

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

    const rawSpecial = isNightMinute(nowMin) ? NIGHT_POOL : WEATHER_POOLS[weather];

    const lineBelongs = (sp: string) => table.pool.includes(sp)

      || (EVOLUTIONS[sp] && (STAGE2_POOLS[zone] || []).includes(EVOLUTIONS[sp].to))

      || (EVOLUTIONS[sp] && EVOLUTIONS[EVOLUTIONS[sp].to] && (FINAL_POOLS[zone] || []).includes(EVOLUTIONS[EVOLUTIONS[sp].to].to));

    const specialPool = rawSpecial ? rawSpecial.filter(lineBelongs) : undefined;

    const legendaryRate = LEGENDARY_RATES[zone] ?? 0;

    const entries = eligibleSpawnWeights(zone);

    const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);

    /* A single roll partitioned across the whole encounter: the unchanged

       legendary slice first, then the remaining slice split by the

       60/30/9 stage weights of whichever stages are eligible here

       (renormalized), so all probabilities sum to 100%. The stage is

       rolled first, then a species is picked from that stage's pool. */

    const roll = Math.random();

    if (roll < legendaryRate) {

      const legend = zone === 'Mirror Lake'

        ? { id: 'pelagorath', lo: 30 }

        : zone === 'Emberfall Basin' ? { id: 'solarix', lo: 46 } : { id: 'solarix', lo: 44 };

      startEncounter(legend.id, legend.lo + Math.floor(Math.random() * 5), 'legendary', zone);

      return;

    }

    let weightPick = ((roll - legendaryRate) / (1 - legendaryRate)) * totalWeight;

    let tier: 'base' | 'stage2' | 'final' = 'base';

    for (const entry of entries) {

      if (weightPick < entry.weight) { tier = entry.tier; break; }

      weightPick -= entry.weight;

    }

    if (tier === 'final') {

      startEncounter(pick(FINAL_POOLS[zone]), randLevel(band || FINAL_LEVELS[zone]), 'final', zone);

    } else if (tier === 'stage2') {

      const speciesId = pick(STAGE2_POOLS[zone]);

      /* Capped to the location range like base/final spawns (feature5b):

         no evolution-level floor, so an evolved spawn is a head start,

         not a finished beast — trainers still have to train it. */

      const level = randLevel(band || STAGE2_LEVELS[zone]);

      startEncounter(speciesId, level, 'stage2', zone);

    } else if (specialPool && specialPool.length && Math.random() < 0.35) {

      /* night/weather visitors take 35% of base encounters, so the

         60/30/9/1 stage split stays exact */

      startEncounter(pick(specialPool), randLevel([table.min + 1, table.max + 2]), 'base', zone);

    } else {

      startEncounter(pick(table.pool), randLevel([table.min, table.max]), 'base', zone);

    }

  }

  /* Gym gate backstop: previous gym beaten + minimum trainer level.

     Rematches (already holding the badge) are never gated. */

  function gymGateBlocked(kind: string): boolean {

    const gate = GYM_GATES[kind];

    if (!gate) return false;

    const ownBadge = kind === 'gym' ? badge : flags[kind === 'gym2' ? 'badge2' : kind === 'gym3' ? 'badge3' : kind === 'gym4' ? 'badge4' : kind === 'gym5' ? 'badge5' : kind === 'gym6' ? 'badge6' : kind === 'gym7' ? 'badge7' : 'badge8'];

    if (ownBadge) return false;

    const prevOk = !gate.prevFlag || (gate.prevFlag === 'badge' ? badge : flags[gate.prevFlag]);

    if (prevOk && playerLevel >= gate.minLevel) return false;

    showNotice(!prevOk

      ? `🔒 Gym ${gate.route} is locked. Beat Gym ${gate.route - 1} and win the ${gate.prevBadgeName} first.`

      : `🔒 Gym ${gate.route} needs trainer Lv${gate.minLevel}. You are Lv${playerLevel} — win battles, catch monsters and claim quests for trainer XP.`);

    setDialogue(null);

    return true;

  }

  function startTrainer(npc: Npc) {

    const t = TRAINERS[npc.id];

    startBattle('trainer', t.team.map(([s, l]) => makeMonster(s, l)), npc.name,

      `${npc.name} sent out ${SPECIES[t.team[0][0]].name}!`, npc.id);

  }

  function startGym2() {

    if (gymGateBlocked('gym2')) return;

    startBattle('gym', GYM2_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Pyra',

      `Pyra: "The basin forged my team in fire. Show me yours can take the heat!" She sent out ${SPECIES[GYM2_TEAM[0][0]].name}!`, 'gym2');

  }

  function startGym3() {

    if (gymGateBlocked('gym3')) return;

    startBattle('gym', GYM3_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Marina',

      `Marina: "The lake decides who passes. Ride the tide, or get swept away!" She sent out ${SPECIES[GYM3_TEAM[0][0]].name}!`, 'gym3');

  }

  function startGym4() {

    if (gymGateBlocked('gym4')) return;

    startBattle('gym', GYM4_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Sylva',

      `Sylva: "The hollow grows champions slowly, then all at once. Show me your roots!" She sent out ${SPECIES[GYM4_TEAM[0][0]].name}!`, 'gym4');

  }

  function startGym5() {

    if (gymGateBlocked('gym5')) return;

    startBattle('gym', GYM5_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Nami',

      `Nami: "The reef protects its own. Break through, if the tide lets you!" She sent out ${SPECIES[GYM5_TEAM[0][0]].name}!`, 'gym5');

  }

  function startGym6() {

    if (gymGateBlocked('gym6')) return;

    startBattle('gym', GYM6_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Bram',

      `Bram: "Sand buries the impatient. Stand firm, or be buried!" She sent out ${SPECIES[GYM6_TEAM[0][0]].name}!`, 'gym6');

  }

  function startGym7() {

    if (gymGateBlocked('gym7')) return;

    startBattle('gym', GYM7_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Vesper',

      `Vesper: "The crystals show a hundred futures. In most, you lose. Prove this one different!" She sent out ${SPECIES[GYM7_TEAM[0][0]].name}!`, 'gym7');

  }

  function startGym8() {

    if (gymGateBlocked('gym8')) return;

    startBattle('gym', GYM8_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Volta',

      `Volta: "Three badges in and you face my storm. Come and take it from me!" She sent out ${SPECIES[GYM8_TEAM[0][0]].name}!`, 'gym8');

  }

  function startGym() {

    if (gymGateBlocked('gym')) return;

    startBattle('gym', GYM_TEAM.map(([s, l]) => makeMonster(s, l)), 'Gym Leader Marisol',

      `Captain Marisol: "Show me the bond you share with your team!" She sent out ${SPECIES[GYM_TEAM[0][0]].name}!`);

  }

  /* Endgame: gym rematches. Same leaders, teams scaled +20 levels

     (cap 88), repeatable for Beast Coins. trainerId gymNr keeps badge

     rewards from firing again. */

  const GYM_REMATCH: Record<number, { team: [string, number][]; title: string; line: string }> = {

    1: { team: GYM_TEAM, title: 'Gym Leader Marisol', line: 'Marisol: "A rematch? My team has been training for this exact day!"' },

    2: { team: GYM2_TEAM, title: 'Gym Leader Pyra', line: 'Pyra: "Back into the fire, champion. We burn hotter now!"' },

    3: { team: GYM3_TEAM, title: 'Gym Leader Marina', line: 'Marina: "The tide returns, and so do you. Let us see who it carries!"' },

    4: { team: GYM4_TEAM, title: 'Gym Leader Sylva', line: 'Sylva: "The hollow remembers you. Show me how you have grown!"' },

    5: { team: GYM5_TEAM, title: 'Gym Leader Nami', line: 'Nami: "The reef has sharpened its guard since your last visit!"' },

    6: { team: GYM6_TEAM, title: 'Gym Leader Bram', line: 'Bram: "Sand shifts, champion. So has my team. Stand firm!"' },

    7: { team: GYM7_TEAM, title: 'Gym Leader Vesper', line: 'Vesper: "The crystals foresaw this rematch. They would not say who wins."' },

    8: { team: GYM8_TEAM, title: 'Gym Leader Volta', line: 'Volta: "One storm was not enough for you? Then take the whole sky!"' },

  };

  function startGymRematch(n: number) {

    const g = GYM_REMATCH[n]; if (!g) return;

    const team = g.team.map(([s, l]) => makeMonster(s, Math.min(88, l + 20)));

    startBattle('gym', team, `${g.title} · Rematch`,

      `${g.line} She sent out ${SPECIES[team[0].speciesId].name}!`, `gym${n}r`);

  }

  /* Endgame: Champion Arena. Endless streak battles vs random

     final-form teams that scale with your current streak. */

  function startArena(streak: number) {

    const pool = Array.from(new Set(Object.values(FINAL_POOLS).flat()));

    const lvl = Math.min(92, 55 + streak * 3);

    const team = [0, 1, 2].map(() => makeMonster(pick(pool), lvl + Math.floor(Math.random() * 4)));

    startBattle('gym', team, `🏟️ Champion Arena · Streak ${streak}`,

      `Arena announcer: "Streak ${streak}! The challenger team takes the field!" They sent out ${SPECIES[team[0].speciesId].name}!`, 'arena');

  }

  function astraSeals() { return WARDEN_FLAGS.filter((f) => flags[f]).length; }

  function startWarden(town: string) {

    const w = WARDENS[town]; if (!w) return;

    const seals = astraSeals(); const rematch = !!flags[w.flag];

    const size = rematch ? 8 : [3, 4, 5, 6, 7, 8][Math.min(5, seals)];

    const band = SEAL_BANDS[Math.min(6, seals)];

    const pool = [...w.team.slice(0, size - 1), w.team[w.team.length - 1]];

    const team = pool.map((s, i) => makeMonster(s, Math.min(92, band[0] + i + (i === pool.length - 1 ? 3 : 0) + (rematch ? 20 : 0))));

    startBattle('gym', team, `${w.title}${rematch ? ' · Rematch' : ''}`,

      `${w.line} ${w.name.split(' ')[1]} sent out ${SPECIES[team[0].speciesId].name}!`, `warden:${town}`);

  }

  function startArchon() {

    const rematch = !!flags.archon_defeated;

    const team = ARCHON_TEAM.map((s, i) => makeMonster(s, Math.min(95, 50 + i + (rematch ? 20 : 0))));

    startBattle('gym', team, `The Archon of the Astral Citadel${rematch ? ' · Rematch' : ''}`,

      `Archon: "Six seals, one sky. Show me the trainer the Reach has made of you!" The Archon sent out ${SPECIES[team[0].speciesId].name}!`, 'archon');

  }

  function startAstraLegendary(id: string) {

    const leg = ASTRA_LEGENDARIES.find((l) => l.id === id); if (!leg) return;

    announceLegend('encounter', id);

    const shiny = rollShiny(); if (shiny) announceShiny('encounter', id);

    startBattle('legendary', [makeMonster(id, leg.level, shiny)], `Legendary · ${leg.town}`,

      `The legendary ${SPECIES[id].name} (Lv ${leg.level}) appears in a blaze of starlight!`, `astra_legend:${id}`);

  }

  return { startWarden, startArchon, startAstraLegendary, startEncounter, startShrineBattle, startWild, startTrainer, startGym, startGym2, startGym3, startGym4, startGym5, startGym6, startGym7, startGym8, startGymRematch, startArena };

}


/* ---------- battle actions hook ---------- */

export function useBattleActions(ctx: Record<string, any>) {

  const { flags, announceLegend, announceShiny, battle, lastHeal, lastHealByRegion, box, setBox, bumpCounters, changeInventory, gemBoosts, inventory, lastTileRef, markDex, party, partyCap, playFx, posRef, queueEvolutions, setBadge, setBattle, setDialogue, setFlags, setHitSide, setLocation, setLunge, setMoney, setParty, setXpBoostLeft, showDmgPop, showNotice, trackDaily, xpBoostLeft, zoneRef, battleSpeedRef, arenaStreak, setArenaStreak, awardTrainerXp, teleportRegion, region, scheduleSaveSoon } = ctx;

  const spd = (ms: number) => ms / (battleSpeedRef?.current || 1);

  const actionGuardRef = useRef('');

  const guardAction = (key: string) => {

    if (actionGuardRef.current === key) return false;

    actionGuardRef.current = key;

    setTimeout(() => { if (actionGuardRef.current === key) actionGuardRef.current = ''; }, 900);

    return true;

  };

  const enemy = battle ? battle.enemyTeam[battle.enemyIndex] : null;

  const activeMon = battle ? party[battle.playerIndex] : null;

  const catchChanceForItem = (item: ItemDef) => {

    if (!enemy) return 0;

    if (item.guaranteed) return 1;

    const foe = speciesOf(enemy);

    const typeMult = item.typeBoost && (foe.type === item.typeBoost || foe.type2 === item.typeBoost) ? 2.2 : 1;

    return Math.min(0.95, Math.max(0.02,

      (0.25 + (1 - enemy.hp / maxHp(enemy)) * 0.65)

      * (SHRINE_LEGENDARIES.includes(enemy.speciesId) ? 0.09

        : foe.legendary ? 0.32

        : stageOf(foe) >= 3 ? 0.38 : stageOf(foe) === 2 ? 0.72 : 1)

      * (item.ballMult || 1) * typeMult * (enemy.status ? (enemy.status === 'sleep' || enemy.status === 'freeze' ? 2 : 1.5) : 1)));

  };


  function applyWinRewards(b: Battle, logs: string[]): number {

    let totalCoins = 0;

    const pay = (n: number) => { totalCoins += n; pay(n); };

    const badgeFlag: Record<string, string> = { gym2: 'badge2', gym3: 'badge3', gym4: 'badge4', gym5: 'badge5', gym6: 'badge6', gym7: 'badge7', gym8: 'badge8' };

    if (b.kind === 'gym' && b.trainerId && badgeFlag[b.trainerId] && flags[badgeFlag[b.trainerId]]) {

      pay(500); logs.push('Rematch won! You earned 500 Beast Coins!'); return totalCoins;

    }

    if (b.kind === 'gym' && !b.trainerId && ctx.badge) {

      pay(500); logs.push('Rematch won! You earned 500 Beast Coins!'); return totalCoins;

    }

    if (b.kind === 'trainer' && b.trainerId) {

      const reward = flags[`trainer_${b.trainerId}`] ? Math.floor(TRAINERS[b.trainerId].reward / 2) : TRAINERS[b.trainerId].reward;

      pay(reward);

      setFlags((f) => ({ ...f, [`trainer_${b.trainerId}`]: true }));

      logs.push(`You won ${reward} Beast Coins!`);

    }

    if (b.kind === 'gym' && b.trainerId === 'archon') {

      const first = !flags.archon_defeated;

      setMoney((m) => m + (first ? 10000 : 5000));

      if (first) setFlags((f) => ({ ...f, archon_defeated: true, regions_merged: true }));

      logs.push(first

        ? '🏆 You defeated the Archon! The Vale and the Astra Reach are one world again: your teams, boxes, coins and bags merge permanently!'

        : 'Rematch won! You earned 5000 Beast Coins!');

    } else if (b.kind === 'gym' && b.trainerId && b.trainerId.startsWith('warden:')) {

      const w = WARDENS[b.trainerId.slice(7)];

      if (w) {

        const first = !flags[w.flag];

        const sealsBefore = WARDEN_FLAGS.filter((f) => flags[f]).length;

        const reward = 1000 + sealsBefore * 600;

        pay(reward);

        if (first) setFlags((f) => ({ ...f, [w.flag]: true, [`sealband_${w.flag}`]: sealsBefore }));

        logs.push(first

          ? `✨ You won ${reward} Beast Coins and the ${w.seal}! (${sealsBefore + 1}/6 seals)`

          : `Rematch won! You earned ${reward} Beast Coins!`);

      }

    } else if (b.kind === 'gym' && b.trainerId === 'arena') {

      const reward = 800 + arenaStreak * 400;

      pay(reward);

      setArenaStreak(arenaStreak + 1);

      bumpCounters({ arenaWins: 1, arenaBest: arenaStreak + 1 });

      logs.push(`🏟️ Arena streak ${arenaStreak + 1}! You won ${reward} Beast Coins!`);

    } else if (b.kind === 'gym' && b.trainerId && /^gym\dr$/.test(b.trainerId)) {

      const n = Number(b.trainerId[3]);

      const reward = 900 * n;

      pay(reward);

      bumpCounters({ rematchWins: 1 });

      logs.push(`Rematch won! You earned ${reward} Beast Coins!`);

    } else if (b.kind === 'gym' && b.trainerId === 'gym4') {

      pay(600);

      setFlags((f) => ({ ...f, badge4: true }));

      logs.push('You won 600 Beast Coins and the Verdant Badge! Mirror Lake and Mirrorport are open!');

    } else if (b.kind === 'gym' && b.trainerId === 'gym5') {

      pay(3900);

      setFlags((f) => ({ ...f, badge5: true }));

      logs.push('You won 3900 Beast Coins and the Coral Badge! Dunehaven is open!');

    } else if (b.kind === 'gym' && b.trainerId === 'gym6') {

      pay(4800);

      setFlags((f) => ({ ...f, badge6: true }));

      logs.push('You won 4800 Beast Coins and the Dune Badge! All eight badges, the whole valley is open!');

    } else if (b.kind === 'gym' && b.trainerId === 'gym7') {

      pay(2400);

      setFlags((f) => ({ ...f, badge7: true }));

      logs.push('You won 2400 Beast Coins and the Crystal Badge! The Cinder Hills and Emberfall are open!');

    } else if (b.kind === 'gym' && b.trainerId === 'gym8') {

      pay(1300);

      setFlags((f) => ({ ...f, badge8: true }));

      logs.push('You won 1300 Beast Coins and the Storm Badge! Frostpeak and the Summit are open!');

    } else if (b.kind === 'gym' && b.trainerId === 'gym3') {

      pay(900);

      setFlags((f) => ({ ...f, badge3: true }));

      logs.push('You won 900 Beast Coins and the Mirror Badge! Pebblebrook Crossing and Stormreach are open!');

    } else if (b.kind === 'gym' && b.trainerId === 'gym2') {

      pay(3100);

      setFlags((f) => ({ ...f, badge2: true }));

      logs.push('You won 3100 Beast Coins and the Emberfall Badge! Coral Bay is open!');

    } else if (b.kind === 'gym') {

      pay(1800);

      setBadge(true);

      logs.push('You won 1800 Beast Coins and the Summit Badge! Crystalford is open!');

    }


    return totalCoins;
  }

  function enemyLungeSoon() {

    setTimeout(() => {

      setLunge('enemy');

      setTimeout(() => { setHitSide('player'); setTimeout(() => setHitSide(null), spd(420)); }, spd(200));

      setTimeout(() => setLunge(null), spd(520));

    }, spd(380));

  }

  function playerAttack(moveId: string) {

    if (!battle || !enemy || !activeMon || battle.phase !== 'fight') return;

    if (!guardAction(`atk:${activeMon.uid}:${moveId}:${enemy.uid}:${enemy.hp}:${battle.pp[`${activeMon.uid}:${moveId}`] ?? ppMax(moveId)}`)) return;

    const ppKey = `${activeMon.uid}:${moveId}`;

    if (moveId !== 'struggle' && (battle.pp[ppKey] ?? ppMax(moveId)) <= 0) return;

    const pp = moveId === 'struggle' ? { ...battle.pp } : { ...battle.pp, [ppKey]: (battle.pp[ppKey] ?? ppMax(moveId)) - 1 };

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

    /* Speed decides turn order: a faster foe strikes first, and the

       player beast only attacks if it is still standing. */

    let enemyActed = false;

    const playerSpd = statsOf(activeMon).spd * (1 + 0.3 * battle.boosts.spd);

    const enemySpd = statsOf(foe).spd;

    const enemyMoveId = chooseEnemyMove(foe, newParty[newActive]);

    const playerPriority = move.priority ?? 0;

    const enemyPriority = MOVES[enemyMoveId].priority ?? 0;

    if (enemyPriority > playerPriority || (enemyPriority === playerPriority && (enemySpd > playerSpd || (enemySpd === playerSpd && Math.random() < 0.5)))) {

      enemyActed = true;

      const r0 = resolveEnemyTurn(newParty, newActive, foe, battle.boosts, enemyMoveId);

      newParty = r0.party; logs.unshift(...r0.logs);

      if (r0.hit) { showDmgPop('player', r0.hit, 200); playFx('player', r0.hit.type, r0.hit.crit, r0.hit.eff, 200); }

      enemyLungeSoon();

      if (r0.lost || r0.activeIndex !== newActive) {

        if (r0.activeIndex !== newActive) newBoosts = { ...ZERO_BOOSTS };

        setParty(newParty);

        setBattle({ ...battle, boosts: newBoosts, enemyTeam, playerIndex: r0.activeIndex, log: logs.filter((l) => !l.includes(' used ' + move.name)), phase: r0.lost ? 'done' : 'menu', result: r0.lost ? 'lost' : undefined });

        return;

      }

    }

    setLunge('player'); setTimeout(() => setLunge(null), spd(520));

    setTimeout(() => { setHitSide('enemy'); setTimeout(() => setHitSide(null), spd(420)); }, spd(200));

    const stCheck = statusBlock(newParty[newActive]);

    newParty[newActive] = stCheck.mon;

    if (!stCheck.canMove) logs.splice(0, logs.length, ...stCheck.logs);

    else if (stCheck.logs.length) logs.unshift(...stCheck.logs);

    if (!stCheck.canMove || Math.random() * 100 > move.acc * (1 + 0.15 * battle.boosts.acc)) {

      if (stCheck.canMove) logs.push('But it missed!');

      if (foe.hp > 0) endTurnChip(foe, logs);

      playFx('enemy', move.type, false, 1, 200, true);

      const r = enemyActed ? { party: newParty, activeIndex: newActive, logs: [] as string[], lost: false, hit: undefined } : resolveEnemyTurn(newParty, newActive, foe, battle.boosts, enemyMoveId);

      newParty = r.party; newActive = r.activeIndex; logs.push(...r.logs);

      if (newActive !== battle.playerIndex) newBoosts = { ...ZERO_BOOSTS };

      if (r.lost) { phase = 'done'; result = 'lost'; }

      if (r.hit) { showDmgPop('player', r.hit, 950); playFx('player', r.hit.type, r.hit.crit, r.hit.eff, 950); }

      enemyLungeSoon();

    } else {

      if (move.heal) {

        applyHealMove(newParty[newActive], move, logs);

        playFx('player', move.type, false, 1);

      } else {

        const foeHpBefore = foe.hp;

        const { dmg, eff, crit } = damageCalc(newParty[newActive], foe, move, 1 + 0.3 * battle.boosts.atk);

        const hitRes = applyHit(foe, move, dmg); Object.assign(foe, hitRes.mon); logs.push(...hitRes.logs);

        applyDrainRecoil(newParty[newActive], Math.max(0, foeHpBefore - foe.hp), move, logs);

        const dealt = Math.max(0, foeHpBefore - foe.hp);

        if (dealt > 0) showDmgPop('enemy', { dmg: dealt, crit, eff });

        playFx('enemy', move.type, crit, eff);

        if (dealt > 0 && crit) logs.push('A critical hit!');

        if (dealt > 0 && eff > 1) logs.push("It's super effective!");

        if (dealt > 0 && eff < 1) logs.push("It's not very effective...");

      }

      if (foe.hp <= 0) {

        logs.push(`${speciesOf(foe).name} fainted!`);

        const baseXp = foe.level * 14 + 10;

        const incenseBoost = xpBoostLeft > 0;

        if (incenseBoost) {

          setXpBoostLeft((n) => Math.max(0, n - 1));

          logs.push('🪔 XP Incense doubled the XP!');

        }

        const gemXpBoost = gemBoosts.xp2xUntil > Date.now();

        if (gemXpBoost) logs.push('⭐ 2× XP boost doubled the XP!');

        const awarded = awardXp(newParty[newActive], baseXp * (incenseBoost ? 2 : 1) * (gemXpBoost ? 2 : 1));

        trackDaily('levelUp', awarded.mon.level - newParty[newActive].level);

        newParty[newActive] = awarded.mon; logs.push(...awarded.logs);

        const evAward = awardEvs(newParty[newActive], foe);

        newParty[newActive] = evAward.mon; logs.push(...evAward.logs);

        /* Trainer XP scales with foe level; trainer/gym foes pay 1.5x,

           legendaries 3x. */

        const trainerGain = Math.round((25 + foe.level * 10) / 2

          * (battle.kind === 'legendary' ? 3 : battle.kind === 'wild' ? 1 : 1.5));

        const trainerLog = awardTrainerXp(trainerGain);

        if (trainerLog) logs.push(trainerLog);

        if (battle.enemyIndex + 1 < enemyTeam.length) {

          newEnemyIndex = battle.enemyIndex + 1;

          logs.push(`${battle.title} sent out ${speciesOf(enemyTeam[newEnemyIndex]).name}!`);

        } else {

          logs.push(battle.kind === 'legendary' ? `The legendary ${speciesOf(foe).name} fainted and dissolved into light...`

            : battle.kind === 'wild' ? 'You won the battle!' : `You defeated ${battle.title}!`);

          const coinsEarned = battle.kind === 'trainer' && battle.trainerId

            ? TRAINERS[battle.trainerId].reward

            : battle.kind === 'gym' ? 600 : 15 + foe.level * 5;

          let wildCoins = 0;

          if (battle.kind === 'wild' || battle.kind === 'legendary') {

            wildCoins = coinsEarned;

            setMoney((m) => m + coinsEarned);

            logs.push(`You found ${coinsEarned} Beast Coins!`);

          }

          const rewardCoins = applyWinRewards(battle, logs);

          const totalCoins = wildCoins + rewardCoins;

          if (battle.kind === 'wild' || battle.kind === 'legendary') { trackDaily('wildWin'); bumpCounters({ wildWins: 1 }); }

          else { trackDaily('trainerWin', 3); bumpCounters({ trainerWins: 1 }); }

          trackDaily('battleWin');

          if (totalCoins > 0) { trackDaily('coins', totalCoins); bumpCounters({ coinsEarned: totalCoins }); }

          phase = 'done'; result = 'won';

        }

      } else {

        endTurnChip(foe, logs);

        const r = enemyActed ? { party: newParty, activeIndex: newActive, logs: [] as string[], lost: false, hit: undefined } : resolveEnemyTurn(newParty, newActive, foe, battle.boosts, enemyMoveId);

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

    if (battle.kind !== 'wild' && battle.kind !== 'legendary') { setBattle({ ...battle, log: ["You can't catch another trainer's beast!"] }); return; }

    if ((inventory[itemId] || 0) <= 0) { setBattle({ ...battle, log: [`No ${item.name}s left! They cost ${item.price} Beast Coins at the shop.`] }); return; }

    if (!guardAction(`ball:${itemId}:${enemy.uid}:${inventory[itemId] || 0}`)) return;

    changeInventory(itemId, -1);

    trackDaily('itemUse');

    const capturedBattle = battle; const capturedParty = party; const capturedEnemy = enemy; const capturedBox = box || [];

    const chance = catchChanceForItem(item);

    const success = Math.random() < chance;

    const capKey = Date.now();

    const cap = (stage: 'throw' | 'suck' | 'wiggle' | 'break') => setBattle({ ...capturedBattle, phase: 'busy', capture: { itemId, stage, key: capKey }, log: [`You threw a ${item.name} at ${speciesOf(capturedEnemy).name}...`] });

    cap('throw');

    setTimeout(() => cap('suck'), spd(650));

    setTimeout(() => cap('wiggle'), spd(1300));

    const doResolve = () => {

      if (success) {

        /* Catch rate is identical for shinies; the flag carries over. */

        const caught = { ...capturedEnemy };

        if ([...capturedParty, ...capturedBox].some((m) => m.uid === caught.uid)) caught.uid = `m${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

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

        const toBox = capturedParty.length >= partyCap;

        if (toBox) setBox([...capturedBox, caught]); else setParty([...capturedParty, caught]);

        const catchTrainerLog = awardTrainerXp((15 + caught.level * 5) / 2 + (speciesOf(caught).legendary ? 200 : 0));

        setBattle({

          ...capturedBattle, phase: 'done', result: 'caught', capture: { itemId, stage: 'caught', key: capKey },

          log: [caught.shiny

            ? `✨ Gotcha! The SHINY ${speciesOf(caught).name} was caught and joined your party! ✨`

            : `Gotcha! ${speciesOf(caught).name} was caught and ${toBox ? 'sent to your Beast Box' : 'joined your party'}!${caught.heldItem ? ` It was holding a ${ITEMS[caught.heldItem]?.name}!` : ''}`,

          ...(catchTrainerLog ? [catchTrainerLog] : [])],

        });

      } else {

        const logs = [`Oh no! ${speciesOf(capturedEnemy).name} broke free!`];

        const r = resolveEnemyTurn(capturedParty, capturedBattle.playerIndex, capturedEnemy, capturedBattle.boosts);

        logs.push(...r.logs);

        setParty(r.party);

        enemyLungeSoon();

        setBattle({

          ...capturedBattle, playerIndex: r.activeIndex, log: logs, capture: undefined,

          boosts: r.activeIndex !== capturedBattle.playerIndex ? { ...ZERO_BOOSTS } : capturedBattle.boosts,

          phase: r.lost ? 'done' : 'menu', result: r.lost ? 'lost' : undefined,

        });

      }

    };

    /* three wiggles on a catch, fewer before a break-free */

    const wiggleMs = success ? 1950 : 650 + Math.floor(Math.random() * 2) * 650;

    setTimeout(() => {

      if (success) doResolve();

      else { cap('break'); setTimeout(doResolve, spd(700)); }

    }, spd(1300 + wiggleMs));

  }

  /* Healing items in battle first ask who to use them on (party picker),

     so revives and tonics can target any party member. */

  function chooseBattleHealing(itemId: string) {

    if (!battle || !enemy || !activeMon || battle.phase !== 'items') return;

    const item = ITEMS[itemId];

    if (!item) return;

    if ((inventory[itemId] || 0) <= 0) {

      setBattle({ ...battle, log: [`No ${item.name}s left! Buy more at the shop (${item.price} Beast Coins).`] });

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

    if (!item.revive && target.hp >= maxHp(target) && !(item.cure && target.status)) {

      setBattle({ ...battle, log: [`${name} is already at full HP.`] });

      return;

    }

    if (!guardAction(`bitem:${item.id}:${target.uid}:${inventory[item.id] || 0}`)) return;

    changeInventory(item.id, -1);

    trackDaily('itemUse');

    const newHp = item.revive ? Math.max(1, Math.floor(maxHp(target) / 2))

      : item.fullHeal ? maxHp(target)

      : Math.min(maxHp(target), target.hp + (item.heal || 0));

    const healed = party.map((m, i) => i === index ? { ...m, hp: newHp, status: item.cure || item.fullHeal || item.revive ? undefined : m.status, statusTurns: item.cure || item.fullHeal || item.revive ? undefined : m.statusTurns } : { ...m });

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

      setBattle({ ...battle, log: [`No ${item.name}s left! Buy more at the shop (${item.price} Beast Coins).`] });

      return;

    }

    if (!guardAction(`boost:${itemId}:${activeMon.uid}:${inventory[itemId] || 0}`)) return;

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

    if (!guardAction(`run:${enemy.uid}:${activeMon.hp}:${enemy.hp}`)) return;

    const rawChance = battle.kind === 'legendary' || battle.rarity === 'legendary'

      ? 0.3 + battle.boosts.spd * 0.12

      : 0.72 + (statsOf(activeMon).spd * (1 + 0.3 * battle.boosts.spd) - statsOf(enemy).spd) * 0.004;

    const chance = Math.min(0.95, Math.max(0.05, rawChance));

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

    if (!guardAction(`switch:${battle.playerIndex}:${index}:${enemy.hp}`)) return;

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

  const finishedBattleRef = useRef<any>(null);

  function finishBattle() {

    if (!battle || finishedBattleRef.current === battle) return;

    finishedBattleRef.current = battle;

    const b = battle;

    setBattle(null);

    /* Evolution triggers after battle XP / level-ups (and after a catch

       that is already past its threshold), queued one by one. */

    queueEvolutions(party);

    lastTileRef.current = `${Math.floor(posRef.current.x)},${Math.floor(posRef.current.y)}`;

    if (b.result === 'lost' && b.trainerId === 'arena') {

      setArenaStreak(0);

      setParty((p) => p.map((m) => ({ ...m, hp: maxHp(m) })));

      setDialogue({ name: '🏟️ Champion Arena', text: 'Your streak ends here, champion. The arena medics patched your team up free of charge. Come back and start a new streak any time from your party screen!' });

    } else if (b.result === 'lost') {

      setParty((p) => p.map((m) => ({ ...m, hp: maxHp(m) })));

      setMoney((m) => Math.max(0, m - 100));

      /* Fainting respawns in the SAME region: that region's last heal

         center, else its arrival town. Never teleport across regions. */

      const cur = (region || 'vale') as 'vale' | 'astra';

      const saved = (lastHealByRegion && lastHealByRegion[cur]) || (lastHeal && (lastHeal.region || 'vale') === cur ? lastHeal : null);

      const arrival = REGION_ARRIVAL[cur];

      const home = saved && typeof saved.x === 'number' ? saved : cur === 'astra'

        ? { x: arrival.x, y: arrival.y, zone: 'Lumenfall', region: 'astra' as const }

        : { x: 13, y: 95, zone: 'Bramblevale Town', region: 'vale' as const };

      posRef.current = { x: home.x, y: home.y };

      zoneRef.current = home.zone; setLocation(home.zone);

      setDialogue({ name: 'Nurse Poppy', text: `Oh dear, your team fainted out in the ${cur === 'astra' ? 'Astra Reach' : 'valley'}! I patched everyone up here in ${home.zone}. Rest at any red-roofed heal center and you'll wake up at the last one you used.` });

    } else if (b.kind === 'legendary' && b.result === 'won') {

      /* Fainting a legendary never loses it: the shrine reawakens after healing. */

      setDialogue({ name: 'Ancient Shrine', text: 'The legendary dissolved into light, but its aura still hums in the altar stones. Heal your party and challenge the shrine again whenever you are ready.' });

    } else if (b.kind === 'legendary' && b.result === 'caught') {

      showNotice('Legendary caught! Its shrine has gone dormant.');

    } else if (b.kind === 'gym' && b.trainerId === 'gym4' && b.result === 'won') {

      setDialogue({ name: 'Gym Leader Sylva', text: 'You weathered every thorn! The Verdant Badge is yours - one badge down, seven to go. Mirrorport awaits east!' });

    } else if (b.kind === 'gym' && b.trainerId === 'gym5' && b.result === 'won') {

      setDialogue({ name: 'Gym Leader Nami', text: 'You slipped past the whole reef! The Coral Badge is yours - seven badges down. One left: Bram in Dunehaven!' });

    } else if (b.kind === 'gym' && b.trainerId === 'gym6' && b.result === 'won') {

      setDialogue({ name: 'Gym Leader Bram', text: 'Unmoved, unburied! The Dune Badge is yours - all eight badges, champion of the whole valley! Every gate stands open.' });

    } else if (b.kind === 'gym' && b.trainerId === 'gym7' && b.result === 'won') {

      setDialogue({ name: 'Gym Leader Vesper', text: 'You chose the one future where you win! The Crystal Badge is yours - five badges down. The Cinder Hills burn south!' });

    } else if (b.kind === 'gym' && b.trainerId === 'gym8' && b.result === 'won') {

      setDialogue({ name: 'Gym Leader Volta', text: 'The storm breaks! The Storm Badge is yours - three badges down. Frostpeak and the Summit climb north!' });

    } else if (b.kind === 'gym' && b.trainerId === 'gym3' && b.result === 'won') {

      setDialogue({ name: 'Gym Leader Marina', text: 'You rode every wave! The Mirror Badge is yours — two badges down. Cross the bridge to Pebblebrook Crossing, then north to Stormreach!' });

    } else if (b.kind === 'gym' && b.trainerId === 'gym2' && b.result === 'won') {

      setDialogue({ name: 'Gym Leader Pyra', text: 'Blazing teamwork! The Emberfall Badge is yours — six badges down, champion. Coral Bay glitters west!' });

    } else if (b.kind === 'gym' && b.trainerId === 'arena' && b.result === 'won') {

      setDialogue({ name: '🏟️ Champion Arena', text: 'Another win! Your streak grows. Heal up, then challenge the next team from your party screen whenever you are ready.' });

    } else if (b.kind === 'gym' && b.trainerId && /^gym\dr$/.test(b.trainerId) && b.result === 'won') {

      setDialogue({ name: b.title, text: 'What a rematch! Come back any time, champion. We will be ready.' });

    } else if (b.kind === 'gym' && b.result === 'won') {

      setDialogue({ name: 'Captain Marisol', text: 'Marvelous teamwork! The Summit Badge is yours - four badges down, halfway to legend. Crystalford sparkles south!' });

    } else if (b.kind === 'trainer' && b.trainerId && b.result === 'won') {

      setDialogue({ name: b.title, text: TRAINERS[b.trainerId].winLine });

    } else if (b.result === 'caught') {

      showNotice('New friend added to your party!');

    }

  }

  return { enemy, activeMon, catchChanceForItem, playerAttack, throwBall, chooseBattleHealing, applyBattleItemTo, useBattleBoost, runAway, switchMonster, finishBattle };

}

