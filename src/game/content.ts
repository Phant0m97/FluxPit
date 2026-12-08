import type { GunId, MapId, ModeId, OperatorId, SkinId } from "@/game/types";

export const ARENA = 13.5;
export const MATCH_TIME = 70;
export const KILL_GOAL = 8;
export const MAX_AMMO = 3;

export const STAR_SPAWN = { x: 4.2, z: 0 };
export const LOCK_ZONES = [
  { x: 0, z: 8.15, r: 2.35 },
  { x: 0, z: -8.15, r: 2.35 },
];
export const VAULT_HALF = 1.35;

export type OperatorDef = {
  id: OperatorId;
  name: string;
  role: string;
  blurb: string;
  superName: string;
  superBlurb: string;
  hp: number;
  speed: number;
  starter: boolean;
  gun: GunId;
  radius: number;
  attack: "shot" | "melee" | "throw";
};

export type GunDef = {
  id: GunId;
  name: string;
  tag: string;
  blurb: string;
  cooldown: number;
  reload: number;
  pellets: number;
  speed: number;
  damage: number;
  spread: number;
  radius: number;
  ttl: number;
  pierce: boolean;
  chain: number;
  knock: number;
  dmg: number;
  rate: number;
  range: number;
  handling: number;
  family: string;
};

export type Wall = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  h: number;
};

export type MapDef = {
  id: MapId;
  name: string;
  blurb: string;
  hazard: boolean;
  accent: number;
};

export type SkinExtra = "none" | "cape" | "horns" | "visor" | "crown" | "wings";

export type SkinSource =
  | { kind: "free" }
  | { kind: "road" }
  | { kind: "coins"; cost: number }
  | { kind: "gems"; cost: number };

export type SkinDef = {
  id: SkinId;
  operator: OperatorId;
  name: string;
  blurb: string;
  main: number;
  trim: number;
  dark: number;
  glow: number;
  extra: SkinExtra;
  source: SkinSource;
};

export type ModeDef = {
  id: ModeId;
  name: string;
  blurb: string;
  rules: string;
  goalLabel: string;
};

export type Reward =
  | { kind: "coins"; amount: number }
  | { kind: "gems"; amount: number }
  | { kind: "operator"; id: OperatorId }
  | { kind: "skin"; operator: OperatorId; skin: SkinId };

export type RoadNode = {
  trophies: number;
  title: string;
  reward: Reward;
};

