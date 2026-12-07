import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { operatorById, skinById, type SkinExtra } from "@/game/content";
import type { GunId, OperatorId, SkinId } from "@/game/types";

type Look = { main: number; trim: number; dark: number; glow: number; extra: SkinExtra };

const GRIP: Record<OperatorId, [number, number, number]> = {
  alpha: [0.32, 1.05, 0.28],
  dread: [0.5, 1.12, 0.22],
  vesper: [0.28, 1.18, 0.28],
  havoc: [0.42, 0.95, 0.32],
  kestrel: [0.28, 1.16, 0.3],
  wraith: [0.26, 1.05, 0.26],
  pyre: [0.34, 1.02, 0.28],
  barrage: [0.48, 1.08, 0.22],
  cipher: [0.26, 1.16, 0.26],
  outlaw: [0.32, 1.05, 0.28],
};

const spriteLoader = new THREE.TextureLoader();

export function makeCharacter(operator: OperatorId, _gun: GunId, skin: SkinId = "stock"): THREE.Group {
  const look = skinById(operator, skin);
  const root = new THREE.Group();
  const base = import.meta.env.BASE_URL || "/";
  const tall = operator === "dread" || operator === "barrage" ? 2.2 : operator === "havoc" ? 2.05 : 1.9;
  const material = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
  if (skin !== "stock") material.color.setHex(look.main);
  const sprite = new THREE.Sprite(material);
  sprite.center.set(0.5, 0);
  sprite.position.y = 0.02;
  sprite.name = "body";
  sprite.scale.set(tall * 0.55, tall, 1);
  const tex = spriteLoader.load(`${base}sprites/${operator}.png`, (loaded) => {
    const image = loaded.image as { width?: number; height?: number };
    const w = image.width || 1;
    const h = image.height || 1;
    sprite.scale.set(tall * (w / h), tall, 1);
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  material.map = tex;
  root.add(sprite);
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(operator === "dread" ? 0.55 : 0.4, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);
  root.userData.glow = look.glow;
  return root;
}

export function disposeTree(obj: THREE.Object3D) {
  obj.traverse((node) => {
    const mesh = node as THREE.Mesh;
    mesh.geometry?.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((m) => m.dispose());
    else material?.dispose();
  });
}

function mat(color: number, emissive = 0x000000, metal = 0.55, rough = 0.38, intensity = 1) {
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: intensity,
    metalness: metal,
    roughness: rough,
  });
  material.userData.baseEmissive = material.emissive.clone();
  material.userData.baseIntensity = intensity;
  return material;
}

function box(w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
  const radius = Math.min(0.07, Math.min(w, h, d) * 0.28);
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material);
  mesh.position.set(x, y, z);
  return mesh;
}

