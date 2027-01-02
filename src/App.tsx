import { useEffect, useRef, useState } from 'react';

import { createPortal } from 'react-dom';

import {

  Backpack, BookOpen, CheckCircle2,

  Circle, CircleDot, Coins, FlaskConical, Heart, HelpCircle, Loader2, LogOut, Map as MapIcon,

  MessageCircle, Minus, PawPrint, Play, Plus, RefreshCw, Save, ScrollText, Search, Send, Settings, Sparkles,

  Store, Swords, Trash2, Trophy, UserPlus, X,

} from 'lucide-react';

import { BUILDING_IMGS, PROP_IMGS, SPRITE_IMGS, TERRAIN_IMGS, TILE_TEXTURE, preloadSprites } from './game-assets';

import { EVOLUTIONS, ITEMS, ITEM_CATEGORIES, ITEM_LIST, MOVES, SHRINE_LEGENDARIES, ASTRA_STARTERS, SPECIES, STARTERS, TYPE_COLORS, awardXp, damageCalc, 
effectiveness, makeMonster, maxHp, movesOf, normalizeInventory, ppMax, resolveSpeciesId, rollShiny, sellPriceOf, setShinyCharmUntilMs, getBattleWeather, 
setBattleWeather, shinyFilter, speciesOf, stageLabel, stageOf, starterInventory, statsOf, xpNeed } from './game-monsters';

import type { Inventory, ItemCategory, ItemDef, Monster, Species } from './game-monsters';

import { BUILDINGS, ENCOUNTERS, EVO_LEVEL_OF, FINAL_LEVELS, FINAL_POOLS, FLOWERBEDS, FOUNTAIN, GYM2_TEAM, GYM3_TEAM, GYM4_TEAM, GYM5_TEAM, GYM6_TEAM, GYM7_TEAM,
 GYM8_TEAM, GYM_TEAM, LAMPS, LEGENDARY_RATES, MAP, MAP_H, MAP_W, NIGHT_POOL, NPCS, SHRINES, SIGNS, SPAWN_WEIGHTS, STAGE2_LEVELS, STAGE2_POOLS, TRAINERS, 
WEATHER_ICON, WEATHER_POOLS, WILD_ROAMERS, ZONE_FLAG, collides, doorFront, eligibleSpawnWeights, isNightMinute, makeWanderers, pick, randLevel, 
rollRoamerPresence, shrineOf, spawnStagePercents, tileAt, weatherAtMinute, zoneAt, setActiveRegion, setAstraSpawnProgression, REGION_ARRIVAL } from 
'./game-world';

import type { RegionId } from './game-world';

import type { Building, Npc, RarityTier, Shrine, Wanderer, Weather } from './game-world';

import { COSMETICS, COSMETIC_SLOTS, GEM_BOOSTS, GEM_BUNDLES, SPECIAL_OFFERS, ZERO_BOOSTS, cosmeticById, buildObjectives, buildQuestDerived, useGemStore, 
useItemsShop, useDexEvolution, useAuthSetup, useSaveProfile, coreJson, dailyQuestsForDate, isAdminSaveId, emptyCounters, emptyGemBoosts, formatCountdown, 
formatLastPlayed, freshDaily, sanitizeMonsterList, legendaryCaughtCount, localDateKey, profileDisplayName, rewardLabel, sanitizeDaily, validateTrainerName, sbUsernameAvailable, 
zonesVisitedCount, walletRpc, trainerLevelFromXp, trainerXpProgress, api, sbAuth, sbEnsureSession, sbSignOut, getLiveBroadcast, setLiveBroadcast, SB_URL, SB_KEY } from 
'./game-systems';

import type { Battle, ChatMsg, CheckoutOffer, CosmeticDef, DailyQuestState, DexState, Dialogue, EvolutionJob, GemBoostState, LifetimeCounters, ProfileRecord, 
PurchaseRecord, SavedGame } from './game-systems';

import { useBattleActions, useBattleStarters, resolveEnemyTurn } from './game-battles';

import { useOverworld } from './game-overworld';

import { use3DRenderer, useCanvasWorld } from './game-renderer';

import { HpBar, ItemIcon, MonsterSprite, ShinyBadge, ShinySparkles, TypeChip, makeJoystickHandlers, BattleScene, BattleArena3D, Hud, EvolutionOverlay, GemStore,
 Panels, TitleScreens } from './game-ui';




/* Diagnostic error trap: never white-screen silently. */

if (typeof window !== 'undefined' && !(window as any).__beastErrTrap) {

  (window as any).__beastErrTrap = true;

  const show = (msg: string) => { if (msg.includes('Error creating WebGL context')) return;

    const d = document.createElement('div');

    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#1a0b2e;color:#ffd7d7;padding:24px;font:14px monospace;white-space:pre-wrap;overflow:auto';

    d.textContent = 'Beast RPG hit a load error:\n\n' + msg;

    document.body.appendChild(d);

  };

  window.addEventListener('error', (e) => show(String((e as ErrorEvent).message || e) + '\n' + String((e as ErrorEvent).filename || '') + ':' + String((e as ErrorEvent).lineno || '')));

  window.addEventListener('unhandledrejection', (e) => show('Unhandled rejection: ' + String((e as PromiseRejectionEvent).reason)));

}


/* ---------------- app ---------------- */


const SPAWN = { x: 24.5, y: 99.5 };


