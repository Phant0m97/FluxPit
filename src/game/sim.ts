import {
  ARENA,
  LOCK_ZONES,
  MAPS,
  MAX_AMMO,
  OPERATORS,
  STAR_SPAWN,
  VAULT_HALF,
  gunById,
  modeGoal,
  modeTime,
  operatorById,
  spawnsFor,
  wallsFor,
} from "@/game/content";
import type { GunId, MapId, ModeId, OperatorId, PlayerInput } from "@/game/types";

export type SimEvent =
  | { t: "shoot"; id: number; gun: GunId; heavy: boolean }
  | { t: "hit"; x: number; z: number; dmg: number; victim: number; killer: number }
  | { t: "kill"; killer: number; victim: number }
  | { t: "super"; id: number; x: number; z: number; yaw: number; x0: number; z0: number }
  | { t: "arc"; x1: number; z1: number; x2: number; z2: number }
  | { t: "blast"; x: number; z: number }
  | { t: "slash"; x: number; z: number; yaw: number; reach: number }
  | { t: "shake"; a: number }
  | { t: "hurt" }
  | { t: "go" };

export type Fighter = {
  id: number;
  name: string;
  operator: OperatorId;
  gun: GunId;
  isPlayer: boolean;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  speed: number;
  radius: number;
  ammo: number;
  maxAmmo: number;
  reload: number;
  cd: number;
  super: number;
  buff: number;
  alive: boolean;
  respawn: number;
  invuln: number;
  flash: number;
  slow: number;
  kills: number;
  deaths: number;
  dealt: number;
};

export type Bullet = {
  on: boolean;
  x: number;
  z: number;
  vx: number;
  vz: number;
  dmg: number;
  ttl: number;
  owner: number;
  r: number;
  pierce: boolean;
  homing: boolean;
  blast: number;
  chain: number;
  kind: number;
  hit: number;
  lob: boolean;
  air: boolean;
  maxTtl: number;
};

export type Zone = {
  on: boolean;
  x: number;
  z: number;
  r: number;
  ttl: number;
  dps: number;
  owner: number;
  cool: number;
};

type Wall = { minX: number; maxX: number; minZ: number; maxZ: number };

export type MatchState = {
  fighters: Fighter[];
  bullets: Bullet[];
  zones: Zone[];
  walls: Wall[];
  spawns: { x: number; z: number }[];
  map: MapId;
  mode: ModeId;
  phase: "countdown" | "live" | "done";
  countdown: number;
  timeLeft: number;
  clock: number;
  hazardOn: boolean;
  hazardGlow: number;
  hazardArmed: boolean;
  goal: number;
  scores: number[];
  starX: number;
  starZ: number;
  starHolder: number;
  vaultHp: number;
  vaultMax: number;
};

export type Match = {
  state: MatchState;
  step: (input: PlayerInput, dt: number, rival?: PlayerInput) => SimEvent[];
};

const BULLETS = 72;
const ZONES = 4;

