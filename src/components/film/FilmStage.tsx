"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, type CSSProperties, type Ref } from "react";
import type { CameraState, FilmCamera, View } from "@/components/film/film-camera";
import { createFilmMove, type FilmMove } from "@/components/film/film-move";
import { useFilmPaused } from "@/components/film/film-pause";
import { depthOf, moveOf, SHOTS, stillOf, videoOf, type Point, type ShotName } from "@/components/film/shots";

export interface FilmStageHandle {
  /**
   * 0 is the first shot, 1 the second and so on; in between, the camera travels
   * from one to the other. `open` is how far the picture has grown from its
   * frame to the whole stage, 0 to 1.
   */
  setProgress: (progress: number, open?: number) => void;
}

const PUSH_REST = 0.03;
/** Where two shots dissolve, the camera keeps moving forward, so the cut feels like one move. */
const PUSH_PER_SHOT = 0.1;
const CALM = "(prefers-reduced-motion: reduce)";
const SUBJECT_IN_VIEW = "*:[object-position:var(--narrow)]";
const ROOM_FOR_WORDS = `${SUBJECT_IN_VIEW} lg:*:[object-position:var(--wide)]`;

/**
 * Filmed shots that fill the box around them. The stills are in the page from the start; the
 * film, the moving camera and the moves between the shots join once they are loaded, and stay
 * away for visitors who ask for less motion or save data.
 */
