const orange = "#ff5930",
  lemon = "#ffb94f",
  cream = "#fff0cf",
  cobalt = "#365fff",
  sea = "#1437a2",
  ink = "#101117",
  aqua = "#68beef";
const { sin, cos, PI } = Math,
  tau = 2 * PI;
type Demo = { draw: (p: number, t: number) => void; dispose: () => void };
export async function kinetic(mode: string, host: HTMLDivElement): Promise<Demo> {
  if (mode === "pixi") return birds(host);
  if (mode === "rapier") return pinball(host);
  if (mode === "svg") return pond(host);
  throw Error("Unknown kinetic study");
}
function frame(host: HTMLDivElement) {
  const w = host.clientWidth || 1,
    h = host.clientHeight || 1;
  return { w, h, cx: w * 0.5, cy: h * 0.5, scale: Math.min(w * 0.94, h * 0.83) / 1000 };
}

async function birds(host: HTMLDivElement): Promise<Demo> {
  const { Application, Graphics, Container } = await import("pixi.js");
  const app = new Application();
  await app.init({
    preference: "webgl",
    width: 1,
    height: 1,
    resolution: Math.min(2, devicePixelRatio),
    autoDensity: true,
    background: ink,
    antialias: true,
    autoStart: false,
    sharedTicker: false,
  });
  host.append(app.canvas);
  const group = new Container();
  app.stage.addChild(group);
  function layer() {
    const g = new Graphics();
    group.addChild(g);
    return g;
  }
  const sky = layer();
  const ridges = [aqua, cobalt, sea, ink].map((color, n) => {
    const g = layer();
    g.moveTo(-2300, 900);
    for (let x = -2300; x <= 2300; x += 20) {
      const y =
        140 +
        n * 104 +
        sin(x * 0.011 + n * 2) * 48 +
        sin(x * 0.00431 + n * 7) * 82 +
        sin(x * 0.034 + n * 5) * 8;
      g.lineTo(x, y);
    }
    g.lineTo(2300, 1150).closePath().fill(color);
    for (let j = 0; j < 60; j++) {
      g.roundRect(
        -2200 + ((j * 137) % 4400),
        300 + n * 104 + ((j * 47) % 105),
        14 + ((j * 67) % 123),
        3,
        j % 2,
      ).fill({ color: cream, alpha: 0.18 });
    }
    return g;
  });
  function wing() {
    const g = layer();
    for (let j = 0; j < 8; j++) {
      const x = -310 - j * 22,
        y = -41 - j * 41;
      g.moveTo(-100 + j * 15, 8)
        .bezierCurveTo(-180, y * 0.7, x + 130, y + 58, x, y)
        .bezierCurveTo(x + 94, y + 106, -180, 10, -61 + j * 13, 34)
        .closePath()
        .fill(j % 2 ? cream : "#f6cfac");
    }
    g.moveTo(-133, 13)
      .bezierCurveTo(-171, -95, -245, -211, -326, -232)
      .bezierCurveTo(-159, -228, -63, -182, 41, 24)
      .closePath()
      .fill(cream);
    for (let i = 0; i < 5; i++)
      g.moveTo(-37 - i * 16, 9)
        .quadraticCurveTo(-56 - i * 19, -64, -124 - i * 20, -98 + i * 6)
        .stroke({ width: 7, color: orange });
    return g;
  }
  const far = wing(),
    body = layer();
  body.poly([-128, -6, -350, 89, -368, 115, -122, 49]).fill(cream);
  body.poly([-114, 2, -297, 116, -335, 122, -120, 39]).fill(lemon);
  body
    .moveTo(-190, 31)
    .bezierCurveTo(-84, -61, 1, -16, 92, -54)
    .bezierCurveTo(153, -84, 232, -172, 294, -116)
    .lineTo(278, -76)
    .bezierCurveTo(183, -90, 112, 22, 9, 53)
    .bezierCurveTo(-35, 75, -94, 61, -190, 31)
    .closePath()
    .fill(cream);
  body
    .moveTo(205, -118)
    .quadraticCurveTo(245, -172, 298, -118)
    .lineTo(277, -104)
    .closePath()
    .fill(orange);
  body.poly([279, -116, 463, -83, 270, -84]).fill(lemon);
  body.poly([276, -98, 463, -83, 270, -84]).fill(orange);
  body.circle(243, -109, 12).fill(ink).circle(245, -112, 3).fill(cream);
  body.moveTo(170, -98).quadraticCurveTo(224, -64, 278, -101).stroke({ width: 9, color: ink });
  const near = wing(),
    specks = layer();
  for (let i = 0; i < 48; i++)
    specks
      .roundRect(((i * 693) % 2200) - 1100, ((i * 489) % 1024) - 512, 6 + (i % 4) * 11, 2, 1)
      .fill(cream);
  return {
    draw(p, t) {
      const { w, h, cx, cy, scale } = frame(host);
      if (app.screen.width !== w || app.screen.height !== h) app.renderer.resize(w, h);
      group.position.set(cx, cy);
      group.scale.set(scale);
      const phase = p * 4 * tau + t * 1.6;
      sky.clear();
      const x = 185 - 390 * p,
        y = -123 - 142 * sin(p * PI);
      sky.circle(x, y, 307).fill(orange);
      for (let j = 0; j < 10; j++)
        sky
          .circle(x, y, 319 + j * 14)
          .stroke({ color: orange, width: 1 + (j % 3), alpha: 0.78 - j * 0.065 });
      for (let i = 0; i < 7; i++)
        sky
          .roundRect(-450 + i * 63 + 275 * sin(i * 18 - p * 3), -399 + 65 * i, 80 + i * 19, 5, 2)
          .fill({ color: cream, alpha: 0.74 });
      ridges.forEach((g, i) => {
        g.x = (0.5 - p) * (390 + i * 490);
        g.y = 62 * sin(p * tau + i * 0.7) - 120 * p;
      });
      for (const g of [near, body, far]) {
        g.position.set(12 + 48 * sin(p * tau), -20 + 98 * cos(p * tau + 0.5) + 18 * cos(phase));
        g.rotation = 0.09 * cos(p * tau) + 0.03 * sin(t * 0.7);
      }
      far.scale.set(-0.56, 0.77 * cos(phase - 0.4));
      far.tint = 0xe99661;
      near.scale.set(0.85, 0.91 * cos(phase));
      specks.x = -140 * p - 21 * sin(t * 0.5);
      app.render();
    },
    dispose() {
      app.destroy({ removeView: true }, { children: true });
    },
  };
}

