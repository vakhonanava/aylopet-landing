"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, type CSSProperties, type Ref } from "react";
import type { CameraState, FilmCamera } from "@/components/film/film-camera";
import { useFilmPaused } from "@/components/film/film-pause";
import { depthOf, SHOTS, stillOf, videoOf, type ShotName } from "@/components/film/shots";

export interface FilmStageHandle {
  /**
   * 0 is the first shot, 1 the second and so on; in between, one dissolves into
   * the other. Past the last shot the camera flies into its focus point.
   */
  setProgress: (progress: number) => void;
}

/** The camera keeps moving forward through every shot, so the cuts feel like one move. */
const PUSH_REST = 0.03;
const PUSH_PER_SHOT = 0.1;
const CALM = "(prefers-reduced-motion: reduce)";
const SUBJECT_IN_VIEW = "*:[object-position:var(--narrow)]";
const ROOM_FOR_WORDS = `${SUBJECT_IN_VIEW} lg:*:[object-position:var(--wide)]`;

/**
 * Filmed shots that fill the box around them. The stills are in the page from the start; the
 * film and the moving camera join once they are loaded, and stay away for
 * visitors who ask for less motion or save data.
 */
export function FilmStage({
  shots,
  alt,
  preload = false,
  framed = false,
  ref,
}: {
  shots: readonly ShotName[];
  alt: string;
  /** For the film at the top of a page: its first still is fetched before anything else. */
  preload?: boolean;
  /** In a frame of its own, with no words over it. */
  framed?: boolean;
  ref?: Ref<FilmStageHandle>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const cameraRef = useRef<FilmCamera>(null);
  const directRef = useRef<(progress: number) => void>(null);
  const paused = useFilmPaused();
  const pausedRef = useRef(paused);

  useImperativeHandle(ref, () => ({
    setProgress: (progress) => {
      progressRef.current = progress;
      directRef.current?.(progress);
    },
  }));

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const layers = [...stage.querySelectorAll<HTMLElement>("[data-shot]")];
    const videos = layers.map((layer) => layer.querySelector("video")!);
    const stills = layers.map((layer) => layer.querySelector("img")!);
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const calm = window.matchMedia(CALM).matches;
    const still = calm || !!connection?.saveData;
    const small = window.matchMedia("(max-width: 1023px)").matches;
    let onScreen = false;
    let disposed = false;

    const fetchVideo = (index: number) => {
      const video = videos[index];
      if (still || !video || video.src || SHOTS[shots[index]].photo) return;
      video.muted = true;
      video.src = videoOf(shots[index], small);
      video.load();
    };

    const direct = (progress: number) => {
      const state = frame(progress, shots.length);
      // Only the shot being watched and the one after it, so nobody downloads a film they never reach.
      if (onScreen) [state.from, state.to].forEach(fetchVideo);
      const seen = new Set(state.mix > 0 ? [state.from, state.to] : [state.from]);
      layers.forEach((layer, i) => {
        const incoming = i === state.to && state.to !== state.from;
        const push = calm ? 0 : state.push[incoming ? 1 : 0];
        layer.style.opacity = seen.has(i) ? String(incoming ? state.mix : 1) : "0";
        layer.style.transform = seen.has(i) ? `scale(${1 + push})` : "";
        const video = videos[i];
        if (still || !video.src) return;
        if (onScreen && seen.has(i) && !pausedRef.current) {
          if (video.paused) video.play().catch(() => {});
        } else if (!video.paused) video.pause();
      });
      cameraRef.current?.set(state);
    };
    directRef.current = direct;

    const startCamera = async () => {
      if (still || cameraRef.current) return;
      const canvas = stage.querySelector("canvas");
      if (!canvas) return;
      try {
        const [{ createFilmCamera }, depths] = await Promise.all([
          import("@/components/film/film-camera"),
          Promise.all(shots.map((name) => picture(depthOf(name)))),
        ]);
        if (disposed || cameraRef.current) return;
        cameraRef.current = createFilmCamera(
          canvas,
          shots.map((name, i) => ({
            depth: depths[i],
            focus: SHOTS[name].focus,
            crop: small || framed ? SHOTS[name].narrow : SHOTS[name].wide,
            picture: () => {
              if (videos[i].readyState >= 2 && videos[i].currentTime > 0) return videos[i];
              return stills[i].complete && stills[i].naturalWidth ? stills[i] : null;
            },
          })),
        );
        cameraRef.current?.setSteady(pausedRef.current);
        cameraRef.current?.setRunning(onScreen);
        direct(progressRef.current);
      } catch {
        // The plain film underneath keeps playing.
      }
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        fetchVideo(0);
        void startCamera();
      },
      { rootMargin: "900px" },
    );
    near.observe(stage);

    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      cameraRef.current?.setRunning(onScreen);
      direct(progressRef.current);
    });
    visible.observe(stage);

    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      cameraRef.current?.look((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", look, { passive: true });

    return () => {
      disposed = true;
      directRef.current = null;
      near.disconnect();
      visible.disconnect();
      window.removeEventListener("pointermove", look);
      cameraRef.current?.dispose();
      cameraRef.current = null;
    };
  }, [shots, framed]);

  useEffect(() => {
    pausedRef.current = paused;
    cameraRef.current?.setSteady(paused);
    directRef.current?.(progressRef.current);
  }, [paused]);

  return (
    <div ref={stageRef} role="img" aria-label={alt} className="absolute inset-0 overflow-hidden bg-[var(--film)]">
      {shots.map((name, i) => {
        const { focus, wide, narrow } = SHOTS[name];
        return (
          <div
            key={name}
            data-shot
            className={`absolute inset-0 ${framed ? SUBJECT_IN_VIEW : ROOM_FOR_WORDS}`}
            style={
              {
                opacity: i ? 0 : 1,
                transformOrigin: percent(focus),
                "--wide": percent(wide),
                "--narrow": percent(narrow),
              } as CSSProperties
            }
          >
            <Image
              src={stillOf(name)}
              alt=""
              fill
              sizes="100vw"
              preload={preload && i === 0}
              fetchPriority={preload && i === 0 ? "high" : undefined}
              className="object-cover"
            />
            <video
              muted
              loop
              playsInline
              preload="none"
              tabIndex={-1}
              onPlaying={(event) => event.currentTarget.classList.remove("opacity-0")}
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500"
            />
          </div>
        );
      })}
      <canvas className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 data-live:opacity-100" />
    </div>
  );
}

const percent = ([x, y]: readonly [number, number]) => `${x * 100}% ${y * 100}%`;

function frame(progress: number, count: number): CameraState {
  const last = count - 1;
  const from = Math.max(0, Math.min(last, Math.floor(progress)));
  const to = Math.min(last, from + 1);
  const gone = progress - from;
  const t = Math.max(0, Math.min(1, (gone - 0.28) / 0.44));
  const mix = to === from ? 0 : t * t * (3 - 2 * t);
  const push = (shot: number) => PUSH_REST + (progress - shot) * PUSH_PER_SHOT;
  // Once the dissolve is over, the shot before it can stop.
  if (mix === 1) return { from: to, to, mix: 0, push: [push(to), push(to)] };
  const flight = from === last ? Math.max(0, gone) ** 3 * 9 : 0;
  return { from, to, mix, push: [push(from) + flight, push(to)] };
}

function picture(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}
