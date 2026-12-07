import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ARENA, spawnsFor, wallsFor, type Wall } from "@/game/content";
import type { MapId } from "@/game/types";

export type Ambience = { bg: number; fog: number; hemiSky: number; hemiGround: number; sun: number };

export function ambience(map: MapId): Ambience {
  if (map === "reactor") {
    return { bg: 0x140810, fog: 0x1a0c16, hemiSky: 0xffb0c4, hemiGround: 0x14080e, sun: 0xffd0dc };
  }
  if (map === "cargo") {
    return { bg: 0x24180e, fog: 0x2a1c10, hemiSky: 0xffe2b8, hemiGround: 0x2a2014, sun: 0xfff0d0 };
  }
  return { bg: 0x0e241c, fog: 0x123028, hemiSky: 0xc8fff0, hemiGround: 0x10241a, sun: 0xfff4e4 };
}

export function buildArena(map: MapId, opts?: { vault?: boolean }): THREE.Group {
  const root = new THREE.Group();
  root.add(groundMesh(map, opts?.vault));
  return root;
}

type ArenaMats = {
  stone: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  leaf: THREE.MeshStandardMaterial;
  leaf2: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  warn: THREE.MeshStandardMaterial;
  glow: THREE.MeshStandardMaterial;
  crate: THREE.MeshStandardMaterial;
};

function arenaMats(map: MapId): ArenaMats {
  const accent = map === "reactor" ? 0xff3d6e : map === "cargo" ? 0xffb020 : 0x3ee0c5;
  return {
    stone: std(map === "cargo" ? 0x8a8680 : map === "reactor" ? 0x3a4254 : 0x6d7c74, 0.15, 0.86),
    metal: std(map === "reactor" ? 0x596274 : 0x5c656e, 0.62, 0.38),
    trim: std(accent, 0.4, 0.32, accent, 0.7),
    leaf: std(0x2f8f4e, 0.05, 0.8),
    leaf2: std(0x67c45a, 0.04, 0.75),
    wood: std(0x8a5a32, 0.08, 0.78),
    dark: std(0x1c2430, 0.4, 0.5),
    warn: std(0xf0c14a, 0.1, 0.55),
    glow: std(accent, 0.2, 0.25, accent, 1.6),
    crate: std(map === "cargo" ? 0xc47a3a : 0xb9895c, 0.12, 0.7),
  };
}

function std(color: number, metal: number, rough: number, emissive = 0x000000, intensity = 0) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: metal,
    roughness: rough,
    emissive,
    emissiveIntensity: intensity,
  });
}

function groundMesh(map: MapId, vault?: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (ctx) paintArena(ctx, map, vault);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const base = import.meta.env.BASE_URL || "/";
  const img = new Image();
  img.onload = () => {
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, 1024, 1024);
    paintArena(ctx, map, vault, true);
    tex.needsUpdate = true;
  };
  img.src = `${base}maps/${map}.jpg`;
  const group = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshStandardMaterial({
      color: map === "reactor" ? 0x12080c : map === "cargo" ? 0x1a120c : 0x0c1c18,
      roughness: 1,
    }),
  );
  pad.rotation.x = -Math.PI / 2;
  group.add(pad);
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 32),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 }),
  );
  art.rotation.x = -Math.PI / 2;
  art.position.y = 0.02;
  group.add(art);
  return group;
}

function paintArena(ctx: CanvasRenderingContext2D, map: MapId, vault?: boolean, overlay = false) {
  if (!overlay) {
    ctx.fillStyle = map === "reactor" ? "#1a120f" : map === "cargo" ? "#2a1c10" : "#123028";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = map === "reactor" ? "#2c3548" : map === "cargo" ? "#8a7a62" : "#2f6a58";
    ctx.beginPath();
    ctx.arc(512, 512, 430, 0, Math.PI * 2);
    ctx.fill();
  }
  const spots =
    map === "yard"
      ? [
          [-6.2, 0],
          [6.2, 0],
          [0, 9.1],
          [0, -9.1],
        ]
      : map === "cargo"
        ? [
            [8.2, 7.4],
            [-8.2, 7.4],
            [8.2, -7.4],
            [-8.2, -7.4],
          ]
        : [
            [3.2, 3.2],
            [-3.2, -3.2],
          ];
  for (const [x, z] of spots) paintGrass(ctx, x, z);
  const walls = wallsFor(map).filter((w) => !(vault && isCenter(w)));
  for (const w of walls) paintBlock(ctx, map, w);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    paintHouse(ctx, Math.cos(a) * 15.2, Math.sin(a) * 15.2, 78, 56);
  }
}