export const OPERATORS: OperatorDef[] = [
  {
    id: "alpha",
    name: "Alpha",
    role: "Assault",
    blurb: "Starter frame. Clean bursts and a speed overdrive.",
    superName: "Overdrive",
    superBlurb: "Fire rate spikes. Rounds punch through cover.",
    hp: 4300,
    speed: 7.15,
    starter: true,
    gun: "pulse",
    radius: 0.56,
    attack: "shot",
  },
  {
    id: "dread",
    name: "Dread",
    role: "Siege",
    blurb: "Heavy combat frame. Rotary cannon and a missile storm.",
    superName: "Pod Storm",
    superBlurb: "A fan of homing missiles blows the lane open.",
    hp: 6400,
    speed: 5.15,
    starter: false,
    gun: "spindle",
    radius: 0.74,
    attack: "shot",
  },
  {
    id: "vesper",
    name: "Vesper",
    role: "Control",
    blurb: "Storm specialist. Arc rounds jump between targets.",
    superName: "Storm Cell",
    superBlurb: "Drop a slow field that chews anyone inside.",
    hp: 3900,
    speed: 6.85,
    starter: false,
    gun: "arcbolt",
    radius: 0.54,
    attack: "shot",
  },
  {
    id: "havoc",
    name: "Havoc",
    role: "Brawler",
    blurb: "Melee fists. A wide swing and a shockwave when they get close.",
    superName: "Shockwave",
    superBlurb: "A shockwave knocks the pit off your chest.",
    hp: 5200,
    speed: 6.35,
    starter: false,
    gun: "shredder",
    radius: 0.62,
    attack: "melee",
  },
  {
    id: "kestrel",
    name: "Kestrel",
    role: "Marksman",
    blurb: "Long-lane specialist. One charged shot ends a fight.",
    superName: "Judgment",
    superBlurb: "A piercing rail that ignores walls and bodies.",
    hp: 3400,
    speed: 6.55,
    starter: false,
    gun: "longrail",
    radius: 0.52,
    attack: "shot",
  },
  {
    id: "wraith",
    name: "Wraith",
    role: "Stalker",
    blurb: "Melee claws. Short swings, a blink, then another cut.",
    superName: "Veil Step",
    superBlurb: "Blink forward and sprint. Brief cover from the first hit.",
    hp: 3600,
    speed: 7.55,
    starter: false,
    gun: "pulse",
    radius: 0.5,
    attack: "melee",
  },
  {
    id: "pyre",
    name: "Pyre",
    role: "Incendiary",
    blurb: "Throws a fire flask that pops on the way down.",
    superName: "Cinder Field",
    superBlurb: "A tight burn zone that melts anyone who stays.",
    hp: 4700,
    speed: 6.15,
    starter: false,
    gun: "shredder",
    radius: 0.58,
    attack: "throw",
  },
  {
    id: "barrage",
    name: "Barrage",
    role: "Artillery",
    blurb: "Lobs a heavy pod. Slow arc, loud landing.",
    superName: "Salvo",
    superBlurb: "Five homing rockets peel off the shoulder pod.",
    hp: 5800,
    speed: 5.45,
    starter: false,
    gun: "spindle",
    radius: 0.68,
    attack: "throw",
  },
  {
    id: "cipher",
    name: "Cipher",
    role: "Control",
    blurb: "Throws a signal orb. The splash drags anyone it lands on.",
    superName: "Null Well",
    superBlurb: "A broad slow field. Low damage, hard to leave.",
    hp: 4000,
    speed: 6.7,
    starter: false,
    gun: "arcbolt",
    radius: 0.52,
    attack: "throw",
  },
  {
    id: "outlaw",
    name: "Outlaw",
    role: "Skirmisher",
    blurb: "Throws a fan of knives that stick whatever they meet.",
    superName: "Fanfire",
    superBlurb: "Five rails leave the hip in a hard spread.",
    hp: 4100,
    speed: 6.9,
    starter: false,
    gun: "pulse",
    radius: 0.55,
    attack: "throw",
  },
];

export const GUNS: GunDef[] = [
  {
    id: "pulse",
    name: "Pulse Carbine",
    tag: "PULSE",
    blurb: "Balanced bolts. The kit Alpha ships with.",
    cooldown: 0.34,
    reload: 1.02,
    pellets: 1,
    speed: 24,
    damage: 470,
    spread: 0.05,
    radius: 0.22,
    ttl: 0.78,
    pierce: false,
    chain: 0,
    knock: 0.55,
    dmg: 3,
    rate: 3,
    range: 3,
    handling: 3,
    family: "ASSAULT",
  },
  {
    id: "spindle",
    name: "Spindle",
    tag: "SPINDLE",
    blurb: "Spool cannon. Tiny hits, angry rate of fire.",
    cooldown: 0.11,
    reload: 0.58,
    pellets: 1,
    speed: 28,
    damage: 148,
    spread: 0.15,
    radius: 0.15,
    ttl: 0.46,
    pierce: false,
    chain: 0,
    knock: 0.18,
    dmg: 2,
    rate: 5,
    range: 2,
    handling: 4,
    family: "ROTARY",
  },
  {
    id: "arcbolt",
    name: "Arcbolt",
    tag: "ARCBOLT",
    blurb: "Arc lance. The impact jumps to nearby bodies.",
    cooldown: 0.5,
    reload: 1.12,
    pellets: 1,
    speed: 22,
    damage: 400,
    spread: 0.03,
    radius: 0.26,
    ttl: 0.86,
    pierce: false,
    chain: 2,
    knock: 0.35,
    dmg: 3,
    rate: 2,
    range: 3,
    handling: 3,
    family: "ENERGY",
  },
  {
    id: "shredder",
    name: "Shredder",
    tag: "SHREDDER",
    blurb: "Scatter gun. Brutal up close, gone at range.",
    cooldown: 0.7,
    reload: 1.18,
    pellets: 6,
    speed: 20,
    damage: 150,
    spread: 0.42,
    radius: 0.15,
    ttl: 0.32,
    pierce: false,
    chain: 0,
    knock: 1.25,
    dmg: 4,
    rate: 2,
    range: 1,
    handling: 2,
    family: "SHOTGUN",
  },
  {
    id: "longrail",
    name: "Longrail",
    tag: "LONGRAIL",
    blurb: "Heavy rail. Slow, piercing, unkind.",
    cooldown: 0.9,
    reload: 1.38,
    pellets: 1,
    speed: 42,
    damage: 1080,
    spread: 0.012,
    radius: 0.18,
    ttl: 0.7,
    pierce: true,
    chain: 0,
    knock: 0.85,
    dmg: 5,
    rate: 1,
    range: 5,
    handling: 1,
    family: "SNIPER",
  },
];

