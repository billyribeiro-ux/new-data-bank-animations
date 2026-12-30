import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { kit, sin } from "./kit";
import { racing } from "./racing";
import { fabric, buildings } from "./craft";
import { cinema, tech, studio } from "./studio";
import { beauty, sport, travel, food, culture, lab } from "./worlds";
import { type Site, finishes } from "./catalog";
export function stage(canvas: HTMLCanvasElement, realtime = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new T.Scene(),
    room = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer);
  const env = pm.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();
  pm.dispose();
  scene.environmentIntensity = 0.78;
  const cam = new T.PerspectiveCamera(32, 1, 0.1, 80);
  const key = new T.DirectionalLight(0xffecd7, 3.05),
    rim = new T.DirectionalLight(0xb8dcff, 3.4);
  key.position.set(-4, 6, 4);
  rim.position.set(2, 3, -3);
  scene.add(key, rim, new T.HemisphereLight(0xffffff, 0x908898, 0.52));
  let release = () => {};
  function load(s: Site) {
    release();
    const k = kit(s, realtime);
    [racing, fabric, buildings, cinema, tech, studio, beauty, sport, travel, food, culture, lab][
      s.sector
    ](k);
    const spin = new T.Group();
    spin.add(k.root);
    scene.add(spin);
    function update(level: number, t: number, e: number, p: number) {
      for (const fn of k.updates) fn(level, t, e, p);
    }
    update(0.5, 0, 0, 0);
    const bounds = new T.Box3().setFromObject(k.root),
      size = bounds.getSize(new T.Vector3());
    k.root.position.copy(bounds.getCenter(new T.Vector3())).negate();
    release = () => {
      scene.remove(spin);
      const disposed = new Set<T.BufferGeometry | T.Material>();
      spin.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          disposed.add(o.geometry);
          if (o.material.map) o.material.map.dispose();
          if (o.material.uniforms?.word) o.material.uniforms.word.value.dispose();
          disposed.add(o.material);
        }
      });
      for (const item of [...disposed, ...Object.values(k.materials)]) item.dispose();
    };
    const yaw = [0.58, 0.16, -0.72, 0.41, 0.53, 0.12, 0.33, -0.33, -0.54, 0.37, 0.45, 0.41][
      s.sector
    ];
    const elev = [0.27, 0.065, 0.37, 0.15, 0.29, 0.035, 0.08, 0.27, 0.31, 0.26, 0.22, 0.14][
      s.sector
    ];
    const logo = s.sector === 5 && [0, 1, 4, 6].includes(s.variant);
    function render(
      w: number,
      h: number,
      progress: number,
      t: number,
      u = 0.5,
      open = 0,
      angle = 0,
      finish = 0,
      zoom = 1,
      tilt = 0,
    ) {
      if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
      const base = logo ? 0.04 : yaw,
        phase = progress * (logo ? 0.15 : 0.74);
      spin.rotation.y = base + phase + sin(t * 0.48) * (logo ? 0.073 : 0.112) + angle;
      spin.rotation.x = elev + 0.114 * sin(progress * 1.5) + tilt + sin(t * 0.78) * 0.028;
      spin.rotation.z = sin(progress * 1.2) * 0.052;
      k.paint.color.set(finishes(s)[finish]);
      update(u, t, open, progress);
      cam.aspect = w / h;
      const factor = Math.max(size.x / cam.aspect, size.y, size.z * 0.74);
      cam.position.z = ((factor * 1.96 + size.z * 0.57) * (1 + open * 0.21)) / zoom;
      cam.updateProjectionMatrix();
      renderer.render(scene, cam);
    }
    return render;
  }
  return {
    load,
    destroy() {
      release();
      env.dispose();
      renderer.dispose();
    },
  };
}
