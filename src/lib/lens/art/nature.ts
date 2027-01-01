import * as T from "three";
import { tau, q, sin, cos, type Kit } from "./workshop";

export function liquid({ root, v, part, ball, ring, cluster, motor }: Kit) {
  const cast = cluster(root);
  const knot = new T.TorusKnotGeometry(
    0.754,
    0.21 + (v % 5) * 0.026,
    308,
    20,
    2 + (Math.floor(v / 5) % 3),
    3 + (v % 5),
  );
  part(cast, knot, 7);
  part(
    cast,
    new T.TorusKnotGeometry(
      0.754,
      0.215 + (v % 5) * 0.026,
      290,
      20,
      2 + (Math.floor(v / 5) % 3),
      3 + (v % 5),
    ),
    2,
  ).scale.setScalar(0.77);
  ball(root, 0.435, 3);
  const halo = cluster(root);
  ring(halo, 1.48, 0.007, 1);
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28;
    ball(halo, 0.039 + 0.088 * cos(a * 3) ** 4, i % 2 === 0 ? 5 : 8, 1.48 * sin(a), 1.48 * cos(a));
  }
  motor(({ spin, u }) => {
    cast.rotation.set(spin * 0.93, spin, 0.23 * sin(spin));
    halo.rotation.set(0.39 * sin(u), 0.22 * cos(u), -spin * 0.96);
  });
}
export function layers(kit: Kit, birds: boolean) {
  const { root, cluster, ball, v, ring, rand, motor, part } = kit;
  const ridges: T.Group[] = [];
  const sun = cluster(root, -0.28, 0.72, -1.72);
  ball(sun, 0.81, 8);
  for (let i = 0; i < 7; i++) ring(sun, 0.91 + 0.08 * i, 0.007, 9);
  const points = 170;
  for (let i = 0; i < 9; i++) {
    const g = cluster(root, 0, 0, i * 0.31 - 1.33);
    ridges.push(g);
    const path = new T.Shape();
    path.moveTo(-16, -12);
    path.lineTo(-16, 0.2 - i * 0.2);
    let noise = 0;
    for (let j = 0; j <= points; j++) {
      const x = (j * 10) / points - 5;
      const y =
        0.3 -
        i * 0.2 +
        0.41 * cos(x * 1.38 + i * 0.62 + v * 0.28) +
        0.21 * sin(x * 4 + i * 5.4) +
        0.064 * cos(x * 11.4 + i * 3) +
        0.078 * cos(x * 8.31);
      noise = noise * 0.61 + (rand() - 0.5) * 0.072;
      path.lineTo(x, y + noise);
    }
    path.lineTo(16, 0.2 - i * 0.2);
    path.lineTo(16, -12);
    path.closePath();
    const color = new T.Color(kit.colors[0]).lerp(
      new T.Color(kit.colors[birds ? 3 : 4]),
      ((9 - i) / 10) ** 1.9,
    );
    const mat = new T.MeshBasicMaterial({ color, side: T.DoubleSide });
    part(g, new T.ShapeGeometry(path), mat);
  }
  const flight = cluster(root);
  for (let i = 0; i < (birds ? 14 : 3); i++) {
    const g = cluster(flight, rand() * 2.3 - 1.1, rand() * 0.65 + 0.36, 0.3 + rand() * 0.57);
    for (const d of [-1, 1]) {
      const path = new T.Shape();
      path.moveTo(0, 0);
      path.quadraticCurveTo(d * 0.04, 0.1, d * 0.12, 0.042);
      path.quadraticCurveTo(d * 0.04, 0.067, 0, -0.026);
      path.closePath();
      part(g, new T.ShapeGeometry(path), 6);
    }
    g.scale.setScalar(0.3 + rand() * 0.76);
    g.rotation.z = rand() * 0.45 - 0.32;
  }
  motor(({ u, spin }) => {
    root.rotation.y = 0.12 * sin(u);
    ridges.forEach((g, i) => (g.position.x = 0.159 * i * sin(spin * 0.74)));
    sun.position.x = 0.48 * cos(u * 0.44);
    flight.position.set(0.38 * sin(u * 0.91), 0.11 * cos(u * 2), 0);
    for (let i = 0; i < flight.children.length; i++)
      flight.children[i].rotation.x = 0.92 * sin(u * 7 + i);
  });
}
export function cloud({ root, v, rand, colors, motor }: Kit) {
  const n = 8200;
  const geo = new T.BufferGeometry();
  const pos = new Float32Array(n * 3),
    next = new Float32Array(n * 3),
    values = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / n,
      a = tau * t * 37,
      b = Math.acos(2 * t - 1),
      r = 1.24 + 0.086 * rand();
    const rad = 0.73 + 0.49 * cos(a * ((v % 4) + 2));
    pos.set([sin(b) * cos(i * 2.4) * r, cos(b) * r, sin(b) * sin(i * 2.4) * r], i * 3);
    next.set([cos(a) * rad, sin(a) * rad, 2.76 * (t - 0.5)], i * 3);
    values[i] = rand();
  }
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("to", new T.BufferAttribute(next, 3));
  geo.setAttribute("phase", new T.BufferAttribute(values, 1));
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      phaseTime: { value: 0 },
      ink: { value: new T.Color(colors[2]).convertLinearToSRGB() },
      paper: { value: new T.Color(colors[1]).convertLinearToSRGB() },
      point: { value: 1 },
    },
    vertexShader: `attribute vec3 to;attribute float phase;uniform float phaseTime,point;varying float h;
  void main(){h=phase;float f=smoothstep(-.69,.69,sin(phaseTime+phase*.33-1.22));vec3 a=mix(position,to,f);a*=1.+.096*sin(phaseTime*3.+a.y*4.6);gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);gl_PointSize=max(1.,(1.+3.*h)*point/gl_Position.w);}`,
    fragmentShader: `uniform vec3 ink,paper;varying float h;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(ink,paper,h*h),.85*(1.-smoothstep(.05,.5,r)));}`,
  });
  root.add(new T.Points(geo, mat));
  motor(({ u, spin, width, height }) => {
    mat.uniforms.phaseTime.value = u;
    mat.uniforms.point.value = Math.min(width, height) / 94;
    root.rotation.set(u * 0.45, spin + width * 0.00006, 0.24);
  });
}
export function plant({ root, cluster, v, rand, cable, ball, part, ring, motor }: Kit) {
  const stems: T.Group[] = [];
  const n = 6 + (v % 4);
  for (let i = 0; i < n; i++) {
    const g = cluster(root, 0, -1.21, 0);
    stems.push(g);
    const length = 1.46 + rand() * 0.81;
    cable(
      g,
      [
        [0, 0, 0],
        [0.064, length * 0.37, 0],
        [-0.05, length * 0.76, 0.11],
        [0.05, length, 0.13],
      ],
      0.012,
      4,
    );
    for (let j = 0; j < 6; j++) {
      const d = j % 2 === 1 ? 1 : -1,
        r = 0.21 + rand() * 0.25;
      const path = new T.Shape();
      path.moveTo(0, 0);
      path.bezierCurveTo(0.16 * d, 0.042, 0.24 * d, 0.002, r * d, 0.32);
      path.bezierCurveTo(0.19 * d, 0.25, 0.028 * d, 0.32, 0, 0);
      part(
        g,
        new T.ShapeGeometry(path),
        j % 3 === 1 ? 3 : 4,
        0,
        length * (0.21 + 0.11 * j),
        0.08,
        0,
        d * 0.45,
        0.075,
      );
      for (let k = 0; k < 4; k++)
        cable(
          g,
          [
            [0, length * (0.21 + 0.11 * j), 0.105],
            [r * 0.56 * d, length * (0.21 + 0.11 * j) + 0.19 - k * 0.024, 0.068],
            [r * d * 0.92, length * (0.21 + 0.11 * j) + 0.27, 0.024],
          ],
          0.0024,
          1,
        );
    }
    const petals = 5 + (v % 4);
    for (let j = 0; j < petals; j++) {
      const a = (tau * j) / petals;
      const petal = ball(
        g,
        0.176,
        i % 3 === 1 ? 1 : 2,
        0.05 + 0.14 * sin(a),
        length + 0.14 * cos(a),
        0.19,
      );
      petal.scale.set(0.47, 1, 0.35);
      petal.rotation.z = -a;
    }
    ball(g, 0.105, 8, 0.05, length, 0.247);
  }
  ring(root, 1.36, 0.009, 9, 0, 0, -0.23);
  motor(({ u }) => {
    stems.forEach((g, i) => {
      g.rotation.z = 1.37 * (i / (n - 1) - 0.5) + 0.087 * sin(u * 1.67 + i);
      g.rotation.y = 0.34 * sin(i * 4.62 + u * 0.14);
      g.position.z = sin(i * 4.38) * 0.34;
    });
    root.rotation.y = 0.13 * cos(u);
  });
}
export function relief({ root, v, cluster, motor, part, ring, ball, colors }: Kit) {
  const landscape = cluster(root);
  for (let i = 0; i < 64; i++) {
    const z = i / 22 - 1.43,
      path = new T.Shape();
    path.moveTo(-1.48, -0.76);
    const pts: T.Vector3[] = [];
    for (let j = 0; j <= 80; j++) {
      const x = (j / 80) * 2.96 - 1.48;
      const r = Math.hypot(x + 0.45 * cos(z * 3), z);
      const h =
        0.56 * Math.exp(-r * r * 1.8) +
        0.23 * sin(x * 4 + z * 2 + v) +
        0.12 * cos(x * 7 - z * 6) +
        0.092 * cos(r * 13) +
        0.042 * sin(z * 26);
      path.lineTo(x, h);
      pts.push(new T.Vector3(x, h, z + 0.007));
    }
    path.lineTo(1.48, -0.76);
    path.closePath();
    part(landscape, new T.ShapeGeometry(path), 6, 0, 0, z);
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints(pts),
      new T.LineBasicMaterial({ color: colors[i % 6 === 0 ? 1 : 2] }),
    );
    landscape.add(line);
  }
  ball(landscape, 0.47, 8, 0, 0.95, -0.36);
  ring(landscape, 0.65, 0.008, 1, 0, 0.95, -0.36);
  motor(({ u, spin }) => {
    root.rotation.x = 0.27 + 0.16 * sin(u);
    landscape.rotation.y = 0.38 * sin(spin);
    landscape.position.y = 0.11 * cos(u);
  });
}
export function pendulum({ root, v, cluster, box, drum, cable, ball, motor }: Kit) {
  const n = 5 + (v % 4),
    r = 1.1 / n,
    arms: T.Group[] = [];
  box(root, 2.76, 0.14, 1.18, 7, 0, -1.13, 0, 0, 0, 0, 0.06);
  box(root, 2.55, 0.082, 1.074, 3, 0, -1.02);
  for (const z of [-0.41, 0.41]) {
    for (const d of [-1, 1]) drum(root, 0.041, 2.14, 5, d * 1.25, 0.04, z, 0);
    drum(root, 0.047, 2.58, 5, 0, 1.11, z, 0, 0, q);
  }
  for (let i = 0; i < n; i++) {
    const g = cluster(root, (i - (n - 1) * 0.5) * r * 2, 1.11, 0);
    arms.push(g);
    ball(g, r, i === 0 || i === n - 1 ? 2 : 7, 0, -1.66);
    for (const z of [-0.41, 0.41])
      cable(
        g,
        [
          [0, 0, z],
          [0, -0.83, z * 0.5],
          [0, -1.66, 0],
        ],
        0.006,
        1,
      );
    drum(g, 0.068, 0.07, 5, 0, 0, 0);
  }
  motor(({ u }) => {
    const a = 0.45 * sin(u * 4.2 + 0.96);
    arms[0].rotation.z = Math.min(0, a);
    arms[n - 1].rotation.z = Math.max(0, a);
    root.rotation.y = 0.24 * cos(u * 0.28);
  });
}
export function orrery({ root, cluster, v, ring, ball, box, dial, motor, drum, label, site }: Kit) {
  const tracks: T.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const g = cluster(root),
      r = 0.51 + i * 0.22;
    tracks.push(g);
    ring(g, r, 0.009, i % 2 === 0 ? 9 : 8);
    ring(g, r + 0.041, 0.028, i % 2 === 0 ? 2 : 5, 0, 0, 0, 0, 0, i * 2, 1.5 + i * 0.27);
    dial(g, 48 + i * 12, r - 0.064, 0.006, 0.041, i % 3 === 0 ? 9 : 3);
    for (let j = 0; j < 4; j++) {
      const a = (tau * j) / 4 + v * 1.73 + i;
      ball(g, j === 0 ? 0.076 : 0.042, j === 0 ? 1 : 3, r * cos(a), r * sin(a));
    }
  }
  drum(root, 0.36, 0.11, 7);
  ring(root, 0.367, 0.02, 8);
  box(root, 0.03, 0.19, 0.05, 1, 0, 0.085, 0.1);
  label(root, site.name, 0.125, 1, 0, -0.083, 0.124);
  motor(({ spin, u }) => {
    tracks.forEach((g, i) => {
      g.rotation.set(
        0.26 * sin(u + i),
        0.18 * cos(i + u),
        spin * (i % 2 === 0 ? 1 : -1) * (0.3 + i * 0.17),
      );
    });
  });
}