export const MAPS: MapDef[] = [
  {
    id: "yard",
    name: "Neon Yard",
    blurb: "Courtyard hedges, a kiosk, and fair lanes.",
    hazard: false,
    accent: 0x3ee0c5,
  },
  {
    id: "reactor",
    name: "Reactor Ring",
    blurb: "Pillars, cables, and a core that cooks the center.",
    hazard: true,
    accent: 0xff3d6e,
  },
  {
    id: "cargo",
    name: "Cargo Pit",
    blurb: "Containers, barrels, and a crossing in the middle.",
    hazard: false,
    accent: 0xffb020,
  },
  {
    id: "frost",
    name: "Cryo Deck",
    blurb: "A chilled steel arena with slick ice lanes and frozen cover.",
    hazard: false,
    accent: 0x72d9ff,
  },
  {
    id: "foundry",
    name: "Ember Forge",
    blurb: "A dark iron ring with a live furnace pulsing at its center.",
    hazard: true,
    accent: 0xff762a,
  },
];

export const MODES: ModeDef[] = [
  {
    id: "scrap",
    name: "Scrap Rush",
    blurb: "Free-for-all. First to eight drops takes the pit.",
    rules: "Respawns on. Most drops wins if the clock hits zero.",
    goalLabel: "8 drops",
  },
  {
    id: "cache",
    name: "Star Cache",
    blurb: "Grab the star and hold it to bank points.",
    rules: "The star drops when you drop. First to 80.",
    goalLabel: "80 star",
  },
  {
    id: "vault",
    name: "Vault Crack",
    blurb: "Pour fire into the center vault.",
    rules: "Bullets that hit the safe count. First to 4200 damage.",
    goalLabel: "4200 dmg",
  },
  {
    id: "lock",
    name: "Zone Lock",
    blurb: "Stand in the lock rings to fill your meter.",
    rules: "Two zones. First to 100. Fight for the circles.",
    goalLabel: "100 lock",
  },
  {
    id: "last",
    name: "Last Light",
    blurb: "One life. Last operator standing.",
    rules: "No respawns. Outlast the pit before the clock dies.",
    goalLabel: "last up",
  },
];

