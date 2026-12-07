import { N as SphereGeometry, P as TorusGeometry, b as MeshStandardMaterial, f as Group, l as CylinderGeometry, r as BoxGeometry, v as Mesh } from "../_libs/three.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meshes-CIyhih86.js
var PALETTE = {
	alpha: {
		main: 14155764,
		trim: 4120773,
		dark: 1194034,
		glow: 4120773
	},
	dread: {
		main: 10133931,
		trim: 16727406,
		dark: 1513759,
		glow: 16720456
	},
	vesper: {
		main: 14150655,
		trim: 7255807,
		dark: 1056819,
		glow: 8308991
	},
	havoc: {
		main: 16766888,
		trim: 16756768,
		dark: 3809800,
		glow: 16747008
	},
	kestrel: {
		main: 16774365,
		trim: 15783050,
		dark: 3813664,
		glow: 16769162
	}
};
var GRIP = {
	alpha: [
		.28,
		1.05,
		.28
	],
	dread: [
		.48,
		1.12,
		.2
	],
	vesper: [
		.2,
		1.2,
		.32
	],
	havoc: [
		.36,
		.92,
		.34
	],
	kestrel: [
		.22,
		1.16,
		.36
	]
};
function makeCharacter(operator, gun) {
	const root = new Group();
	const body = buildBody(operator);
	body.name = "body";
	root.add(body);
	const weapon = buildGun(gun);
	weapon.name = "weapon";
	weapon.position.set(...GRIP[operator]);
	root.add(weapon);
	root.userData.glow = PALETTE[operator].glow;
	return root;
}
function disposeTree(obj) {
	obj.traverse((node) => {
		const mesh = node;
		mesh.geometry?.dispose();
		const material = mesh.material;
		if (Array.isArray(material)) material.forEach((m) => m.dispose());
		else material?.dispose();
	});
}
function mat(color, emissive = 0, metal = .55, rough = .38, intensity = 1) {
	const material = new MeshStandardMaterial({
		color,
		emissive,
		emissiveIntensity: intensity,
		metalness: metal,
		roughness: rough
	});
	material.userData.baseEmissive = material.emissive.clone();
	material.userData.baseIntensity = intensity;
	return material;
}
function box(w, h, d, material, x, y, z) {
	const mesh = new Mesh(new BoxGeometry(w, h, d), material);
	mesh.position.set(x, y, z);
	return mesh;
}
function cyl(r, h, material, x, y, z, axis = "y") {
	const mesh = new Mesh(new CylinderGeometry(r, r, h, 10), material);
	mesh.position.set(x, y, z);
	if (axis === "x") mesh.rotation.z = Math.PI / 2;
	if (axis === "z") mesh.rotation.x = Math.PI / 2;
	return mesh;
}
function buildBody(id) {
	const g = new Group();
	const p = PALETTE[id];
	const shell = mat(p.main, 0, .62, .32);
	const dark = mat(p.dark, 0, .4, .55);
	const trim = mat(p.trim, p.glow, .7, .25, .9);
	const glow = mat(p.glow, p.glow, .2, .2, 2.2);
	if (id === "dread") {
		g.add(box(.92, .34, .5, dark, 0, .72, 0));
		g.add(box(1.05, .72, .62, shell, 0, 1.22, 0));
		g.add(box(.7, .16, .08, trim, 0, 1.28, .32));
		g.add(box(.46, .38, .42, dark, 0, 1.82, 0));
		g.add(box(.36, .12, .2, dark, 0, 1.58, .12));
		g.add(box(.28, .06, .06, glow, 0, 1.84, .22));
		g.add(box(.28, .22, .34, dark, -.72, 1.38, 0));
		g.add(box(.28, .22, .34, dark, .72, 1.38, 0));
		g.add(cyl(.12, .34, trim, -.72, 1.55, -.05));
		g.add(cyl(.12, .34, trim, .72, 1.55, -.05));
		g.add(box(.4, .46, .28, dark, 0, 1.25, -.34));
		addLegs(g, dark, .2, .16, .55);
		return g;
	}
	if (id === "vesper") {
		g.add(box(.46, .9, .4, dark, 0, .95, 0));
		g.add(box(.62, .5, .4, shell, 0, 1.45, 0));
		const coil = new Mesh(new TorusGeometry(.34, .035, 8, 18), glow);
		coil.position.set(0, 1.35, 0);
		g.add(coil);
		const coil2 = coil.clone();
		coil2.position.y = 1.62;
		g.add(coil2);
		g.add(box(.32, .32, .32, shell, 0, 1.95, 0));
		g.add(box(.22, .08, .08, glow, 0, 1.95, .16));
		g.add(box(.5, .12, .5, dark, 0, 2.18, 0));
		addLegs(g, dark, .12, .12, .62);
		return g;
	}
	if (id === "havoc") {
		g.add(box(.84, .4, .5, dark, 0, .62, 0));
		g.add(box(1, .62, .58, shell, 0, 1.05, 0));
		g.add(box(.42, .32, .38, shell, 0, 1.55, .04));
		g.add(box(.24, .08, .06, glow, 0, 1.56, .24));
		const fistL = new Mesh(new SphereGeometry(.2, 12, 10), trim);
		fistL.position.set(-.42, .95, .42);
		const fistR = new Mesh(new SphereGeometry(.2, 12, 10), trim);
		fistR.position.set(.46, .95, .42);
		g.add(fistL, fistR);
		addLegs(g, dark, .18, .16, .42);
		return g;
	}
	if (id === "kestrel") {
		g.add(box(.5, .85, .36, shell, 0, 1.15, 0));
		g.add(box(.7, .16, .4, trim, 0, 1.45, 0));
		g.add(box(.3, .32, .3, shell, 0, 1.78, 0));
		g.add(box(.16, .06, .06, glow, 0, 1.78, .16));
		const halo = new Mesh(new TorusGeometry(.28, .03, 8, 20), glow);
		halo.rotation.x = Math.PI / 2;
		halo.position.y = 2.12;
		g.add(halo);
		const finL = box(.08, .42, .7, trim, -.42, 1.45, -.05);
		finL.rotation.y = .5;
		g.add(finL);
		const finR = box(.08, .42, .7, trim, .42, 1.45, -.05);
		finR.rotation.y = -.5;
		g.add(finR);
		addLegs(g, dark, .12, .12, .7);
		return g;
	}
	g.add(box(.62, .55, .36, shell, 0, 1.2, 0));
	g.add(box(.48, .22, .28, dark, 0, .82, 0));
	g.add(box(.34, .32, .34, shell, 0, 1.68, 0));
	g.add(box(.26, .1, .06, glow, 0, 1.68, .18));
	g.add(box(.46, .08, .08, trim, 0, 1.28, .2));
	g.add(cyl(.03, .28, trim, 0, 1.98, 0));
	addLegs(g, dark, .14, .14, .55);
	return g;
}
function addLegs(g, material, w, d, h) {
	const legL = box(w, h, d, material, -.18, h / 2, 0);
	legL.name = "legL";
	const legR = box(w, h, d, material, .18, h / 2, 0);
	legR.name = "legR";
	g.add(legL, legR);
}
function buildGun(id) {
	const g = new Group();
	if (id === "spindle") {
		const housing = mat(2764342, 0, .7, .3);
		const hot = mat(16727406, 16720452, .3, .2, 1.6);
		g.add(box(.28, .22, .36, housing, 0, 0, 0));
		for (const [x, y] of [
			[-.08, .06],
			[.08, .06],
			[-.08, -.06],
			[.08, -.06]
		]) g.add(cyl(.035, .55, hot, x, y, .32, "z"));
		return g;
	}
	if (id === "arcbolt") {
		const metal = mat(12969215, 7255807, .5, .25, .8);
		const glow = mat(10474751, 8308991, .2, .2, 2);
		g.add(box(.1, .1, .7, metal, 0, 0, .2));
		g.add(box(.22, .06, .28, glow, 0, .08, .48));
		g.add(box(.06, .22, .28, glow, 0, 0, .48));
		return g;
	}
	if (id === "shredder") {
		const metal = mat(16756768, 0, .65, .35);
		const dark = mat(2760982, 0, .4, .5);
		g.add(box(.34, .2, .42, metal, 0, 0, .05));
		g.add(cyl(.05, .28, dark, -.08, 0, .32, "z"));
		g.add(cyl(.05, .28, dark, .08, 0, .32, "z"));
		return g;
	}
	if (id === "longrail") {
		const gold = mat(15783050, 16769162, .75, .22, .6);
		const dark = mat(3813664, 0, .5, .4);
		g.add(box(.1, .1, .95, gold, 0, 0, .35));
		g.add(box(.16, .08, .2, dark, 0, .1, .05));
		g.add(cyl(.04, .2, gold, 0, 0, .82, "z"));
		return g;
	}
	const body = mat(14155764, 0, .6, .3);
	const trim = mat(4120773, 4120773, .4, .25, 1.2);
	g.add(box(.16, .16, .55, body, 0, 0, .12));
	g.add(cyl(.04, .32, trim, 0, 0, .46, "z"));
	g.add(box(.1, .12, .16, body, 0, -.12, .02));
	return g;
}
//#endregion
export { disposeTree, makeCharacter };
