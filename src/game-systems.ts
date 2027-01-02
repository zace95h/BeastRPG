import { useEffect, useRef } from 'react';

import { EVOLUTIONS, ITEMS, SPECIES, awardXp, makeMonster, maxHp, normalizeInventory, resolveSpeciesId, sellPriceOf, speciesOf, stageOf, teachMove, MOVES, evOf, evTotal, starterInventory, xpNeed } from './game-monsters';

import type { Monster } from './game-monsters';

import { ALL_ZONES, MAP_H, MAP_W, SHRINES, TRAINERS, ZONE_FLAG, collides, migrateValePos, oldPosShift, rollRoamerPresence, setActiveRegion, zoneAt } from './game-world';

import type { RegionId } from './game-world';

import { preloadSprites } from './game-assets';

import type { RarityTier } from './game-world';


/* ---------------- records API ---------------- */


/* Supabase accounts: username-or-email login (email required at signup

   for password recovery), one cloud save per account.

   Publishable key is public by design; row-level security protects saves. */

export const SB_URL = 'https://wzlhqlwqmoopzeaiheaf.supabase.co';

export const SB_KEY = 'sb_publishable_bFYOHlsxbU-Nq5GkZCedzA_HOjL5-Qb';

export const SB_SESSION_KEY = 'beast-rpg-supabase-session-v1';

export const SB_LAST_PROFILE_KEY = 'beast-rpg-last-profile-v1';

/* The username-auth Edge Function may return expires_in instead of
   expires_at (or neither). Without a stored expiry the old code treated
   every refresh as an expired session and tried to rotate the refresh
   token on page load, which could clear the session and dump the player
   back on the login form. Derive the expiry from expires_at, then
   expires_in, then the JWT exp claim itself. */
export function sbJwtExpiry(token?: string): number {
  try {
    const part = String(token || '').split('.')[1]; if (!part) return 0;
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    const exp = Number(JSON.parse(json).exp || 0);
    return Number.isFinite(exp) ? exp : 0;
  } catch { return 0; }
}

export function sbNormalizeSession(data: any): SbSession | null {
  if (!data || !data.access_token || !data.user) return null;
  let exp = Number(data.expires_at || 0);
  if (exp > 1e12) exp = Math.floor(exp / 1000);
  if (!exp && data.expires_in) exp = Math.floor(Date.now() / 1000) + Number(data.expires_in);
  if (!exp) exp = sbJwtExpiry(data.access_token);
  if (!exp) exp = Math.floor(Date.now() / 1000) + 3600;
  return { access_token: data.access_token, refresh_token: data.refresh_token || '', expires_at: exp, user: data.user };
}

export function sbRememberProfile(id: string, name: string) {
  try { localStorage.setItem(SB_LAST_PROFILE_KEY, JSON.stringify({ id, name })); } catch { /* ignore */ }
}

export function sbForgetProfile() {
  try { localStorage.removeItem(SB_LAST_PROFILE_KEY); } catch { /* ignore */ }
}

export function sbLastProfile(): { id?: string; name?: string } | null {
  try { const v = JSON.parse(localStorage.getItem(SB_LAST_PROFILE_KEY) || 'null'); return v && (v.id || v.name) ? v : null; } catch { return null; }
}

export type SbSession = { access_token: string; refresh_token: string; expires_at?: number; user: { id: string; email?: string } };

export function sbLoadSession(): SbSession | null {

  try { const v = JSON.parse(localStorage.getItem(SB_SESSION_KEY) || 'null'); if (!v || !v.access_token || !v.user) return null; if (!v.expires_at) v.expires_at = sbJwtExpiry(v.access_token) || undefined; return v; } catch { return null; }

}

let sbSessionGen = 0;

export const sbSessionGeneration = () => sbSessionGen;

export function sbStoreSession(v: SbSession | null) {

  const prev = sbLoadSession();

  if ((prev?.user?.id || null) !== (v?.user?.id || null)) sbSessionGen++;

  if (v) localStorage.setItem(SB_SESSION_KEY, JSON.stringify(v)); else localStorage.removeItem(SB_SESSION_KEY);

}

export async function sbFetch(path: string, init: RequestInit = {}, token?: string) {

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;

  const timer = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;

  let res: Response;

  try {

    res = await fetch(SB_URL + path, {

      ...init,

      signal: init.signal || ctrl?.signal,

      headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) },

    });

  } catch (e: any) {

    if (e && e.name === 'AbortError') throw new Error('Request timed out. Check your connection and retry.');

    throw e;

  } finally { if (timer) clearTimeout(timer); }

  const text = await res.text();

  let data: any = null; try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {

    const raw = String((data && (data.msg || data.message || data.error_description || data.error)) || '');

    if (/game_saves_trainer_name_unique|duplicate key/i.test(raw + ' ' + JSON.stringify(data || {}))) {

      throw new Error('That trainer username is already taken. Try a different name.');

    }

    const err: any = new Error(raw || `Request failed (${res.status})`);

    err.status = res.status; err.code = data && data.code;

    throw err;

  }

  return data;

}

let sbRefreshInFlight: Promise<SbSession | null> | null = null;

