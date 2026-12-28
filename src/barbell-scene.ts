// 3D-штанга первого экрана. Основано на Barbell Loader, @emiralbayrak038 (21st.dev).
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

export type Plate = { kg: number; color: string; ink: string; /** метры */ radius: number; thickness: number }
export type Loaded = { id: number; kg: number }
export type SceneApi = { sync: (l: Loaded[]) => void; hold: (on: boolean) => void; origin: () => { x: number; y: number }; dispose: () => void }

const COLLAR = 0.655 // от центра грифа до внутреннего упора
const SEAT = 0.015 // от упора до первого диска

function paintFace(c: HTMLCanvasElement, p: Plate, brand: string) {
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = p.color;
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = p.ink;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const arc = (text: string, mid: number, size: number, dir: 1 | -1) => {
    g.font = `900 ${size}px "Inter Variable", Inter, "Arial Black", sans-serif`;
    const w = [...text].map((ch) => (g.measureText(ch).width + size * 0.1) / 352);
    let a = mid - (dir * w.reduce((x, y) => x + y, 0)) / 2;
    [...text].forEach((ch, i) => {
      a += (dir * w[i]) / 2;
      g.save();
      g.translate(512 + Math.cos(a) * 352, 512 + Math.sin(a) * 352);
      g.rotate(a + (dir * Math.PI) / 2);
      g.fillText(ch, 0, 0);
      g.restore();
      a += (dir * w[i]) / 2;
    });
  };
  arc(brand, -Math.PI / 2, Math.min(178, 900 / brand.length), 1); // длинное название печатается мельче
  arc(`${p.kg} KG`, Math.PI / 2, 150, -1);
}

function buildPlate(p: Plate, brand: string) {
  const { radius: R, thickness: T } = p;
  const h = T / 2, rim = R * 0.86, hub = Math.min(0.062, R * 0.36), recess = h * 0.62;
  const half = [[0.026, recess], [hub + 0.006, recess], [rim - 0.006, recess], [rim, h * 0.95], [rim + 0.006, h], [R - 0.009, h], [R - 0.003, h - 0.003], [R, h - 0.009]];
  const profile = [...half, ...half.map(([r, y]) => [r, -y]).reverse()].map(([r, y]) => new THREE.Vector2(r, y));
  const canvas = document.createElement("canvas");
  paintFace(canvas, p, brand);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const rubber = { roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45 };
  const body = new THREE.LatheGeometry(profile, 128).rotateZ(-Math.PI / 2);
  const face = new THREE.RingGeometry(hub, rim - 0.006, 96).rotateY(Math.PI / 2).translate(recess + 0.0006, 0, 0);
  const d = T * 0.41; // steel hub, with a hole for the sleeve
  const disc = new THREE.LatheGeometry([[0.0255, -d], [0.0255, d], [hub, d], [hub, -d], [0.0255, -d]].map(([r, y]) => new THREE.Vector2(r, y)), 64).rotateZ(-Math.PI / 2);
  disc.computeVertexNormals();
  const group = new THREE.Group();
  const parts: [THREE.BufferGeometry, THREE.Material][] = [
    [body, new THREE.MeshPhysicalMaterial({ color: p.color, side: THREE.DoubleSide, ...rubber })],
    [face, new THREE.MeshPhysicalMaterial({ map, ...rubber })],
    [disc, new THREE.MeshStandardMaterial({ color: "#d4d8dd", metalness: 1, roughness: 0.24, side: THREE.DoubleSide, flatShading: false })],
  ];
  for (const [geo, mat] of parts) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  }
  return { group, repaint: () => { paintFace(canvas, p, brand); map.needsUpdate = true; } };
}