export function FilmStage({
  shots,
  alt,
  preload = false,
  framed = false,
  frame = "inset-0",
  ref,
}: {
  shots: readonly ShotName[];
  alt: string;
  /** For the film at the top of a page: its first still is fetched before anything else. */
  preload?: boolean;
  /** In a frame of its own, with no words over it. */
  framed?: boolean;
  /** Classes that place the picture on the stage. */
  frame?: string;
  ref?: Ref<FilmStageHandle>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const openRef = useRef(0);
  const cameraRef = useRef<FilmCamera>(null);
  const directRef = useRef<(progress: number) => void>(null);
  const paused = useFilmPaused();
  const pausedRef = useRef(paused);

  useImperativeHandle(ref, () => ({
    setProgress: (progress, open = 0) => {
      progressRef.current = progress;
      openRef.current = open;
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
    const crops = shots.map((name) => (small || framed ? SHOTS[name].narrow : SHOTS[name].wide));
    const moves = shots.slice(1).map((to, i): FilmMove | null => {
      const src = still ? null : moveOf(shots[i], to, small);
      return src ? createFilmMove(src) : null;
    });
    let onScreen = false;
    let disposed = false;
    let watched = -1;
    let stay = 0;
    /** The travel the camera is on, and whether the filmed move was there when it began. */
    let travel = { from: -1, filmed: false };

    const fetchVideo = (index: number) =>
      new Promise<void>((resolve) => {
        const video = videos[index];
        if (still || !video || video.src) return resolve();
        video.addEventListener("canplay", () => resolve(), { once: true });
        video.addEventListener("error", () => resolve(), { once: true });
        video.muted = true;
        video.src = videoOf(shots[index], small);
        video.load();
      });

    /**
     * Only the shot being watched and the next one, each with the way that leads out of it,
     * one after the other, so nobody downloads a film they never reach.
     */
    const prepared = new Set<number>();
    const prepare = async (shot: number) => {
      if (prepared.has(shot)) return;
      prepared.add(shot);
      await fetchVideo(shot);
      if (!disposed) await moves[shot]?.load();
      if (!disposed) await fetchVideo(shot + 1);
      if (!disposed) await moves[shot + 1]?.load();
    };

    /** Not right away: a jump passes several shots on the way to one. */
    const prepareSoon = (shot: number) => {
      if (shot === watched) return;
      watched = shot;
      window.clearTimeout(stay);
      stay = window.setTimeout(() => void prepare(shot), 200);
    };

    const direct = (progress: number) => {
      const last = shots.length - 1;
      const from = Math.max(0, Math.min(last, Math.floor(progress)));
      const gone = progress - from;
      if (onScreen) prepareSoon(from);
      const move = from < last ? moves[from] : null;
      const arrived = from !== travel.from && travel.filmed;
      // A travel ends the way it began, even if the move arrives in the middle of it.
      if (from !== travel.from || gone < 0.02) travel = { from, filmed: !!cameraRef.current && !!move?.ready() };
      const { filmed } = travel;
      const state = filmed && gone > 0 ? filmedTravel(from, gone, shots, crops) : dissolve(progress, from, shots, crops);
      if (filmed) move?.seek(gone);
      if (gone === 0) {
        // The ways that lead out of this shot wait at the end where the camera would enter them.
        moves[from - 1]?.seek(1);
        state.soon = [from, from - 1].filter((i) => moves[i]?.ready()).map((i) => shots.length + i);
      } else if (gone > 0.5 && from < last) state.soon = [from + 1];

      const seen = [state.view, state.mix > 0 ? state.next : undefined];
      layers.forEach((layer, i) => {
        const view = seen.find((candidate) => candidate?.reel === i);
        layer.style.opacity = view ? String(view === state.next ? state.mix : 1) : "0";
        layer.style.transform = view ? `scale(${1 + (calm ? 0 : view.push)})` : "";
        const video = videos[i];
        if (still || !video.src) return;
        if (view && onScreen && !pausedRef.current) {
          if (video.paused) video.play().catch(() => {});
        } else if (!video.paused) video.pause();
        // Both ends of a move are the first picture of a shot, so the shot waits there.
        if (!view && filmed && video.currentTime > 0) video.currentTime = 0;
      });
      cameraRef.current?.set({ ...state, open: openRef.current }, filmed || arrived);
    };
    directRef.current = direct;

    const startCamera = async () => {
      if (still || cameraRef.current) return;
      const canvas = stage.querySelector("canvas");
      const place = stage.querySelector<HTMLElement>("[data-place]");
      if (!canvas || !place) return;
      try {
        const [{ createFilmCamera }, depths] = await Promise.all([
          import("@/components/film/film-camera"),
          Promise.all(shots.map((name) => picture(depthOf(name)))),
        ]);
        if (disposed || cameraRef.current) return;
        cameraRef.current = createFilmCamera(
          canvas,
          place,
          [
            ...shots.map((_, i) => () => {
              if (videos[i].readyState >= 2 && videos[i].currentTime > 0) return videos[i];
              return stills[i].complete && stills[i].naturalWidth ? stills[i] : null;
            }),
            ...moves.map((move) => () => (move?.ready() ? move.video : null)),
          ],
          depths,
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
        void prepare(0);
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
      window.clearTimeout(stay);
      directRef.current = null;
      near.disconnect();
      visible.disconnect();
      window.removeEventListener("pointermove", look);
      cameraRef.current?.dispose();
      cameraRef.current = null;
      moves.forEach((move) => move?.dispose());
    };
  }, [shots, framed]);

  useEffect(() => {
    pausedRef.current = paused;
    cameraRef.current?.setSteady(paused);
    directRef.current?.(progressRef.current);
  }, [paused]);

  return (
    <div ref={stageRef} role="img" aria-label={alt} className="absolute inset-0 overflow-hidden bg-[var(--film)]">
      <div data-place className={`absolute overflow-hidden ${frame}`}>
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
      </div>
      <canvas className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 data-live:opacity-100" />
    </div>
  );
}

const percent = ([x, y]: readonly [number, number]) => `${x * 100}% ${y * 100}%`;

const smooth = (t: number) => {
  const inside = Math.max(0, Math.min(1, t));
  return inside * inside * (3 - 2 * inside);
};

function viewOf(shot: number, push: number, shots: readonly ShotName[], crops: readonly Point[]): View {
  return { reel: shot, depth: shot, relief: 1, push, focus: SHOTS[shots[shot]].focus, crop: crops[shot] };
}

/** One shot dissolves into the next, while the camera pushes on through both. */
function dissolve(
  progress: number,
  from: number,
  shots: readonly ShotName[],
  crops: readonly Point[],
): CameraState {
  const push = (shot: number) => PUSH_REST + (progress - shot) * PUSH_PER_SHOT;
  const view = (shot: number) => viewOf(shot, push(shot), shots, crops);
  const mix = from === shots.length - 1 ? 0 : smooth((progress - from - 0.28) / 0.44);
  // Once the dissolve is over, the shot before it can stop.
  if (mix === 1) return { view: view(from + 1), mix: 0 };
  return mix ? { view: view(from), next: view(from + 1), mix } : { view: view(from), mix };
}

/** The camera leaves one shot and arrives in the next on film, without a cut. */
function filmedTravel(
  from: number,
  gone: number,
  shots: readonly ShotName[],
  crops: readonly Point[],
): CameraState {
  const start = viewOf(from, PUSH_REST, shots, crops);
  const end = viewOf(from + 1, PUSH_REST, shots, crops);
  // The framing of the one shot turns into that of the other in the middle, where there is little to see.
  const over = smooth((gone - 0.3) / 0.4);
  const between = (a: Point, b: Point): Point => [a[0] + (b[0] - a[0]) * over, a[1] + (b[1] - a[1]) * over];
  return {
    view: {
      reel: shots.length + from,
      depth: gone < 0.5 ? from : from + 1,
      // The depth maps belong to the two ends of the move. On the way the picture is flat.
      relief: smooth(1 - Math.min(gone, 1 - gone) / 0.25),
      push: PUSH_REST,
      focus: between(start.focus, end.focus),
      crop: between(start.crop, end.crop),
    },
    mix: 0,
    away: Math.min(gone, 1 - gone),
  };
}

function picture(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}
