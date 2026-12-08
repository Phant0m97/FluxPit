import { create } from "zustand";
import {
  OPERATORS,
  ROAD,
  operatorById,
  placeReward,
  skinById,
  skinKey,
} from "@/game/content";
import type { ClubCard, GunId, MapId, MatchResult, ModeId, OperatorId, SkinId } from "@/game/types";
import { closeSession } from "@/game/net";

const KEY = "fluxpit-save-v2";
const LEGACY_KEY = "fluxpit-save-v1";

export const FREE_OPS: OperatorId[] = ["alpha", "dread", "vesper", "havoc", "kestrel"];

export type ClubMember = { name: string; trophies: number; role: "chief" | "member" };

type Save = {
  version: 2;
  operatorId: OperatorId;
  gunId: GunId;
  mapId: MapId;
  modeId: ModeId;
  skinId: SkinId;
  equipped: Partial<Record<OperatorId, SkinId>>;
  owned: string[];
  unlocked: OperatorId[];
  claimed: number[];
  trophies: number;
  coins: number;
  gems: number;
  spentCents: number;
  purchased: string[];
  bestKills: number;
  wins: number;
  matches: number;
  shake: boolean;
  muted: boolean;
  username: string;
  club: ClubCard | null;
  clubRole: "chief" | "member";
  clubMembers: ClubMember[];
};

export type Payout = { trophies: number; coins: number; gems: number };

type PitState = Save & {
  screen: "lobby" | "match" | "results";
  result: MatchResult | null;
  payout: Payout | null;
  hydrate: () => void;
  setOperator: (id: OperatorId) => void;
  setGun: (id: GunId) => void;
  setMap: (id: MapId) => void;
  setMode: (id: ModeId) => void;
  setUsername: (name: string) => void;
  createClub: (name: string) => void;
  joinClub: (card: string) => boolean;
  leaveClub: () => void;
  rememberMate: (name: string, trophies: number) => void;
  equipSkin: (id: SkinId) => void;
  buySkin: (id: SkinId) => boolean;
  buyOffer: (id: string) => "ok" | "poor" | "owned";
  toggleShake: () => void;
  toggleMuted: () => void;
  deploy: () => void;
  finish: (result: MatchResult) => void;
  rematch: () => void;
  lobby: () => void;
};

const OPS: OperatorId[] = OPERATORS.map((o) => o.id);
const GUNS: GunId[] = ["pulse", "spindle", "arcbolt", "shredder", "longrail"];

const PACKS: { id: string; coins: number; gems: number; gain?: number }[] = [
  { id: "coins-150", coins: 150, gems: 6 },
  { id: "coins-400", coins: 400, gems: 14 },
  { id: "gems-20", coins: 180, gems: 0, gain: 20 },
  { id: "gems-60", coins: 480, gems: 0, gain: 60 },
];

const CASH: { id: string; usd: number; gems: number; coins: number }[] = [
  { id: "cash-099", usd: 0.99, gems: 40, coins: 0 },
  { id: "cash-499", usd: 4.99, gems: 220, coins: 400 },
  { id: "cash-999", usd: 9.99, gems: 500, coins: 1200 },
  { id: "cash-1999", usd: 19.99, gems: 1200, coins: 3000 },
];

const LEGACY_OP: Record<string, OperatorId> = {
  prophet: "vesper",
  ruin: "havoc",
  seraph: "kestrel",
};

const LEGACY_GUN: Record<string, GunId> = {
  scythe: "spindle",
  tempest: "arcbolt",
  ripper: "shredder",
  annihilator: "longrail",
};

function stockOwned(): string[] {
  return OPERATORS.map((o) => skinKey(o.id, "stock"));
}

const defaults: Save = {
  version: 2,
  operatorId: "alpha",
  gunId: "pulse",
  mapId: "yard",
  modeId: "scrap",
  skinId: "stock",
  equipped: {},
  owned: stockOwned(),
  unlocked: [...FREE_OPS],
  claimed: [],
  trophies: 0,
  coins: 0,
  gems: 0,
  spentCents: 0,
  purchased: [],
  bestKills: 0,
  wins: 0,
  matches: 0,
  shake: true,
  muted: false,
  username: "Pilot",
  club: null,
  clubRole: "member",
  clubMembers: [],
};

