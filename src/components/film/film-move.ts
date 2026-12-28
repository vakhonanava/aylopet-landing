/**
 * A filmed camera move that plays by scrolling, forwards and backwards. Jumping
 * around in a video only works without stutter when the whole file is there, so
 * it is loaded in one piece.
 */
export interface FilmMove {
  /** Resolves when the move can be shown, or could not be loaded. Calling it again starts nothing new. */
  load: () => Promise<void>;
  ready: () => boolean;
  /** Goes to a point of the move, 0 to 1. */
  seek: (at: number) => void;
  video: HTMLVideoElement;
  dispose: () => void;
}

const FRAME = 1 / 24;

export function createFilmMove(src: string): FilmMove {
  const video = document.createElement("video");
  const loading = new AbortController();
  let loaded: Promise<void> | undefined;
  let ready = false;
  let wanted = 0;
  let url = "";

  /** One jump at a time: a new one would cancel the picture that is just being decoded. */
  const go = () => {
    if (video.seeking) return;
    const last = Math.round(video.duration / FRAME) - 1;
    const time = (Math.round(wanted * last) + 0.5) * FRAME;
    if (Math.abs(video.currentTime - time) > FRAME / 2) video.currentTime = time;
  };

  const start = async () => {
    try {
      const response = await fetch(src, { signal: loading.signal, priority: "low" });
      if (!response.ok) return;
      url = URL.createObjectURL(await response.blob());
      const settled = new Promise((resolve) => {
        video.addEventListener("loadeddata", resolve, { once: true });
        video.addEventListener("error", resolve, { once: true });
      });
      video.muted = true;
      video.playsInline = true;
      video.src = url;
      // Phones decode the first picture of a video only once it has played.
      await video.play().then(
        () => video.pause(),
        () => {},
      );
      await settled;
      if (video.error) return;
      video.addEventListener("seeked", go);
      ready = true;
      go();
    } catch {
      // Without the move, the two shots dissolve into each other.
    }
  };

  return {
    video,
    load: () => (loaded ??= start()),
    ready: () => ready,
    seek: (at) => {
      wanted = at;
      if (ready) go();
    },
    dispose: () => {
      loading.abort();
      video.removeAttribute("src");
      video.load();
      if (url) URL.revokeObjectURL(url);
    },
  };
}
