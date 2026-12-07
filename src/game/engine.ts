import * as THREE from "three";
import { ARENA, gunById, operatorById } from "@/game/content";
import { getAudio } from "@/game/audio";
import { disposeTree, makeCharacter } from "@/game/meshes";
import { buildArena } from "@/game/scenery";
import { createMatch, hazardEnabled, mapAccent, type Bullet, type MatchState } from "@/game/sim";
import { applySnap, getSession, packSnap, pushInput, pushSnap, type Loadout } from "@/game/net";
import type { ControlBus, GunId, HudSnapshot, MapId, MatchResult, ModeId, OperatorId, SkinId } from "@/game/types";

type Floater = { el: HTMLDivElement; x: number; y: number; z: number; life: number };

const SUPER_HEX: Record<OperatorId, number> = {
  alpha: 0x3ee0c5,
  dread: 0xff3d6e,
  vesper: 0x6eb6ff,
  havoc: 0xffb020,
  kestrel: 0xf0d48a,
  wraith: 0xc084fc,
  pyre: 0xff6a2a,
  barrage: 0xf59e0b,
  cipher: 0x22d3ee,
  outlaw: 0xf43f5e,
};

const PARTS = 140;

export function mountMatch(
  host: HTMLElement,
  opts: {
    operator: OperatorId;
    gun: GunId;
    map: MapId;
    mode?: ModeId;
    skin: SkinId;
    seat?: number;
    roster?: Loadout[];
    alias?: string;
    bus: ControlBus;
    qa: boolean;
    onHud: (hud: HudSnapshot) => void;
    onEnd: (result: MatchResult) => void;
  },
): () => void {
  const audio = getAudio();
  const match = createMatch({
    operator: opts.operator,
    gun: opts.gun,
    map: opts.map,
    mode: opts.mode,
    qa: opts.qa,
    seat: opts.seat ?? 0,
    roster: opts.roster,
    alias: opts.alias,
  });
  const accent = mapAccent(opts.map);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setClearColor(0x07080d, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  renderer.domElement.className = "h-full w-full touch-none";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080d);
  scene.fog = new THREE.Fog(0x07080d, 26, 54);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);

  scene.add(new THREE.HemisphereLight(0xb7c4e6, 0x141018, 0.95));
  const sun = new THREE.DirectionalLight(0xfff1e2, 1.35);
  sun.position.set(8, 18, 10);
  scene.add(sun);
  const fill = new THREE.PointLight(accent, 6, 28);
  fill.position.set(0, 4, 0);
  scene.add(fill);

  scene.add(buildArena(opts.map, { vault: opts.mode === "vault" }));

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(ARENA - 0.15, ARENA + 0.05, 64),
    new THREE.MeshBasicMaterial({ color: accent, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  scene.add(ring);

  let hazardMesh: THREE.Mesh | null = null;
  if (hazardEnabled(opts.map)) {
    hazardMesh = new THREE.Mesh(
      new THREE.CircleGeometry(3.35, 40),
      new THREE.MeshBasicMaterial({ color: 0xff3d6e, transparent: true, opacity: 0.18, depthWrite: false }),
    );
    hazardMesh.rotation.x = -Math.PI / 2;
    hazardMesh.position.y = 0.06;
    scene.add(hazardMesh);
  }

  const zones: THREE.Mesh[] = [];
  const zoneRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const mesh = new THREE.Mesh(
      new THREE.CircleGeometry(1, 28),
      new THREE.MeshBasicMaterial({ color: 0x6eb6ff, transparent: true, opacity: 0.28, depthWrite: false }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.07;
    mesh.visible = false;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.07, 6, 32),
      new THREE.MeshBasicMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    mesh.add(ring);
    scene.add(mesh);
    zones.push(mesh);
    zoneRings.push(ring);
  }

  type Pulse = { mesh: THREE.Mesh; life: number; max: number; grow: number };
  const pulses: Pulse[] = Array.from({ length: 16 }, () => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.07, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, life: 0, max: 1, grow: 2 };
  });

  type Streak = { line: THREE.Line; life: number; max: number };
  const streaks: Streak[] = Array.from({ length: 12 }, () => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    const line = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 }),
    );
    line.frustumCulled = false;
    line.visible = false;
    scene.add(line);
    return { line, life: 0, max: 1 };
  });

  const auras = match.state.fighters.map(() => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.05, 6, 24),
      new THREE.MeshBasicMaterial({ color: 0x3ee0c5, transparent: true, opacity: 0.85, depthWrite: false }),
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });

  const bulletGeo = new THREE.SphereGeometry(0.18, 10, 8);
  const bulletMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const bullets = new THREE.InstancedMesh(bulletGeo, bulletMat, 72);
  bullets.count = 0;
  bullets.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(72 * 3), 3);
  scene.add(bullets);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const bodies = match.state.fighters.map((f) => {
    const group = makeCharacter(f.operator, f.gun, f.isPlayer ? opts.skin : "stock");
    if (f.isPlayer) {
      const marker = new THREE.Mesh(
        new THREE.TorusGeometry(0.78, 0.045, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0x3ee0c5 }),
      );
      marker.rotation.x = Math.PI / 2;
      marker.position.y = 0.06;
      group.add(marker);
    }
    scene.add(group);
    const light = new THREE.PointLight(group.userData.glow as number, 2.4, 6);
    light.position.y = 1.4;
    group.add(light);
    const mats: THREE.MeshStandardMaterial[] = [];
    group.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (mesh.material instanceof THREE.MeshStandardMaterial) mats.push(mesh.material);
    });
    return { group, mats, light };
  });

  const positions = new Float32Array(PARTS * 3);
  const colors = new Float32Array(PARTS * 3);
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pgeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const points = new THREE.Points(
    pgeo,
    new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, depthWrite: false }),
  );
  scene.add(points);
  const sparks = Array.from({ length: PARTS }, () => ({
    x: 0,
    y: -8,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
    max: 1,
    r: 1,
    g: 1,
    b: 1,
  }));

  const floatLayer = document.createElement("div");
  floatLayer.className = "pointer-events-none absolute inset-0 overflow-hidden";
  host.appendChild(floatLayer);
  const plates = match.state.fighters.map((f) => {
    const el = document.createElement("div");
    el.className = `head-plate${f.isPlayer ? " head-plate-me" : ""}`;
    el.innerHTML = `<p class="head-name"></p><div class="head-track"><span class="head-fill"></span></div>`;
    floatLayer.appendChild(el);
    const name = el.querySelector(".head-name") as HTMLElement;
    const fill = el.querySelector(".head-fill") as HTMLElement;
    name.textContent = f.name;
    const hex = (f.isPlayer ? 0x3ee07a : SUPER_HEX[f.operator]).toString(16).padStart(6, "0");
    fill.style.background = `#${hex}`;
    return { el, fill, name };
  });
  const floaters: Floater[] = Array.from({ length: 14 }, () => {
    const el = document.createElement("div");
    el.className = "absolute font-display text-lg text-primary";
    el.style.display = "none";
    floatLayer.appendChild(el);
    return { el, x: 0, y: 1.4, z: 0, life: 0 };
  });

  const arcs: { a: THREE.Vector3; b: THREE.Vector3; life: number }[] = [];
  const arcMat = new THREE.LineBasicMaterial({ color: 0x9fd4ff });
  const arcGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const arcLines = Array.from({ length: 8 }, () => {
    const line = new THREE.Line(arcGeo.clone(), arcMat);
    line.visible = false;
    scene.add(line);
    return line;
  });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const look = new THREE.Vector3();
  const projectV = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const camPos = new THREE.Vector3(0, 16, 12);

  const realKeys = new Set<string>();
  const injected = new Set<string>();
  const mouse = { cx: 0, cy: 0, down: false, inside: false };
  let fireLatch = false;
  let speed = 0;
  let hurtTick = 0;
  let ended = false;
  let endTimer = 0;
  let hudAcc = 0;
  let trauma = 0;
  let lastCount = -1;
  let hidden = false;
  const feed: string[] = [];
  const me = () => match.state.fighters.find((f) => f.isPlayer) ?? match.state.fighters[0]!;
  const prev = { x: me().x, z: me().z };

  const held = (code: string) => realKeys.has(code) || injected.has(code);

  const onKeyDown = (e: KeyboardEvent) => {
    realKeys.add(e.code);
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
    if (e.code === "KeyQ" || e.code === "KeyF") opts.bus.superEdge = true;
    if (e.code === "Escape") opts.bus.paused = !opts.bus.paused;
  };
  const onKeyUp = (e: KeyboardEvent) => realKeys.delete(e.code);
  const onBlur = () => realKeys.clear();
  const onVis = () => {
    hidden = document.hidden;
  };
  const onMove = (e: PointerEvent) => {
    mouse.cx = e.clientX;
    mouse.cy = e.clientY;
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.inside =
      e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as Node | null;
    if (!target || !renderer.domElement.contains(target)) return;
    mouse.down = true;
    fireLatch = true;
  };
  const onUp = () => {
    mouse.down = false;
  };
  const onContext = (e: Event) => e.preventDefault();

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  renderer.domElement.addEventListener("contextmenu", onContext);

  window.__controlsTest = {
    getYaw: () => me().yaw,
    getSpeed: () => speed,
    getPos: () => ({ x: me().x, z: me().z }),
    setKeys: (codes: string[]) => {
      injected.clear();
      for (const code of codes) injected.add(code);
    },
  };

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let raf = 0;
  let last = performance.now();
  let acc = 0;
  let disposed = false;

  const frame = (now: number) => {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    const raw = Math.min(0.05, (now - last) / 1000);
    last = now;
    const state = match.state;
    const player = me();
    const net = getSession();

    if (!opts.bus.paused && !hidden && state.phase !== "done") {
      const input = readInput(state);
      if (net?.role === "guest") {
        pushInput(input);
        if (net.snap) applySnap(state, net.snap);
        if (net.snap?.phase === "done") {
          endTimer += raw;
          if (!ended && endTimer > 0.45) {
            ended = true;
            opts.onEnd(buildResult(state));
          }
        }
      } else {
        acc += raw;
        let steps = 0;
        while (acc >= 1 / 60 && steps < 5) {
          const events = match.step(input, 1 / 60, net?.role === "host" ? net.remote : undefined);
          for (const event of events) handleEvent(event, state);
          acc -= 1 / 60;
          steps++;
        }
        if (net?.role === "host" && steps > 0) pushSnap(packSnap(state));
      }
    } else if (state.phase === "done") {
      endTimer += raw;
      if (!ended && endTimer > 0.65) {
        ended = true;
        opts.onEnd(buildResult(state));
      }
    }

    const dx = player.x - prev.x;
    const dz = player.z - prev.z;
    speed = Math.hypot(dx, dz) / Math.max(raw, 1 / 120);
    prev.x = player.x;
    prev.z = player.z;

    trauma = Math.max(0, trauma - raw * 1.6);
    const shake = opts.bus.shake ? trauma * trauma : 0;
    desired.set(player.x, 16.4, player.z + 12.2);
    const k = 1 - Math.exp(-8 * raw);
    camPos.lerp(desired, k);
    const sx = (hash(now * 0.01) - 0.5) * shake * 0.85;
    const sz = (hash(now * 0.013) - 0.5) * shake * 0.85;
    camera.position.set(camPos.x + sx, camPos.y, camPos.z + sz);
    look.set(player.x + sx * 0.4, 0.2, player.z + sz * 0.4);
    camera.lookAt(look);

    renderWorld(state, raw, now);
    audio.music(raw, state.phase === "live" && !opts.bus.paused, opts.bus.muted);
    hudAcc += raw;
    if (hudAcc > 0.08) {
      hudAcc = 0;
      opts.onHud(buildHud(state));
    }
  };
  raf = requestAnimationFrame(frame);
  opts.onHud(buildHud(match.state));

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    if (window.__controlsTest?.getPos === window.__controlsTest?.getPos) {
      delete window.__controlsTest;
    }
    renderer.dispose();
    disposeTree(scene);
    renderer.domElement.remove();
    floatLayer.remove();
  };

  function readInput(state: MatchState) {
    const bus = opts.bus;
    let moveX = 0;
    let moveZ = 0;
    if (held("KeyA") || held("ArrowLeft")) moveX -= 1;
    if (held("KeyD") || held("ArrowRight")) moveX += 1;
    if (held("KeyW") || held("ArrowUp")) moveZ -= 1;
    if (held("KeyS") || held("ArrowDown")) moveZ += 1;
    if (Math.hypot(bus.moveX, bus.moveZ) > 0.12) {
      moveX = bus.moveX;
      moveZ = bus.moveZ;
    }

    let aimMode: "dir" | "point" | "idle" | "auto" = "idle";
    let aimX = 0;
    let aimZ = 0;
    let fire = bus.fire || held("Space") || held("KeyJ") || fireLatch;
    fireLatch = false;
    if (bus.aimStick) {
      fire = true;
      if (Math.hypot(bus.aimX, bus.aimZ) > 0.2) {
        aimMode = "dir";
        aimX = bus.aimX;
        aimZ = bus.aimZ;
      } else {
        aimMode = "auto";
      }
    } else if (mouse.inside && !bus.aimStick) {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((mouse.cx - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((mouse.cy - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        aimMode = "point";
        aimX = hit.x;
        aimZ = hit.z;
      }
      if (mouse.down) fire = true;
    }

    const pads = navigator.getGamepads?.();
    const gp = pads ? pads[0] : null;
    if (gp) {
      const left = radial(gp.axes[0] ?? 0, gp.axes[1] ?? 0);
      if (left.mag > 0) {
        moveX = left.x;
        moveZ = left.y;
      }
      const right = radial(gp.axes[2] ?? 0, gp.axes[3] ?? 0);
      if (right.mag > 0) {
        aimMode = "dir";
        aimX = right.x;
        aimZ = right.y;
        fire = true;
      }
      if (gp.buttons[5]?.pressed || gp.buttons[7]?.pressed) bus.superEdge = true;
    }

    const wantSuper = bus.superEdge || held("KeyQ") || held("KeyF");
    bus.superEdge = false;
    if (state.phase !== "live") fire = false;
    return { moveX, moveZ, aimX, aimZ, aimMode, fire, super: wantSuper && state.phase === "live" };
  }

  function handleEvent(event: ReturnType<typeof match.step>[number], state: MatchState) {
    const muted = opts.bus.muted;
    if (event.t === "shoot" && event.id === 0 && !muted) audio.shoot(event.heavy);
    if (event.t === "hit") {
      burst(event.x, 1.1, event.z, event.killer === 0 ? 8 : 5, event.killer === 0 ? 0x3ee0c5 : 0xff3d6e);
      if (event.victim === 0 || event.killer === 0) floater(event.x, event.z, String(event.dmg));
      if (event.victim === 0 && !muted) audio.hit();
    }
    if (event.t === "kill") {
      const killer = state.fighters[event.killer];
      const victim = state.fighters[event.victim];
      if (killer && victim) {
        feed.unshift(`${killer.name} dropped ${victim.name}`);
        if (feed.length > 3) feed.pop();
      }
      if (victim) burst(victim.x, 1.2, victim.z, 18, 0xfff1ea);
      if (!muted && (event.killer === 0 || event.victim === 0)) audio.kill();
    }
    if (event.t === "super") {
      if (!muted) audio.super();
      playSuper(state, event);
    }
    if (event.t === "hurt") hurtTick += 1;
    if (event.t === "shake") trauma = Math.min(1, trauma + event.a);
    if (event.t === "blast") burst(event.x, 0.4, event.z, 16, 0xffb020);
    if (event.t === "arc") {
      arcs.push({
        a: new THREE.Vector3(event.x1, 1.1, event.z1),
        b: new THREE.Vector3(event.x2, 1.1, event.z2),
        life: 0.12,
      });
    }
    if (event.t === "slash") {
      const hex = SUPER_HEX[state.fighters[0] && event.reach > 2.4 ? "havoc" : "wraith"];
      for (let i = -2; i <= 2; i++) {
        const yaw = event.yaw + i * 0.22;
        streak(event.x + Math.sin(event.yaw) * 0.4, event.z + Math.cos(event.yaw) * 0.4, yaw, event.reach, hex, 0.18);
      }
      burst(event.x + Math.sin(event.yaw) * 1.1, 0.9, event.z + Math.cos(event.yaw) * 1.1, 10, hex);
    }
    if (event.t === "go" && !muted) audio.go();
  }

  function renderWorld(state: MatchState, dt: number, now: number) {
    const player = state.fighters[0]!;
    for (let i = 0; i < state.fighters.length; i++) {
      const f = state.fighters[i]!;
      const view = bodies[i]!;
      view.group.visible = f.alive;
      view.group.position.set(f.x, 0, f.z);
      view.group.rotation.y = f.yaw;
      const body = view.group.getObjectByName("body");
      if (body) body.position.y = Math.sin(now * 0.01 + i) * (f.alive ? 0.035 : 0);
      const weapon = view.group.getObjectByName("weapon");
      if (weapon && f.gun === "spindle") weapon.rotation.z += dt * (f.cd > 0 ? 18 : 4);
      const aura = auras[i]!;
      const hot = f.alive && (f.buff > 0 || f.super >= 100);
      aura.visible = hot;
      if (hot) {
        const hex = SUPER_HEX[f.operator];
        const mat = aura.material as THREE.MeshBasicMaterial;
        mat.color.setHex(hex);
        mat.opacity = f.buff > 0 ? 0.55 + Math.sin(now * 0.02) * 0.3 : 0.35;
        const spin = f.buff > 0 ? 1.15 + Math.sin(now * 0.014) * 0.18 : 0.95;
        aura.position.set(f.x, 0.16, f.z);
        aura.scale.setScalar(spin);
        aura.rotation.z = now * 0.004;
      }
      const blink = f.invuln > 0 && Math.sin(now * 0.04) > 0;
      view.group.visible = f.alive && !blink;
      for (const material of view.mats) {
        const base = material.userData.baseEmissive as THREE.Color | undefined;
        const baseI = (material.userData.baseIntensity as number | undefined) ?? 1;
        if (f.flash > 0 && base) {
          material.emissive.setHex(0xffffff);
          material.emissiveIntensity = 1.4;
        } else if (f.buff > 0 && base) {
          material.emissive.setHex(SUPER_HEX[f.operator]);
          material.emissiveIntensity = 1.8;
        } else if (base) {
          material.emissive.copy(base);
          material.emissiveIntensity = baseI;
        }
      }
    }

    let n = 0;
    for (const b of state.bullets) {
      if (!b.on) continue;
      const scale = b.kind === 3 ? 1.45 : b.kind === 1 ? 0.62 : b.kind === 2 ? 0.85 : 1;
      const arc = b.kind === 4 && b.maxTtl > 0 ? Math.sin((1 - b.ttl / b.maxTtl) * Math.PI) : 0;
      const lift = b.kind === 4 ? 0.55 + arc * (b.air ? 1.7 : 0.65) : 0.55;
      dummy.position.set(b.x, lift, b.z);
      dummy.scale.setScalar(b.kind === 4 ? (b.air ? 1.35 : 0.7) : scale);
      dummy.updateMatrix();
      bullets.setMatrixAt(n, dummy.matrix);
      color.setHex(bulletColor(b, state));
      bullets.setColorAt(n, color);
      if (b.kind === 3) burst(b.x, 0.7, b.z, 1, 0xffb020);
      if (b.kind === 4 && b.air) burst(b.x, lift, b.z, 1, 0xff6a2a);
      if (b.kind === 2 && b.dmg >= 300) burst(b.x, 0.85, b.z, 1, 0xf0d48a);
      n++;
    }
    bullets.count = n;
    bullets.instanceMatrix.needsUpdate = true;
    if (bullets.instanceColor) bullets.instanceColor.needsUpdate = true;

    for (let i = 0; i < zones.length; i++) {
      const z = state.zones[i];
      const mesh = zones[i]!;
      if (!z?.on) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;
      mesh.position.set(z.x, 0.07, z.z);
      mesh.scale.setScalar(z.r);
      const owner = state.fighters[z.owner];
      const hex = SUPER_HEX[owner?.operator ?? "vesper"] ?? 0x6eb6ff;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.color.setHex(hex);
      mat.opacity = 0.18 + Math.sin(now * 0.012 + i) * 0.08;
      const ring = zoneRings[i]!;
      const ringMat = ring.material as THREE.MeshBasicMaterial;
      ringMat.color.setHex(hex);
      ringMat.opacity = 0.55 + Math.sin(now * 0.02 + i) * 0.35;
      ring.rotation.z = now * 0.003;
      if (owner?.operator === "pyre" && Math.sin(now * 0.02 + i) > 0.65) burst(z.x, 0.4, z.z, 2, hex);
    }

    if (hazardMesh) {
      const mat = hazardMesh.material as THREE.MeshBasicMaterial;
      mat.opacity = state.hazardOn ? 0.55 : 0.08 + state.hazardGlow * 0.22;
      hazardMesh.scale.setScalar(state.hazardOn ? 1.08 : 0.92 + state.hazardGlow * 0.08);
    }

    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i]!;
      if (s.life <= 0) {
        positions[i * 3 + 1] = -12;
        continue;
      }
      s.life -= dt;
      s.vy -= 6 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      positions[i * 3] = s.x;
      positions[i * 3 + 1] = s.y;
      positions[i * 3 + 2] = s.z;
      const fade = Math.max(0, s.life / s.max);
      colors[i * 3] = s.r * fade;
      colors[i * 3 + 1] = s.g * fade;
      colors[i * 3 + 2] = s.b * fade;
    }
    pgeo.attributes.position!.needsUpdate = true;
    pgeo.attributes.color!.needsUpdate = true;

    for (let i = 0; i < arcLines.length; i++) {
      const arc = arcs[i];
      const line = arcLines[i]!;
      if (!arc || arc.life <= 0) {
        line.visible = false;
        continue;
      }
      arc.life -= dt;
      const pos = line.geometry.attributes.position as THREE.BufferAttribute;
      pos.setXYZ(0, arc.a.x, arc.a.y, arc.a.z);
      pos.setXYZ(1, arc.b.x, arc.b.y, arc.b.z);
      pos.needsUpdate = true;
      line.visible = arc.life > 0;
    }
    if (arcs.length > 8) arcs.splice(0, arcs.length - 8);

    for (const pulse of pulses) {
      if (pulse.life <= 0) continue;
      pulse.life -= dt;
      const t = 1 - pulse.life / pulse.max;
      pulse.mesh.scale.setScalar(0.4 + t * pulse.grow);
      const mat = pulse.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.9 * (1 - t));
      pulse.mesh.visible = pulse.life > 0;
    }
    for (const streak of streaks) {
      if (streak.life <= 0) continue;
      streak.life -= dt;
      const mat = streak.line.material as THREE.LineBasicMaterial;
      mat.opacity = Math.max(0, streak.life / streak.max);
      streak.line.visible = streak.life > 0;
    }

    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    for (const f of floaters) {
      if (f.life <= 0) {
        f.el.style.display = "none";
        continue;
      }
      f.life -= dt;
      f.y += dt * 1.4;
      projectV.set(f.x, f.y, f.z).project(camera);
      f.el.style.display = "block";
      f.el.style.left = `${(projectV.x * 0.5 + 0.5) * w}px`;
      f.el.style.top = `${(-projectV.y * 0.5 + 0.5) * h}px`;
      f.el.style.opacity = String(Math.max(0, f.life * 2));
    }

    for (let i = 0; i < state.fighters.length; i++) {
      const fighter = state.fighters[i]!;
      const plate = plates[i]!;
      if (!fighter.alive) {
        plate.el.style.display = "none";
        continue;
      }
      // Keep the player's health plate clear of every operator's silhouette.
      // This is projected every frame so it stays anchored as the player moves.
      projectV.set(fighter.x, fighter.isPlayer ? 2.8 : 2.45, fighter.z).project(camera);
      if (projectV.z < -1 || projectV.z > 1) {
        plate.el.style.display = "none";
        continue;
      }
      plate.el.style.display = "block";
      plate.el.style.left = `${(projectV.x * 0.5 + 0.5) * w}px`;
      plate.el.style.top = `${(-projectV.y * 0.5 + 0.5) * h}px`;
      plate.name.textContent = `${fighter.name}  ${Math.ceil(Math.max(0, fighter.hp))}`;
      plate.fill.style.width = `${Math.max(0, Math.min(100, (fighter.hp / fighter.maxHp) * 100))}%`;
    }

    if (state.phase === "countdown" && !opts.bus.muted) {
      const n = Math.ceil(state.countdown);
      if (n !== lastCount && n > 0 && state.countdown > 0.5) {
        lastCount = n;
        audio.tick(n);
      }
    }

    if (!disposed) renderer.render(scene, camera);
  }

  function buildHud(state: MatchState): HudSnapshot {
    const player = state.fighters.find((f) => f.isPlayer) ?? state.fighters[0]!;
    const gun = gunById(player.gun);
    const reload = player.ammo >= player.maxAmmo ? 1 : Math.min(1, player.reload / gun.reload);
    return {
      hp: Math.max(0, player.hp),
      maxHp: player.maxHp,
      ammo: player.ammo,
      maxAmmo: player.maxAmmo,
      reload,
      super: player.super,
      time: state.timeLeft,
      kills: player.kills,
      deaths: player.deaths,
      phase: state.phase,
      countdown: state.countdown,
      hurtTick,
      feed: [...feed],
      enemies: state.fighters.filter((f) => !f.isPlayer).map((f) => ({
        id: f.id,
        name: f.name,
        operator: f.operator,
        hp: Math.max(0, f.hp),
        maxHp: f.maxHp,
        alive: f.alive,
      })),
    };
  }

  function playSuper(
    state: MatchState,
    event: { id: number; x: number; z: number; yaw: number; x0: number; z0: number },
  ) {
    const fighter = state.fighters[event.id];
    if (!fighter) return;
    const hex = SUPER_HEX[fighter.operator];
    const name = operatorById(fighter.operator).superName;
    floater(event.x, event.z, name);
    burst(event.x0, 1.3, event.z0, 20, hex);
    if (fighter.operator === "alpha") {
      shock(event.x0, event.z0, hex, 2.4, 0.55);
      shock(event.x0, event.z0, 0xffffff, 1.2, 0.35);
    } else if (fighter.operator === "dread" || fighter.operator === "barrage") {
      shock(event.x0, event.z0, hex, 2.8, 0.42);
      burst(event.x0, 1.6, event.z0, 14, 0xfff1c2);
    } else if (fighter.operator === "havoc") {
      shock(event.x, event.z, hex, 5.2, 0.45);
      shock(event.x, event.z, 0xfff6e4, 2.6, 0.55);
      burst(event.x, 0.6, event.z, 24, hex);
    } else if (fighter.operator === "kestrel") {
      streak(event.x0, event.z0, event.yaw, 13, hex, 0.32);
      shock(event.x0, event.z0, hex, 1.5, 0.28);
    } else if (fighter.operator === "wraith") {
      link(event.x0, event.z0, event.x, event.z, hex, 0.48);
      shock(event.x0, event.z0, hex, 1.3, 0.3);
      shock(event.x, event.z, hex, 1.8, 0.36);
      burst(event.x, 1.1, event.z, 12, hex);
    } else if (fighter.operator === "outlaw") {
      for (let i = -2; i <= 2; i++) streak(event.x0, event.z0, event.yaw + i * 0.2, 8.5, hex, 0.26);
      shock(event.x0, event.z0, hex, 1.8, 0.3);
    } else if (fighter.operator === "pyre") {
      shock(event.x, event.z, hex, 2.8, 0.5);
      burst(event.x, 0.5, event.z, 18, 0xff3a10);
    } else if (fighter.operator === "cipher") {
      shock(event.x, event.z, hex, 4.4, 0.6);
      shock(event.x, event.z, 0xe7fbff, 2.2, 0.7);
    } else {
      shock(event.x, event.z, hex, 3.6, 0.5);
      burst(event.x, 1.2, event.z, 16, hex);
    }
  }

  function shock(x: number, z: number, hex: number, grow: number, life: number) {
    const pulse = pulses.find((p) => p.life <= 0);
    if (!pulse) return;
    pulse.life = life;
    pulse.max = life;
    pulse.grow = grow;
    pulse.mesh.visible = true;
    pulse.mesh.position.set(x, 0.2, z);
    pulse.mesh.scale.setScalar(0.4);
    const mat = pulse.mesh.material as THREE.MeshBasicMaterial;
    mat.color.setHex(hex);
    mat.opacity = 0.9;
  }

  function streak(x: number, z: number, yaw: number, len: number, hex: number, life: number) {
    link(x, z, x + Math.sin(yaw) * len, z + Math.cos(yaw) * len, hex, life);
  }

  function link(x: number, z: number, x2: number, z2: number, hex: number, life: number) {
    const streak = streaks.find((s) => s.life <= 0);
    if (!streak) return;
    streak.life = life;
    streak.max = life;
    const pos = streak.line.geometry.attributes.position as THREE.BufferAttribute;
    pos.setXYZ(0, x, 0.85, z);
    pos.setXYZ(1, x2, 0.85, z2);
    pos.needsUpdate = true;
    const mat = streak.line.material as THREE.LineBasicMaterial;
    mat.color.setHex(hex);
    mat.opacity = 1;
    streak.line.visible = true;
  }

  function burst(x: number, y: number, z: number, count: number, hex: number) {
    color.setHex(hex);
    let left = count;
    for (const s of sparks) {
      if (left <= 0) break;
      if (s.life > 0) continue;
      s.x = x;
      s.y = y;
      s.z = z;
      s.vx = (Math.random() - 0.5) * 6;
      s.vy = 2 + Math.random() * 4;
      s.vz = (Math.random() - 0.5) * 6;
      s.life = 0.35 + Math.random() * 0.25;
      s.max = s.life;
      s.r = color.r;
      s.g = color.g;
      s.b = color.b;
      left--;
    }
  }

  function floater(x: number, z: number, text: string) {
    const slot = floaters.find((f) => f.life <= 0) ?? floaters[0]!;
    slot.x = x;
    slot.y = 1.6;
    slot.z = z;
    slot.life = 0.6;
    slot.el.textContent = text;
  }
}

