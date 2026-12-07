import { useEffect, useRef } from "react";
import { skinById } from "@/game/content";
import type { GunId, OperatorId, SkinId } from "@/game/types";

export function PreviewStage({
  operator,
  gun,
  skin = "stock",
}: {
  operator: OperatorId;
  gun: GunId;
  skin?: SkinId;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let dead = false;
    let cleanup = () => {};
    const glow = skinById(operator, skin).glow;

    void (async () => {
      const THREE = await import("three");
      const { disposeTree, makeCharacter } = await import("@/game/meshes");
      if (dead || !ref.current) return;
      const host = ref.current;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
      camera.position.set(1.55, 1.85, 3.35);
      camera.lookAt(0, 1.05, 0);
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.appendChild(renderer.domElement);

      const char = makeCharacter(operator, gun, skin);
      scene.add(char);
      scene.add(new THREE.HemisphereLight(0xd5e2ff, 0x161018, 1.15));
      const key = new THREE.DirectionalLight(0xfff4ea, 1.7);
      key.position.set(3, 6, 4);
      scene.add(key);
      const rim = new THREE.PointLight(glow, 12, 9);
      rim.position.set(-1.6, 2.2, -1.2);
      scene.add(rim);

      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(1.35, 40),
        new THREE.MeshStandardMaterial({ color: 0x12151e, metalness: 0.45, roughness: 0.55 }),
      );
      disc.rotation.x = -Math.PI / 2;
      scene.add(disc);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.2, 0.03, 8, 40),
        new THREE.MeshStandardMaterial({
          color: glow,
          emissive: glow,
          emissiveIntensity: 1.4,
        }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.03;
      scene.add(ring);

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
      const t0 = performance.now();
      let raf = 0;
      const loop = (now: number) => {
        if (dead) return;
        const t = (now - t0) / 1000;
        char.rotation.y = t * 0.5;
        const body = char.getObjectByName("body");
        if (body) body.position.y = Math.sin(t * 2.1) * 0.04;
        const weapon = char.getObjectByName("weapon");
        if (weapon && gun === "spindle") weapon.rotation.z = t * 6;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      cleanup = () => {
        dead = true;
        cancelAnimationFrame(raf);
        ro.disconnect();
        disposeTree(scene);
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      dead = true;
      cleanup();
    };
  }, [operator, gun, skin]);

  return <div ref={ref} className="absolute inset-0" />;
}