export function createMatch(opts: {
  operator: OperatorId;
  gun: GunId;
  map: MapId;
  mode?: ModeId;
  qa: boolean;
  seat?: number;
  alias?: string;
  roster?: { operator: OperatorId; gun: GunId; name: string }[];
}): Match {
  const map = opts.map;
  const mode = opts.mode ?? "scrap";
  const spawns = spawnsFor(map);
  const playerOp = operatorById(opts.operator);
  const seat = opts.seat ?? 0;
  const slots = opts.roster ?? [
    { operator: playerOp.id, gun: opts.gun, name: playerOp.name },
    ...pickBots(playerOp.id).map((op) => ({ operator: op.id, gun: op.gun, name: op.name })),
  ];
  const fighters: Fighter[] = slots.map((slot, i) => {
    const op = operatorById(slot.operator);
    const spawn = spawns[i] ?? spawns[0]!;
    return {
      id: i,
      name: opts.roster ? slot.name : i === seat && opts.alias ? opts.alias : slot.name,
      operator: op.id,
      gun: i === seat ? opts.gun : slot.gun,
      isPlayer: i === seat,
      x: spawn.x,
      z: spawn.z,
      yaw: Math.atan2(-spawn.x, -spawn.z || -1),
      hp: op.hp,
      maxHp: op.hp,
      speed: op.speed,
      radius: op.radius,
      ammo: MAX_AMMO,
      maxAmmo: MAX_AMMO,
      reload: 0,
      cd: 0,
      super: i === 0 ? 18 : 0,
      buff: 0,
      alive: true,
      respawn: 0,
      invuln: 0.4,
      flash: 0,
      slow: 0,
      kills: 0,
      deaths: 0,
      dealt: 0,
    };
  });

  const bullets: Bullet[] = Array.from({ length: BULLETS }, () => emptyBullet());
  const zones: Zone[] = Array.from({ length: ZONES }, () => ({
    on: false,
    x: 0,
    z: 0,
    r: 3,
    ttl: 0,
    dps: 0,
    owner: 0,
    cool: 0,
  }));

  const walls = wallsFor(map);
  if (mode === "vault") {
    walls.push({
      minX: -VAULT_HALF,
      maxX: VAULT_HALF,
      minZ: -VAULT_HALF,
      maxZ: VAULT_HALF,
      h: 1.7,
    });
  }

  const state: MatchState = {
    fighters,
    bullets,
    zones,
    walls,
    spawns,
    map,
    mode,
    phase: opts.qa ? "live" : "countdown",
    countdown: opts.qa ? 0 : 2.99,
    timeLeft: modeTime(mode),
    clock: 0,
    hazardOn: false,
    hazardGlow: 0,
    hazardArmed: true,
    goal: modeGoal(mode),
    scores: fighters.map(() => 0),
    starX: STAR_SPAWN.x,
    starZ: STAR_SPAWN.z,
    starHolder: -1,
    vaultHp: 9000,
    vaultMax: 9000,
  };

  return {
    state,
    step(input, dt, rival?: PlayerInput) {
      const events: SimEvent[] = [];
      const stepDt = Math.min(dt, 0.05);
      state.clock += stepDt;
      tickFighterTimers(state, stepDt);

      if (state.phase === "countdown") {
        state.countdown -= stepDt;
        aimFighter(state.fighters[0]!, input, state);
        if (rival) aimFighter(state.fighters[1]!, rival, state);
        if (state.countdown <= 0) {
          state.phase = "live";
          state.countdown = 0;
          events.push({ t: "go" });
        }
        return events;
      }
      if (state.phase === "done") return events;

      state.timeLeft -= stepDt;
      const inputs = state.fighters.map((f, i) => {
        if (i === 0) return input;
        if (i === 1 && rival) return rival;
        return botInput(state, f);
      });
      for (let i = 0; i < state.fighters.length; i++) {
        const f = state.fighters[i]!;
        const inp = inputs[i]!;
        if (!f.alive) continue;
        aimFighter(f, inp, state);
        moveFighter(state, f, inp, stepDt);
      }
      separate(state);
      for (let i = 0; i < state.fighters.length; i++) {
        const f = state.fighters[i]!;
        const inp = inputs[i]!;
        if (!f.alive) continue;
        reload(f, stepDt);
        if (inp.super) castSuper(state, f, events);
        if (inp.fire) shoot(state, f, events);
        f.cd = Math.max(0, f.cd - stepDt);
      }
      stepBullets(state, stepDt, events);
      stepZones(state, stepDt, events);
      stepHazard(state, events);
      stepObjective(state, stepDt);
      if (matchOver(state)) {
        state.phase = "done";
        state.timeLeft = Math.max(0, state.timeLeft);
      }
      return events;
    },
  };
}

export function mapAccent(id: MapId): number {
  return MAPS.find((m) => m.id === id)?.accent ?? 0x3ee0c5;
}

export function hazardEnabled(id: MapId): boolean {
  return MAPS.find((m) => m.id === id)?.hazard ?? false;
}

function emptyBullet(): Bullet {
  return {
    on: false,
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    dmg: 0,
    ttl: 0,
    owner: 0,
    r: 0.2,
    pierce: false,
    homing: false,
    blast: 0,
    chain: 0,
    kind: 0,
    hit: 0,
    lob: false,
    air: false,
    maxTtl: 0,
  };
}

function tickFighterTimers(state: MatchState, dt: number) {
  for (const f of state.fighters) {
    f.flash = Math.max(0, f.flash - dt);
    f.slow = Math.max(0, f.slow - dt);
    f.buff = Math.max(0, f.buff - dt);
    f.invuln = Math.max(0, f.invuln - dt);
    if (!f.alive) {
      if (state.mode === "last") continue;
      f.respawn -= dt;
      if (f.respawn <= 0) respawn(state, f);
    }
  }
}

function respawn(state: MatchState, f: Fighter) {
  let best = state.spawns[0]!;
  let score = -1;
  for (const s of state.spawns) {
    let min = 999;
    for (const o of state.fighters) {
      if (o.id === f.id || !o.alive) continue;
      min = Math.min(min, Math.hypot(o.x - s.x, o.z - s.z));
    }
    if (min > score) {
      score = min;
      best = s;
    }
  }
  f.x = best.x;
  f.z = best.z;
  f.yaw = Math.atan2(-best.x, -best.z || -1);
  f.hp = f.maxHp;
  f.alive = true;
  f.invuln = 1.05;
  f.ammo = f.maxAmmo;
  f.cd = 0.25;
  f.reload = 0;
}