function buildResult(state: MatchState): MatchResult {
  const rows = [...state.fighters].sort(
    (a, b) => b.kills - a.kills || b.dealt - a.dealt || (a.isPlayer ? -1 : 1),
  );
  const player = state.fighters.find((f) => f.isPlayer) ?? state.fighters[0]!;
  const place = rows.findIndex((f) => f.isPlayer) + 1;
  return {
    place,
    kills: player.kills,
    deaths: player.deaths,
    dealt: Math.round(player.dealt),
    won: place === 1,
    rows: rows.map((f) => ({
      name: f.name,
      operator: f.operator,
      kills: f.kills,
      deaths: f.deaths,
      dealt: Math.round(f.dealt),
      isPlayer: f.isPlayer,
    })),
  };
}

function bulletColor(b: Bullet, state: MatchState): number {
  if (b.kind === 4) return b.air ? 0xff6a2a : 0xf43f5e;
  if (b.kind === 3) return 0xffb020;
  if (b.kind === 2) return 0xf0d48a;
  const owner = state.fighters[b.owner];
  return owner?.isPlayer ? 0x3ee0c5 : 0xff3d6e;
}

function radial(x: number, y: number) {
  const mag = Math.hypot(x, y);
  if (mag < 0.18) return { x: 0, y: 0, mag: 0 };
  const s = Math.min(1, (mag - 0.18) / 0.82);
  return { x: (x / mag) * s, y: (y / mag) * s, mag: s };
}

function hash(n: number) {
  const x = Math.sin(n) * 43758.5453;
  return x - Math.floor(x);
}

function gridTexture(accent: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#10131b";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = `#${accent.toString(16).padStart(6, "0")}`;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getPos: () => { x: number; z: number };
      setKeys: (codes: string[]) => void;
    };
  }
}

