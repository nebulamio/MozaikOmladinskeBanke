import { useEffect, type RefObject } from "react";
import { YOUTUBE_EMBED_ORIGIN } from "@shared/constants/pageBlock.const";
import { MS_PER_SECOND } from "@shared/constants/time.const";

const PLAYER_COMMAND = { PLAY: "playVideo", PAUSE: "pauseVideo" } as const;
type PlayerCommand = (typeof PLAYER_COMMAND)[keyof typeof PLAYER_COMMAND];

/** Video kreće kad se vidi bar petina i kad je iznad dna ekrana. */
const VISIBILITY: IntersectionObserverInit = { threshold: 0.2, rootMargin: "0px 0px -50px 0px" };
/** Player prima naredbe tek malo poslije učitavanja okvira. */
const PLAYER_READY_DELAY_MS = MS_PER_SECOND;

/** Na cijeloj stranici svira samo jedan video. */
let playing: HTMLIFrameElement | null = null;

function send(iframe: HTMLIFrameElement, func: PlayerCommand): void {
  iframe.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: "" }), YOUTUBE_EMBED_ORIGIN);
}

function play(iframe: HTMLIFrameElement): void {
  if (playing && playing !== iframe) send(playing, PLAYER_COMMAND.PAUSE);
  playing = iframe;
  send(iframe, PLAYER_COMMAND.PLAY);
}

function pause(iframe: HTMLIFrameElement): void {
  if (playing === iframe) playing = null;
  send(iframe, PLAYER_COMMAND.PAUSE);
}

/** Pušta YouTube video dok je u vidljivom dijelu ekrana, a zaustavlja ga kad izađe. */
export function useYoutubeAutoplay(frame: RefObject<HTMLIFrameElement | null>, isEnabled: boolean, src: string): void {
  useEffect(() => {
    const iframe = frame.current;
    if (!iframe || !isEnabled) return;
    let isVisible = false;
    let readyTimer: number | undefined;

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? false;
      if (isVisible) play(iframe);
      else pause(iframe);
    }, VISIBILITY);
    const onLoad = () => {
      window.clearTimeout(readyTimer);
      readyTimer = window.setTimeout(() => isVisible && play(iframe), PLAYER_READY_DELAY_MS);
    };

    iframe.addEventListener("load", onLoad);
    observer.observe(iframe);
    return () => {
      window.clearTimeout(readyTimer);
      iframe.removeEventListener("load", onLoad);
      observer.disconnect();
      if (playing === iframe) playing = null;
    };
  }, [frame, isEnabled, src]);
}