export async function sbEnsureSession(): Promise<SbSession | null> {

  const cur = sbLoadSession(); if (!cur) return null;

  const exp = cur.expires_at || sbJwtExpiry(cur.access_token);

  if (exp > Date.now() / 1000 + 60) return cur;

  if (!cur.refresh_token) {
    if (exp > Date.now() / 1000) return cur;
    sbStoreSession(null); return null;
  }

  if (sbRefreshInFlight) return sbRefreshInFlight;

  const gen = sbSessionGen;

  const refreshToken = cur.refresh_token;

  sbRefreshInFlight = (async () => {

    try {

      const data = await sbFetch('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }) });

      if (gen !== sbSessionGen) return sbLoadSession();

      const next = sbNormalizeSession(data); if (!next) throw new Error('Session refresh returned no session');

      sbStoreSession(next); return next;

    } catch (e: any) {

      if (gen !== sbSessionGen) return sbLoadSession();

      /* A failed rotation must not log the player out while the access
         token itself is still valid (already-used refresh token races,
         transient 4xx). Only clear when the token has truly expired. */
      if (sbJwtExpiry(cur.access_token) > Date.now() / 1000 + 30) return cur;

      if (e && (e.status === 400 || e.status === 401 || e.status === 403)) { sbStoreSession(null); sbForgetProfile(); return null; }

      throw e;

    } finally { sbRefreshInFlight = null; }

  })();

  return sbRefreshInFlight;

}

export async function sbAuth(mode: 'login' | 'signup', email: string, password: string): Promise<SbSession | null> {

  const path = mode === 'signup' ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password';

  const data = await sbFetch(path, { method: 'POST', body: JSON.stringify({ email, password }) });

  const session = sbNormalizeSession(data);

  if (session) { sbStoreSession(session); return session; }

  return null; /* email confirmation still on */

}

export const isEmailAddress = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/* Username login/recovery go through the username-auth Edge Function so

   the account email behind a username is never exposed to the browser. */

export async function sbUsernameAuth(action: 'login' | 'recover', username: string, password?: string): Promise<SbSession | null> {

  const data = await sbFetch('/functions/v1/username-auth', {

    method: 'POST',

    body: JSON.stringify({ action, username: username.trim(), password, redirectTo: window.location.origin + window.location.pathname }),

  });

  if (action === 'login') {

    const session = sbNormalizeSession(data);

    if (session) { sbStoreSession(session); return session; }

  }

  return null;

}

export async function sbRequestPasswordReset(email: string) {

  await sbFetch('/auth/v1/recover?redirect_to=' + encodeURIComponent(window.location.origin + window.location.pathname), {

    method: 'POST', body: JSON.stringify({ email: email.trim() }),

  });

}

export async function sbUpdatePassword(password: string) {

  const session = await sbEnsureSession();

  if (!session) throw new Error('Your reset link has expired. Request a new one.');

  await sbFetch('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password }) }, session.access_token);

}

/* Server-side availability across ALL accounts (the unique index is the

   final word; this is just the friendly pre-check). Returns null when the

   check could not run, so callers do not claim a name is available. */

export async function sbUsernameAvailable(name: string): Promise<boolean | null> {

  try {

    const session = await sbEnsureSession();

    const data = await sbFetch('/rest/v1/rpc/username_available', {

      method: 'POST', body: JSON.stringify({ p_username: name.trim() }),

    }, session?.access_token);

    return typeof data === 'boolean' ? data : null;

  } catch { return null; }

}

export async function sbSignOut() {

  const cur = sbLoadSession();

  if (cur) { try { await sbFetch('/auth/v1/logout', { method: 'POST' }, cur.access_token); } catch { /* ignore */ } }

  sbStoreSession(null); sbForgetProfile();

}

export function localLegacyProfiles(): any[] {

  try {

    let rows: any[] = []; try { rows = JSON.parse(localStorage.getItem('monster-rpg-profiles-v1') || '[]'); } catch { rows = []; }

    return (Array.isArray(rows) ? rows : []).map((r: any) => ({ ...r, id: `local:${r.id}` }));

  } catch { return []; }

}

export async function api(action: string, args: Record<string, any>) {

  const session = await sbEnsureSession();

  if (!session) throw new Error('Not logged in');

  if (action === 'records.list') {

    const rows = await sbFetch(`/rest/v1/game_saves?user_id=eq.${session.user.id}&select=user_id,trainer_name,save,created_at,updated_at`, {}, session.access_token);

    const cloud = (rows || []).filter((r: any) => r.save && Array.isArray(r.save.party) && r.save.party.length)

      .map((r: any) => ({ id: r.user_id, value: r.save, created_at: r.created_at, updated_at: r.updated_at }));

    /* Offer pre-account device saves for migration only until a cloud save exists. */

    return { records: cloud.length ? cloud : localLegacyProfiles() };

  }

  if (action === 'records.create' || action === 'records.replace') {

    if (!args.value || !Array.isArray(args.value.party) || !args.value.party.length) throw new Error('Refusing to save an empty party.');

    /* Two-tab guard: if the cloud row moved since this tab loaded/last
       saved, refuse to overwrite the newer progress silently. */
    if (action === 'records.replace' && args.expectedUpdatedAt) {
      try {
        const cur = await sbFetch(`/rest/v1/game_saves?user_id=eq.${session.user.id}&select=save,updated_at`, {}, session.access_token);
        const row = Array.isArray(cur) ? cur[0] : null;
        if (row?.updated_at && Math.abs(new Date(row.updated_at).getTime() - new Date(args.expectedUpdatedAt).getTime()) > 2000
          && row.save && coreJson(row.save) !== coreJson(args.value)) {
          throw new Error('SAVE_CONFLICT');
        }
      } catch (e: any) { if (e?.message === 'SAVE_CONFLICT') throw e; /* offline check: fall through to save */ }
    }

    const now = new Date().toISOString();

    const rows = await sbFetch('/rest/v1/game_saves?on_conflict=user_id', {

      method: 'POST',

      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },

      body: JSON.stringify({ user_id: session.user.id, trainer_name: args.value.trainerName || null, save: args.value, updated_at: now }),

    }, session.access_token);

    const r = Array.isArray(rows) ? rows[0] : rows;

    return { id: session.user.id, value: (r && r.save) || args.value, created_at: r && r.created_at, updated_at: now };

  }

  if (action === 'records.delete') {

    if (String(args.id).startsWith('local:')) {

      const realId = String(args.id).slice(6);

      try {

        let rows: any[] = []; try { rows = JSON.parse(localStorage.getItem('monster-rpg-profiles-v1') || '[]'); } catch { rows = []; }

        localStorage.setItem('monster-rpg-profiles-v1', JSON.stringify(rows.filter((r: any) => r.id !== realId)));

      } catch { /* ignore */ }

      return { deleted: true };

    }

    await sbFetch(`/rest/v1/game_saves?user_id=eq.${session.user.id}`, { method: 'DELETE' }, session.access_token);

    return { deleted: true };

  }

  throw new Error('Unknown action ' + action);

}


export type DexState = { seen: string[]; caught: string[]; evolved: string[]; shinySeen: string[]; shinyCaught: string[] };

export type RegionStash = { party: Monster[]; box: Monster[]; money: number; inventory: Record<string, number> };

export const SAVE_VERSION = 1;

/* Stamp + migrate any loaded save. Absent saveVersion = pre-versioning

   save (v0): fields are defaulted at load as before, then stamped v1

   on next write. Future migrations slot in here by version. */

export function migrateSave(v: SavedGame): SavedGame {

  const from = typeof v?.saveVersion === 'number' ? v.saveVersion : 0;

  let out: SavedGame = { ...v };

  if (from < 1) out = { ...out, region: out.region || 'vale', flags: out.flags || {}, party: Array.isArray(out.party) ? out.party : [], box: Array.isArray(out.box) ? out.box : [] };

  return { ...out, saveVersion: Math.max(SAVE_VERSION, from) };

}

export type SavedGame = {

  saveVersion?: number;

  party: Monster[]; box?: Monster[]; player: { x: number; y: number }; money: number;

  balls: number; potions: number; ultraBalls?: number; flags: Record<string, boolean>; badge: boolean; lastHeal?: { x: number; y: number; zone: string; region?: RegionId } | null;

  /* Full item inventory (absent on old saves — derived from the legacy

     balls/ultraBalls/potions fields above, which are still written). */

  inventory?: Record<string, number>; xpBoostLeft?: number;

  worldVersion?: number; dex?: DexState;

  /* Gem store (absent on old saves — defaults: 0 gems, nothing owned). */

  gems?: number;

  cosmeticsOwned?: string[];

  cosmeticsEquipped?: Record<string, string>;

  gemBoosts?: GemBoostState;

  purchaseHistory?: PurchaseRecord[];

  monthlyPass?: { until: number; lastClaimDay: string };

  /* Daily Quests + Achievements (absent on old saves — safe defaults). */

  dailyQuests?: DailyQuestState;

  counters?: LifetimeCounters;

  claimedAchievements?: string[];

  /* Trainer level system: total trainer XP (absent on old saves —

     seeded from badges earned on load). */

  trainerXp?: number;

  /* Active region dataset (absent on old saves = the Vale). */

  region?: RegionId;

  /* Inactive region's party/box/wallet/bag while regions are separate

     (absent until first Astra teleport; cleared at the merge). */

  regionStash?: Partial<Record<RegionId, RegionStash>>;

  /* Last heal center per region (absent on old saves — seeded from lastHeal). */

  lastHealByRegion?: Partial<Record<RegionId, { x: number; y: number; zone: string; region: RegionId }>>;

  /* Trainer profile fields (absent on old single-save records). */

  trainerName?: string; createdAt?: string; updatedAt?: string; lastPlayed?: string;

};

/* Admin profiles by save record ID (unforgeable: IDs are server-assigned).

   Admin bypasses the Astra portal Lv60 gate. Add IDs here. */

export const ADMIN_SAVE_IDS: string[] = ['2409e3c3-4e9e-4989-b7ee-f678ad2bca51'];

export const isAdminSaveId = (id?: string | null) => !!id && ADMIN_SAVE_IDS.includes(id);

/* ---------------- Gem store catalog ----------------

   Preview only: no real payments exist anywhere in this store. Prices

   are illustrative GBP (VAT included) and checkout is a mock screen. */

export type PurchaseRecord = { id: string; date: string; label: string; price: string };

export type GemBoostState = { xp2xUntil: number; shinyCharmUntil: number; extraSlots: number; tradeRefreshTier?: number };

export const emptyGemBoosts = (): GemBoostState => ({ xp2xUntil: 0, shinyCharmUntil: 0, extraSlots: 0, tradeRefreshTier: 0 });

export type CheckoutOffer = {

  id: string; label: string; price: string; emoji: string; desc: string;

  badge?: string; bonus?: string; gems?: number;

};

export const GEM_BUNDLES: CheckoutOffer[] = [

  { id: 'gems80', label: '80 Beast Gems', price: '£0.99', emoji: '💎', gems: 80, desc: 'A small pouch of Beast Gems.' },

  { id: 'gems450', label: '450 Beast Gems', price: '£4.99', emoji: '💎', gems: 450, badge: 'POPULAR', bonus: '+12% bonus gems', desc: 'Enough for a cosmetic and a boost.' },

  { id: 'gems1200', label: '1,200 Beast Gems', price: '£9.99', emoji: '💎', gems: 1200, bonus: '+20% bonus gems', desc: 'A sparkling heap of Beast Gems.' },

  { id: 'gems2800', label: '2,800 Beast Gems', price: '£19.99', emoji: '💎', gems: 2800, badge: 'BEST VALUE', bonus: '+40% bonus gems', desc: 'For serious collectors and stylists.' },

  { id: 'gems7500', label: '7,500 Beast Gems', price: '£49.99', emoji: '👑', gems: 7500, bonus: '+50% bonus gems', desc: 'The royal vault. Every cosmetic in reach.' },

];

export const SPECIAL_OFFERS: CheckoutOffer[] = [

  { id: 'starterPack', label: 'Starter Pack', price: '£2.99', emoji: '🎁', badge: 'ONE-TIME', desc: '300 Beast Gems + 5 Grand Beast Balls + 5 Super Berry Tonics + 2 Beast XP Candy.' },

  { id: 'monthlyPass', label: 'Monthly Beast Pass', price: '£4.99', emoji: '🗓️', badge: '30 DAYS', desc: 'Claim 50 Beast Gems every day for 30 days (1,500 total). Claim daily from this tab.' },

  { id: 'limitedBundle', label: 'Starfall Bundle', price: '£7.99', emoji: '🌠', badge: 'LIMITED TIME', desc: '900 Beast Gems + 3 Ultra Balls + 1 Level-Up Bonbon + 1 XP Incense.' },

];

export type CosmeticSlot = 'character' | 'nameColor' | 'trail' | 'aura' | 'frame';

export type CosmeticDef = { id: string; name: string; slot: CosmeticSlot; price: number; emoji: string; color: string; desc: string; body?: string; accent?: string };

export const COSMETIC_SLOTS: { id: CosmeticSlot; label: string }[] = [

  { id: 'character', label: '👑 Premium characters' },

  { id: 'nameColor', label: 'Trainer name colours' },

  { id: 'trail', label: 'Sparkle trails' },

  { id: 'aura', label: 'Battle auras' },

  { id: 'frame', label: 'Profile frames & badges' },

];

export const COSMETICS: CosmeticDef[] = [

  { id: 'charSolar', name: 'Solar Champion', slot: 'character', price: 900, emoji: '☀️', color: '#f5b921', body: '#f5b921', accent: '#d92c1a', desc: 'Premium character: golden champion outfit with crimson trim.' },

  { id: 'charSakura', name: 'Sakura Ronin', slot: 'character', price: 1000, emoji: '🌸', color: '#ff9ec4', body: '#c9577b', accent: '#5c2e4a', desc: 'Premium character: blossom-pink ronin outfit with plum trim.' },

  { id: 'charVoid', name: 'Void Phantom', slot: 'character', price: 1200, emoji: '🔮', color: '#b388eb', body: '#3b1a6a', accent: '#b388eb', desc: 'Premium character: Nyxalor void outfit with violet glow trim.' },

  { id: 'charAurum', name: 'Aurum Sovereign', slot: 'character', price: 1600, emoji: '👑', color: '#ffd54d', body: '#f7f3e8', accent: '#c99700', desc: 'Premium avatar: tall royal figure in an ivory-and-gold long coat, cape and circlet.' },

  { id: 'charCrimson', name: 'Crimson Duelist', slot: 'character', price: 1800, emoji: '🗡️', color: '#e63b2e', body: '#7a1220', accent: '#1c1c22', desc: 'Premium avatar: tall duelist in a tailored crimson coat with black boots and silver trim.' },

  { id: 'charAzure', name: 'Azure Skyranger', slot: 'character', price: 2000, emoji: '🦅', color: '#4db2e8', body: '#14507a', accent: '#c8d6e0', desc: 'Premium avatar: tall skyranger in azure expedition armour, scarf and silver pauldrons.' },

  { id: 'charFrost', name: 'Frost Sovereign', slot: 'character', price: 1400, emoji: '❄️', color: '#7ec8f7', body: '#1668b8', accent: '#cdeef7', desc: 'Premium character: royal frost outfit with ice-white trim.' },

  { id: 'nameGold', name: 'Golden Name', slot: 'nameColor', price: 150, emoji: '✨', color: '#ffd54d', desc: 'Your nameplate and HUD name shine gold.' },

  { id: 'nameViolet', name: 'Void Violet Name', slot: 'nameColor', price: 200, emoji: '🔮', color: '#c39bff', desc: 'A Nyxalor-purple nameplate.' },

  { id: 'nameRose', name: 'Sakura Rose Name', slot: 'nameColor', price: 200, emoji: '🌸', color: '#ff9ec4', desc: 'Soft blossom-pink nameplate.' },

  { id: 'nameMint', name: 'Aurora Mint Name', slot: 'nameColor', price: 250, emoji: '🌌', color: '#7ef2c8', desc: 'Aurora-green nameplate glow.' },

  { id: 'trailSparkle', name: 'Golden Sparkle Trail', slot: 'trail', price: 300, emoji: '✨', color: '#ffd54d', desc: 'Gold sparkles trail behind you as you walk.' },

  { id: 'trailPetal', name: 'Petal Trail', slot: 'trail', price: 350, emoji: '🌸', color: '#f29bb4', desc: 'Pink petals swirl in your footsteps.' },

  { id: 'trailBubble', name: 'Bubble Trail', slot: 'trail', price: 350, emoji: '🫧', color: '#7ec8f7', desc: 'Mirror Lake bubbles bob behind you.' },

  { id: 'auraEmber', name: 'Ember Battle Aura', slot: 'aura', price: 400, emoji: '🔥', color: '#ff8a3d', desc: 'A fiery aura rings your beast in battle.' },

  { id: 'auraFrost', name: 'Frost Battle Aura', slot: 'aura', price: 400, emoji: '❄️', color: '#7ec8f7', desc: 'An icy aurora aura in battle.' },

  { id: 'auraGalaxy', name: 'Galaxy Battle Aura', slot: 'aura', price: 600, emoji: '🌌', color: '#b388eb', desc: 'A violet galaxy aura in battle.' },

  { id: 'frameGold', name: 'Gold Profile Frame', slot: 'frame', price: 250, emoji: '🏅', color: '#f5b921', desc: 'A gold ring around your HUD portrait.' },

  { id: 'frameGem', name: 'Beast Gem Frame', slot: 'frame', price: 500, emoji: '💎', color: '#3fd9c9', desc: 'A teal gem ring + gem badge on your portrait.' },

  { id: 'frameCrown', name: 'Crown Badge Frame', slot: 'frame', price: 700, emoji: '👑', color: '#ffd54d', desc: 'Royal gold frame with a crown badge.' },

];

export const cosmeticById = (id?: string) => COSMETICS.find((c) => c.id === id);

export const PREMIUM_PETS = [

  { id: 'petSolmira', speciesId: 'solmira', name: 'Solmira — Legendary Pet', price: 2500, emoji: '🐉', level: 50, desc: 'One-time premium pet: the celestial dawn dragon Solmira joins your party at Lv50. Still catchable at its shrine too.' },

  { id: 'petNyxalor', speciesId: 'nyxalor', name: 'Nyxalor — Legendary Pet', price: 3000, emoji: '🌌', level: 50, desc: 'One-time premium pet: the void galaxy serpent Nyxalor joins your party at Lv50. Still catchable at its shrine too.' },

];

export type GemBoostDef = { id: string; name: string; price: number; emoji: string; desc: string };

export const GEM_BOOSTS: GemBoostDef[] = [

  { id: 'xp2x', name: '2× XP — 1 Hour', price: 120, emoji: '⭐', desc: 'Double battle XP for 1 hour (stacks with XP Incense). Buying again extends the timer.' },

  { id: 'shinyCharm', name: 'Shiny Charm — 1 Hour', price: 250, emoji: '✨', desc: 'shiny odds improve from 1/2500 to 1/250 for 1 hour. Buying again extends the timer.' },

  { id: 'extraSlot', name: 'Extra Party Slot', price: 400, emoji: '🎒', desc: 'Permanently +1 party/storage slot (up to 8 total).' },

  { id: 'masterPack', name: 'Master-Tier Ball Pack', price: 300, emoji: '👑', desc: '1 Crown Ball (never fails) + 5 Ultra Balls, straight into your bag.' },

];

export const PREMIUM_UPGRADES: GemBoostDef[] = [

  { id: 'tradeRefresh5', name: 'Trade Refresh ×5', price: 500, emoji: '🔁', desc: 'Premium permanent upgrade: Trade Centre offer refreshes rise from 3 to 5 every day, forever.' },

  { id: 'tradeRefresh7', name: 'Trade Refresh ×7', price: 750, emoji: '🔁', desc: 'Premium permanent upgrade: Trade Centre offer refreshes rise from 5 to 7 every day, forever. Requires Trade Refresh ×5.' },

];

export function formatCountdown(ms: number): string {

  const total = Math.max(0, Math.floor(ms / 1000));

  const h = Math.floor(total / 3600); const m = Math.floor((total % 3600) / 60); const s = total % 60;

  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(s).padStart(2, '0')}s`;

}


/* One records-API row in game_saves = one trainer profile. There is no

   password: profiles are saved slots on this shared game link. */

/* ---------- trainer level system ----------

   Gym 8 requires trainer Lv50, so the ladder is spread across the

   whole route (5/11/17/23/30/37/44/50) and the cap sits above it at

   Lv60 for postgame progression. Feature51: XP needed rises

   cubically (0.5x^3 term). Early levels stay friendly, late levels

   are a deliberate grind (~175 faints/level at Lv48, ~1.69M XP

   total to cap) so players raise Dex beasts along the way.

   Payouts are halved (feature4c); dailies are a small top-up. */

export const TRAINER_LEVEL_CAP = Infinity; /* player level uncapped for now; beasts cap at 100 */

export const trainerXpNeed = (level: number) => { const x = level - 1; return Math.round(50 + 45 * x + 2.2 * x * x + 0.5 * x * x * x); };

export function trainerLevelFromXp(totalXp: number): number {

  let level = 1; let rest = Math.max(0, Math.floor(totalXp || 0));

  while (level < TRAINER_LEVEL_CAP && rest >= trainerXpNeed(level)) { rest -= trainerXpNeed(level); level++; }

  return level;

}

export function trainerXpProgress(totalXp: number): { level: number; into: number; need: number } {

  let level = 1; let rest = Math.max(0, Math.floor(totalXp || 0));

  while (level < TRAINER_LEVEL_CAP && rest >= trainerXpNeed(level)) { rest -= trainerXpNeed(level); level++; }

  return { level, into: rest, need: level >= TRAINER_LEVEL_CAP ? 0 : trainerXpNeed(level) };

}

export const trainerXpForLevel = (target: number) => {

  let sum = 0; for (let l = 1; l < Math.min(target, TRAINER_LEVEL_CAP); l++) sum += trainerXpNeed(l); return sum;

};

/* Gym challenge gates in route order: minimum trainer level, and the

   previous gym must be beaten (prevFlag null = first gym; 'badge' is

   Marisol's Summit Badge boolean). */

export const GYM_GATES: Record<string, { route: number; leader: string; badgeName: string; minLevel: number; prevFlag: string | null; prevBadgeName: string }> = {

  gym4: { route: 1, leader: 'Sylva', badgeName: 'Verdant Badge', minLevel: 5, prevFlag: null, prevBadgeName: '' },

  gym3: { route: 2, leader: 'Marina', badgeName: 'Mirror Badge', minLevel: 11, prevFlag: 'badge4', prevBadgeName: 'Verdant Badge' },

  gym8: { route: 3, leader: 'Volta', badgeName: 'Storm Badge', minLevel: 17, prevFlag: 'badge3', prevBadgeName: 'Mirror Badge' },

  gym: { route: 4, leader: 'Marisol', badgeName: 'Summit Badge', minLevel: 23, prevFlag: 'badge8', prevBadgeName: 'Storm Badge' },

  gym7: { route: 5, leader: 'Vesper', badgeName: 'Crystal Badge', minLevel: 30, prevFlag: 'badge', prevBadgeName: 'Summit Badge' },

  gym2: { route: 6, leader: 'Pyra', badgeName: 'Emberfall Badge', minLevel: 37, prevFlag: 'badge7', prevBadgeName: 'Crystal Badge' },

  gym5: { route: 7, leader: 'Nami', badgeName: 'Coral Badge', minLevel: 44, prevFlag: 'badge2', prevBadgeName: 'Emberfall Badge' },

  gym6: { route: 8, leader: 'Bram', badgeName: 'Dune Badge', minLevel: 50, prevFlag: 'badge5', prevBadgeName: 'Coral Badge' },

};

export type ProfileRecord = { id: string; value: SavedGame; created_at?: string; updated_at?: string };

export const profileDisplayName = (p: ProfileRecord) => p.value.trainerName?.trim() || 'Trainer (existing save)';

export function validateTrainerName(name: string, profiles: ProfileRecord[], excludeId?: string): string {

  const trimmed = name.trim();

  if (!/^[A-Za-z0-9_]{3,16}$/.test(trimmed)) {

    return 'Use 3–16 characters: letters, numbers, and underscores only.';

  }

  if (['trainer', 'guest', 'admin', 'system'].includes(trimmed.toLowerCase())) {

    return `“${trimmed}” is reserved. Try a different name.`;

  }

  const taken = profiles.some((p) => p.id !== excludeId

    && (p.value.trainerName?.trim() || 'Trainer').toLowerCase() === trimmed.toLowerCase());

  return taken ? `“${trimmed}” is already taken by another trainer profile. Try a different name.` : '';

}

export function formatLastPlayed(p: ProfileRecord): string {

  const raw = p.value.lastPlayed || p.value.updatedAt || p.updated_at;

  if (!raw) return 'Last played: unknown';

  const d = new Date(raw);

  if (Number.isNaN(d.getTime())) return 'Last played: unknown';

  return `Last played ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;

}

export const legendaryCaughtCount = (v: SavedGame) => {

  const fromDex = (v.dex?.caught || []).filter((id) => SPECIES[resolveSpeciesId(id)]?.legendary).length;

  const inParty = v.party.filter((m) => SPECIES[resolveSpeciesId(m.speciesId)]?.legendary).length;

  return Math.max(fromDex, inParty);

};

export type EvolutionJob = { uid: string; fromId: string; toId: string; level: number; fromStone?: boolean };

export type Dialogue = { name: string; text: string; actionId?: string; actionLabel?: string };

export type BattleBoosts = { atk: number; def: number; spd: number; acc: number };

export const ZERO_BOOSTS: BattleBoosts = { atk: 0, def: 0, spd: 0, acc: 0 };

export type Battle = {

  kind: 'wild' | 'trainer' | 'gym' | 'legendary'; trainerId?: string; title: string; rarity?: RarityTier;

  enemyTeam: Monster[]; enemyIndex: number; playerIndex: number;

  log: string[]; phase: 'menu' | 'fight' | 'items' | 'party' | 'busy' | 'done';

  result?: 'won' | 'lost' | 'caught'; pp: Record<string, number>;

  /* Stat stages from battle charms; reset when the active monster changes. */

  boosts: BattleBoosts;

  /* Healing item waiting for a party target pick. */

  pendingItem?: string;

  /* Capture animation stage while a ball is in play. */

  capture?: { itemId: string; stage: 'throw' | 'suck' | 'wiggle' | 'caught' | 'break'; key: number };

};

export type ChatMsg = { channel: string; color: string; from: string; text: string };

