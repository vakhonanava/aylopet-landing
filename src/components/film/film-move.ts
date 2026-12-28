/**
 * A filmed camera move that plays by scrolling, forwards and backwards. Jumping
 * around in a video only works without stutter when the whole file is there, so
 * it is loaded in one piece.
 */
export interface FilmMove {
  /** Resolves when the move can be shown, or could not be loaded. Calling it again starts nothing new. */
  load: () => Promise<void>;
  ready: () => boolean;
  /** Which point of the move to show next, 0 to 1. */
  seek: (at: number) => void;
  /** The video with the last picture it has reached. It goes on to the next one when the caller is done with it. */
  picture: () => HTMLVideoElement | null;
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

  /**
   * One jump at a time: a new one would cancel the picture that is just being decoded. And only after
   * the picture before it was drawn: in a fast travel the video is on its way again with every frame,
   * and would never have one to show.
   */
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
      ready = !video.error;
    } catch {
      // Without the move, the two shots dissolve into each other.
    }
  };

  return {
    load: () => (loaded ??= start()),
    ready: () => ready,
    seek: (at) => {
      wanted = at;
    },
    picture: () => {
      if (!ready) return null;
      queueMicrotask(go);
      return video;
    },
    dispose: () => {
      loading.abort();
      video.removeAttribute("src");
      video.load();
      if (url) URL.revokeObjectURL(url);
    },
  };
}