const STOCK_LOOK: Record<OperatorId, Omit<SkinDef, "id" | "operator" | "name" | "blurb" | "source">> = {
  alpha: { main: 0xf4fff8, trim: 0x3ee0c5, dark: 0x14362f, glow: 0x3ee0c5, extra: "none" },
  dread: { main: 0xc5cad3, trim: 0xff3d6e, dark: 0x1a1d24, glow: 0xff2248, extra: "none" },
  vesper: { main: 0xe7f3ff, trim: 0x6eb6ff, dark: 0x14283d, glow: 0x7ec8ff, extra: "none" },
  havoc: { main: 0xffd7a8, trim: 0xffb020, dark: 0x3a2208, glow: 0xff8a00, extra: "none" },
  kestrel: { main: 0xfff6e4, trim: 0xf0d48a, dark: 0x3a3120, glow: 0xffe08a, extra: "none" },
  wraith: { main: 0xd8c8f4, trim: 0xc084fc, dark: 0x1a1028, glow: 0xd8b4fe, extra: "none" },
  pyre: { main: 0xffc7a8, trim: 0xff6a2a, dark: 0x2a120c, glow: 0xff4a1a, extra: "none" },
  barrage: { main: 0xe7d3a4, trim: 0xf59e0b, dark: 0x2a2112, glow: 0xffc14d, extra: "none" },
  cipher: { main: 0xd7fbff, trim: 0x22d3ee, dark: 0x0c242c, glow: 0x67e8f9, extra: "none" },
  outlaw: { main: 0xf0d0d4, trim: 0xf43f5e, dark: 0x2a1218, glow: 0xfb7185, extra: "none" },
};

export const SKINS: SkinDef[] = [
  skin("stock", "alpha", "Issue", "Factory colors. The frame you ship with.", "free"),
  skin("volt", "alpha", "Volt", "Live-wire trim and a visor that never blinks.", "road", { extra: "visor", main: 0xf3fff8, trim: 0x39ff9a, dark: 0x063028, glow: 0x39ff9a }),
  skin("noir", "alpha", "Noir", "Matte night shell, gold filament, a short cape.", "coins", { cost: 180, extra: "cape", main: 0x2a3142, trim: 0xf0d48a, dark: 0x10141c, glow: 0xf0d48a }),
  skin("stock", "dread", "Issue", "Siege gray and a warning stripe.", "free"),
  skin("ember", "dread", "Ember", "Kiln plating and a horned helm.", "road", { extra: "horns", main: 0x4a3028, trim: 0xff6a2a, dark: 0x1a0d0a, glow: 0xff4a1a }),
  skin("ironclad", "dread", "Ironclad", "Parade armor with a crown of bolts.", "gems", { cost: 12, extra: "crown", main: 0xd5dbe6, trim: 0x9fd4ff, dark: 0x243044, glow: 0x7ec8ff }),
  skin("stock", "vesper", "Issue", "Storm white and arc rings.", "free"),
  skin("aurora", "vesper", "Aurora", "Ribbon cape and a polar glow.", "road", { extra: "cape", main: 0xf4e9ff, trim: 0xd56bff, dark: 0x2a1840, glow: 0xe38bff }),
  skin("glacier", "vesper", "Glacier", "Ice plate and a crystal crown.", "coins", { cost: 220, extra: "crown", main: 0xe7fbff, trim: 0x9aefff, dark: 0x12343c, glow: 0xb8f6ff }),
  skin("stock", "havoc", "Issue", "Ring leather and furnace fists.", "free"),
  skin("magma", "havoc", "Magma", "Cracked stone and a horned brow.", "road", { extra: "horns", main: 0x5a2a22, trim: 0xff5a2a, dark: 0x1c0c08, glow: 0xff3a10 }),
  skin("dune", "havoc", "Dune", "Sun-bleached wraps and a desert cape.", "gems", { cost: 10, extra: "cape", main: 0xf0d2a0, trim: 0xc47a3a, dark: 0x4a3018, glow: 0xffb020 }),
  skin("stock", "kestrel", "Issue", "Range coat and a halo sight.", "free"),
  skin("halo", "kestrel", "Halo", "Procession white and taller wings.", "road", { extra: "wings", main: 0xfffaf0, trim: 0xfff1b0, dark: 0x4a4030, glow: 0xfff3c4 }),
  skin("nightwing", "kestrel", "Nightwing", "Dusk feathers and a violet visor.", "coins", { cost: 260, extra: "visor", main: 0x2c2850, trim: 0xb9a6ff, dark: 0x141228, glow: 0xc8b6ff }),
  skin("stock", "wraith", "Issue", "Bare frame and a sensor slit.", "free"),
  skin("veil", "wraith", "Veil", "A longer hood and a lit visor.", "road", { extra: "visor", main: 0x1c1630, trim: 0xe9d5ff, dark: 0x0c0814, glow: 0xe9d5ff }),
  skin("phantom", "wraith", "Phantom", "Black drape and silver horns.", "coins", { cost: 200, extra: "cape", main: 0x16141c, trim: 0xd4d4d8, dark: 0x09090b, glow: 0xe4e4e7 }),
  skin("stock", "pyre", "Issue", "Kiln orange and a furnace chest.", "free"),
  skin("cinder", "pyre", "Cinder", "Cracked plate and a horned brow.", "road", { extra: "horns", main: 0x3a1812, trim: 0xff5a1a, dark: 0x140806, glow: 0xff3a00 }),
  skin("kiln", "pyre", "Kiln", "White heat and a crown of sparks.", "gems", { cost: 12, extra: "crown", main: 0xfff1e6, trim: 0xffb020, dark: 0x4a2414, glow: 0xffe08a }),
  skin("stock", "barrage", "Issue", "Brass pod and a dusty coat.", "free"),
  skin("salvo", "barrage", "Salvo", "Parade brass and a bolt crown.", "road", { extra: "crown", main: 0xf3e2b0, trim: 0xffc14d, dark: 0x3a2a10, glow: 0xffd36a }),
  skin("brass", "barrage", "Brass", "Dark shell, gold trim, a short cape.", "coins", { cost: 240, extra: "cape", main: 0x3a3428, trim: 0xf0d48a, dark: 0x16130e, glow: 0xf0d48a }),
  skin("stock", "cipher", "Issue", "Signal white and a single ring.", "free"),
  skin("nullhex", "cipher", "Null Hex", "Ice plate and a taller crown.", "road", { extra: "crown", main: 0xe7fbff, trim: 0x67e8f9, dark: 0x0c3038, glow: 0xa5f3fc }),
  skin("static", "cipher", "Static", "Night glass and a violet visor.", "gems", { cost: 14, extra: "visor", main: 0x1a2240, trim: 0xa5b4fc, dark: 0x0c1020, glow: 0xc4b5fd }),
  skin("stock", "outlaw", "Issue", "Duster red and a hat brim.", "free"),
  skin("dust", "outlaw", "Dust", "Trail wings on a sun-bleached coat.", "road", { extra: "wings", main: 0xf6e7c8, trim: 0xf43f5e, dark: 0x4a3020, glow: 0xfb7185 }),
  skin("rouge", "outlaw", "Rouge", "Black duster and a gold visor.", "coins", { cost: 280, extra: "visor", main: 0x241418, trim: 0xf0d48a, dark: 0x10080a, glow: 0xf0d48a }),
];