/* Live chat/presence bridge: App registers the Supabase Realtime

   broadcaster here; sendChat and announcements go through it.

   No fake messages are ever generated. */

export let liveBroadcast: ((msg: ChatMsg & { id: string }) => void) | null = null;

export function setLiveBroadcast(fn: typeof liveBroadcast) { liveBroadcast = fn; }

export const getLiveBroadcast = () => liveBroadcast;


/* ---------------- Daily Quests + Achievements ----------------

   Daily set is chosen deterministically from the player's local calendar

   date, so every player sees the same 3 quests and they rotate daily.

   Every quest is always completable: the trainer quest also accepts

   3 wild wins, and wild battles drop Beast Coins for the coins quest. */

export type DailyQuestDef = { id: string; label: string; event: string; target: number; coins?: number; gems?: number; icon: string };

export type DailyQuestState = { date: string; progress: Record<string, number>; claimed: string[]; zonesVisited: string[] };

export type LifetimeCounters = {

  catches: number; wildWins: number; trainerWins: number; heals: number; evolutions: number;

  shiniesCaught: number; legendariesCaught: number; coinsEarned: number; zonesVisited: number; fish: number;

  rematchWins: number; arenaWins: number; arenaBest: number; trades?: number;

};

export const emptyCounters = (): LifetimeCounters => ({

  catches: 0, wildWins: 0, trainerWins: 0, heals: 0, evolutions: 0,

  shiniesCaught: 0, legendariesCaught: 0, coinsEarned: 0, zonesVisited: 0, fish: 0,

  rematchWins: 0, arenaWins: 0, arenaBest: 0, trades: 0,

});

export function localDateKey(d = new Date()): string {

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

}

export const freshDaily = (date = localDateKey()): DailyQuestState => ({ date, progress: {}, claimed: [], zonesVisited: [] });

export function sanitizeDaily(v?: Partial<DailyQuestState> | null): DailyQuestState {

  const today = localDateKey();

  if (!v || v.date !== today) return freshDaily(today);

  return {

    date: today,

    progress: Object.fromEntries(Object.entries(v.progress || {})

      .filter(([, n]) => typeof n === 'number' && Number.isFinite(n) && n > 0)

      .map(([k, n]) => [k, Math.floor(n as number)])),

    claimed: Array.isArray(v.claimed) ? v.claimed.filter((x) => typeof x === 'string') : [],

    zonesVisited: Array.isArray(v.zonesVisited) ? v.zonesVisited.filter((x) => typeof x === 'string') : [],

  };

}

/* Only zones reachable from the start, so the daily is never impossible. */

export const DAILY_CATCH_ZONES = ['Bramblevale Town', 'Sunpetal Fields', 'Whisperwood Forest', 'Verdant Hollow'];

export const DAILY_POOL: DailyQuestDef[] = [

  { id: 'catch3', label: 'Catch 3 wild monsters', event: 'catch', target: 3, coins: 400, icon: '🔴' },

  { id: 'wildWin3', label: 'Win 3 wild battles', event: 'wildWin', target: 3, coins: 450, icon: '⚔️' },

  { id: 'trainerWin', label: 'Win a trainer/gym battle — or 3 wild battles', event: 'trainerWin', target: 3, gems: 8, icon: '🏅' },

  { id: 'heal1', label: 'Heal at a heal center 1 time', event: 'heal', target: 1, coins: 300, icon: '💖' },

  { id: 'zones2', label: 'Visit 2 different zones', event: 'zone', target: 2, gems: 5, icon: '🗺️' },

  { id: 'levelUp5', label: 'Gain 5 levels total (any monsters)', event: 'levelUp', target: 5, gems: 8, icon: '⬆️' },

  { id: 'catchZone', label: 'Catch a beast in a named zone', event: 'catchZone', target: 1, gems: 10, icon: '📍' },

  { id: 'coins500', label: 'Earn 500 Beast Coins from battles', event: 'coins', target: 500, gems: 6, icon: '🪙' },

  { id: 'itemUse3', label: 'Use 3 items', event: 'itemUse', target: 3, coins: 350, icon: '🎒' },

  { id: 'encounter5', label: 'Encounter 5 wild monsters', event: 'encounter', target: 5, coins: 300, icon: '🌿' },

  { id: 'battleWin5', label: 'Win 5 battles (any kind)', event: 'battleWin', target: 5, coins: 600, icon: '🏆' },

  { id: 'fish2', label: 'Hook 2 beasts while fishing', event: 'fish', target: 2, coins: 450, icon: '🎣' },

  { id: 'catch5', label: 'Catch 5 wild beasts', event: 'catch', target: 5, gems: 10, icon: '✨' },

];

export function dailyQuestsForDate(dateKey: string): DailyQuestDef[] {

  let seed = 2166136261;

  for (let i = 0; i < dateKey.length; i++) { seed ^= dateKey.charCodeAt(i); seed = Math.imul(seed, 16777619); }

  const rng = () => {

    seed = Math.imul(seed ^ (seed >>> 15), 2246822507);

    seed = Math.imul(seed ^ (seed >>> 13), 3266489909);

    return ((seed ^= seed >>> 16) >>> 0) / 4294967296;

  };

  const zone = DAILY_CATCH_ZONES[Math.floor(rng() * DAILY_CATCH_ZONES.length)];

  const pool = DAILY_POOL.map((d) => (d.id === 'catchZone'

    ? { ...d, id: `catchZone:${zone}`, label: `Catch a beast in ${zone}`, event: `catchZone:${zone}` }

    : d));

  for (let i = pool.length - 1; i > 0; i--) {

    const j = Math.floor(rng() * (i + 1));

    [pool[i], pool[j]] = [pool[j], pool[i]];

  }

  return pool.slice(0, 3);

}

export const rewardLabel = (r: { coins?: number; gems?: number }) =>

  [r.coins ? `🪙 ${r.coins}` : '', r.gems ? `💎 ${r.gems}` : ''].filter(Boolean).join(' + ');

export const zonesVisitedCount = (flags: Record<string, boolean>) =>

  ALL_ZONES.filter((z) => flags[ZONE_FLAG[z]]).length;


/* ---------- objectives (derived from save state) ---------- */

export function buildObjectives(partyLength: number, flags: Record<string, boolean>, dex: DexState, badge: boolean) {

  const trainersBeaten = Object.keys(TRAINERS).filter((id) => flags[`trainer_${id}`]).length;

  const seenStage2 = dex.seen.some((id) => SPECIES[id] && stageOf(SPECIES[id]) === 2);

  const seenFinal = dex.seen.some((id) => SPECIES[id] && stageOf(SPECIES[id]) >= 3 && !SPECIES[id].legendary);

  const objectives = [

    { label: 'Catch a wild beast', progress: `${Math.min(partyLength, 2)}/2 in party`, done: partyLength > 1 },

    {

      label: 'Spot an evolved form',

      progress: seenFinal ? 'Final form spotted!' : seenStage2 ? 'Stage 2 spotted · final forms join from Whisperwood / Mirror Lake on' : 'Spawns roll Base 60% : Stage 2 30% : Final 9% : Legendary 1% where eligible',

      done: seenStage2 || seenFinal,

    },

    { label: 'Reach Mirror Lake', progress: flags.visited_lake ? 'Done' : 'North via Whisperwood', done: !!flags.visited_lake },

    { label: 'Visit Pebblebrook Crossing', progress: flags.visited_village ? 'Done' : 'Across the lake bridge', done: !!flags.visited_village },

    { label: 'Defeat 3 trainers', progress: `${Math.min(trainersBeaten, 3)}/3 beaten`, done: trainersBeaten >= 3 },

    { label: 'Gym 1 · Win the Verdant Badge', progress: flags.badge4 ? '1/8 badges' : 'Verdant Hollow · Sylva Lv20-23', done: !!flags.badge4 },

    { label: 'Gym 2 · Win the Mirror Badge', progress: flags.badge3 ? '2/8 badges' : 'Mirrorport · Marina Lv26-30', done: !!flags.badge3 },

    { label: 'Gym 3 · Win the Storm Badge', progress: flags.badge8 ? '3/8 badges' : 'Stormreach Town · Volta Lv33-37', done: !!flags.badge8 },

    { label: 'Gym 4 · Win the Summit Badge', progress: badge ? '4/8 badges' : 'Frostpeak Village · Marisol Lv39-44', done: badge },

    { label: 'Gym 5 · Win the Crystal Badge', progress: flags.badge7 ? '5/8 badges' : 'Crystalford · Vesper Lv45-51', done: !!flags.badge7 },

    { label: 'Gym 6 · Win the Emberfall Badge', progress: flags.badge2 ? '6/8 badges' : 'Emberfall Basin · Pyra Lv52-58', done: !!flags.badge2 },

    { label: 'Gym 7 · Win the Coral Badge', progress: flags.badge5 ? '7/8 badges' : 'Coral Bay Town · Nami Lv59-65', done: !!flags.badge5 },

    { label: 'Gym 8 · Win the Dune Badge', progress: flags.badge6 ? '8/8 badges · whole valley open!' : 'Dunehaven · Bram Lv65-72', done: !!flags.badge6 },

    {

      label: SHRINES.some((s) => s.requiresArchon) ? 'Citadarch shrine discovered' : 'Legendary shrines discovered',

      progress: `${SHRINES.filter((s) => !s.dormant && flags[`shrine_discovered_${s.speciesId}`]).length}/${SHRINES.filter((s) => !s.dormant).length} · gold stars on the map${SHRINES.some((s) => s.dormant) ? ' · gray stars are sealed' : ''}`,

      done: SHRINES.filter((s) => !s.dormant).every((s) => flags[`shrine_discovered_${s.speciesId}`]),

    },

    {

      label: 'Find a shiny beast (1/2500)',

      progress: dex.shinyCaught.length

        ? `${dex.shinyCaught.length} shiny species caught ✨`

        : dex.shinySeen.length

          ? 'Shiny spotted — now catch one!'

          : 'Alternate colors + sparkles · any wild encounter or shrine',

      done: dex.shinyCaught.length > 0,

    },

    {

      label: 'Astra Reach · Warden Seals',

      progress: `${['warden_prismere','warden_cindervault','warden_verdigris','warden_galewatch','warden_frostveil','warden_umbrafen'].filter((f) => flags[f]).length}/6 seals · portal shrine at Lv60`,

      done: ['warden_prismere','warden_cindervault','warden_verdigris','warden_galewatch','warden_frostveil','warden_umbrafen'].every((f) => flags[f]),

    },

    {

      label: 'Defeat the Archon · merge the worlds',

      progress: flags.regions_merged ? 'Vale and Astra Reach merged ✨' : 'Astral Citadel · needs all six seals',

      done: !!flags.regions_merged,

    },

    {

      label: 'Astra legendaries',

      progress: `${['aurorath','eclipsara','astralsteed','citadarch'].filter((id) => dex.caught.includes(id)).length}/4 caught · Frostveil, Umbrafen, Citadel · Citadarch shrine after the Archon`,

      done: ['aurorath','eclipsara','astralsteed','citadarch'].every((id) => dex.caught.includes(id)),

    },

    {

      label: 'Catch legendaries',

      progress: `${Object.values(SPECIES).filter((s) => s.legendary && dex.caught.includes(s.id)).length}/${Object.values(SPECIES).filter((s) => s.legendary).length} caught · Vale shrines Lv45-55 · Citadarch Lv58 after the Archon`,

      done: Object.values(SPECIES).filter((s) => s.legendary).every((s) => dex.caught.includes(s.id)),

    },

  ];

  return { trainersBeaten, objectives };

}


/* ---------- daily quests + achievements (derived from save state) ---------- */

