import { useRef } from 'react';

import { MOVES, SPECIES, TYPE_POWER, ivOf, ivPercent, ivRating, maxHp, movesOf, natureOf, speciesOf, teachMove } from './game-monsters';

import { BUILDINGS, NPCS, SHRINES, PORTAL_SHRINE, SIGNS, TRAINERS, WARDENS, WARDEN_FLAGS, ASTRA_LEGENDARIES, doorFront, pick, randLevel, tileAt, weatherAtMinute, zoneAt } from './game-world';

import type { Npc, Shrine } from './game-world';

import { GYM_GATES } from './game-systems';


/* ---------- overworld interactions hook ---------- */

export function useOverworld(ctx: Record<string, any>) {

  const actionGuardRef = useRef('');

  const { badge, battle, setLastHeal, bumpCounters, changeInventory, clockMinRef, currentEvo, dialogue, flags, inventory, panel, party, setBox, posRef, setDialogue, setFlags, setPanel, setParty, setShopMsg, setShrinePopup, showNotice, shrinePopup, startEncounter, startGym, startGym2, startGym3, startGym4, startGym5, startGym6, startGym7, startGym8, startTrainer, startGymRematch, startWarden, startArchon, startAstraLegendary, started, storeOpen, playerLevel, trackDaily, money, setMoney, region, teleportRegion, isAdmin } = ctx;

  function healParty(b?: any) {

    if (b && setLastHeal) { const d = doorFront(b); setLastHeal({ x: d.x, y: d.y, zone: zoneAt(d.x, d.y), region: region || 'vale' }); }

    trackDaily('heal');

    bumpCounters({ heals: 1 });

    setParty((p) => p.map((m) => ({ ...m, hp: maxHp(m), status: undefined, statusTurns: undefined })));

    if (setBox) setBox((bx: any[]) => bx.map((m) => ({ ...m, hp: maxHp(m), status: undefined, statusTurns: undefined })));

    setDialogue({ name: 'Nurse Poppy', text: 'All healed! Your party and every beast in your Beast Box are feeling bright and bouncy again. Come back any time.' });

  }

  function triggerDoor(kind: string, b?: any) {

    const gateKey = ({ gymRoute1: 'gym4', gymRoute2: 'gym3', gymRoute3: 'gym8', gymRoute4: 'gym', gymRoute5: 'gym7', gymRoute6: 'gym2', gymRoute7: 'gym5', gymRoute8: 'gym6' } as Record<string, string>)[kind] || kind;

    const gate = GYM_GATES[gateKey];

    if (gate) {

      const ownBadge = kind === 'gymRoute4' ? badge : flags[kind === 'gymRoute6' ? 'badge2' : kind === 'gymRoute2' ? 'badge3' : kind === 'gymRoute1' ? 'badge4' : kind === 'gymRoute7' ? 'badge5' : kind === 'gymRoute8' ? 'badge6' : kind === 'gymRoute5' ? 'badge7' : 'badge8'];

      const prevOk = !gate.prevFlag || (gate.prevFlag === 'badge' ? badge : flags[gate.prevFlag]);

      if (!ownBadge && !prevOk) {

        setDialogue({ name: `🔒 Gym ${gate.route} · Locked`, text: `The attendant shakes their head. "Gym ${gate.route} only accepts challengers holding the ${gate.prevBadgeName}. Beat Gym ${gate.route - 1} first, then come back."` });

        return;

      }

      if (!ownBadge && playerLevel < gate.minLevel) {

        setDialogue({ name: `🔒 Gym ${gate.route} · Locked`, text: `The attendant checks your trainer card. "Gym ${gate.route} requires trainer Lv${gate.minLevel}. You are Lv${playerLevel}. Win battles, catch monsters and claim quests to earn trainer XP, then challenge ${gate.leader}."` });

        return;

      }

    }

    if (kind === 'warden') {

      const town = b ? zoneAt(b.x + 2, b.y + 2) : '';

      const w = WARDENS[town];

      if (!w) { setDialogue({ name: 'Warden Hall', text: 'The hall is quiet.' }); return; }

      const seals = WARDEN_FLAGS.filter((f) => flags[f]).length;

      const leg = ASTRA_LEGENDARIES.find((l) => l.town === town);

      if (flags[w.flag] && leg && !flags[`legend_caught_${leg.id}`]) {

        setDialogue({ name: w.name, text: `You hold my seal, so I will show you what sleeps near ${town}. The legendary ${leg.id === 'aurorath' ? 'Aurorath' : 'Eclipsara'} (Lv ${leg.level}) can be challenged here. Faint it or lose and it returns after you heal. Ready?`, actionId: `astra_legend:${leg.id}`, actionLabel: '✨ Challenge the legendary' });

      } else if (flags[w.flag]) {

        setDialogue({ name: w.name, text: `The ${w.seal} suits you. Fancy a rematch? My full team, about 20 levels stronger.`, actionId: `warden:${town}`, actionLabel: '⚔️ Warden rematch' });

      } else {

        setDialogue({ name: `${w.title} · ${w.name}`, text: `${w.line} Win and the ${w.seal} is yours (${seals}/6 seals held). Heal first, then challenge me.`, actionId: `warden:${town}`, actionLabel: `⚔️ Challenge ${w.name}` });

      }

      return;

    }

    if (kind === 'citadel') {

      const seals = WARDEN_FLAGS.filter((f) => flags[f]).length;

      if (flags.archon_defeated && !flags.legend_caught_astralsteed) {

        setDialogue({ name: 'The Archon', text: 'The Citadel guardian, Astralsteed (Lv 55), will test the trainer who united two worlds. Challenge it?', actionId: 'astra_legend:astralsteed', actionLabel: '✨ Challenge Astralsteed' });

      } else if (flags.archon_defeated) {

        setDialogue({ name: 'The Archon', text: 'Two worlds, one sky. Fancy a rematch, about 20 levels stronger?', actionId: 'archon', actionLabel: '⚔️ Archon rematch' });

      } else if (seals >= 6 || isAdmin) {

        setDialogue({ name: 'Astral Citadel', text: 'Six seals open the crystal doors. The Archon waits with a team of eight (Lv 50-57). Win, and the Vale and Astra Reach merge permanently. Ready?', actionId: 'archon', actionLabel: '⚔️ Challenge the Archon' });

      } else {

        setDialogue({ name: 'Astral Citadel', text: `Crystal doors, sealed. The Archon receives only trainers holding all six Warden Seals. You hold ${seals}/6.` });

      }

      return;

    }

    if (kind === 'heal') healParty(b);

    else if (kind === 'shop') {

      setDialogue({

        name: 'Shopkeeper June',

        text: 'Welcome in! We stock balls of every kind, tonics and revives, battle charms, XP candy, even an evolution stone — and I buy items back at half price. Ultra Balls (800) are what you want for the legendary shrines!',

        actionId: 'shop', actionLabel: 'Browse the shop',

      });

    } else if (kind === 'gymRoute4') {

      if (badge) setDialogue({ name: 'Captain Marisol', text: 'Back to visit, champion? That Summit Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym1r', actionLabel: '⚔️ Rematch Marisol (Lv 59-64)' });

      else setDialogue({

        name: 'Gym 4 · Summit Gym',

        text: 'Captain Marisol leads a team of five (levels 39-44) here at the Summit, the fourth gym on the road. Heal in Frostpeak first, bring tonics, and mind type matchups. Win her Summit Badge to open Crystalford. Ready to challenge her?',

        actionId: 'gym', actionLabel: 'Challenge the Gym Leader',

      });

    } else if (kind === 'gymRoute6') {

      if (flags.badge2) setDialogue({ name: 'Gym Leader Pyra', text: 'Back to visit, champion? That Emberfall Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym2r', actionLabel: '⚔️ Rematch Pyra (Lv 72-78)' });

      else setDialogue({

        name: 'Gym 6 · Emberfall Gym',

        text: 'Gym Leader Pyra leads a fire-forged team of six (levels 52-58) here in Emberfall Basin, the sixth gym on the road. Heal at the basin heal center east first, bring tonics, and mind type matchups — Splash douses Ember! Win her Emberfall Badge to open Coral Bay. Ready to challenge her?',

        actionId: 'gym2', actionLabel: 'Challenge Gym Leader Pyra',

      });

    } else if (kind === 'gymRoute2') {

      if (flags.badge3) setDialogue({ name: 'Gym Leader Marina', text: 'Back to visit, champion? That Mirror Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym3r', actionLabel: '⚔️ Rematch Marina (Lv 46-50)' });

      else setDialogue({

        name: 'Gym 2 · Mirrorport Gym',

        text: 'Gym Leader Marina leads a tide-forged Splash team of four (levels 26-30) here in Mirrorport, the second gym on the road. Heal at the heal center northwest first, bring tonics, and mind type matchups — Leaf drinks Splash, Spark zaps it! Win her Mirror Badge to cross to Pebblebrook and Stormreach. Ready to challenge her?',

        actionId: 'gym3', actionLabel: 'Challenge Gym Leader Marina',

      });

    } else if (kind === 'gymRoute1') {

      if (flags.badge4) setDialogue({ name: 'Gym Leader Sylva', text: 'Back to visit, champion? That Verdant Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym4r', actionLabel: '⚔️ Rematch Sylva (Lv 40-43)' });

      else setDialogue({

        name: 'Gym 1 · Verdant Hollow Gym',

        text: 'Gym Leader Sylva leads a Leaf team of three (levels 20-23) here in Verdant Hollow, the first gym on the road. Heal at the town heal center first, bring tonics, and mind type matchups - Ember scorches Leaf, Frost wilts it! Win her Verdant Badge to open Mirror Lake and Mirrorport. Ready to challenge her?',

        actionId: 'gym4', actionLabel: 'Challenge Gym Leader Sylva',

      });

    } else if (kind === 'gymRoute7') {

      if (flags.badge5) setDialogue({ name: 'Gym Leader Nami', text: 'Back to visit, champion? That Coral Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym5r', actionLabel: '⚔️ Rematch Nami (Lv 79-85)' });

      else setDialogue({

        name: 'Gym 7 · Coral Bay Town Gym',

        text: 'Gym Leader Nami leads a Splash and Leaf team of seven (levels 59-65) here in Coral Bay Town, the seventh gym on the road. Heal at the town heal center first, bring tonics, and mind type matchups - Spark zaps Splash, Ember scorches Leaf! Win her Coral Badge to open Dunehaven. Ready to challenge her?',

        actionId: 'gym5', actionLabel: 'Challenge Gym Leader Nami',

      });

    } else if (kind === 'gymRoute8') {

      if (flags.badge6) setDialogue({ name: 'Gym Leader Bram', text: 'Back to visit, champion? That Dune Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym6r', actionLabel: '⚔️ Rematch Bram (Lv 85-88)' });

      else setDialogue({

        name: 'Gym 8 · Dunehaven Gym',

        text: 'Gym Leader Bram leads a Stone team of eight (levels 65-72) here in Dunehaven, the final gym on the road. Heal at the town heal center first, bring tonics, and mind type matchups - Splash erodes Stone, Leaf cracks it! Win his Dune Badge and the whole valley is yours. Ready to challenge him?',

        actionId: 'gym6', actionLabel: 'Challenge Gym Leader Bram',

      });

    } else if (kind === 'gymRoute5') {

      if (flags.badge7) setDialogue({ name: 'Gym Leader Vesper', text: 'Back to visit, champion? That Crystal Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym7r', actionLabel: '⚔️ Rematch Vesper (Lv 65-71)' });

      else setDialogue({

        name: 'Gym 5 · Crystalford Gym',

        text: 'Gym Leader Vesper leads a Shade team of six (levels 45-51) here in Crystalford, the fifth gym on the road. Heal at the town heal center first, bring tonics, and mind type matchups - Frost and Spark light up Shade! Win her Crystal Badge to open the Cinder Hills and Emberfall. Ready to challenge her?',

        actionId: 'gym7', actionLabel: 'Challenge Gym Leader Vesper',

      });

    } else if (kind === 'gymRoute3') {

      if (flags.badge8) setDialogue({ name: 'Gym Leader Volta', text: 'Back to visit, champion? That Storm Badge suits you. Fancy a rematch? My team is about 20 levels stronger now!', actionId: 'gym8r', actionLabel: '⚔️ Rematch Volta (Lv 53-57)' });

      else setDialogue({

        name: 'Gym 3 · Stormreach Town Gym',

        text: 'Gym Leader Volta leads a Spark team of four (levels 33-37) here in Stormreach Town, the third gym on the road. Heal at the town heal center first, bring tonics, and mind type matchups - Stone grounds Spark, Leaf shrugs it off! Win her Storm Badge to open Frostpeak and the Summit. Ready to challenge her?',

        actionId: 'gym8', actionLabel: 'Challenge Gym Leader Volta',

      });

    } else if (kind === 'house') {

      setDialogue({ name: 'A cozy home', text: 'Warm light spills from the windows and something delicious is cooking inside. A tiny beast-sized door flap swings in the breeze.' });

    } else {

      setDialogue({ name: 'Professor Wren\'s Lab', text: 'Through the window you see Professor Wren watering a very smug-looking plant while a Caphopper naps on her desk. Best not to disturb her.' });

    }

  }

  function talkToNpc(npc: Npc) {

    if (npc.id === 'judge_vera') {

      const lead = party[0];

      if (!lead) { setDialogue({ name: npc.name, text: 'Bring me a beast to judge first.' }); return; }

      const iv = ivOf(lead); const s = speciesOf(lead);

      const best = (['hp', 'atk', 'def', 'spd'] as const).reduce((a, b) => iv[b] > iv[a] ? b : a);

      setDialogue({ name: npc.name, text: `${s.name}... ${ivRating(lead)} overall, ${ivPercent(lead)}% IVs. HP ${iv.hp} · ATK ${iv.atk} · DEF ${iv.def} · SPD ${iv.spd}. Its finest stat is ${best.toUpperCase()}${iv[best] === 31 ? ' — flawless, it simply cannot be better!' : '.'} Nature: ${natureOf(lead).name}.` });

      return;

    }

    if (npc.id === 'tutor_kai') {

      const lead = party[0];

      if (!lead) { setDialogue({ name: npc.name, text: 'Bring me a beast to teach first.' }); return; }

      const s = speciesOf(lead);

      const moveId = s.evoMove && !movesOf(lead).includes(s.evoMove) ? s.evoMove : TYPE_POWER[s.type];

      setDialogue({ name: npc.name, text: `I can teach ${s.name} ${MOVES[moveId].name} (${MOVES[moveId].type}, ${MOVES[moveId].power} power) for 5,000 Beast Coins. You have ${money ?? 0}.`, actionId: 'tutor', actionLabel: `Teach ${MOVES[moveId].name} · 5,000 Beast Coins` });

      return;

    }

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

    if (actionGuardRef.current === 'fish') return;

    actionGuardRef.current = 'fish';

    setTimeout(() => { if (actionGuardRef.current === 'fish') actionGuardRef.current = ''; }, 1600);

    if (!(inventory.valeRod > 0)) {

      setDialogue({ name: 'Mirror Lake', text: 'The water ripples with Splash monsters... but you have no rod. The shop sells a Beast Fishing Rod for 500 Beast Coins — Fisher Aldo swears by it!' });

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

        'Sunpetal Fields': { common: ['lagoonix', 'shellume'], rare: ['tidellume'], min: 7, max: 12 },

        'Pebblebrook Crossing': { common: ['lagoonix', 'shellume', 'chillipen'], rare: ['lagoonaga'], min: 12, max: 18 },

      };

      const pool = pools[zone] || pools['Sunpetal Fields'];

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

        label: b.kind === 'heal' ? 'Heal party' : b.kind === 'shop' ? 'Enter shop' : b.kind === 'warden' ? 'Enter Warden Hall' : b.kind === 'citadel' ? 'Enter the Citadel' : b.kind === 'gymRoute4' || b.kind === 'gymRoute6' || b.kind === 'gymRoute2' || b.kind === 'gymRoute1' || b.kind === 'gymRoute7' || b.kind === 'gymRoute8' || b.kind === 'gymRoute5' || b.kind === 'gymRoute3' ? 'Enter gym' : b.kind === 'house' ? 'Knock on door' : 'Visit lab',

        run: () => triggerDoor(b.kind, b),

      });

    }

    for (const shrine of SHRINES) {

      const caught = !!flags[`legend_caught_${shrine.speciesId}`];

      const sealed = !!shrine.dormant;

      const archonLocked = !!shrine.requiresArchon && !flags.archon_defeated;

      const dormant = caught || sealed || archonLocked;

      const discovered = !!flags[`shrine_discovered_${shrine.speciesId}`];

      consider(Math.hypot(p.x - shrine.x, p.y - shrine.y), 2.1, {

        key: `shrine:${shrine.speciesId}`,

        label: sealed ? 'Examine sealed ancient shrine'

          : archonLocked ? 'Examine the sealed Citadarch shrine'

          : caught ? `Dormant shrine of ${SPECIES[shrine.speciesId].name}`

          : discovered ? `Shrine of ${SPECIES[shrine.speciesId].name}` : 'Examine ancient shrine',

        run: () => openShrine(shrine),

      });

    }

    consider(Math.hypot(p.x - PORTAL_SHRINE.x, p.y - PORTAL_SHRINE.y), 2.1, {

      key: 'shrine:portal',

      label: region === 'astra' ? 'Return through the shrine' : 'Examine the portal shrine',

      run: () => {

        if (region === 'astra') { teleportRegion('vale'); return; }

        if (playerLevel >= 60 || isAdmin) { teleportRegion('astra'); return; }

        setDialogue({ name: 'Portal Shrine', text: `The crystal hums with violet light and the runes form a ring like a doorway. A voice like wind through crystal: "Only a trainer of level 60 may pass to the Astra Reach. You are level ${playerLevel}."` });

      },

    });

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

    const gk = `dlg:${dialogue.actionId}:${dialogue.name}`;

    if (actionGuardRef.current === gk) return;

    actionGuardRef.current = gk;

    setTimeout(() => { if (actionGuardRef.current === gk) actionGuardRef.current = ''; }, 900);

    if (dialogue.actionId.startsWith('warden:')) startWarden(dialogue.actionId.slice(7));

    else if (dialogue.actionId === 'archon') startArchon();

    else if (dialogue.actionId.startsWith('astra_legend:')) startAstraLegendary(dialogue.actionId.slice(13));

    else if (/^gym\dr$/.test(dialogue.actionId)) startGymRematch(Number(dialogue.actionId[3]));

    else if (dialogue.actionId === 'gym') startGym();

    else if (dialogue.actionId === 'gym2') startGym2();

    else if (dialogue.actionId === 'gym3') startGym3();

    else if (dialogue.actionId === 'gym8') startGym8();

    else if (dialogue.actionId === 'gym7') startGym7();

    else if (dialogue.actionId === 'gym6') startGym6();

    else if (dialogue.actionId === 'gym5') startGym5();

    else if (dialogue.actionId === 'gym4') startGym4();

    else if (dialogue.actionId === 'tutor') {

      const lead = party[0];

      if (!lead) return;

      if ((money ?? 0) < 5000) { setDialogue({ name: 'Tutor Kai', text: `You need 5,000 Beast Coins — you have ${money ?? 0}. Win some trainer battles first.` }); return; }

      const s = speciesOf(lead);

      const moveId = s.evoMove && !movesOf(lead).includes(s.evoMove) ? s.evoMove : TYPE_POWER[s.type];

      const res = teachMove(lead, moveId);

      if ('error' in res) { setDialogue({ name: 'Tutor Kai', text: res.error }); return; }

      setMoney((mm: number) => mm - 5000);

      setParty((p: any[]) => p.map((mm, i) => i === 0 ? res.mon : mm));

      setDialogue({ name: 'Tutor Kai', text: `${s.name} learned ${MOVES[moveId].name}!${res.forgot ? ` It forgot ${res.forgot}.` : ''} Use it well.` });

    }

    else if (dialogue.actionId === 'shop') { setDialogue(null); setShopMsg(''); setPanel('shop'); }

    else if (dialogue.actionId.startsWith('trainer:')) {

      const npc = NPCS.find((n) => n.id === dialogue.actionId!.slice(8));

      if (npc) startTrainer(npc);

    }

  }

  return { findInteractable, interact, dialogueAction };

}

