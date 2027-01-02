import { Application, Text, Filter, GlProgram, defaultFilterVert } from "pixi.js";

// The dye stays fixed to the fibres even while a neighbouring letter is struck.
const fragment = `
precision highp float;
in vec2 vTextureCoord;
uniform sampler2D uTexture;
uniform float uStrike;
uniform float uSheet;
out vec4 finalColor;
float fibre(vec2 p) {
 vec3 q = fract(vec3(p.xyx) * vec3(.1031,.103,.0973));
 q += dot(q, q.yzx + 33.33);
 return fract((q.x + q.y) * q.z);
}
void main() {
 vec2 p = gl_FragCoord.xy + vec2(27.0,53.0)*uSheet;
 float tooth = fibre(floor(p))*.55 + fibre(floor(p*.43))*.31 + fibre(floor(p*vec2(.07,.6)))*.14;
 float pressure = clamp(0.85 + uStrike*.22 - uSheet*(.32 - .18*uStrike),.17,1.);
 float lay = smoothstep(tooth-.09,tooth+.11,pressure);
 finalColor = texture(uTexture, vTextureCoord) * (0.14 + lay*.86) * (.28 + .72*pressure);
}`;

export async function press(canvas: HTMLCanvasElement) {
  const app = new Application();
  await app.init({
    canvas,
    width: 1120,
    height: 660,
    autoStart: false,
    preference: "webgl",
    backgroundAlpha: 0,
    resolution: 1,
  });
  const program = GlProgram.from({ vertex: defaultFilterVert, fragment, name: "ink-transfer" });
  const sheets = [0, 1, 2].map((n) => {
    const face = new Text({
      text: "",
      style: {
        fontFamily: "Courier New",
        fontWeight: "bold",
        fontSize: 61,
        fill: n ? "#202947" : "#201b1a",
      },
    });
    face.position.set(69 + n * 2, n * 220 + 100);
    const transfer = new Filter({
      glProgram: program,
      resources: { ink: { uStrike: { value: 0, type: "f32" }, uSheet: { value: n, type: "f32" } } },
    });
    face.filters = [transfer];
    app.stage.addChild(face);
    return { face, transfer };
  });
  return {
    draw(message: string, pressure: number) {
      for (const { face, transfer } of sheets) {
        face.text = message;
        face.scale.set(1);
        face.scale.set(Math.min(1, 990 / Math.max(1, face.width)));
        transfer.resources.ink.uniforms.uStrike = pressure / 100;
      }
      app.render();
    },
    destroy() {
      for (const { transfer } of sheets) transfer.destroy();
      app.destroy(false, { children: true });
    },
  };
}