export const ROAD: RoadNode[] = [
  { trophies: 8, title: "Coin pouch", reward: { kind: "coins", amount: 50 } },
  { trophies: 16, title: "Gem chip", reward: { kind: "gems", amount: 4 } },
  { trophies: 28, title: "Volt", reward: { kind: "skin", operator: "alpha", skin: "volt" } },
  { trophies: 40, title: "Dread", reward: { kind: "operator", id: "dread" } },
  { trophies: 55, title: "Coin crate", reward: { kind: "coins", amount: 90 } },
  { trophies: 75, title: "Ember", reward: { kind: "skin", operator: "dread", skin: "ember" } },
  { trophies: 95, title: "Vesper", reward: { kind: "operator", id: "vesper" } },
  { trophies: 120, title: "Gem cluster", reward: { kind: "gems", amount: 8 } },
  { trophies: 145, title: "Aurora", reward: { kind: "skin", operator: "vesper", skin: "aurora" } },
  { trophies: 175, title: "Havoc", reward: { kind: "operator", id: "havoc" } },
  { trophies: 210, title: "Coin vault", reward: { kind: "coins", amount: 160 } },
  { trophies: 250, title: "Magma", reward: { kind: "skin", operator: "havoc", skin: "magma" } },
  { trophies: 290, title: "Kestrel", reward: { kind: "operator", id: "kestrel" } },
  { trophies: 340, title: "Gem cache", reward: { kind: "gems", amount: 15 } },
  { trophies: 400, title: "Halo", reward: { kind: "skin", operator: "kestrel", skin: "halo" } },
  { trophies: 48, title: "Wraith", reward: { kind: "operator", id: "wraith" } },
  { trophies: 110, title: "Veil", reward: { kind: "skin", operator: "wraith", skin: "veil" } },
  { trophies: 165, title: "Pyre", reward: { kind: "operator", id: "pyre" } },
  { trophies: 230, title: "Cinder", reward: { kind: "skin", operator: "pyre", skin: "cinder" } },
  { trophies: 275, title: "Barrage", reward: { kind: "operator", id: "barrage" } },
  { trophies: 360, title: "Salvo", reward: { kind: "skin", operator: "barrage", skin: "salvo" } },
  { trophies: 445, title: "Cipher", reward: { kind: "operator", id: "cipher" } },
  { trophies: 530, title: "Null Hex", reward: { kind: "skin", operator: "cipher", skin: "nullhex" } },
  { trophies: 620, title: "Outlaw", reward: { kind: "operator", id: "outlaw" } },
  { trophies: 720, title: "Dust", reward: { kind: "skin", operator: "outlaw", skin: "dust" } },
  { trophies: 470, title: "Jackpot", reward: { kind: "coins", amount: 300 } },
];