function cyl(
  r: number,
  h: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  axis: "x" | "y" | "z" = "y",
) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 10), material);
  mesh.position.set(x, y, z);
  if (axis === "x") mesh.rotation.z = Math.PI / 2;
  if (axis === "z") mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function buildBody(id: OperatorId, look: Look): THREE.Group {
  const g = new THREE.Group();
  const shell = mat(look.main, 0x000000, 0.22, 0.52);
  const dark = mat(look.dark, 0x000000, 0.18, 0.6);
  const trim = mat(look.trim, look.glow, 0.28, 0.42, 0.55);
  const glow = mat(look.glow, look.glow, 0.2, 0.2, 2.2);

  if (id === "dread") {
    g.add(box(0.92, 0.34, 0.5, dark, 0, 0.72, 0));
    g.add(box(1.05, 0.72, 0.62, shell, 0, 1.22, 0));
    g.add(box(0.7, 0.16, 0.08, trim, 0, 1.28, 0.32));
    g.add(box(0.46, 0.38, 0.42, dark, 0, 1.82, 0));
    g.add(box(0.36, 0.12, 0.2, dark, 0, 1.58, 0.12));
    g.add(box(0.28, 0.06, 0.06, glow, 0, 1.84, 0.22));
    g.add(box(0.28, 0.22, 0.34, dark, -0.72, 1.38, 0));
    g.add(box(0.28, 0.22, 0.34, dark, 0.72, 1.38, 0));
    g.add(cyl(0.12, 0.34, trim, -0.72, 1.55, -0.05));
    g.add(cyl(0.12, 0.34, trim, 0.72, 1.55, -0.05));
    g.add(box(0.4, 0.46, 0.28, dark, 0, 1.25, -0.34));
    addLegs(g, dark, shell, 0.2, 0.16, 0.55);
    return g;
  }

  if (id === "vesper") {
    g.add(box(0.46, 0.9, 0.4, dark, 0, 0.95, 0));
    g.add(box(0.62, 0.5, 0.4, shell, 0, 1.45, 0));
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 18), glow);
    coil.position.set(0, 1.35, 0);
    g.add(coil);
    const coil2 = coil.clone();
    coil2.position.y = 1.62;
    g.add(coil2);
    g.add(box(0.32, 0.32, 0.32, shell, 0, 1.95, 0));
    g.add(box(0.22, 0.08, 0.08, glow, 0, 1.95, 0.16));
    g.add(box(0.5, 0.12, 0.5, dark, 0, 2.18, 0));
    addLegs(g, dark, shell, 0.12, 0.12, 0.62);
    return g;
  }

  if (id === "havoc") {
    g.add(box(0.84, 0.4, 0.5, dark, 0, 0.62, 0));
    g.add(box(1.0, 0.62, 0.58, shell, 0, 1.05, 0));
    g.add(box(0.42, 0.32, 0.38, shell, 0, 1.55, 0.04));
    g.add(box(0.24, 0.08, 0.06, glow, 0, 1.56, 0.24));
    const fistL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), trim);
    fistL.position.set(-0.42, 0.95, 0.36);
    const fistR = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), trim);
    fistR.position.set(0.46, 0.95, 0.38);
    g.add(fistL, fistR);
    addLegs(g, dark, shell, 0.18, 0.16, 0.42);
    return g;
  }

  if (id === "kestrel") {
    g.add(box(0.5, 0.85, 0.36, shell, 0, 1.15, 0));
    g.add(box(0.7, 0.16, 0.4, trim, 0, 1.45, 0));
    g.add(box(0.3, 0.32, 0.3, shell, 0, 1.78, 0));
    g.add(box(0.16, 0.06, 0.06, glow, 0, 1.78, 0.16));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 20), glow);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 2.05;
    g.add(halo);
    const finL = box(0.08, 0.42, 0.55, trim, -0.36, 1.4, -0.02);
    finL.rotation.y = 0.45;
    g.add(finL);
    const finR = box(0.08, 0.42, 0.55, trim, 0.36, 1.4, -0.02);
    finR.rotation.y = -0.45;
    g.add(finR);
    addLegs(g, dark, shell, 0.12, 0.12, 0.7);
    return g;
  }

  if (id === "wraith") {
    g.add(box(0.4, 0.72, 0.28, shell, 0, 1.1, 0));
    g.add(box(0.44, 0.28, 0.3, dark, 0, 1.58, -0.02));
    g.add(box(0.18, 0.05, 0.04, glow, 0, 1.56, 0.14));
    g.add(box(0.28, 0.46, 0.06, dark, 0, 1.05, -0.16));
    addLegs(g, dark, shell, 0.1, 0.1, 0.58);
    return g;
  }

  if (id === "pyre") {
    g.add(box(0.64, 0.56, 0.36, shell, 0, 1.12, 0));
    g.add(box(0.34, 0.3, 0.3, shell, 0, 1.58, 0));
    g.add(box(0.18, 0.06, 0.04, glow, 0, 1.58, 0.16));
    g.add(cyl(0.11, 0.36, dark, 0, 1.15, -0.22));
    g.add(sphereLite(0.06, glow, 0, 1.32, -0.22));
    addLegs(g, dark, shell, 0.14, 0.14, 0.52);
    return g;
  }

  if (id === "barrage") {
    g.add(box(0.86, 0.62, 0.48, shell, 0, 1.1, 0));
    g.add(box(0.38, 0.3, 0.32, dark, 0, 1.58, 0));
    g.add(box(0.16, 0.05, 0.04, glow, 0, 1.58, 0.16));
    g.add(box(0.22, 0.16, 0.28, dark, -0.48, 1.32, 0));
    g.add(cyl(0.05, 0.28, trim, -0.48, 1.32, 0.16, "z"));
    addLegs(g, dark, shell, 0.18, 0.16, 0.48);
    return g;
  }

  if (id === "cipher") {
    g.add(box(0.36, 0.82, 0.28, dark, 0, 1.02, 0));
    g.add(box(0.48, 0.36, 0.3, shell, 0, 1.46, 0));
    g.add(box(0.24, 0.24, 0.24, shell, 0, 1.82, 0));
    g.add(box(0.14, 0.04, 0.04, glow, 0, 1.82, 0.13));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 8, 16), glow);
    ring.position.set(0, 1.42, 0);
    g.add(ring);
    g.add(cyl(0.02, 0.22, trim, 0, 2.08, 0));
    addLegs(g, dark, shell, 0.1, 0.1, 0.55);
    return g;
  }

  if (id === "outlaw") {
    g.add(box(0.7, 0.66, 0.32, shell, 0, 1.1, 0));
    g.add(box(0.28, 0.26, 0.26, shell, 0, 1.58, 0));
    g.add(box(0.16, 0.04, 0.04, glow, 0, 1.56, 0.14));
    g.add(box(0.46, 0.4, 0.06, dark, 0, 1.02, -0.16));
    addLegs(g, dark, shell, 0.13, 0.13, 0.5);
    return g;
  }

  g.add(box(0.62, 0.55, 0.36, shell, 0, 1.2, 0));
  g.add(box(0.48, 0.22, 0.28, dark, 0, 0.82, 0));
  g.add(box(0.34, 0.32, 0.34, shell, 0, 1.68, 0));
  g.add(box(0.26, 0.1, 0.06, glow, 0, 1.68, 0.18));
  g.add(box(0.46, 0.08, 0.08, trim, 0, 1.28, 0.18));
  g.add(cyl(0.03, 0.22, trim, 0, 1.95, 0));
  addLegs(g, dark, shell, 0.14, 0.14, 0.55);
  return g;
}