function aimFighter(f: Fighter, input: PlayerInput, state: MatchState) {
  if (input.aimMode === "point") {
    const dx = input.aimX - f.x;
    const dz = input.aimZ - f.z;
    if (dx * dx + dz * dz > 0.04) f.yaw = Math.atan2(dx, dz);
  } else if (input.aimMode === "auto") {
    let best: Fighter | null = null;
    let bestD = 1e9;
    for (const o of state.fighters) {
      if (!o.alive || o.id === f.id) continue;
      const dist = Math.hypot(o.x - f.x, o.z - f.z);
      if (dist < bestD) {
        bestD = dist;
        best = o;
      }
    }
    if (best) f.yaw = Math.atan2(best.x - f.x, best.z - f.z);
  } else if (input.aimMode === "dir") {
    if (input.aimX * input.aimX + input.aimZ * input.aimZ > 0.01) {
      f.yaw = Math.atan2(input.aimX, input.aimZ);
    }
  }
  if (!f.isPlayer) return;
  const gun = gunById(f.gun);
  const style = operatorById(f.operator).attack;
  const range = style === "melee" ? 2.6 : style === "throw" ? 10 : gun.speed * gun.ttl;
  let best: Fighter | null = null;
  let bestAbs = 0.3;
  for (const o of state.fighters) {
    if (!o.alive || o.id === f.id) continue;
    const dx = o.x - f.x;
    const dz = o.z - f.z;
    const dist = Math.hypot(dx, dz);
    if (dist > range) continue;
    const ang = Math.atan2(dx, dz);
    const diff = Math.atan2(Math.sin(ang - f.yaw), Math.cos(ang - f.yaw));
    const ad = Math.abs(diff);
    if (ad < bestAbs && !segmentHitsWall(f.x, f.z, o.x, o.z, state.walls)) {
      bestAbs = ad;
      best = o;
    }
  }
  if (!best) return;
  const tx = Math.atan2(best.x - f.x, best.z - f.z);
  const diff = Math.atan2(Math.sin(tx - f.yaw), Math.cos(tx - f.yaw));
  f.yaw += diff * 0.2;
}

function moveFighter(state: MatchState, f: Fighter, input: PlayerInput, dt: number) {
  let mx = input.moveX;
  let mz = input.moveZ;
  const len = Math.hypot(mx, mz);
  if (len > 1) {
    mx /= len;
    mz /= len;
  }
  const sprint = f.buff > 0 && f.operator === "wraith" ? 1.45 : 1;
  const spd = f.speed * (f.slow > 0 ? 0.52 : 1) * sprint;
  const dx = mx * spd * dt;
  const dz = mz * spd * dt;
  const nx = f.x + dx;
  if (!blocked(state, nx, f.z, f.radius)) f.x = nx;
  const nz = f.z + dz;
  if (!blocked(state, f.x, nz, f.radius)) f.z = nz;
  f.x = clamp(f.x, -ARENA + f.radius, ARENA - f.radius);
  f.z = clamp(f.z, -ARENA + f.radius, ARENA - f.radius);
}

function separate(state: MatchState) {
  const list = state.fighters;
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]!;
      const b = list[j]!;
      if (!a.alive || !b.alive) continue;
      let dx = b.x - a.x;
      let dz = b.z - a.z;
      const dist = Math.hypot(dx, dz) || 0.0001;
      const need = a.radius + b.radius;
      if (dist >= need) continue;
      const push = (need - dist) / 2;
      dx /= dist;
      dz /= dist;
      a.x -= dx * push;
      a.z -= dz * push;
      b.x += dx * push;
      b.z += dz * push;
    }
  }
}

function reload(f: Fighter, dt: number) {
  if (f.ammo >= f.maxAmmo) {
    f.reload = 0;
    return;
  }
  f.reload += dt;
  const gun = gunById(f.gun);
  const need = gun.reload * (f.buff > 0 && f.operator === "alpha" ? 0.42 : 1);
  if (f.reload >= need) {
    f.reload -= need;
    f.ammo = Math.min(f.maxAmmo, f.ammo + 1);
  }
}