export function createScene(el: HTMLElement, start: Loaded[], o: { brand: string; plateOf: (kg: number) => Plate; onHit: () => void }): SceneApi | null {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return null; }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.72;
  const key = new THREE.DirectionalLight("#ffffff", 2.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 9;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.004;
  Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.26 }));
  floor.receiveShadow = true;
  scene.add(key, floor);

  /* Bar: a shaft that can bend, and two ends that carry the plates. */
  const chrome = new THREE.MeshStandardMaterial({ color: "#e3e6ea", metalness: 1, roughness: 0.2 });
  const knurl = new THREE.MeshStandardMaterial({ color: "#aab0b8", metalness: 1, roughness: 0.46 });
  const rod = (r: number, len: number, x: number, mat: THREE.Material, seg = 1) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 48, seg).rotateZ(Math.PI / 2).translate(x, 0, 0), mat);
    m.castShadow = true;
    return m;
  };
  const bar = new THREE.Group();
  const shaft = [rod(0.014, COLLAR * 2, 0, chrome, 40), rod(0.0146, 0.42, 0.4, knurl, 14), rod(0.0146, 0.42, -0.4, knurl, 14)];
  const rest = shaft.map((m) => Float32Array.from(m.geometry.attributes.position.array));
  const ends = [1, -1].map((side) => {
    const hinge = new THREE.Group();
    hinge.position.x = side * COLLAR;
    const spin = new THREE.Group();
    if (side < 0) spin.rotation.y = Math.PI;
    const roll = new THREE.Group();
    roll.add(rod(0.0385, 0.026, 0, chrome), rod(0.025, 0.43, 0.23, chrome), rod(0.0215, 0.006, 0.448, knurl));
    spin.add(roll);
    hinge.add(spin);
    bar.add(hinge);
    return { side, hinge, roll };
  });
  bar.add(...shaft);
  scene.add(bar);

  /* Chalk */
  const N = 90;
  const dustPos = new Float32Array(N * 3).fill(-9);
  const dustVel = new Float32Array(N * 3);
  const dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  const dg = dot.getContext("2d")!;
  const grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,.9)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  dg.fillStyle = grad;
  dg.fillRect(0, 0, 64, 64);
  const dustMat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.045, transparent: true, depthWrite: false, opacity: 0 });
  const dustGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);
  let dustLife = 0;
  const puff = (x: number, y: number, power: number, ring: number) => {
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, r = ring * (0.7 + Math.random() * 0.5), s = power * (0.3 + Math.random());
      const flat = ring > 0.1;
      dustPos.set([x + (flat ? Math.cos(a) * r * 0.5 : Math.random() * 0.02), y + (flat ? Math.random() * 0.02 : Math.sin(a) * r), flat ? Math.sin(a) * r : Math.cos(a) * r], i * 3);
      dustVel.set([(flat ? Math.cos(a) : Math.random() * 0.6) * s, (flat ? 0.35 + Math.random() * 0.4 : Math.sin(a)) * s, (flat ? Math.sin(a) : Math.cos(a)) * s], i * 3);
    }
    dustLife = 1;
  };

  type Item = { id: number; kg: number; pair: THREE.Group[]; x: number; v: number; target: number; leaving: boolean; hit: boolean };
  const items: Item[] = [];
  const protos = new Map<number, ReturnType<typeof buildPlate>>();
  const proto = (kg: number) => { if (!protos.has(kg)) protos.set(kg, buildPlate(o.plateOf(kg), o.brand)); return protos.get(kg)!.group; };

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  let roll = 0.12, rollV = 0, seat = -1, up = 0, upV = 0, held = false, sag = 0, sagV = 0, shake = 0;
  let frame = 0, last = 0, first = true, visible = true, lookY = 0.22, clock = 0;

  const heaviness = () => Math.min(1, items.reduce((a, i) => a + (i.leaving ? 0 : i.kg), 0) / 115);

  const sync = (list: Loaded[]) => {
    let x = SEAT;
    const asleep = !visible || document.hidden; // nobody is watching, so skip the animation
    for (const it of items) if (!it.leaving && !list.some((p) => p.id === it.id)) { it.leaving = true; it.target += 1.5; if (asleep) it.x = 2; }
    for (const p of list) {
      const t = o.plateOf(p.kg).thickness;
      const target = x + t / 2;
      x += t + 0.002;
      let it = items.find((i) => i.id === p.id && !i.leaving);
      if (!it) {
        const pair = ends.map((e) => { const g = proto(p.kg).clone(); e.roll.add(g); return g; });
        const ready = first || still || asleep;
        it = { id: p.id, kg: p.kg, pair, x: ready ? target : Math.max(0.95, ...items.filter((i) => !i.leaving).map((i) => i.x + 0.07)), v: ready ? 0 : -1.2, target, leaving: false, hit: ready };
        if (ready && !first) o.onHit();
        items.push(it);
      }
      it.target = target;
    }
    first = false;
    wake();
  };

  const step = (dt: number) => {
    let busy = held;
    clock += dt;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (still) it.x = it.target;
      it.v += ((it.target - it.x) * 120 - it.v * 15) * dt;
      it.x += it.v * dt;
      if (!it.leaving && it.x < it.target) {
        it.x = it.target;
        if (!it.hit) {
          it.hit = true;
          rollV += it.v * 0.14;
          sagV += up > 0.01 ? it.kg * 0.02 : 0;
          shake = Math.max(shake, 0.25 + it.kg / 60);
          puff(COLLAR + it.target + 0.02, bar.position.y, 0.5, 0.05);
          o.onHit();
        }
        it.v *= -0.16;
      }
      for (const g of it.pair) g.position.x = it.x;
      if (it.leaving && it.x > 1.4) { ends.forEach((e, k) => e.roll.remove(it.pair[k])); items.splice(i, 1); }
      else if (Math.abs(it.v) > 0.001 || Math.abs(it.target - it.x) > 0.0005) busy = true;
    }

    // Rest height follows the biggest plate on the bar.
    const want = Math.max(0.04, ...items.filter((i) => !i.leaving).map((i) => o.plateOf(i.kg).radius));
    seat = seat < 0 || still ? want : seat + (want - seat) * (1 - Math.exp(-14 * dt));
    if (Math.abs(want - seat) > 0.0005) busy = true;

    const heavy = heaviness();
    if (held) {
      const speed = 0.62 - heavy * 0.36;
      upV += (Math.min(speed, (0.27 - up) * 5) - upV) * (1 - Math.exp(-9 * dt));
      up = Math.max(0, up + upV * dt);
    } else if (up > 0 || upV > 0) {
      upV -= 6.5 * dt;
      up += upV * dt;
      if (up <= 0) {
        up = 0;
        const force = -upV;
        if (force > 0.35) {
          shake = Math.max(shake, force * (0.5 + heavy * 0.7));
          sagV -= force * (0.2 + heavy * 0.4);
          rollV -= force * 0.3;
          puff(COLLAR + 0.1, 0.01, 0.35 + force * 0.35, 0.16);
        }
        upV = force > 0.3 ? force * 0.34 : 0;
      }
      busy = true;
    }

    // The shaft bends under load and whips when the weight moves.
    const bend = up > 0.002 ? 0.004 + heavy * 0.05 : 0;
    sagV += ((bend - sag) * 420 - sagV * 9) * dt;
    sag += sagV * dt;
    if (Math.abs(sagV) > 0.002 || Math.abs(bend - sag) > 0.0004) busy = true;

    roll += rollV * dt;
    rollV *= Math.exp(-2.4 * dt);
    if (Math.abs(rollV) > 0.003) busy = true;

    shake *= Math.exp(-9 * dt);
    if (shake > 0.004) busy = true;

    if (dustLife > 0) {
      dustLife = Math.max(0, dustLife - dt * 1.1);
      for (let i = 0; i < N * 3; i++) { dustVel[i] *= Math.exp(-3.4 * dt); dustPos[i] += dustVel[i] * dt; }
      dustGeo.attributes.position.needsUpdate = true;
      dustMat.opacity = dustLife * dustLife * 0.6;
      dustMat.size = 0.05 + (1 - dustLife) * 0.09;
      busy = true;
    }
    return busy;
  };

  const pose = () => {
    bar.position.y = seat + up + (up > 0.002 ? sag : 0);
    shaft.forEach((m, i) => {
      const a = m.geometry.attributes.position as THREE.BufferAttribute;
      for (let j = 0; j < a.count; j++) a.setY(j, rest[i][j * 3 + 1] - sag * (rest[i][j * 3] / COLLAR) ** 2);
      a.needsUpdate = true;
    });
    for (const e of ends) {
      e.hinge.position.y = -sag;
      e.hinge.rotation.z = (-e.side * 2 * sag) / COLLAR;
      e.roll.rotation.x = roll * e.side;
    }
    lookY = 0.22 + up * 0.45;
    camera.lookAt(0.8, lookY + Math.sin(clock * 70) * shake * 0.011, Math.cos(clock * 57) * shake * 0.006);
    renderer.render(scene, camera);
  };

  const tick = (now: number) => {
    const dt = Math.min(0.034, Math.max(0.001, (now - last) / 1000));
    last = now;
    let busy = false;
    for (let i = 0; i < 4; i++) busy = step(dt / 4) || busy;
    pose();
    frame = busy && visible ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    const phone = w / h < 0.8, square = !phone && w / h < 1.15;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.set(phone ? 3 : 2.75, phone ? 0.72 : 0.6, phone ? 1.75 : -1.55);
    key.position.set(2.6, 3.2, phone ? 1.5 : -1.1);
    camera.fov = phone ? 36 * Math.max(1, (0.5 * h) / w) : square ? 30 : w / h < 1.5 ? 23 : 20;
    if (phone) camera.setViewOffset(w, h, -w * 0.02, h * 0.035, w, h);
    else camera.setViewOffset(w, h, -w * (square ? 0.2 : 0.235), -h * 0.02, w, h);
    camera.updateProjectionMatrix();
    pose();
  };

  let dragX: number | null = null;
  const down = (e: PointerEvent) => { dragX = e.clientX; };
  const move = (e: PointerEvent) => {
    if (dragX === null) return;
    rollV = THREE.MathUtils.clamp(rollV + (e.clientX - dragX) * 0.03, -9, 9);
    dragX = e.clientX;
    wake();
  };
  const drop = () => { dragX = null; };
  el.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", drop);
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
  io.observe(el);

  sync(start);
  step(0.001);
  resize();
  let alive = true;
  document.fonts?.load('900 100px "Inter Variable"', "Aa").then(() => { if (alive) { protos.forEach((p) => p.repaint()); wake(); } }).catch(() => {});

  return {
    sync,
    hold: (on) => { if (held !== on) { held = on && !still; wake(); } },
    origin: () => { const v = new THREE.Vector3(COLLAR + 0.12, bar.position.y, 0).project(camera); return { x: (v.x + 1) * 50, y: (1 - v.y) * 50 }; },
    dispose: () => {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      scene.traverse((n) => { const m = n as THREE.Mesh; m.geometry?.dispose(); for (const x of m.material ? [m.material].flat() : []) x.dispose(); });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

