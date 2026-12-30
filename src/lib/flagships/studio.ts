import * as T from "three";
import { PI, cos, sin, type Kit } from "./kit";
export function cinema(k: Kit) {
  const {
      site,
      group,
      box,
      ball,
      drum,
      ring,
      each,
      move,
      lift,
      mesh,
      steel,
      paint,
      carbon,
      milk,
      gold,
      glass,
      light,
    } = k,
    v = site.variant;
  if (v === 0) {
    const crystal = new T.MeshPhysicalMaterial({
      color: site.color,
      roughness: 0.15,
      metalness: 0.42,
      iridescence: 1,
      iridescenceIOR: 1.68,
      clearcoat: 1,
      side: T.DoubleSide,
    });
    const body = new T.OctahedronGeometry(1, 1);
    each(48, (i, a, f) => {
      const leaf = mesh(body, i % 6 ? crystal : steel);
      leaf.scale.set(0.12 + 0.15 * f, 0.062, 0.64 - 0.28 * f);
      move((u, t, e, p) => {
        crystal.color.copy(paint.color);
        const angle = a * 2.7 + t * 0.21 + p * 0.6;
        const r = (0.59 + sin(f * PI) * 1.12) * (0.64 + u * 0.65) + e;
        leaf.position.set(
          r * cos(angle),
          r * sin(angle),
          1.8 * (f - 0.5) + 0.53 * sin(angle * 2 + t),
        );
        leaf.rotation.set(0.67 * sin(t + f * 14), angle + PI / 2, angle);
      });
    });
    const heart = mesh(new T.IcosahedronGeometry(0.58, 1), glass);
    move((u, t) => (heart.rotation.y = t));
  } else if (v === 1) {
    each(18, (i, a, f) => {
      const layer = drum(
        1.72 + 0.28 * sin(i * 2),
        0.17,
        i % 4 ? carbon : paint,
        0,
        (f - 0.5) * 3.1,
        0,
        undefined,
        1.8,
        7,
      );
      layer.rotation.y = a * 0.18;
      lift(layer, "x", (f - 0.5) * 3);
      lift(layer, "y", 0, f - 0.5);
    });
  } else if (v === 2) {
    ball(1.55, 1.55, 1.55, paint);
    lift(ball(1.53, 1.53, 1.53, carbon, 0.21, 0, 1.3), "x", 2.5, 0.8);
    ring(1.58, 0.033, light);
  } else if (v === 3) {
    each(65, (i, a, f) => {
      const lamp = ball(0.118, 0.17, 0.118, i % 3 ? paint : light);
      move((u, t) =>
        lamp.position.set(
          (f - 0.5) * 4.7,
          0.28 * sin(a * 3 + t) + u * sin(i * 12 + t),
          cos(i * 28 + t * 0.42) * 1.8,
        ),
      );
    });
  } else if (v === 4) {
    each(80, (i, a, f) => {
      const g = group(1.83 * cos(a * 23), -1.5, 1.38 * sin(a * 7));
      const y = 1 + f * 0.66;
      drum(0.019, 2 * y, paint, 0, y, 0, g, 0.04, 7);
      ball(0.069, 0.34, 0.065, i % 2 ? gold : milk, 0, 2 * y, 0, g);
      move((u, t) => (g.rotation.z = u * 0.53 * sin(t * 2 + a * 3) + 0.28));
    });
  } else if (v === 5) {
    each(15, (i, a, f) => {
      const g = group(0, 0, f * 5 - 2.5);
      for (const s of [-1, 1]) {
        box(0.078, 3, 0.078, paint, s * 1.5, 0, 0, g);
        box(3, 0.078, 0.078, i % 3 ? steel : light, 0, s * 1.5, 0, g);
      }
      move((u, t) => {
        g.position.x = cos(t + a) * u;
        g.rotation.z = f * u + 0.16 * t;
      });
    });
  } else if (v === 6 || v === 9) {
    const shape = new T.TetrahedronGeometry(0.13);
    each(155, (i, a, f) => {
      const spark = mesh(shape, i % 6 ? paint : light);
      move((u, t, e) => {
        const h = (f + t * (v === 6 ? 0.09 + 0.25 * u : 0.06)) % 1,
          r = v === 6 ? 1 - h * (0.42 + 0.39 * u) : h * (0.5 + u * 1.7) + e;
        spark.position.set(
          cos(i * 4 + t) * r,
          v === 6 ? 4 * h - 2 : sin(a * 17) * r,
          sin(i * 7 + t) * r,
        );
        spark.rotation.set(i + t, a, t);
      });
    });
    if (v === 9) ball(0.48, 0.48, 0.48, steel);
    else ring(1.2, 0.26, carbon, 0, -1.9).rotation.x = PI / 2;
  } else if (v === 7) {
    each(45, (i, a, f) => {
      const g = group();
      ball(0.43, 0.12, 0.09, i % 5 ? steel : paint, 0, 0, 0, g);
      const tail = drum(0.13, 0.21, paint, -0.4, 0, 0, g, 0.01, 3);
      tail.rotation.z = PI / 2;
      move((u, t) => {
        const r = 1.2 + sin(i * 41) * u;
        g.position.set(
          cos(a + t * 0.33) * r,
          (f - 0.5) * 2.2 + sin(t + a) * 0.39,
          sin(a + t * 0.33) * r,
        );
        g.rotation.y = -a - t * 0.33 - PI / 2;
        tail.rotation.y = 0.43 * sin(t * 5 + i);
      });
    });
  } else {
    ball(0.61, 0.61, 0.61, gold);
    each(6, (i, a) => {
      const g = group();
      ring(0.98 + i * 0.22, 0.022, steel, 0, 0, 0, g);
      ball(0.14, 0.14, 0.14, paint, 0.98 + i * 0.22, 0, 0, g);
      move((u, t) => g.rotation.set(u * 2 + a, t * 0.18, a + t / (i + 1)));
    });
  }
}
export function tech(k: Kit) {
  const {
      site,
      root,
      group,
      box,
      ball,
      drum,
      ring,
      rod,
      each,
      move,
      lift,
      steel,
      paint,
      carbon,
      milk,
      glass,
      gold,
      light,
    } = k,
    v = site.variant;
  switch (v) {
    case 0:
    case 4:
      each(v === 0 ? 5 : 9, (i, a, f) => {
        const g = group(0, (f - 0.5) * 2.6);
        box(3.35, 0.18, 2.47, i % 2 ? carbon : paint, 0, 0, 0, g);
        each(14, (j) => {
          box(0.105, 0.04, 0.37, gold, -1.37 + j * 0.211, 0.105, 0.97, g, 0);
          box(0.09, 0.06, 0.055, j === 2 ? light : steel, j * 0.159 - 0.37, 0, 1.24, g, 0);
        });
        if (v === 0) {
          box(1.63, 0.14, 1.33, steel, 0, 0.135, 0, g);
          each(8, (n) => box(0.124, 0.09, 1.05, carbon, n * 0.19 - 0.69, 0.23, 0, g));
        }
        lift(g, v === 0 ? "y" : "x", (f - 0.5) * 3.8, (f - 0.5) * 2);
      });
      break;
    case 1: {
      const head = group(0, 0.34);
      drum(0.17, 1.84, steel, 0, -0.73);
      drum(0.89, 0.16, carbon, 0, -1.62);
      ball(1.52, 0.23, 1.52, paint, 0, 0, 0, head);
      ball(0.14, 0.25, 0.14, milk, 0, 1.46, 0, head);
      each(10, (i, a) => rod([1.42 * cos(a), 0, 1.42 * sin(a)], [0, 1.47, 0], 0.019, steel, head));
      move((u) => (head.rotation.x = 1.36 * u));
      break;
    }
    case 2:
    case 3: {
      const key = v === 3;
      box(4.34, 0.36, 2.81, carbon);
      each(key ? 60 : 96, (i) => {
        const x = i % 12,
          y = Math.floor(i / 12);
        const block = box(
          0.308,
          0.21,
          key ? 0.43 : 0.288,
          i % 13 === 0 ? paint : key ? milk : glass,
          x * 0.342 - 1.88,
          0.29,
          y * (key ? 0.49 : 0.32) - (key ? 0.98 : 1.12),
          root,
          0.033,
        );
        move(
          (u, t, e) =>
            (block.position.y =
              0.29 +
              (0.5 + 0.5 * sin(x * 0.71 + y + t * 2)) * (key ? -0.17 : 0.53) * u +
              y * 0.036 * e),
        );
      });
      break;
    }
    case 5:
      ball(0.82, 0.32, 1, paint);
      ball(0.41, 0.27, 0.51, glass, 0, -0.24, 0.64);
      each(4, (i, a) => {
        const x = 1.34 * cos(a + PI / 4),
          z = 1.34 * sin(a + PI / 4);
        rod([0, 0, 0], [x, 0.12, z], 0.107, carbon);
        const g = group(x, 0.14, z);
        drum(0.16, 0.22, steel, 0, 0, 0, g);
        const prop = ball(0.77, 0.036, 0.108, carbon, 0, 0.13, 0, g);
        move((u, t) => {
          prop.rotation.y = t * 4 + i;
          g.rotation.z = (u - 0.5) * 1.16;
        });
      });
      break;
    case 6:
      box(2.48, 3.85, 1.53, carbon);
      each(2, (i) => {
        const y = i ? -0.65 : 1;
        const g = group(0, y, 0.86);
        ring(i ? 0.88 : 0.51, 0.09, paint, 0, 0, 0, g);
        const cone = drum(i ? 0.81 : 0.45, 0.25, steel, 0, 0, 0, g, 0.27);
        cone.rotation.x = PI / 2;
        move((u, t) => (cone.position.z = u * 0.28 * sin(6 * t + i)));
      });
      break;
    case 7:
      box(3, 1.71, 0.57, steel);
      box(1.41, 1.32, 0.31, carbon, -1.59, 0, 0);
      each(9, (i) => box(0.71, 0.08, 0.02, gold, -1.91, i * 0.135 - 0.54, 0.16));
      lift(box(2.37, 1.81, 0.67, paint, 0.16, 0, 0), "x", 2.45, 0.74);
      break;
    case 8: {
      let last = root;
      drum(0.77, 0.33, carbon, 0, -1.67);
      each(3, (i) => {
        const g = group(0, i ? 1.21 : -1.53, 0, last);
        box(0.42, 1.36, 0.49, paint, 0, 0.62, 0, g);
        drum(0.38, 0.61, steel, 0, 0, 0, g).rotation.x = PI / 2;
        move((u, t) => (g.rotation.z = (i % 2 ? 1 : -1) * (0.5 + u * 0.87 + sin(t) * 0.1)));
        last = g;
      });
      ball(0.3, 0.31, 0.3, carbon, 0, 1.33, 0, last);
      break;
    }
    case 9:
      drum(0.064, 2.15, steel);
      each(7, (i, a) => {
        const band = ring(1, 0.034, paint);
        band.rotation.x = PI / 2;
        move((u, t) => {
          const f = (t * 0.24 + i / 7) % 1;
          band.scale.setScalar(0.12 + f * (0.61 + u * 2));
          band.position.y = 0.92 - 1.78 * f;
        });
        ball(0.17, 0.12, 0.17, light, 1.78 * cos(a), -0.92, 1.78 * sin(a));
      });
      break;
  }
}
export function studio(k: Kit) {
  const { site, group, mesh, box, ring, each, move, paint, carbon, milk, steel, glass } = k,
    v = site.variant;
  if (v === 0 || v === 1 || v === 4 || v === 6) {
    const c = document.createElement("canvas");
    c.width = 1536;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "900 340px Arial";
    ctx.fillText(site.name.toUpperCase(), 768, 372, 1490);
    const tex = new T.CanvasTexture(c);
    const uniform = {
      ink: { value: new T.Color(site.color) },
      word: { value: tex },
      time: { value: 0 },
      amount: { value: 0.5 },
      flavour: { value: v },
    };
    const m = new T.ShaderMaterial({
      uniforms: uniform,
      transparent: true,
      side: T.DoubleSide,
      vertexShader: `varying vec2 st;uniform float amount,time,flavour;void main(){st=uv;vec3 q=position;if(flavour==6.){q.z+=amount*sin(q.x*1.75+time);q.y+=.23*cos(time+q.x*2.);}gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      fragmentShader: `uniform float time,amount,flavour;uniform sampler2D word;uniform vec3 ink;varying vec2 st;
void main(){vec2 q=st;float strip=fract(q.x*22.+time*.26)-.5;
if(flavour==0.)q.y+=amount*.46*strip*sin(q.x*4.+time);
if(flavour==4.)q.x=.5+(q.x-.5)*(1.42-.64*amount);
float d=(flavour==1.?.05:.013)*amount;vec3 p=vec3(texture2D(word,q-vec2(d,0.)).a,texture2D(word,q).a,texture2D(word,q+vec2(d,0.)).a);
float a=max(p.x,max(p.y,p.z));gl_FragColor=vec4(mix(ink,p,clamp(abs(p.x-p.z)+.1,0.,1.)),a);
#include <colorspace_fragment>
}`,
    });
    mesh(new T.PlaneGeometry(6, 2.87, 128, 4), m);
    move((u, t) => {
      uniform.time.value = t;
      uniform.amount.value = u;
      uniform.ink.value.copy(paint.color);
    });
  } else if (v === 2 || v === 9) {
    each(13, (i, a, f) => {
      const g = group(-1.42, 0, 0);
      box(3.17, 2.22, 0.037, i % 3 ? milk : paint, 1.58, 0, 0, g, 0.012);
      if (v === 2) box(1.51, 1.73, 0.04, glass, 1.95, 0, 0.032, g);
      move((u, t, e) => {
        g.position.z = (f - 0.5) * (v === 2 ? u * 3 : 0.46) + e * f;
        g.rotation.y = (0.5 - f) * (v === 9 ? u * 2.8 : 0.19);
      });
    });
  } else if (v === 3) {
    each(9, (i) =>
      each(9, (j) => {
        if (i > 1 && j > 1 && i < 7 && j < 7 && Math.abs(i - j) > 1) return;
        const b = box(0.39, 0.39, 0.48, i % 3 ? paint : milk, i * 0.42 - 1.68, j * 0.42 - 1.68);
        move((u, t) => (b.position.z = sin(t + i * 0.51 + j) * u));
      }),
    );
  } else if (v === 5) {
    const geometry = new T.OctahedronGeometry(1);
    each(42, (i, a, f) => {
      const part = mesh(geometry, i % 3 ? steel : paint, 1.42 * cos(a), 1.42 * sin(a), sin(i));
      part.scale.set(0.45, 0.87, 0.23);
      move((u, t, e) => part.rotation.set(u * 3, a + t * 0.18, f * 9 + e));
    });
  } else if (v === 7) {
    ring(1.77, 0.097, carbon);
    each(9, (i, a, f) => {
      const bar = box(0.19, 2.41, 0.22, paint, (f - 0.5) * 2.1);
      move((u) => (bar.rotation.z = (u - 0.5) * 1.25));
    });
  } else {
    each(2, (n) => {
      const g = group(0, 0, n * 0.25);
      each(62, (i, a, f) =>
        box(0.025, 3.45, 0.025, n ? carbon : paint, (f - 0.5) * 3.6, 0, 0, g, 0),
      );
      if (n) move((u, t) => (g.rotation.z = u * 0.41 + 0.04 * sin(t)));
    });
  }
}
