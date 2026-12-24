import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { buildMosaicFrames } from "./mosaicFrames";
import type { MosaicShape } from "./mosaicShapes.const";
import { REDUCED_MOTION_QUERY } from "../reducedMotion";

/** Pomaci počinju tek kad kockice padnu na svoje mjesto. */
const START_DELAY_MS = 1000;
const SLIDE_EASING = "cubic-bezier(.6, 0, .2, 1)";
const TYPING_FIELD = "input, select, textarea, [contenteditable=true]";

const isFieldFocused = () => document.activeElement?.matches(TYPING_FIELD) ?? false;

function onFocusChange(notify: () => void): () => void {
  document.addEventListener("focusin", notify);
  document.addEventListener("focusout", notify);
  return () => {
    document.removeEventListener("focusin", notify);
    document.removeEventListener("focusout", notify);
  };
}

/** Prati se i dok je stranica otvorena, jer se dugme za pauzu tada odmah sakrije. */
const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
const isMotionReduced = () => reducedMotion.matches;

function onReducedMotionChange(notify: () => void): () => void {
  reducedMotion.addEventListener("change", notify);
  return () => reducedMotion.removeEventListener("change", notify);
}

/** Pomjera kockice kao slagalicu; miruju kad su zaustavljene, dok je fokus u polju i kad je na uređaju uključeno manje pokreta. */
export function useMosaicMotion(root: RefObject<HTMLElement>, shape: MosaicShape, isPaused: boolean): void {
  const animations = useRef<readonly Animation[]>([]);
  const isReduced = useSyncExternalStore(onReducedMotionChange, isMotionReduced);
  const isTyping = useSyncExternalStore(onFocusChange, isFieldFocused);
  const isResting = isTyping || isPaused;

  useEffect(() => {
    const element = root.current;
    if (!element || isReduced) return;
    const { durationMs, framesByTile } = buildMosaicFrames(shape, getComputedStyle(element).columnGap);
    const created = [...element.querySelectorAll<HTMLElement>("[data-tile]")].flatMap((tile) => {
      const frames = framesByTile.get(tile.dataset.tile ?? "");
      if (!frames) return [];
      return tile.animate(
        frames.map((frame) => ({ ...frame, easing: SLIDE_EASING })),
        { duration: durationMs, delay: START_DELAY_MS, iterations: Infinity, direction: "alternate" },
      );
    });
    animations.current = created;
    return () => {
      for (const animation of created) animation.cancel();
      // `play()` bi otkazanu animaciju pokrenuo iznova.
      animations.current = [];
    };
  }, [root, shape, isReduced]);

  // Poslije pravljenja, da i nove animacije odmah poštuju izbor.
  useEffect(() => {
    for (const animation of animations.current) {
      if (isResting) animation.pause();
      else animation.play();
    }
  }, [isResting, shape, isReduced]);
}