function shoot(state: MatchState, f: Fighter, events: SimEvent[]) {
  if (f.cd > 0 || f.ammo < 1 || state.phase !== "live") return;
  const gun = gunById(f.gun);
  const style = operatorById(f.operator).attack;
  f.ammo -= 1;
  f.cd = gun.cooldown * (f.buff > 0 && f.operator === "alpha" ? 0.4 : 1);
  if (style === "melee") {
    swing(state, f, gun.damage * (f.operator === "havoc" ? 2.1 : 1.15), events);
    return;
  }
  if (style === "throw") {
    lob(state, f, events);
    return;
  }
  const pierce = gun.pierce || (f.buff > 0 && f.operator === "alpha");
  for (let i = 0; i < gun.pellets; i++) {
    const spread = (hash(state.clock * 17 + f.id * 3 + i) - 0.5) * gun.spread;
    const yaw = f.yaw + spread;
    spawnBullet(state, {
      x: f.x + Math.sin(yaw) * (f.radius + 0.35),
      z: f.z + Math.cos(yaw) * (f.radius + 0.35),
      vx: Math.sin(yaw) * gun.speed,
      vz: Math.cos(yaw) * gun.speed,
      dmg: gun.damage,
      ttl: gun.ttl,
      owner: f.id,
      r: gun.radius,
      pierce,
      homing: false,
      blast: 0,
      chain: gun.chain,
      kind: gun.pellets > 1 ? 1 : pierce ? 2 : 0,
    });
  }
  events.push({ t: "shoot", id: f.id, gun: f.gun, heavy: gun.damage > 700 || gun.pellets > 1 });
}

function swing(state: MatchState, f: Fighter, dmg: number, events: SimEvent[]) {
  const reach = f.operator === "wraith" ? 2.05 : 2.75;
  const arc = f.operator === "wraith" ? 0.7 : 1.1;
  events.push({ t: "slash", x: f.x, z: f.z, yaw: f.yaw, reach });
  events.push({ t: "shoot", id: f.id, gun: f.gun, heavy: true });
  for (const o of state.fighters) {
    if (o.id === f.id || !o.alive) continue;
    const dx = o.x - f.x;
    const dz = o.z - f.z;
    const dist = Math.hypot(dx, dz);
    if (dist > reach + o.radius) continue;
    const ang = Math.atan2(dx, dz);
    const diff = Math.atan2(Math.sin(ang - f.yaw), Math.cos(ang - f.yaw));
    if (Math.abs(diff) > arc) continue;
    if (segmentHitsWall(f.x, f.z, o.x, o.z, state.walls)) continue;
    hurt(state, o, dmg, dx, dz, f.operator === "havoc" ? 4.2 : 1.4, f.id, events);
  }
}

function lob(state: MatchState, f: Fighter, events: SimEvent[]) {
  const gun = gunById(f.gun);
  const fan = f.operator === "outlaw" ? 3 : 1;
  const air = f.operator !== "outlaw";
  for (let i = 0; i < fan; i++) {
    const yaw = f.yaw + (i - (fan - 1) / 2) * 0.22;
    const speed = f.operator === "barrage" ? 11 : f.operator === "outlaw" ? 18 : 13;
    const ttl = f.operator === "outlaw" ? 0.7 : 0.95;
    spawnBullet(state, {
      x: f.x + Math.sin(yaw) * (f.radius + 0.3),
      z: f.z + Math.cos(yaw) * (f.radius + 0.3),
      vx: Math.sin(yaw) * speed,
      vz: Math.cos(yaw) * speed,
      dmg: f.operator === "outlaw" ? gun.damage * 0.7 : gun.damage * 1.35,
      ttl,
      owner: f.id,
      r: f.operator === "outlaw" ? 0.16 : 0.28,
      pierce: false,
      homing: false,
      blast: f.operator === "outlaw" ? 0 : f.operator === "barrage" ? 2.5 : f.operator === "cipher" ? 1.7 : 2.15,
      chain: 0,
      kind: 4,
      lob: true,
      air,
      maxTtl: ttl,
    });
  }
  events.push({ t: "shoot", id: f.id, gun: f.gun, heavy: true });
}