export default function App() {

  const [loadingSave, setLoadingSave] = useState(true);

  const [sbUser, setSbUser] = useState<{ id: string; email?: string } | null>(null);

  const [authEmail, setAuthEmail] = useState('');

  const [authPassword, setAuthPassword] = useState('');

  const [authBusy, setAuthBusy] = useState(false);

  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);

  const [profilesError, setProfilesError] = useState('');

  const [authFlow, setAuthFlow] = useState<'login' | 'create' | 'starter' | 'forgot' | 'reset'>('login');

  const [nameAvailability, setNameAvailability] = useState<'idle' | 'checking' | 'available' | 'taken' | 'unknown'>('idle');

  const [recoveryPassword, setRecoveryPassword] = useState('');

  const [recoveryConfirm, setRecoveryConfirm] = useState('');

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

  const [worldLoading, setWorldLoading] = useState(false);

  const [loadStage, setLoadStage] = useState('Loading…');

  const [battleWarmed, setBattleWarmed] = useState(false);

  const [arenaPrewarm, setArenaPrewarm] = useState(false);

  useEffect(() => {

    if (!started) { setWorldLoading(false); setArenaPrewarm(false); return; }

    setWorldLoading(true); setLoadStage('Loading 3D engine…'); setBattleWarmed(false); setArenaPrewarm(false);

    const t = setTimeout(() => setWorldLoading(false), 14000);

    const prewarmT = setTimeout(() => setArenaPrewarm(true), 8000);

    return () => { clearTimeout(t); clearTimeout(prewarmT); };

  }, [started]);

  useEffect(() => {

    if (!arenaPrewarm) return;

    const t = setTimeout(() => setArenaPrewarm(false), 15000);

    return () => clearTimeout(t);

  }, [arenaPrewarm]);

  const [party, setParty] = useState<Monster[]>([]);

  const [box, setBox] = useState<Monster[]>([]);

  const [money, setMoney] = useState(300);

  const [inventory, setInventory] = useState<Inventory>(() => starterInventory());

  const [xpBoostLeft, setXpBoostLeft] = useState(0);

  /* Gem store state (saved in the profile, default 0 / empty). */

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

  const [trainerXp, setTrainerXp] = useState(0);

  const trainerXpRef = useRef(0);

  trainerXpRef.current = trainerXp;

  const [dialogue, setDialogue] = useState<Dialogue | null>(null);

  const [nearbyTrainerId, setNearbyTrainerId] = useState<string | null>(null);

  const nearbyTrainerRef = useRef<string | null>(null);

  const [notice, setNotice] = useState('');

  const [battle, setBattle] = useState<Battle | null>(null);

  const [lastHeal, setLastHeal] = useState<{ x: number; y: number; zone: string; region?: RegionId } | null>(null);

  const [lastHealByRegion, setLastHealByRegion] = useState<Partial<Record<RegionId, { x: number; y: number; zone: string; region: RegionId }>>>({});

  const regionLoadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Battle resume: snapshot the live battle (enemy, HP, PP, party, items)

     to local storage on every change, so a refresh, crash or dropped

     connection never loses a rare spawn. Restored on next login. */

  const battleRestoreDoneRef = useRef(false);

  useEffect(() => {

    if (!started) { battleRestoreDoneRef.current = false; return; }

    try {

      const raw = localStorage.getItem('bv_battle_snapshot_v1');

      if (raw && trainerName && !guestMode) {

        const snap = JSON.parse(raw);

        const foe = snap?.battle?.enemyTeam?.[snap.battle.enemyIndex];

        const fresh = !snap.at || Date.now() - snap.at < 30 * 24 * 3600 * 1000;

        const snapParty = sanitizeMonsterList(snap.party);

        const snapEnemy = sanitizeMonsterList(snap.battle?.enemyTeam);

        if (snap.trainer === trainerName && (!snap.saveId || snap.saveId === (savedRecordRef.current?.id || '')) && foe && fresh && (foe.hp > 0 || snap.battle.phase === 'done')

          && snapParty.length && snapParty[snap.battle.playerIndex] && snapEnemy[snap.battle.enemyIndex]

          && snapParty.some((m: Monster) => m.hp > 0)) {

          setParty(snapParty);

          if (snap.inventory) setInventory(normalizeInventory({ inventory: snap.inventory }));

          if (typeof snap.money === 'number' && Number.isFinite(snap.money)) setMoney(Math.max(0, Math.floor(snap.money)));

          setBattleWeather(snap.weather || weatherAtMinute(clockMinRef.current));

          setBattle({ ...snap.battle, enemyTeam: snapEnemy, capture: undefined, pendingItem: undefined,

            phase: snap.battle.phase === 'done' ? 'done' : 'menu',

            log: (snap.battle.log || []).filter((l: string) => !String(l).includes('Battle resumed')) });

          showNotice('⚔️ Battle resumed!');

        }

      }

    } catch { /* ignore corrupt snapshot */ }

    battleRestoreDoneRef.current = true;

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [started]);

  useEffect(() => {

    if (!started || guestMode || !trainerName) return;

    try {

      if (battle) {

        localStorage.setItem('bv_battle_snapshot_v1', JSON.stringify(

          { trainer: trainerName, saveId: savedRecordRef.current?.id || '', battle, party, inventory, money, weather: getBattleWeather(), at: Date.now() }));

      } else if (battleRestoreDoneRef.current) {

        localStorage.removeItem('bv_battle_snapshot_v1');

      }

    } catch { /* storage full/blocked: battle just won't resume */ }

  }, [battle, party, inventory, money, started, guestMode, trainerName]);

  const [battleSpeed, setBattleSpeed] = useState<1 | 2>(1);

  const battleSpeedRef = useRef(1);

  battleSpeedRef.current = battleSpeed;

  const [arenaStreak, setArenaStreak] = useState(0);

  const [mapMarker, setMapMarker] = useState<{ x: number; y: number } | null>(null);

  const [pinnedQuest, setPinnedQuest] = useState<string | null>(null);

  const [lunge, setLunge] = useState<'player' | 'enemy' | null>(null);

  const [hitSide, setHitSide] = useState<'player' | 'enemy' | null>(null);

  const [dmgPop, setDmgPop] = useState<{ side: 'player' | 'enemy'; dmg: number; crit: boolean; eff: number; key: number } | null>(null);

  const showDmgPop = (side: 'player' | 'enemy', hit: { dmg: number; crit: boolean; eff: number }, delay = 220) => {

    setTimeout(() => {

      setDmgPop({ side, ...hit, key: Date.now() });

      setTimeout(() => setDmgPop(null), 1100 / battleSpeedRef.current);

    }, delay / battleSpeedRef.current);

  };

  /* Battle animations: type burst on the target, screen shake on crits

     and super-effective hits, MISS pop on a whiff. */

  const [battleFx, setBattleFx] = useState<{ side: 'player' | 'enemy'; type: string; crit: boolean; miss?: boolean; key: number } | null>(null);

  const [shakeKey, setShakeKey] = useState(0);

  const playFx = (side: 'player' | 'enemy', type: string, crit: boolean, eff: number, delay = 200, miss = false) => {

    setTimeout(() => {

      setBattleFx({ side, type, crit, miss, key: Date.now() + Math.random() });

      if (crit || eff > 1) setShakeKey(Date.now());

      setTimeout(() => setBattleFx(null), 750 / battleSpeedRef.current);

    }, delay / battleSpeedRef.current);

  };

  const [panel, setPanel] = useState<'party' | 'box' | 'trade' | 'bag' | 'shop' | 'map' | 'help' | 'dex' | 'settings' | null>(null);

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

  const [region, setRegion] = useState<RegionId>('vale');

  const [regionStash, setRegionStash] = useState<Partial<Record<RegionId, { party: Monster[]; box: Monster[]; money: number; inventory: Inventory }>>>({});

  const [astraStarterChoice, setAstraStarterChoice] = useState(false);

  const [toast, setToast] = useState('');

  const [gatePopup, setGatePopup] = useState('');

  const [prompt, setPrompt] = useState('');

  const [clock, setClock] = useState('10:24');

  const [chat, setChat] = useState<ChatMsg[]>([]);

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

  const viewLastRef = useRef({ x: 0, y: 0 });

  const viewActiveRef = useRef(false);

    const camYawRef = useRef(0);

  const camHeightRef = useRef(9.5);

  const camZoomRef = useRef(1); /* pinch zoom: <1 close in, >1 pulled back */

  const viewPointersRef = useRef(new Map<number, { x: number; y: number }>());

  const pinchDistRef = useRef(0);

  const trainerCooldownRef = useRef(0);

  const clockMinRef = useRef(10 * 60 + 24);

  const clockAccRef = useRef(0);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pendingSaveRef = useRef<{ key: string; json: string } | null>(null);

  const evoCancelledRef = useRef<Set<string>>(new Set());

  const evoTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const evoAppliedRef = useRef<Set<string>>(new Set());

  const savedRecordRef = useRef<{ id: string; value: SavedGame } | null>(null);

  const stateRef = useRef({ party, flags, badge, trainerName, cosmeticsEquipped, mapMarker });

  const regionRef = useRef<RegionId>('vale');

  const playerLevelRef = useRef(1);

  stateRef.current = { party, flags, badge, trainerName, cosmeticsEquipped, mapMarker, playerLevel: playerLevelRef.current, isAdmin: 
isAdminSaveId(savedRecordRef.current?.id) && !flags.admin_player_view };

  /* Autosave plumbing: refs always hold the latest session snapshot so a

     debounced/periodic save never writes stale state or another profile. */

  const startedRef = useRef(false);

  const autoResumeRef = useRef<any>(null);

  const guestRef = useRef(false);

  const saveStateRef = useRef({ party, box, money, inventory, xpBoostLeft, flags, badge, dex, trainerName, createdAt: profileCreatedAt, gems, cosmeticsOwned, 
cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements, trainerXp, regionStash, lastHealByRegion });

  saveStateRef.current = { party, box, money, inventory, xpBoostLeft, flags, badge, dex, trainerName, lastHeal, region, createdAt: profileCreatedAt, gems, 
cosmeticsOwned, cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements, trainerXp, regionStash, lastHealByRegion
 };

  const dailyRef = useRef(dailyQuests);

  const countersRef = useRef(counters);

  const questNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const prevClaimableRef = useRef<Set<string> | null>(null);

  const lastSavedJsonRef = useRef('');

  const lastSavedPosRef = useRef({ ...SPAWN });

  const saveInFlightRef = useRef(false);

  const saveQueuedRef = useRef(false);


  const lead = party.find((m) => m.hp > 0) || party[0];

  const monsterLevel = party.length ? Math.max(...party.map((m) => m.level)) : 1;

  const trainerProg = trainerXpProgress(trainerXp);

  const playerLevel = trainerProg.level;

  regionRef.current = region; playerLevelRef.current = playerLevel; (stateRef.current as any).playerLevel = playerLevel;

  useEffect(() => { if (lastHeal && typeof lastHeal.x === 'number') { const r = (lastHeal.region || 'vale') as RegionId; setLastHealByRegion((m) => (m[r]?.x ===
 lastHeal.x && m[r]?.y === lastHeal.y ? m : { ...m, [r]: { ...lastHeal, region: r } })); } }, [lastHeal]);

  const isAdmin = isAdminSaveId(savedRecordRef.current?.id);

  /* Admin player view: bypass is on by default for the admin save;

     turning player view on (Settings) makes gates and Astra spawn

     stages behave exactly as they do for a normal player. The

     choice is stored in flags, so it saves with the game. */

  const adminBypass = isAdmin && !flags.admin_player_view;

  useEffect(() => { setAstraSpawnProgression(flags, adminBypass); }, [flags, adminBypass]);

  /* Admin section inside Settings: the panel itself lives in game-ui, so

     App portals an Admin section into the Settings section grid (last

     section, scrolls with the rest). Admin accounts only; removed as

     soon as Settings closes. Behaviour is unchanged: the toggle flips

     flags.admin_player_view exactly as the old floating pill did. */

  const [adminSectionHost, setAdminSectionHost] = useState<HTMLElement | null>(null);

  useEffect(() => {

    if (!isAdmin || panel !== 'settings') { setAdminSectionHost(null); return; }

    let host: HTMLElement | null = null;

    let raf = 0;

    let tries = 0;

    const attach = () => {

      const dialog = document.querySelector('section[role="dialog"]');

      const title = dialog?.querySelector('h2')?.textContent || '';

      const scroll = dialog?.children?.[1] as HTMLElement | undefined;

      const grid = scroll?.firstElementChild as HTMLElement | undefined;

      if (dialog && title.includes('Settings') && grid) {

        host = document.createElement('div');

        host.dataset.adminSection = 'true';

        grid.appendChild(host);

        setAdminSectionHost(host);

        return;

      }

      if (tries++ < 30) raf = requestAnimationFrame(attach);

    };

    attach();

    return () => { cancelAnimationFrame(raf); host?.remove(); };

  }, [isAdmin, panel]);

  const teleportRegion = (target: RegionId) => {

    if (battle || currentEvo) { showNotice('Finish what you are doing first, then travel.'); return; }

    if (target !== region) {

      /* Cover the 2D fallback while the 3D renderer rebuilds for the new

         region; use3DRenderer clears this on its first rendered frame.

         Safety timeout so a failed 3D load never strands the player. */

      setWorldLoading(true);

      setLoadStage(target === 'astra' ? 'Travelling to the Astra Reach…' : 'Returning to the Vale…');

      if (regionLoadTimerRef.current) clearTimeout(regionLoadTimerRef.current);

      regionLoadTimerRef.current = setTimeout(() => setWorldLoading(false), 14000);

      /* Remember this region's heal point, restore the target's own

         (never carry a Vale heal center into Astra or vice versa). */

      const healMap = { ...lastHealByRegion };

      if (lastHeal && (lastHeal.region || 'vale') === region) healMap[region] = { ...lastHeal, region };

      setLastHealByRegion(healMap);

      const arrival0 = REGION_ARRIVAL[target];

      setLastHeal(healMap[target] || { x: arrival0.x, y: arrival0.y, zone: target === 'astra' ? 'Lumenfall' : 'Dunehaven', region: target });

    }

    if (target !== region && !flags.regions_merged && !(region === 'astra' && !flags.astra_starter_chosen && !regionStash.vale)) {

      const fresh = target === 'astra'

        ? { party: [] as Monster[], box: [] as Monster[], money: 300, inventory: { valeBall: 10, berryTonic: 5 } as Inventory }

        : { party: [] as Monster[], box: [] as Monster[], money: 300, inventory: starterInventory() };

      const incoming = regionStash[target] || fresh;

      setRegionStash((st) => ({ ...st, [region]: { party, box, money, inventory } }));

      setParty(incoming.party); setBox(incoming.box); setMoney(incoming.money); setInventory(incoming.inventory);

      if (target === 'astra' && !flags.astra_starter_chosen) setAstraStarterChoice(true);

    }

    setActiveRegion(target); setRegion(target);

    const arrival = REGION_ARRIVAL[target];

    posRef.current = { ...arrival };

    companionPosRef.current = { x: arrival.x - 0.9, y: arrival.y + 0.3 };

    const zone = zoneAt(arrival.x, arrival.y);

    zoneRef.current = zone; setLocation(zone);

    wanderersRef.current = makeWanderers();

    roamerPresenceRef.current = rollRoamerPresence(); roamerHiddenRef.current = new Map();

    minimapBaseRef.current = null; setMapMarker(null);

    showNotice(target === 'astra' ? '✨ The Astra Reach — Lumenfall' : '✨ Dunehaven, the Vale');

  };

  useEffect(() => {

    if (region === 'astra' && party.length === 0 && !flags.astra_starter_chosen) setAstraStarterChoice(true);

  }, [region, party.length, flags.astra_starter_chosen]);

  const astraSeals = ['warden_prismere', 'warden_cindervault', 'warden_verdigris', 'warden_galewatch', 'warden_frostveil', 'warden_umbrafen'].filter((f) => 
flags[f]).length;

  const partyCap = region === 'astra' && !flags.regions_merged

    ? 4 + (astraSeals >= 2 ? 1 : 0) + (astraSeals >= 4 ? 1 : 0) + (astraSeals >= 6 ? 1 : 0)

    : 6 + Math.min(2, Math.max(0, gemBoosts.extraSlots || 0));

  /* Permanent merge after the Archon: fold the stashed region into the

     current one once. Current party stays; stashed party joins the box. */

  useEffect(() => {

    if (!flags.regions_merged) return;

    const other = region === 'astra' ? regionStash.vale : regionStash.astra;

    if (!other) return;

    setBox((bx) => { const seen = new Set([...party, ...bx].map((m) => m.uid)); return [...bx, ...[...other.party, ...other.box].filter((m) => !seen.has(m.uid))]; });

    setMoney((m) => m + other.money);

    setInventory((inv) => { const next: any = { ...inv }; for (const [k, v] of Object.entries(other.inventory || {})) next[k] = (next[k] || 0) + (v as number); 
return next; });

    setRegionStash({});

    showNotice('✨ Two worlds merged: teams, boxes, coins and bags are one!');

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [flags.regions_merged, regionStash, region]);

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

  const gatePopupRef = useRef<{ text: string; at: number; open: boolean }>({ text: '', at: 0, open: false });

  function showGatePopup(text: string) {

    const now = Date.now();

    if (gatePopupRef.current.open) return;

    if (gatePopupRef.current.text === text && now - gatePopupRef.current.at < 3000) return;

    gatePopupRef.current = { text, at: now, open: true };

    setGatePopup(text);

  }

  function closeGatePopup() {

    gatePopupRef.current = { ...gatePopupRef.current, at: Date.now(), open: false };

    setGatePopup('');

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

    (Object.keys(patch) as (keyof LifetimeCounters)[]).forEach((k) => { next[k] = k === 'arenaBest' ? Math.max(next[k] || 0, patch[k] || 0) : (next[k] || 0) + (patch[k] || 0); });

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

  /* Trainer XP: returns a log line for battle logs; level-ups pay

     coins, +2 Beast Balls, and 10 gems every 5 levels. */

  function awardTrainerXp(amount: number): string {

    const gain = Math.max(0, Math.round(amount));

    if (!gain) return '';

    const before = trainerLevelFromXp(trainerXpRef.current);

    const total = trainerXpRef.current + gain;

    trainerXpRef.current = total;

    setTrainerXp(total);

    const after = trainerLevelFromXp(total);

    if (after > before) {

      let coins = 0; let gemsAmt = 0;

      for (let l = before + 1; l <= after; l++) { coins += 100 + 75 * l; if (l % 5 === 0) gemsAmt += 10; }

      setMoney((m) => m + coins);

      if (gemsAmt) {
        if (guestMode) setGems((g) => g + gemsAmt);
        else for (let l = before + 1; l <= after; l++) if (l % 5 === 0)
          void walletRpc('claim_gem_reward', { p_reward_kind: 'trainer_level', p_reward_id: String(l), p_claim_key: `trainer_level:${l}` })
            .then((r: any) => { if (typeof r?.gems === 'number') setGems(r.gems); }).catch(() => {});
      }

      changeInventory('valeBall', 2 * (after - before));

      const msg = `⭐ Trainer level up! You are now Lv${after}! +${coins} Beast Coins, +${2 * (after - before)} Beast Balls${gemsAmt ? `, +💎 ${gemsAmt}` : ''}.`;

      showNotice(msg);

      return msg;

    }

    return `⭐ +${gain} trainer XP.`;

  }

  function grantReward(coins: number, gemsAmt: number) {
    if (coins) setMoney((m) => m + coins);
    if (gemsAmt && guestMode) setGems((g) => g + gemsAmt);
    /* Logged-in gems are paid by claimGemReward below, never locally. */
  }
  async function claimGemReward(kind: string, rewardId: string, claimKey: string): Promise<boolean> {
    if (guestMode) return true;
    try {
      const r: any = await walletRpc('claim_gem_reward', { p_reward_kind: kind, p_reward_id: rewardId, p_claim_key: claimKey });
      if (typeof r?.gems === 'number') setGems(r.gems);
      return !!r?.claimed || !!r?.already_claimed;
    } catch { return false; }
  }

  const claimGuardRef = useRef<Set<string>>(new Set());

  async function claimDaily(id: string) {

    const today = localDateKey();

    const base = dailyRef.current.date === today ? dailyRef.current : freshDaily(today);

    const def = dailyQuestsForDate(today).find((d) => d.id === id);

    if (!def || base.claimed.includes(id) || (base.progress[id] || 0) < def.target) return;

    const gk = `daily:${today}:${id}`;

    if (claimGuardRef.current.has(gk)) return;

    claimGuardRef.current.add(gk);
    if (def.gems && !(await claimGemReward('daily', id.split(':')[0], gk))) {
      claimGuardRef.current.delete(gk);
      showQuestNotice('Could not reach the gem wallet — reward not claimed, try again.');
      return;
    }
    const claimed = [...base.claimed, id];

    updateDaily({ ...base, claimed });

    grantReward(def.coins || 0, def.gems || 0);

    awardTrainerXp((100 + playerLevel * 15) / 2);

    const allClaimed = dailyQuestsForDate(today).every((d) => claimed.includes(d.id));

    showQuestNotice(allClaimed && !claimed.includes('bonusChest')

      ? `🎁 Daily reward claimed: ${rewardLabel(def)}! Bonus chest (+💎 25) is ready in the Daily tab!`

      : `🎁 Daily reward claimed: ${rewardLabel(def)}!`);

    scheduleSaveSoon();

  }

  async function claimDailyBonus() {

    const today = localDateKey();

    const base = dailyRef.current.date === today ? dailyRef.current : freshDaily(today);

    if (base.claimed.includes('bonusChest')) return;

    if (!dailyQuestsForDate(today).every((d) => base.claimed.includes(d.id))) return;

    const gk = `bonus:${today}`;

    if (claimGuardRef.current.has(gk)) return;

    claimGuardRef.current.add(gk);
    if (!(await claimGemReward('daily_bonus', 'bonusChest', gk.replace('bonus:', 'daily_bonus:')))) {
      claimGuardRef.current.delete(gk);
      showQuestNotice('Could not reach the gem wallet — bonus chest not claimed, try again.');
      return;
    }
    updateDaily({ ...base, claimed: [...base.claimed, 'bonusChest'] });

    grantReward(0, 25);

    awardTrainerXp((250 + playerLevel * 25) / 2);

    showQuestNotice('🎁 Bonus chest claimed: +💎 25!');

    scheduleSaveSoon();

  }

  async function claimAchievement(id: string, name: string, coins: number, gemsAmt: number, complete: boolean) {

    if (!complete || claimedAchievements.includes(id) || claimGuardRef.current.has(`ach:${id}`)) return;

    claimGuardRef.current.add(`ach:${id}`);
    if (gemsAmt && !(await claimGemReward('achievement', id, `achievement:${id}`))) {
      claimGuardRef.current.delete(`ach:${id}`);
      showQuestNotice('Could not reach the gem wallet — achievement not claimed, try again.');
      return;
    }
    setClaimedAchievements((c) => (c.includes(id) ? c : [...c, id]));

    grantReward(coins, gemsAmt);

    awardTrainerXp((150 + playerLevel * 15) / 2);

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

      rematchWins: num((stored as Partial<LifetimeCounters>).rematchWins),

      arenaWins: num((stored as Partial<LifetimeCounters>).arenaWins),

      arenaBest: num((stored as Partial<LifetimeCounters>).arenaBest),

      trades: num((stored as Partial<LifetimeCounters>).trades),

    };

  }

  /* Real announcements: broadcast to every online player. */

  function announceLive(text: string) {

    const msg = { channel: 'World', color: '#ffd54d', from: '★', text };

    setChat((c) => [...c.slice(-29), msg]);

    if (getLiveBroadcast()) getLiveBroadcast()!({ ...msg, id: Math.random().toString(36).slice(2) + Date.now().toString(36) });

  }

  function announceLegend(event: 'encounter' | 'caught', speciesId: string) {

    const name = SPECIES[speciesId].name;

    announceLive(event === 'caught'

      ? `${trainerName || 'A trainer'} caught the legendary ${name}!`

      : `${trainerName || 'A trainer'} encountered the legendary ${name}!`);

  }

  function announceShiny(event: 'encounter' | 'caught', speciesId: string) {

    const name = SPECIES[speciesId].name;

    announceLive(event === 'caught'

      ? `✨ ${trainerName || 'A trainer'} caught a SHINY ${name}! ✨`

      : `✨ ${trainerName || 'A trainer'} encountered a SHINY ${name}! ✨`);

  }


  /* ---------- dex + evolution ---------- */

  const { markDex, eligibleEvolutions, queueEvolutions, currentEvo, currentEvoKey, cancelEvolution, finishEvolutionStep } = useDexEvolution({

    setDex, evoCancelledRef, setEvoQueue, evoAppliedRef, setParty, party, bumpCounters, evoQueue, evoTimersRef, evoPhase, changeInventory, setEvoShowNew, 
setEvoFlashWhite, setEvoPhase,

  });

  const { loadProfiles, handleAuth, handleForgotPassword, handleResetPassword, handleSignOutAccount, markVisited, enterWorld, playGuest, confirmCreateName, 
chooseStarter } = useAuthSetup({

    setLoadingSave, setProfilesError, setSbUser, setProfiles, authEmail, authPassword, setAuthEmail, setAuthPassword, setStatus, setAuthBusy, setAuthFlow, 
started, setChat, chatScrollRef, chat, chatOpen, setFlags, posRef, faceRef, zoneRef, roamerPresenceRef, roamerHiddenRef, trackDailyZone, setLocation, 
lastTileRef, setBattle, setPanel, setShrinePopup, setLogoutArmed, startedRef, setStarted, setWorldLoading, setLoadStage, showToast, setTrainerXp, setGuestMode, 
guestRef, setPendingTrainerName, newTrainerName, profiles, recoveryPassword, setRecoveryPassword, recoveryConfirm, setRecoveryConfirm, setNameAvailability, 
creatingProfile, guestMode, pendingTrainerName, autoResumeRef, setParty, setMoney, setInventory, setXpBoostLeft, setPickerItem, setShopMsg, setGems, setCosmeticsOwned, 
setCosmeticsEquipped, setGemBoosts, setPurchaseHistory, setMonthlyPass, updateDaily, updateCounters, setClaimedAchievements, setQuestTab, setQuestNotice, 
prevClaimableRef, setStoreOpen, setCheckout, setPendingSpend, setInsufficient, setStoreMsg, setBadge, setDex, setDexShinyIds, setEvoQueue, evoCancelledRef, 
setTrainerName, setProfileCreatedAt, setSavedRecord, savedRecordRef, lastSavedJsonRef, lastSavedPosRef, setAutosaveStatus, setLastSavedTime, pendingSaveRef, 
setCreatingProfile, coreJson, setDialogue, SPAWN, setRegion, setRegionStash, setLastHeal, setLastHealByRegion, setArenaStreak, setAstraStarterChoice, evoAppliedRef, trainerXpRef,

  });

  const { loginProfile, openProfile, submitRename, performSave, saveGame, logout, deleteProfile } = useSaveProfile({

    box, saveStateRef, setLastHeal, lastHeal, lastHealByRegion, setLastHealByRegion, posRef, setRegion, setRegionStash, setGuestMode, guestRef, setTrainerName, 
setProfileCreatedAt, setSavedRecord, savedRecordRef, pendingSaveRef, lastSavedJsonRef, setAutosaveStatus, setLastSavedTime, setRenameTarget, setRenameError, 
setParty, setMoney, setInventory, setXpBoostLeft, setGems, setCosmeticsOwned, setCosmeticsEquipped, setGemBoosts, setPurchaseHistory, setMonthlyPass, 
setStoreOpen, setCheckout, setPendingSpend, setInsufficient, setStoreMsg, setPickerItem, setShopMsg, setFlags, setBadge, setTrainerXp, updateDaily, 
updateCounters, seedCounters, setClaimedAchievements, setQuestTab, setQuestNotice, prevClaimableRef, setDex, setDexShinyIds, evoCancelledRef, setDialogue, 
enterWorld, showNotice, lastSavedPosRef, queueEvolutions, SPAWN, setRenameText, renameTarget, renameText, profiles, startedRef, saveInFlightRef, saveQueuedRef, 
setProfiles, started, guestMode, party, box, setBox, money, inventory, xpBoostLeft, flags, badge, dex, location, trainerName, gems, cosmeticsOwned, 
cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements, setStatus, battle, currentEvo, logoutArmed, 
setLogoutArmed, setStarted, setBattle, setPanel, setShrinePopup, setEvoQueue, setPendingTrainerName, setShopQty, setAuthFlow, setSbUser, deleteTarget, 
deleteConfirmText, setDeleteError, setDeleteTarget, setDeleteConfirmText, region, regionStash, trainerXp, lastHealByRegion, setArenaStreak, setAstraStarterChoice, evoAppliedRef, trainerXpRef,

  });

  autoResumeRef.current = openProfile;

  /* ---------- battles ---------- */

  const { startWarden, startArchon, startAstraLegendary, startEncounter, startShrineBattle, startWild, startTrainer, startGym, startGym2, startGym3, startGym4, 
startGym5, startGym6, startGym7, startGym8, startGymRematch, startArena } = useBattleStarters({

    setDialogue, setPanel, markDex, party, setBattle, trackDaily, announceLegend, announceShiny, setShrinePopup, posRef, flags, badge, playerLevel, showNotice, 
clockMinRef,

  });

  const { enemy, activeMon, catchChanceForItem, playerAttack, throwBall, chooseBattleHealing, applyBattleItemTo, useBattleBoost, runAway, switchMonster, 
finishBattle } = useBattleActions({

    flags, announceLegend, announceShiny, battle, lastHeal, lastHealByRegion, bumpCounters, changeInventory, gemBoosts, inventory, lastTileRef, markDex, party, 
box, setBox, partyCap, playFx, posRef, queueEvolutions, setBadge, setBattle, setDialogue, setFlags, setHitSide, setLocation, setLunge, setMoney, setParty, 
setXpBoostLeft, showDmgPop, showNotice, trackDaily, xpBoostLeft, zoneRef, battleSpeedRef, arenaStreak, setArenaStreak, awardTrainerXp, teleportRegion, region, badge, scheduleSaveSoon,

  });


  /* ---------- overworld interactions ---------- */

  const { findInteractable, interact, dialogueAction } = useOverworld({

    badge, battle, setLastHeal, bumpCounters, changeInventory, clockMinRef, currentEvo, dialogue, flags, inventory, panel, party, setBox, posRef, setDialogue, 
setFlags, setPanel, setParty, setShopMsg, setShrinePopup, showNotice, shrinePopup, startEncounter, startGym, startGym2, startGym3, startGym4, startGym5, 
startGym6, startGym7, startGym8, startTrainer, startGymRematch, startWarden, startArchon, startAstraLegendary, started, storeOpen, trackDaily, playerLevel, 
money, setMoney, teleportRegion, isAdmin: adminBypass, region,

  });



  /* Fullscreen + landscape lock: once on entering the world (plus the

     first tap if the browser needs a gesture). Never re-triggered after

     that, so exiting fullscreen manually stays exited. The menu button

     toggles it any time. */

  useEffect(() => {

    if (!started) return;

    let done = false;

    const goFull = (ev?: any) => {

      if (done) return;

      if (ev && ev.pointerType === 'mouse') return;

      if (ev) { done = true; window.removeEventListener('pointerdown', goFull); }

      try {

        const lockLandscape = () => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } };

        if (document.fullscreenElement) { lockLandscape(); return; }

        const el: any = document.documentElement;

        const req = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;

        if (req && req.then) req.then(lockLandscape).catch(() => { try { void (document.body as any).requestFullscreen?.().then?.(lockLandscape)?.catch?.(() => 
{}); } catch { /* ignore */ } });

        else lockLandscape();

      } catch { /* ignore */ }

    };

    const raf1 = requestAnimationFrame(() => requestAnimationFrame(() => goFull()));

    window.addEventListener('pointerdown', goFull);

    return () => { cancelAnimationFrame(raf1); window.removeEventListener('pointerdown', goFull); };

  }, [started]);


  /* ---------- live players: Supabase Realtime presence + chat ---------- */

  useEffect(() => {

    if (!started) return;

    let channel: any = null; let client: any = null; let timer: any = null; let dead = false;

    const myKey = (sbUser?.id || 'guest') + ':' + Math.random().toString(36).slice(2, 8);

    const seenMsg = new Set<string>();

    (async () => {

      try {

        const mod: any = await import(/* @vite-ignore */ 'https://esm.sh/@supabase/supabase-js@2');

        if (dead) return;

        client = mod.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });

        channel = client.channel('beast-vale-live', { config: { presence: { key: myKey }, broadcast: { self: false } } });

        channel.on('broadcast', { event: 'chat' }, ({ payload }: any) => {

          if (!payload || seenMsg.has(payload.id)) return;

          seenMsg.add(payload.id);

          setChat((c) => [...c.slice(-29), { channel: String(payload.channel || 'World').slice(0, 12), color: String(payload.color || '#8be28b'), from: 
String(payload.from || 'Trainer').slice(0, 24), text: String(payload.text || '').slice(0, 240) }]);

        });

        const syncPresence = () => {

          const state = channel.presenceState();

          const others: Wanderer[] = [];

          for (const [key, metas] of Object.entries<any>(state)) {

            if (key === myKey) continue;

            const m = (metas as any[])[(metas as any[]).length - 1];

            if (!m || m.region !== regionRef.current) continue;

            const prev = wanderersRef.current.find((w: any) => w.name === m.name && Math.hypot(w.x - m.x, w.y - m.y) < 30);

            others.push({

              name: String(m.name || 'Trainer').slice(0, 24), level: Number(m.level) || 1,

              x: prev ? prev.x : m.x, y: prev ? prev.y : m.y, tx: m.x, ty: m.y,

              color: m.color || '#2f7a3d', hair: m.hair || '#22304a',

              route: [], wp: 0, pause: 0, faceX: m.faceX ?? 0, faceY: m.faceY ?? 1,

              moving: !!prev && Math.hypot(m.x - prev.x, m.y - prev.y) > 0.15,

              companion: m.companion || undefined,

              cx: prev ? prev.cx : m.x - 0.7, cy: prev ? prev.cy : m.y + 0.3, region: m.region,

            } as Wanderer);

          }

          /* Nearest players first, so the render cap always keeps the closest trainers. */

          others.sort((a, b) => Math.hypot(a.tx - posRef.current.x, a.ty - posRef.current.y) - Math.hypot(b.tx - posRef.current.x, b.ty - posRef.current.y));

          wanderersRef.current = others.slice(0, 24);

        };

        channel.on('presence', { event: 'sync' }, syncPresence);

        await channel.subscribe(async (status: string) => {

          if (status !== 'SUBSCRIBED' || dead) return;

          setLiveBroadcast((msg) => { try { void channel.send({ type: 'broadcast', event: 'chat', payload: msg }); } catch { /* ignore */ } });

          const track = () => {

            const leadMon = stateRef.current.party.find((m: any) => m.hp > 0) || stateRef.current.party[0];

            void channel.track({

              name: stateRef.current.trainerName || 'Guest', level: playerLevelRef.current,

              x: posRef.current.x, y: posRef.current.y, region: regionRef.current,

              faceX: faceRef.current.x, faceY: faceRef.current.y,

              companion: leadMon ? leadMon.speciesId : undefined,

              color: avatarRef.current.girl ? '#c9577b' : '#2f7a3d', hair: '#22304a',

            });

          };

          track();

          timer = setInterval(track, 1200);

        });

      } catch { /* offline: solo play, no fake players */ }

    })();

    return () => {

      dead = true;

      if (timer) clearInterval(timer);

      setLiveBroadcast(null);

      wanderersRef.current = [];

      try { if (channel) void client?.removeChannel(channel); } catch { /* ignore */ }

    };

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [started, sbUser?.id]);


  /* Keep the chat panel above the mobile keyboard while typing. */

  useEffect(() => {

    const vv = (window as any).visualViewport;

    if (!vv) return;

    const onResize = () => {

      const el = document.getElementById('bv-chat-panel');

      if (!el) return;

      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);

      el.style.bottom = kb > 40 ? `${kb + 8}px` : '';

    };

    vv.addEventListener('resize', onResize); vv.addEventListener('scroll', onResize);

    return () => { vv.removeEventListener('resize', onResize); vv.removeEventListener('scroll', onResize); };

  }, []);


  /* ---------- 3D world renderer (Three.js overlay; 2D loop still runs logic) ---------- */

  use3DRenderer({

    started, region, glRef, canvasRef, avatarRef, badge, setWorldLoading, setLoadStage, camHeightRef, camYawRef, camZoomRef, clockMinRef, companionPosRef, 
cosmeticsEquipped, faceRef, posRef, stateRef, viewRef, wanderersRef,

  });


  /* keyboard */

  useEffect(() => {

    const down = (e: KeyboardEvent) => {

      const target = e.target as HTMLElement | null;

      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const k = (e.key || '').toLowerCase();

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

      if (k === 'e' || k === ' ') { interact(); return; }

      /* Panel hotkeys never open over a battle, dialogue, store or shrine. */

      if (battle || dialogue || storeOpen || shrinePopup) return;

      if (k === 'p') { setPanel((cur) => (cur === 'party' ? null : 'party')); return; }

      if (k === 'x') { setPanel((cur) => (cur === 'box' ? null : 'box')); return; }

      if (k === 'b') { setPanel((cur) => (cur === 'bag' ? null : 'bag')); return; }

      if (k === 'm') { setPanel((cur) => (cur === 'map' ? null : 'map')); return; }

      if (k === 'k') { setPanel((cur) => (cur === 'dex' ? null : 'dex')); return; }

      if (k === 't') { setPanel((cur) => (cur === 'trade' ? null : 'trade')); return; }

    };

    const up = (e: KeyboardEvent) => keysRef.current.delete((e.key || '').toLowerCase());

    const blur = () => keysRef.current.clear();

    const vis = () => { if (document.hidden) keysRef.current.clear(); };

    window.addEventListener('keydown', down);

    window.addEventListener('keyup', up);

    window.addEventListener('blur', blur);

    document.addEventListener('visibilitychange', vis);

    return () => {

      window.removeEventListener('keydown', down);

      window.removeEventListener('keyup', up);

      window.removeEventListener('blur', blur);

      document.removeEventListener('visibilitychange', vis);

    };

  });


  /* ---------- canvas world ---------- */

  useCanvasWorld({

    battle, bigmapRef, camYawRef, canvasRef, clockAccRef, clockMinRef, companionPosRef, cosmeticsEquipped, currentEvo, currentEvoKey, dialogue, faceRef, 
findInteractable, flags, interact, joyRef, keysRef, lastTileRef, markVisited, minimapBaseRef, minimapRef, nearbyTrainerRef, panel, party, posRef, promptKeyRef, 
roamerHiddenRef, roamerPresenceRef, setClock, setLocation, setNearbyTrainerId, setPrompt, showToast, showGatePopup, shrinePopup, startEncounter, startWild, 
started, stateRef, storeOpen, trackDailyZone, trainerName, wanderersRef, zoneRef, setMapMarker,

  });


  /* ---------- Gem store logic ---------- */

  const { openStore, startStripeCheckout, payDemo, requestSpend, confirmSpend, toggleEquip, claimMonthlyPass, restorePurchases } = useGemStore({

    storeTab, setStoreTab, setStoreMsg, setStoreOpen, setStoreNow, setPurchaseHistory, setGems, changeInventory, setMonthlyPass, guestMode, setCheckout, 
showNotice, checkout, started, purchaseHistory, scheduleSaveSoon, performSave, gems, gemBoosts, setInsufficient, setPendingSpend, pendingSpend, setCosmeticsOwned, 
setCosmeticsEquipped, setGemBoosts, partyCap, party, box, setBox, cosmeticsEquipped, monthlyPass, setParty, setDex, cosmeticsOwned,

  });

  /* ---------- items / shop ---------- */

  /* Autosave promptly after a buy/sell/use (the debounced effect also

     covers it; this just makes the save land sooner). No-op for guests. */

  useEffect(() => {

    const onOnline = () => { void performSave(); };

    window.addEventListener('online', onOnline);

    return () => window.removeEventListener('online', onOnline);

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, []);

  function scheduleSaveSoon() {

    setTimeout(() => { void performSave(); }, 400);

  }

  const { buyItem, sellItem, useItemOutside, usePotionOutside, sendChat } = useItemsShop({

    battle, setShopMsg, money, setStatus, setMoney, changeInventory, inventory, scheduleSaveSoon, showNotice, trackDaily, setXpBoostLeft, xpBoostLeft, party, 
setParty, box, setBox, eligibleEvolutions, setPanel, setPickerItem, queueEvolutions, evoQueue, setEvoQueue, potions, chatInput, setChat, trainerName, 
setChatInput,

  });

  /* ---------- virtual joystick ---------- */

  const { start: joyStart, update: joyUpdate, end: joyEnd } = makeJoystickHandlers(joyBaseRef, joyActiveRef, joyRef, setKnob);

  /* drag anywhere on the right half of the screen to look around */

  const viewStart = (e: React.PointerEvent) => {

    viewPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (viewPointersRef.current.size === 2) {

      const [a, b] = [...viewPointersRef.current.values()];

      pinchDistRef.current = Math.hypot(a.x - b.x, a.y - b.y);

      viewActiveRef.current = false;

      viewPointersRef.current.clear();

      pinchDistRef.current = 0; /* second finger: pinch takes over from drag */

    } else { viewActiveRef.current = true; viewLastRef.current = { x: e.clientX, y: e.clientY }; }

    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }

  };

  const viewUpdate = (e: React.PointerEvent) => {

    if (viewPointersRef.current.has(e.pointerId)) viewPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (viewPointersRef.current.size === 2) {

      const [a, b] = [...viewPointersRef.current.values()];

      const d = Math.hypot(a.x - b.x, a.y - b.y);

      if (pinchDistRef.current > 0 && d > 0) {

        camZoomRef.current = Math.max(0.5, Math.min(1.7, camZoomRef.current * (pinchDistRef.current / d)));

      }

      pinchDistRef.current = d;

      return;

    }

    if (!viewActiveRef.current) return;

    viewRef.current.x += e.clientX - viewLastRef.current.x; viewRef.current.y += e.clientY - viewLastRef.current.y;

    viewLastRef.current = { x: e.clientX, y: e.clientY };

  };

  const viewEnd = (e?: React.PointerEvent) => {

    if (e) viewPointersRef.current.delete(e.pointerId);

    if (viewPointersRef.current.size < 2) pinchDistRef.current = 0;

    if (viewPointersRef.current.size === 1) {

      const [p] = [...viewPointersRef.current.values()];

      viewLastRef.current = { x: p.x, y: p.y }; viewActiveRef.current = true;

    } else if (viewPointersRef.current.size === 0) viewActiveRef.current = false;

  };

  /* release the stick whenever movement gets disabled */

  useEffect(() => {

    if (battle || dialogue || panel || currentEvo || shrinePopup || storeOpen) {

      joyRef.current = { x: 0, y: 0 };

      joyActiveRef.current = false;

      setKnob({ x: 0, y: 0 });

      viewRef.current = { x: 0, y: 0 };

      viewActiveRef.current = false;

      

    }

  }, [battle, dialogue, panel, currentEvo, shrinePopup, storeOpen]);


  const { trainersBeaten, objectives } = buildObjectives(party.length, flags, dex, badge);


  /* ---------- Daily Quests + Achievements (derived for render) ---------- */

  const { todayKey, todaysDailyDefs, effectiveDaily, achievements, bonusReady, claimableCount, claimableAchievementIds } =

    buildQuestDerived({ dailyQuests, flags, dex, counters, partyLength: party.length, trainersBeaten, badge, playerLevel: monsterLevel, claimedAchievements });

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

  const createNameError = newTrainerName

    ? validateTrainerName(newTrainerName, profiles)

      || (nameAvailability === 'taken' ? `“${newTrainerName.trim()}” is already taken by another trainer. Try a different name.` : '')

    : '';

  /* Live username availability across all accounts, debounced. */

  useEffect(() => {

    const name = newTrainerName.trim();

    if (!name || validateTrainerName(name, profiles)) { setNameAvailability('idle'); return; }

    setNameAvailability('checking');

    let live = true;

    const t = setTimeout(() => {

      void sbUsernameAvailable(name).then((available) => {

        if (!live) return;

        setNameAvailability(available === true ? 'available' : available === false ? 'taken' : 'unknown');

      });

    }, 450);

    return () => { live = false; clearTimeout(t); };

  }, [newTrainerName, profiles]);

  const autosaveLabel = guestMode

    ? 'Guest · not saved'

    : autosaveStatus === 'saving' ? 'Saving…'

    : autosaveStatus === 'saved' ? `Saved ✓ ${lastSavedTime} · 2027 V1.15`

    : autosaveStatus === 'error' ? 'Autosave failed · will retry'

    : lastSavedTime ? `Autosave on · last ${lastSavedTime}` : 'Autosave on';


  /* ---------------- render ---------------- */


  const screen = !started ? (

    <TitleScreens {...{ authBusy, authEmail, authFlow, authPassword, chooseStarter, confirmCreateName, createNameError, handleForgotPassword, 
handleResetPassword, nameAvailability, recoveryPassword, setRecoveryPassword, recoveryConfirm, setRecoveryConfirm, creatingProfile, deleteConfirmText, 
deleteError, deleteProfile, deleteTarget, filteredProfiles, guestMode, guestRef, handleAuth, handleSignOutAccount, loadProfiles, loadingSave, loginProfile, 
newTrainerName, openProfile, pendingTrainerName, playGuest, profiles, profilesError, renameError, renameTarget, renameText, sbUser, searchQuery, setAuthEmail, 
setAuthFlow, setAuthPassword, setDeleteConfirmText, setDeleteError, setDeleteTarget, setGuestMode, setNewTrainerName, setRenameError, setRenameTarget, 
setRenameText, setSearchQuery, setStatus, status, submitRename }} />

  ) : (

      <div className="relative w-full overflow-hidden bg-[#5db9f2]"

        style={{ height: 'calc(100dvh - var(--safe-area-inset-top))' }}>

        <h1 className="sr-only">{battle ? `Battle: ${battle.title}` : location}</h1>


        <div className={battle ? 'invisible' : ''} aria-hidden={!!battle}>

            <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full"

              aria-label="Bramblevale overworld. Move with WASD or arrow keys, press E to interact." />

            <canvas ref={glRef} className="pointer-events-none absolute inset-0 z-[5] block h-full w-full opacity-0 transition-opacity duration-500" 
aria-hidden="true" />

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


{/* ---------- battle scene ---------- */}

        <BattleScene {...{ battleWarmed, setBattleWarmed, activeMon, applyBattleItemTo, battle, battleFx, catchChanceForItem, chooseBattleHealing, dmgPop, 
enemy, equippedAura, finishBattle, hitSide, inventory, lunge, party, playerAttack, runAway, setBattle, shakeKey, switchMonster, throwBall, useBattleBoost, 
battleSpeed, setBattleSpeed }} />


        {/* quest / achievement banner (non-blocking, also in battle) */}

        {questNotice && (

          <p className="mmo-panel-solid anim-toast wrap-anywhere pointer-events-none absolute bottom-[168px] left-1/2 z-40 w-max max-w-[92vw] -translate-x-1/2 px-4 py-2 text-center text-sm font-black text-[#ffe9a8]" aria-live="polite">

            {questNotice}

          </p>

        )}


        <style>{`

          .rotate-overlay { display: none; }

          @media (prefers-reduced-motion: reduce) {

            .anim-pop, .anim-bob, .anim-toast, .anim-hit, .anim-drift, .anim-lunge-l, .anim-lunge-r, .anim-shake { animation: none !important; }

            .hp-fill { transition: none !important; }

          }

          @media (orientation: portrait) {

            .rotate-overlay { display: flex; }

          }

          @media (orientation: landscape) and (max-height: 540px) {

            .hud-card { transform: scale(.82) !important; transform-origin: top left !important; }

            .minimap-wrap { transform: scale(1) !important; transform-origin: top right !important; }

            .joy-left, .joy-right { width: 108px !important; height: 108px !important; bottom: 44px !important; top: auto !important; }

            .joy-left { left: 44px !important; } .joy-right { right: 44px !important; }

            .hotbar-row { bottom: 8px !important; transform: translateX(-50%) scale(.8) !important; transform-origin: bottom center !important; }

            .enemy-card { transform: none; }

            /* Battle positions come from BattleScene classes (own beast
               bottom-left, enemy upper-right); only shrink cards/commands
               here so short landscape screens keep everything on-screen. */
            .player-card { transform: none; }

            .battle-cmds { bottom: 8px !important; transform: translateX(-50%) scale(.94) !important; transform-origin: bottom center; }

            .menu-row { top: 8px !important; bottom: auto !important; right: auto !important; left: 50% !important; flex-direction: row !important; gap: 6px !important; transform: translateX(-50%) scale(.8) !important; transform-origin: top center !important; }

          }

        `}</style>

        <div className="rotate-overlay absolute inset-0 z-[999] flex-col items-center justify-center gap-4 bg-[#0b1622]/95 px-8 text-center" role="alert">

          <div className="text-6xl">📱</div>

          <p className="font-display text-2xl font-black text-white">Rotate your phone</p>

          <p className="max-w-xs text-sm font-bold text-white/70">BeastRPG is landscape only. Turn your phone sideways, or tap here and we will rotate it for you.</p>

          <button type="button" className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-black text-white"

            onClick={(e) => { e.stopPropagation(); window.location.reload(); }}>Reload game</button>

        </div>

        {/* ---------- HUD ---------- */}

        <Hud {...{ lead, knob, toast, gatePopup, closeGatePopup, balls, ultraBalls, potions, achievements, autosaveLabel, autosaveStatus, badge, battle, 
bonusReady, camHeightRef, camYawRef, chat, chatInput, chatOpen, chatScrollRef, claimAchievement, claimDaily, claimDailyBonus, claimableCount, clock, currentEvo,
 dex, dialogue, dialogueAction, effectiveDaily, equippedFrame, equippedNameColor, flags, gemBoosts, gems, guestMode, interact, inventory, joyActiveRef, 
joyBaseRef, joyEnd, joyStart, joyUpdate, location, logout, minimapRef, money, nearbyTrainerId, nearbyTrainerRef, notice, objectives, openStore, panel, party, 
box, setBox, setParty, setFlags, showNotice, partyCap, playerLevel, trainerXpInto: trainerProg.into, trainerXpNeedNext: trainerProg.need, prompt, questOpen, 
questTab, saveGame, sendChat, setChatInput, setChatOpen, setDialogue, setNearbyTrainerId, setPanel, setQuestOpen, setQuestTab, setShopMsg, setShrinePopup, 
shrinePopup, startShrineBattle, startTrainer, storeNow, storeOpen, todaysDailyDefs, trainerName, viewActiveRef, viewEnd, viewStart, viewUpdate, pinnedQuest, 
setPinnedQuest, mapMarker, setMapMarker }} />


        {/* ---------- evolution ---------- */}

        <EvolutionOverlay {...{ cancelEvolution, currentEvo, evoFlashWhite, evoPhase, evoQueue, evoShowNew, finishEvolutionStep, party }} />


        {/* ---------- Gem store  ---------- */}

        <GemStore {...{ badge, battle, chat, checkout, claimMonthlyPass, confirmSpend, cosmeticsEquipped, cosmeticsOwned, gemBoosts, gems, guestMode, 
insufficient, money, monthlyPass, panel, partyCap, payDemo, pendingSpend, prompt, purchaseHistory, requestSpend, restorePurchases, setCheckout, setInsufficient,
 setPendingSpend, setStoreOpen, setStoreTab, startStripeCheckout, storeMsg, setStoreMsg, storeNow, storeOpen, storeTab, toggleEquip, trainerName }} />


        {/* ---------- panels ---------- */}

        {arenaPrewarm && !battle && (

          <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0">

            <BattleArena3D title="Town" weather="Clear" lunge={null} hitSide={null}

              onReady={() => { setBattleWarmed(true); setArenaPrewarm(false); }}

              onFail={() => setArenaPrewarm(false)} />

          </div>

        )}

        {worldLoading && (

          <div className="fixed inset-0 z-[200] grid place-items-center bg-gradient-to-b from-[#123a6b] via-[#1b5e8a] to-[#0d2b4d]" role="status" 
aria-label="Loading game">

            <div className="px-6 text-center">

              <p className="font-display text-5xl font-black tracking-wide text-white drop-shadow-[0_4px_0_rgba(0,0,0,.35)]">Beast<span 
className="text-[#ffd54d]">RPG</span></p>

              <div className="mx-auto mt-6 h-12 w-12 animate-spin rounded-full border-4 border-white/25 border-t-[#ffd54d]" />

              <p className="mt-5 text-base font-black text-white">{loadStage}</p>

              <p className="mt-1 text-sm font-bold text-white/60">The world opens as soon as it is ready.</p>

            </div>

          </div>

        )}

        {astraStarterChoice && (

          <div className="fixed inset-0 z-[210] grid place-items-center bg-[#0b1622]/90 px-4">

            <div className="w-full max-w-2xl rounded-3xl bg-white/10 p-5 text-center">

              <p className="font-display text-2xl font-black text-white">Choose your Astra partner</p>

              <p className="mt-1 text-sm font-bold text-white/70">Your Vale team rests until you return. A new adventure starts here in Lumenfall.</p>

              <div className="mt-4 grid grid-cols-3 gap-3">

                {ASTRA_STARTERS.map((id) => (

                  <button key={id} type="button" className="rounded-2xl bg-white/10 p-3 font-black text-white"

                    onClick={() => {

                      if (party.length || flags.astra_starter_chosen) { setAstraStarterChoice(false); return; }

                      setParty([makeMonster(id, 5)]);

                      setFlags((f) => ({ ...f, astra_starter_chosen: true }));

                      setDex((d) => ({ ...d, seen: Array.from(new Set([...d.seen, id])), caught: Array.from(new Set([...d.caught, id])) }));

                      setAstraStarterChoice(false);

                      showNotice(`${(SPECIES[id]?.name || id)} joined you!`);

                    }}>

                    <MonsterSprite species={SPECIES[id] || SPECIES['cindervix']} className="mx-auto h-24 w-24" />

                    <span className="mt-1 block">{(SPECIES[id]?.name || id)}</span>

                    <span className="block text-xs text-white/60">{(SPECIES[id]?.type || 'Plain')}{SPECIES[id]?.type2 ? ' / ' + SPECIES[id].type2 : ''}</span>

                  </button>

                ))}

              </div>

            </div>

          </div>

        )}

        {isAdmin && flags.admin_player_view && (

          <div aria-label="Player view is on"

            className={`pointer-events-none absolute z-[120] rounded-full bg-[#1a0b2e]/85 px-3 py-1 text-[11px] font-black tracking-widest text-[#ffd54d] shadow-lg ${battle ? 'left-3 top-3' : 'left-3 top-[11.5rem]'}`}>PLAYER VIEW</div>

        )}

        {isAdmin && panel === 'settings' && adminSectionHost && createPortal(

          <section aria-label="Admin" className="rounded-2xl border border-[#ffd54d]/50 bg-black/25 px-4 py-3">

            <h3 className="font-display text-base font-extrabold">Admin</h3>

            <div className="mt-2 flex items-center justify-between gap-3">

              <div className="min-w-0">

                <p className="font-black text-white">Admin bypass</p>

                <p className="mt-0.5 text-sm font-semibold text-white/65">OFF applies normal player rules: seal locks and spawn gating work as they do for everyone else.</p>

              </div>

              <button type="button" role="switch" aria-checked={!flags.admin_player_view} aria-label="Admin bypass"

                onClick={() => setFlags((f) => ({ ...f, admin_player_view: !f.admin_player_view }))}

                className={`relative h-9 w-[76px] shrink-0 rounded-full border-2 transition-colors ${flags.admin_player_view ? 'border-white/30 bg-white/15' : 
'border-[#ffd54d] bg-[#ffd54d]/25'}`}>

                <span className={`absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-white shadow transition-all ${flags.admin_player_view ? 'left-1' : 
'left-[42px]'}`} />

                <span className={`absolute top-1/2 -translate-y-1/2 text-[11px] font-black tracking-widest ${flags.admin_player_view ? 'right-2.5 text-white/70'
 : 'left-2.5 text-[#ffd54d]'}`}>{flags.admin_player_view ? 'OFF' : 'ON'}</span>

              </button>

            </div>

          </section>,

          adminSectionHost,

        )}

        <Panels {...{ autosaveLabel, autosaveStatus, avatarRef, balls, bigmapRef, buyItem, dex, dexShinyIds, flags, gems, guestMode, inventory, location, 
logout, logoutArmed, money, panel, party, box, setBox, partyCap, pickerItem, potions, saveGame, sellItem, setDexShinyIds, setFlags, setPanel, setPickerItem, 
setShopMsg, setShopQty, setShopTab, shopMsg, shopQty, shopTab, status, trainerName, ultraBalls, useItemOutside, usePotionOutside, xpBoostLeft, setParty, 
startArena, arenaStreak, counters, badge, mapMarker, setMapMarker, cosmeticsOwned, cosmeticsEquipped, toggleEquip, openStore, setStoreTab, markDex, setChat, 
setCounters, bumpCounters, scheduleSaveSoon, gemBoosts, saveId: savedRecordRef.current?.id || '', posRef, showNotice }} />

      </div>

  );


  return (

    <div data-safe-area-inset-root className="overflow-x-clip"

      style={{ boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)' }}>

      {screen}

    </div>

  );

}

