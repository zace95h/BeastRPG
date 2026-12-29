import { useEffect, useRef, useState } from 'react';
import {
  Backpack, BookOpen, CheckCircle2,
  Circle, CircleDot, Coins, FlaskConical, Heart, HelpCircle, Loader2, LogOut, Map as MapIcon,
  MessageCircle, Minus, PawPrint, Play, Plus, RefreshCw, Save, ScrollText, Search, Send, Settings, Sparkles,
  Store, Swords, Trash2, Trophy, UserPlus, X,
} from 'lucide-react';
import { BUILDING_IMGS, PROP_IMGS, SPRITE_IMGS, TERRAIN_IMGS, TILE_TEXTURE, preloadSprites } from './game-assets';
import { EVOLUTIONS, ITEMS, ITEM_CATEGORIES, ITEM_LIST, MOVES, SHRINE_LEGENDARIES, SPECIES, STARTERS, TYPE_COLORS, awardXp, damageCalc, effectiveness, makeMonster, maxHp, movesOf, normalizeInventory, ppMax, resolveSpeciesId, rollShiny, sellPriceOf, setShinyCharmUntilMs, shinyFilter, speciesOf, stageLabel, stageOf, starterInventory, statsOf, xpNeed } from './game-monsters';
import type { Inventory, ItemCategory, ItemDef, Monster, Species } from './game-monsters';
import { BUILDINGS, ENCOUNTERS, EVO_LEVEL_OF, FINAL_LEVELS, FINAL_POOLS, FLOWERBEDS, FOUNTAIN, GYM2_TEAM, GYM3_TEAM, GYM4_TEAM, GYM5_TEAM, GYM6_TEAM, GYM7_TEAM, GYM8_TEAM, GYM_TEAM, LAMPS, LEGENDARY_RATES, MAP, MAP_H, MAP_W, NIGHT_POOL, NPCS, SHRINES, SIGNS, SPAWN_WEIGHTS, STAGE2_LEVELS, STAGE2_POOLS, TRAINERS, WEATHER_ICON, WEATHER_POOLS, WILD_ROAMERS, ZONE_FLAG, collides, doorFront, eligibleSpawnWeights, isNightMinute, makeWanderers, pick, randLevel, rollRoamerPresence, shrineOf, spawnStagePercents, tileAt, weatherAtMinute, zoneAt } from './game-world';
import type { Building, Npc, RarityTier, Shrine, Wanderer, Weather } from './game-world';
import { COSMETICS, COSMETIC_SLOTS, FAKE_CHAT, GEM_BOOSTS, GEM_BUNDLES, SPECIAL_OFFERS, ZERO_BOOSTS, cosmeticById, buildObjectives, buildQuestDerived, useGemStore, useItemsShop, useDexEvolution, useAuthSetup, useSaveProfile, coreJson, dailyQuestsForDate, emptyCounters, emptyGemBoosts, formatCountdown, formatLastPlayed, freshDaily, legendaryCaughtCount, localDateKey, profileDisplayName, rewardLabel, sanitizeDaily, validateTrainerName, zonesVisitedCount , api, sbAuth, sbEnsureSession, sbSignOut } from './game-systems';
import type { Battle, ChatMsg, CheckoutOffer, CosmeticDef, DailyQuestState, DexState, Dialogue, EvolutionJob, GemBoostState, LifetimeCounters, ProfileRecord, PurchaseRecord, SavedGame } from './game-systems';
import { useBattleActions, useBattleStarters } from './game-battles';
import { useOverworld } from './game-overworld';
import { use3DRenderer, useCanvasWorld } from './game-renderer';
import { HpBar, ItemIcon, MonsterSprite, ShinyBadge, ShinySparkles, TypeChip, makeJoystickHandlers, resolveEnemyTurn } from './game-ui';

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
  useEffect(() => { setShinyCharmUntilMs(gemBoosts.shinyCharmUntil || 0); }, [gemBoosts.shinyCharmUntil]);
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
  const { markDex, eligibleEvolutions, queueEvolutions, currentEvo, currentEvoKey, cancelEvolution, finishEvolutionStep } = useDexEvolution({
    setDex, evoCancelledRef, setEvoQueue, evoAppliedRef, setParty, party, bumpCounters, evoQueue, evoTimersRef, evoPhase, changeInventory, setEvoShowNew, setEvoFlashWhite, setEvoPhase,
  });
  const { loadProfiles, handleAuth, handleSignOutAccount, markVisited, enterWorld, playGuest, confirmCreateName, chooseStarter } = useAuthSetup({
    setLoadingSave, setProfilesError, setSbUser, setProfiles, authEmail, authPassword, setStatus, setAuthBusy, setAuthFlow, started, setChat, chatScrollRef, chat, chatOpen, setFlags, posRef, faceRef, zoneRef, roamerPresenceRef, roamerHiddenRef, trackDailyZone, setLocation, lastTileRef, setBattle, setPanel, setShrinePopup, setLogoutArmed, startedRef, setStarted, showToast, setGuestMode, guestRef, setPendingTrainerName, newTrainerName, profiles, creatingProfile, guestMode, pendingTrainerName, setParty, setMoney, setInventory, setXpBoostLeft, setPickerItem, setShopMsg, setGems, setCosmeticsOwned, setCosmeticsEquipped, setGemBoosts, setPurchaseHistory, setMonthlyPass, updateDaily, updateCounters, setClaimedAchievements, setQuestTab, setQuestNotice, prevClaimableRef, setStoreOpen, setCheckout, setPendingSpend, setInsufficient, setStoreMsg, setBadge, setDex, setDexShinyIds, setEvoQueue, evoCancelledRef, setTrainerName, setProfileCreatedAt, setSavedRecord, savedRecordRef, lastSavedJsonRef, lastSavedPosRef, setAutosaveStatus, setLastSavedTime, pendingSaveRef, setCreatingProfile, coreJson, setDialogue, SPAWN,
  });
  const { loginProfile, openProfile, submitRename, performSave, saveGame, logout, deleteProfile } = useSaveProfile({
    saveStateRef, posRef, setGuestMode, guestRef, setTrainerName, setProfileCreatedAt, setSavedRecord, savedRecordRef, pendingSaveRef, lastSavedJsonRef, setAutosaveStatus, setLastSavedTime, setRenameTarget, setRenameError, setParty, setMoney, setInventory, setXpBoostLeft, setGems, setCosmeticsOwned, setCosmeticsEquipped, setGemBoosts, setPurchaseHistory, setMonthlyPass, setStoreOpen, setCheckout, setPendingSpend, setInsufficient, setStoreMsg, setPickerItem, setShopMsg, setFlags, setBadge, updateDaily, updateCounters, seedCounters, setClaimedAchievements, setQuestTab, setQuestNotice, prevClaimableRef, setDex, setDexShinyIds, evoCancelledRef, setDialogue, enterWorld, showNotice, lastSavedPosRef, queueEvolutions, SPAWN, setRenameText, renameTarget, renameText, profiles, startedRef, saveInFlightRef, saveQueuedRef, setProfiles, started, guestMode, party, money, inventory, xpBoostLeft, flags, badge, dex, location, trainerName, gems, cosmeticsOwned, cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements, setStatus, battle, currentEvo, logoutArmed, setLogoutArmed, setStarted, setBattle, setPanel, setShrinePopup, setEvoQueue, setPendingTrainerName, setShopQty, setAuthFlow, setSbUser, deleteTarget, deleteConfirmText, setDeleteError, setDeleteTarget, setDeleteConfirmText,
  });
  /* ---------- battles ---------- */
  const { startEncounter, startShrineBattle, startWild, startTrainer, startGym, startGym2, startGym3, startGym4, startGym5, startGym6, startGym7, startGym8 } = useBattleStarters({
    setDialogue, setPanel, markDex, party, setBattle, trackDaily, announceLegend, announceShiny, setShrinePopup, posRef, flags, clockMinRef,
  });
  const { enemy, activeMon, catchChanceForItem, playerAttack, throwBall, chooseBattleHealing, applyBattleItemTo, useBattleBoost, runAway, switchMonster, finishBattle } = useBattleActions({
    announceLegend, announceShiny, battle, bumpCounters, changeInventory, gemBoosts, inventory, lastTileRef, markDex, party, partyCap, playFx, posRef, queueEvolutions, setBadge, setBattle, setDialogue, setFlags, setHitSide, setLocation, setLunge, setMoney, setParty, setXpBoostLeft, showDmgPop, showNotice, trackDaily, xpBoostLeft, zoneRef,
  });

  /* ---------- overworld interactions ---------- */
  const { findInteractable, interact, dialogueAction } = useOverworld({
    badge, battle, bumpCounters, changeInventory, clockMinRef, currentEvo, dialogue, flags, inventory, panel, party, posRef, setDialogue, setFlags, setPanel, setParty, setShopMsg, setShrinePopup, showNotice, shrinePopup, startEncounter, startGym, startGym2, startGym3, startGym4, startGym5, startGym6, startGym7, startGym8, startTrainer, started, storeOpen, trackDaily,
  });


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
  use3DRenderer({
    started, glRef, canvasRef, avatarRef, badge, camHeightRef, camYawRef, clockMinRef, companionPosRef, cosmeticsEquipped, faceRef, posRef, stateRef, viewRef, wanderersRef,
  });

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
  useCanvasWorld({
    battle, bigmapRef, camYawRef, canvasRef, clockAccRef, clockMinRef, companionPosRef, cosmeticsEquipped, currentEvo, currentEvoKey, dialogue, faceRef, findInteractable, flags, interact, joyRef, keysRef, lastTileRef, markVisited, minimapBaseRef, minimapRef, nearbyTrainerRef, panel, party, posRef, promptKeyRef, roamerHiddenRef, roamerPresenceRef, setClock, setLocation, setNearbyTrainerId, setPrompt, showToast, shrinePopup, startEncounter, startWild, started, stateRef, storeOpen, trackDailyZone, trainerName, wanderersRef, zoneRef,
  });

  /* ---------- DEMO gem store logic (no real payments) ---------- */
  const { openStore, startStripeCheckout, payDemo, requestSpend, confirmSpend, toggleEquip, claimMonthlyPass, restorePurchases } = useGemStore({
    storeTab, setStoreTab, setStoreMsg, setStoreOpen, setStoreNow, setPurchaseHistory, setGems, changeInventory, setMonthlyPass, guestMode, setCheckout, showNotice, checkout, started, purchaseHistory, scheduleSaveSoon, gems, gemBoosts, setInsufficient, setPendingSpend, pendingSpend, setCosmeticsOwned, setCosmeticsEquipped, setGemBoosts, partyCap, cosmeticsEquipped, monthlyPass,
  });
  /* ---------- items / shop ---------- */
  /* Autosave promptly after a buy/sell/use (the debounced effect also
     covers it; this just makes the save land sooner). No-op for guests. */
  function scheduleSaveSoon() {
    setTimeout(() => { void performSave(); }, 400);
  }
  const { buyItem, sellItem, useItemOutside, usePotionOutside, sendChat } = useItemsShop({
    battle, setShopMsg, money, setStatus, setMoney, changeInventory, inventory, scheduleSaveSoon, showNotice, trackDaily, setXpBoostLeft, xpBoostLeft, party, setParty, eligibleEvolutions, setPanel, setPickerItem, queueEvolutions, evoQueue, setEvoQueue, potions, chatInput, setChat, trainerName, setChatInput,
  });
  /* ---------- virtual joystick ---------- */
  const { start: joyStart, update: joyUpdate, end: joyEnd } = makeJoystickHandlers(joyBaseRef, joyActiveRef, joyRef, setKnob);
  const { start: viewStart, update: viewUpdate, end: viewEnd } = makeJoystickHandlers(viewBaseRef, viewActiveRef, viewRef, setViewKnob);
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

  const { trainersBeaten, objectives } = buildObjectives(party.length, flags, dex, badge);

  /* ---------- Daily Quests + Achievements (derived for render) ---------- */
  const { todayKey, todaysDailyDefs, effectiveDaily, achievements, bonusReady, claimableCount, claimableAchievementIds } =
    buildQuestDerived({ dailyQuests, flags, dex, counters, partyLength: party.length, trainersBeaten, badge, playerLevel, claimedAchievements });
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
    : autosaveStatus === 'saved' ? `Saved ✓ ${lastSavedTime} · structure13`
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
