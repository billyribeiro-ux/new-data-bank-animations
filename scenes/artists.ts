export type Controls = { d: number[]; p: number; time: number; title: string; turn: number };
export type Artist = { paint: (c: Controls) => void; dispose: () => void };
export async function mountArtist(
  canvas: HTMLCanvasElement,
  id: string,
  accent: string,
  ink: string,
): Promise<Artist> {
  canvas.width = canvas.height = 960;
  if (
    id === "orbitals" &&
    canvas.getContext("webgl2", { alpha: false, antialias: true, preserveDrawingBuffer: true })
  ) {
    const T = await import("three");
    const renderer = new T.WebGLRenderer({ canvas, preserveDrawingBuffer: true, antialias: true });
    renderer.setSize(960, 960, false);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36, 1, 0.01, 100);
    camera.position.z = 8.4;
    const system = new T.Group();
    scene.add(system);
    const disposables: { dispose: () => void }[] = [];
    const use = <A extends { dispose: () => void }>(a: A) => {
      disposables.push(a);
      return a;
    };
    scene.background = new T.Color(ink);
    const star = use(new T.BufferGeometry()),
      pts = [];
    for (let i = 0; i < 2200; i++)
      pts.push(17 * Math.sin(i * 121.32), 17 * Math.cos(i * 88.99), -3 - (i % 14));
    star.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    scene.add(new T.Points(star, use(new T.PointsMaterial({ size: 0.025, color: 0xb9cffe }))));
    const texture = document.createElement("canvas");
    texture.width = 1024;
    texture.height = 512;
    const ctx = texture.getContext("2d")!;
    for (let y = 0; y < 512; y++) {
      const wave = Math.sin(y * 0.17) + 0.45 * Math.cos(y * 1.2) + 0.22 * Math.cos(y * 3.1);
      ctx.fillStyle =
        "hsl(" +
        (195 + 18 * Math.sin(y * 0.04)) +
        " 52% " +
        (49 + 10 * wave + 18 * Math.sin(y * 0.063)) +
        "%)";
      ctx.fillRect(0, y, 1024, 1);
    }
    const map = use(new T.CanvasTexture(texture));
    map.colorSpace = T.SRGBColorSpace;
    const sphere = new T.Mesh(
      use(new T.SphereGeometry(1.15, 96, 64)),
      use(new T.MeshStandardMaterial({ map, roughness: 1 })),
    );
    system.add(sphere);
    const plane = new T.Group();
    system.add(plane);
    for (let i = 0; i < 82; i++) {
      const r = 1.34 + i * 0.013;
      if (i > 50 && i < 58) continue;
      const ring = new T.Mesh(
        use(new T.RingGeometry(r, r + 0.012, 160)),
        use(
          new T.MeshBasicMaterial({
            color: i % 9 === 0 ? 0xf8d9ba : 0xd9f4ff,
            transparent: true,
            opacity: 0.45 + 0.42 * Math.sin(i * 1.04),
            side: T.DoubleSide,
          }),
        ),
      );
      plane.add(ring);
    }
    const moon = new T.Mesh(
      use(new T.SphereGeometry(0.13, 24, 24)),
      use(new T.MeshStandardMaterial({ color: 0xffefd4 })),
    );
    system.add(moon);
    const sun = new T.DirectionalLight(0xfffaf1, 3.8);
    scene.add(sun, new T.AmbientLight(0x6e97ff, 0.2));
    return {
      paint: ({ p, d, time, turn }) => {
        system.rotation.z = (d[2] - 50) * 0.018 + 0.13 * p - 0.38;
        plane.rotation.x = 1.1 + d[0] * 0.009 + 0.18 * Math.sin(p);
        plane.scale.setScalar(0.91 + d[3] * 0.002);
        const angle = time * 0.22 + p * 0.76 + turn;
        moon.position.set(2.34 * Math.cos(angle), 0.5 * Math.sin(angle), 2.34 * Math.sin(angle));
        sphere.rotation.y = angle;
        sphere.rotation.z = d[4] * 0.017 + time * 0.03;
        sphere.scale.setScalar(0.59 + d[5] * 0.005);
        sun.position.set(-6, 1, 7 - d[1] * 0.126);
        renderer.render(scene, camera);
      },
      dispose() {
        for (const x of disposables) x.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      },
    };
  }
  const ctx = canvas.getContext("2d")!;
  const tau = Math.PI * 2;
  function disk(x: number, y: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }
  const noise =
    id === "plume"
      ? (await import("simplex-noise")).createNoise2D(
          (() => {
            let seed = 73;
            return () => {
              seed = (16807 * seed) % 2147483647;
              return seed / 2147483647;
            };
          })(),
        )
      : null;
  const chroma = id === "tint" ? (await import("chroma-js")).default : null;
  const gsap = id === "kinetic" ? (await import("gsap")).gsap : null;
  const timeline = gsap?.timeline({ paused: true });
  const letters = Array.from({ length: 12 }, () => ({ lift: 0 }));
  timeline?.to(letters, {
    lift: 1,
    duration: 0.6,
    stagger: 0.13,
    ease: "sine.inOut",
    repeat: 1,
    yoyo: true,
  });
  const M = id === "matter" ? (await import("matter-js")).default : null;
  const engine = M?.Engine.create();
  let prev = "",
    last = 0;
  if (M && engine) {
    const wall = (x: number, y: number, w: number, h: number) =>
      M.Bodies.rectangle(x, y, w, h, { isStatic: true });
    M.Composite.add(engine.world, [
      wall(480, 990, 960, 62),
      wall(-30, 480, 62, 960),
      wall(990, 480, 62, 960),
      wall(480, -30, 960, 62),
    ]);
  }
  return {
    paint: ({ d, p, time, title, turn }) => {
      const [a, b, c, e, f, g] = d.map((v) => v / 100);
      ctx.fillStyle = ink;
      ctx.fillRect(0, 0, 960, 960);
      ctx.save();
      ctx.translate(480, 480);
      const phase = p * 0.55 + time * 0.23 + turn;
      if (M && engine) {
        const key = [a, e, g, turn].join("/");
        if (key !== prev) {
          prev = key;
          const pool = Array.from({ length: 8 + Math.round(32 * a) }, (_, i) => {
            const ball = M.Bodies.circle(
              76 + 134 * (i % 7),
              80 + Math.floor(i / 7) * 132,
              26 + 37 * e,
              { friction: 0.04, restitution: 0.8 },
            );
            M.Body.setVelocity(ball, {
              x: Math.sin(i * 6.9 + turn) * g * 14,
              y: Math.cos(i * 8.1) * g * 17,
            });
            return ball;
          });
          M.Composite.clear(engine.world, true);
          M.Composite.add(engine.world, pool);
        }
        engine.gravity.y = 0.06 + 1.25 * b;
        engine.gravity.x = f - 0.5 + 0.14 * Math.sin(phase);
        const bodies = engine.world.bodies.filter((body) => !body.isStatic);
        for (const body of bodies) body.restitution = 0.4 + 0.6 * c;
        const steps = Math.max(0, Math.min(5, Math.round((time - last) * 60)));
        for (let n = 0; n < steps; n++) M.Engine.update(engine, 1000 / 60);
        last = time;
        bodies.forEach(({ position, angle, circleRadius }, i) => {
          const r = circleRadius ?? 42;
          ctx.save();
          ctx.translate(position.x - 480, position.y - 480);
          ctx.rotate(angle);
          disk(0, 0, r, [accent, "#ff7457", "#ad8fff", "#e8dcff"][i % 4]);
          disk(0, 0, r * 0.48, ink);
          disk(0, -r * 0.6, r * 0.13, ink);
          ctx.restore();
        });
      } else if (noise) {
        ctx.rotate((f - 0.5) * 1.15);
        ctx.scale(0.72 + g * 0.6, 0.72 + g * 0.6);
        const rows = 40 + Math.round(100 * e);
        for (let j = 0; j < rows; j++) {
          ctx.beginPath();
          const y = (j * 900) / rows - 410;
          for (let x = -530; x <= 530; x += 5) {
            const strength = Math.max(0, 1 - Math.pow(x / 580, 2) - Math.pow(y / 530, 2));
            const h = noise(x * (0.001 + 0.004 * a) + phase * (0.25 + c), y * 0.003);
            ctx.lineTo(x, y - (0.4 + h) * strength * (40 + b * 350));
          }
          ctx.lineWidth = 2;
          ctx.strokeStyle =
            "hsl(" + (95 + j * 0.7 + p * 6) + " 88% " + (45 + (32 * j) / rows) + "%)";
          ctx.stroke();
          ctx.lineTo(530, 810);
          ctx.lineTo(-530, 810);
          ctx.fillStyle = ink;
          ctx.fill();
        }
      } else if (chroma) {
        const hue = (a * 360 + turn * 90 + p * 8) % 360;
        const count = 4 + Math.round(27 * c);
        const palette = chroma
          .scale([
            chroma.hsl(hue, 0.3 + 0.7 * e, 0.4 + g * 0.35),
            chroma.hsl((hue + 45 + 260 * b) % 360, 0.6, 0.25 + 0.24 * g),
            "#fff1cd",
          ])
          .mode("lab")
          .colors(count);
        ctx.rotate(f * Math.PI + phase * 0.2);
        for (let j = 0; j < count; j++) {
          ctx.rotate(tau / count);
          ctx.fillStyle = palette[j];
          ctx.beginPath();
          ctx.ellipse(216, 0, 242, 44 + 60 * b, j * 0.01, 0, tau);
          ctx.fill();
        }
      } else if (timeline) {
        timeline.progress((Math.sin(phase * 0.92) + 1) * 0.5);
        const word = Array.from(title.trim() || "JOLT").slice(0, 10);
        const spacing = Math.min(820 / word.length, 148 + c * 85);
        ctx.rotate((f - 0.5) * 0.7 + turn * 0.18);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 1 + b * 5;
        ctx.font = "900 " + spacing * (1.35 - c * 0.3) + 'px "Archivo Black",sans-serif';
        for (let j = -2; j <= 2; j++) {
          word.forEach((letter, i) => {
            const x = spacing * (i - (word.length - 1) / 2);
            const y =
              160 * j +
              (letters[i].lift - 0.5) * 170 * e +
              Math.sin(phase * 3 + i * g * 6 + j) * e * 40;
            ctx.strokeStyle = accent;
            ctx.fillStyle = accent;
            if (j === 0) ctx.fillText(letter, x, y, spacing * 1.1);
            ctx.strokeText(letter, x, y, spacing * 1.1);
          });
        }
      } else if (id === "petal") {
        const count = 6 + Math.round(a * 30),
          layers = 2 + Math.round(c * 8);
        ctx.rotate(phase * 0.3);
        for (let j = layers; j > 0; j--) {
          ctx.rotate(e * 0.7);
          for (let i = 0; i < count; i++) {
            ctx.rotate(tau / count);
            ctx.fillStyle =
              "hsl(" + (360 * f + (36 * j) / layers) + " 86% " + (56 + (24 * j) / layers) + "%)";
            const len = ((210 * j) / layers) * (0.57 + 0.43 * b);
            ctx.beginPath();
            ctx.ellipse(len + 26, 0, len, len * 0.28 + 0.4, Math.sin(phase + j) * e * 0.43, 0, tau);
            ctx.fill();
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
        disk(0, 0, 18 + 72 * g, "#fee384");
      } else if (id === "trace") {
        const R = 18 + Math.round(18 * a),
          r = 2 + Math.round(12 * b);
        ctx.rotate(phase + g * 3);
        for (let j = 0; j < 3; j++) {
          ctx.beginPath();
          for (let i = 0; i < 5000; i++) {
            const v = (i / 5000) * tau * (1 + Math.round(17 * e));
            const s = 400 / (R - r + 14 * c);
            ctx.lineTo(
              s * ((R - r) * Math.cos(v) + 14 * c * Math.cos((R / r - 1) * v + phase + j * 0.17)),
              s * ((R - r) * Math.sin(v) - 14 * c * Math.sin((R / r - 1) * v + phase + j * 0.17)),
            );
          }
          ctx.lineWidth = 0.9 + f * 4;
          ctx.strokeStyle = [accent, "#a490ff", "#f6f690"][j];
          ctx.stroke();
        }
      } else if (id === "signal") {
        ctx.globalCompositeOperation = "lighter";
        const bands = 14 + Math.floor(e * 115);
        for (let j = 0; j < bands; j++) {
          ctx.beginPath();
          for (let x = -470; x < 475; x += 4) {
            const pulse =
              Math.sin(x * (0.004 + a * 0.024) + phase * 2 + f * 7 + j * 0.07) *
              Math.cos(0.005 * x * b * 5 - phase);
            const y = (j / bands - 0.5) * g * 620 + (75 + 180 * c) * pulse * Math.cos(x / 300);
            ctx.lineTo(x, y);
          }
          ctx.lineWidth = 2.3;
          ctx.strokeStyle = "hsla(" + ((j / bands) * 170 + 270) + " 100% 64% / .58)";
          ctx.stroke();
        }
      } else {
        // Planetarium fallback on devices without WebGL 2.
        ctx.rotate(phase * 0.5 + d[2] * 0.02);
        disk(0, 0, 165 + 100 * g, accent);
        ctx.strokeStyle = "#fff";
        for (let i = 0; i < 30; i++) {
          ctx.beginPath();
          ctx.ellipse(0, 0, 285 + i * (1 + e * 4), 52 + a * 80 + i, 0, 0, tau);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    dispose() {
      timeline?.kill();
      // Release the shared ticker immediately when this was the last GSAP client.
      if (gsap && !gsap.globalTimeline.getChildren().length) gsap.ticker.sleep();
      if (engine && M) {
        M.Composite.clear(engine.world, false);
        M.Engine.clear(engine);
      }
    },
  };
}
