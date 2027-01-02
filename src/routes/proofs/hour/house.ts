import * as T from "three";
export function house(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-6, 6, 5, -5, 0.1, 80);
  const sun = new T.DirectionalLight(0xffe7c1, 3.5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  scene.add(sun, new T.HemisphereLight(0xfff4e8, 0xffbb88, 1.4));
  const geo = new T.BoxGeometry(),
    mats: T.Material[] = [];
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color = 0xefad79,
  ) {
    const mat = new T.MeshStandardMaterial({ color });
    mats.push(mat);
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }
  block(0, 0, 0, 8, 0.22, 6);
  block(0, 1.5, -2.85, 8, 3, 0.25);
  block(3.85, 1.5, 0, 0.3, 3, 6);
  block(0, 0.14, 1.6, 6, 0.08, 2, 0x498d91);
  for (let x = -3; x <= 3; x += 2) {
    block(x, 1.5, 0, 0.26, 3, 0.26);
    block(x, 0.36, -1.8, 1.5, 0.54, 1.5, 0xfff7de);
    block(x, 2, -2.68, 1, 1, 0.1, 0x995538);
  }
  block(0, 3, -1.4, 8, 0.28, 3);
  block(-3.85, 1.55, -1.4, 0.3, 3, 3);
  function draw(hour: number) {
    const r = canvas.clientWidth / canvas.clientHeight;
    cam.left = -6 * r;
    cam.right = 6 * r;
    cam.position.set(-7, 9, 12);
    cam.lookAt(0, 1, 0);
    cam.updateProjectionMatrix();
    sun.position.set((hour - 12) * 2, 3 + 8 * Math.sin((hour - 5) * 0.22), 6);
    renderer.setSize(canvas.clientWidth * 1.5, canvas.clientHeight * 1.5, false);
    renderer.render(scene, cam);
  }
  return {
    draw,
    dispose() {
      geo.dispose();
      mats.forEach((m) => m.dispose());
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