function paintGrass(ctx: CanvasRenderingContext2D, x: number, z: number) {
  const p = worldPx(x, z);
  ctx.fillStyle = "rgba(20, 70, 32, 0.45)";
  ctx.beginPath();
  ctx.ellipse(p.x + 4, p.y + 6, 34, 20, 0.3, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 14; i++) {
    const ox = Math.cos(i * 1.7) * 22;
    const oy = Math.sin(i * 2.3) * 12;
    ctx.fillStyle = i % 3 === 0 ? "#8fd16a" : i % 3 === 1 ? "#3d9a55" : "#1f6b38";
    ctx.beginPath();
    ctx.ellipse(p.x + ox, p.y + oy, 7 + (i % 4), 4 + (i % 3), i, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBlock(ctx: CanvasRenderingContext2D, map: MapId, w: Wall) {
  const a = worldPx(w.minX, w.minZ);
  const b = worldPx(w.maxX, w.maxZ);
  const ww = Math.max(18, Math.abs(b.x - a.x));
  const hh = Math.max(18, Math.abs(b.y - a.y));
  const x = (w.minX + w.maxX) / 2;
  const z = (w.minZ + w.maxZ) / 2;
  if (map === "yard") paintHedge(ctx, x, z, ww, hh);
  else if (map === "reactor") paintPillar(ctx, x, z, Math.max(ww, hh));
  else paintCrate(ctx, x, z, ww, hh);
}

function paintHedge(ctx: CanvasRenderingContext2D, x: number, z: number, w: number, h: number) {
  const p = worldPx(x, z);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(7, 11, w * 0.48, h * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? "#246b3c" : "#3f9d58";
    ctx.beginPath();
    ctx.ellipse(Math.cos(ang) * w * 0.28, Math.sin(ang) * h * 0.28, w * 0.24, h * 0.24, ang, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#1a4d2c";
  ctx.fillRect(-w * 0.46, h * 0.12, w * 0.92, h * 0.28);
  ctx.fillStyle = "#7dce63";
  ctx.beginPath();
  ctx.ellipse(-w * 0.12, -h * 0.18, w * 0.16, h * 0.12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintPillar(ctx: CanvasRenderingContext2D, x: number, z: number, size: number) {
  const p = worldPx(x, z);
  const r = size * 0.55;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.ellipse(6, 8, r, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  const metal = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  metal.addColorStop(0, "#d5dbe6");
  metal.addColorStop(0.45, "#5c6778");
  metal.addColorStop(1, "#242a36");
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ff3d6e";
  ctx.lineWidth = Math.max(3, r * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ff8aa8";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a2030";
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * r * 0.82, Math.sin(ang) * r * 0.82, Math.max(2, r * 0.06), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintCrate(ctx: CanvasRenderingContext2D, x: number, z: number, w: number, h: number) {
  const p = worldPx(x, z);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  roundRect(ctx, -w / 2 + 8, -h / 2 + 12, w, h, 6);
  ctx.fill();
  ctx.fillStyle = "#6b3d16";
  roundRect(ctx, -w / 2, -h / 2 + h * 0.18, w, h * 0.82, 6);
  ctx.fill();
  ctx.fillStyle = "#c47a3a";
  roundRect(ctx, -w / 2, -h / 2 - 4, w, h * 0.72, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(90, 42, 12, 0.65)";
  ctx.lineWidth = 2;
  const across = w > h;
  const lines = across ? 5 : 4;
  for (let i = 1; i < lines; i++) {
    ctx.beginPath();
    if (across) {
      const y = -h * 0.28 + (i / lines) * h * 0.55;
      ctx.moveTo(-w / 2 + 4, y);
      ctx.lineTo(w / 2 - 4, y);
    } else {
      const xLine = -w / 2 + (i / lines) * w;
      ctx.moveTo(xLine, -h / 2);
      ctx.lineTo(xLine, h * 0.18);
    }
    ctx.stroke();
  }
  ctx.fillStyle = "#f0c14a";
  ctx.fillRect(-w / 2, -4, w, 6);
  ctx.fillStyle = "rgba(90, 40, 20, 0.45)";
  ctx.beginPath();
  ctx.arc(w * 0.18, -h * 0.12, Math.min(w, h) * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintHouse(ctx: CanvasRenderingContext2D, x: number, z: number, w: number, h: number) {
  const p = worldPx(x, z);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  roundRect(ctx, -w / 2 + 8, -h / 2 + 12, w, h, 4);
  ctx.fill();
  ctx.fillStyle = "#1c2430";
  roundRect(ctx, -w / 2, -h / 2 + 10, w, h, 4);
  ctx.fill();
  ctx.fillStyle = "#3a4658";
  roundRect(ctx, -w / 2, -h / 2 - 8, w, h * 0.78, 4);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2 - 8 + (i / 4) * h * 0.78);
    ctx.lineTo(w / 2, -h / 2 - 8 + (i / 4) * h * 0.78);
    ctx.stroke();
  }
  ctx.fillStyle = "#67e8f9";
  ctx.fillRect(-w * 0.28, -h * 0.22, w * 0.16, h * 0.14);
  ctx.fillRect(w * 0.08, -h * 0.22, w * 0.16, h * 0.14);
  ctx.fillStyle = "#ffb020";
  ctx.fillRect(-w * 0.08, h * 0.02, w * 0.16, h * 0.16);
  ctx.restore();
}

function worldPx(x: number, z: number) {
  return { x: ((x + 16) / 32) * 1024, y: ((z + 16) / 32) * 1024 };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function paintGround(map: MapId) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const cx = 512;
  const pit = (ARENA / 21) * 512;

  if (map === "reactor") {
    ctx.fillStyle = "#1a120f";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = "#2c3548";
    ctx.beginPath();
    ctx.arc(cx, cx, pit + 18, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = i % 2 ? "#3d4860" : "#242c3c";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(cx, cx, 70 + i * 58, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "#ff3d6e";
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cx, 150, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.setLineDash([18, 14]);
    ctx.beginPath();
    ctx.arc(cx, cx, pit - 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    chevrons(ctx, "#ffb020");
  } else if (map === "cargo") {
    ctx.fillStyle = "#6e6a64";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = "#8d8982";
    ctx.fillRect(cx - 90, 40, 180, 944);
    ctx.fillRect(40, cx - 90, 944, 180);
    ctx.strokeStyle = "#e2b000";
    ctx.lineWidth = 8;
    ctx.strokeRect(cx - 78, 70, 156, 884);
    ctx.strokeRect(70, cx - 78, 884, 156);
    ctx.fillStyle = "#d7a000";
    for (let y = 80; y < 960; y += 36) {
      if (Math.abs(y - cx) < 110) continue;
      ctx.fillRect(cx - 16, y, 32, 16);
    }
    ctx.fillStyle = "#5c5348";
    for (let i = 0; i < 40; i++) {
      const a = hash(i) * Math.PI * 2;
      const r = 80 + hash(i + 3) * (pit - 40);
      ctx.fillRect(cx + Math.cos(a) * r, cx + Math.sin(a) * r, 10, 6);
    }
  } else {
    ctx.fillStyle = "#163528";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = "#1f6a45";
    ctx.beginPath();
    ctx.arc(cx, cx, pit + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9c4a2";
    ctx.fillRect(cx - 70, cx - pit, 140, pit * 2);
    ctx.fillRect(cx - pit, cx - 70, pit * 2, 140);
    ctx.fillStyle = "#efe2c8";
    ctx.fillRect(cx - 18, cx - pit + 10, 36, pit * 2 - 20);
    ctx.fillRect(cx - pit + 10, cx - 18, pit * 2 - 20, 36);
    ctx.strokeStyle = "#3ee0c5";
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 6;
    ctx.strokeRect(cx - 150, cx - 150, 300, 300);
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cx, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 80; i++) {
      const a = hash(i + 9) * Math.PI * 2;
      const r = 40 + hash(i + 2) * pit;
      ctx.fillStyle = hash(i) > 0.5 ? "#2f9a58" : "#17663c";
      ctx.fillRect(cx + Math.cos(a) * r, cx + Math.sin(a) * r, 7, 14);
    }
  }

  ctx.globalAlpha = 1;
  ctx.strokeStyle = map === "cargo" ? "#1a140c" : "#04110c";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cx, pit, 0, Math.PI * 2);
  ctx.stroke();
  return c;
}

function chevrons(ctx: CanvasRenderingContext2D, color: string) {
  ctx.save();
  ctx.translate(512, 512);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 6;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(-18, 210);
    ctx.lineTo(0, 232);
    ctx.lineTo(18, 210);
    ctx.stroke();
  }
  ctx.restore();
}

function dressCover(g: THREE.Group, map: MapId, w: Wall, index: number, m: ArenaMats) {
  const ww = w.maxX - w.minX;
  const dd = w.maxZ - w.minZ;
  const cx = (w.minX + w.maxX) / 2;
  const cz = (w.minZ + w.maxZ) / 2;
  const h = w.h;
  if (map === "yard" && ww > 2 && dd > 2) {
    kiosk(g, cx, cz, m);
    return;
  }
  if (map === "yard" && ww > dd * 1.5) {
    hedge(g, cx, cz, ww, dd, h, m);
    return;
  }
  if (map === "reactor") {
    pillar(g, cx, cz, m);
    return;
  }
  if (map === "cargo" && Math.max(ww, dd) > 6) {
    container(g, cx, cz, ww, dd, h, m, index);
    return;
  }
  barricade(g, cx, cz, ww, dd, h, m, index);
}

function kiosk(g: THREE.Group, x: number, z: number, m: ArenaMats) {
  g.add(box(2.3, 0.9, 2.3, m.stone, x, 0.45, z));
  g.add(box(2.5, 0.12, 2.5, m.trim, x, 0.96, z));
  for (const [ox, oz] of [
    [-0.9, -0.9],
    [0.9, -0.9],
    [-0.9, 0.9],
    [0.9, 0.9],
  ] as const) {
    g.add(cyl(0.14, 1.15, m.metal, x + ox, 1.45, z + oz));
    g.add(sphere(0.16, m.glow, x + ox, 2.08, z + oz));
  }
  g.add(box(1.5, 0.12, 1.5, m.dark, x, 2.02, z));
  g.add(sphere(0.28, m.glow, x, 2.28, z));
}

function hedge(g: THREE.Group, x: number, z: number, ww: number, dd: number, h: number, m: ArenaMats) {
  g.add(box(ww, h * 0.72, dd, m.leaf, x, h * 0.36, z));
  g.add(box(ww * 0.92, 0.22, dd * 0.7, m.leaf2, x, h * 0.78, z));
  const n = Math.max(3, Math.round(ww / 0.7));
  for (let i = 0; i < n; i++) {
    const ox = -ww / 2 + (ww / (n - 1 || 1)) * i;
    g.add(sphere(0.28, i % 2 ? m.leaf2 : m.leaf, x + ox, h * 0.95, z, 0.8));
  }
  g.add(sphere(0.1, m.trim, x - ww * 0.2, h + 0.15, z + 0.05));
  g.add(sphere(0.08, m.warn, x + ww * 0.15, h + 0.12, z));
}

function pillar(g: THREE.Group, x: number, z: number, m: ArenaMats) {
  g.add(cyl(0.72, 0.18, m.dark, x, 0.09, z));
  g.add(cyl(0.48, 1.45, m.metal, x, 0.9, z));
  g.add(cyl(0.58, 0.12, m.trim, x, 1.55, z));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 18), m.glow);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(x, 1.15, z);
  g.add(ring);
  g.add(sphere(0.16, m.glow, x, 1.78, z));
  g.add(box(0.12, 0.5, 0.12, m.dark, x + 0.7, 0.3, z));
}

function container(g: THREE.Group, x: number, z: number, ww: number, dd: number, h: number, m: ArenaMats, index: number) {
  const body = index % 2 ? m.crate : m.metal;
  g.add(box(ww, h, dd, body, x, h / 2, z));
  g.add(box(ww + 0.06, 0.08, dd + 0.06, m.dark, x, h, z));
  g.add(box(ww * 0.92, 0.12, 0.08, m.warn, x, h * 0.65, z + dd / 2));
  g.add(box(0.08, h * 0.7, dd * 0.9, m.dark, x - ww / 2, h * 0.45, z));
  g.add(box(0.08, h * 0.7, dd * 0.9, m.dark, x + ww / 2, h * 0.45, z));
  const alongZ = dd > ww;
  const span = alongZ ? dd : ww;
  const count = Math.max(2, Math.round(span / 2.4));
  for (let i = 0; i < count; i++) {
    const t = -span / 2 + ((i + 0.5) * span) / count;
    if (alongZ) g.add(box(ww * 0.82, h * 0.55, 0.06, m.dark, x, h * 0.5, z + t));
    else g.add(box(0.06, h * 0.55, dd * 0.82, m.dark, x + t, h * 0.5, z));
  }
  g.add(cyl(0.16, 0.28, m.dark, x, h + 0.16, z));
}

function barricade(g: THREE.Group, x: number, z: number, ww: number, dd: number, h: number, m: ArenaMats, index: number) {
  g.add(box(ww, h * 0.78, dd, m.wood, x, h * 0.39, z));
  g.add(box(ww + 0.05, 0.1, dd + 0.05, m.metal, x, h * 0.82, z));
  const stripes = Math.max(2, Math.round(Math.max(ww, dd) / 0.45));
  for (let i = 0; i < stripes; i++) {
    if (i % 2) continue;
    if (ww >= dd) g.add(box(ww / stripes - 0.02, h * 0.18, dd + 0.02, m.warn, x - ww / 2 + ((i + 0.5) * ww) / stripes, h * 0.5, z));
    else g.add(box(ww + 0.02, h * 0.18, dd / stripes - 0.02, m.warn, x, h * 0.5, z - dd / 2 + ((i + 0.5) * dd) / stripes));
  }
  if (index % 2 === 0) g.add(cyl(0.18, 0.32, m.metal, x, h + 0.12, z));
  else g.add(box(0.36, 0.28, 0.36, m.crate, x, h + 0.16, z));
}

function dressRim(g: THREE.Group, map: MapId, m: ArenaMats) {
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * 14.55;
    const z = Math.sin(a) * 14.55;
    const wall = box(1.55, 1.05, 0.42, m.stone, x, 0.52, z);
    wall.lookAt(0, 0.52, 0);
    g.add(wall);
    g.add(cyl(0.12, 1.7, m.dark, x, 0.85, z));
    if (i % 2 === 0) g.add(sphere(0.16, m.glow, x, 1.78, z));
    else g.add(box(0.28, 0.36, 0.08, m.trim, x * 0.98, 1.35, z * 0.98));
  }
  if (map === "yard") {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2;
      g.add(sphere(0.35 + (i % 3) * 0.08, m.leaf, Math.cos(a) * 15.3, 0.28, Math.sin(a) * 15.3, 0.7));
    }
  }
}

function dressSpawns(g: THREE.Group, map: MapId, m: ArenaMats) {
  for (const s of spawnsFor(map)) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.06, 16), m.trim);
    pad.position.set(s.x, 0.04, s.z);
    g.add(pad);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), m.glow);
    arrow.rotation.x = Math.PI / 2;
    const yaw = Math.atan2(-s.x, -s.z);
    arrow.position.set(s.x + Math.sin(yaw) * 0.15, 0.08, s.z + Math.cos(yaw) * 0.15);
    arrow.rotation.z = -yaw;
    g.add(arrow);
  }
}

function dressYard(g: THREE.Group, m: ArenaMats) {
  const benches: [number, number, number][] = [
    [-6.2, 2.4, 0.4],
    [6.2, -2.4, -0.4],
    [2.6, 8.6, 1.4],
    [-2.6, -8.6, -1.4],
  ];
  for (const [x, z, rot] of benches) {
    const seat = box(1.1, 0.08, 0.36, m.wood, x, 0.42, z);
    seat.rotation.y = rot;
    g.add(seat);
    g.add(box(0.08, 0.4, 0.08, m.dark, x - 0.4, 0.2, z));
    g.add(box(0.08, 0.4, 0.08, m.dark, x + 0.4, 0.2, z));
  }
}

function dressReactor(g: THREE.Group, m: ArenaMats) {
  const core = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.08, 8, 28), m.glow);
  core.rotation.x = Math.PI / 2;
  core.position.y = 0.08;
  g.add(core);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.add(box(1.4, 0.16, 0.22, m.dark, Math.cos(a) * 4.4, 0.1, Math.sin(a) * 4.4));
  }
}