export type OperatorSheet = {
  health: number;
  speed: number;
  damage: number;
  range: number;
  utility: number;
  lines: string[];
};

export const SHEETS: Record<OperatorId, OperatorSheet> = {
  alpha: {
    health: 3,
    speed: 5,
    damage: 3,
    range: 3,
    utility: 4,
    lines: ["4,300 HP · walk 7.15", "Overdrive · 2.5s. Fire rate and reload spike. Rounds pierce."],
  },
  dread: {
    health: 5,
    speed: 1,
    damage: 2,
    range: 2,
    utility: 4,
    lines: ["6,400 HP · walk 5.15 · widest frame", "Pod Storm · 7 homing missiles, 240 each, 1.55 blast."],
  },
  vesper: {
    health: 2,
    speed: 4,
    damage: 3,
    range: 3,
    utility: 4,
    lines: ["3,900 HP · walk 6.85", "Storm Cell · 3.35 slow field, 720 burn, lasts 2.8s."],
  },
  havoc: {
    health: 4,
    speed: 3,
    damage: 4,
    range: 1,
    utility: 3,
    lines: ["5,200 HP · walk 6.35 · melee swing", "Shockwave · 940 damage and a hard knock inside 4.5."],
  },
  kestrel: {
    health: 1,
    speed: 3,
    damage: 5,
    range: 5,
    utility: 5,
    lines: ["3,400 HP · walk 6.55 · slim frame", "Judgment · one 1,700 rail. Ignores walls and bodies."],
  },
  wraith: {
    health: 2,
    speed: 5,
    damage: 4,
    range: 1,
    utility: 5,
    lines: [
      "3,600 HP · hitbox 0.50 · melee claws, fastest walk at 7.55",
      "Close cut · about 2 meters, quicker than Havoc.",
      "Veil Step · blinks 4.4 forward, or 2.2 if the lane is blocked.",
      "Sprint ×1.45 for 1.5s · 0.35s of cover the moment you blink.",
    ],
  },
  pyre: {
    health: 3,
    speed: 2,
    damage: 4,
    range: 2,
    utility: 3,
    lines: [
      "4,700 HP · walk 6.15 · throws a fire flask",
      "The flask arcs and pops for a 2.2 blast.",
      "Cinder Field · 2.55 radius burn placed 2.4 ahead of the barrel.",
      "1,100 burn rating for 2.5s. Anyone standing in it is slowed.",
    ],
  },
  barrage: {
    health: 5,
    speed: 2,
    damage: 3,
    range: 3,
    utility: 4,
    lines: [
      "5,800 HP · walk 5.45 · lobs a heavy pod",
      "Slow arc, big landing. Super is still the five-rocket salvo.",
      "Salvo · five homing rockets at 320 each, travel speed 14.",
      "1.85 blast on impact. The rockets steer toward living bodies.",
    ],
  },
  cipher: {
    health: 2,
    speed: 4,
    damage: 3,
    range: 4,
    utility: 5,
    lines: [
      "4,000 HP · walk 6.70 · throws a signal orb",
      "The landing splash slows whoever it catches.",
      "Null Well · 3.9 radius, held for 3.3s, low tick damage.",
      "The well refreshes a slow. It is for locking a lane, not deleting it.",
    ],
  },
  outlaw: {
    health: 3,
    speed: 4,
    damage: 4,
    range: 4,
    utility: 4,
    lines: [
      "4,100 HP · walk 6.90 · throws a fan of knives",
      "Three knives, they hit in flight and stick on walls.",
      "Fanfire · five piercing rails at 390, fired in a hip spread.",
      "Those rails ignore bodies and walls. They die out after a short flight.",
    ],
  },
};