function castSuper(state: MatchState, f: Fighter, events: SimEvent[]) {
  if (f.super < 100 || state.phase !== "live") return;
  const x0 = f.x;
  const z0 = f.z;
  const yaw0 = f.yaw;
  f.super = 0;
  events.push({ t: "shake", a: f.isPlayer ? 0.75 : 0.4 });
  try {
  if (f.operator === "alpha") {
    f.buff = 2.5;
    return;
  }
  if (f.operator === "dread") {
    for (let i = 0; i < 7; i++) {
      const yaw = f.yaw + (i - 3) * 0.16;
      spawnBullet(state, {
        x: f.x + Math.sin(yaw) * 0.9,
        z: f.z + Math.cos(yaw) * 0.9,
        vx: Math.sin(yaw) * 15,
        vz: Math.cos(yaw) * 15,
        dmg: 240,
        ttl: 1.35,
        owner: f.id,
        r: 0.28,
        pierce: false,
        homing: true,
        blast: 1.55,
        chain: 0,
        kind: 3,
      });
    }
    return;
  }
  if (f.operator === "vesper") {
    const z = allocZone(state);
    if (!z) return;
    z.on = true;
    z.x = clamp(f.x + Math.sin(f.yaw) * 3.4, -ARENA + 1, ARENA - 1);
    z.z = clamp(f.z + Math.cos(f.yaw) * 3.4, -ARENA + 1, ARENA - 1);
    z.r = 3.35;
    z.ttl = 2.8;
    z.dps = 720;
    z.owner = f.id;
    z.cool = 0.05;
    return;
  }
  if (f.operator === "havoc") {
    events.push({ t: "blast", x: f.x, z: f.z });
    for (const o of state.fighters) {
      if (o.id === f.id || !o.alive) continue;
      const dx = o.x - f.x;
      const dz = o.z - f.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 4.5 + o.radius) hurt(state, o, 940, dx, dz, 7.5, f.id, events);
    }
    return;
  }
  if (f.operator === "wraith") {
    const step = (dist: number) => {
      const nx = clamp(f.x + Math.sin(f.yaw) * dist, -ARENA + f.radius, ARENA - f.radius);
      const nz = clamp(f.z + Math.cos(f.yaw) * dist, -ARENA + f.radius, ARENA - f.radius);
      if (!blocked(state, nx, nz, f.radius)) {
        f.x = nx;
        f.z = nz;
        return true;
      }
      return false;
    };
    if (!step(4.4)) step(2.2);
    f.buff = 1.5;
    f.invuln = Math.max(f.invuln, 0.35);
    events.push({ t: "blast", x: f.x, z: f.z });
    return;
  }
  if (f.operator === "pyre") {
    const z = allocZone(state);
    if (!z) return;
    z.on = true;
    z.x = clamp(f.x + Math.sin(f.yaw) * 2.4, -ARENA + 1, ARENA - 1);
    z.z = clamp(f.z + Math.cos(f.yaw) * 2.4, -ARENA + 1, ARENA - 1);
    z.r = 2.55;
    z.ttl = 2.5;
    z.dps = 1100;
    z.owner = f.id;
    z.cool = 0.05;
    return;
  }
  if (f.operator === "barrage") {
    for (let i = 0; i < 5; i++) {
      const yaw = f.yaw + (i - 2) * 0.22;
      spawnBullet(state, {
        x: f.x + Math.sin(yaw) * 0.9,
        z: f.z + Math.cos(yaw) * 0.9,
        vx: Math.sin(yaw) * 14,
        vz: Math.cos(yaw) * 14,
        dmg: 320,
        ttl: 1.4,
        owner: f.id,
        r: 0.3,
        pierce: false,
        homing: true,
        blast: 1.85,
        chain: 0,
        kind: 3,
      });
    }
    return;
  }
  if (f.operator === "cipher") {
    const z = allocZone(state);
    if (!z) return;
    z.on = true;
    z.x = clamp(f.x + Math.sin(f.yaw) * 3.2, -ARENA + 1, ARENA - 1);
    z.z = clamp(f.z + Math.cos(f.yaw) * 3.2, -ARENA + 1, ARENA - 1);
    z.r = 3.9;
    z.ttl = 3.3;
    z.dps = 260;
    z.owner = f.id;
    z.cool = 0.05;
    return;
  }
  if (f.operator === "outlaw") {
    for (let i = 0; i < 5; i++) {
      const yaw = f.yaw + (i - 2) * 0.2;
      spawnBullet(state, {
        x: f.x + Math.sin(yaw) * 0.8,
        z: f.z + Math.cos(yaw) * 0.8,
        vx: Math.sin(yaw) * 36,
        vz: Math.cos(yaw) * 36,
        dmg: 390,
        ttl: 0.55,
        owner: f.id,
        r: 0.2,
        pierce: true,
        homing: false,
        blast: 0,
        chain: 0,
        kind: 2,
      });
    }
    return;
  }
  spawnBullet(state, {
    x: f.x + Math.sin(f.yaw) * 0.9,
    z: f.z + Math.cos(f.yaw) * 0.9,
    vx: Math.sin(f.yaw) * 48,
    vz: Math.cos(f.yaw) * 48,
    dmg: 1700,
    ttl: 0.62,
    owner: f.id,
    r: 0.42,
    pierce: true,
    homing: false,
    blast: 0,
    chain: 0,
    kind: 2,
  });
  } finally {
    events.push({ t: "super", id: f.id, x: f.x, z: f.z, yaw: yaw0, x0, z0 });
  }
}

