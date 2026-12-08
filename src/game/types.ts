export type ClubCard = { code: string; name: string; tag: string };

export type OperatorId =
  | "alpha"
  | "dread"
  | "vesper"
  | "havoc"
  | "kestrel"
  | "wraith"
  | "pyre"
  | "barrage"
  | "cipher"
  | "outlaw";
export type GunId = "pulse" | "spindle" | "arcbolt" | "shredder" | "longrail";
export type MapId = "yard" | "reactor" | "cargo" | "frost" | "foundry";
export type ModeId = "scrap" | "cache" | "vault" | "lock" | "last";
export type SkinId =
  | "stock"
  | "volt"
  | "noir"
  | "ember"
  | "ironclad"
  | "aurora"
  | "glacier"
  | "magma"
  | "dune"
  | "halo"
  | "nightwing"
  | "veil"
  | "phantom"
  | "cinder"
  | "kiln"
  | "salvo"
  | "brass"
  | "nullhex"
  | "static"
  | "dust"
  | "rouge";

export type AimMode = "dir" | "point" | "idle" | "auto";

export type PlayerInput = {
  moveX: number;
  moveZ: number;
  aimX: number;
  aimZ: number;
  aimMode: AimMode;
  fire: boolean;
  super: boolean;
};

export type ControlBus = {
  moveX: number;
  moveZ: number;
  aimX: number;
  aimZ: number;
  aimStick: boolean;
  fire: boolean;
  superEdge: boolean;
  paused: boolean;
  muted: boolean;
  shake: boolean;
};

export function createBus(): ControlBus {
  return {
    moveX: 0,
    moveZ: 0,
    aimX: 0,
    aimZ: 0,
    aimStick: false,
    fire: false,
    superEdge: false,
    paused: false,
    muted: false,
    shake: true,
  };
}

export type HudSnapshot = {
  hp: number;
  maxHp: number;
  ammo: number;
  maxAmmo: number;
  reload: number;
  super: number;
  time: number;
  kills: number;
  deaths: number;
  phase: "countdown" | "live" | "done";
  countdown: number;
  hurtTick: number;
  feed: string[];
  mode?: ModeId;
  modeName?: string;
  objective?: string;
  score?: number;
  enemies: {
    id: number;
    name: string;
    operator: OperatorId;
    hp: number;
    maxHp: number;
    alive: boolean;
    score?: number;
  }[];
};

export type ResultRow = {
  name: string;
  operator: OperatorId;
  kills: number;
  deaths: number;
  dealt: number;
  score?: number;
  isPlayer: boolean;
};

export type MatchResult = {
  place: number;
  kills: number;
  deaths: number;
  dealt: number;
  score?: number;
  won: boolean;
  mode?: ModeId;
  rows: ResultRow[];
};

export type LobbyTab = "home" | "roster" | "path" | "events" | "skins";