export function operatorSheet(id: OperatorId): OperatorSheet {
  return SHEETS[id];
}

export function roadTrack(): RoadNode[] {
  return [...ROAD].sort((a, b) => a.trophies - b.trophies);
}

export function operatorUnlockAt(id: OperatorId): number | null {
  const node = ROAD.find((n) => n.reward.kind === "operator" && n.reward.id === id);
  return node ? node.trophies : null;
}

export function operatorById(id: OperatorId): OperatorDef {
  return OPERATORS.find((o) => o.id === id) ?? OPERATORS[0]!;
}

export function gunById(id: GunId): GunDef {
  return GUNS.find((g) => g.id === id) ?? GUNS[0]!;
}

export function mapById(id: MapId): MapDef {
  return MAPS.find((m) => m.id === id) ?? MAPS[0]!;
}

export function modeById(id: ModeId): ModeDef {
  return MODES.find((m) => m.id === id) ?? MODES[0]!;
}

export function modeTime(mode: ModeId): number {
  if (mode === "last") return 50;
  if (mode === "scrap") return 70;
  return 75;
}

export function modeGoal(mode: ModeId): number {
  if (mode === "scrap") return KILL_GOAL;
  if (mode === "cache") return 80;
  if (mode === "vault") return 4200;
  if (mode === "lock") return 100;
  return 1;
}

export function skinsFor(operator: OperatorId): SkinDef[] {
  return SKINS.filter((s) => s.operator === operator);
}

export function skinById(operator: OperatorId, id: SkinId): SkinDef {
  return skinsFor(operator).find((s) => s.id === id) ?? skinsFor(operator)[0]!;
}

export function skinKey(operator: OperatorId, id: SkinId): string {
  return `${operator}:${id}`;
}

export function rewardBlurb(reward: Reward): string {
  if (reward.kind === "coins") return `${reward.amount} coins`;
  if (reward.kind === "gems") return `${reward.amount} gems`;
  if (reward.kind === "operator") return operatorById(reward.id).name;
  return skinById(reward.operator, reward.skin).name;
}

export function placeReward(place: number): { trophies: number; coins: number; gems: number } {
  if (place === 1) return { trophies: 10, coins: 32, gems: 1 };
  if (place === 2) return { trophies: 6, coins: 20, gems: 0 };
  if (place === 3) return { trophies: 3, coins: 12, gems: 0 };
  return { trophies: 1, coins: 8, gems: 0 };
}