export function buildQuestDerived(args: {

  dailyQuests: DailyQuestState; flags: Record<string, boolean>; dex: DexState;

  counters: LifetimeCounters; partyLength: number; trainersBeaten: number;

  badge: boolean; playerLevel: number; claimedAchievements: string[];

}) {

  const { dailyQuests, flags, dex, counters, partyLength, trainersBeaten, badge, playerLevel, claimedAchievements } = args;

  const todayKey = localDateKey();

  const todaysDailyDefs = dailyQuestsForDate(todayKey);

  const effectiveDaily = dailyQuests.date === todayKey ? dailyQuests : freshDaily(todayKey);

  const shrinesDiscovered = ['sakuriel','aurorune','voltris','solmira','chronowl','terrathos','nyxalor','pyrovex'].filter((id) => flags[`shrine_discovered_${id}`]).length;

  const legendariesCaughtDex = dex.caught.filter((id) => SPECIES[resolveSpeciesId(id)]?.legendary).length;

  const achievements = [

    { id: 'firstCatch', name: 'First Catch', desc: 'Catch your first wild beast', icon: '🔴', current: counters.catches, target: 1, coins: 300, gems: 0 },

    { id: 'dex10', name: 'Dex Explorer', desc: 'Catch 10 species (Beast Dex)', icon: '📖', current: dex.caught.length, target: 10, coins: 500, gems: 0 },

    { id: 'dex25', name: 'Dex Ranger', desc: 'Catch 25 species (Dex)', icon: '📚', current: dex.caught.length, target: 25, coins: 0, gems: 15 },

    { id: 'dex40', name: 'Dex Master', desc: 'Catch 40 species (Dex)', icon: '👑', current: dex.caught.length, target: 40, coins: 0, gems: 40 },

    { id: 'catches25', name: 'Seasoned Catcher', desc: 'Catch 25 monsters total', icon: '🎯', current: counters.catches, target: 25, coins: 800, gems: 0 },

    { id: 'party6', name: 'Full Party', desc: 'Have 6 monsters in your party', icon: '🎒', current: partyLength, target: 6, coins: 500, gems: 0 },

    { id: 'firstEvo', name: 'First Evolution', desc: 'Evolve a beast', icon: '🦋', current: Math.max(counters.evolutions, dex.evolved.length), target: 1, coins: 400, gems: 0 },

    { id: 'evo5', name: 'Evolution Expert', desc: 'Evolve 5 monsters', icon: '🌟', current: counters.evolutions, target: 5, coins: 0, gems: 15 },

    { id: 'trainer1', name: 'Trainer Tamer', desc: 'Beat 1 route trainer', icon: '⚔️', current: trainersBeaten, target: 1, coins: 400, gems: 0 },

    { id: 'trainer3', name: 'Route Rival', desc: 'Beat 3 route trainers', icon: '🥊', current: trainersBeaten, target: 3, coins: 700, gems: 0 },

    { id: 'trainerAll', name: 'Valley Victor', desc: 'Beat all 8 route trainers', icon: '🏅', current: trainersBeaten, target: 8, coins: 0, gems: 20 },

    { id: 'badge', name: 'Summit Champion', desc: 'Win the Summit Badge', icon: '🏆', current: badge ? 1 : 0, target: 1, coins: 0, gems: 25 },

    { id: 'zonesAll', name: 'Valley Wanderer', desc: 'Visit all 15 zones', icon: '🗺️', current: Math.max(counters.zonesVisited, zonesVisitedCount(flags)), target: 15, coins: 0, gems: 15 },

    { id: 'badge2', name: 'Emberfall Champion', desc: 'Win the Emberfall Badge', icon: '🔥', current: flags.badge2 ? 1 : 0, target: 1, coins: 0, gems: 40 },

    { id: 'badge3', name: 'Mirrorport Champion', desc: 'Win the Mirror Badge', icon: '🌊', current: flags.badge3 ? 1 : 0, target: 1, coins: 0, gems: 55 },

    { id: 'badge8', name: 'Storm Champion', desc: 'Win the Storm Badge', icon: '🏅', current: flags.badge8 ? 1 : 0, target: 1, coins: 0, gems: 150 },

    { id: 'badge7', name: 'Crystal Champion', desc: 'Win the Crystal Badge', icon: '🏅', current: flags.badge7 ? 1 : 0, target: 1, coins: 0, gems: 120 },

    { id: 'badge6', name: 'Dune Champion', desc: 'Win the Dune Badge', icon: '🏅', current: flags.badge6 ? 1 : 0, target: 1, coins: 0, gems: 100 },

    { id: 'badge5', name: 'Coral Champion', desc: 'Win the Coral Badge', icon: '🏅', current: flags.badge5 ? 1 : 0, target: 1, coins: 0, gems: 85 },

    { id: 'badge4', name: 'Verdant Champion', desc: 'Win the Verdant Badge', icon: '🏅', current: flags.badge4 ? 1 : 0, target: 1, coins: 0, gems: 70 },

    { id: 'shrines4', name: 'Shrine Seeker', desc: 'Discover 4 legendary shrines', icon: '⛩️', current: shrinesDiscovered, target: 4, coins: 600, gems: 0 },

    { id: 'shrines8', name: 'Shrine Sage', desc: 'Discover all 8 legendary shrines', icon: '🔮', current: shrinesDiscovered, target: 8, coins: 0, gems: 25 },

    { id: 'legendary1', name: 'Legend Catcher', desc: 'Catch a legendary beast', icon: '⭐', current: Math.max(counters.legendariesCaught, legendariesCaughtDex), target: 1, coins: 0, gems: 20 },

    { id: 'legendary5', name: 'Legend Keeper', desc: 'Catch 5 legendary monsters', icon: '🌌', current: Math.max(counters.legendariesCaught, legendariesCaughtDex), target: 5, coins: 0, gems: 50 },

    { id: 'shinySeen', name: 'Shiny Spotter', desc: 'See a shiny beast', icon: '👀', current: dex.shinySeen.length, target: 1, coins: 500, gems: 0 },

    { id: 'shinyCaught', name: 'Shiny Hunter', desc: 'Catch a shiny beast', icon: '✨', current: Math.max(counters.shiniesCaught, dex.shinyCaught.length), target: 1, coins: 0, gems: 30 },

    { id: 'level25', name: 'Rising Star', desc: 'Reach Lv25 with any beast', icon: '⬆️', current: playerLevel, target: 25, coins: 600, gems: 0 },

    { id: 'level40', name: 'Beast Ace', desc: 'Reach Lv40 with any beast', icon: '🚀', current: playerLevel, target: 40, coins: 0, gems: 25 },

    { id: 'coins10000', name: 'Beast Coin Tycoon', desc: 'Earn 10,000 Beast Coins from battles (lifetime)', icon: '🪙', current: counters.coinsEarned, target: 10000, coins: 0, gems: 20 },

    { id: 'wildWins25', name: 'Wild Champion', desc: 'Win 25 wild battles', icon: '🌿', current: counters.wildWins, target: 25, coins: 800, gems: 0 },

    { id: 'fish5', name: 'Keen Angler', desc: 'Hook 5 monsters while fishing', icon: '🎣', current: counters.fish || 0, target: 5, coins: 600, gems: 0 },

    { id: 'fish25', name: 'Master Angler', desc: 'Hook 25 monsters while fishing', icon: '🐟', current: counters.fish || 0, target: 25, coins: 0, gems: 20 },

    { id: 'trade1', name: 'First Trade', desc: 'Complete a trade with another trainer', icon: '🔁', current: counters.trades || 0, target: 1, coins: 500, gems: 0 },

    { id: 'trade10', name: 'Trade Mogul', desc: 'Complete 10 trades', icon: '🤝', current: counters.trades || 0, target: 10, coins: 0, gems: 25 },

    { id: 'heals10', name: 'Regular Patient', desc: 'Heal at a center 10 times', icon: '💖', current: counters.heals, target: 10, coins: 400, gems: 0 },

  ].map((a) => ({ ...a, complete: a.current >= a.target, claimed: claimedAchievements.includes(a.id) }));

  const bonusReady = todaysDailyDefs.every((d) => effectiveDaily.claimed.includes(d.id))

    && !effectiveDaily.claimed.includes('bonusChest');

  const claimableCount = todaysDailyDefs.filter((d) =>

    (effectiveDaily.progress[d.id] || 0) >= d.target && !effectiveDaily.claimed.includes(d.id)).length

    + (bonusReady ? 1 : 0)

    + achievements.filter((a) => a.complete && !a.claimed).length;

  const claimableAchievementIds = achievements.filter((a) => a.complete && !a.claimed).map((a) => a.id).join(',');

  return { todayKey, todaysDailyDefs, effectiveDaily, achievements, bonusReady, claimableCount, claimableAchievementIds };

}


/* ---------- gem store logic hook (Stripe) ---------- */

