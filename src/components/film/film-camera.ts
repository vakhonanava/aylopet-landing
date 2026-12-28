/**
 * A camera for filmed shots. Every shot has a depth map, so near grass slides
 * further than the forest behind it when the camera moves, and two shots can
 * dissolve into each other the way film does.
 */

import type { Point } from "@/components/film/shots";

/** What to show now: the running video, or its still until the video plays. */
export type Reel = () => HTMLVideoElement | HTMLImageElement | null;

/** One picture as the camera sees it. */
export interface View {
  /** Index of the reel and of the depth map that belongs to it. */
  reel: number;
  depth: number;
  /** 1: near and far things move apart as the depth map says. 0: the picture is flat. */
  relief: number;
  /** How far the camera has moved in, and what it moves towards. */
  push: number;
  focus: Point;
  /** What stays in view when the frame crops the picture. */
  crop: Point;
}

export interface CameraState {
  view: View;
  /** The picture that the first one dissolves into, and how far it has (0 to 1). */
  next?: View;
  mix: number;
  /** Reels that may be needed next. They are made ready while there is time. */
  soon?: readonly number[];
  /** 0: the picture keeps to its frame. 1: it has opened up to the whole canvas. */
  open?: number;
  /** On a filmed travel: how far the camera is from the nearer end of it, 0 to 0.5. */
  away?: number;
}

