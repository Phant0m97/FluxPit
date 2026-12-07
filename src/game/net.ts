import { OPERATORS } from "@/game/content";
import { P2PRoom } from "@/lib/multiplayer/p2p";
import type { Bullet, Fighter, MatchState } from "@/game/sim";
import type { ClubCard, GunId, MapId, ModeId, OperatorId, PlayerInput } from "@/game/types";

export type Loadout = {
  operator: OperatorId;
  gun: GunId;
  name: string;
  trophies?: number;
  club?: ClubCard | null;
};

export type Snap = {
  phase: MatchState["phase"];
  countdown: number;
  timeLeft: number;
  starX: number;
  starZ: number;
  starHolder: number;
  vaultHp: number;
  scores: number[];
  hazardOn: boolean;
  fighters: Pick<Fighter, "x" | "z" | "yaw" | "hp" | "alive" | "ammo" | "super" | "kills" | "deaths" | "buff" | "invuln">[];
  bullets: Pick<Bullet, "on" | "x" | "z" | "kind" | "owner">[];
};

type Session = {
  role: "host" | "guest";
  room: P2PRoom;
  code: string;
  status: "wait" | "live" | "error";
  note: string;
  self: Loadout;
  map: MapId;
  mode: ModeId;
  roster: Loadout[] | null;
  remote: PlayerInput;
  snap: Snap | null;
};

const idle: PlayerInput = {
  moveX: 0,
  moveZ: 0,
  aimX: 0,
  aimZ: 0,
  aimMode: "idle",
  fire: false,
  super: false,
};

let onMeet: ((peer: Loadout) => void) | null = null;

export function setMeetHandler(fn: ((peer: Loadout) => void) | null) {
  onMeet = fn;
}

let session: Session | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const fn of listeners) fn();
}

export function getSession() {
  return session;
}

export function subscribeSession(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function closeSession() {
  session?.room.close();
  session = null;
  emit();
}

export function hostRoom(self: Loadout, map: MapId, mode: ModeId, onStart: () => void) {
  closeSession();
  const code = Math.random().toString(36).slice(2, 6).toUpperCase();
  open(code, "host", self, map, mode, onStart);
  return code;
}

export function joinRoom(code: string, self: Loadout, onStart: () => void) {
  closeSession();
  open(code.trim().toUpperCase(), "guest", self, "yard", "scrap", onStart);
}

function open(code: string, role: "host" | "guest", self: Loadout, map: MapId, mode: ModeId, onStart: () => void) {
  const room = new P2PRoom({
    room: `flux-${code}`,
    selfId: crypto.randomUUID(),
    name: self.name,
    onConnected: () => {
      if (!session) return;
      session.note = role === "host" ? "Waiting for a friend" : "Looking for the room";
      emit();
    },
    onPeersChanged: (peers) => {
      const live = peers.some((p) => p.connectionState === "connected");
      if (!session || !live) return;
      room.send({ t: "hello", loadout: self });
      session.note = "Connected";
      emit();
    },
    onMessage: (_from, data) => {
      if (!session || !data || typeof data !== "object") return;
      const msg = data as { t?: string; loadout?: Loadout; roster?: Loadout[]; map?: MapId; mode?: ModeId; input?: PlayerInput; snap?: Snap };
      if (msg.t === "hello" && msg.loadout) {
        onMeet?.(msg.loadout);
        if (session.role === "host" && !session.roster) {
          const roster = buildRoster(self, msg.loadout);
          session.roster = roster;
          session.status = "live";
          room.send({ t: "start", roster, map, mode });
          onStart();
          emit();
        }
      }
      if (msg.t === "start" && msg.roster && session.role === "guest") {
        session.roster = msg.roster;
        session.map = msg.map ?? "yard";
        session.mode = msg.mode ?? "scrap";
        session.status = "live";
        onStart();
        emit();
      }
      if (msg.t === "in" && msg.input) session.remote = msg.input;
      if (msg.t === "snap" && msg.snap) session.snap = msg.snap;
    },
  });
  session = {
    role,
    room,
    code,
    status: "wait",
    note: "Connecting",
    self,
    map,
    mode,
    roster: null,
    remote: idle,
    snap: null,
  };
  emit();
  void room.join();
}

function buildRoster(host: Loadout, guest: Loadout): Loadout[] {
  const bots = OPERATORS.filter((op) => op.id !== host.operator && op.id !== guest.operator);
  return [
    host,
    guest,
    { operator: bots[0]!.id, gun: bots[0]!.gun, name: bots[0]!.name },
    { operator: bots[2]!.id, gun: bots[2]!.gun, name: bots[2]!.name },
  ];
}

export function pushInput(input: PlayerInput) {
  session?.room.broadcast({ t: "in", input });
}

export function pushSnap(snap: Snap) {
  session?.room.broadcast({ t: "snap", snap });
}

export function packSnap(state: MatchState): Snap {
  return {
    phase: state.phase,
    countdown: state.countdown,
    timeLeft: state.timeLeft,
    starX: state.starX,
    starZ: state.starZ,
    starHolder: state.starHolder,
    vaultHp: state.vaultHp,
    scores: [...state.scores],
    hazardOn: state.hazardOn,
    fighters: state.fighters.map((f) => ({
      x: f.x,
      z: f.z,
      yaw: f.yaw,
      hp: f.hp,
      alive: f.alive,
      ammo: f.ammo,
      super: f.super,
      kills: f.kills,
      deaths: f.deaths,
      buff: f.buff,
      invuln: f.invuln,
    })),
    bullets: state.bullets.filter((b) => b.on).map((b) => ({ on: true, x: b.x, z: b.z, kind: b.kind, owner: b.owner })),
  };
}

export function applySnap(state: MatchState, snap: Snap) {
  state.phase = snap.phase;
  state.countdown = snap.countdown;
  state.timeLeft = snap.timeLeft;
  state.starX = snap.starX;
  state.starZ = snap.starZ;
  state.starHolder = snap.starHolder;
  state.vaultHp = snap.vaultHp;
  state.hazardOn = snap.hazardOn;
  for (let i = 0; i < state.scores.length && i < snap.scores.length; i++) state.scores[i] = snap.scores[i]!;
  for (let i = 0; i < state.fighters.length && i < snap.fighters.length; i++) {
    Object.assign(state.fighters[i]!, snap.fighters[i]);
  }
  for (const b of state.bullets) b.on = false;
  snap.bullets.forEach((b, i) => {
    const slot = state.bullets[i];
    if (!slot) return;
    Object.assign(slot, b);
  });
}
