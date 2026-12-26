/**
 * A camera for filmed shots. Every shot has a depth map, so near grass slides
 * further than the forest behind it when the camera moves, and two shots can
 * dissolve into each other the way film does.
 */

export interface CameraShot {
  /** What to show now: the running video, or its still until the video plays. */
  picture: () => HTMLVideoElement | HTMLImageElement | null;
  depth: HTMLImageElement;
  /** What the camera moves towards, and what stays in view when the frame crops the picture. */
  focus: readonly [number, number];
  crop: readonly [number, number];
}

export interface CameraState {
  /** Shots `from` and `to`, and how far the dissolve between them is (0 to 1). */
  from: number;
  to: number;
  mix: number;
  /** How far the camera has moved into each of the two shots. */
  push: readonly [number, number];
}

export interface FilmCamera {
  set: (state: CameraState) => void;
  /** Where the viewer looks, -1 to 1 on both axes. */
  look: (x: number, y: number) => void;
  setRunning: (running: boolean) => void;
  /** A steady camera moves only when the viewer scrolls or points. */
  setSteady: (steady: boolean) => void;
  dispose: () => void;
}

const VERTEX = `#version 300 es
in vec2 corner;
out vec2 screen;
void main() {
  screen = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 screen;
out vec4 colour;

uniform sampler2D pictureA, pictureB, depthA, depthB;
/** Scale and offset that make a picture cover the frame, as CSS object-fit does. */
uniform vec4 coverA, coverB;
uniform vec2 focusA, focusB, look, size;
uniform float pushA, pushB, dissolve, time;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

/** Finds which point of the flat picture this pixel sees once the camera has moved. */
vec2 travel(sampler2D depth, vec2 at, vec2 focus, float push) {
  vec2 found = at;
  for (int i = 0; i < 6; i++) {
    float near = texture(depth, found).r - 0.45;
    // Near things grow faster, but only by so much: a long flight would tear them apart.
    float zoom = 1.035 + push * 0.9 + min(push, 0.16) * near;
    found = focus + (at - focus) / zoom - look * near;
  }
  return clamp(found, vec2(0.001), vec2(0.999));
}

vec3 shoot(sampler2D picture, sampler2D depth, vec4 cover, vec2 focus, float push) {
  vec2 at = travel(depth, screen * cover.xy + cover.zw, focus, push);
  vec3 seen = texture(picture, at).rgb;
  // Halation: bright light bleeds warm into the film around it.
  vec3 glow = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float turn = float(i) * 0.7854 + 0.4;
    vec2 reach = vec2(cos(turn), sin(turn)) * (i % 2 == 0 ? 0.011 : 0.024);
    glow += max(texture(picture, at + reach * vec2(1.0, 1.75)).rgb - 0.62, 0.0);
  }
  return seen + glow * vec3(0.11, 0.055, 0.02);
}

void main() {
  vec3 seen = shoot(pictureA, depthA, coverA, focusA, pushA);
  if (dissolve > 0.0) {
    vec3 next = shoot(pictureB, depthB, coverB, focusB, pushB);
    // The bright parts of the next shot come through first, as in an optical print.
    float light = dot(next, vec3(0.3, 0.59, 0.11));
    float amount = smoothstep(0.0, 0.5, dissolve * 1.5 - (1.0 - light) * 0.5);
    seen = mix(seen, next, amount) * (1.0 - 0.3 * sin(dissolve * 3.14159));
  }
  vec2 edge = screen - 0.5;
  seen *= 1.0 - dot(edge, edge) * 0.55;
  float grain = hash(gl_FragCoord.xy + floor(time * 24.0) * 17.0) - 0.5;
  seen += grain * 0.055 * (1.0 - 0.6 * dot(seen, vec3(0.333)));
  colour = vec4(seen, 1.0);
}`;

const LOOK_REACH = 0.016;
/** Milliseconds between pictures at rest: every second frame of a 60 Hz screen. */
const REST_FRAME = 32;