function dressCargo(g: THREE.Group, m: ArenaMats) {
  const spots: [number, number][] = [
    [-5.6, 3.2],
    [5.6, -3.2],
    [-5.6, -3.4],
    [5.4, 3.4],
    [0, 6.4],
    [0, -6.4],
  ];
  spots.forEach(([x, z], i) => {
    g.add(cyl(0.28, 0.42, i % 2 ? m.metal : m.trim, x, 0.22, z));
    g.add(cyl(0.22, 0.36, m.dark, x + 0.46, 0.18, z + 0.1));
    if (i % 2 === 0) g.add(box(0.4, 0.32, 0.4, m.crate, x - 0.2, 0.2, z + 0.45));
  });
}

function dressWorld(g: THREE.Group, map: MapId, m: ArenaMats) {
  const grassSpots =
    map === "yard"
      ? [
          [-6.2, 0],
          [6.2, 0],
          [-5, 2.6],
          [5, -2.6],
          [0, 9.1],
          [0, -9.1],
        ]
      : map === "cargo"
        ? [
            [8.2, 7.4],
            [-8.2, 7.4],
            [8.2, -7.4],
            [-8.2, -7.4],
            [0, 6.4],
            [0, -6.4],
          ]
        : [
            [3.2, 3.2],
            [-3.2, -3.2],
            [4.6, -1.2],
            [-4.6, 1.2],
          ];
  for (const [x, z] of grassSpots) {
    g.add(box(1.8, 0.08, 1.4, m.leaf, x, 0.06, z));
    g.add(box(0.7, 0.16, 0.7, m.leaf2, x + 0.4, 0.12, z - 0.2));
  }
  const pads =
    map === "reactor"
      ? [
          [0, 4.4, 2.2, 1.1],
          [0, -4.4, 2.2, 1.1],
          [4.4, 0, 1.1, 2.2],
          [-4.4, 0, 1.1, 2.2],
        ]
      : map === "cargo"
        ? [
            [0, 0, 2.4, 2.4],
            [0, 4.8, 1.6, 3.2],
            [0, -4.8, 1.6, 3.2],
          ]
        : [
            [0, 3.2, 1.5, 2.2],
            [0, -3.2, 1.5, 2.2],
            [-3.4, 0, 2.4, 1.2],
            [3.4, 0, 2.4, 1.2],
          ];
  for (const [x, z, w, d] of pads) g.add(box(w, 0.07, d, m.stone, x, 0.05, z));

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 15.4;
    const z = Math.sin(a) * 15.4;
    const h = 2.4 + (i % 3) * 0.7;
    const bw = 2.2 + (i % 2);
    g.add(box(bw, h, 1.8, m.dark, x, h / 2, z));
    g.add(box(bw + 0.2, 0.16, 2, m.trim, x, h + 0.08, z));
    g.add(box(bw * 0.55, 0.28, 0.08, m.glow, x, h * 0.62, z + 0.92));
    g.add(box(0.9, 0.08, 1.4, m.stone, x, 0.08, z + 1.5));
  }
}