export interface FilmCamera {
  /** With `seamless`, a change of reels continues the same moment: the old picture melts into the new one. */
  set: (state: CameraState, seamless?: boolean) => void;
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
/** The part of the canvas that the picture fills: offset and size. */
uniform vec4 frame;
uniform vec2 focusA, focusB, look, fade;
uniform float pushA, pushB, reliefA, reliefB, dissolve, seamless, time;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

/** Finds which point of the flat picture this pixel sees once the camera has moved. */
vec2 travel(sampler2D depth, vec2 at, vec2 focus, float push, float relief) {
  vec2 found = at;
  for (int i = 0; i < 6; i++) {
    float near = (texture(depth, found).r - 0.45) * relief;
    // Near things grow faster, but only by so much: a long flight would tear them apart.
    float zoom = 1.035 + push * 0.9 + min(push, 0.16) * near;
    found = focus + (at - focus) / zoom - look * near;
  }
  return clamp(found, vec2(0.001), vec2(0.999));
}

vec3 shoot(sampler2D picture, sampler2D depth, vec4 cover, vec2 focus, float push, float relief) {
  vec2 at = travel(depth, (screen - frame.xy) / frame.zw * cover.xy + cover.zw, focus, push, relief);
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
  vec3 seen = shoot(pictureA, depthA, coverA, focusA, pushA, reliefA);
  if (dissolve > 0.0) {
    vec3 next = shoot(pictureB, depthB, coverB, focusB, pushB, reliefB);
    // The bright parts of the next shot come through first, as in an optical print.
    float light = dot(next, vec3(0.3, 0.59, 0.11));
    float amount = smoothstep(0.0, 0.5, dissolve * 1.5 - (1.0 - light) * 0.5);
    float dim = 1.0 - 0.3 * sin(dissolve * 3.14159);
    seen = mix(seen, next, mix(amount, dissolve, seamless)) * mix(dim, 1.0, seamless);
  }
  // While a picture above the words grows, its lower and upper edges run out into the dark.
  if (fade.x > 0.0) {
    seen *= smoothstep(0.0, fade.x, screen.y - frame.y) * smoothstep(0.0, fade.y, frame.y + frame.w - screen.y);
  }
  vec2 edge = screen - 0.5;
  seen *= 1.0 - dot(edge, edge) * 0.55;
  float grain = hash(gl_FragCoord.xy + floor(time * 24.0) * 17.0) - 0.5;
  seen += grain * 0.055 * (1.0 - 0.6 * dot(seen, vec3(0.333)));
  colour = vec4(seen, 1.0);
}`;

const LOOK_REACH = 0.016;
/** Milliseconds in which one picture melts into another picture of the same moment. */
const MELT = 280;
/** How far into a travel that may reach. After this, a fast viewer would see the same dog twice. */
const MELT_WAY = 0.06;
/** Milliseconds between pictures at rest: every second frame of a 60 Hz screen. */
const REST_FRAME = 32;

/** `place` is the part of the canvas that the picture keeps to while it is not open. */
export function createFilmCamera(
  canvas: HTMLCanvasElement,
  place: HTMLElement,
  reels: Reel[],
  depths: HTMLImageElement[],
): FilmCamera | null {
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
    reliefA: at("reliefA"),
    reliefB: at("reliefB"),
    frame: at("frame"),
    fade: at("fade"),
    dissolve: at("dissolve"),
    seamless: at("seamless"),
    time: at("time"),
  };
  ["pictureA", "pictureB", "depthA", "depthB"].forEach((name, unit) => gl.uniform1i(at(name), unit));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const maps = depths.map((image) => {
    const map = texture(gl);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    return map;
  });
  const films = reels.map((reel) => ({
    reel,
    picture: texture(gl),
    shown: null as unknown,
    frame: -1,
    ratio: 16 / 9,
  }));

  let state: CameraState | null = null;
  /** What was in view before a seamless change of reels, and when that was. */
  let melting: { view: View; since: number } | null = null;
  const wanted = { x: 0, y: 0 };
  const eye = { x: 0, y: 0 };
  let running = false;
  let steady = false;
  let request = 0;
  let last = 0;
  let moved = 0;
  /** `place` in parts of the canvas, measured from the lower left corner. */
  let rest = [0, 0, 1, 1];
  let area = rest;

  const resize = () => {
    const whole = canvas.getBoundingClientRect();
    const part = place.getBoundingClientRect();
    if (whole.width && whole.height) {
      rest = [
        (part.left - whole.left) / whole.width,
        (whole.bottom - part.bottom) / whole.height,
        part.width / whole.width,
        part.height / whole.height,
      ];
    }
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
  observer.observe(place);
  resize();

  /** Uploads the current frame of a reel. Returns false if it has not changed. */
  const upload = (film: (typeof films)[number]) => {
    const picture = film.reel();
    if (!picture) return false;
    const video = picture instanceof HTMLVideoElement;
    // A video on its way to another point still holds the picture from before.
    if (video && picture.seeking) return false;
    const frame = video ? picture.currentTime : 0;
    if (film.shown === picture && film.frame === frame) return false;
    gl.bindTexture(gl.TEXTURE_2D, film.picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
    film.shown = picture;
    film.frame = frame;
    film.ratio = video ? picture.videoWidth / picture.videoHeight : picture.naturalWidth / picture.naturalHeight;
    return true;
  };

  /** Hands a picture and its depth to the shader. Returns false while there is nothing to show yet. */
  const load = ({ reel, depth }: View, unit: number, frozen = false) => {
    const film = films[reel];
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (!frozen) upload(film);
    gl.bindTexture(gl.TEXTURE_2D, film.picture);
    gl.activeTexture(gl.TEXTURE2 + unit);
    gl.bindTexture(gl.TEXTURE_2D, maps[depth]);
    return film.shown !== null;
  };

  const aim = (view: View, side: "A" | "B") => {
    const { ratio } = films[view.reel];
    const shape = (canvas.width * area[2]) / (canvas.height * area[3]);
    const wide = Math.min(1, shape / ratio);
    const tall = Math.min(1, ratio / shape);
    gl.uniform4f(uniforms[`cover${side}`], wide, tall, view.crop[0] * (1 - wide), (1 - view.crop[1]) * (1 - tall));
    gl.uniform2f(uniforms[`focus${side}`], view.focus[0], 1 - view.focus[1]);
    gl.uniform1f(uniforms[`push${side}`], view.push);
    gl.uniform1f(uniforms[`relief${side}`], view.relief);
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

    if (!state) return;
    const melted = melting ? Math.max((now - melting.since) / MELT, (state.away ?? 0) / MELT_WAY) : 1;
    if (melting && (melted >= 1 || !films[melting.view.reel].shown)) melting = null;
    const [first, second, mix] = melting
      ? [melting.view, state.view, Math.max(0, melted)]
      : [state.view, state.next, state.mix];
    if (!load(first, 0, !!melting)) return;
    const open = state.open ?? 0;
    area = rest.map((side, i) => side + ((i < 2 ? 0 : 1) - side) * open);
    gl.uniform4f(uniforms.frame, area[0], area[1], area[2], area[3]);
    const above = 1 - area[1] - area[3];
    gl.uniform2f(uniforms.fade, rest[1] > 0.15 ? area[1] * Math.min(0.4, open * 2) : 0, Math.max(above, 0.001));
    aim(first, "A");
    const blending = second && load(second, 1);
    if (second) aim(second, "B");
    gl.uniform2f(uniforms.look, eye.x * LOOK_REACH, -eye.y * LOOK_REACH);
    gl.uniform1f(uniforms.dissolve, blending ? mix : 0);
    gl.uniform1f(uniforms.seamless, melting ? 1 : 0);
    gl.uniform1f(uniforms.time, time % 100);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.live = "";
    if (!melting) state.soon?.some((reel) => upload(films[reel]));
  };

  return {
    set: (next, seamless) => {
      moved = performance.now();
      if (seamless && state && state.view.reel !== next.view.reel) melting = { view: state.view, since: moved };
      state = next;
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
