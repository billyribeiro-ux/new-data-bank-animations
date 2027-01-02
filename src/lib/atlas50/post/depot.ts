import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { dial, grain, letter, print, seeded, sign, tooth } from "./ink";
import { interpolate, path, smooth } from "./flight";

const Q = Math.PI / 2,
  TAU = 2 * Math.PI;
const red = 0xb52617,
  ox = 0x650e0c,
  blue = 0x1b5360,
  enamel = 0x236c68,
  jade = 0x12464a,
  ink = 0x0c2025,
  iron = 0x455d61,
  coal = 0x192225,
  paper = 0xffe7ba,
  wood = 0x8b4827,
  oak = 0x5a2d1b,
  brass = 0xefb65a,
  copper = 0xae6428;
export function createDepot(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!ctx) throw new Error("WebGL 2 unavailable");
  const renderer = new T.WebGLRenderer({ canvas, context: ctx, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  const scene = new T.Scene(),
    eye = new T.PerspectiveCamera(48, 1, 0.024, 340);
  scene.background = new T.Color(0xffdfad);
  const mist = new T.FogExp2(0x9c8473, 0.027);
  scene.fog = mist;
  const env = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer),
    rt = pm.fromScene(env, 0.04);
  scene.environment = rt.texture;
  scene.environmentIntensity = 0.54;
  env.dispose();
  pm.dispose();
  const sun = new T.DirectionalLight(0xffe2b0, 2.68);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.radius = 2;
  sun.shadow.bias = -0.00024;
  sun.shadow.normalBias = 0.006;
  sun.shadow.intensity = 0.94;
  const fill = new T.HemisphereLight(0xdbeaff, 0x8d4930, 1.18);
  const light = new T.PointLight(0xffbd68, 7, 12);
  const bounce = new T.PointLight(0xff9b53, 21, 17);
  scene.add(sun, sun.target, fill, light, bounce);
  const r = seeded(140);
  const noise = grain();
  const geometry = {
    box: new T.BoxGeometry(1, 1, 1),
    round: new RoundedBoxGeometry(1, 1, 1, 1, 0.064),
    cyl: new T.CylinderGeometry(1, 1, 1, 20),
    fine: new T.CylinderGeometry(1, 1, 1, 10),
    orb: new T.SphereGeometry(1, 24, 16),
    plane: new T.PlaneGeometry(),
    disc: new T.CircleGeometry(1, 64),
  };
  const material = {
    paint: new T.MeshStandardMaterial({ roughness: 0.43, metalness: 0.13, map: noise }),
    dull: new T.MeshStandardMaterial({ roughness: 0.82, map: noise }),
    metal: new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.79, map: noise }),
    lit: new T.MeshBasicMaterial({ toneMapped: false }),
  };
  const roller = new T.MeshStandardMaterial({ color: 0xcabfac, metalness: 0.77, roughness: 0.3 });
  type Shape = keyof typeof geometry;
  type Finish = keyof typeof material;
  const textures = new Set<T.Texture>([noise]),
    coats = new Set<T.Material>(Object.values(material));
  const own = (v: T.Material) => {
    coats.add(v);
    return v;
  };
  function printed(t: T.Texture, lit = false) {
    textures.add(t);
    return own(
      lit
        ? new T.MeshBasicMaterial({ map: t, toneMapped: false })
        : new T.MeshStandardMaterial({ map: t, roughness: 0.7 }),
    );
  }
  const mats = new Map<string, T.Material>();
  function color(n: number, finish: Finish = "paint") {
    const id = n + finish;
    if (!mats.has(id)) {
      const m = material[finish].clone();
      m.color.set(n);
      mats.set(id, own(m));
    }
    return mats.get(id)!;
  }
  function node(x: number, y: number, z: number, parent: T.Object3D = scene) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function piece(
    shape: Shape | T.BufferGeometry,
    m: T.Material | number,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    group: T.Object3D = scene,
  ) {
    const mesh = new T.Mesh(
      typeof shape === "string" ? geometry[shape] : shape,
      typeof m === "number" ? color(m) : m,
    );
    mesh.scale.set(w, h, d);
    mesh.rotation.set(rotX, rotY, rotZ);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  function panel(
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg = "#173c40",
    fg = "#ffedbe",
    group: T.Object3D = scene,
  ) {
    const map = printed(sign(text, bg, fg, w / h));
    return piece("plane", map, x, y, z, w, h, 1, 0, 0, 0, group);
  }
  const sections: T.Group[] = [];
  // Build each room as a handful of GPU instance batches, preserving independent culling.
  const dummy = new T.Object3D();
  type Batch = {
    shape: Shape;
    finish: Finish;
    shadow: boolean;
    matrices: T.Matrix4[];
    colors: number[];
  };
  let batches = new Map<string, Batch>();
  function part(
    shape: Shape,
    finish: Finish,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    shadow = true,
  ) {
    const key = shape + finish + shadow;
    if (!batches.has(key)) batches.set(key, { shape, finish, shadow, matrices: [], colors: [] });
    const list = batches.get(key)!;
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    list.matrices.push(dummy.matrix.clone());
    list.colors.push(c);
  }
  function batch() {
    const room = node(0, 0, 0);
    sections.push(room);
    batches.forEach(({ shape, finish, shadow, matrices, colors }) => {
      const mesh = new T.InstancedMesh(geometry[shape], material[finish], matrices.length);
      mesh.castShadow = shadow && finish !== "lit";
      mesh.receiveShadow = finish !== "lit";
      const tint = new T.Color();
      matrices.forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, tint.set(colors[i]));
      });
      mesh.computeBoundingSphere();
      room.add(mesh);
    });
    batches = new Map();
    return room;
  }
  function b(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: Finish = "paint",
    angle = 0,
    shadow = true,
  ) {
    part("box", finish, c, x, y, z, w, h, d, 0, 0, angle, shadow);
  }
  function rod(
    c: number,
    x: number,
    y: number,
    z: number,
    rad: number,
    len: number,
    rx = 0,
    rz = 0,
    finish: Finish = "metal",
  ) {
    part("cyl", finish, c, x, y, z, rad, len, rad, rx, 0, rz);
  }
  function rivet(x: number, y: number, z: number, rad = 0.044) {
    part("orb", "metal", brass, x, y, z, rad, rad, 0.026);
    b(oak, x, y, z + 0.026, rad * 1.36, 0.009, 0.003, "dull", r() * 2);
  }
  function beam(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    z: number,
    radius: number,
    c = iron,
  ) {
    b(
      c,
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      z,
      Math.hypot(x1 - x2, y1 - y2),
      radius,
      radius * 1.12,
      "paint",
      Math.atan2(y2 - y1, x2 - x1),
    );
  }
  function cutout(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m: Finish = "paint",
    rad = 0.04,
  ) {
    return piece(new RoundedBoxGeometry(w, h, d, 2, rad), color(c, m), x, y, z);
  }
  const glowMap = print(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#fff8cd");
    g.addColorStop(0.14, "#ffc37566");
    g.addColorStop(0.36, "#ffac5b24");
    g.addColorStop(1, "#ffac5b00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  textures.add(glowMap);
  const glimmer = new T.SpriteMaterial({
    map: glowMap,
    color: 0xffdfaa,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.79,
    transparent: true,
  });
  own(glimmer);
  function glow(x: number, y: number, z: number, size: number) {
    const glow = new T.Sprite(glimmer);
    glow.position.set(x, y, z);
    glow.scale.setScalar(size);
    scene.add(glow);
  }
  function pendant(x: number, y: number, z: number, len: number, size = 1) {
    rod(ink, x, y + len / 2, z, 0.026 * size, len);
    rod(brass, x, y + 0.26 * size, z, 0.107 * size, 0.27 * size);
    part("orb", "paint", jade, x, y, z, 0.52 * size, 0.28 * size, 0.52 * size);
    rod(brass, x, y - 0.023 * size, z, 0.548 * size, 0.06 * size);
    part("orb", "lit", 0xffeab2, x, y - 0.116 * size, z, 0.52 * size, 0.23 * size, 0.52 * size);
    glow(x, y - 0.34 * size, z + 0.23 * size, 2.81 * size);
  }
  function parcel(x: number, y: number, z: number, w: number, h: number, d: number) {
    const wrapping = [0xd7a568, 0xac7445, 0xc58754, 0x9e603f, 0xc9b48e][Math.floor(r() * 5)];
    b(wrapping, x, y + h / 2, z, w, h, d, "dull");
    b(0x644022, x, y + h / 2, z, w + 0.01, h + 0.012, 0.026, "dull");
    b(0x744a25, x, y + h / 2, z, 0.024, h + 0.019, d + 0.011, "dull");
    if (w > 0.54)
      b(0xffe9bd, x + w * 0.24, y + h * 0.61, z + d / 2 + 0.005, w * 0.31, h * 0.44, 0.012, "dull");
  }
  // Brass letter plate and a lacquered timber panel with a physical opening.
  const doorPaint = new T.MeshStandardMaterial({
    color: 0xa52012,
    metalness: 0.15,
    roughness: 0.39,
    map: noise,
    bumpMap: noise,
    bumpScale: 0.008,
  });
  own(doorPaint);
  for (const s of [-1, 1]) {
    piece("box", doorPaint, 0, 4.988 * s, 0, 34, 9, 0.31);
    piece("box", doorPaint, 9.275 * s, 0, 0, 15, 0.98, 0.31);
    for (const off of [2.87, 3.48, 5.61, 7.12]) {
      b(ox, s * off, 0, 0.208, 0.162, 14, 0.21);
      b(red, s * (off + 0.1), 0, 0.235, 0.055, 14, 0.26);
      b(0x450c08, s * (off - 0.112), 0, 0.17, 0.032, 14, 0.1);
    }
    for (const yy of [1.48, -1.48]) {
      b(ox, s * 4.37, yy, 0.26, 1.68, 0.097, 0.16);
      b(red, s * 4.37, yy + 0.057, 0.25, 1.68, 0.034, 0.188);
    }
    cutout(0, s * 0.594, 0.187, 4.36, 0.362, 0.224, 0x4b1e0d, "metal", 0.06);
    cutout(0, s * 0.594, 0.283, 4.27, 0.324, 0.155, brass, "metal", 0.04);
    cutout(s * 1.924, 0, 0.247, 0.413, 1.022, 0.254, brass, "metal");
    cutout(s * 1.782, 0, 0.372, 0.069, 0.869, 0.067, copper, "metal");
    cutout(0, s * 0.703, 0.365, 3.884, 0.021, 0.028, paper, "metal", 0.01);
    for (const v of [-0.585, 0.585]) rivet(s * 1.98, v, 0.363, 0.075);
    for (const v of [-1, 1]) b(0x420c0a, v * 1.92, s * 2.61, 0.177, 0.081, 2.89, 0.054);
    b(0x550d09, 0, s * 1.16, 0.18, 3.92, 0.064, 0.066);
    b(red, 0, s * 1.203, 0.19, 3.86, 0.031, 0.087);
    rod(copper, 0.98 * s, 0.398, 0.37, 0.076, 1.71, 0, Q);
    rod(brass, 1.48 * s, 0.398, 0.37, 0.09, 0.13, 0, Q);
  }
  const flap = node(0, 0.386, 0.247);
  piece("round", color(0xcc853a, "metal"), 0, -0.402, 0, 3.41, 0.806, 0.086, 0, 0, 0, flap);
  panel("L E T T E R S", 0, -0.41, 0.046, 1.56, 0.31, "#9d632e", "#37190c", flap);
  const six = print(320, 320, (c) => {
    c.fillStyle = "#192c2e";
    c.fillRect(0, 0, 320, 320);
    c.beginPath();
    c.arc(160, 160, 144, 0, 7);
    c.strokeStyle = "#efca82";
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = "#ffdda4";
    c.textAlign = "center";
    c.font = "500 217px 'Bodoni Moda',serif";
    c.fillText("6", 160, 231);
  });
  rod(brass, 0, 1.279, 0.31, 0.355, 0.216, Q, 0);
  piece("disc", printed(six), 0, 1.279, 0.42, 0.317, 0.317, 1);
  batch();
  // Landing desk, brass stamp, tiled floor, blue-green joinery and trays.
  for (let x = -7; x < 7; x++)
    for (let z = -16; z < 0; z++)
      b(
        (x + z) % 2 ? 0xa9946b : 0x325256,
        x + 0.5,
        -3.031,
        z + 0.5,
        0.996,
        0.062,
        0.996,
        "dull",
        0,
        false,
      );
  b(0x204647, 0, 4.5, -8, 14, 0.26, 16, "dull", 0, false);
  for (const s of [-1, 1]) {
    b(enamel, s * 6.7, 0.65, -7.85, 0.3, 7.9, 16, "dull", 0, false);
    b(jade, s * 6.51, -1.8, -8, 0.17, 2.4, 16);
    b(brass, s * 6.41, -0.6, -8, 0.098, 0.074, 16, "metal");
    for (let z = -2; z >= -14; z -= 4) {
      b(ink, s * 6.44, 1.56, z, 0.21, 3.86, 3.64);
      b(0xffd9a3, s * 6.29, 1.56, z, 0.023, 3.61, 3.4, "lit");
      for (let j = -2; j <= 2; j++) {
        b(wood, s * 6.18, 1.56, z + j * 0.55, 0.18, 3.56, 0.046);
        b(wood, s * 6.16, 1.56 + j * 0.55, z, 0.18, 0.045, 3.38);
      }
      b(jade, s * 6.12, -0.3, z, 0.59, 0.17, 3.68);
    }
    for (let z = -3; z >= -15; z -= 5) {
      pendant(s * 2.92, 2.47, z, 2);
      b(wood, s * 4.9, -1.48, z, 2.2, 0.19, 3.44);
      for (const v of [-1, 1]) {
        b(oak, s * 4.9 + v * 0.96, -2.21, z, 0.21, 1.45, 3);
        parcel(s * 4.9, -1.39, z + v * 0.69, 1.28 + r() * 0.4, 0.55 + r() * 0.6, 0.92);
      }
    }
  }
  cutout(0, -1.628, -8.03, 5.68, 0.222, 4.13, wood, "dull");
  cutout(0, -1.528, -8.03, 4.87, 0.04, 3.56, jade, "paint", 0.015);
  for (const s of [-1, 1]) {
    b(brass, 2.38 * s, -1.506, -8.03, 0.014, 0.007, 3.4, "metal");
    b(brass, 0, -1.506, -8.03 + s * 1.7, 4.77, 0.007, 0.014, "metal");
    for (const v of [-1, 1]) {
      b(oak, 2.56 * s, -2.3, -8.04 + v * 1.8, 0.23, 1.53, 0.23);
      rod(brass, 2.56 * s, -2.9, -8.04 + v * 1.8, 0.17, 0.22);
    }
    for (let i = 0; i < 19; i++)
      part(
        "box",
        "dull",
        i % 3 ? paper : 0xd0ba90,
        s * 1.91 + r() * 0.05,
        -1.5 + i * 0.025,
        -8.01,
        0.913,
        0.021,
        1.72,
        0,
        r() * 0.15 - 0.075,
      );
  }
  const press = node(-0.67, 1, -8.02);
  piece("cyl", color(0x322223), 0, 0.083, 0, 0.361, 0.166, 0.361, 0, 0, 0, press);
  piece("cyl", color(brass, "metal"), 0, 0.2, 0, 0.375, 0.15, 0.375, 0, 0, 0, press);
  piece("cyl", color(copper, "metal"), 0, 0.43, 0, 0.14, 0.4, 0.14, 0, 0, 0, press);
  piece("orb", color(red), 0, 0.736, 0, 0.28, 0.373, 0.28, 0, 0, 0, press);
  for (const s of [-1, 1]) rod(brass, 2.62 * s, -0.15, -9.95, 0.081, 3.13);
  b(ink, 0, 1.43, -9.95, 5.52, 0.16, 0.24);
  // A backless pair of mail slots breaks the wall of stocked pigeonholes.
  b(wood, 0, 2.94, -14.44, 14, 3.45, 0.33);
  b(wood, 0, -1.9, -14.44, 14, 2.65, 0.33);
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) === 1) {
      b(oak, i * 1.5, 2.83, -13.65, 0.078, 3.24, 1.69);
      b(oak, i * 1.5, -1.84, -13.65, 0.078, 2.52, 1.69);
    } else b(oak, i * 1.5, 0.71, -13.65, 0.078, 7.48, 1.69);
    for (let j = -3; j <= 4; j++) {
      const y = 0.313 + j * 0.905;
      if (i >= -2 && i <= 2 && j === 0) continue;
      if (i >= -2 && i <= 2 && j === 1) continue;
      b(wood, i * 1.5, y - 0.45, -13.65, 1.53, 0.064, 1.73);
      if (i !== 5 && r() < 0.94) {
        b(0x352017, i * 1.5 + 0.75, y, -14.16, 1.41, 0.84, 0.14, "dull");
        const n = Math.floor(2 + r() * 5);
        for (let k = 0; k < n; k++)
          part(
            "box",
            "dull",
            r() > 0.5 ? 0xc5a680 : 0xe0cda2,
            i * 1.5 + 0.73 + r() * 0.12,
            y - 0.37 + k * 0.08,
            -13.48 + r() * 0.14,
            1.09,
            0.06,
            1.02,
            0,
            r() * 0.12,
          );
      }
      b(brass, i * 1.5 + 0.75, y - 0.383, -12.83, 0.48, 0.16, 0.058, "metal");
      b(paper, i * 1.5 + 0.75, y - 0.38, -12.788, 0.38, 0.084, 0.02, "dull");
    }
  }
  for (const s of [-1, 1]) {
    b(wood, 1.5 * s, -0.59, -13.71, 3, 0.17, 1.78);
    b(wood, 1.5 * s, 1.2, -13.71, 3, 0.22, 1.78);
    b(iron, 1.5 * s, -0.43, -14.55, 2.87, 0.14, 2.81);
  }
  const addressSigns = [
    panel("A   /   MUIR ISLAND", -1.5, 1.22, -12.63, 2.15, 0.51),
    panel("B   /   PORT ALDER", 1.5, 1.22, -12.63, 2.15, 0.51),
  ];
  batch();
  // Exchange. A bank of conveyors under the glass vault. The outer belts run opposite to returns.
  const rollMap = print(128, 128, (c) => {
    c.fillStyle = "#dedcd3";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#364043";
    c.fillRect(35, 0, 2, 128);
    c.fillRect(40, 0, 1, 128);
    c.fillStyle = "#482208";
    c.fillRect(0, 10, 128, 7);
    c.fillRect(0, 111, 128, 7);
    tooth(c, 20);
  });
  textures.add(rollMap);
  roller.map = rollMap;
  coats.add(roller);
  const spans: { x: number; y: number; z: number; pitch: number }[] = [];
  function belt(x: number, y: number, z: number, length: number, pitch = 0, center = false) {
    const coord = (i: number) => [y - Math.sin(pitch) * i, z + Math.cos(pitch) * i];
    for (const side of [-1, 1]) {
      part(
        "box",
        "paint",
        center ? red : jade,
        x + side * 1.37,
        y - 0.18,
        z,
        0.14,
        0.51,
        length,
        pitch,
      );
      part("box", "metal", brass, x + side * 1.37, y + 0.1, z, 0.18, 0.054, length, pitch);
    }
    for (let i = -length / 2 + 0.18; i < length / 2; i += 0.36) {
      const [yy, zz] = coord(i);
      if (center) spans.push({ x, y: yy, z: zz, pitch });
      else rod(iron, x, yy, zz, 0.169, 2.61, 0, Q);
    }
    for (let i = -length / 2 + 0.52; i < length / 2; i += 3.23) {
      const [yy, zz] = coord(i);
      for (const v of [-1, 1]) {
        b(iron, x + v * 1.26, (yy - 6.87) / 2, zz, 0.16, yy + 6.66, 0.23);
        b(ink, x + v * 1.26, -6.68, zz, 0.5, 0.48, 0.67);
      }
    }
  }
  for (const s of [-1, 1]) {
    belt(s * 1.58, -1.48, -24.56, 19.1, 0, true);
    belt(s * 1.58, 1.055, -39.5, 11.93, 0.439, true);
    belt(s * 1.58, 3.566, -52.16, 14.6, 0, true);
    for (const x of [5.62, 10.06, 14.52]) {
      belt(s * x, -1.45, -31, 31);
      if (x > 6)
        for (let i = 0; i < 7; i++)
          parcel(s * x, -1.28, -17.86 - 4 * i, 1 + r(), 0.58 + r() * 0.77, 1.31 + r() * 0.8);
    }
  }
  const rollers = new T.InstancedMesh(geometry.cyl, roller, spans.length);
  rollers.castShadow = rollers.receiveShadow = true;
  scene.add(rollers);
  const movingParcels: T.Group[] = [];
  for (let i = 0; i < 12; i++) {
    const box = node(0, 0, 0);
    const h = 0.71 + r() * 0.44;
    piece(
      "box",
      color(i % 2 ? 0xd6a366 : 0xb38657, "dull"),
      0,
      h / 2,
      0,
      1.36,
      h,
      1.45,
      0,
      0,
      0,
      box,
    );
    piece("box", oak, 0, h / 2, 0, 0.05, h + 0.012, 1.46, 0, 0, 0, box);
    piece("box", oak, 0, h / 2, 0, 1.365, h + 0.02, 0.048, 0, 0, 0, box);
    piece("box", paper, -0.33, h + 0.009, 0.33, 0.46, 0.01, 0.4, 0, 0, 0, box);
    movingParcels.push(box);
  }
  b(0x484742, 0, -7, -51, 66, 0.34, 72, "dull", 0, false);
  b(blue, 0, -3.52, -15.97, 34, 6.61, 0.23, "paint", 0, false);
  for (const s of [-1, 1]) {
    b(jade, s * 17.84, 0.09, -31, 0.45, 15, 32, "paint", 0, false);
    b(0xffd494, s * 17.54, 4.36, -31, 0.1, 5.1, 32, "lit");
    for (let i = 0; i <= 31; i++) b(iron, 17.42 * s, 4.36, -15.82 - i, 0.24, 5.64, 0.073);
    for (let i = 0; i < 4; i++) b(ink, 17.28 * s, 2.68 + i * 1.08, -31, 0.18, 0.067, 32);
    for (let i = 0; i <= 3; i++) {
      b(jade, s * (18 - i * 4.5), -6.74, -31, 0.19, 0.08, 32);
    }
    // Freight bridge hung clear of the main path.
    b(red, s * 9.81, 3.39, -32.28, 13.11, 0.49, 2.55);
    for (let i = 0; i < 6; i++)
      parcel(s * (4.41 + i * 2.12), 3.646, -32.28, 1.41, 0.82 + r(), 1.76);
    for (let j = 0; j <= 3; j++) b(iron, s * 9.81, 3.86 + j * 0.42, -31, 13.69, 0.081, 0.11);
    for (let j = 0; j <= 12; j++) b(iron, s * (3.34 + j * 1.1), 4.48, -31, 0.068, 1.8, 0.11);
  }
  for (let k = 0; k < 7; k++) {
    const z = -16 - k * 4.94;
    for (const s of [-1, 1]) {
      b(blue, 16.83 * s, 0.28, z, 0.47, 14.67, 0.57);
      b(blue, 16.83 * s, -5.86, z, 0.86, 2.13, 0.94);
      b(brass, 16.83 * s, -4.83, z, 0.96, 0.15, 1, "metal");
      if (k > 0) pendant(7.5 * s, 5.75, z, 6, 1.39);
    }
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * i) / 16,
        aa = (Math.PI * (i + 1)) / 16;
      const x = (a: number) => 16.88 * Math.cos(a),
        y = (a: number) => 6.81 + 5.4 * Math.sin(a);
      beam(x(a), y(a), x(aa), y(aa), z, 0.35, jade);
      beam(x(a) * 0.95, y(a) - 1, x(aa) * 0.95, y(aa) - 1, z, 0.12, jade);
      beam(x(a), y(a), x(aa) * 0.95, y(aa) - 1, z, 0.14, iron);
      if (!k) {
        b(iron, x(a), y(a), -31, 0.128, 0.13, 31);
        part(
          "box",
          "lit",
          i % 4 === 0 ? 0xffc68a : 0xffe1ad,
          (x(a) + x(aa)) * 0.5,
          (y(a) + y(aa)) * 0.5 + 0.25,
          -31,
          Math.hypot(x(a) - x(aa), y(a) - y(aa)),
          0.09,
          31,
          0,
          0,
          Math.atan2(y(aa) - y(a), x(aa) - x(a)),
        );
      }
    }
  }
  panel("INWARD", -7.55, 3.49, -30.941, 4.01, 0.99, "#822b1b");
  panel("PARCELS", 7.55, 3.49, -30.941, 4.01, 0.99, "#822b1b");
  batch();
  // The hangar opens to three times the exchange width at ground level.
  for (const s of [-1, 1]) {
    b(blue, s * 22.1, 4.42, -62.05, 0.53, 23.63, 33.49, "dull", 0, false);
    b(jade, s * 13.12, -0.15, -46.6, 17.38, 15, 0.52);
    b(0xffca8a, s * 21.75, 7.82, -62, 0.15, 6.1, 33, "lit");
    for (let i = 0; i <= 31; i++) b(ink, s * 21.6, 7.8, -46.54 - i, 0.14, 6.11, 0.104);
    for (let i = 0; i < 5; i++) {
      const x = s * (9.3 + i * 2.5);
      for (let j = 0; j < 12; j++) {
        const y = -6.84,
          z = -48.45 - j * 2.44;
        if (r() < 0.22) continue;
        const height = 0.87 + r() * 1.76;
        parcel(x, y, z, 1.72, height, 1.85);
        if (r() < 0.64) parcel(x, y + height, z, 1.42, 1 + r(), 1.5);
      }
    }
    b(0x151d1c, s * 18.88, 1.2, -78.77, 8.86, 16, 0.52);
    for (let k = 0; k < 15; k++) b(iron, s * (14.55 + k * 0.53), 1.2, -78.43, 0.131, 16, 0.22);
    b(0xd79a59, s * 6, -6.79, -64, 0.18, 0.08, 32);
    b(0x20292b, s * 5.8, -6.78, -64, 4.98, 0.05, 32);
    for (let j = 0; j < 8; j++) b(0xd79a59, s * 5.86, -6.72, -51 - j * 3.7, 0.21, 0.048, 1.71);
    pendant(6 * s, 6, -69, 9, 1.86);
    panel("BAY   " + (s < 0 ? "A" : "B"), s * 6.1, 0.92, -75.32, 5.52, 1.96, "#ba3c23");
    for (const v of [-1, 1]) rod(iron, s * 6.1 + v * 2.29, 5.14, -75.42, 0.063, 8.4);
  }
  b(blue, 0, 11.63, -78.73, 46, 7.1, 0.77);
  b(ink, 0, 15.85, -62.3, 46, 0.63, 33.56, "paint", 0, false);
  for (let i = 0; i <= 5; i++) {
    const z = -46.4 - i * 6.42;
    b(jade, 0, 10.43, z, 44, 0.6, 0.53);
    b(iron, 0, 14.36, z, 44, 0.32, 0.42);
    for (let k = 0; k < 14; k++)
      beam(
        -22 + k * 3.14,
        k % 2 ? 10.43 : 14.36,
        -22 + (k + 1) * 3.14,
        k % 2 ? 14.36 : 10.43,
        z,
        0.257,
        iron,
      );
    for (const s of [-1, 1]) {
      b(jade, s * 18, 3.56, z, 0.6, 21, 0.58);
      beam(18 * s, 4.6, 12 * s, 10.43, z, 0.51, iron);
      pendant(13.3 * s, 5.94, z, 8, 1.49);
    }
  }
  // Bridge guardrails and station clock.
  for (const s of [-1, 1]) {
    b(iron, s * 3.44, 3.05, -52.09, 0.33, 0.62, 14.52);
    for (let i = 0; i < 10; i++) b(iron, 3.41 * s, 4.21, -45.1 - i * 1.55, 0.082, 1.81, 0.095);
    for (let i = 0; i < 3; i++)
      b(i === 2 ? brass : iron, s * 3.41, 3.9 + i * 0.54, -52.12, 0.126, 0.119, 14.57);
    rod(iron, 1.64 * s, 10.54, -62.4, 0.053, 6.56);
  }
  rod(ink, 0, 7.11, -62.44, 2.91, 0.34, Q);
  rod(brass, 0, 7.11, -62.22, 2.78, 0.24, Q);
  piece("disc", printed(dial(), true), 0, 7.11, -62.08, 2.59, 2.59, 1);
  rod(red, 0, 7.11, -61.99, 0.16, 0.17, Q);
  const minute = node(0, 7.11, -62.01),
    hour = node(0, 7.11, -62.04);
  piece("box", red, 0, 0.87, 0, 0.072, 2.22, 0.034, 0, 0, 0, minute);
  piece("box", ink, 0, 0.66, 0, 0.145, 1.44, 0.036, 0, 0, 0, hour);
  batch();
  const carts = [-1, 1].map((s) => {
    const cart = node(5.82 * s, -6.54, -70.2);
    piece("round", color(jade), 0, 0.64, 0, 3.46, 0.36, 5.02, 0, 0, 0, cart);
    for (const h of [-1, 1]) {
      piece("box", color(red), 1.59 * h, 1.63, 0, 0.16, 1.99, 4.72, 0, 0, 0, cart);
      for (const v of [-1, 1]) {
        piece("cyl", coal, 1.65 * h, 0.19, 1.54 * v, 0.49, 0.26, 0.49, 0, 0, Q, cart);
        piece(
          "cyl",
          color(brass, "metal"),
          1.8 * h,
          0.19,
          1.54 * v,
          0.23,
          0.096,
          0.23,
          0,
          0,
          Q,
          cart,
        );
        piece(
          "box",
          color(v < 0 ? 0xc4aa7e : 0xd69058, "dull"),
          0,
          1.53,
          v * 1.13,
          2.65,
          1.79,
          2.09,
          0,
          0,
          0,
          cart,
        );
      }
    }
    piece("box", color(red), 0, 1.66, 2.34, 3.34, 1.93, 0.23, 0, 0, 0, cart);
    panel(s < 0 ? "MI 08" : "PA 41", 0, 1.6, 2.472, 2.42, 0.9, "#ffdf9e", "#193736", cart);
    return cart;
  });
  // A runway at dawn. Parallel runway edges, hangars and a low bank of hills.
  b(0x3e4645, 0, -7.09, -165, 360, 0.42, 176, "dull", 0, false);
  for (let i = 0; i < 50; i++) {
    const z = -79 - i * 3.56;
    b(0xdfbb8d, 0, -6.86, z, 0.24, 0.022, 1.78);
    for (const s of [-1, 1]) {
      const x = 11.2 * s;
      b(0xffeccc, x, -6.77, z, 0.39, 0.18, 0.33, "lit");
      if (i < 22) glow(x, -6.59, z, 1.91);
      b(0x564d49, x, -6.85, z, 0.17, 0.023, 3.56);
    }
  }
  for (let i = 0; i < 68; i++) {
    const x = -176 + i * 5.2,
      y = -4 + r() * 7;
    part(
      "orb",
      "dull",
      i % 2 ? 0x4e5260 : 0x343843,
      x,
      -10.1,
      -185 - r() * 28,
      24,
      y + 7.4,
      16,
      0,
      0,
      0,
      false,
    );
  }
  for (let i = 0; i < 9; i++)
    for (const s of [-1, 1]) {
      const x = s * (23 + r() * 16),
        z = -99 - i * 10.2;
      b(iron, x, -3.59, z, 14, 6.44, 9.3);
      for (const v of [-1, 1]) {
        beam(x + v * 7.36, -0.36, x, 2.11, z + 4.71, 0.25, ink);
        part("box", "paint", 0x3f4c55, x + v * 3.6, 0.73, z, 7.86, 0.27, 9.76, 0, 0, -v * 0.33);
      }
      b(0x18252b, x, -4, z + 4.69, 12, 5.97, 0.12);
      for (let k = 0; k < 12; k++) {
        b(0x37464d, x, -6.47 + k * 0.462, z + 4.79, 11.6, 0.405, 0.06);
        b(blue, x - 7.17 * s, -2.31, z - 4.18 + k * 0.74, 0.17, 1.36, 0.094);
      }
      b(0xffce87, x, -1.34, z + 4.84, 11.36, 0.41, 0.053, "lit");
      b(0xffce87, x - 7.05 * s, -2.31, z, 0.15, 1.36, 7.67, "lit");
    }
  // Lookout with a glass observation ring, steel rail and beacon.
  rod(0x7c6561, 23, 2.65, -129, 1.37, 19);
  for (let k = 0; k < 4; k++) rod(k % 2 ? paper : red, 23, 8 + k * 0.74, -129, 1.42, 0.74);
  rod(iron, 23, 10.35, -129, 3.35, 0.48);
  rod(0xffd9a4, 23, 11.63, -129, 2.96, 2.1, 0, 0, "lit");
  for (let k = 0; k < 14; k++)
    rod(
      iron,
      23 + 3 * Math.cos((k / 14) * TAU),
      11.56,
      -129 + 3 * Math.sin((k / 14) * TAU),
      0.09,
      2.33,
    );
  rod(iron, 23, 12.86, -129, 3.42, 0.53);
  rod(iron, 23, 14.9, -129, 0.118, 3.98);
  rod(0xff4e19, 23, 16.9, -129, 0.21, 0.37, 0, 0, "lit");
  glow(23, 17, -129, 3.2);
  const sky = print(16, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#1a3646");
    g.addColorStop(0.28, "#478393");
    g.addColorStop(0.435, "#f59c66");
    g.addColorStop(0.5, "#ffe4a8");
    g.addColorStop(1, "#e88e62");
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 512);
  });
  const skyMat = printed(sky, true) as T.MeshBasicMaterial;
  skyMat.fog = false;
  piece("plane", skyMat, 0, -3, -230, 680, 302, 1).castShadow = false;
  const disk = own(new T.MeshBasicMaterial({ color: 0xffedbc, toneMapped: false, fog: false }));
  piece("disc", disk, -38, 16, -206, 12, 12, 1).castShadow = false;
  batch();
  // Single-engine mail courier, local nose points down positive Z.
  const plane = node(0, -4.11, -94),
    prop = node(0, 0, 4.8, plane);
  const ivory = color(0xffe4b2),
    scarlet = color(0xbe2516),
    gold = color(brass, "metal"),
    glaze = color(0x233841, "metal");
  const section = [
    [-6.42, 0.16],
    [-5.7, 0.33],
    [-1.3, 0.92],
    [0, 1.16],
    [2.15, 1.29],
    [3.05, 1.22],
    [3.93, 1.02],
    [4.42, 0.74],
  ];
  const lathe = new T.LatheGeometry(
    section.map(([z, rad]) => new T.Vector2(rad, z)),
    40,
  );
  piece(lathe, ivory, 0, 0, 0, 1, 1, 1, Q, 0, 0, plane);
  piece("orb", glaze, 0, 0.78, 1.36, 1.058, 0.84, 1.53, 0, 0, 0, plane);
  piece("orb", scarlet, 0, 0.73, 0.4, 0.94, 0.82, 1.58, 0, 0, 0, plane);
  for (const z of [3.86, 4.4]) {
    piece(
      "cyl",
      z === 3.86 ? scarlet : glaze,
      0,
      0,
      z,
      z === 3.86 ? 1.17 : 0.952,
      z === 3.86 ? 0.92 : 0.24,
      z === 3.86 ? 1.17 : 0.952,
      Q,
      0,
      0,
      plane,
    );
  }
  piece("orb", gold, 0, 0, 4.8, 0.46, 0.46, 0.64, 0, 0, 0, plane);
  for (const s of [-1, 1]) {
    piece("orb", scarlet, s * 4.72, -0.29, 1.21, 5.12, 0.29, 1.54, 0, 0.046 * s, 0.067 * s, plane);
    piece("round", ivory, s * 4.54, -0.21, 1.43, 7.66, 0.26, 1.71, 0, 0.046 * s, 0.067 * s, plane);
    piece("disc", ivory, s * 7.69, 0.437, 0.76, 1.06, 1.03, 1, -Q, -s * 0.068, 0, plane);
    piece("disc", scarlet, s * 7.69, 0.444, 0.76, 0.68, 0.68, 1, -Q, -s * 0.068, 0, plane);
    piece("orb", scarlet, s * 1.68, 0.4, -5.22, 2, 0.159, 0.86, 0, 0.03 * s, 0.046 * s, plane);
    piece("cyl", ink, s * 1.21, -1.91, 1.97, 0.82, 0.48, 0.82, 0, 0, Q, plane);
    piece("cyl", gold, s * 1.21, -1.91, 1.97, 0.416, 0.545, 0.416, 0, 0, Q, plane);
    piece("cyl", glaze, s * 0.91, -1.16, 1.97, 0.15, 1.76, 0.15, 0, 0, 0.42 * s, plane);
    piece("orb", coal, 0, s * 1.23, 0, 0.188, 1.21, 0.088, 0, 0.22, 0, prop);
    piece("orb", paper, 0, s * 2.27, 0, 0.136, 0.26, 0.082, 0, 0.22, 0, prop);
    for (let i = 0; i < 3; i++)
      piece("orb", glaze, 1 * s, 0.23, -0.34 - i * 0.68, 0.09, 0.22, 0.23, 0, 0.197 * s, 0, plane);
  }
  piece("orb", scarlet, 0, 1.12, -5.6, 0.138, 1.56, 0.79, -0.32, 0, 0, plane);
  piece("cyl", ink, 0, -1.83, -4.79, 0.34, 0.28, 0.34, 0, 0, Q, plane);
  piece("cyl", glaze, 0, -0.94, -4.79, 0.1, 1.72, 0.1, 0.11, 0, 0, plane);
  const papers = [
    printed(letter(0, false)),
    printed(letter(1, false)),
    printed(letter(0, true)),
    printed(letter(1, true)),
  ];
  const hero = node(0, 0, 0);
  const paperBody = piece(
    "box",
    color(0xf2dfbf, "dull"),
    0,
    0,
    0,
    2.32,
    1.305,
    0.026,
    0,
    0,
    0,
    hero,
  );
  const front = piece("plane", papers[0], 0, 0, 0.015, 2.32, 1.305, 1, 0, 0, 0, hero);
  front.castShadow = false;
  // The frame belongs to native scroll. Each pose has the same result in either direction.
  const tracks = [path(-1), path(1)];
  const fogA = new T.Color(0x816d54),
    fogB = new T.Color(0xffc083);

  let lastW = 0,
    lastH = 0,
    lastT = -1,
    lastRoute = -1;
  function draw(t: number, route: number) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || (lastW === w && lastH === h && t === lastT && route === lastRoute)) return;
    if (w !== lastW || h !== lastH) {
      const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(2300000 / (w * h)));
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      lastW = w;
      lastH = h;
    }
    lastT = t;
    lastRoute = route;
    const [x, y, z, tx, ty, tz, fov, shift, lx, ly, lz, rx, ry, rz] = interpolate(tracks[route], t);
    const portrait = w <= h;
    const slot = 1 - smooth(Math.abs(t - 3), 0, 1.13);
    const zoom = portrait ? 1 + (Math.max(1, 1.12 / (w / h)) - 1) * (1 - 0.89 * slot) : 1;
    eye.fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * zoom) * 180) / Math.PI;
    eye.position.set(x, y, z);
    eye.lookAt(tx, ty, tz);
    eye.setViewOffset(
      w,
      h,
      portrait ? 0 : -w * shift,
      portrait ? h * (0.17 - 0.095 * slot) : 0,
      w,
      h,
    );
    eye.updateProjectionMatrix();
    // Keep the sheet tangent to each roller bed, including both changes of slope.
    const climb = smooth(-lz, 33.44, 34.95) - smooth(-lz, 44, 45.75);
    const level = -1.271 + 0.47 * Math.max(0, Math.min(10.84, -lz - 34.08));
    const weight = smooth(t, 8.2, 9) * (1 - smooth(t, 13.9, 14.48));
    hero.position.set(lx, ly + (level - ly) * weight, lz);
    hero.rotation.set(rx + (-Q + climb * 0.439 - rx) * weight, ry, rz, "YXZ");
    const loaded = smooth(t, 16.55, 17.04);
    if (t >= 16) {
      hero.position.x = lx + (-1.46 - lx) * loaded;
      hero.position.y = ly + 0.68 * loaded + 3.1 * Math.sin(loaded * Math.PI);
      hero.position.z = lz + (-94 - lz) * loaded;
    }
    hero.visible = t < 17.04;
    paperBody.receiveShadow = true;
    front.material = papers[route + (t >= 5.98 ? 2 : 0)];
    press.position.y = 0.015 - 1.484 * (1 - smooth(Math.abs(t - 6), 0.027, 0.44));
    flap.rotation.x = 1.11 + 0.575 * smooth(t, 0.23, 2.1);
    addressSigns.forEach((m, i) => {
      m.scale.setScalar(i === route ? 1.15 : 1);
      m.scale.x *= 2.15;
      m.scale.y *= 0.51;
    });
    const outer = smooth(t, 14.65, 17),
      door = 1 - smooth(t, 2, 3.9),
      office = 1 - smooth(t, 7.58, 9.04);
    mist.color.copy(fogA).lerp(fogB, outer);
    mist.density = 0.012 + 0.012 * office - 0.005 * outer;
    sun.target.position.set(tx, ty, tz);
    sun.position.set(tx - 7.8, ty + 9.2, tz + 5.8 - outer * 14);
    const half = 4 + 3 * (1 - door) + 8 * (1 - office) + 8 * outer;
    Object.assign(sun.shadow.camera, {
      near: 0.25,
      far: 46,
      left: -half,
      right: half,
      top: half,
      bottom: -half,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.004 + (1 - office) * 0.016;
    sun.intensity = 1.68 + door * 0.72 + outer * 1.02;
    scene.environmentIntensity = 0.39 + outer * 0.07 - 0.17 * door;
    light.position.set(tx - 1.64, ty + 2.4, tz + 1.64);
    light.intensity = 5.5 + office * 1.2;
    bounce.position.set(tx + 2.18, ty + 2.68, tz - 1.82);
    bounce.intensity = 19 - door * 14;
    sections[0].visible = t < 3.72;
    sections[1].visible = t < 9.1;
    sections[2].visible = t > 1.1 && t < 14.35;
    sections[3].visible = t > 6.4 && t < 18;
    sections[4].visible = t > 7.3;
    rollers.visible = t >= 2.5 && t < 14.8;
    if (rollers.visible) {
      spans.forEach(({ x, y, z, pitch }, i) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(pitch + t * 34, 0, Q);
        dummy.scale.set(0.169, 2.59, 0.169);
        dummy.updateMatrix();
        rollers.setMatrixAt(i, dummy.matrix);
      });
      rollers.instanceMatrix.needsUpdate = true;
      if (!rollers.boundingSphere) rollers.computeBoundingSphere();
    }
    movingParcels.forEach((box, i) => {
      box.position.set(
        (i % 2 ? -1 : 1) * 5.62,
        -1.275,
        -45.7 + ((Math.floor(i / 2) * 5 + t * 5) % 30),
      );
      box.visible = t > 5 && t < 13.45;
    });
    carts.forEach((cart, i) => {
      cart.position.z =
        -70.23 - (i === route ? 16.24 * smooth(t, 15, 16.68) - 5 * smooth(t, 16.93, 17.46) : 0);
    });
    minute.rotation.z = -TAU * (0.125 + route * (25 / 60) + smooth(t, 11, 15) * 0.125);
    hour.rotation.z = (-TAU * (5.25 + (route * 25) / 60)) / 12;
    const run = smooth(t, 17, 19),
      lift = smooth(t, 17.86, 19);
    plane.position.set(
      -1.45 - 5 * run - 16 * lift,
      -4.11 + 12.72 * lift,
      -94 - 14 * run - 47 * lift,
    );
    plane.rotation.set(0.14 * lift, -0.71 - 2.09 * smooth(t, 17, 18.16), -0.14 * lift);
    prop.rotation.z = t * 2 + 21 * run;
    renderer.render(scene, eye);
    canvas.dataset.draws = String(renderer.info.render.calls);
  }
  return {
    draw,
    dispose() {
      const geometries = new Set<T.BufferGeometry>(Object.values(geometry));
      scene.traverse((child) => {
        if (child instanceof T.Mesh) geometries.add(child.geometry);
        if (child instanceof T.InstancedMesh) child.dispose();
      });
      geometries.forEach((g) => g.dispose());
      coats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      sun.shadow.dispose();
      rt.dispose();
      renderer.dispose();
    },
  };
}