export async function walletRpc(name: string, args: Record<string, any> = {}) {
  const session = await sbEnsureSession(); if (!session) return null;
  return sbFetch('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(args) }, session.access_token);
}
export function applyWalletState(state: any, ctx: Record<string, any>) {
  if (!state || typeof state !== 'object') return;
  if (typeof state.gems === 'number') ctx.setGems(Math.max(0, Math.floor(state.gems)));
  const ents: any[] = Array.isArray(state.entitlements) ? state.entitlements : [];
  const owned = ents.filter((e) => e.kind === 'cosmetic' || e.kind === 'pet').map((e) => e.id);
  ctx.setCosmeticsOwned(owned);
  const boost = (id: string) => ents.find((e) => e.kind === 'boost' && e.id === id);
  ctx.setGemBoosts({
    xp2xUntil: boost('xp2x')?.expires_at ? Date.parse(boost('xp2x').expires_at) : 0,
    shinyCharmUntil: boost('shinyCharm')?.expires_at ? Date.parse(boost('shinyCharm').expires_at) : 0,
    extraSlots: Math.min(2, Math.max(0, Math.floor(boost('extraSlot')?.quantity || 0))),
    tradeRefreshTier: boost('tradeRefresh7') ? 2 : boost('tradeRefresh5') ? 1 : 0,
  });
  const pass = ents.find((e) => e.kind === 'pass' && e.id === 'monthlyPass');
  ctx.setMonthlyPass((prev: any) => ({ until: pass?.expires_at ? Date.parse(pass.expires_at) : 0, lastClaimDay: prev?.lastClaimDay || '' }));
}
export function useGemStore(ctx: Record<string, any>) {

  const spendGuardRef = useRef('');

  const monthlyClaimRef = useRef('');

  const stripeClaimedPersisted = (): string[] => { try { const v = JSON.parse(localStorage.getItem('beast-rpg-stripe-claimed-v1') || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

  const markStripeClaimed = (sid: string) => { try { localStorage.setItem('beast-rpg-stripe-claimed-v1', JSON.stringify([...new Set([...stripeClaimedPersisted(), sid])].slice(-50))); } catch { /* ignore */ } };

  /* Grant first, save, only then tell the server the purchase is claimed.
     If the save fails the purchase stays pending and is re-offered. */
  const confirmStripeClaimed = async (items: { sessionId: string; offerId?: string }[]) => {
    if (!items.length) return;
    try {
      await new Promise((r) => setTimeout(r, 600));
      const saved = performSave ? await performSave(true) : true;
      if (!saved) return;
      const session = await sbEnsureSession(); if (!session) return;
      await fetch('/api/pending-purchases', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ action: 'confirm', items }) });
    } catch { /* stays pending, retried next login */ }
  };

  const { storeTab, setStoreTab, setStoreMsg, setStoreOpen, setStoreNow, setPurchaseHistory, setGems, changeInventory, setMonthlyPass, guestMode, setCheckout, showNotice, checkout, started, purchaseHistory, scheduleSaveSoon, performSave, gems, gemBoosts, setInsufficient, setPendingSpend, pendingSpend, setCosmeticsOwned, setCosmeticsEquipped, setGemBoosts, partyCap, party, box, setBox, cosmeticsEquipped, monthlyPass, setParty, setDex, cosmeticsOwned } = ctx;

  function openStore(tab: typeof storeTab = 'gems') {

    setStoreTab(tab); setStoreMsg(''); setStoreOpen(true); setStoreNow(Date.now());

  }

  function recordPurchase(label: string, price: string, id?: string) {

    setPurchaseHistory((h) => [{

      id: id || `p${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,

      date: new Date().toISOString(), label, price,

    }, ...h].slice(0, 30));

  }

  function grantOffer(offer: CheckoutOffer, stripeSessionId?: string) {

    /* Gems/pass are credited server-side (webhook / verify-checkout);
       the client only grants the save-based items. */
    if (offer.id === 'starterPack') {

      changeInventory('grandBall', 5); changeInventory('superTonic', 5); changeInventory('xpCandy', 2);

    } else if (offer.id === 'limitedBundle') {

      changeInventory('ultraBall', 3); changeInventory('levelBonbon', 1); changeInventory('xpIncense', 1);

    }
    void walletRpc('get_wallet_state').then((st) => applyWalletState(st, ctx)).catch(() => {});

    recordPurchase(offer.label, stripeSessionId ? offer.price : `${offer.price} `, stripeSessionId);

  }

  async function startStripeCheckout(offer: CheckoutOffer) {

    const session = await sbEnsureSession();

    if (!session || guestMode) { setCheckout(null); setStoreMsg('Log in with your account first — purchases are tied to your account.'); showNotice('Log in first — purchases are tied to your account.'); return; }

    setCheckout({ offer, stage: 'processing', method: 'Stripe' });

    try {

      const res = await fetch('/api/create-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ offerId: offer.id }) });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.url) throw new Error(data.error || 'Checkout is not set up yet.');

      window.location.href = data.url;

    } catch (e: any) {

      setCheckout(null);

      setStoreMsg(`Could not start checkout: ${e?.message || 'unknown error'}`);

      showNotice(`Could not start checkout: ${e?.message || 'unknown error'}`);

    }

  }

  function payDemo() { if (checkout && checkout.stage === 'pay') void startStripeCheckout(checkout.offer); }

  const stripeCheckedRef = useRef(false);

  const claimedStripeRef = useRef<Set<string>>(new Set());

  useEffect(() => {

    if (!started || guestMode || stripeCheckedRef.current) return;

    const q = new URLSearchParams(window.location.search);

    const sid = q.get('session_id');

    if (q.get('stripe') === 'cancelled') { window.history.replaceState({}, '', window.location.pathname); showNotice('Checkout cancelled — nothing was charged.'); return; }

    if (q.get('stripe') !== 'success' || !sid) return;

    stripeCheckedRef.current = true;

    void (async () => {

      try {

        const session = await sbEnsureSession(); if (!session) return;

        const res = await fetch('/api/verify-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ sessionId: sid }) });

        const data = await res.json().catch(() => ({}));

        window.history.replaceState({}, '', window.location.pathname);

        if (!res.ok || !data.paid) { showNotice('Payment not confirmed yet — reopen the store in a minute.'); return; }

        if (data.alreadyClaimed) { showNotice('That purchase was already added to your account.'); return; }

        if (purchaseHistory.some((p) => p.id === sid) || claimedStripeRef.current.has(sid) || stripeClaimedPersisted().includes(sid)) { showNotice('That purchase was already added to your account.'); return; }

        claimedStripeRef.current.add(sid); markStripeClaimed(sid);

        const offer = [...GEM_BUNDLES, ...SPECIAL_OFFERS].find((o) => o.id === data.offerId);

        if (offer) { grantOffer(offer, sid); setStoreMsg(`✓ ${offer.label} added to your account!`); setStoreOpen(true); scheduleSaveSoon(); void confirmStripeClaimed([{ sessionId: sid, offerId: data.offerId }]); }

      } catch { showNotice('Could not verify payment — reopen the game to retry.'); }

    })();

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [started, guestMode]);

  const pendingCheckedRef = useRef(false);

  useEffect(() => {

    if (!started || guestMode || pendingCheckedRef.current) return;

    pendingCheckedRef.current = true;

    void (async () => {

      try {

        const session = await sbEnsureSession(); if (!session) return;

        const res = await fetch('/api/pending-purchases', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: '{}' });

        if (!res.ok) return;

        const data = await res.json().catch(() => ({}));

        const list: { sessionId: string; offerId: string }[] = Array.isArray(data.purchases) ? data.purchases : [];

        let granted = 0; const toConfirm: { sessionId: string; offerId: string }[] = [];

        for (const item of list) {

          if (claimedStripeRef.current.has(item.sessionId)) continue;

          if (purchaseHistory.some((x) => x.id === item.sessionId) || stripeClaimedPersisted().includes(item.sessionId)) { toConfirm.push(item); continue; }

          const offer = [...GEM_BUNDLES, ...SPECIAL_OFFERS].find((o) => o.id === item.offerId);

          if (!offer) continue;

          claimedStripeRef.current.add(item.sessionId); markStripeClaimed(item.sessionId);

          grantOffer(offer, item.sessionId); granted++; toConfirm.push(item);

        }

        if (granted) { showNotice('✓ Paid purchase added to your account!'); scheduleSaveSoon(); }

        if (toConfirm.length) void confirmStripeClaimed(toConfirm);

      } catch { /* webhook table not set up yet */ }

    })();

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [started, guestMode]);

  function requestSpend(kind: 'cosmetic' | 'boost' | 'pet', id: string, name: string, price: number) {

    if (kind === 'boost' && id === 'tradeRefresh5' && (gemBoosts.tradeRefreshTier || 0) >= 1) { setStoreMsg('Trade refreshes already at 5 or more per day.'); return; }

    if (kind === 'boost' && id === 'tradeRefresh7' && (gemBoosts.tradeRefreshTier || 0) >= 2) { setStoreMsg('Trade refreshes already maxed at 7 per day.'); return; }

    if (kind === 'boost' && id === 'tradeRefresh7' && (gemBoosts.tradeRefreshTier || 0) < 1) { setStoreMsg('Buy Trade Refresh ×5 first.'); return; }

    if (kind === 'boost' && id === 'extraSlot' && gemBoosts.extraSlots >= 2) {

      setStoreMsg('Party is already at the maximum of 8 slots.');

      return;

    }

    if (kind === 'pet' && (cosmeticsOwned || []).includes(id)) { setStoreMsg('You already own this legendary pet.'); return; }

    if (kind === 'cosmetic' && (cosmeticsOwned || []).includes(id)) { setStoreMsg('You already own that — equip it from the list.'); return; }

    if (gems < price) { setInsufficient({ name, price }); return; }

    setPendingSpend({ kind, id, name, price });

  }

  async function confirmSpend() {

    if (!pendingSpend) return;

    const guardKey = `${pendingSpend.kind}:${pendingSpend.id}:${pendingSpend.price}`;

    if (spendGuardRef.current === guardKey) return;

    spendGuardRef.current = guardKey;

    setTimeout(() => { if (spendGuardRef.current === guardKey) spendGuardRef.current = ''; }, 1500);

    if (pendingSpend.kind === 'cosmetic' && (cosmeticsOwned || []).includes(pendingSpend.id)) { setPendingSpend(null); setStoreMsg('You already own that.'); return; }

    if (pendingSpend.kind === 'pet' && (cosmeticsOwned || []).includes(pendingSpend.id)) { setPendingSpend(null); setStoreMsg('You already own this legendary pet.'); return; }

    if (pendingSpend.id === 'extraSlot' && gemBoosts.extraSlots >= 2) { setPendingSpend(null); setStoreMsg('Party is already at the maximum of 8 slots.'); return; }

    const { kind, id, name, price } = pendingSpend;

    if (gems < price) { setPendingSpend(null); setInsufficient({ name, price }); return; }

    if (guestMode) { setPendingSpend(null); setStoreMsg('Log in first — Beast Gems are tied to your account wallet.'); return; }
    let spend: any = null;
    try { spend = await walletRpc('spend_gems', { p_kind: kind, p_item_id: id }); }
    catch { setPendingSpend(null); setStoreMsg('Could not reach the gem wallet — nothing was charged. Try again.'); return; }
    if (!spend?.success) {
      setPendingSpend(null);
      if (typeof spend?.gems === 'number') setGems(spend.gems);
      if (spend?.already_owned) setStoreMsg('You already own that.');
      else if (spend?.error === 'insufficient_gems') setInsufficient({ name, price });
      else setStoreMsg('That purchase could not be completed — nothing was charged.');
      void walletRpc('get_wallet_state').then((st) => applyWalletState(st, ctx)).catch(() => {});
      return;
    }
    setGems(spend.gems);

    if (kind === 'cosmetic') {

      const def = cosmeticById(id);

      if (def) {

        setCosmeticsOwned((o) => (o.includes(id) ? o : [...o, id]));

        setCosmeticsEquipped((e) => ({ ...e, [def.slot]: id }));

      }

      setStoreMsg(`✓ ${name} unlocked and equipped! `);

    } else if (kind === 'pet') {

      const pet = PREMIUM_PETS.find((p) => p.id === id);

      if (pet) {

        const petMon = makeMonster(pet.speciesId, pet.level); const petToBox = (party || []).length >= partyCap;

        if (petToBox) setBox((bx: any[]) => [...bx, petMon]); else setParty((p: any[]) => [...p, petMon]);

        if (setDex) setDex((d: any) => ({ ...d, seen: d.seen.includes(pet.speciesId) ? d.seen : [...d.seen, pet.speciesId], caught: d.caught.includes(pet.speciesId) ? d.caught : [...d.caught, pet.speciesId] }));

        setCosmeticsOwned((o: string[]) => (o.includes(id) ? o : [...o, id]));

        setStoreMsg(`✓ ${pet.name} ${petToBox ? 'went to your Beast Box (party full)' : 'joined your party'} at Lv${pet.level}! `);

      }

    } else if (id === 'xp2x') {

      setGemBoosts((b) => ({ ...b, xp2xUntil: Math.max(Date.now(), b.xp2xUntil) + 3600 * 1000 }));

      setStoreMsg('✓ 2× XP active for 1 hour! ');

    } else if (id === 'shinyCharm') {

      setGemBoosts((b) => ({ ...b, shinyCharmUntil: Math.max(Date.now(), b.shinyCharmUntil) + 3600 * 1000 }));

      setStoreMsg('✓ Shiny Charm active for 1 hour — shiny odds now 1/250! ');

    } else if (id === 'extraSlot') {

      setGemBoosts((b) => ({ ...b, extraSlots: Math.min(2, b.extraSlots + 1) }));

      setStoreMsg(`✓ Party slot unlocked — party cap is now ${partyCap + 1}! `);

    } else if (id === 'tradeRefresh5') {

      setGemBoosts((b) => ({ ...b, tradeRefreshTier: Math.max(1, b.tradeRefreshTier || 0) }));

      setStoreMsg('✓ Trade refreshes raised to 5 per day! ');

    } else if (id === 'tradeRefresh7') {

      setGemBoosts((b) => ({ ...b, tradeRefreshTier: 2 }));

      setStoreMsg('✓ Trade refreshes raised to 7 per day! ');

    } else if (id === 'masterPack') {

      changeInventory('crownBall', 1); changeInventory('ultraBall', 5);

      setStoreMsg('✓ Master-Tier Ball Pack added to your bag: 1 Crown Ball + 5 Ultra Balls! ');

    }

    void walletRpc('get_wallet_state').then((st) => applyWalletState(st, ctx)).catch(() => {});
    recordPurchase(name, `💎 ${price} `);

    setPendingSpend(null);

    scheduleSaveSoon();

  }

  function toggleEquip(def: CosmeticDef) {

    setCosmeticsEquipped((e) => {

      const next = { ...e };

      if (next[def.slot] === def.id) delete next[def.slot];

      else next[def.slot] = def.id;

      return next;

    });

    setStoreMsg(cosmeticsEquipped[def.slot] === def.id ? `${def.name} unequipped.` : `✓ ${def.name} equipped!`);

    scheduleSaveSoon();

  }

  async function claimMonthlyPass() {
    const today = localDateKey();
    if (monthlyPass.until <= Date.now()) { setStoreMsg('No active Monthly Beast Pass — grab one above .'); return; }
    if (monthlyClaimRef.current === today) { setStoreMsg('Already claimed today — come back tomorrow for 50 more gems. '); return; }
    monthlyClaimRef.current = today;
    try {
      const r: any = await walletRpc('claim_monthly_pass');
      if (typeof r?.gems === 'number') setGems(r.gems);
      if (r?.claimed) {
        setMonthlyPass((p) => ({ ...p, lastClaimDay: today }));
        recordPurchase('Monthly Pass daily gems', '+💎 50 ');
        setStoreMsg('✓ Claimed 50 Beast Gems from your Monthly Beast Pass! ');
      } else if (r?.already_claimed) {
        setMonthlyPass((p) => ({ ...p, lastClaimDay: today }));
        setStoreMsg('Already claimed today — come back tomorrow for 50 more gems. ');
      } else { monthlyClaimRef.current=''; setStoreMsg('Monthly Pass is not active on the server wallet.'); }
    } catch { monthlyClaimRef.current=''; setStoreMsg('Could not reach the gem wallet — try again.'); }
    scheduleSaveSoon();
  }

  function restorePurchases() {
    void walletRpc('get_wallet_state').then((st) => applyWalletState(st, ctx)).catch(() => {});

    const msg = purchaseHistory.length

      ? `Restore: ${purchaseHistory.length} purchase${purchaseHistory.length === 1 ? '' : 's'} found on this profile — everything is already applied.`

      : 'Restore: no purchases on this profile yet. Paid purchases are added automatically after checkout.';

    setStoreMsg(msg);

    showNotice('Restore purchases  — see the store message.');

  }

  return { openStore, startStripeCheckout, payDemo, requestSpend, confirmSpend, toggleEquip, claimMonthlyPass, restorePurchases };

}


/* ---------- items / shop / chat hook ---------- */

export function useItemsShop(ctx: Record<string, any>) {

  const actionGuardRef = useRef('');

  const guardAction = (key: string) => {

    if (actionGuardRef.current === key) return false;

    actionGuardRef.current = key;

    setTimeout(() => { if (actionGuardRef.current === key) actionGuardRef.current = ''; }, 700);

    return true;

  };

  const { battle, setShopMsg, money, setStatus, setMoney, changeInventory, inventory, scheduleSaveSoon, showNotice, trackDaily, setXpBoostLeft, xpBoostLeft, party, setParty, box, setBox, eligibleEvolutions, setPanel, setPickerItem, queueEvolutions, evoQueue, setEvoQueue, potions, chatInput, setChat, trainerName, setChatInput } = ctx;

  function buyItem(itemId: string, qty: number) {

    const item = ITEMS[itemId];

    if (!item || qty < 1) return;

    if (battle) { setShopMsg('Finish the battle first — no shopping mid-fight!'); return; }

    if (!guardAction(`buy:${itemId}:${qty}`)) return;

    const total = item.price * qty;

    if (money < total) {

      const msg = `Not enough Beast Coins — ${qty}× ${item.name} costs ${total}, you have ${money}. Win trainer battles to earn more.`;

      setShopMsg(msg); setStatus(msg);

      return;

    }

    setMoney((m) => Math.max(0, m - total));

    changeInventory(itemId, qty);

    const msg = `✓ Bought ${qty}× ${item.name} for ${total} Beast Coins. You now have ${(inventory[itemId] || 0) + qty}.`;

    setShopMsg(msg); setStatus(msg);

    scheduleSaveSoon();

  }

  function sellItem(itemId: string, qty: number) {

    const item = ITEMS[itemId];

    if (!item || qty < 1) return;

    if (battle) { setShopMsg('Finish the battle first — no selling mid-fight!'); return; }

    if (item.sellable === false) {

      const msg = `The shop won't buy back a ${item.name} — it's far too rare.`;

      setShopMsg(msg); setStatus(msg);

      return;

    }

    const owned = inventory[itemId] || 0;

    if (owned < qty) {

      const msg = owned === 0

        ? `You don't own any ${item.name}s to sell.`

        : `You only own ${owned}× ${item.name} — lower the quantity to sell.`;

      setShopMsg(msg); setStatus(msg);

      return;

    }

    if (!guardAction(`sell:${itemId}:${qty}`)) return;

    const total = sellPriceOf(item) * qty;

    changeInventory(itemId, -qty);

    setMoney((m) => m + total);

    const msg = `✓ Sold ${qty}× ${item.name} for ${total} Beast Coins.`;

    setShopMsg(msg); setStatus(msg);

    scheduleSaveSoon();

  }

  /* Use a healing/boost item outside battle on party[index]

     (index -1 for target-less items like XP Incense).

     Returns true when the item was consumed. */

  function useItemOutside(itemId: string, index: number, loc: 'party' | 'box' = 'party'): boolean {

    const list = loc === 'box' ? (box || []) : party;

    const setList = loc === 'box' ? setBox : setParty;

    if (itemId === '__unequip') {

      if (!guardAction(`unequip:${loc}:${index}`)) return false;

      const mon0 = list[index];

      if (!mon0?.heldItem) return false;

      changeInventory(mon0.heldItem, 1);

      setList((p) => p.map((mm, i) => i === index ? { ...mm, heldItem: undefined } : mm));

      const msg = `Took the ${ITEMS[mon0.heldItem]?.name ?? 'item'} from ${speciesOf(mon0).name}.`;

      setStatus(msg); showNotice(msg); scheduleSaveSoon();

      return true;

    }

    const item = ITEMS[itemId];

    if (!item) return false;

    if (battle) { setStatus('Use ITEMS in battle instead.'); return false; }

    if ((inventory[itemId] || 0) <= 0) {

      setStatus(`No ${item.name}s left — visit the shop.`);

      showNotice(`No ${item.name}s left — visit the shop.`);

      return false;

    }

    if (!guardAction(`use:${itemId}:${loc}:${index}`)) return false;

    if (item.xpIncense) {

      changeInventory(itemId, -1);

      trackDaily('itemUse');

      setXpBoostLeft((n) => n + 3);

      const msg = `🪔 XP Incense lit — the next ${xpBoostLeft + 3} XP awards are doubled!`;

      setStatus(msg); showNotice(msg);

      scheduleSaveSoon();

      return true;

    }

    const mon = list[index];

    if (!mon) return false;

    const name = speciesOf(mon).name;

    const fail = (msg: string) => { setStatus(msg); showNotice(msg); return false; };

    if (item.cat === 'healing') {

      if (item.revive && mon.hp > 0) return fail(`${name} hasn't fainted — a Revival Herb won't help.`);

      if (!item.revive && mon.hp <= 0) return fail(`${name} has fainted — use a Revival Herb instead.`);

      if (item.cure && !item.heal && !item.fullHeal && !mon.status) return fail(`${name} has no status condition to cure.`);

      if (!item.revive && mon.hp >= maxHp(mon) && !(item.cure && mon.status)) return fail(`${name} is already at full HP.`);

      const newHp = item.revive ? Math.max(1, Math.floor(maxHp(mon) / 2))

        : item.fullHeal ? maxHp(mon)

        : Math.min(maxHp(mon), mon.hp + (item.heal || 0));

      changeInventory(itemId, -1);

      trackDaily('itemUse');

      setList((p) => p.map((m, i) => i === index ? { ...m, hp: newHp, status: item.cure || item.fullHeal ? undefined : m.status, statusTurns: item.cure || item.fullHeal ? undefined : m.statusTurns } : m));

      const msg = item.revive ? `${name} was revived with ${newHp} HP!` : `${name} recovered to ${newHp} HP.`;

      setStatus(msg); showNotice(msg);

      scheduleSaveSoon();

      return true;

    }

    if (item.xp || item.levelUp) {

      if (mon.level >= 100) return fail(`${name} is already level 100.`);

      const amount = item.levelUp ? xpNeed(mon.level) - mon.xp : (item.xp || 0);

      const awarded = awardXp(mon, amount);

      trackDaily('itemUse');

      trackDaily('levelUp', awarded.mon.level - mon.level);

      const newParty = list.map((m, i) => i === index ? awarded.mon : m);

      changeInventory(itemId, -1);

      setList(newParty);

      const msg = awarded.logs.join(' ');

      setStatus(msg); showNotice(msg);

      scheduleSaveSoon();

      if (loc === 'party' && eligibleEvolutions(newParty).length) {

        setPanel(null); setPickerItem(null);

        queueEvolutions(newParty);

      }

      return true;

    }

    if (item.evStat) {

      const evs = evOf(mon);

      const gain = Math.max(0, Math.min(10, 252 - evs[item.evStat], 510 - evTotal(mon)));

      if (!gain) return fail(`${name}'s ${item.evStat.toUpperCase()} EVs are maxed (${evs[item.evStat]}/252, total ${evTotal(mon)}/510).`);

      changeInventory(itemId, -1); trackDaily('itemUse');

      setList((p) => p.map((mm, i) => { if (i !== index) return mm; const next = { ...mm, evs: { ...evs, [item.evStat!]: evs[item.evStat!] + gain } }; if (item.evStat === 'hp') next.hp = Math.min(maxHp(next), next.hp + (maxHp(next) - maxHp(mm))); return next; }));

      const msg = `${item.emoji} ${name} gained +${gain} ${item.evStat.toUpperCase()} EV (${evs[item.evStat] + gain}/252)!`;

      setStatus(msg); showNotice(msg); scheduleSaveSoon();

      return true;

    }

    if (item.held) {

      if (mon.heldItem === itemId) return fail(`${name} is already holding a ${item.name}.`);

      changeInventory(itemId, -1);

      if (mon.heldItem) changeInventory(mon.heldItem, 1);

      trackDaily('itemUse');

      setList((p) => p.map((mm, i) => i === index ? { ...mm, heldItem: itemId } : mm));

      const msg = `${item.emoji} ${name} is now holding ${item.name}.${mon.heldItem ? ` The ${ITEMS[mon.heldItem]?.name} went back to your bag.` : ''}`;

      setStatus(msg); showNotice(msg); scheduleSaveSoon();

      return true;

    }

    if (item.teachMove) {

      const res = teachMove(mon, item.teachMove);

      if ('error' in res) return fail(res.error);

      if (!item.hm) changeInventory(itemId, -1);

      trackDaily('itemUse');

      setList((p) => p.map((mm, i) => i === index ? res.mon : mm));

      const msg = `${item.hm ? '📀' : '💿'} ${name} learned ${MOVES[item.teachMove].name}!${res.forgot ? ` It forgot ${res.forgot}.` : ''}${item.hm ? ' The HM stays in your bag.' : ''}`;

      setStatus(msg); showNotice(msg);

      scheduleSaveSoon();

      return true;

    }

    if (item.evoStone) {

      if (loc === 'box') return fail(`${name} must be in your party to evolve — add it from the Beast Box first.`);

      const fromId = resolveSpeciesId(mon.speciesId);

      const evo = EVOLUTIONS[fromId];

      if (!evo) return fail(`${name} has no further form to evolve into.`);

      if (mon.hp <= 0) return fail(`${name} has fainted — revive it before evolving.`);

      if (evoQueue.some((j) => j.uid === mon.uid)) return fail(`${name} is already about to evolve!`);

      changeInventory(itemId, -1);

      trackDaily('itemUse');

      setPickerItem(null);

      setPanel(null);

      setEvoQueue((q) => [...q, { uid: mon.uid, fromId, toId: evo.to, level: mon.level, fromStone: true }]);

      const msg = `💎 The Beast Evolution Stone glows — ${name} is evolving into ${SPECIES[evo.to].name}!`;

      setStatus(msg); showNotice(msg);

      scheduleSaveSoon();

      return true;

    }

    return fail(`${item.name} can only be used in battle.`);

  }

  function usePotionOutside(index: number) {

    if (index < 0 || !party[index]) {

      setStatus(potions <= 0 ? 'No Berry Tonics left.' : 'No hurt beast needs a Berry Tonic right now.');

      showNotice(potions <= 0 ? 'No Berry Tonics left — visit the shop.' : 'Everyone is at full HP.');

      return;

    }

    useItemOutside('berryTonic', index);

  }

  function sendChat() {

    const text = chatInput.trim().slice(0, 240);

    if (!text) return;

    const msg = { channel: 'World', color: '#8be28b', from: trainerName || 'Guest', text };

    setChat((c) => [...c.slice(-29), msg]);

    if (liveBroadcast) liveBroadcast({ ...msg, id: Math.random().toString(36).slice(2) + Date.now().toString(36) });

    setChatInput('');

    /* Close the keyboard and restore the fullscreen/landscape state

       the chat focus interrupted, so the chat returns to its place. */

    try { (document.activeElement as HTMLElement | null)?.blur?.(); } catch { /* ignore */ }

    try {

      const wasFull = (window as any).__bvChatWasFullscreen;

      (window as any).__bvChatWasFullscreen = false;

      if (wasFull && !document.fullscreenElement) {

        const el: any = document.documentElement;

        const req = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;

        const lock = () => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } };

        if (req && req.then) req.then(lock).catch(() => {}); else lock();

      }

    } catch { /* ignore */ }

  }

  return { buyItem, sellItem, useItemOutside, usePotionOutside, sendChat };

}


/* ---------- dex + evolution hook ---------- */

export function useDexEvolution(ctx: Record<string, any>) {

  const evoActionGuardRef = useRef<Set<string>>(new Set());

  const { setDex, evoCancelledRef, setEvoQueue, evoAppliedRef, setParty, party, bumpCounters, evoQueue, evoTimersRef, evoPhase, changeInventory, setEvoShowNew, setEvoFlashWhite, setEvoPhase } = ctx;

  function markDex(kind: 'seen' | 'caught' | 'evolved', ids: string[], shiny = false) {

    const clean = ids.map(resolveSpeciesId).filter((id) => SPECIES[id]);

    if (!clean.length) return;

    setDex((d) => {

      const next: DexState = {

        seen: [...d.seen], caught: [...d.caught], evolved: [...d.evolved],

        shinySeen: [...(d.shinySeen || [])], shinyCaught: [...(d.shinyCaught || [])],

      };

      let changed = false;

      for (const id of clean) {

        if (!next.seen.includes(id)) { next.seen.push(id); changed = true; }

        if (kind !== 'seen' && !next[kind].includes(id)) { next[kind].push(id); changed = true; }

        if (shiny && !next.shinySeen.includes(id)) { next.shinySeen.push(id); changed = true; }

        if (shiny && kind !== 'seen' && !next.shinyCaught.includes(id)) { next.shinyCaught.push(id); changed = true; }

      }

      return changed ? next : d;

    });

  }

  function eligibleEvolutions(list: Monster[]): EvolutionJob[] {

    const jobs: EvolutionJob[] = [];

    for (const m of list) {

      const fromId = resolveSpeciesId(m.speciesId);

      const evo = EVOLUTIONS[fromId];

      if (!evo || m.level < evo.level) continue;

      if (evoCancelledRef.current.has(`${m.uid}:${m.level}:${evo.to}`)) continue;

      jobs.push({ uid: m.uid, fromId, toId: evo.to, level: m.level });

    }

    return jobs;

  }

  function queueEvolutions(list: Monster[]) {

    const jobs = eligibleEvolutions(list);

    if (!jobs.length) return;

    setEvoQueue((q) => {

      const merged = [...q];

      for (const job of jobs) {

        if (!merged.some((j) => j.uid === job.uid && j.toId === job.toId)) merged.push(job);

      }

      return merged;

    });

  }

  function applyEvolution(job: EvolutionJob) {

    const key = `${job.uid}:${job.fromId}->${job.toId}:${job.level}`;

    if (evoAppliedRef.current.has(key)) return;

    const target = party.find((m) => m.uid === job.uid);

    if (!target || resolveSpeciesId(target.speciesId) !== job.fromId) return;

    evoAppliedRef.current.add(key);

    setParty((p) => p.map((m) => {

      if (m.uid !== job.uid || resolveSpeciesId(m.speciesId) !== job.fromId) return m;

      const oldMax = maxHp(m);

      const pct = oldMax > 0 ? m.hp / oldMax : 1;

      const evolved = { ...m, speciesId: job.toId };

      const newMax = maxHp(evolved);

      /* Keep level/XP; heal proportionally so HP % is preserved. */

      evolved.hp = m.hp <= 0 ? 0 : Math.max(1, Math.min(newMax, Math.round(newMax * pct)));

      return evolved;

    }));

    /* Evolution preserves shiny (the monster spread above keeps the

       flag), and the evolved form registers as shiny in the Dex too. */

    const wasShiny = !!party.find((m) => m.uid === job.uid)?.shiny;

    markDex('evolved', [job.toId], wasShiny);

    markDex('caught', [job.toId], wasShiny);

    bumpCounters({ evolutions: 1 });

  }

  const currentEvo = evoQueue[0] || null;

  const currentEvoKey = currentEvo ? `${currentEvo.uid}:${currentEvo.fromId}->${currentEvo.toId}:${currentEvo.level}` : '';

  function clearEvoTimers() {

    evoTimersRef.current.forEach(clearTimeout);

    evoTimersRef.current = [];

  }

  function cancelEvolution() {

    if (!currentEvo || (evoPhase !== 'intro' && evoPhase !== 'flash')) return;

    const cancelKey = `cancel:${currentEvoKey}`;

    if (evoActionGuardRef.current.has(cancelKey)) return;

    evoActionGuardRef.current.add(cancelKey);

    clearEvoTimers();

    /* A stone-triggered evolution that is cancelled refunds the stone. */

    if (currentEvo.fromStone) changeInventory('valeStone', 1);

    evoCancelledRef.current.add(`${currentEvo.uid}:${currentEvo.level}:${currentEvo.toId}`);

    setEvoShowNew(false);

    setEvoFlashWhite(false);

    setEvoPhase('cancelled');

  }

  function finishEvolutionStep() {

    const finishKey = `finish:${currentEvoKey}:${evoPhase}`;

    if (currentEvo && evoActionGuardRef.current.has(finishKey)) return;

    if (currentEvo) evoActionGuardRef.current.add(finishKey);

    /* After a reveal, a starter already past Lv36 queues its final stage;

       after a cancel, the cancelled key stops an immediate re-queue. */

    const followUps = eligibleEvolutions(party);

    setEvoQueue((q) => {

      const rest = q.slice(1);

      const merged = [...rest];

      for (const job of followUps) {

        if (!merged.some((j) => j.uid === job.uid && j.toId === job.toId)) merged.push(job);

      }

      return merged;

    });

    setEvoPhase('intro');

    setEvoShowNew(false);

  }

  useEffect(() => {

    if (!currentEvo) return;

    const job = currentEvo;

    clearEvoTimers();

    setEvoPhase('intro');

    setEvoShowNew(false);

    setEvoFlashWhite(false);

    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(setTimeout(() => setEvoPhase('flash'), 1600));

    const intervals = [420, 380, 340, 300, 260, 220, 185, 155, 130, 110, 90, 75, 65, 55];

    let at = 1600;

    let show = false;

    for (const step of intervals) {

      at += step;

      show = !show;

      const value = show;

      timers.push(setTimeout(() => setEvoShowNew(value), at));

    }

    timers.push(setTimeout(() => {

      setEvoFlashWhite(true);

      setEvoShowNew(true);

      applyEvolution(job);

      setEvoPhase('reveal');

    }, at + 220));

    timers.push(setTimeout(() => setEvoFlashWhite(false), at + 700));

    evoTimersRef.current = timers;

    return () => { timers.forEach(clearTimeout); };

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [currentEvoKey]);


  return { markDex, eligibleEvolutions, queueEvolutions, currentEvo, currentEvoKey, cancelEvolution, finishEvolutionStep };

}


/* ---------- auth + setup hook ---------- */

export function useAuthSetup(ctx: Record<string, any>) {

  const { setLoadingSave, setProfilesError, setSbUser, setProfiles, authEmail, authPassword, setAuthEmail, setAuthPassword, setStatus, setAuthBusy, setAuthFlow, started, setChat, chatScrollRef, chat, chatOpen, setFlags, posRef, faceRef, zoneRef, roamerPresenceRef, roamerHiddenRef, trackDailyZone, setLocation, lastTileRef, setBattle, setPanel, setShrinePopup, setLogoutArmed, startedRef, setStarted, setWorldLoading, setLoadStage, showToast, setGuestMode, guestRef, setPendingTrainerName, newTrainerName, profiles, creatingProfile, guestMode, pendingTrainerName, recoveryPassword, setRecoveryPassword, recoveryConfirm, setRecoveryConfirm, setNameAvailability, setParty, setMoney, setInventory, setXpBoostLeft, setPickerItem, setShopMsg, setGems, setCosmeticsOwned, setCosmeticsEquipped, setGemBoosts, setPurchaseHistory, setMonthlyPass, updateDaily, updateCounters, setClaimedAchievements, setQuestTab, setQuestNotice, prevClaimableRef, setStoreOpen, setCheckout, setPendingSpend, setInsufficient, setStoreMsg, setBadge, setTrainerXp, setDex, setDexShinyIds, setEvoQueue, evoCancelledRef, setTrainerName, setProfileCreatedAt, setSavedRecord, savedRecordRef, lastSavedJsonRef, lastSavedPosRef, setAutosaveStatus, setLastSavedTime, pendingSaveRef, setCreatingProfile, coreJson, setDialogue, SPAWN } = ctx;

  /* Load every trainer profile: one game_saves record per profile. */

  async function loadProfiles(autoResume = false) {

    /* Show the stored account immediately so a slow or failed profile
       fetch never flashes the login form at a signed-in player. */
    const stored = sbLoadSession(); if (stored) setSbUser(stored.user);

    setLoadingSave(true);

    setProfilesError('');

    const gen = sbSessionGeneration();

    try {

      const session = await sbEnsureSession();

      if (gen !== sbSessionGeneration()) return;

      setSbUser(session ? session.user : null);

      if (!session) { setProfiles([]); return; }

      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 9000));

      const data: any = await Promise.race([

        api('records.list', { collection: 'game_saves', limit: 100 }), timeout,

      ]);

      if (gen !== sbSessionGeneration()) return;

      const records = ((data && data.records) || [])

        .filter((r: any) => r && r.value && Array.isArray(r.value.party) && r.value.party.length > 0) as ProfileRecord[];

      const stamp = (p: ProfileRecord) => String(p.value.lastPlayed || p.value.updatedAt || p.updated_at || '');

      records.sort((a, b) => stamp(b).localeCompare(stamp(a)));

      setProfiles(records);

      /* Refresh resume: re-enter the last played trainer automatically
         instead of landing on the profile screen (which read as being
         logged out). Falls back to the only trainer on the account so
         the first refresh after this update also resumes. Manual login
         passes autoResume=false, so profile management stays reachable. */
      if (autoResume && records.length && ctx.autoResumeRef && ctx.autoResumeRef.current && !ctx.autoResumeRef.done && !(ctx.startedRef && ctx.startedRef.current)) {
        const last = sbLastProfile();
        const target = records.find((r) => last && ((last.id && r.id === last.id) || (last.name && String(r.value.trainerName || '').toLowerCase() === String(last.name).toLowerCase())))
          || (records.length === 1 ? records[0] : null);
        if (target) { ctx.autoResumeRef.done = true; ctx.autoResumeRef.current(target); }
      }

    } catch {

      setProfilesError('Could not reach saved trainer profiles. Check your connection and retry, or play offline as a guest (progress will not be saved).');

    } finally {

      setLoadingSave(false);

    }

  }

  async function handleAuth(mode: 'login' | 'signup') {

    /* Browser autofill can fill the inputs without firing React onChange,

       leaving state empty while the fields look filled. Read the DOM

       values as a fallback and sync state from them. */

    const domEmail = (document.getElementById('auth-email') as HTMLInputElement | null)?.value || '';

    const domPassword = (document.getElementById('auth-password') as HTMLInputElement | null)?.value || '';

    const identifier = (authEmail || domEmail).trim();

    const password = authPassword || domPassword;

    if (domEmail && !authEmail) setAuthEmail(domEmail);

    if (domPassword && !authPassword) setAuthPassword(domPassword);

    if (mode === 'signup' && !isEmailAddress(identifier)) {

      setStatus('Enter a valid email address to create an account. It is needed for password recovery; afterwards you can log in with your trainer username.'); return;

    }

    if (mode === 'login' && !isEmailAddress(identifier) && !/^[A-Za-z0-9_]{3,16}$/.test(identifier)) {

      setStatus('Enter your trainer username or your email address.'); return;

    }

    if (password.length < 6) { setStatus('Password must be at least 6 characters.'); return; }

    setAuthBusy(true); setStatus('');

    try {

      const session = isEmailAddress(identifier)

        ? await sbAuth(mode, identifier, password)

        : await sbUsernameAuth('login', identifier, password);

      if (!session) { setStatus(mode === 'signup' ? 'Account created. Check your email to confirm, then log in.' : 'Could not log in. Check your username or email and password.'); return; }

      setSbUser(session.user); setAuthPassword('');

      await loadProfiles();

    } catch (e: any) {

      setStatus(mode === 'login' ? 'Could not log in. Check your username or email and password.' : (e && e.message ? String(e.message) : 'Could not create the account.'));

    } finally { setAuthBusy(false); }

  }

  async function handleForgotPassword() {

    const domEmail = (document.getElementById('auth-email') as HTMLInputElement | null)?.value || '';

    const identifier = (authEmail || domEmail).trim();

    if (!isEmailAddress(identifier) && !/^[A-Za-z0-9_]{3,16}$/.test(identifier)) {

      setStatus('Enter your trainer username or the email on your account.'); return;

    }

    setAuthBusy(true); setStatus('');

    try {

      if (isEmailAddress(identifier)) await sbRequestPasswordReset(identifier);

      else await sbUsernameAuth('recover', identifier);

    } catch { /* Deliberately generic: never reveal whether an account exists. */ }

    finally { setAuthBusy(false); }

    setStatus('If an account matches, a password reset link is on its way to the email on file. Check your inbox and spam folder.');

  }

  async function handleResetPassword() {

    if ((recoveryPassword || '').length < 6) { setStatus('Password must be at least 6 characters.'); return; }

    if (recoveryPassword !== recoveryConfirm) { setStatus('The two passwords do not match.'); return; }

    setAuthBusy(true); setStatus('');

    try {

      await sbUpdatePassword(recoveryPassword);

      setRecoveryPassword(''); setRecoveryConfirm('');

      setAuthFlow('login');

      setStatus('Password updated. You are logged in.');

      await loadProfiles();

    } catch (e: any) {

      setStatus(e && e.message ? String(e.message) : 'Could not update the password. Request a new reset link.');

    } finally { setAuthBusy(false); }

  }

  async function handleSignOutAccount() {

    await sbSignOut(); setSbUser(null); setProfiles([]); setAuthFlow('login'); setStatus('');

  }

  useEffect(() => {

    preloadSprites();

    /* Password-reset links land back here with recovery tokens in the hash. */

    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));

    if (hash.get('type') === 'recovery' && hash.get('access_token')) {

      const access = hash.get('access_token') || '';

      void (async () => {

        try {

          const user = await sbFetch('/auth/v1/user', {}, access);

          sbStoreSession({ access_token: access, refresh_token: hash.get('refresh_token') || '', expires_at: Math.floor(Date.now() / 1000) + Number(hash.get('expires_in') || 3600), user });

          setSbUser(user); setProfiles([]); setAuthFlow('reset'); setStatus('');

        } catch { setStatus('That reset link has expired. Request a new one below.'); setAuthFlow('forgot'); }

        try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* noop */ }

        setLoadingSave(false);

      })();

      return;

    }

    void loadProfiles(true);

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, []);


  /* chat autoscroll (live messages only) */

  useEffect(() => {

    const el = chatScrollRef.current;

    if (el) el.scrollTop = el.scrollHeight;

  }, [chat, chatOpen]);


  /* ---------- setup / save ---------- */

  function markVisited(zone: string) {

    const key = ZONE_FLAG[zone];

    if (key) setFlags((f) => (f[key] ? f : { ...f, [key]: true }));

  }

  function enterWorld(pos: { x: number; y: number }) {

    /* Position migration is per-save (worldVersion in loginProfile),
       never device-global: a second account on this device must not
       inherit the first account's migration flag. */

    const valid = pos.x > 2 && pos.x < MAP_W - 2 && pos.y > 2 && pos.y < MAP_H - 2 && !collides(pos.x, pos.y);

    posRef.current = valid ? { ...pos } : { ...SPAWN };

    faceRef.current = { x: 0, y: 1 };

    zoneRef.current = zoneAt(posRef.current.x, posRef.current.y);

    /* Rare evolved/final roamers are re-rolled each time the world is entered. */

    roamerPresenceRef.current = rollRoamerPresence();

    roamerHiddenRef.current.clear();

    markVisited(zoneRef.current);

    trackDailyZone(zoneRef.current);

    setLocation(zoneRef.current);

    lastTileRef.current = '';

    setBattle(null); setPanel(null); setShrinePopup(null); setLogoutArmed(false); setStatus('');

    startedRef.current = true;

    if (setLoadStage) setLoadStage('Loading 3D engine…');

    if (setWorldLoading) setWorldLoading(true);

    setStarted(true);

    showToast(zoneRef.current);

  }

  function playGuest() {

    setGuestMode(true); guestRef.current = true;

    setPendingTrainerName('');

    setAuthFlow('starter');

  }

  async function confirmCreateName() {

    const error = validateTrainerName(newTrainerName, profiles);

    if (error) { setStatus(error); return; }

    setAuthBusy(true);

    const available = await sbUsernameAvailable(newTrainerName);

    setAuthBusy(false);

    if (available === false) {

      setNameAvailability('taken');

      setStatus(`“${newTrainerName.trim()}” is already taken by another trainer. Try a different name.`);

      return;

    }

    if (available === true) setNameAvailability('available');

    setStatus('');

    setGuestMode(false); guestRef.current = false;

    setPendingTrainerName(newTrainerName.trim());

    setAuthFlow('starter');

  }

  async function chooseStarter(speciesId: string) {

    if (creatingProfile) return;

    const guest = guestMode || !pendingTrainerName;

    const name = guest ? 'Guest' : pendingTrainerName;

    const nowIso = new Date().toISOString();

    const initialParty = [makeMonster(speciesId, 5)];

    const initialDex: DexState = { seen: [speciesId], caught: [speciesId], evolved: [], shinySeen: [], shinyCaught: [] };

    setParty(initialParty);

    setMoney(300); setInventory(starterInventory()); setXpBoostLeft(0); setPickerItem(null); setShopMsg('');

    setGems(0); setCosmeticsOwned([]); setCosmeticsEquipped({}); setGemBoosts(emptyGemBoosts());

    setPurchaseHistory([]); setMonthlyPass({ until: 0, lastClaimDay: '' });

    updateDaily(freshDaily()); updateCounters(emptyCounters()); setClaimedAchievements([]);

    setQuestTab('quests'); setQuestNotice(''); prevClaimableRef.current = null;

    setStoreOpen(false); setCheckout(null); setPendingSpend(null); setInsufficient(null); setStoreMsg('');

    setFlags({}); setBadge(false); setTrainerXp(0); setShrinePopup(null);

    setActiveRegion('vale');

    if (ctx.setRegion) ctx.setRegion('vale');

    if (ctx.setRegionStash) ctx.setRegionStash({});

    if (ctx.setLastHeal) ctx.setLastHeal(null);

    if (ctx.setLastHealByRegion) ctx.setLastHealByRegion({});

    if (ctx.setArenaStreak) ctx.setArenaStreak(0);

    if (ctx.setAstraStarterChoice) ctx.setAstraStarterChoice(false);

    if (ctx.evoAppliedRef) ctx.evoAppliedRef.current.clear();

    if (ctx.trainerXpRef) ctx.trainerXpRef.current = 0;

    setDex(initialDex);

    setDexShinyIds([]);

    setEvoQueue([]); evoCancelledRef.current.clear();

    setTrainerName(name);

    setProfileCreatedAt(nowIso);

    setGuestMode(guest); guestRef.current = guest;

    setSavedRecord(null); savedRecordRef.current = null;

    lastSavedJsonRef.current = '';

    lastSavedPosRef.current = { ...SPAWN };

    setAutosaveStatus('idle'); setLastSavedTime('');

    if (!guest) {

      /* Create this trainer's own profile record right away; autosave

         then keeps updating that same record id. */

      const value: SavedGame = {

        party: initialParty, player: { ...SPAWN }, money: 300, balls: 8, ultraBalls: 1,

        potions: 3, inventory: starterInventory(), xpBoostLeft: 0,

        gems: 0, cosmeticsOwned: [], cosmeticsEquipped: {}, gemBoosts: emptyGemBoosts(),

        purchaseHistory: [], monthlyPass: { until: 0, lastClaimDay: '' },

        dailyQuests: freshDaily(), counters: emptyCounters(), claimedAchievements: [], trainerXp: 0,

        flags: {}, badge: false, worldVersion: 4, saveVersion: SAVE_VERSION, dex: initialDex,

        trainerName: name, createdAt: nowIso, updatedAt: nowIso, lastPlayed: nowIso,

      };

      pendingSaveRef.current = {

        key: `profile-${Date.now()}-${Math.random().toString(36).slice(2)}`,

        json: coreJson(value),

      };

      setCreatingProfile(true);

      try {

        const rec = await api('records.create', {

          collection: 'game_saves', value, idempotency_key: pendingSaveRef.current.key,

        });

        pendingSaveRef.current = null;

        setSavedRecord({ id: rec.id, value: rec.value, updated_at: rec.updated_at } as any);

        savedRecordRef.current = { id: rec.id, value: rec.value, updated_at: rec.updated_at } as any;

        lastSavedJsonRef.current = coreJson(value);

        setProfiles((ps) => [{ id: rec.id, value: rec.value, created_at: rec.created_at, updated_at: rec.updated_at }, ...ps]);

        setAutosaveStatus('saved');

        setLastSavedTime(new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }));

      } catch (e: any) {

        if (e && /already taken/i.test(String(e.message || ''))) {

          /* Lost the race for this username: back to name entry, do not

             enter the world with an unsavable duplicate name. */

          setCreatingProfile(false);

          setPendingTrainerName(name);

          setAuthFlow('create');

          setStatus(`“${name}” was just taken by another trainer. Choose a different username.`);

          return;

        }

        /* Enter anyway: autosave retries the create (same idempotency

           key while the value is unchanged). */

        setAutosaveStatus('error');

      } finally {

        setCreatingProfile(false);

      }

    }

    setPendingTrainerName('');

    setAuthFlow('login');

    enterWorld(SPAWN);

    setDialogue({

      name: 'Professor Wren',

      text: `${guest ? '' : `${name}, `}${SPECIES[speciesId].name} chose you right back! The whole valley is yours to roam: Sunpetal Fields east, Whisperwood Forest and Mirror Lake north, Pebblebrook Crossing across the bridge, and the Summit Gym far northeast. Heal free at any red-roofed center.${guest ? ' You are playing as a guest, so this progress will not be saved.' : ' Your trainer profile saves automatically as you play.'}`,

    });

  }

  /* Save-value snapshot + change detection (timestamps excluded). */

  return { loadProfiles, handleAuth, handleForgotPassword, handleResetPassword, handleSignOutAccount, markVisited, enterWorld, playGuest, confirmCreateName, chooseStarter };

}