export function createFilmCamera(canvas: HTMLCanvasElement, shots: CameraShot[]): FilmCamera | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const program = link(gl);
  if (!program) return null;
  gl.useProgram(program);

  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    coverA: at("coverA"),
    coverB: at("coverB"),
    focusA: at("focusA"),
    focusB: at("focusB"),
    look: at("look"),
    pushA: at("pushA"),
    pushB: at("pushB"),
    dissolve: at("dissolve"),
    time: at("time"),
  };
  ["pictureA", "pictureB", "depthA", "depthB"].forEach((name, unit) => gl.uniform1i(at(name), unit));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const reels = shots.map((shot) => {
    const depth = texture(gl);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shot.depth);
    return { shot, depth, picture: texture(gl), shown: null as unknown, frame: -1, ratio: 16 / 9 };
  });

  let state: CameraState = { from: 0, to: 0, mix: 0, push: [0, 0] };
  const wanted = { x: 0, y: 0 };
  const eye = { x: 0, y: 0 };
  let running = false;
  let steady = false;
  let request = 0;
  let last = 0;
  let moved = 0;

  const resize = () => {
    const density = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(canvas.clientWidth * density);
    const height = Math.round(canvas.clientHeight * density);
    if (!width || !height || (canvas.width === width && canvas.height === height)) return;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  /** Uploads the current frame of a shot. Returns false while there is nothing to show yet. */
  const load = (index: number, unit: number) => {
    const reel = reels[index];
    const picture = reel.shot.picture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, reel.picture);
    if (picture) {
      const video = picture instanceof HTMLVideoElement;
      const frame = video ? picture.currentTime : 0;
      if (reel.shown !== picture || reel.frame !== frame) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
        reel.shown = picture;
        reel.frame = frame;
        reel.ratio = video ? picture.videoWidth / picture.videoHeight : picture.naturalWidth / picture.naturalHeight;
      }
    }
    gl.activeTexture(gl.TEXTURE2 + unit);
    gl.bindTexture(gl.TEXTURE_2D, reel.depth);
    return reel.shown !== null;
  };

  const frameShot = (index: number, cover: WebGLUniformLocation | null, focus: WebGLUniformLocation | null) => {
    const { shot, ratio } = reels[index];
    const frame = canvas.width / canvas.height;
    const wide = Math.min(1, frame / ratio);
    const tall = Math.min(1, ratio / frame);
    gl.uniform4f(cover, wide, tall, shot.crop[0] * (1 - wide), (1 - shot.crop[1]) * (1 - tall));
    gl.uniform2f(focus, shot.focus[0], 1 - shot.focus[1]);
  };

  const draw = (now: number) => {
    request = requestAnimationFrame(draw);
    // The film has 24 pictures a second. While nobody scrolls or points, there is no need for more.
    if (now - moved > 400 && now - last < REST_FRAME) return;
    const step = Math.min(0.1, (now - last) / 1000);
    last = now;
    const time = steady ? 0 : now / 1000;
    // A hand-held camera never stands perfectly still, unless the viewer has paused the film.
    const sway = { x: Math.sin(time * 0.41) * 0.16 + Math.sin(time * 0.97) * 0.05, y: Math.sin(time * 0.53) * 0.14 };
    const follow = 1 - Math.exp(-step * 3.2);
    eye.x += (wanted.x + sway.x - eye.x) * follow;
    eye.y += (wanted.y + sway.y - eye.y) * follow;

    if (!load(state.from, 0)) return;
    const blending = state.mix > 0 && state.to !== state.from && load(state.to, 1);
    frameShot(state.from, uniforms.coverA, uniforms.focusA);
    frameShot(state.to, uniforms.coverB, uniforms.focusB);
    gl.uniform2f(uniforms.look, eye.x * LOOK_REACH, -eye.y * LOOK_REACH);
    gl.uniform1f(uniforms.pushA, state.push[0]);
    gl.uniform1f(uniforms.pushB, state.push[1]);
    gl.uniform1f(uniforms.dissolve, blending ? state.mix : 0);
    gl.uniform1f(uniforms.time, time % 100);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.live = "";
  };

  return {
    set: (next) => {
      state = next;
      moved = performance.now();
    },
    look: (x, y) => {
      wanted.x = x;
      wanted.y = y;
      moved = performance.now();
    },
    setRunning: (next) => {
      if (next === running) return;
      running = next;
      cancelAnimationFrame(request);
      if (running) {
        last = performance.now();
        request = requestAnimationFrame(draw);
      }
    },
    setSteady: (next) => {
      steady = next;
    },
    dispose: () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

function texture(gl: WebGL2RenderingContext) {
  const made = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return made;
}

function link(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}