function addLegs(g: THREE.Group, dark: THREE.Material, shell: THREE.Material, w: number, d: number, h: number) {
  const legL = new THREE.Group();
  legL.name = "legL";
  legL.position.set(-0.16, h, 0);
  legL.add(box(w, h, d, dark, 0, -h / 2, 0));
  legL.add(box(w * 1.15, 0.1, d * 1.3, shell, 0, -h + 0.06, 0.02));
  const legR = legL.clone();
  legR.name = "legR";
  legR.position.x = 0.16;
  g.add(legL, legR);
}

function throwProp(id: OperatorId, look: Look): THREE.Object3D {
  const g = new THREE.Group();
  g.position.set(...GRIP[id]);
  const glow = mat(look.glow, look.glow, 0.2, 0.25, 1.8);
  const dark = mat(look.dark, 0x000000, 0.4, 0.5);
  if (id === "outlaw") {
    g.add(box(0.04, 0.04, 0.28, glow, -0.06, 0, 0.1));
    g.add(box(0.04, 0.04, 0.28, glow, 0.06, 0, 0.1));
    return g;
  }
  g.add(sphereLite(id === "barrage" ? 0.14 : 0.11, id === "cipher" ? glow : dark, 0, 0, 0.08));
  if (id === "pyre") g.add(cyl(0.03, 0.1, glow, 0, 0.1, 0.08));
  return g;
}

function sphereLite(r: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), material);
  mesh.position.set(x, y, z);
  return mesh;
}