function asOperator(value: unknown): OperatorId {
  const raw = String(value ?? "");
  if ((OPS as string[]).includes(raw)) return raw as OperatorId;
  return LEGACY_OP[raw] ?? "alpha";
}

function asGun(value: unknown, fallback: GunId): GunId {
  const raw = String(value ?? "");
  if ((GUNS as string[]).includes(raw)) return raw as GunId;
  return LEGACY_GUN[raw] ?? fallback;
}

function asMap(value: unknown): MapId {
  return value === "reactor" || value === "cargo" || value === "frost" || value === "foundry" || value === "yard"
    ? value
    : "yard";
}

function asMode(value: unknown): ModeId {
  return value === "cache" || value === "vault" || value === "lock" || value === "last" || value === "scrap"
    ? value
    : "scrap";
}

function cleanName(value: unknown): string {
  const name = String(value ?? "")
    .replace(/[^\w .'-]/g, "")
    .trim()
    .slice(0, 14);
  return name.length >= 2 ? name : "Pilot";
}

function asClub(value: unknown): ClubCard | null {
  if (!value || typeof value !== "object") return null;
  const card = value as Partial<ClubCard>;
  const code = String(card.code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const tag = String(card.tag ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  const name = String(card.name ?? "").trim().slice(0, 18);
  if (code.length < 4 || tag.length < 2 || name.length < 3) return null;
  return { code, tag, name };
}

function asMembers(value: unknown): ClubMember[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((row) => {
      if (!row || typeof row !== "object") return null;
      const item = row as Partial<ClubMember>;
      const name = cleanName(item.name);
      return {
        name,
        trophies: Number(item.trophies) || 0,
        role: item.role === "chief" ? "chief" : "member",
      } as ClubMember;
    })
    .filter((row): row is ClubMember => !!row)
    .slice(0, 30);
}

function retagSelf(state: Save, username: string): ClubMember[] {
  if (!state.club) return [];
  const next = state.clubMembers.map((m) =>
    m.name === state.username ? { ...m, name: username, trophies: state.trophies, role: state.clubRole } : m,
  );
  if (!next.some((m) => m.name === username)) {
    next.unshift({ name: username, trophies: state.trophies, role: state.clubRole });
  }
  return next.slice(0, 30);
}

function uniq<T>(list: T[]): T[] {
  return [...new Set(list)];
}

function settle(save: Save): Save {
  const unlocked = new Set<OperatorId>([...FREE_OPS, ...save.unlocked]);
  const owned = new Set<string>([...stockOwned(), ...save.owned]);
  const claimed = new Set(save.claimed);
  let coins = save.coins;
  let gems = save.gems;
  for (const node of ROAD) {
    if (save.trophies < node.trophies || claimed.has(node.trophies)) continue;
    claimed.add(node.trophies);
    const reward = node.reward;
    if (reward.kind === "coins") coins += reward.amount;
    else if (reward.kind === "gems") gems += reward.amount;
    else if (reward.kind === "operator") unlocked.add(reward.id);
    else owned.add(skinKey(reward.operator, reward.skin));
  }
  const operatorId = unlocked.has(save.operatorId) ? save.operatorId : "alpha";
  const equipped = save.equipped[operatorId];
  const skinId =
    equipped && owned.has(skinKey(operatorId, equipped)) ? equipped : "stock";
  return {
    ...save,
    operatorId,
    skinId,
    coins,
    gems,
    unlocked: [...unlocked],
    owned: [...owned],
    claimed: [...claimed],
  };
}

function readSave(): Save | null {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Omit<Partial<Save>, "version"> & { version?: number };
    if (parsed.version !== 1 && parsed.version !== 2) return null;
    const operatorId = asOperator(parsed.operatorId);
    const base: Save = {
      ...defaults,
      operatorId,
      gunId: asGun(parsed.gunId, operatorById(operatorId).gun),
      mapId: asMap(parsed.mapId),
      modeId: asMode(parsed.modeId),
      bestKills: Number(parsed.bestKills) || 0,
      wins: Number(parsed.wins) || 0,
      matches: Number(parsed.matches) || 0,
      shake: parsed.shake !== false,
      muted: parsed.muted === true,
      username: cleanName(parsed.username),
      club: asClub(parsed.club),
      clubRole: parsed.clubRole === "chief" ? "chief" : "member",
      clubMembers: asMembers(parsed.clubMembers),
      trophies: Number(parsed.trophies) || Number(parsed.wins) * 8 || 0,
      coins: Number(parsed.coins) || Number(parsed.wins) * 20 || 0,
      gems: Number(parsed.gems) || Math.floor((Number(parsed.wins) || 0) / 2),
      spentCents: Number(parsed.spentCents) || 0,
      purchased: Array.isArray(parsed.purchased) ? parsed.purchased.filter((id) => typeof id === "string") : [],
      unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked.map(asOperator) : [...FREE_OPS],
      owned: Array.isArray(parsed.owned) ? parsed.owned.filter((s) => typeof s === "string") : stockOwned(),
      claimed: Array.isArray(parsed.claimed) ? parsed.claimed.filter((n) => typeof n === "number") : [],
      equipped: parsed.equipped && typeof parsed.equipped === "object" ? parsed.equipped : {},
      skinId: "stock",
    };
    return settle(base);
  } catch {
    return null;
  }
}

function writeSave(state: PitState) {
  const save: Save = {
    version: 2,
    operatorId: state.operatorId,
    gunId: state.gunId,
    mapId: state.mapId,
    modeId: state.modeId,
    skinId: state.skinId,
    equipped: state.equipped,
    owned: uniq(state.owned),
    unlocked: uniq(state.unlocked),
    claimed: uniq(state.claimed),
    trophies: state.trophies,
    coins: state.coins,
    gems: state.gems,
    spentCents: state.spentCents,
    purchased: uniq(state.purchased),
    bestKills: state.bestKills,
    wins: state.wins,
    matches: state.matches,
    shake: state.shake,
    muted: state.muted,
    username: state.username,
    club: state.club,
    clubRole: state.clubRole,
    clubMembers: state.clubMembers,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* private mode */
  }
}

export const usePit = create<PitState>((set, get) => ({
  ...defaults,
  screen: "lobby",
  result: null,
  payout: null,
  hydrate: () => {
    const saved = readSave();
    if (!saved) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) set({ shake: false });
      return;
    }
    set(saved);
  },
  setOperator: (id) => {
    if (!get().unlocked.includes(id)) return;
    const gun = operatorById(id).gun;
    const equipped = get().equipped[id];
    const skinId = equipped && get().owned.includes(skinKey(id, equipped)) ? equipped : "stock";
    set({ operatorId: id, gunId: gun, skinId });
    writeSave(get());
  },
  setGun: (id) => {
    set({ gunId: id });
    writeSave(get());
  },
  setMap: (id) => {
    set({ mapId: id });
    writeSave(get());
  },
  setMode: (id) => {
    set({ modeId: id });
    writeSave(get());
  },
  setUsername: (name) => {
    const username = cleanName(name);
    const members = retagSelf(get(), username);
    set({ username, clubMembers: members });
    writeSave(get());
  },
  createClub: (name) => {
    const title = name.trim().slice(0, 18);
    if (title.length < 3) return;
    const tag = title.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase().padEnd(3, "X");
    const code = Math.random().toString(36).slice(2, 6).toUpperCase();
    const username = get().username;
    set({
      club: { code, name: title, tag },
      clubRole: "chief",
      clubMembers: [{ name: username, trophies: get().trophies, role: "chief" }],
    });
    writeSave(get());
  },
  joinClub: (card) => {
    const parts = card.split("|").map((p) => p.trim());
    if (parts.length < 3) return false;
    const code = parts[0]!.toUpperCase();
    const tag = parts[1]!.toUpperCase().slice(0, 4);
    const name = parts.slice(2).join("|").slice(0, 18);
    if (code.length < 4 || tag.length < 2 || name.length < 3) return false;
    set({
      club: { code, name, tag },
      clubRole: "member",
      clubMembers: [{ name: get().username, trophies: get().trophies, role: "member" }],
    });
    writeSave(get());
    return true;
  },
  leaveClub: () => {
    set({ club: null, clubRole: "member", clubMembers: [] });
    writeSave(get());
  },
  rememberMate: (name, trophies) => {
    const clean = cleanName(name);
    if (!get().club || !clean) return;
    const members = get().clubMembers.filter((m) => m.name.toLowerCase() !== clean.toLowerCase());
    members.push({ name: clean, trophies, role: "member" });
    members.sort((a, b) => b.trophies - a.trophies);
    set({ clubMembers: members.slice(0, 30) });
    writeSave(get());
  },
  equipSkin: (id) => {
    const op = get().operatorId;
    if (!get().owned.includes(skinKey(op, id))) return;
    set({ skinId: id, equipped: { ...get().equipped, [op]: id } });
    writeSave(get());
  },
  buySkin: (id) => {
    const op = get().operatorId;
    const def = skinById(op, id);
    if (def.operator !== op) return false;
    const key = skinKey(op, id);
    if (get().owned.includes(key)) {
      get().equipSkin(id);
      return true;
    }
    if (def.source.kind === "coins" && get().coins >= def.source.cost) {
      set({
        coins: get().coins - def.source.cost,
        owned: uniq([...get().owned, key]),
        skinId: id,
        equipped: { ...get().equipped, [op]: id },
      });
      writeSave(get());
      return true;
    }
    if (def.source.kind === "gems" && get().gems >= def.source.cost) {
      set({
        gems: get().gems - def.source.cost,
        owned: uniq([...get().owned, key]),
        skinId: id,
        equipped: { ...get().equipped, [op]: id },
      });
      writeSave(get());
      return true;
    }
    return false;
  },
  buyOffer: (id) => {
    if (id === "welcome") {
      if (get().purchased.includes(id)) return "owned";
      set({ gems: get().gems + 80, purchased: uniq([...get().purchased, id]) });
      writeSave(get());
      return "ok";
    }
    const cash = CASH.find((item) => item.id === id);
    if (cash) {
      set({
        gems: get().gems + cash.gems,
        coins: get().coins + cash.coins,
        spentCents: get().spentCents + Math.round(cash.usd * 100),
      });
      writeSave(get());
      return "ok";
    }
    const pack = PACKS.find((item) => item.id === id);
    if (pack) {
      if (pack.gems > 0) {
        if (get().gems < pack.gems) return "poor";
        set({ gems: get().gems - pack.gems, coins: get().coins + pack.coins });
      } else {
        if (get().coins < pack.coins) return "poor";
        set({ coins: get().coins - pack.coins, gems: get().gems + (pack.gain ?? 0) });
      }
      writeSave(get());
      return "ok";
    }
    if (id.startsWith("op:")) {
      const op = asOperator(id.slice(3));
      if (get().unlocked.includes(op)) return "owned";
      if (get().gems < 20) return "poor";
      set({ gems: get().gems - 20, unlocked: uniq([...get().unlocked, op]) });
      writeSave(get());
      return "ok";
    }
    return "poor";
  },
  toggleShake: () => {
    set({ shake: !get().shake });
    writeSave(get());
  },
  toggleMuted: () => {
    set({ muted: !get().muted });
    writeSave(get());
  },
  deploy: () => set({ screen: "match", result: null, payout: null }),
  finish: (result) => {
    const gain = placeReward(result.place);
    const next = settle({
      ...get(),
      trophies: get().trophies + gain.trophies,
      coins: get().coins + gain.coins,
      gems: get().gems + gain.gems,
      bestKills: Math.max(get().bestKills, result.kills),
      wins: get().wins + (result.won ? 1 : 0),
      matches: get().matches + 1,
    });
    const members = next.club
      ? next.clubMembers.map((m) => (m.name === next.username ? { ...m, trophies: next.trophies } : m))
      : next.clubMembers;
    set({ ...next, clubMembers: members, screen: "results", result, payout: gain });
    writeSave(get());
  },
  rematch: () => set({ screen: "match", result: null, payout: null }),
  lobby: () => {
    closeSession();
    set({ screen: "lobby" });
  },
}));
