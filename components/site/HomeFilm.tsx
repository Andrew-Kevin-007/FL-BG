"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./homeFilm.module.css";

const film = process.env.NEXT_PUBLIC_BLOSSOM_HOME_FILM?.trim();
const poster = process.env.NEXT_PUBLIC_BLOSSOM_HOME_POSTER?.trim();

export default function HomeFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const preference = useRef<"play" | "pause" | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element || failed) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    function syncPlayback() {
      if (!element) return;
      const wantsPlayback = preference.current === "play" || (!motion.matches && preference.current !== "pause");
      if (visible && wantsPlayback && !document.hidden) {
        // Browsers can require a user gesture even for muted video.
        void element.play().catch(() => {});
      } else {
        element.pause();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    const updateMotion = () => {
      preference.current = null;
      syncPlayback();
    };
    observer.observe(element);
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", syncPlayback);
      element.pause();
    };
  }, [failed]);

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (element.paused) {
      preference.current = "play";
      void element.play().catch(() => {});
    } else {
      preference.current = "pause";
      element.pause();
    }
  }

  return <>
    {poster && <div
      aria-hidden="true"
      className={styles.poster}
      style={{ backgroundImage: `url(${JSON.stringify(poster)})` }}
    />}
    {film && !failed && <>
      <video
        ref={video}
        className={styles.film}
        data-visible={hasFrame}
        src={film}
        aria-hidden="true"
        preload="none"
        muted
        loop
        playsInline
        disablePictureInPicture
        onPlaying={() => { setPlaying(true); setHasFrame(true); }}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <button type="button" className={styles.toggle} onClick={togglePlayback}
        aria-label={playing ? "Pause brand film" : "Play brand film"}
        title={playing ? "Pause brand film" : "Play brand film"}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          {playing ? <path d="M4 3h2.4v10H4zm5.6 0H12v10H9.6z" /> : <path d="M4.5 2.6 13 8l-8.5 5.4z" />}
        </svg>
      </button>
    </>}
  </>;
}