async function pinball(host: HTMLDivElement): Promise<Demo> {
  const R = await import("@dimforge/rapier3d-compat");
  await R.init();
  const world = new R.World({ x: 0, y: 15, z: 0 });
  const board = world.createRigidBody(R.RigidBodyDesc.fixed());
  const pins: { x: number; y: number; r: number }[] = [];
  const steps = 320;
  const frames: { x: number; y: number }[][] = [];
  try {
    for (let i = 0; i < 4; i++) {
      const a = i % 2 === 0 ? 1 : -1;
      world.createCollider(
        R.ColliderDesc.cuboid(i < 2 ? 0.1 : 5.1, i < 2 ? 5.1 : 0.1, 0.8)
          .setTranslation(i < 2 ? a * 4.99 : 0, i < 2 ? 0 : a * 4.99, 0)
          .setRestitution(0.65),
        board,
      );
    }
    for (let j = 0; j < 4; j++) {
      const count = j % 2 ? 4 : 5;
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * 1.85,
          y = -1.8 + 1.42 * j,
          r = 0.26;
        pins.push({ x, y, r });
        world.createCollider(
          R.ColliderDesc.ball(r).setTranslation(x, y, 0).setRestitution(0.83),
          board,
        );
      }
    }
    const marbles = Array.from({ length: 33 }, (_, i) => {
      const body = world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(
            ((i % 11) - 5) * 0.81,
            -4.55 + 0.72 * Math.floor(i / 11) + sin(i * 3) * 0.037,
            0,
          )
          .enabledTranslations(true, true, false),
      );
      world.createCollider(R.ColliderDesc.ball(0.31).setRestitution(0.49).setFriction(0.18), body);
      return body;
    });
    // Save a fixed-step solve so a change in scroll direction retraces each bounce exactly.
    for (let j = 0; j <= steps; j++) {
      frames.push(
        marbles.map((body) => {
          const { x, y } = body.translation();
          return { x, y };
        }),
      );
      world.gravity = { x: sin(j * 0.037) * 7, y: 17 * cos(Math.max(0, j - 85) * 0.026), z: 0 };
      world.step();
    }
  } finally {
    world.free();
  }
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d")!;
  host.append(canvas);
  function circle(x: number, y: number, r: number, color: string | CanvasGradient) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function plate(size: number, color: string) {
    c.beginPath();
    c.roundRect(-size, -size, size * 2, size * 2, 50);
    c.fillStyle = color;
    c.fill();
  }
  return {
    draw(p, t) {
      const { w, h, cx, cy, scale } = frame(host),
        dpr = Math.min(2, devicePixelRatio);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.style.cssText = "width:100%;height:100%;display:block";
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      c.translate(cx, cy);
      c.scale(scale * 0.95, scale * 0.95);
      plate(523, cream);
      plate(516, orange);
      plate(499, ink);
      plate(490, "#172857");
      for (let i = -8; i <= 8; i++)
        for (let j = -8; j <= 8; j++) circle(i * 54, j * 54, 2, "#416296");
      for (const { x, y, r } of pins) {
        const X = x * 100,
          Y = y * 100;
        circle(X, Y + 6, r * 100 + 5, ink);
        circle(X, Y, r * 100, cream);
        circle(X, Y, r * 82, ink);
        circle(X, Y, 9, orange);
      }
      const q = Math.min(steps, Math.max(0, p * steps)),
        index = Math.min(steps - 1, Math.floor(q)),
        a = q - index;
      frames[index].forEach(({ x, y }, i) => {
        const next = frames[index + 1][i],
          X = (x * (1 - a) + next.x * a) * 100,
          Y = (y * (1 - a) + next.y * a) * 100;
        circle(X + 3, Y + 8, 33, "#040d2b88");
        const shine = X - 11 + 5 * sin(t + i),
          g = c.createRadialGradient(shine, Y - 10, 2, X, Y, 33);
        g.addColorStop(0, cream);
        g.addColorStop(0.27, [lemon, cream, aqua][i % 3]);
        g.addColorStop(0.8, [orange, "#f6cda5", cobalt][i % 3]);
        g.addColorStop(1, ink);
        circle(X, Y, 31, g);
        circle(shine, Y - 12, 5, "white");
      });
    },
    dispose: () => canvas.remove(),
  };
}

