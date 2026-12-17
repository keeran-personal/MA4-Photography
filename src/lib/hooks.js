import { useCallback, useEffect, useRef, useState } from "react";

/* The part of the address after # (for example "outdoor" or "services"), kept in step with the browser */
export function useHash() {
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  useEffect(() => {
    const onChange = () => setHash(window.location.hash.slice(1));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}

/* Scroll reveal: adds the "in" class to each .rv element once it is on screen.
   It runs after every render, so elements that appear later are picked up too. */
export function useReveal() {
  const observer = useRef(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".rv").forEach(el => el.classList.add("in"));
      return;
    }
    if (!observer.current) {
      observer.current = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("in");
            observer.current.unobserve(entry.target);
          }),
        { threshold: 0.04 }
      );
    }
    document.querySelectorAll(".rv:not(.in)").forEach((el) => observer.current.observe(el));
  });
  useEffect(() => () => { observer.current?.disconnect(); observer.current = null; }, []);
}

/* Book-style windows (booking, thank-you alert). Closing sets `closing` so the shut-the-book animation plays,
   then onClose runs. Escape, the close button and a click on the backdrop all use this. */
export const BOOK_CLOSE_MS = 450; // keep in step with the bk-shut animation in style.css

export function useBookDialog(onClose) {
  const [closing, setClosing] = useState(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const close = useCallback(() => setClosing(true), []);

  useEffect(() => {
    if (!closing) return undefined;
    const timer = setTimeout(() => onCloseRef.current(), BOOK_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return { closing, close };
}

/* Plays a video only while it is on screen, which keeps the page light */
export function useAutoplayOnScreen(ref) {
  useEffect(() => {
    const video = ref.current;
    if (!video) return undefined;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 }
    );
    watcher.observe(video);
    return () => watcher.disconnect();
  }, [ref]);
}