function isCenter(w: Wall) {
  const cx = (w.minX + w.maxX) / 2;
  const cz = (w.minZ + w.maxZ) / 2;
  return Math.abs(cx) < 0.25 && Math.abs(cz) < 0.25;
}

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  return mesh;
}

function cyl(r: number, h: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), material);
  mesh.position.set(x, y, z);
  return mesh;
}

function sphere(r: number, material: THREE.Material, x: number, y: number, z: number, sy = 1) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), material);
  mesh.position.set(x, y, z);
  mesh.scale.y = sy;
  return mesh;
}

function fold(group: THREE.Group) {
  group.updateMatrixWorld(true);
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const meshes: THREE.Mesh[] = [];
  group.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshes.push(mesh);
    const geo = mesh.geometry.clone();
    geo.applyMatrix4(mesh.matrixWorld);
    const material = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
    const list = buckets.get(material) ?? [];
    list.push(geo);
    buckets.set(material, list);
  });
  for (const mesh of meshes) {
    mesh.parent?.remove(mesh);
    mesh.geometry.dispose();
  }
  const leftovers: THREE.Object3D[] = [];
  group.traverse((node) => {
    if (node !== group) leftovers.push(node);
  });
  for (const node of leftovers) node.parent?.remove(node);
  for (const [material, geos] of buckets) {
    const merged = geos.length === 1 ? geos[0]! : mergeGeometries(geos, false);
    if (!merged) continue;
    if (geos.length > 1) geos.forEach((geo) => geo.dispose());
    group.add(new THREE.Mesh(merged, material));
  }
}

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