function stepBullets(state: MatchState, dt: number, events: SimEvent[]) {
  for (const b of state.bullets) {
    if (!b.on) continue;
    if (b.homing) steerHoming(state, b, dt);
    b.ttl -= dt;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    if (b.ttl <= 0 || Math.abs(b.x) > ARENA || Math.abs(b.z) > ARENA) {
      detonate(state, b, events);
      b.on = false;
      continue;
    }
    if (b.air && b.ttl > b.maxTtl * 0.28) continue;
    if (hitVault(state, b, events)) {
      if (!b.pierce) {
        detonate(state, b, events);
        b.on = false;
        continue;
      }
    }
    if (!b.pierce && pointInWalls(b.x, b.z, state.walls)) {
      detonate(state, b, events);
      b.on = false;
      continue;
    }
    for (const f of state.fighters) {
      if (!b.on || !f.alive || f.id === b.owner) continue;
      if ((b.hit & (1 << f.id)) !== 0) continue;
      const dist = Math.hypot(f.x - b.x, f.z - b.z);
      if (dist > f.radius + b.r) continue;
      b.hit |= 1 << f.id;
      hurt(state, f, b.dmg, b.vx, b.vz, gunById(state.fighters[b.owner]?.gun ?? "pulse").knock, b.owner, events);
      if (b.chain > 0) chainFrom(state, f, b, events);
      if (!b.pierce) {
        detonate(state, b, events);
        b.on = false;
        break;
      }
    }
  }
}

function steerHoming(state: MatchState, b: Bullet, dt: number) {
  let tx = 0;
  let tz = 0;
  let best = 1e9;
  let found = false;
  for (const f of state.fighters) {
    if (!f.alive || f.id === b.owner) continue;
    const d = (f.x - b.x) ** 2 + (f.z - b.z) ** 2;
    if (d < best) {
      best = d;
      tx = f.x;
      tz = f.z;
      found = true;
    }
  }
  if (!found) return;
  const sp = Math.hypot(b.vx, b.vz) || 1;
  let dx = tx - b.x;
  let dz = tz - b.z;
  const l = Math.hypot(dx, dz) || 1;
  dx /= l;
  dz /= l;
  const k = Math.min(1, 5 * dt);
  b.vx += (dx * sp - b.vx) * k;
  b.vz += (dz * sp - b.vz) * k;
  const n = Math.hypot(b.vx, b.vz) || 1;
  b.vx = (b.vx / n) * sp;
  b.vz = (b.vz / n) * sp;
}

function chainFrom(state: MatchState, from: Fighter, b: Bullet, events: SimEvent[]) {
  let hops = b.chain;
  let x = from.x;
  let z = from.z;
  let mask = b.hit;
  while (hops > 0) {
    let next: Fighter | null = null;
    let nd = 3.7;
    for (const f of state.fighters) {
      if (!f.alive || f.id === b.owner || (mask & (1 << f.id)) !== 0) continue;
      const d = Math.hypot(f.x - x, f.z - z);
      if (d < nd) {
        nd = d;
        next = f;
      }
    }
    if (!next) break;
    events.push({ t: "arc", x1: x, z1: z, x2: next.x, z2: next.z });
    hurt(state, next, b.dmg * 0.55, next.x - x, next.z - z, 0.3, b.owner, events);
    mask |= 1 << next.id;
    x = next.x;
    z = next.z;
    hops--;
  }
  b.hit = mask;
}

function detonate(state: MatchState, b: Bullet, events: SimEvent[]) {
  if (b.blast <= 0) return;
  events.push({ t: "blast", x: b.x, z: b.z });
  for (const f of state.fighters) {
    if (!f.alive || f.id === b.owner) continue;
    if ((b.hit & (1 << f.id)) !== 0) continue;
    const dx = f.x - b.x;
    const dz = f.z - b.z;
    if (Math.hypot(dx, dz) < b.blast + f.radius) {
      hurt(state, f, b.dmg * 0.7, dx, dz, 2.4, b.owner, events);
      if (state.fighters[b.owner]?.operator === "cipher") f.slow = 0.85;
    }
  }
}

function stepZones(state: MatchState, dt: number, events: SimEvent[]) {
  for (const z of state.zones) {
    if (!z.on) continue;
    z.ttl -= dt;
    z.cool -= dt;
    if (z.ttl <= 0) {
      z.on = false;
      continue;
    }
    if (z.cool > 0) continue;
    z.cool = 0.25;
    for (const f of state.fighters) {
      if (!f.alive || f.id === z.owner) continue;
      if (Math.hypot(f.x - z.x, f.z - z.z) < z.r + f.radius * 0.4) {
        f.slow = 0.28;
        hurt(state, f, z.dps * 0.25, f.x - z.x, f.z - z.z, 0.15, z.owner, events);
      }
    }
  }
}

