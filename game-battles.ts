import { SPECIES, makeMonster, movesOf, ppMax, rollShiny } from './game-monsters';
import type { Monster } from './game-monsters';
import { ENCOUNTERS, EVO_LEVEL_OF, FINAL_LEVELS, FINAL_POOLS, GYM2_TEAM, GYM3_TEAM, GYM4_TEAM, GYM5_TEAM, GYM6_TEAM, GYM7_TEAM, GYM8_TEAM, GYM_TEAM, LEGENDARY_RATES, NIGHT_POOL, SHRINES, STAGE2_LEVELS, STAGE2_POOLS, TRAINERS, WEATHER_POOLS, eligibleSpawnWeights, isNightMinute, pick, randLevel, weatherAtMinute, zoneAt } from './game-world';
import type { Npc, RarityTier, Shrine } from './game-world';
import { ZERO_BOOSTS } from './game-systems';
import type { Battle } from './game-systems';

/* ---------- battle starters hook ---------- */
export function useBattleStarters(ctx: Record<string, any>) {
  const { setDialogue, setPanel, markDex, party, setBattle, trackDaily, announceLegend, announceShiny, setShrinePopup, posRef, flags, clockMinRef } = ctx;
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
  return { startEncounter, startShrineBattle, startWild, startTrainer, startGym, startGym2, startGym3, startGym4, startGym5, startGym6, startGym7, startGym8 };
}
