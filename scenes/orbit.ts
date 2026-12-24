// Signed distance to a twisted, fluted torus. The normal drives a studio reflection field.
const vertex = `#version 300 es
const vec2 corners[3] = vec2[](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.));
void main(){gl_Position=vec4(corners[gl_VertexID],0.,1.);}`;
const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec4 form;
uniform vec2 angle;
out vec4 pixel;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float field(vec3 p){
 p.xz*=rot(angle.x);
 p.yz*=rot(angle.y);
 float a=atan(p.y,p.x);
 vec2 q=vec2(length(p.xy)-.87-.13*sin(a*form.x+form.z),p.z-.21*cos(a*form.x+form.z));
 q*=rot(a*2.+form.z);
 float ridge=.06*cos(3.*atan(q.y,q.x));
 return (length(q)-.275-ridge)*.43;
}
vec3 normalAt(vec3 p){
 vec2 e=vec2(.001,0.);
 return normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));
}
void main(){
 vec2 uv=(2.*gl_FragCoord.xy-resolution)/min(resolution.x,resolution.y);
 vec3 ro=vec3(0.,0.,3.7),rd=normalize(vec3(uv,-2.18));
 float t=1.8;
 vec3 p=ro;
 float d=1.;
 for(int i=0;i<82;i++){
  p=ro+t*rd;
  d=field(p);
  if(d<.0013||t>5.5)break;
  t+=d;
 }
 vec3 col=vec3(.028,.021,.054)+vec3(.10,.04,.24)*exp(-2.*dot(uv,uv));
 if(d<.0013){
  vec3 n=normalAt(p);
  vec3 r=reflect(rd,n);
  float edge=pow(1.-max(0.,dot(-rd,n)),2.);
  vec3 dye=.52+.46*cos(form.y+vec3(0.,2.,4.)+3.7*edge+1.9*r.y+form.w);
  float strip=smoothstep(.64,.91,abs(sin(r.x*3.+r.z*2.)));
  float box=pow(max(0.,dot(r,normalize(vec3(-.4,.65,.52)))),18.);
  float band=1.-smoothstep(.025,.12,abs(r.y+.14));
  col=dye*(.3+strip*.84+edge*.64)+vec3(1.,.95,.92)*(box*1.5+band*.67+edge*.25);
  col*=.63+.37*smoothstep(-.5,.65,p.z);
 }
 pixel=vec4(col,1.);
}`;
export function createLight(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, preserveDrawingBuffer: true });
  if (!gl) return;
  function compile(g: WebGL2RenderingContext, type: number, source: string) {
    const s = g.createShader(type)!;
    g.shaderSource(s, source);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS))
      throw Error(g.getShaderInfoLog(s) ?? "Shader compilation failed");
    return s;
  }
  const program = gl.createProgram()!;
  for (const shader of [
    compile(gl, gl.VERTEX_SHADER, vertex),
    compile(gl, gl.FRAGMENT_SHADER, fragment),
  ]) {
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "Light failed to link");
  gl.useProgram(program);
  const size = gl.getUniformLocation(program, "resolution");
  const form = gl.getUniformLocation(program, "form");
  const angle = gl.getUniformLocation(program, "angle");
  return {
    draw(p: number, time: number, waves: number, hue: number, yaw: number) {
      const side = Math.min(960, Math.max(320, Math.round(canvas.clientWidth * devicePixelRatio)));
      if (canvas.width !== side) {
        canvas.width = side;
        canvas.height = side;
        gl.viewport(0, 0, side, side);
      }
      gl.uniform2f(size, side, side);
      gl.uniform4f(form, waves, hue, time + p * 1.45, p * 0.35);
      gl.uniform2f(angle, 0.36 + 0.35 * Math.sin(time * 0.8) + yaw + p * 0.7, 0.53 + p * 0.51);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
