import { A as RingGeometry, C as Plane, D as PointsMaterial, E as Points, F as Vector2, I as Vector3, M as Scene, N as SphereGeometry, O as Raycaster, P as TorusGeometry, S as PerspectiveCamera, T as PointLight, _ as LineBasicMaterial, a as BufferGeometry, b as MeshStandardMaterial, c as Color, d as Fog, g as Line, h as InstancedMesh, i as BufferAttribute, j as SRGBColorSpace, k as RepeatWrapping, m as InstancedBufferAttribute, o as CanvasTexture, p as HemisphereLight, r as BoxGeometry, s as CircleGeometry, t as WebGLRenderer, u as DirectionalLight, v as Mesh, w as PlaneGeometry, x as Object3D, y as MeshBasicMaterial } from "../_libs/three.mjs";
import { disposeTree, makeCharacter } from "./meshes-CIyhih86.mjs";
import { a as MAPS, c as VAULT_HALF, d as modeTime, f as operatorById, i as LOCK_ZONES, l as gunById, m as wallsFor, n as getAudio, o as OPERATORS, p as spawnsFor, r as ARENA, s as STAR_SPAWN, u as modeGoal } from "./routes-BA6RSlju.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/engine-DEfaItl7.js
var BULLETS = 72;
var ZONES = 4;
function createMatch(opts) {
	const map = opts.map;
	const mode = opts.mode ?? "scrap";
	const spawns = spawnsFor(map);
	const playerOp = operatorById(opts.operator);
	const fighters = [playerOp, ...OPERATORS.filter((o) => o.id !== playerOp.id).slice(0, 3)].map((op, i) => {
		const spawn = spawns[i] ?? spawns[0];
		const gun = i === 0 ? opts.gun : op.gun;
		return {
			id: i,
			name: op.name,
			operator: op.id,
			gun,
			isPlayer: i === 0,
			x: spawn.x,
			z: spawn.z,
			yaw: Math.atan2(-spawn.x, -spawn.z || -1),
			hp: op.hp,
			maxHp: op.hp,
			speed: op.speed,
			radius: op.radius,
			ammo: 3,
			maxAmmo: 3,
			reload: 0,
			cd: 0,
			super: i === 0 ? 18 : 0,
			buff: 0,
			alive: true,
			respawn: 0,
			invuln: .4,
			flash: 0,
			slow: 0,
			kills: 0,
			deaths: 0,
			dealt: 0
		};
	});
	const bullets = Array.from({ length: BULLETS }, () => emptyBullet());
	const zones = Array.from({ length: ZONES }, () => ({
		on: false,
		x: 0,
		z: 0,
		r: 3,
		ttl: 0,
		dps: 0,
		owner: 0,
		cool: 0
	}));
	const walls = wallsFor(map);
	if (mode === "vault") walls.push({
		minX: -VAULT_HALF,
		maxX: VAULT_HALF,
		minZ: -VAULT_HALF,
		maxZ: VAULT_HALF,
		h: 1.7
	});
	const state = {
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
		vaultHp: 9e3,
		vaultMax: 9e3
	};
	return {
		state,
		step(input, dt) {
			const events = [];
			const stepDt = Math.min(dt, .05);
			state.clock += stepDt;
			tickFighterTimers(state, stepDt);
			if (state.phase === "countdown") {
				state.countdown -= stepDt;
				aimFighter(state.fighters[0], input, state);
				if (state.countdown <= 0) {
					state.phase = "live";
					state.countdown = 0;
					events.push({ t: "go" });
				}
				return events;
			}
			if (state.phase === "done") return events;
			state.timeLeft -= stepDt;
			const inputs = state.fighters.map((f) => f.isPlayer ? input : botInput(state, f));
			for (let i = 0; i < state.fighters.length; i++) {
				const f = state.fighters[i];
				const inp = inputs[i];
				if (!f.alive) continue;
				aimFighter(f, inp, state);
				moveFighter(state, f, inp, stepDt);
			}
			separate(state);
			for (let i = 0; i < state.fighters.length; i++) {
				const f = state.fighters[i];
				const inp = inputs[i];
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
		}
	};
}
function mapAccent(id) {
	return MAPS.find((m) => m.id === id)?.accent ?? 4120773;
}
function hazardEnabled(id) {
	return MAPS.find((m) => m.id === id)?.hazard ?? false;
}
function emptyBullet() {
	return {
		on: false,
		x: 0,
		z: 0,
		vx: 0,
		vz: 0,
		dmg: 0,
		ttl: 0,
		owner: 0,
		r: .2,
		pierce: false,
		homing: false,
		blast: 0,
		chain: 0,
		kind: 0,
		hit: 0
	};
}
function tickFighterTimers(state, dt) {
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
function respawn(state, f) {
	let best = state.spawns[0];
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
	f.cd = .25;
	f.reload = 0;
}
function aimFighter(f, input, state) {
	if (input.aimMode === "point") {
		const dx = input.aimX - f.x;
		const dz = input.aimZ - f.z;
		if (dx * dx + dz * dz > .04) f.yaw = Math.atan2(dx, dz);
	} else if (input.aimMode === "dir") {
		if (input.aimX * input.aimX + input.aimZ * input.aimZ > .01) f.yaw = Math.atan2(input.aimX, input.aimZ);
	}
	if (!f.isPlayer) return;
	const gun = gunById(f.gun);
	const range = gun.speed * gun.ttl;
	let best = null;
	let bestAbs = .3;
	for (const o of state.fighters) {
		if (!o.alive || o.id === f.id) continue;
		const dx = o.x - f.x;
		const dz = o.z - f.z;
		if (Math.hypot(dx, dz) > range) continue;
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
	f.yaw += diff * .2;
}
function moveFighter(state, f, input, dt) {
	let mx = input.moveX;
	let mz = input.moveZ;
	const len = Math.hypot(mx, mz);
	if (len > 1) {
		mx /= len;
		mz /= len;
	}
	const spd = f.speed * (f.slow > 0 ? .52 : 1);
	const dx = mx * spd * dt;
	const dz = mz * spd * dt;
	const nx = f.x + dx;
	if (!blocked(state, nx, f.z, f.radius)) f.x = nx;
	const nz = f.z + dz;
	if (!blocked(state, f.x, nz, f.radius)) f.z = nz;
	f.x = clamp(f.x, -ARENA + f.radius, ARENA - f.radius);
	f.z = clamp(f.z, -ARENA + f.radius, ARENA - f.radius);
}
function separate(state) {
	const list = state.fighters;
	for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
		const a = list[i];
		const b = list[j];
		if (!a.alive || !b.alive) continue;
		let dx = b.x - a.x;
		let dz = b.z - a.z;
		const dist = Math.hypot(dx, dz) || 1e-4;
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
function reload(f, dt) {
	if (f.ammo >= f.maxAmmo) {
		f.reload = 0;
		return;
	}
	f.reload += dt;
	const need = gunById(f.gun).reload * (f.buff > 0 && f.operator === "alpha" ? .42 : 1);
	if (f.reload >= need) {
		f.reload -= need;
		f.ammo = Math.min(f.maxAmmo, f.ammo + 1);
	}
}
function shoot(state, f, events) {
	if (f.cd > 0 || f.ammo < 1 || state.phase !== "live") return;
	const gun = gunById(f.gun);
	f.ammo -= 1;
	f.cd = gun.cooldown * (f.buff > 0 && f.operator === "alpha" ? .4 : 1);
	const pierce = gun.pierce || f.buff > 0 && f.operator === "alpha";
	for (let i = 0; i < gun.pellets; i++) {
		const spread = (hash$1(state.clock * 17 + f.id * 3 + i) - .5) * gun.spread;
		const yaw = f.yaw + spread;
		spawnBullet(state, {
			x: f.x + Math.sin(yaw) * (f.radius + .35),
			z: f.z + Math.cos(yaw) * (f.radius + .35),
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
			kind: gun.pellets > 1 ? 1 : pierce ? 2 : 0
		});
	}
	events.push({
		t: "shoot",
		id: f.id,
		gun: f.gun,
		heavy: gun.damage > 700 || gun.pellets > 1
	});
}
function castSuper(state, f, events) {
	if (f.super < 100 || state.phase !== "live") return;
	f.super = 0;
	events.push({
		t: "super",
		id: f.id
	});
	events.push({
		t: "shake",
		a: f.isPlayer ? .75 : .4
	});
	if (f.operator === "alpha") {
		f.buff = 2.5;
		return;
	}
	if (f.operator === "dread") {
		for (let i = 0; i < 7; i++) {
			const yaw = f.yaw + (i - 3) * .16;
			spawnBullet(state, {
				x: f.x + Math.sin(yaw) * .9,
				z: f.z + Math.cos(yaw) * .9,
				vx: Math.sin(yaw) * 15,
				vz: Math.cos(yaw) * 15,
				dmg: 240,
				ttl: 1.35,
				owner: f.id,
				r: .28,
				pierce: false,
				homing: true,
				blast: 1.55,
				chain: 0,
				kind: 3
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
		z.cool = .05;
		return;
	}
	if (f.operator === "havoc") {
		events.push({
			t: "blast",
			x: f.x,
			z: f.z
		});
		for (const o of state.fighters) {
			if (o.id === f.id || !o.alive) continue;
			const dx = o.x - f.x;
			const dz = o.z - f.z;
			if (Math.hypot(dx, dz) < 4.5 + o.radius) hurt(state, o, 940, dx, dz, 7.5, f.id, events);
		}
		return;
	}
	spawnBullet(state, {
		x: f.x + Math.sin(f.yaw) * .9,
		z: f.z + Math.cos(f.yaw) * .9,
		vx: Math.sin(f.yaw) * 48,
		vz: Math.cos(f.yaw) * 48,
		dmg: 1700,
		ttl: .62,
		owner: f.id,
		r: .42,
		pierce: true,
		homing: false,
		blast: 0,
		chain: 0,
		kind: 2
	});
}
function stepBullets(state, dt, events) {
	for (const b of state.bullets) {
		if (!b.on) continue;
		if (b.homing) steerHoming(state, b, dt);
		b.ttl -= dt;
		b.x += b.vx * dt;
		b.z += b.vz * dt;
		if (b.ttl <= 0 || Math.abs(b.x) > 13.5 || Math.abs(b.z) > 13.5) {
			detonate(state, b, events);
			b.on = false;
			continue;
		}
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
			if ((b.hit & 1 << f.id) !== 0) continue;
			if (Math.hypot(f.x - b.x, f.z - b.z) > f.radius + b.r) continue;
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
function steerHoming(state, b, dt) {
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
	b.vx = b.vx / n * sp;
	b.vz = b.vz / n * sp;
}
function chainFrom(state, from, b, events) {
	let hops = b.chain;
	let x = from.x;
	let z = from.z;
	let mask = b.hit;
	while (hops > 0) {
		let next = null;
		let nd = 3.7;
		for (const f of state.fighters) {
			if (!f.alive || f.id === b.owner || (mask & 1 << f.id) !== 0) continue;
			const d = Math.hypot(f.x - x, f.z - z);
			if (d < nd) {
				nd = d;
				next = f;
			}
		}
		if (!next) break;
		events.push({
			t: "arc",
			x1: x,
			z1: z,
			x2: next.x,
			z2: next.z
		});
		hurt(state, next, b.dmg * .55, next.x - x, next.z - z, .3, b.owner, events);
		mask |= 1 << next.id;
		x = next.x;
		z = next.z;
		hops--;
	}
	b.hit = mask;
}
function detonate(state, b, events) {
	if (b.blast <= 0) return;
	events.push({
		t: "blast",
		x: b.x,
		z: b.z
	});
	for (const f of state.fighters) {
		if (!f.alive || f.id === b.owner) continue;
		if ((b.hit & 1 << f.id) !== 0) continue;
		const dx = f.x - b.x;
		const dz = f.z - b.z;
		if (Math.hypot(dx, dz) < b.blast + f.radius) hurt(state, f, b.dmg * .7, dx, dz, 2.4, b.owner, events);
	}
}
function stepZones(state, dt, events) {
	for (const z of state.zones) {
		if (!z.on) continue;
		z.ttl -= dt;
		z.cool -= dt;
		if (z.ttl <= 0) {
			z.on = false;
			continue;
		}
		if (z.cool > 0) continue;
		z.cool = .25;
		for (const f of state.fighters) {
			if (!f.alive || f.id === z.owner) continue;
			if (Math.hypot(f.x - z.x, f.z - z.z) < z.r + f.radius * .4) {
				f.slow = .28;
				hurt(state, f, z.dps * .25, f.x - z.x, f.z - z.z, .15, z.owner, events);
			}
		}
	}
}
function stepHazard(state, events) {
	if (!hazardEnabled(state.map) || state.phase !== "live") {
		state.hazardOn = false;
		state.hazardGlow = 0;
		return;
	}
	const cycle = 4.4;
	const t = state.clock % cycle;
	state.hazardGlow = t / cycle;
	const on = t > 3.95;
	state.hazardOn = on;
	if (!on) {
		state.hazardArmed = true;
		return;
	}
	if (!state.hazardArmed) return;
	state.hazardArmed = false;
	events.push({
		t: "blast",
		x: 0,
		z: 0
	});
	events.push({
		t: "shake",
		a: .45
	});
	for (const f of state.fighters) {
		if (!f.alive) continue;
		if (Math.hypot(f.x, f.z) < 3.35 + f.radius) hurt(state, f, 820, f.x, f.z, 3.2, -1, events);
	}
}
function hurt(state, victim, dmg, kx, kz, knock, killer, events) {
	if (!victim.alive || victim.invuln > 0) return;
	const amount = Math.max(1, dmg);
	victim.hp -= amount;
	victim.flash = .1;
	const atk = killer >= 0 ? state.fighters[killer] : void 0;
	if (atk && atk.id !== victim.id) {
		atk.super = Math.min(100, atk.super + amount * .052);
		atk.dealt += amount;
	}
	victim.super = Math.min(100, victim.super + amount * .03);
	if (knock > 0) {
		const len = Math.hypot(kx, kz) || 1;
		victim.x = clamp(victim.x + kx / len * knock * .16, -ARENA + victim.radius, ARENA - victim.radius);
		victim.z = clamp(victim.z + kz / len * knock * .16, -ARENA + victim.radius, ARENA - victim.radius);
	}
	events.push({
		t: "hit",
		x: victim.x,
		z: victim.z,
		dmg: Math.round(amount),
		victim: victim.id,
		killer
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
	events.push({
		t: "kill",
		killer,
		victim: victim.id
	});
	events.push({
		t: "shake",
		a: victim.isPlayer || atk?.isPlayer ? .8 : .35
	});
}
function hitVault(state, b, events) {
	if (state.mode !== "vault") return false;
	const bit = 256;
	if ((b.hit & bit) !== 0) return false;
	if (Math.hypot(b.x, b.z) > 1.35 + b.r) return false;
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
		killer: b.owner
	});
	return true;
}
function stepObjective(state, dt) {
	if (state.mode === "cache") {
		if (state.starHolder >= 0) {
			const holder = state.fighters[state.starHolder];
			if (!holder?.alive) state.starHolder = -1;
			else {
				state.starX = holder.x;
				state.starZ = holder.z;
				state.scores[holder.id] = (state.scores[holder.id] ?? 0) + 7.5 * dt;
			}
		}
		if (state.starHolder < 0) for (const f of state.fighters) {
			if (!f.alive) continue;
			if (Math.hypot(f.x - state.starX, f.z - state.starZ) < f.radius + .7) {
				state.starHolder = f.id;
				break;
			}
		}
		return;
	}
	if (state.mode !== "lock") return;
	for (const f of state.fighters) {
		if (!f.alive) continue;
		for (const zone of LOCK_ZONES) if (Math.hypot(f.x - zone.x, f.z - zone.z) < zone.r) state.scores[f.id] = (state.scores[f.id] ?? 0) + 9 * dt;
	}
}
function matchOver(state) {
	if (state.timeLeft <= 0) return true;
	if (state.mode === "scrap") return state.fighters.some((f) => f.kills >= state.goal);
	if (state.mode === "last") return state.fighters.filter((f) => f.alive).length <= 1;
	return state.scores.some((s) => s >= state.goal);
}
function botInput(state, f) {
	const idle = {
		moveX: 0,
		moveZ: 0,
		aimX: 0,
		aimZ: 0,
		aimMode: "idle",
		fire: false,
		super: false
	};
	if (!f.alive) return idle;
	let target = null;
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
	const flee = f.hp < f.maxHp * .28;
	let mx = dx / dist;
	let mz = dz / dist;
	if (flee) {
		mx = -mx;
		mz = -mz;
	} else if (dist < 3.1 && f.gun !== "shredder") {
		mx = -dz / dist;
		mz = dx / dist;
	}
	for (const o of state.fighters) {
		if (o.id === f.id || !o.alive) continue;
		const sx = f.x - o.x;
		const sz = f.z - o.z;
		const sd = Math.hypot(sx, sz);
		if (sd > .001 && sd < 1.8) {
			mx += sx / sd * .85;
			mz += sz / sd * .85;
		}
	}
	const n = Math.hypot(mx, mz) || 1;
	const err = (hash$1(state.clock * 9 + f.id * 13) - .5) * .42;
	const yaw = Math.atan2(dx, dz) + err;
	const gun = gunById(f.gun);
	const range = gun.speed * gun.ttl * .92;
	const fire = los && dist < range && !flee && f.ammo >= 1 && hash$1(state.clock * 5 + f.id) > .18;
	const sup = f.super >= 100 && dist < (f.operator === "havoc" ? 4.2 : 9) && (los || f.operator === "havoc");
	return {
		moveX: mx / n,
		moveZ: mz / n,
		aimX: Math.sin(yaw),
		aimZ: Math.cos(yaw),
		aimMode: "dir",
		fire,
		super: sup
	};
}
function spawnBullet(state, src) {
	const b = state.bullets.find((item) => !item.on);
	if (!b) return;
	Object.assign(b, src, {
		on: true,
		hit: 0
	});
}
function allocZone(state) {
	return state.zones.find((z) => !z.on);
}
function blocked(state, x, z, r) {
	if (Math.abs(x) > 13.5 - r || Math.abs(z) > 13.5 - r) return true;
	return pointNearWall(x, z, r, state.walls);
}
function pointNearWall(x, z, r, walls) {
	for (const w of walls) {
		const cx = clamp(x, w.minX, w.maxX);
		const cz = clamp(z, w.minZ, w.maxZ);
		const dx = x - cx;
		const dz = z - cz;
		if (dx * dx + dz * dz < r * r) return true;
	}
	return false;
}
function pointInWalls(x, z, walls) {
	for (const w of walls) if (x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ) return true;
	return false;
}
function segmentHitsWall(x1, z1, x2, z2, walls) {
	for (let i = 1; i <= 8; i++) {
		const t = i / 8;
		if (pointInWalls(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, walls)) return true;
	}
	return false;
}
function hash$1(n) {
	const x = Math.sin(n * 127.1) * 43758.5453;
	return x - Math.floor(x);
}
function clamp(v, a, b) {
	return Math.max(a, Math.min(b, v));
}
var PARTS = 140;
function mountMatch(host, opts) {
	const audio = getAudio();
	const match = createMatch({
		operator: opts.operator,
		gun: opts.gun,
		map: opts.map,
		qa: opts.qa
	});
	const accent = mapAccent(opts.map);
	const renderer = new WebGLRenderer({
		antialias: true,
		alpha: false,
		powerPreference: "high-performance"
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
	renderer.setClearColor(460813, 1);
	renderer.outputColorSpace = SRGBColorSpace;
	host.appendChild(renderer.domElement);
	renderer.domElement.className = "h-full w-full touch-none";
	const scene = new Scene();
	scene.background = new Color(460813);
	scene.fog = new Fog(460813, 26, 54);
	const camera = new PerspectiveCamera(42, 1, .1, 80);
	scene.add(new HemisphereLight(12043494, 1314840, .95));
	const sun = new DirectionalLight(16773602, 1.35);
	sun.position.set(8, 18, 10);
	scene.add(sun);
	const fill = new PointLight(accent, 6, 28);
	fill.position.set(0, 4, 0);
	scene.add(fill);
	const ground = new Mesh(new PlaneGeometry(40, 40), new MeshStandardMaterial({
		map: gridTexture(accent),
		roughness: .92,
		metalness: .08
	}));
	ground.rotation.x = -Math.PI / 2;
	scene.add(ground);
	const ring = new Mesh(new RingGeometry(ARENA - .15, ARENA + .05, 64), new MeshBasicMaterial({
		color: accent,
		side: 2
	}));
	ring.rotation.x = -Math.PI / 2;
	ring.position.y = .04;
	scene.add(ring);
	const wallMat = new MeshStandardMaterial({
		color: 1712176,
		metalness: .45,
		roughness: .42
	});
	const lipMat = new MeshStandardMaterial({
		color: accent,
		emissive: accent,
		emissiveIntensity: .8,
		roughness: .3
	});
	for (const w of wallsFor(opts.map)) {
		const ww = w.maxX - w.minX;
		const dd = w.maxZ - w.minZ;
		const mesh = new Mesh(new BoxGeometry(ww, w.h, dd), wallMat);
		mesh.position.set((w.minX + w.maxX) / 2, w.h / 2, (w.minZ + w.maxZ) / 2);
		scene.add(mesh);
		const lip = new Mesh(new BoxGeometry(ww + .04, .08, dd + .04), lipMat);
		lip.position.set(mesh.position.x, w.h, mesh.position.z);
		scene.add(lip);
	}
	let hazardMesh = null;
	if (hazardEnabled(opts.map)) {
		hazardMesh = new Mesh(new CircleGeometry(3.35, 40), new MeshBasicMaterial({
			color: 16727406,
			transparent: true,
			opacity: .18,
			depthWrite: false
		}));
		hazardMesh.rotation.x = -Math.PI / 2;
		hazardMesh.position.y = .06;
		scene.add(hazardMesh);
	}
	const zones = [];
	for (let i = 0; i < 4; i++) {
		const mesh = new Mesh(new CircleGeometry(1, 28), new MeshBasicMaterial({
			color: 7255807,
			transparent: true,
			opacity: .28,
			depthWrite: false
		}));
		mesh.rotation.x = -Math.PI / 2;
		mesh.position.y = .07;
		mesh.visible = false;
		scene.add(mesh);
		zones.push(mesh);
	}
	const bulletGeo = new SphereGeometry(.18, 10, 8);
	const bulletMat = new MeshStandardMaterial({
		color: 16777215,
		emissive: 16777215,
		emissiveIntensity: .85,
		roughness: .25
	});
	const bullets = new InstancedMesh(bulletGeo, bulletMat, 72);
	bullets.count = 0;
	bullets.instanceColor = new InstancedBufferAttribute(/* @__PURE__ */ new Float32Array(216), 3);
	scene.add(bullets);
	const dummy = new Object3D();
	const color = new Color();
	const bodies = match.state.fighters.map((f) => {
		const group = makeCharacter(f.operator, f.gun);
		if (f.isPlayer) {
			const marker = new Mesh(new TorusGeometry(.78, .045, 8, 28), new MeshBasicMaterial({ color: 4120773 }));
			marker.rotation.x = Math.PI / 2;
			marker.position.y = .06;
			group.add(marker);
		}
		scene.add(group);
		const light = new PointLight(group.userData.glow, 2.4, 6);
		light.position.y = 1.4;
		group.add(light);
		const mats = [];
		group.traverse((node) => {
			const mesh = node;
			if (mesh.material instanceof MeshStandardMaterial) mats.push(mesh.material);
		});
		return {
			group,
			mats,
			light
		};
	});
	const positions = /* @__PURE__ */ new Float32Array(420);
	const colors = /* @__PURE__ */ new Float32Array(420);
	const pgeo = new BufferGeometry();
	pgeo.setAttribute("position", new BufferAttribute(positions, 3));
	pgeo.setAttribute("color", new BufferAttribute(colors, 3));
	const points = new Points(pgeo, new PointsMaterial({
		size: .22,
		vertexColors: true,
		transparent: true,
		depthWrite: false
	}));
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
		b: 1
	}));
	const floatLayer = document.createElement("div");
	floatLayer.className = "pointer-events-none absolute inset-0 overflow-hidden";
	host.appendChild(floatLayer);
	const floaters = Array.from({ length: 14 }, () => {
		const el = document.createElement("div");
		el.className = "absolute font-display text-lg text-primary";
		el.style.display = "none";
		floatLayer.appendChild(el);
		return {
			el,
			x: 0,
			y: 1.4,
			z: 0,
			life: 0
		};
	});
	const arcs = [];
	const arcMat = new LineBasicMaterial({ color: 10474751 });
	const arcGeo = new BufferGeometry().setFromPoints([new Vector3(), new Vector3()]);
	const arcLines = Array.from({ length: 8 }, () => {
		const line = new Line(arcGeo.clone(), arcMat);
		line.visible = false;
		scene.add(line);
		return line;
	});
	const raycaster = new Raycaster();
	const ndc = new Vector2();
	const plane = new Plane(new Vector3(0, 1, 0), 0);
	const hit = new Vector3();
	const look = new Vector3();
	const projectV = new Vector3();
	const desired = new Vector3();
	const camPos = new Vector3(0, 16, 12);
	const realKeys = /* @__PURE__ */ new Set();
	const injected = /* @__PURE__ */ new Set();
	const mouse = {
		cx: 0,
		cy: 0,
		down: false,
		inside: false
	};
	let fireLatch = false;
	let speed = 0;
	let hurtTick = 0;
	let ended = false;
	let endTimer = 0;
	let hudAcc = 0;
	let trauma = 0;
	let lastCount = -1;
	let hidden = false;
	const feed = [];
	const prev = {
		x: match.state.fighters[0].x,
		z: match.state.fighters[0].z
	};
	const held = (code) => realKeys.has(code) || injected.has(code);
	const onKeyDown = (e) => {
		realKeys.add(e.code);
		if ([
			"Space",
			"ArrowUp",
			"ArrowDown",
			"ArrowLeft",
			"ArrowRight"
		].includes(e.code)) e.preventDefault();
		if (e.code === "KeyQ" || e.code === "KeyF") opts.bus.superEdge = true;
		if (e.code === "Escape") opts.bus.paused = !opts.bus.paused;
	};
	const onKeyUp = (e) => realKeys.delete(e.code);
	const onBlur = () => realKeys.clear();
	const onVis = () => {
		hidden = document.hidden;
	};
	const onMove = (e) => {
		mouse.cx = e.clientX;
		mouse.cy = e.clientY;
		const rect = renderer.domElement.getBoundingClientRect();
		mouse.inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
	};
	const onDown = (e) => {
		if (e.button !== 0) return;
		const target = e.target;
		if (!target || !renderer.domElement.contains(target)) return;
		mouse.down = true;
		fireLatch = true;
	};
	const onUp = () => {
		mouse.down = false;
	};
	const onContext = (e) => e.preventDefault();
	window.addEventListener("keydown", onKeyDown);
	window.addEventListener("keyup", onKeyUp);
	window.addEventListener("blur", onBlur);
	document.addEventListener("visibilitychange", onVis);
	window.addEventListener("pointermove", onMove);
	window.addEventListener("pointerdown", onDown);
	window.addEventListener("pointerup", onUp);
	renderer.domElement.addEventListener("contextmenu", onContext);
	window.__controlsTest = {
		getYaw: () => match.state.fighters[0].yaw,
		getSpeed: () => speed,
		getPos: () => ({
			x: match.state.fighters[0].x,
			z: match.state.fighters[0].z
		}),
		setKeys: (codes) => {
			injected.clear();
			for (const code of codes) injected.add(code);
		}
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
	const frame = (now) => {
		if (disposed) return;
		raf = requestAnimationFrame(frame);
		const raw = Math.min(.05, (now - last) / 1e3);
		last = now;
		const state = match.state;
		const player = state.fighters[0];
		if (!opts.bus.paused && !hidden && state.phase !== "done") {
			acc += raw;
			let steps = 0;
			while (acc >= 1 / 60 && steps < 5) {
				const events = match.step(readInput(state), 1 / 60);
				for (const event of events) handleEvent(event, state);
				acc -= 1 / 60;
				steps++;
			}
		} else if (state.phase === "done") {
			endTimer += raw;
			if (!ended && endTimer > .65) {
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
		const sx = (hash(now * .01) - .5) * shake * .85;
		const sz = (hash(now * .013) - .5) * shake * .85;
		camera.position.set(camPos.x + sx, camPos.y, camPos.z + sz);
		look.set(player.x + sx * .4, .2, player.z + sz * .4);
		camera.lookAt(look);
		renderWorld(state, raw, now);
		audio.music(raw, state.phase === "live" && !opts.bus.paused, opts.bus.muted);
		hudAcc += raw;
		if (hudAcc > .08) {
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
		if (window.__controlsTest?.getPos === window.__controlsTest?.getPos) delete window.__controlsTest;
		renderer.dispose();
		disposeTree(scene);
		renderer.domElement.remove();
		floatLayer.remove();
	};
	function readInput(state) {
		const bus = opts.bus;
		let moveX = 0;
		let moveZ = 0;
		if (held("KeyA") || held("ArrowLeft")) moveX -= 1;
		if (held("KeyD") || held("ArrowRight")) moveX += 1;
		if (held("KeyW") || held("ArrowUp")) moveZ -= 1;
		if (held("KeyS") || held("ArrowDown")) moveZ += 1;
		if (Math.hypot(bus.moveX, bus.moveZ) > .12) {
			moveX = bus.moveX;
			moveZ = bus.moveZ;
		}
		let aimMode = "idle";
		let aimX = 0;
		let aimZ = 0;
		let fire = bus.fire || held("Space") || held("KeyJ") || fireLatch;
		fireLatch = false;
		if (bus.aimStick && Math.hypot(bus.aimX, bus.aimZ) > .16) {
			aimMode = "dir";
			aimX = bus.aimX;
			aimZ = bus.aimZ;
			fire = true;
		} else if (mouse.inside && !bus.aimStick) {
			const rect = renderer.domElement.getBoundingClientRect();
			ndc.x = (mouse.cx - rect.left) / rect.width * 2 - 1;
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
		return {
			moveX,
			moveZ,
			aimX,
			aimZ,
			aimMode,
			fire,
			super: wantSuper && state.phase === "live"
		};
	}
	function handleEvent(event, state) {
		const muted = opts.bus.muted;
		if (event.t === "shoot" && event.id === 0 && !muted) audio.shoot(event.heavy);
		if (event.t === "hit") {
			burst(event.x, 1.1, event.z, event.killer === 0 ? 8 : 5, event.killer === 0 ? 4120773 : 16727406);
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
			if (victim) burst(victim.x, 1.2, victim.z, 18, 16773610);
			if (!muted && (event.killer === 0 || event.victim === 0)) audio.kill();
		}
		if (event.t === "super" && !muted) audio.super();
		if (event.t === "hurt") hurtTick += 1;
		if (event.t === "shake") trauma = Math.min(1, trauma + event.a);
		if (event.t === "blast") burst(event.x, .4, event.z, 16, 16756768);
		if (event.t === "arc") arcs.push({
			a: new Vector3(event.x1, 1.1, event.z1),
			b: new Vector3(event.x2, 1.1, event.z2),
			life: .12
		});
		if (event.t === "go" && !muted) audio.go();
	}
	function renderWorld(state, dt, now) {
		state.fighters[0];
		for (let i = 0; i < state.fighters.length; i++) {
			const f = state.fighters[i];
			const view = bodies[i];
			view.group.visible = f.alive;
			view.group.position.set(f.x, 0, f.z);
			view.group.rotation.y = f.yaw;
			const body = view.group.getObjectByName("body");
			const moving = i === 0 ? speed : 1;
			if (body) body.position.y = Math.sin(now * .01 + i) * (f.alive ? .035 : 0);
			const swing = Math.sin(now * .012 * (2 + moving)) * .45;
			const legL = view.group.getObjectByName("legL");
			const legR = view.group.getObjectByName("legR");
			if (legL) legL.rotation.x = swing;
			if (legR) legR.rotation.x = -swing;
			const weapon = view.group.getObjectByName("weapon");
			if (weapon && f.gun === "spindle") weapon.rotation.z += dt * (f.cd > 0 ? 18 : 4);
			const blink = f.invuln > 0 && Math.sin(now * .04) > 0;
			view.group.visible = f.alive && !blink;
			for (const material of view.mats) {
				const base = material.userData.baseEmissive;
				const baseI = material.userData.baseIntensity ?? 1;
				if (f.flash > 0 && base) {
					material.emissive.setHex(16777215);
					material.emissiveIntensity = 1.4;
				} else if (base) {
					material.emissive.copy(base);
					material.emissiveIntensity = baseI;
				}
			}
		}
		let n = 0;
		for (const b of state.bullets) {
			if (!b.on) continue;
			const scale = b.kind === 3 ? 1.45 : b.kind === 1 ? .62 : b.kind === 2 ? .85 : 1;
			dummy.position.set(b.x, .55, b.z);
			dummy.scale.setScalar(scale);
			dummy.updateMatrix();
			bullets.setMatrixAt(n, dummy.matrix);
			color.setHex(bulletColor(b, state));
			bullets.setColorAt(n, color);
			n++;
		}
		bullets.count = n;
		bullets.instanceMatrix.needsUpdate = true;
		if (bullets.instanceColor) bullets.instanceColor.needsUpdate = true;
		for (let i = 0; i < zones.length; i++) {
			const z = state.zones[i];
			const mesh = zones[i];
			if (!z?.on) {
				mesh.visible = false;
				continue;
			}
			mesh.visible = true;
			mesh.position.set(z.x, .07, z.z);
			mesh.scale.setScalar(z.r);
		}
		if (hazardMesh) {
			const mat = hazardMesh.material;
			mat.opacity = state.hazardOn ? .55 : .08 + state.hazardGlow * .22;
			hazardMesh.scale.setScalar(state.hazardOn ? 1.08 : .92 + state.hazardGlow * .08);
		}
		for (let i = 0; i < sparks.length; i++) {
			const s = sparks[i];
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
		pgeo.attributes.position.needsUpdate = true;
		pgeo.attributes.color.needsUpdate = true;
		for (let i = 0; i < arcLines.length; i++) {
			const arc = arcs[i];
			const line = arcLines[i];
			if (!arc || arc.life <= 0) {
				line.visible = false;
				continue;
			}
			arc.life -= dt;
			const pos = line.geometry.attributes.position;
			pos.setXYZ(0, arc.a.x, arc.a.y, arc.a.z);
			pos.setXYZ(1, arc.b.x, arc.b.y, arc.b.z);
			pos.needsUpdate = true;
			line.visible = arc.life > 0;
		}
		if (arcs.length > 8) arcs.splice(0, arcs.length - 8);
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
			f.el.style.left = `${(projectV.x * .5 + .5) * w}px`;
			f.el.style.top = `${(-projectV.y * .5 + .5) * h}px`;
			f.el.style.opacity = String(Math.max(0, f.life * 2));
		}
		if (state.phase === "countdown" && !opts.bus.muted) {
			const n = Math.ceil(state.countdown);
			if (n !== lastCount && n > 0 && state.countdown > .5) {
				lastCount = n;
				audio.tick(n);
			}
		}
		if (!disposed) renderer.render(scene, camera);
	}
	function buildHud(state) {
		const player = state.fighters[0];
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
			enemies: state.fighters.slice(1).map((f) => ({
				id: f.id,
				name: f.name,
				operator: f.operator,
				hp: Math.max(0, f.hp),
				maxHp: f.maxHp,
				alive: f.alive
			}))
		};
	}
	function burst(x, y, z, count, hex) {
		color.setHex(hex);
		let left = count;
		for (const s of sparks) {
			if (left <= 0) break;
			if (s.life > 0) continue;
			s.x = x;
			s.y = y;
			s.z = z;
			s.vx = (Math.random() - .5) * 6;
			s.vy = 2 + Math.random() * 4;
			s.vz = (Math.random() - .5) * 6;
			s.life = .35 + Math.random() * .25;
			s.max = s.life;
			s.r = color.r;
			s.g = color.g;
			s.b = color.b;
			left--;
		}
	}
	function floater(x, z, text) {
		const slot = floaters.find((f) => f.life <= 0) ?? floaters[0];
		slot.x = x;
		slot.y = 1.6;
		slot.z = z;
		slot.life = .6;
		slot.el.textContent = text;
	}
}
function buildResult(state) {
	const rows = [...state.fighters].sort((a, b) => b.kills - a.kills || b.dealt - a.dealt || (a.isPlayer ? -1 : 1));
	const player = state.fighters[0];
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
			isPlayer: f.isPlayer
		}))
	};
}
function bulletColor(b, state) {
	if (b.kind === 2) return 15783050;
	if (b.kind === 3) return 16756768;
	return state.fighters[b.owner]?.isPlayer ? 4120773 : 16727406;
}
function radial(x, y) {
	const mag = Math.hypot(x, y);
	if (mag < .18) return {
		x: 0,
		y: 0,
		mag: 0
	};
	const s = Math.min(1, (mag - .18) / .82);
	return {
		x: x / mag * s,
		y: y / mag * s,
		mag: s
	};
}
function hash(n) {
	const x = Math.sin(n) * 43758.5453;
	return x - Math.floor(x);
}
function gridTexture(accent) {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	ctx.fillStyle = "#10131b";
	ctx.fillRect(0, 0, 512, 512);
	ctx.strokeStyle = `#${accent.toString(16).padStart(6, "0")}`;
	ctx.globalAlpha = .28;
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
	const tex = new CanvasTexture(canvas);
	tex.wrapS = RepeatWrapping;
	tex.wrapT = RepeatWrapping;
	tex.repeat.set(4, 4);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}
//#endregion
export { mountMatch };
