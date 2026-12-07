import { useEffect, useRef, useState } from "react";
import { Pause, Zap } from "lucide-react";
import { getAudio } from "@/game/audio";
import { createBus, type ControlBus, type HudSnapshot } from "@/game/types";
import { operatorById } from "@/game/content";
import { getSession } from "@/game/net";
import { usePit } from "@/game/store";

const BAR: Record<string, string> = {
  alpha: "bg-op-alpha",
  dread: "bg-op-dread",
  vesper: "bg-op-vesper",
  havoc: "bg-op-havoc",
  kestrel: "bg-op-kestrel",
  wraith: "bg-op-wraith",
  pyre: "bg-op-pyre",
  barrage: "bg-op-barrage",
  cipher: "bg-op-cipher",
  outlaw: "bg-op-outlaw",
};

export function MatchView() {
  const hostRef = useRef<HTMLDivElement>(null);
  const busRef = useRef<ControlBus>(createBus());
  const operatorId = usePit((s) => s.operatorId);
  const username = usePit((s) => s.username);
  const club = usePit((s) => s.club);
  const mapId = usePit((s) => s.mapId);
  const modeId = usePit((s) => s.modeId);
  const skinId = usePit((s) => s.skinId);
  const muted = usePit((s) => s.muted);
  const shake = usePit((s) => s.shake);
  const finish = usePit((s) => s.finish);
  const lobby = usePit((s) => s.lobby);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [paused, setPaused] = useState(false);
  const [hurt, setHurt] = useState(false);

  useEffect(() => {
    busRef.current.muted = muted;
    busRef.current.shake = shake;
  }, [muted, shake]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const bus = busRef.current;
    bus.paused = false;
    let stop = () => {};
    let dead = false;
    const qa = new URLSearchParams(window.location.search).has("qa");
    void import("@/game/engine").then((mod) => {
      if (dead) return;
      const session = getSession();
      stop = mod.mountMatch(host, {
        operator: operatorId,
        gun: operatorById(operatorId).gun,
        map: session?.role === "guest" ? session.map : mapId,
        mode: session?.role === "guest" ? session.mode : modeId,
        skin: skinId,
        seat: session?.role === "guest" ? 1 : 0,
        roster: session?.roster ?? undefined,
        alias: club ? `${club.tag} ${username}` : username,
        bus,
        qa,
        onHud: setHud,
        onEnd: (result) => {
          if (!bus.muted) {
            if (result.won) getAudio().win();
            else getAudio().lose();
          }
          finish(result);
        },
      });
    });
    return () => {
      dead = true;
      stop();
    };
  }, [operatorId, mapId, modeId, skinId, username, club, finish]);

  useEffect(() => {
    if (!hud || hud.hurtTick === 0) return;
    setHurt(true);
    const id = window.setTimeout(() => setHurt(false), 160);
    return () => window.clearTimeout(id);
  }, [hud?.hurtTick]);

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    busRef.current.paused = next;
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-bg touch-none">
      <div ref={hostRef} className="absolute inset-0" />
      <div className={`pointer-events-none absolute inset-0 z-10 ${hurt ? "hurt-vignette" : ""}`} />

      {hud && (
        <div className="pointer-events-none absolute inset-0 z-20">
          <div className="flex items-start justify-between gap-2 p-3">
            <button
              type="button"
              aria-label="Pause"
              className="pointer-events-auto grid size-11 place-items-center rounded-full border border-white/15 bg-black/45 text-fg backdrop-blur"
              onClick={togglePause}
            >
              <Pause className="size-5" />
            </button>
            <div className="hud-chip min-w-28 px-4 py-2 text-center">
              <p className="font-display text-3xl leading-none text-fg">{formatTime(hud.time)}</p>
              <p className="text-xs text-muted">
                {hud.kills} drops · {hud.deaths} down
              </p>
            </div>
            <div className="hud-chip w-40 space-y-1 p-2">
              {hud.enemies.map((enemy) => (
                <div key={enemy.id}>
                  <div className="flex justify-between text-xs text-muted">
                    <span>{enemy.name}</span>
                    <span>{enemy.alive ? "" : "out"}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-border">
                    <div
                      className={`h-full ${BAR[enemy.operator]}`}
                      style={{ width: `${enemy.alive ? (enemy.hp / enemy.maxHp) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute top-20 left-3 max-w-56 space-y-1">
            {hud.feed.map((line, i) => (
              <p key={`${line}-${i}`} className="bg-bg/70 px-2 py-1 text-xs text-fg">
                {line}
              </p>
            ))}
          </div>

          <div className="absolute inset-x-0 bottom-44 flex flex-col items-center gap-2 px-3 md:bottom-8">
            <div className="w-64">
              <div className="mb-1 flex justify-between text-[11px] text-fg/80">
                <span>Health</span>
                <span>{Math.ceil(hud.hp)}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }} />
              </div>
            </div>
            <div className="flex gap-1.5">
              {Array.from({ length: hud.maxAmmo }, (_, i) => {
                const full = i < hud.ammo;
                const partial = i === hud.ammo;
                return (
                  <span key={i} className="relative size-3.5 rounded-full bg-white/15">
                    <span
                      className="absolute inset-0 rounded-full bg-accent"
                      style={{
                        opacity: full ? 1 : partial ? hud.reload : 0,
                      }}
                    />
                  </span>
                );
              })}
            </div>
          </div>

          {hud.phase === "countdown" && (
            <div className="absolute inset-0 grid place-items-center">
              <p className="fight-call font-display text-6xl tracking-wide text-white">
                {hud.countdown < 0.55 ? "FIGHT" : Math.ceil(hud.countdown)}
              </p>
            </div>
          )}
        </div>
      )}

      <FloatZone
        side="left"
        onChange={(x, y, active) => {
          busRef.current.moveX = active ? x : 0;
          busRef.current.moveZ = active ? y : 0;
        }}
      />
      <SuperButton
        ready={!!hud && hud.super >= 100}
        charge={hud ? hud.super : 0}
        onFire={() => {
          busRef.current.superEdge = true;
        }}
      />
      <FloatZone
        side="right"
        onChange={(x, y, active) => {
          busRef.current.aimStick = active;
          busRef.current.aimX = active ? x : 0;
          busRef.current.aimZ = active ? y : 0;
        }}
      />

      {paused && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-bg/80 p-6">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#121826]/95 p-5 backdrop-blur">
            <h2 className="font-display text-3xl tracking-wide">Paused</h2>
            <p className="mt-1 text-sm text-muted">The match is held.</p>
            <div className="mt-4 grid gap-2">
              <button type="button" className="min-h-12 rounded-full bg-primary font-display text-lg tracking-wide text-primary-fg" onClick={togglePause}>
                Resume
              </button>
              <button type="button" className="min-h-12 rounded-full border border-white/15 font-display tracking-wide" onClick={lobby}>
                Leave match
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const MAX_STICK = 64;

function FloatZone({
  side,
  onChange,
}: {
  side: "left" | "right";
  onChange: (x: number, y: number, active: boolean) => void;
}) {
  const zone = useRef<HTMLDivElement>(null);
  const base = useRef<{ x: number; y: number } | null>(null);
  const [visual, setVisual] = useState({ on: false, x: 0, y: 0, kx: 0, ky: 0 });

  const apply = (clientX: number, clientY: number, active: boolean) => {
    const el = zone.current;
    if (!el || !active) {
      base.current = null;
      setVisual((v) => ({ ...v, on: false, kx: 0, ky: 0 }));
      onChange(0, 0, false);
      return;
    }
    const rect = el.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    if (!base.current) base.current = { x: px, y: py };
    let ox = base.current.x;
    let oy = base.current.y;
    let dx = px - ox;
    let dy = py - oy;
    const len = Math.hypot(dx, dy);
    if (len > MAX_STICK) {
      ox = px - (dx / len) * MAX_STICK;
      oy = py - (dy / len) * MAX_STICK;
      base.current = { x: ox, y: oy };
      dx = px - ox;
      dy = py - oy;
    }
    const mag = Math.hypot(dx, dy);
    setVisual({ on: true, x: ox, y: oy, kx: dx, ky: dy });
    if (mag < 10) onChange(0, 0, true);
    else onChange(dx / MAX_STICK, dy / MAX_STICK, true);
  };

  return (
    <div
      ref={zone}
      className={`absolute bottom-0 z-30 h-[48%] w-[46%] touch-none ${side === "left" ? "left-0" : "right-0"}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        apply(e.clientX, e.clientY, true);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) apply(e.clientX, e.clientY, true);
      }}
      onPointerUp={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        apply(0, 0, false);
      }}
      onPointerCancel={() => apply(0, 0, false)}
    >
      <div
        className={`stick-base ${side === "right" ? "stick-attack" : ""} ${visual.on ? "" : side === "left" ? "stick-rest-left" : "stick-rest-right"}`}
        style={
          visual.on
            ? { left: visual.x, top: visual.y }
            : side === "left"
              ? { left: 78, bottom: 36, top: "auto" }
              : { right: 78, bottom: 36, left: "auto", top: "auto" }
        }
      >
        <span
          className={`stick-knob ${side === "right" ? "stick-knob-attack" : ""}`}
          style={{ transform: `translate(${visual.on ? visual.kx : 0}px, ${visual.on ? visual.ky : 0}px)` }}
        />
      </div>
    </div>
  );
}

function SuperButton({ ready, charge, onFire }: { ready: boolean; charge: number; onFire: () => void }) {
  return (
    <button
      type="button"
      aria-label="Super"
      className={`super-btn absolute bottom-36 right-[42%] z-40 sm:right-[7.5rem] ${ready ? "super-ready" : ""}`}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onFire();
      }}
    >
      <span
        className="super-ring"
        style={{ background: `conic-gradient(var(--color-amber) ${Math.max(0, Math.min(100, charge))}%, transparent 0)` }}
      />
      <span className={`super-core ${ready ? "bg-amber text-amber-fg" : "bg-bg/80 text-amber"}`}>
        <Zap className="size-7" />
      </span>
    </button>
  );
}

function formatTime(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