function stepHazard(state: MatchState, events: SimEvent[]) {
  if (!hazardEnabled(state.map) || state.phase !== "live") {
    state.hazardOn = false;
    state.hazardGlow = 0;
    return;
  }
  const cycle = 4.4;
  const t = state.clock % cycle;
  state.hazardGlow = t / cycle;
  const on = t > cycle - 0.45;
  state.hazardOn = on;
  if (!on) {
    state.hazardArmed = true;
    return;
  }
  if (!state.hazardArmed) return;
  state.hazardArmed = false;
  events.push({ t: "blast", x: 0, z: 0 });
  events.push({ t: "shake", a: 0.45 });
  for (const f of state.fighters) {
    if (!f.alive) continue;
    if (Math.hypot(f.x, f.z) < 3.35 + f.radius) {
      hurt(state, f, 820, f.x, f.z, 3.2, -1, events);
    }
  }
}

function hurt(
  state: MatchState,
  victim: Fighter,
  dmg: number,
  kx: number,
  kz: number,
  knock: number,
  killer: number,
  events: SimEvent[],
) {
  if (!victim.alive || victim.invuln > 0) return;
  const amount = Math.max(1, dmg);
  victim.hp -= amount;
  victim.flash = 0.1;
  const atk = killer >= 0 ? state.fighters[killer] : undefined;
  if (atk && atk.id !== victim.id) {
    atk.super = Math.min(100, atk.super + amount * 0.052);
    atk.dealt += amount;
  }
  victim.super = Math.min(100, victim.super + amount * 0.03);
  if (knock > 0) {
    const len = Math.hypot(kx, kz) || 1;
    victim.x = clamp(victim.x + (kx / len) * knock * 0.16, -ARENA + victim.radius, ARENA - victim.radius);
    victim.z = clamp(victim.z + (kz / len) * knock * 0.16, -ARENA + victim.radius, ARENA - victim.radius);
  }
  events.push({
    t: "hit",
    x: victim.x,
    z: victim.z,
    dmg: Math.round(amount),
    victim: victim.id,
    killer,
  });
  if (victim.isPlayer) events.push({ t: "hurt" });
  if (victim.hp > 0) return;
  victim.hp = 0;
  victim.alive = false;
  victim.respawn = 2.25;
  victim.deaths += 1;
  if (state.mode === "cache" && state.starHolder === victim.id) {
    state.starHolder = -1;
    state.starX = victim.x;
    state.starZ = victim.z;
  }
  if (atk && atk.id !== victim.id) atk.kills += 1;
  events.push({ t: "kill", killer, victim: victim.id });
  events.push({ t: "shake", a: victim.isPlayer || atk?.isPlayer ? 0.8 : 0.35 });
}

function hitVault(state: MatchState, b: Bullet, events: SimEvent[]): boolean {
  if (state.mode !== "vault") return false;
  const bit = 1 << 8;
  if ((b.hit & bit) !== 0) return false;
  if (Math.hypot(b.x, b.z) > VAULT_HALF + b.r) return false;
  b.hit |= bit;
  const owner = state.fighters[b.owner];
  if (owner) state.scores[owner.id] = (state.scores[owner.id] ?? 0) + b.dmg;
  state.vaultHp -= b.dmg;
  events.push({
    t: "hit",
    x: b.x,
    z: b.z,
    dmg: Math.round(b.dmg),
    victim: -1,
    killer: b.owner,
  });
  return true;
}

function stepObjective(state: MatchState, dt: number) {
  if (state.mode === "cache") {
    if (state.starHolder >= 0) {
      const holder = state.fighters[state.starHolder];
      if (!holder?.alive) {
        state.starHolder = -1;
      } else {
        state.starX = holder.x;
        state.starZ = holder.z;
        state.scores[holder.id] = (state.scores[holder.id] ?? 0) + 7.5 * dt;
      }
    }
    if (state.starHolder < 0) {
      for (const f of state.fighters) {
        if (!f.alive) continue;
        if (Math.hypot(f.x - state.starX, f.z - state.starZ) < f.radius + 0.7) {
          state.starHolder = f.id;
          break;
        }
      }
    }
    return;
  }
  if (state.mode !== "lock") return;
  for (const f of state.fighters) {
    if (!f.alive) continue;
    for (const zone of LOCK_ZONES) {
      if (Math.hypot(f.x - zone.x, f.z - zone.z) < zone.r) {
        state.scores[f.id] = (state.scores[f.id] ?? 0) + 9 * dt;
      }
    }
  }
}