function pond(host: HTMLDivElement): Demo {
  const ns = "http://www.w3.org/2000/svg";
  function element(
    parent: Element,
    name: string,
    attributes: Record<string, number | string> = {},
  ) {
    const el = document.createElementNS(ns, name);
    for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, String(v));
    parent.append(el);
    return el;
  }
  const svg = element(host, "svg", {
    width: "100%",
    height: "100%",
    viewBox: "-550 -610 1100 1220",
    "aria-hidden": "true",
  });
  const ring = element(svg, "g", { fill: "none" });
  for (let i = 0; i < 42; i++)
    element(ring, "circle", {
      r: 86 + i * 10,
      stroke: i % 5 === 0 ? cream : cobalt,
      "stroke-width": i % 5 === 0 ? 1 : 2,
      "stroke-dasharray": i % 5 === 0 ? "12 6" : "220 40 7 58",
      "stroke-dashoffset": i * 41,
    });
  element(svg, "circle", { r: 121, fill: orange });
  const detail = element(svg, "g", { fill: "none", stroke: cream });
  for (let i = 0; i < 14; i++)
    element(detail, "ellipse", {
      cx: 38,
      cy: 0,
      rx: 58,
      ry: 14,
      transform: "rotate(" + (i * 360) / 14 + ")",
    });
  const fish = Array.from({ length: 3 }, (_, j) => {
    const tone = [cream, orange, cobalt][j],
      mark = [orange, cream, aqua][j];
    const track = element(svg, "g"),
      body = element(track, "g", { stroke: ink, "stroke-width": 3, fill: tone });
    const tail = element(body, "g");
    function path(parent: Element, d: string, fill: string, stroke = ink) {
      return element(parent, "path", { d, fill, stroke });
    }
    for (const direction of [-1, 1]) {
      const fin = element(tail, "g", { transform: "scale(" + direction + " 1)" });
      path(fin, "M0 123 Q38 189 115 185 Q69 246 0 174", mark);
      for (let k = 0; k < 6; k++)
        path(
          fin,
          "M0 141 Q" +
            (14 + k * 4) +
            " " +
            (177 + k * 5) +
            " " +
            (105 - k * 8) +
            " " +
            (186 + k * 4),
          "none",
          tone,
        );
      const side = element(body, "g", { transform: "scale(" + direction + " 1)" });
      path(side, "M50 -38 Q132 -35 122 69 Q89 28 41 21 Z", mark);
      for (let k = 0; k < 6; k++)
        path(
          side,
          "M56 " +
            (-31 + k * 8) +
            " Q95 " +
            (-31 + k * 11) +
            " " +
            (119 - k * 6) +
            " " +
            (58 - k * 7),
          "none",
          tone,
        );
    }
    path(
      body,
      "M0 -157 C-107 -147 -88 0 -38 77 Q-18 109 -14 153 L14 153 Q18 109 38 77 C88 0 107 -147 0 -157Z",
      tone,
    );
    path(
      body,
      "M-67 -82 Q-38 -44 -5 -75 T62 -83 Q71 -62 68 -36 Q40 -52 23 -26 T-67 -16Z",
      mark,
      "none",
    );
    element(body, "circle", { cx: -6, cy: -110, r: 23, fill: mark, stroke: "none" });
    for (const x of [-48, 48]) {
      element(body, "circle", { cx: x, cy: -104, r: 10, fill: ink });
      element(body, "circle", { cx: x + 2, cy: -107, r: 3, fill: cream, stroke: "none" });
    }
    for (let y = 0; y < 9; y++) {
      const n = 6 - Math.floor(y / 2);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 15;
        path(body, "M" + (x - 8) + " " + (y * 14 - 11) + "q8 15 16 0", "none", ink);
      }
    }
    path(body, "M-14 0 Q26 25 0 109 Q-22 49 -14 0Z", mark);
    path(body, "M-41 -122 Q-95 -230 -124 -111 M41 -122 Q95 -230 124 -111", "none", tone);
    return { track, body, tail };
  });
  return {
    draw(p, t) {
      ring.setAttribute("transform", "rotate(" + (-95 * p + t * 2) + ")");
      detail.setAttribute("transform", "rotate(" + (155 * p - t * 5) + ")");
      fish.forEach(({ track, body, tail }, j) => {
        const v = p * tau * 3 + t * 2 + j * 2;
        const r = 327 + 44 * sin(v * 0.5),
          a = 120 * j - 400 * p - t * 6;
        track.setAttribute("transform", "rotate(" + a + ") translate(" + r + " 0)");
        body.setAttribute(
          "transform",
          "rotate(" + (18 * sin(v) - 5) + ") scale(" + (j === 1 ? 0.87 : 1) + ")",
        );
        tail.setAttribute("transform", "rotate(" + 29 * cos(v) + " 0 120)");
      });
    },
    dispose: () => svg.remove(),
  };
}
