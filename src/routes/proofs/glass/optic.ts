export function refract(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2");
  if (!gl) return;
  const program = gl.createProgram()!;
  function shader(type: number, source: string) {
    const s = gl!.createShader(type)!;
    gl!.shaderSource(s, "#version 300 es\nprecision highp float;\n" + source);
    gl!.compileShader(s);
    gl!.attachShader(program, s);
    gl!.deleteShader(s);
  }
  shader(
    gl.VERTEX_SHADER,
    "out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*vec2(2,-2)+vec2(-1,1),0,1);}",
  );
  shader(
    gl.FRAGMENT_SHADER,
    `in vec2 uv;out vec4 color;uniform sampler2D image0;uniform float angle;
void main(){vec2 q=uv;float x=abs(q.x-.5);float inside=(1.-smoothstep(.095,.108,x))*smoothstep(.21,.25,q.y)*(1.-smoothstep(.78,.82,q.y));float f=sin(q.x*360.+angle*.07);q.x+=f*.015*inside;color=texture(image0,.003+q*.494);color.rgb+=inside*pow(abs(f),12.)*.22;}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const t = gl.createTexture(),
    a = gl.getUniformLocation(program, "angle");
  let ready = false,
    angle = 0;
  function draw(deg: number) {
    angle = deg;
    if (ready) {
      gl!.uniform1f(a, angle);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }
  }
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    ready = true;
    draw(angle);
    canvas.style.opacity = "1";
  };
  img.src = "/proofs/folio1.webp";
  return {
    draw,
    dispose() {
      img.onload = null;
      gl.deleteProgram(program);
      gl.deleteTexture(t);
    },
  };
}
