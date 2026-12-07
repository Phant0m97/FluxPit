import { i as __toESM } from "../_runtime.mjs";
import { G as require_jsx_runtime, K as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Trophy, c as Pause, d as Bot, i as Vibrate, l as Orbit, n as VolumeX, r as Volume2, s as Target, t as Zap, u as Crosshair } from "../_libs/lucide-react.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BA6RSlju.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var ARENA = 13.5;
var STAR_SPAWN = {
	x: 4.2,
	z: 0
};
var LOCK_ZONES = [{
	x: 0,
	z: 8.15,
	r: 2.35
}, {
	x: 0,
	z: -8.15,
	r: 2.35
}];
var VAULT_HALF = 1.35;
var OPERATORS = [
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
		radius: .56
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
		radius: .74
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
		radius: .54
	},
	{
		id: "havoc",
		name: "Havoc",
		role: "Brawler",
		blurb: "Close-quarters kinetic. Wide spray, heavier knockback.",
		superName: "Shockwave",
		superBlurb: "A shockwave knocks the pit off your chest.",
		hp: 5200,
		speed: 6.35,
		starter: false,
		gun: "shredder",
		radius: .62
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
		radius: .52
	}
];
var GUNS$1 = [
	{
		id: "pulse",
		name: "Pulse Carbine",
		tag: "PULSE",
		blurb: "Balanced bolts. The kit Alpha ships with.",
		cooldown: .34,
		reload: 1.02,
		pellets: 1,
		speed: 24,
		damage: 470,
		spread: .05,
		radius: .22,
		ttl: .78,
		pierce: false,
		chain: 0,
		knock: .55,
		dmg: 3,
		rate: 3,
		range: 3
	},
	{
		id: "spindle",
		name: "Spindle",
		tag: "SPINDLE",
		blurb: "Spool cannon. Tiny hits, angry rate of fire.",
		cooldown: .11,
		reload: .58,
		pellets: 1,
		speed: 28,
		damage: 148,
		spread: .15,
		radius: .15,
		ttl: .46,
		pierce: false,
		chain: 0,
		knock: .18,
		dmg: 2,
		rate: 5,
		range: 2
	},
	{
		id: "arcbolt",
		name: "Arcbolt",
		tag: "ARCBOLT",
		blurb: "Arc lance. The impact jumps to nearby bodies.",
		cooldown: .5,
		reload: 1.12,
		pellets: 1,
		speed: 22,
		damage: 400,
		spread: .03,
		radius: .26,
		ttl: .86,
		pierce: false,
		chain: 2,
		knock: .35,
		dmg: 3,
		rate: 2,
		range: 3
	},
	{
		id: "shredder",
		name: "Shredder",
		tag: "SHREDDER",
		blurb: "Scatter gun. Brutal up close, gone at range.",
		cooldown: .7,
		reload: 1.18,
		pellets: 6,
		speed: 20,
		damage: 150,
		spread: .42,
		radius: .15,
		ttl: .32,
		pierce: false,
		chain: 0,
		knock: 1.25,
		dmg: 4,
		rate: 2,
		range: 1
	},
	{
		id: "longrail",
		name: "Longrail",
		tag: "LONGRAIL",
		blurb: "Heavy rail. Slow, piercing, unkind.",
		cooldown: .9,
		reload: 1.38,
		pellets: 1,
		speed: 42,
		damage: 1080,
		spread: .012,
		radius: .18,
		ttl: .7,
		pierce: true,
		chain: 0,
		knock: .85,
		dmg: 5,
		rate: 1,
		range: 5
	}
];
var MAPS = [
	{
		id: "yard",
		name: "Neon Yard",
		blurb: "Courtyard hedges, a kiosk, and fair lanes.",
		hazard: false,
		accent: 4120773
	},
	{
		id: "reactor",
		name: "Reactor Ring",
		blurb: "Pillars, cables, and a core that cooks the center.",
		hazard: true,
		accent: 16727406
	},
	{
		id: "cargo",
		name: "Cargo Pit",
		blurb: "Containers, barrels, and a crossing in the middle.",
		hazard: false,
		accent: 16756768
	}
];
var STOCK_LOOK = {
	alpha: {
		main: 16056312,
		trim: 4120773,
		dark: 1324591,
		glow: 4120773,
		extra: "none"
	},
	dread: {
		main: 12962515,
		trim: 16727406,
		dark: 1711396,
		glow: 16720456,
		extra: "none"
	},
	vesper: {
		main: 15201279,
		trim: 7255807,
		dark: 1321021,
		glow: 8308991,
		extra: "none"
	},
	havoc: {
		main: 16766888,
		trim: 16756768,
		dark: 3809800,
		glow: 16747008,
		extra: "none"
	},
	kestrel: {
		main: 16774884,
		trim: 15783050,
		dark: 3813664,
		glow: 16769162,
		extra: "none"
	}
};
skin("stock", "alpha", "Issue", "Factory colors. The frame you ship with.", "free"), skin("volt", "alpha", "Volt", "Live-wire trim and a visor that never blinks.", "road", {
	extra: "visor",
	main: 15990776,
	trim: 3800986,
	dark: 405544,
	glow: 3800986
}), skin("noir", "alpha", "Noir", "Matte night shell, gold filament, a short cape.", "coins", {
	cost: 180,
	extra: "cape",
	main: 2765122,
	trim: 15783050,
	dark: 1053724,
	glow: 15783050
}), skin("stock", "dread", "Issue", "Siege gray and a warning stripe.", "free"), skin("ember", "dread", "Ember", "Kiln plating and a horned helm.", "road", {
	extra: "horns",
	main: 4861992,
	trim: 16738858,
	dark: 1707274,
	glow: 16730650
}), skin("ironclad", "dread", "Ironclad", "Parade armor with a crown of bolts.", "gems", {
	cost: 12,
	extra: "crown",
	main: 14015462,
	trim: 10474751,
	dark: 2371652,
	glow: 8308991
}), skin("stock", "vesper", "Issue", "Storm white and arc rings.", "free"), skin("aurora", "vesper", "Aurora", "Ribbon cape and a polar glow.", "road", {
	extra: "cape",
	main: 16050687,
	trim: 13986815,
	dark: 2758720,
	glow: 14912511
}), skin("glacier", "vesper", "Glacier", "Ice plate and a crystal crown.", "coins", {
	cost: 220,
	extra: "crown",
	main: 15203327,
	trim: 10153983,
	dark: 1193020,
	glow: 12121855
}), skin("stock", "havoc", "Issue", "Ring leather and furnace fists.", "free"), skin("magma", "havoc", "Magma", "Cracked stone and a horned brow.", "road", {
	extra: "horns",
	main: 5909026,
	trim: 16734762,
	dark: 1838088,
	glow: 16726544
}), skin("dune", "havoc", "Dune", "Sun-bleached wraps and a desert cape.", "gems", {
	cost: 10,
	extra: "cape",
	main: 15782560,
	trim: 12876346,
	dark: 4861976,
	glow: 16756768
}), skin("stock", "kestrel", "Issue", "Range coat and a halo sight.", "free"), skin("halo", "kestrel", "Halo", "Procession white and taller wings.", "road", {
	extra: "wings",
	main: 16775920,
	trim: 16773552,
	dark: 4866096,
	glow: 16774084
}), skin("nightwing", "kestrel", "Nightwing", "Dusk feathers and a violet visor.", "coins", {
	cost: 260,
	extra: "visor",
	main: 2893904,
	trim: 12166911,
	dark: 1315368,
	glow: 13154047
});
function operatorById(id) {
	return OPERATORS.find((o) => o.id === id) ?? OPERATORS[0];
}
function gunById(id) {
	return GUNS$1.find((g) => g.id === id) ?? GUNS$1[0];
}
function modeTime(mode) {
	if (mode === "last") return 50;
	if (mode === "scrap") return 70;
	return 75;
}
function modeGoal(mode) {
	if (mode === "scrap") return 8;
	if (mode === "cache") return 80;
	if (mode === "vault") return 4200;
	if (mode === "lock") return 100;
	return 1;
}
function wallsFor(map) {
	const h = 1.65;
	if (map === "yard") return [
		box(-1.35, 1.35, -1.35, 1.35, h),
		box(-8.2, -4.8, -8.2, -5.1, h),
		box(4.8, 8.2, -8.2, -5.1, h),
		box(-8.2, -4.8, 5.1, 8.2, h),
		box(4.8, 8.2, 5.1, 8.2, h),
		box(-2.4, 2.4, -6.5, -4.7, h),
		box(-2.4, 2.4, 4.7, 6.5, h)
	];
	if (map === "reactor") {
		const pillars = [];
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * Math.PI * 2 + Math.PI / 8;
			const cx = Math.cos(a) * 7.1;
			const cz = Math.sin(a) * 7.1;
			pillars.push(box(cx - .75, cx + .75, cz - .75, cz + .75, h));
		}
		return pillars;
	}
	return [
		box(-4.3, -2.55, -11, -1.15, h),
		box(-4.3, -2.55, 1.15, 11, h),
		box(2.55, 4.3, -11, -1.15, h),
		box(2.55, 4.3, 1.15, 11, h),
		box(-11.2, -6.4, -1.15, 1.15, h),
		box(6.4, 11.2, -1.15, 1.15, h)
	];
}
function spawnsFor(map) {
	if (map === "cargo") return [
		{
			x: 0,
			z: 11.2
		},
		{
			x: -11,
			z: 0
		},
		{
			x: 11,
			z: 0
		},
		{
			x: 0,
			z: -11.2
		}
	];
	if (map === "reactor") return [
		{
			x: 0,
			z: 11.1
		},
		{
			x: 10.2,
			z: -4.2
		},
		{
			x: -10.2,
			z: -4.2
		},
		{
			x: 0,
			z: -11.1
		}
	];
	return [
		{
			x: 0,
			z: 10.4
		},
		{
			x: -10,
			z: -8.6
		},
		{
			x: 10,
			z: -8.6
		},
		{
			x: 0,
			z: -10.4
		}
	];
}
function box(minX, maxX, minZ, maxZ, h) {
	return {
		minX,
		maxX,
		minZ,
		maxZ,
		h
	};
}
function skin(id, operator, name, blurb, source, opts) {
	const base = STOCK_LOOK[operator];
	const src = source === "coins" ? {
		kind: "coins",
		cost: opts?.cost ?? 200
	} : source === "gems" ? {
		kind: "gems",
		cost: opts?.cost ?? 10
	} : source === "road" ? { kind: "road" } : { kind: "free" };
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
		source: src
	};
}
var api = null;
function getAudio() {
	if (!api) api = createAudio();
	return api;
}
function createAudio() {
	let ctx = null;
	let musicTimer = 0;
	let beat = 0;
	const context = () => {
		if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
		if (ctx.state === "suspended") ctx.resume();
		return ctx;
	};
	const tone = (freq, dur, type, gain, slide = 0) => {
		const c = ctx;
		if (!c) return;
		const t = c.currentTime;
		const osc = c.createOscillator();
		const g = c.createGain();
		osc.type = type;
		osc.frequency.setValueAtTime(freq, t);
		if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
		g.gain.setValueAtTime(gain, t);
		g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
		osc.connect(g);
		g.connect(c.destination);
		osc.start(t);
		osc.stop(t + dur + .02);
	};
	const noise = (dur, gain) => {
		const c = ctx;
		if (!c) return;
		const n = Math.floor(c.sampleRate * dur);
		const buf = c.createBuffer(1, n, c.sampleRate);
		const data = buf.getChannelData(0);
		for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
		const src = c.createBufferSource();
		src.buffer = buf;
		const filter = c.createBiquadFilter();
		filter.type = "highpass";
		filter.frequency.value = 900;
		const g = c.createGain();
		g.gain.value = gain;
		src.connect(filter);
		filter.connect(g);
		g.connect(c.destination);
		src.start();
	};
	return {
		unlock() {
			context();
		},
		shoot(heavy) {
			context();
			if (heavy) {
				tone(180, .12, "sawtooth", .05, -80);
				noise(.08, .04);
			} else {
				tone(520 + Math.random() * 80, .06, "square", .035, -220);
				noise(.04, .025);
			}
		},
		hit() {
			context();
			tone(240, .07, "triangle", .04, -100);
		},
		kill() {
			context();
			tone(140, .18, "sawtooth", .06, -70);
			tone(420, .12, "square", .03, 180);
		},
		super() {
			context();
			tone(220, .22, "sawtooth", .06, 260);
			tone(90, .28, "sine", .05, -30);
		},
		ui() {
			context();
			tone(660, .05, "square", .03);
		},
		tick(n) {
			context();
			tone(n <= 1 ? 880 : 520, .07, "square", .04);
		},
		go() {
			context();
			tone(220, .16, "sawtooth", .06, 200);
			tone(440, .14, "square", .04, 120);
		},
		win() {
			context();
			tone(523, .12, "square", .05);
			setTimeout(() => tone(659, .12, "square", .05), 110);
			setTimeout(() => tone(784, .2, "square", .05), 220);
		},
		lose() {
			context();
			tone(300, .18, "triangle", .05, -80);
			setTimeout(() => tone(180, .28, "sawtooth", .04, -40), 160);
		},
		music(dt, on, muted) {
			if (!on || muted) return;
			if (!ctx) return;
			musicTimer -= dt;
			if (musicTimer > 0) return;
			musicTimer = beat % 4 === 0 ? .42 : .28;
			const root = beat % 8 < 4 ? 55 : 49;
			tone(root, .09, "sine", .018);
			if (beat % 2 === 0) tone(root * 4, .04, "square", .008);
			beat++;
		}
	};
}
var KEY = "fluxpit-save-v1";
var defaults = {
	version: 1,
	operatorId: "alpha",
	gunId: "pulse",
	mapId: "yard",
	bestKills: 0,
	wins: 0,
	matches: 0,
	shake: true,
	muted: false
};
var OPS = [
	"alpha",
	"dread",
	"vesper",
	"havoc",
	"kestrel"
];
var GUNS = [
	"pulse",
	"spindle",
	"arcbolt",
	"shredder",
	"longrail"
];
var LEGACY_OP = {
	prophet: "vesper",
	ruin: "havoc",
	seraph: "kestrel"
};
var LEGACY_GUN = {
	scythe: "spindle",
	tempest: "arcbolt",
	ripper: "shredder",
	annihilator: "longrail"
};
function asOperator(value) {
	const raw = String(value ?? "");
	if (OPS.includes(raw)) return raw;
	return LEGACY_OP[raw] ?? "alpha";
}
function asGun(value, fallback) {
	const raw = String(value ?? "");
	if (GUNS.includes(raw)) return raw;
	return LEGACY_GUN[raw] ?? fallback;
}
function readSave() {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed.version !== 1) return null;
		const operatorId = asOperator(parsed.operatorId);
		const gunId = asGun(parsed.gunId, operatorById(operatorId).gun);
		const mapId = parsed.mapId === "reactor" || parsed.mapId === "cargo" || parsed.mapId === "yard" ? parsed.mapId : "yard";
		return {
			...defaults,
			...parsed,
			version: 1,
			operatorId,
			gunId,
			mapId,
			bestKills: Number(parsed.bestKills) || 0,
			wins: Number(parsed.wins) || 0,
			matches: Number(parsed.matches) || 0,
			shake: parsed.shake !== false,
			muted: parsed.muted === true
		};
	} catch {
		return null;
	}
}
function writeSave(state) {
	const save = {
		version: 1,
		operatorId: state.operatorId,
		gunId: state.gunId,
		mapId: state.mapId,
		bestKills: state.bestKills,
		wins: state.wins,
		matches: state.matches,
		shake: state.shake,
		muted: state.muted
	};
	try {
		localStorage.setItem(KEY, JSON.stringify(save));
	} catch {}
}
var usePit = create((set, get) => ({
	...defaults,
	screen: "lobby",
	result: null,
	hydrate: () => {
		const saved = readSave();
		if (!saved) {
			if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) set({ shake: false });
			return;
		}
		set(saved);
	},
	setOperator: (id) => {
		const gun = operatorById(id).gun;
		set({
			operatorId: id,
			gunId: gun
		});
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
	toggleShake: () => {
		set({ shake: !get().shake });
		writeSave(get());
	},
	toggleMuted: () => {
		set({ muted: !get().muted });
		writeSave(get());
	},
	deploy: () => set({
		screen: "match",
		result: null
	}),
	finish: (result) => {
		set({
			screen: "results",
			result,
			bestKills: Math.max(get().bestKills, result.kills),
			wins: get().wins + (result.won ? 1 : 0),
			matches: get().matches + 1
		});
		writeSave(get());
	},
	rematch: () => set({
		screen: "match",
		result: null
	}),
	lobby: () => set({ screen: "lobby" })
}));
var GLOW = {
	alpha: 4120773,
	dread: 16727406,
	vesper: 7255807,
	havoc: 16756768,
	kestrel: 15783050
};
function PreviewStage({ operator, gun }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!ref.current) return;
		let dead = false;
		let cleanup = () => {};
		(async () => {
			const THREE = await import("../_libs/three.mjs").then((n) => n.n);
			const { disposeTree, makeCharacter } = await import("./meshes-CIyhih86.mjs");
			if (dead || !ref.current) return;
			const host = ref.current;
			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(32, 1, .1, 40);
			camera.position.set(1.55, 1.85, 3.35);
			camera.lookAt(0, 1.05, 0);
			const renderer = new THREE.WebGLRenderer({
				antialias: true,
				alpha: true
			});
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
			renderer.setClearColor(0, 0);
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			host.appendChild(renderer.domElement);
			const char = makeCharacter(operator, gun);
			scene.add(char);
			scene.add(new THREE.HemisphereLight(14017279, 1445912, 1.15));
			const key = new THREE.DirectionalLight(16774378, 1.7);
			key.position.set(3, 6, 4);
			scene.add(key);
			const rim = new THREE.PointLight(GLOW[operator], 12, 9);
			rim.position.set(-1.6, 2.2, -1.2);
			scene.add(rim);
			const disc = new THREE.Mesh(new THREE.CircleGeometry(1.35, 40), new THREE.MeshStandardMaterial({
				color: 1185054,
				metalness: .45,
				roughness: .55
			}));
			disc.rotation.x = -Math.PI / 2;
			scene.add(disc);
			const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, .03, 8, 40), new THREE.MeshStandardMaterial({
				color: GLOW[operator],
				emissive: GLOW[operator],
				emissiveIntensity: 1.4
			}));
			ring.rotation.x = Math.PI / 2;
			ring.position.y = .03;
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
			const loop = (now) => {
				if (dead) return;
				const t = (now - t0) / 1e3;
				char.rotation.y = t * .5;
				const body = char.getObjectByName("body");
				if (body) body.position.y = Math.sin(t * 2.1) * .04;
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
	}, [operator, gun]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		className: "absolute inset-0"
	});
}
var ICONS = {
	alpha: Crosshair,
	dread: Bot,
	vesper: Zap,
	havoc: Orbit,
	kestrel: Target
};
var BORDER = {
	alpha: "border-op-alpha",
	dread: "border-op-dread",
	vesper: "border-op-vesper",
	havoc: "border-op-havoc",
	kestrel: "border-op-kestrel"
};
var TEXT$1 = {
	alpha: "text-op-alpha",
	dread: "text-op-dread",
	vesper: "text-op-vesper",
	havoc: "text-op-havoc",
	kestrel: "text-op-kestrel"
};
function Lobby() {
	const operatorId = usePit((s) => s.operatorId);
	const gunId = usePit((s) => s.gunId);
	const mapId = usePit((s) => s.mapId);
	const bestKills = usePit((s) => s.bestKills);
	const wins = usePit((s) => s.wins);
	const muted = usePit((s) => s.muted);
	const shake = usePit((s) => s.shake);
	const setOperator = usePit((s) => s.setOperator);
	const setGun = usePit((s) => s.setGun);
	const setMap = usePit((s) => s.setMap);
	const toggleMuted = usePit((s) => s.toggleMuted);
	const toggleShake = usePit((s) => s.toggleShake);
	const deploy = usePit((s) => s.deploy);
	const op = operatorById(operatorId);
	const click = (fn) => {
		getAudio().unlock();
		getAudio().ui();
		fn();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh flex-col bg-bg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center justify-between gap-3 border-b border-border px-3 py-3 md:px-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid size-11 place-items-center bg-primary font-display text-sm text-primary-fg",
					children: "FP"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xl leading-none tracking-wide text-fg",
					children: "FLUX PIT"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: "Specialist brawl"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hidden items-center gap-1 text-xs text-muted sm:flex",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "size-4 text-amber" }),
							wins,
							" wins · best ",
							bestKills
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": muted ? "Unmute" : "Mute",
						className: "grid size-11 place-items-center border border-border bg-surface text-fg",
						onClick: () => click(toggleMuted),
						children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "size-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": shake,
						"aria-label": "Toggle screen shake",
						className: `grid size-11 place-items-center border bg-surface ${shake ? "border-accent text-accent" : "border-border text-muted"}`,
						onClick: () => click(toggleShake),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Vibrate, { className: "size-5" })
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 md:flex-row md:overflow-hidden md:p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "order-2 min-w-0 md:order-1 md:flex md:w-60 md:flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 font-display text-xs tracking-widest text-muted",
						children: "OPERATORS"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 overflow-x-auto pb-1 md:flex-1 md:flex-col md:overflow-y-auto",
						children: OPERATORS.map((item) => {
							const Icon = ICONS[item.id];
							const on = item.id === operatorId;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => click(() => setOperator(item.id)),
								className: `flex min-h-16 w-44 shrink-0 items-center gap-3 border bg-surface px-3 text-left md:w-auto ${on ? `${BORDER[item.id]} bg-surface-2` : "border-border"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `grid size-10 place-items-center border border-border bg-bg ${TEXT$1[item.id]}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-display text-sm tracking-wide",
									children: item.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-xs text-muted",
									children: [item.role, item.starter ? " · starter" : ""]
								})] })]
							}, item.id);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "order-1 flex min-h-56 flex-1 flex-col md:order-2 md:min-h-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative min-h-56 flex-1 overflow-hidden border border-border bg-surface md:min-h-72",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,color-mix(in_oklab,var(--color-accent)_18%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--color-accent)_12%,transparent)_1px,transparent_1px)] [background-size:28px_28px]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewStage, {
								operator: operatorId,
								gun: gunId
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/80 to-transparent p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: `font-display text-xs tracking-widest ${TEXT$1[op.id]}`,
										children: [op.starter ? "STARTER · " : "", op.role.toUpperCase()]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-4xl tracking-wide text-fg md:text-5xl",
										children: op.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "max-w-md text-sm text-muted",
										children: op.blurb
									})
								]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "order-3 flex w-full shrink-0 flex-col gap-3 md:w-80 md:overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 font-display text-xs tracking-widest text-muted",
							children: "GUN"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-1 md:overflow-visible",
							children: GUNS$1.map((gun) => {
								const on = gun.id === gunId;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => click(() => setGun(gun.id)),
									className: `w-44 shrink-0 border px-3 py-2 text-left md:w-auto ${on ? "border-primary bg-surface-2" : "border-border bg-surface"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-display text-sm tracking-wide",
											children: gun.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted",
											children: gun.tag
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bars, {
										dmg: gun.dmg,
										rate: gun.rate,
										range: gun.range
									})]
								}, gun.id);
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 font-display text-xs tracking-widest text-muted",
								children: "SETTING"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-3 gap-2",
								children: MAPS.map((map) => {
									const on = map.id === mapId;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => click(() => setMap(map.id)),
										className: `min-h-16 border px-2 py-2 text-left ${on ? "border-accent bg-surface-2" : "border-border bg-surface"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapThumb, { id: map.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 block text-xs leading-tight",
											children: map.name
										})]
									}, map.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted",
								children: MAPS.find((m) => m.id === mapId)?.blurb
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border border-border bg-surface px-3 py-2 text-xs text-muted",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Super · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-fg",
									children: op.superName
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: op.superBlurb }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1",
									children: [
										"HP ",
										op.hp.toLocaleString(),
										" · SPD ",
										op.speed.toFixed(1),
										" · 3 ammo, auto reload"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sticky bottom-0 z-20 bg-bg py-2 md:static",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "deploy-btn min-h-14 w-full bg-primary font-display text-xl tracking-widest text-primary-fg",
								onClick: () => click(deploy),
								children: "DEPLOY"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-center text-xs text-muted",
								children: "WASD move · mouse aim · hold click to fire · Q super"
							})]
						})
					]
				})
			]
		})]
	});
}
function Bars({ dmg, rate, range }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "mt-1 flex gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
				label: "DMG",
				value: dmg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
				label: "RATE",
				value: rate
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, {
				label: "RNG",
				value: range
			})
		]
	});
}
function Meter({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex items-center gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flex gap-0.5",
			children: Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-1.5 w-2 ${i < value ? "bg-accent" : "bg-border"}` }, i))
		})]
	});
}
function MapThumb({ id }) {
	if (id === "reactor") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "relative block h-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-0 left-1/2 size-1 -translate-x-1/2 bg-primary" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute bottom-0 left-1/2 size-1 -translate-x-1/2 bg-primary" })
		]
	});
	if (id === "cargo") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex h-6 items-center justify-center gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-5 w-1 bg-amber" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-5 w-1 bg-amber" })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "grid h-6 grid-cols-2 gap-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bg-accent/80" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bg-accent/80" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bg-accent/40" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "bg-accent/40" })
		]
	});
}
function createBus() {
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
		shake: true
	};
}
var BAR = {
	alpha: "bg-op-alpha",
	dread: "bg-op-dread",
	vesper: "bg-op-vesper",
	havoc: "bg-op-havoc",
	kestrel: "bg-op-kestrel"
};
function MatchView() {
	const hostRef = (0, import_react.useRef)(null);
	const busRef = (0, import_react.useRef)(createBus());
	const operatorId = usePit((s) => s.operatorId);
	const gunId = usePit((s) => s.gunId);
	const mapId = usePit((s) => s.mapId);
	const muted = usePit((s) => s.muted);
	const shake = usePit((s) => s.shake);
	const finish = usePit((s) => s.finish);
	const lobby = usePit((s) => s.lobby);
	const [hud, setHud] = (0, import_react.useState)(null);
	const [paused, setPaused] = (0, import_react.useState)(false);
	const [hurt, setHurt] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		busRef.current.muted = muted;
		busRef.current.shake = shake;
	}, [muted, shake]);
	(0, import_react.useEffect)(() => {
		const host = hostRef.current;
		if (!host) return;
		const bus = busRef.current;
		bus.paused = false;
		let stop = () => {};
		let dead = false;
		const qa = new URLSearchParams(window.location.search).has("qa");
		import("./engine-DEfaItl7.mjs").then((mod) => {
			if (dead) return;
			stop = mod.mountMatch(host, {
				operator: operatorId,
				gun: gunId,
				map: mapId,
				bus,
				qa,
				onHud: setHud,
				onEnd: (result) => {
					if (!bus.muted) {
						if (result.won) getAudio().win();
						else getAudio().lose();
					}
					finish(result);
				}
			});
		});
		return () => {
			dead = true;
			stop();
		};
	}, [
		operatorId,
		gunId,
		mapId,
		finish
	]);
	(0, import_react.useEffect)(() => {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-dvh w-full overflow-hidden bg-bg touch-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: hostRef,
				className: "absolute inset-0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `pointer-events-none absolute inset-0 z-10 ${hurt ? "hurt-vignette" : ""}` }),
			hud && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-0 z-20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-2 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Pause",
								className: "pointer-events-auto grid size-11 place-items-center border border-border bg-bg/80 text-fg",
								onClick: togglePause,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-28 border border-border bg-bg/80 px-3 py-2 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display text-2xl leading-none text-fg",
									children: formatTime(hud.time)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted",
									children: [
										hud.kills,
										" drops · ",
										hud.deaths,
										" down"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-36 space-y-1 border border-border bg-bg/80 p-2",
								children: hud.enemies.map((enemy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-xs text-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: enemy.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: enemy.alive ? "" : "out" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1.5 bg-border",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `h-full ${BAR[enemy.operator]}`,
										style: { width: `${enemy.alive ? enemy.hp / enemy.maxHp * 100 : 0}%` }
									})
								})] }, enemy.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute top-20 left-3 max-w-56 space-y-1",
						children: hud.feed.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bg-bg/70 px-2 py-1 text-xs text-fg",
							children: line
						}, `${line}-${i}`))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute inset-x-0 bottom-36 flex flex-col items-center gap-2 px-3 md:bottom-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-56",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-1 flex justify-between text-xs text-muted",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "HP" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: Math.ceil(hud.hp) })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-3 border border-border bg-bg/80",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-primary",
									style: { width: `${hud.hp / hud.maxHp * 100}%` }
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2",
							children: Array.from({ length: hud.maxAmmo }, (_, i) => {
								const full = i < hud.ammo;
								const partial = i === hud.ammo;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "relative h-4 w-4 rotate-45 border border-accent bg-bg/80",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute inset-0 bg-accent",
										style: { opacity: full ? 1 : partial ? hud.reload : .15 }
									})
								}, i);
							})
						})]
					}),
					hud.phase === "countdown" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 grid place-items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-7xl text-primary",
							children: hud.countdown < .55 ? "BRAWL" : Math.ceil(hud.countdown)
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-x-0 bottom-0 z-30 flex items-end justify-between p-3 md:hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stick, {
						label: "MOVE",
						onChange: (x, y, active) => {
							busRef.current.moveX = active ? x : 0;
							busRef.current.moveZ = active ? y : 0;
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Super",
						className: `mb-24 grid size-16 place-items-center border border-amber bg-bg/80 text-amber ${hud && hud.super >= 100 ? "super-ready bg-amber text-amber-fg" : ""}`,
						onPointerDown: (e) => {
							e.preventDefault();
							busRef.current.superEdge = true;
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "size-7" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stick, {
						label: "FIRE",
						onChange: (x, y, active) => {
							busRef.current.aimStick = active;
							busRef.current.aimX = active ? x : 0;
							busRef.current.aimZ = active ? y : 0;
						}
					})
				]
			}),
			paused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 z-40 grid place-items-center bg-bg/80 p-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm border border-border bg-surface p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl",
							children: "HOLD"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: "The pit waits."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-12 bg-primary font-display text-primary-fg",
								onClick: togglePause,
								children: "RESUME"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-12 border border-border font-display",
								onClick: lobby,
								children: "QUIT TO LOBBY"
							})]
						})
					]
				})
			})
		]
	});
}
function Stick({ label, onChange }) {
	const ref = (0, import_react.useRef)(null);
	const [knob, setKnob] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const update = (clientX, clientY, active) => {
		const el = ref.current;
		if (!el || !active) {
			setKnob({
				x: 0,
				y: 0
			});
			onChange(0, 0, false);
			return;
		}
		const rect = el.getBoundingClientRect();
		const max = rect.width * .34;
		let x = clientX - (rect.left + rect.width / 2);
		let y = clientY - (rect.top + rect.height / 2);
		const len = Math.hypot(x, y) || 1;
		if (len > max) {
			x = x / len * max;
			y = y / len * max;
		}
		setKnob({
			x,
			y
		});
		const nx = x / max;
		const ny = y / max;
		if (Math.hypot(nx, ny) < .18) onChange(0, 0, true);
		else onChange(nx, ny, true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		className: "relative grid size-28 place-items-center rounded-full border border-border bg-bg/70",
		onPointerDown: (e) => {
			e.currentTarget.setPointerCapture(e.pointerId);
			update(e.clientX, e.clientY, true);
		},
		onPointerMove: (e) => {
			if (e.currentTarget.hasPointerCapture(e.pointerId)) update(e.clientX, e.clientY, true);
		},
		onPointerUp: (e) => {
			if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
			update(0, 0, false);
		},
		onPointerCancel: () => update(0, 0, false),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-display text-xs tracking-widest text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute size-12 rounded-full border border-accent bg-surface-2",
			style: { transform: `translate(${knob.x}px, ${knob.y}px)` }
		})]
	});
}
function formatTime(seconds) {
	const s = Math.max(0, Math.ceil(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
var TEXT = {
	alpha: "text-op-alpha",
	dread: "text-op-dread",
	vesper: "text-op-vesper",
	havoc: "text-op-havoc",
	kestrel: "text-op-kestrel"
};
function Results() {
	const result = usePit((s) => s.result);
	const rematch = usePit((s) => s.rematch);
	const lobby = usePit((s) => s.lobby);
	const best = usePit((s) => s.bestKills);
	if (!result) return null;
	const click = (fn) => {
		getAudio().ui();
		fn();
	};
	const title = result.won ? "PIT CHAMPION" : `PLACE ${result.place}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh flex-col items-center overflow-y-auto bg-bg px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-xs tracking-widest text-accent",
				children: "MATCH OVER"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-center font-display text-5xl text-fg",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-muted",
				children: [
					result.kills,
					" drops · ",
					result.deaths,
					" downs · ",
					result.dealt.toLocaleString(),
					" damage · best ",
					best
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-6 w-full max-w-md space-y-2",
				children: result.rows.map((row, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `flex items-center justify-between border px-3 py-3 ${row.isPlayer ? "border-primary bg-surface-2" : "border-border bg-surface"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-xl text-muted",
							children: index + 1
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `block font-display ${TEXT[row.operator]}`,
							children: row.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: operatorById(row.operator).role
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-right text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block font-display",
							children: [row.kills, " K"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted",
							children: [row.deaths, " D"]
						})]
					})]
				}, row.name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid w-full max-w-md gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-14 bg-primary font-display text-lg text-primary-fg",
					onClick: () => click(rematch),
					children: "REMATCH"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-12 border border-border font-display",
					onClick: () => click(lobby),
					children: "LOBBY"
				})]
			})
		]
	});
}
function GameApp() {
	const screen = usePit((s) => s.screen);
	const hydrate = usePit((s) => s.hydrate);
	(0, import_react.useEffect)(() => {
		hydrate();
		const unlock = () => getAudio().unlock();
		window.addEventListener("pointerdown", unlock);
		return () => window.removeEventListener("pointerdown", unlock);
	}, [hydrate]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "h-dvh overflow-hidden bg-bg text-fg",
		children: [
			screen === "lobby" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lobby, {}),
			screen === "match" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchView, {}),
			screen === "results" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Results, {})
		]
	});
}
var routes_exports = /* @__PURE__ */ __exportAll({ component: () => SplitComponent });
var SplitComponent = GameApp;
//#endregion
export { MAPS as a, VAULT_HALF as c, modeTime as d, operatorById as f, LOCK_ZONES as i, gunById as l, wallsFor as m, getAudio as n, OPERATORS as o, spawnsFor as p, ARENA as r, STAR_SPAWN as s, routes_exports as t, modeGoal as u };