function matchOver(state: MatchState): boolean {
  if (state.timeLeft <= 0) return true;
  if (state.mode === "scrap") return state.fighters.some((f) => f.kills >= state.goal);
  if (state.mode === "last") return state.fighters.filter((f) => f.alive).length <= 1;
  return state.scores.some((s) => s >= state.goal);
}

function pickBots(playerId: OperatorId) {
  const rest = OPERATORS.filter((o) => o.id !== playerId);
  const n = rest.length;
  return [0, Math.floor(n / 3), Math.floor((2 * n) / 3)].map((i) => rest[i]!);
}

function botInput(state: MatchState, f: Fighter): PlayerInput {
  const idle: PlayerInput = {
    moveX: 0,
    moveZ: 0,
    aimX: 0,
    aimZ: 0,
    aimMode: "idle",
    fire: false,
    super: false,
  };
  if (!f.alive) return idle;
  let target: Fighter | null = null;
  let best = 1e9;
  for (const o of state.fighters) {
    if (!o.alive || o.id === f.id) continue;
    const d = (o.x - f.x) ** 2 + (o.z - f.z) ** 2;
    if (d < best) {
      best = d;
      target = o;
    }
  }
  if (!target) return idle;
  const dx = target.x - f.x;
  const dz = target.z - f.z;
  const dist = Math.hypot(dx, dz) || 1;
  const los = !segmentHitsWall(f.x, f.z, target.x, target.z, state.walls);
  const flee = f.hp < f.maxHp * 0.28;
  let mx = dx / dist;
  let mz = dz / dist;
  if (flee) {
    mx = -mx;
    mz = -mz;
  } else if (dist < 3.1 && operatorById(f.operator).attack !== "melee" && f.gun !== "shredder") {
    mx = -dz / dist;
    mz = dx / dist;
  }
  for (const o of state.fighters) {
    if (o.id === f.id || !o.alive) continue;
    const sx = f.x - o.x;
    const sz = f.z - o.z;
    const sd = Math.hypot(sx, sz);
    if (sd > 0.001 && sd < 1.8) {
      mx += (sx / sd) * 0.85;
      mz += (sz / sd) * 0.85;
    }
  }
  const n = Math.hypot(mx, mz) || 1;
  const err = (hash(state.clock * 9 + f.id * 13) - 0.5) * 0.42;
  const yaw = Math.atan2(dx, dz) + err;
  const gun = gunById(f.gun);
  const style = operatorById(f.operator).attack;
  const range = style === "melee" ? 2.5 : style === "throw" ? 9.5 : gun.speed * gun.ttl * 0.92;
  const fire = los && dist < range && !flee && f.ammo >= 1 && hash(state.clock * 5 + f.id) > 0.18;
  const sup = f.super >= 100 && dist < (f.operator === "havoc" ? 4.2 : 9) && (los || f.operator === "havoc");
  return {
    moveX: mx / n,
    moveZ: mz / n,
    aimX: Math.sin(yaw),
    aimZ: Math.cos(yaw),
    aimMode: "dir",
    fire,
    super: sup,
  };
}

function spawnBullet(state: MatchState, src: Omit<Bullet, "on" | "hit" | "lob" | "air" | "maxTtl"> & Partial<Pick<Bullet, "lob" | "air" | "maxTtl">>) {
  const b = state.bullets.find((item) => !item.on);
  if (!b) return;
  Object.assign(b, src, {
    on: true,
    hit: 0,
    lob: src.lob ?? false,
    air: src.air ?? false,
    maxTtl: src.maxTtl ?? src.ttl,
  });
}

function allocZone(state: MatchState): Zone | undefined {
  return state.zones.find((z) => !z.on);
}

function blocked(state: MatchState, x: number, z: number, r: number): boolean {
  if (Math.abs(x) > ARENA - r || Math.abs(z) > ARENA - r) return true;
  return pointNearWall(x, z, r, state.walls);
}

function pointNearWall(x: number, z: number, r: number, walls: Wall[]): boolean {
  for (const w of walls) {
    const cx = clamp(x, w.minX, w.maxX);
    const cz = clamp(z, w.minZ, w.maxZ);
    const dx = x - cx;
    const dz = z - cz;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

function pointInWalls(x: number, z: number, walls: Wall[]): boolean {
  for (const w of walls) {
    if (x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ) return true;
  }
  return false;
}

function segmentHitsWall(x1: number, z1: number, x2: number, z2: number, walls: Wall[]): boolean {
  for (let i = 1; i <= 8; i++) {
    const t = i / 8;
    if (pointInWalls(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, walls)) return true;
  }
  return false;
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}