/* Save-value change detection (timestamps excluded). */

export function coreJson(value: SavedGame): string {

  const { updatedAt, lastPlayed, ...rest } = value;

  void updatedAt; void lastPlayed;

  return JSON.stringify(rest);

}


export function sanitizeMonster(m: any, seenUids: Set<string>): Monster | null {

  if (!m || typeof m !== 'object') return null;

  const level = Math.max(1, Math.min(100, Math.floor(Number(m.level) || 1)));

  let uid = typeof m.uid === 'string' && m.uid ? m.uid : `m${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  while (seenUids.has(uid)) uid = `${uid}-${Math.random().toString(36).slice(2, 7)}`;

  seenUids.add(uid);

  const mon: Monster = { ...m, uid, level, speciesId: resolveSpeciesId(String(m.speciesId || '')),

    xp: Math.max(0, Math.floor(Number(m.xp) || 0)), hp: 1, shiny: m.shiny || undefined,

    heldItem: m.heldItem && ITEMS[m.heldItem] ? m.heldItem : undefined };

  mon.hp = Math.max(0, Math.min(maxHp(mon), Math.floor(Number(m.hp ?? maxHp(mon)) || 0)));

  if (m.hp === undefined) mon.hp = maxHp(mon);

  return mon;

}

export const sanitizeMonsterList = (list: any, seenUids = new Set<string>()): Monster[] =>

  (Array.isArray(list) ? list : []).map((m) => sanitizeMonster(m, seenUids)).filter(Boolean) as Monster[];

/* ---------- save / login-profile / logout hook ---------- */

export function useSaveProfile(ctx: Record<string, any>) {

  const { box, saveStateRef, setLastHeal, lastHeal, posRef, setGuestMode, guestRef, setTrainerName, setProfileCreatedAt, setSavedRecord, savedRecordRef, pendingSaveRef, lastSavedJsonRef, setAutosaveStatus, setLastSavedTime, setRenameTarget, setRenameError, setParty, setMoney, setInventory, setXpBoostLeft, setGems, setCosmeticsOwned, setCosmeticsEquipped, setGemBoosts, setPurchaseHistory, setMonthlyPass, setStoreOpen, setCheckout, setPendingSpend, setInsufficient, setStoreMsg, setPickerItem, setShopMsg, setFlags, setBadge, setTrainerXp, updateDaily, updateCounters, seedCounters, setClaimedAchievements, setQuestTab, setQuestNotice, prevClaimableRef, setDex, setDexShinyIds, evoCancelledRef, setDialogue, enterWorld, showNotice, lastSavedPosRef, queueEvolutions, SPAWN, setRenameText, setRegion, renameTarget, renameText, profiles, startedRef, saveInFlightRef, saveQueuedRef, setProfiles, started, guestMode, party, setBox, money, inventory, xpBoostLeft, flags, badge, dex, location, trainerName, gems, cosmeticsOwned, cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements, setStatus, battle, currentEvo, logoutArmed, setLogoutArmed, setStarted, setBattle, setPanel, setShrinePopup, setEvoQueue, setPendingTrainerName, setShopQty, setAuthFlow, setSbUser, deleteTarget, deleteConfirmText, setDeleteError, setDeleteTarget, setDeleteConfirmText } = ctx;

  function buildSaveValue(): SavedGame {

    const s = saveStateRef.current;

    const nowIso = new Date().toISOString();

    return {

      party: s.party, box: s.box || [], player: { x: posRef.current.x, y: posRef.current.y },

      money: s.money,

      /* Legacy mirrors kept in sync so older readers still see counts. */

      balls: s.inventory.valeBall || 0, ultraBalls: s.inventory.ultraBall || 0,

      potions: s.inventory.berryTonic || 0,

      inventory: { ...s.inventory }, xpBoostLeft: s.xpBoostLeft,

      gems: s.gems, cosmeticsOwned: s.cosmeticsOwned, cosmeticsEquipped: s.cosmeticsEquipped,

      gemBoosts: s.gemBoosts, purchaseHistory: s.purchaseHistory.slice(0, 30), monthlyPass: s.monthlyPass,

      dailyQuests: sanitizeDaily(s.dailyQuests),

      counters: { ...s.counters, zonesVisited: Math.max(s.counters.zonesVisited, zonesVisitedCount(s.flags)) },

      claimedAchievements: s.claimedAchievements, trainerXp: s.trainerXp,

      flags: s.flags, badge: s.badge, worldVersion: 4, saveVersion: SAVE_VERSION, dex: s.dex, region: s.region || 'vale', regionStash: s.regionStash || undefined,

      trainerName: s.trainerName || undefined, lastHeal: s.lastHeal || null, lastHealByRegion: s.lastHealByRegion || undefined,

      createdAt: s.createdAt || nowIso, updatedAt: nowIso, lastPlayed: nowIso,

    };

  }

  function loginProfile(profile: ProfileRecord, nameOverride?: string) {

    const v = migrateSave(profile.value);

    const name = nameOverride || v.trainerName?.trim() || 'Trainer';

    /* Old saves have no shiny flag / Dex arrays: default to non-shiny. */

    const seenUids = new Set<string>();

    const loadedParty = sanitizeMonsterList(v.party, seenUids);

    if (!loadedParty.length) { showNotice('That save has no usable beasts and cannot be loaded.'); return; }

    sbRememberProfile(profile.id, name);

    setGuestMode(false); guestRef.current = false;

    setTrainerName(name);

    setProfileCreatedAt(v.createdAt || profile.created_at || new Date().toISOString());

    setSavedRecord({ id: profile.id, value: v, updated_at: profile.updated_at } as any);

    savedRecordRef.current = { id: profile.id, value: v, updated_at: profile.updated_at } as any;

    pendingSaveRef.current = null;

    lastSavedJsonRef.current = '';

    setAutosaveStatus('idle');

    const lastRaw = v.lastPlayed || v.updatedAt || profile.updated_at;

    const lastDate = lastRaw ? new Date(lastRaw) : null;

    setLastSavedTime(lastDate && !Number.isNaN(lastDate.getTime())

      ? lastDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '');

    setRenameTarget(null); setRenameError('');

    setParty(loadedParty);

    if (setLastHeal) setLastHeal(v.lastHeal && (v.region || 'vale') === 'vale' && (v.worldVersion ?? 0) < 4

      ? { ...v.lastHeal, ...migrateValePos(...(() => { const q = v.worldVersion === 2 ? oldPosShift(v.lastHeal.x, v.lastHeal.y) : v.lastHeal; return [q.x, q.y] as [number, number]; })()) }

      : v.lastHeal || null);

    setBox(sanitizeMonsterList(v.box, seenUids));

    setMoney(Number.isFinite(v.money) ? Math.max(0, Math.floor(v.money as number)) : 300);

    /* Old saves without an inventory map load with defaults derived from

       their legacy ball/potion counts; autosave then writes the full

       inventory back to this same profile record. */

    setInventory(normalizeInventory(v));

    if (ctx.setRegionStash) {

      const rawStash: any = v.regionStash && typeof v.regionStash === 'object' ? v.regionStash : {};

      const cleanStash: any = {};

      for (const r of ['vale', 'astra'] as RegionId[]) {

        const st = rawStash[r]; if (!st) continue;

        cleanStash[r] = { party: sanitizeMonsterList(st.party, seenUids), box: sanitizeMonsterList(st.box, seenUids),

          money: Math.max(0, Math.floor(Number(st.money) || 0)), inventory: normalizeInventory(st) };

      }

      ctx.setRegionStash(cleanStash);

    }

    if (ctx.setLastHealByRegion) { const seeded: any = v.lastHealByRegion && typeof v.lastHealByRegion === 'object' ? { ...v.lastHealByRegion } : {}; if (v.lastHeal && typeof v.lastHeal.x === 'number' && !seeded[(v.lastHeal.region || 'vale') as RegionId]) seeded[(v.lastHeal.region || 'vale') as RegionId] = { ...v.lastHeal, region: (v.lastHeal.region || 'vale') as RegionId }; ctx.setLastHealByRegion(seeded); }

    setXpBoostLeft(Math.max(0, Math.floor(v.xpBoostLeft ?? 0)));

    /* Old saves have no gem-store fields: default to 0 gems / empty. */

    setGems(Math.max(0, Math.floor(v.gems ?? 0)));

    setCosmeticsOwned(Array.isArray(v.cosmeticsOwned) ? v.cosmeticsOwned.filter((id) => cosmeticById(id)) : []);

    setCosmeticsEquipped(v.cosmeticsEquipped && typeof v.cosmeticsEquipped === 'object'

      ? Object.fromEntries(Object.entries(v.cosmeticsEquipped).filter(([slot, id]) => cosmeticById(id as string)?.slot === slot

        && (Array.isArray(v.cosmeticsOwned) ? v.cosmeticsOwned : []).includes(id as string)))

      : {});

    setGemBoosts({

      xp2xUntil: v.gemBoosts?.xp2xUntil || 0,

      shinyCharmUntil: v.gemBoosts?.shinyCharmUntil || 0,

      extraSlots: Math.min(2, Math.max(0, Math.floor(v.gemBoosts?.extraSlots || 0))),

      tradeRefreshTier: Math.min(2, Math.max(0, Math.floor(v.gemBoosts?.tradeRefreshTier || 0))),

    });

    setPurchaseHistory(Array.isArray(v.purchaseHistory) ? v.purchaseHistory.slice(0, 30) : []);

    setMonthlyPass(v.monthlyPass && typeof v.monthlyPass.until === 'number'

      ? { until: v.monthlyPass.until, lastClaimDay: v.monthlyPass.lastClaimDay || '' }

      : { until: 0, lastClaimDay: '' });

    setStoreOpen(false); setCheckout(null); setPendingSpend(null); setInsufficient(null); setStoreMsg('');

    setPickerItem(null); setShopMsg('');

    setFlags(v.flags || {}); setBadge(!!v.badge);

    /* Trainer XP floor from badges earned: a couple of levels short of

       the next gym gate (5/11/17/23/30/37/44/50), so veterans are never

       locked out of gyms they already reached, including saves seeded

       under the old Lv28 ladder. Only ever tops XP up. */

    {

      const badges = ['badge2','badge3','badge4','badge5','badge6','badge7','badge8'].filter((k) => (v.flags || {})[k]).length + (v.badge ? 1 : 0);

      const floorLevel = [1, 9, 15, 21, 28, 35, 42, 48, 52][badges];

      const saved = typeof v.trainerXp === 'number' && Number.isFinite(v.trainerXp) ? Math.max(0, Math.floor(v.trainerXp)) : 0;

      const seededXp = Math.max(saved, trainerXpForLevel(floorLevel));

      if (ctx.trainerXpRef) ctx.trainerXpRef.current = seededXp;

      setTrainerXp(seededXp);

    }

    const partyIds = loadedParty.map((m) => m.speciesId);

    const partyShinyIds = loadedParty.filter((m) => m.shiny).map((m) => m.speciesId);

    const loadedDex: DexState = {

      seen: Array.from(new Set([...(v.dex?.seen || []), ...partyIds])),

      caught: Array.from(new Set([...(v.dex?.caught || []), ...partyIds])),

      evolved: Array.from(new Set(v.dex?.evolved || [])),

      shinySeen: Array.from(new Set([...(v.dex?.shinySeen || []), ...partyShinyIds])),

      shinyCaught: Array.from(new Set([...(v.dex?.shinyCaught || []), ...partyShinyIds])),

    };

    setDex(loadedDex);

    /* Daily quests reset if the saved date is not today; counters seed

       from dex/flags/badge so veteran saves get achievement credit. */

    updateDaily(sanitizeDaily(v.dailyQuests));

    updateCounters(seedCounters(v, loadedDex, v.flags || {}, !!v.badge));

    setClaimedAchievements(Array.isArray(v.claimedAchievements)

      ? v.claimedAchievements.filter((x) => typeof x === 'string') : []);

    setQuestTab('quests'); setQuestNotice(''); prevClaimableRef.current = null;

    setDexShinyIds([]);

    evoCancelledRef.current.clear();

    setDialogue(null);

    const loadedRegion: RegionId = v.region === 'astra' ? 'astra' : 'vale';

    setActiveRegion(loadedRegion); if (setRegion) setRegion(loadedRegion);

    /* Saves from the old small map have no worldVersion: keep progress, respawn in town.

       worldVersion 2 = 192-wide map: shift positions that were in a moved town. */

    if (((v.worldVersion ?? 0) >= 2 && (v.worldVersion ?? 0) <= 4) && v.player && typeof v.player.x === 'number') {

      const raw = { x: v.player.x + (Number.isInteger(v.player.x) ? 0.5 : 0), y: v.player.y + (Number.isInteger(v.player.y) ? 0.5 : 0) };

      enterWorld((v.region || 'vale') !== 'vale' || v.worldVersion === 4 ? raw

        : migrateValePos(...(() => { const q = v.worldVersion === 2 ? oldPosShift(raw.x, raw.y) : raw; return [q.x, q.y] as [number, number]; })()));

      showNotice(`Welcome back, ${name}!`);

    } else {

      enterWorld(SPAWN);

      showNotice('The valley has opened up — you woke up in Bramblevale Town with your party and items intact.');

    }

    if (!nameOverride && !profile.id.startsWith('local:')) {

      /* Baseline for autosave change-detection, taken once the loaded

         state has rendered into the refs — logging in alone does not

         rewrite the profile. A rename skips this so it autosaves. */

      setTimeout(() => {

        lastSavedJsonRef.current = coreJson(buildSaveValue());

        lastSavedPosRef.current = { ...posRef.current };

      }, 0);

    } else {

      lastSavedPosRef.current = { ...posRef.current };

    }

    /* Existing saves already past an evolution level evolve on load. */

    /* Phase C: one-time legacy import, then server wallet is truth.
       Save gems/cosmetics/boosts/pass are ignored after this. */
    void walletRpc('import_legacy_wallet', { p_payload: {
      gems: Math.max(0, Math.floor(v.gems ?? 0)),
      cosmetics_owned: Array.isArray(v.cosmeticsOwned) ? v.cosmeticsOwned : [],
      extra_slots: Math.min(2, Math.max(0, Math.floor(v.gemBoosts?.extraSlots || 0))),
      trade_refresh_tier: Math.min(2, Math.max(0, Math.floor(v.gemBoosts?.tradeRefreshTier || 0))),
      xp2x_until_ms: v.gemBoosts?.xp2xUntil || 0,
      shiny_charm_until_ms: v.gemBoosts?.shinyCharmUntil || 0,
      monthly_pass_until_ms: v.monthlyPass?.until || 0,
    } }).then((st) => applyWalletState(st, ctx)).catch(() => {});
    queueEvolutions(loadedParty);

  }

  function openProfile(profile: ProfileRecord) {

    /* Legacy save without a trainer name: offer a rename on first login. */

    if (!profile.value.trainerName?.trim()) {

      setRenameTarget(profile);

      setRenameText('');

      setRenameError('');

      return;

    }

    loginProfile(profile);

  }

  async function submitRename() {

    if (!renameTarget) return;

    const error = validateTrainerName(renameText, profiles, renameTarget.id);

    if (error) { setRenameError(error); return; }

    const available = renameText.trim().toLowerCase() === profileDisplayName(renameTarget).toLowerCase() ? true : await sbUsernameAvailable(renameText);

    if (available === false) {

      setRenameError(`“${renameText.trim()}” is already taken by another trainer. Try a different name.`);

      return;

    }

    loginProfile(renameTarget, renameText.trim());

  }

  /* Autosave: writes only the active profile's own record (or creates it

     if the initial create failed). Returns true when nothing is unsaved. */

  async function performSave(force = false): Promise<boolean> {

    if (!startedRef.current || guestRef.current) return true;

    if (!saveStateRef.current.party.length) return false;

    const value = buildSaveValue();

    if (!value.party.length || !value.trainerName) return false;

    const saveTrainer = value.trainerName;

    const saveRecordId = savedRecordRef.current?.id || null;

    const saveGen = sbSessionGeneration();

    const json = coreJson(value);

    if (!force && savedRecordRef.current && json === lastSavedJsonRef.current) return true;

    if (saveInFlightRef.current) {
      saveQueuedRef.current = true;
      for (let i = 0; i < 100 && saveInFlightRef.current; i++) await new Promise((r) => setTimeout(r, 100));
      if (saveInFlightRef.current) return false;
      return performSave(force);
    }

    saveInFlightRef.current = true;

    setAutosaveStatus('saving');

    try {

      let rec: any;

      if (savedRecordRef.current) {

        rec = await api('records.replace', { collection: 'game_saves', id: savedRecordRef.current.id, value, expectedUpdatedAt: (savedRecordRef.current as any).updated_at });

      } else {

        if (!pendingSaveRef.current || pendingSaveRef.current.json !== json) {

          pendingSaveRef.current = { key: `profile-${Date.now()}-${Math.random().toString(36).slice(2)}`, json };

        }

        rec = await api('records.create', { collection: 'game_saves', value, idempotency_key: pendingSaveRef.current.key });

        pendingSaveRef.current = null;

      }

      if (saveGen === sbSessionGeneration()) setProfiles((ps) => {

        const entry: ProfileRecord = { id: rec.id, value: rec.value, created_at: rec.created_at, updated_at: rec.updated_at };

        return ps.some((p) => p.id === rec.id) ? ps.map((p) => (p.id === rec.id ? entry : p)) : [entry, ...ps];

      });

      /* Only touch session state if this profile is still the active one

         (a save finishing after logout must not hijack the next login). */

      if (startedRef.current && saveStateRef.current.trainerName === saveTrainer

        && (savedRecordRef.current?.id || null) === saveRecordId) {

        setSavedRecord({ id: rec.id, value: rec.value });

        savedRecordRef.current = { id: rec.id, value: rec.value };

        lastSavedJsonRef.current = json;

        lastSavedPosRef.current = { x: value.player.x, y: value.player.y };

        setAutosaveStatus('saved');

        setLastSavedTime(new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }));

      }

      return true;

    } catch (e: any) {

      setAutosaveStatus('error');

      if (e?.message === 'SAVE_CONFLICT') showNotice('⚠️ This save was updated in another tab/device. Reload to load the newest progress before saving again.');

      return false;

    } finally {

      saveInFlightRef.current = false;

      if (saveQueuedRef.current) {

        saveQueuedRef.current = false;

        void performSave();

      }

    }

  }

  /* Debounced autosave on important changes: party HP/XP/level/evolution/

     catch, dex, coins/items, flags/shrines, zone, trainer name. Battle

     end, purchases, and healing all flow through these state changes. */

  useEffect(() => {

    if (!started || guestMode || !party.length) return;

    const t = setTimeout(() => { void performSave(); }, 2500);

    return () => clearTimeout(t);

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [started, guestMode, party, box, money, inventory, xpBoostLeft, flags, badge, dex, location, trainerName, gems, cosmeticsOwned, cosmeticsEquipped, gemBoosts, purchaseHistory, monthlyPass, dailyQuests, counters, claimedAchievements, lastHeal, ctx.region, ctx.regionStash, ctx.trainerXp, ctx.lastHealByRegion]);

  /* Flush on tab hide/close so the last seconds of progress are not lost. */
  useEffect(() => {
    if (!started || guestMode) return;
    const flush = () => { void performSave(true); };
    const onVis = () => { if (document.visibilityState === 'hidden') flush(); };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVis);
    return () => { window.removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', onVis); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, guestMode]);

  /* Periodic autosave so player position is kept while exploring. */

  useEffect(() => {

    if (!started || guestMode) return;

    const t = setInterval(() => {

      if (Math.hypot(posRef.current.x - lastSavedPosRef.current.x, posRef.current.y - lastSavedPosRef.current.y) > 0.4) {

        void performSave();

      }

    }, 12000);

    return () => clearInterval(t);

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [started, guestMode]);

  async function saveGame() {

    if (guestMode) {

      setStatus('Guest mode: progress is not saved. Log out and create a trainer profile to keep it.');

      showNotice('Guest mode — progress is not saved.');

      return true;

    }

    setStatus('Saving...');

    const ok = await performSave(true);

    setStatus(ok

      ? `Saved to ${trainerName || 'your'}'s trainer profile. Autosave keeps it updated as you play.`

      : "Couldn't save just now — autosave will keep retrying.");

    showNotice(ok ? 'Progress saved.' : "Couldn't save — autosave will retry.");

    return ok;

  }

  async function logout() {

    if (battle) { setStatus('Finish the battle first, then log out.'); showNotice('Finish the battle first, then log out.'); return; }

    if (currentEvo) { setStatus('Finish the evolution first, then log out.'); showNotice('Finish the evolution first, then log out.'); return; }

    if (!guestMode) {

      const ok = await performSave(true);

      if (!ok && !logoutArmed) {

        setLogoutArmed(true);

        setStatus("Couldn't save just now. Tap Log out again to leave anyway — recent progress may be lost.");

        showNotice("Couldn't save — tap Log out again to leave anyway.");

        return;

      }

    }

    /* Clear the whole session so the next profile loads cleanly. */

    startedRef.current = false;

    guestRef.current = false;

    savedRecordRef.current = null;

    pendingSaveRef.current = null;

    lastSavedJsonRef.current = '';

    setStarted(false); setParty([]); setBattle(null); setDialogue(null); setPanel(null);

    setShrinePopup(null); setEvoQueue([]); evoCancelledRef.current.clear();

    setSavedRecord(null); setTrainerName(''); setProfileCreatedAt('');

    setGuestMode(false); setPendingTrainerName('');

    setMoney(300); setInventory(starterInventory()); setXpBoostLeft(0);

    setGems(0); setCosmeticsOwned([]); setCosmeticsEquipped({}); setGemBoosts(emptyGemBoosts());

    setPurchaseHistory([]); setMonthlyPass({ until: 0, lastClaimDay: '' });

    updateDaily(freshDaily()); updateCounters(emptyCounters()); setClaimedAchievements([]);

    setQuestTab('quests'); setQuestNotice(''); prevClaimableRef.current = null;

    setStoreOpen(false); setCheckout(null); setPendingSpend(null); setInsufficient(null); setStoreMsg('');

    setPickerItem(null); setShopMsg(''); setShopQty({});

    setFlags({}); setBadge(false); setTrainerXp(0);

    if (ctx.trainerXpRef) ctx.trainerXpRef.current = 0;

    setActiveRegion('vale');

    if (setRegion) setRegion('vale');

    if (ctx.setRegionStash) ctx.setRegionStash({});

    if (setLastHeal) setLastHeal(null);

    if (ctx.setLastHealByRegion) ctx.setLastHealByRegion({});

    if (ctx.setArenaStreak) ctx.setArenaStreak(0);

    if (ctx.setAstraStarterChoice) ctx.setAstraStarterChoice(false);

    if (ctx.evoAppliedRef) ctx.evoAppliedRef.current.clear();

    setBox([]);

    setDex({ seen: [], caught: [], evolved: [], shinySeen: [], shinyCaught: [] }); setDexShinyIds([]);

    setAutosaveStatus('idle'); setLastSavedTime('');

    setLogoutArmed(false); setStatus('');

    setAuthFlow('login');

    await sbSignOut(); setSbUser(null); setProfiles([]);

  }

  const deletingRef = useRef('');

  async function deleteProfile() {

    if (!deleteTarget || deletingRef.current === deleteTarget.id) return;

    deletingRef.current = deleteTarget.id;

    if (deleteConfirmText !== profileDisplayName(deleteTarget)) return;

    setDeleteError('');

    try {

      await api('records.delete', { collection: 'game_saves', id: deleteTarget.id });

      setProfiles((ps) => ps.filter((p) => p.id !== deleteTarget.id));

      setDeleteTarget(null); setDeleteConfirmText('');

    } catch {

      setDeleteError('Could not delete that profile just now. Please retry.');

    } finally { deletingRef.current = ''; }

  }

  return { loginProfile, openProfile, submitRename, performSave, saveGame, logout, deleteProfile };

}

