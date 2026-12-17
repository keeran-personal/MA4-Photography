import { useEffect } from "react";
/* Pointer-following light and gentle 3D card tracking. Includes the hero spotlight and admin card surfaces. */
const surfaces = "#services .svc, #packages .pkg, #reviews .fbox, #contact .cbox, #contact .map-card, #social .sb, #pg .media-tile, .book-modal .bk-pkg, .adm .cat-row, .adm .login-card, .adm .pass-card, .adm .cat-empty, .adm .cat-upload";
const sections = "#services, #packages, #reviews, #contact, #social, #pg, #hero, .adm";
export function useCinemaMotion() {
  useEffect(() => {
    const enabled = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let active, section, frame = 0, point;
    function reset(el) {
      if (!el) return;
      ["--mx", "--my", "--rx", "--ry", "--sx", "--sy"].forEach(key => el.style.removeProperty(key));
      el.removeAttribute("data-tracking");
    }
    function update() {
      frame = 0;
      if (!point || !enabled.matches) return;
      const next = point.target.closest(surfaces);
      const nextSection = point.target.closest(sections);
      if (active !== next) { reset(active); active = next; }
      if (section !== nextSection) { reset(section); section = nextSection; }
      if (section) {
        const r = section.getBoundingClientRect();
        section.style.setProperty("--sx", `${point.x-r.left}px`);
        section.style.setProperty("--sy", `${point.y-r.top}px`);
        section.setAttribute("data-tracking", "");
      }
      if (active) {
        const r = active.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const x = Math.max(0, Math.min(1, (point.x-r.left)/r.width));
        const y = Math.max(0, Math.min(1, (point.y-r.top)/r.height));
        active.style.setProperty("--mx", `${x*100}%`);
        active.style.setProperty("--my", `${y*100}%`);
        active.style.setProperty("--rx", `${(0.5-y)*7}deg`);
        active.style.setProperty("--ry", `${(x-0.5)*9}deg`);
        active.setAttribute("data-tracking", "");
      }
    }
    function move(e) {
      if (!enabled.matches || e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
      point = { target: e.target, x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    }
    function clear() {
      cancelAnimationFrame(frame); frame = 0; point = null;
      reset(active); reset(section); active = section = null;
    }
    function leave(e) { if (!e.relatedTarget) clear(); }
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave);
    window.addEventListener("blur", clear);
    window.addEventListener("scroll", clear, { passive: true });
    enabled.addEventListener("change", clear);
    return () => {
      clear(); document.removeEventListener("pointermove", move); document.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", clear); window.removeEventListener("scroll", clear); enabled.removeEventListener("change", clear);
    };
  }, []);
}