export function wallsFor(map: MapId): Wall[] {
  const h = 1.65;
  if (map === "yard") {
    return [
      box(-1.35, 1.35, -1.35, 1.35, h),
      box(-8.2, -4.8, -8.2, -5.1, h),
      box(4.8, 8.2, -8.2, -5.1, h),
      box(-8.2, -4.8, 5.1, 8.2, h),
      box(4.8, 8.2, 5.1, 8.2, h),
      box(-2.4, 2.4, -6.5, -4.7, h),
      box(-2.4, 2.4, 4.7, 6.5, h),
    ];
  }
  if (map === "reactor") {
    const pillars: Wall[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const cx = Math.cos(a) * 7.1;
      const cz = Math.sin(a) * 7.1;
      pillars.push(box(cx - 0.75, cx + 0.75, cz - 0.75, cz + 0.75, h));
    }
    return pillars;
  }
  if (map === "frost") {
    return [
      box(-7.8, -3.4, -2.7, -2.0, h),
      box(3.4, 7.8, 2.0, 2.7, h),
      box(-2.7, -2.0, 3.4, 7.8, h),
      box(2.0, 2.7, -7.8, -3.4, h),
      box(-1.4, 1.4, -7.2, -5.7, h),
      box(-1.4, 1.4, 5.7, 7.2, h),
    ];
  }
  if (map === "foundry") {
    return [
      box(-8.8, -7.0, -6.4, -2.2, h),
      box(7.0, 8.8, 2.2, 6.4, h),
      box(-4.0, -2.4, -1.15, 1.15, h),
      box(2.4, 4.0, -1.15, 1.15, h),
      box(-6.4, -3.4, 5.4, 7.0, h),
      box(3.4, 6.4, -7.0, -5.4, h),
    ];
  }
  return [
    box(-4.3, -2.55, -11, -1.15, h),
    box(-4.3, -2.55, 1.15, 11, h),
    box(2.55, 4.3, -11, -1.15, h),
    box(2.55, 4.3, 1.15, 11, h),
    box(-11.2, -6.4, -1.15, 1.15, h),
    box(6.4, 11.2, -1.15, 1.15, h),
  ];
}

export function spawnsFor(map: MapId): { x: number; z: number }[] {
  if (map === "cargo") {
    return [
      { x: 0, z: 11.2 },
      { x: -11, z: 0 },
      { x: 11, z: 0 },
      { x: 0, z: -11.2 },
    ];
  }
  if (map === "reactor") {
    return [
      { x: 0, z: 11.1 },
      { x: 10.2, z: -4.2 },
      { x: -10.2, z: -4.2 },
      { x: 0, z: -11.1 },
    ];
  }
  if (map === "frost") {
    return [
      { x: 0, z: 11.2 },
      { x: -10.4, z: 0 },
      { x: 10.4, z: 0 },
      { x: 0, z: -11.2 },
    ];
  }
  if (map === "foundry") {
    return [
      { x: 0, z: 10.8 },
      { x: -10.8, z: 0 },
      { x: 10.8, z: 0 },
      { x: 0, z: -10.8 },
    ];
  }
  return [
    { x: 0, z: 10.4 },
    { x: -10, z: -8.6 },
    { x: 10, z: -8.6 },
    { x: 0, z: -10.4 },
  ];
}

function box(minX: number, maxX: number, minZ: number, maxZ: number, h: number): Wall {
  return { minX, maxX, minZ, maxZ, h };
}

function skin(
  id: SkinId,
  operator: OperatorId,
  name: string,
  blurb: string,
  source: "free" | "road" | "coins" | "gems",
  opts?: { cost?: number; extra?: SkinExtra; main?: number; trim?: number; dark?: number; glow?: number },
): SkinDef {
  const base = STOCK_LOOK[operator];
  const src: SkinSource =
    source === "coins"
      ? { kind: "coins", cost: opts?.cost ?? 200 }
      : source === "gems"
        ? { kind: "gems", cost: opts?.cost ?? 10 }
        : source === "road"
          ? { kind: "road" }
          : { kind: "free" };
  return {
    id,
    operator,
    name,
    blurb,
    main: opts?.main ?? base.main,
    trim: opts?.trim ?? base.trim,
    dark: opts?.dark ?? base.dark,
    glow: opts?.glow ?? base.glow,
    extra: opts?.extra ?? base.extra,
    source: src,
  };
}
