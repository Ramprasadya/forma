import type { Renderer } from "./types";
export function shader(body: string): Renderer {
  return (canvas) => {
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
    });
    if (!gl) return null;
    const program = gl.createProgram()!;
    function attach(kind: number, source: string) {
      const s = gl!.createShader(kind)!;
      gl!.shaderSource(s, source);
      gl!.compileShader(s);
      gl!.attachShader(program, s);
      gl!.deleteShader(s);
    }
    attach(
      gl.VERTEX_SHADER,
      "attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}",
    );
    attach(
      gl.FRAGMENT_SHADER,
      `precision highp float;
 uniform vec2 resolution,pointer,axis;
 uniform vec3 a,b,c;
 uniform float time,power,density,scroll;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.53,47.77)))*12463.321);}
 void main(){
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 p=uv-.5; p.x*=resolution.x/resolution.y;
 vec2 delta=uv-pointer;
 float touch=power*exp(-6.*dot(delta,delta));
 float t=time*.55+scroll*.22;
 p+=axis*.08*sin(t*.67);
 vec3 col=vec3(0.);
 ${body}
 gl_FragColor=vec4(col,1.);
 }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const pos = gl.getAttribLocation(program, "pos");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const loc = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = ["a", "b", "c"].map(loc);
    const resolution = loc("resolution"),
      axis = loc("axis"),
      pointer = loc("pointer"),
      time = loc("time"),
      strength = loc("power"),
      density = loc("density"),
      offset = loc("scroll");
    return {
      draw({ w, h, t, x, y, power, scroll, options: o }) {
        gl.viewport(0, 0, w, h);
        gl.uniform2f(resolution, w, h);
        gl.uniform2f(pointer, x, 1 - y);
        gl.uniform2f(
          axis,
          +(o.direction !== "Vertical"),
          +(o.direction !== "Horizontal"),
        );
        gl.uniform1f(time, t);
        gl.uniform1f(strength, power);
        gl.uniform1f(density, o.count / 100);
        gl.uniform1f(offset, scroll);
        uniforms.forEach((u, i) => {
          const n = parseInt(o.colors[i].slice(1), 16);
          gl.uniform3f(
            u,
            (n >> 16) / 255,
            ((n >> 8) & 255) / 255,
            (n & 255) / 255,
          );
        });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      },
    };
  };
}