function addExtra(g: THREE.Group, extra: SkinExtra, look: Look) {
  if (extra === "none") return;
  const trim = mat(look.trim, look.glow, 0.7, 0.25, 1.1);
  const glow = mat(look.glow, look.glow, 0.2, 0.2, 2.2);
  const dark = mat(look.dark, 0x000000, 0.4, 0.55);
  if (extra === "visor") {
    g.add(box(0.22, 0.06, 0.05, glow, 0, 1.68, 0.2));
    return;
  }
  if (extra === "cape") {
    g.add(box(0.36, 0.55, 0.05, dark, 0, 1.15, -0.22));
    return;
  }
  if (extra === "horns") {
    const left = box(0.05, 0.18, 0.05, trim, -0.1, 1.92, 0);
    left.rotation.z = 0.35;
    const right = box(0.05, 0.18, 0.05, trim, 0.1, 1.92, 0);
    right.rotation.z = -0.35;
    g.add(left, right);
    return;
  }
  if (extra === "crown") {
    g.add(box(0.26, 0.05, 0.22, trim, 0, 1.98, 0));
    return;
  }
  g.add(box(0.06, 0.2, 0.32, trim, -0.28, 1.35, -0.04));
  g.add(box(0.06, 0.2, 0.32, trim, 0.28, 1.35, -0.04));
}

function buildGun(id: GunId): THREE.Group {
  const g = new THREE.Group();
  if (id === "spindle") {
    const housing = mat(0x2a2e36, 0x000000, 0.7, 0.3);
    const hot = mat(0xff3d6e, 0xff2244, 0.3, 0.2, 1.6);
    g.add(box(0.28, 0.22, 0.36, housing, 0, 0, 0));
    for (const [x, y] of [
      [-0.08, 0.06],
      [0.08, 0.06],
      [-0.08, -0.06],
      [0.08, -0.06],
    ] as const) {
      g.add(cyl(0.035, 0.55, hot, x, y, 0.32, "z"));
    }
    return g;
  }
  if (id === "arcbolt") {
    const metal = mat(0xc5e4ff, 0x6eb6ff, 0.5, 0.25, 0.8);
    const glow = mat(0x9fd4ff, 0x7ec8ff, 0.2, 0.2, 2);
    g.add(box(0.1, 0.1, 0.7, metal, 0, 0, 0.2));
    g.add(box(0.22, 0.06, 0.28, glow, 0, 0.08, 0.48));
    g.add(box(0.06, 0.22, 0.28, glow, 0, 0, 0.48));
    return g;
  }
  if (id === "shredder") {
    const metal = mat(0xffb020, 0x000000, 0.65, 0.35);
    const dark = mat(0x2a2116, 0x000000, 0.4, 0.5);
    g.add(box(0.34, 0.2, 0.42, metal, 0, 0, 0.05));
    g.add(cyl(0.05, 0.28, dark, -0.08, 0, 0.32, "z"));
    g.add(cyl(0.05, 0.28, dark, 0.08, 0, 0.32, "z"));
    return g;
  }
  if (id === "longrail") {
    const gold = mat(0xf0d48a, 0xffe08a, 0.75, 0.22, 0.6);
    const dark = mat(0x3a3120, 0x000000, 0.5, 0.4);
    g.add(box(0.1, 0.1, 0.95, gold, 0, 0, 0.35));
    g.add(box(0.16, 0.08, 0.2, dark, 0, 0.1, 0.05));
    g.add(cyl(0.04, 0.2, gold, 0, 0, 0.82, "z"));
    return g;
  }
  const body = mat(0xd7fff4, 0x000000, 0.6, 0.3);
  const trim = mat(0x3ee0c5, 0x3ee0c5, 0.4, 0.25, 1.2);
  g.add(box(0.16, 0.16, 0.55, body, 0, 0, 0.12));
  g.add(cyl(0.04, 0.32, trim, 0, 0, 0.46, "z"));
  g.add(box(0.1, 0.12, 0.16, body, 0, -0.12, 0.02));
  return g;
}
