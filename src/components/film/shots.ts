export type ShotName = "hero" | "food" | "ai" | "collar" | "dna" | "home" | "meal" | "close";

export type Point = readonly [x: number, y: number];

/** All points run from 0 (left, top) to 1 (right, bottom) of the picture. */
export interface Shot {
  /** What the camera moves towards. */
  focus: Point;
  /** What stays in view when the frame has another shape than the picture. */
  wide: Point;
  narrow: Point;
}

/** Every shot is `/film/<name>.webp` (still), `-depth.webp`, `.mp4` and `-s.mp4` (phones). */
export const SHOTS: Record<ShotName, Shot> = {
  hero: { focus: [0.5, 0.4], wide: [0, 0.1], narrow: [0.83, 0.5] },
  food: { focus: [0.62, 0.66], wide: [0.4, 0.7], narrow: [0.73, 0.5] },
  ai: { focus: [0.69, 0.42], wide: [0.4, 0.2], narrow: [0.82, 0.5] },
  collar: { focus: [0.685, 0.35], wide: [0.4, 0.15], narrow: [0.81, 0.4] },
  dna: { focus: [0.673, 0.5], wide: [0.4, 0.5], narrow: [0.82, 0.5] },
  home: { focus: [0.72, 0.42], wide: [0.4, 0.3], narrow: [0.9, 0.4] },
  meal: { focus: [0.71, 0.6], wide: [0.4, 0.5], narrow: [0.86, 0.5] },
  close: { focus: [0.66, 0.5], wide: [0.4, 0.5], narrow: [0.81, 0.5] },
};

/**
 * Filmed camera moves that lead from one shot into the next. They start on the
 * first picture of the one and end on the first picture of the other.
 */
const MOVES: ReadonlySet<string> = new Set(["hero-food", "food-ai", "ai-collar", "collar-dna", "dna-home"]);

export const stillOf = (name: ShotName) => `/film/${name}.webp`;
export const depthOf = (name: ShotName) => `/film/${name}-depth.webp`;
export const videoOf = (name: ShotName, small: boolean) => `/film/${name}${small ? "-s" : ""}.mp4`;
export const moveOf = (from: ShotName, to: ShotName, small: boolean) =>
  MOVES.has(`${from}-${to}`) ? `/film/${from}-${to}${small ? "-s" : ""}.mp4` : null;
