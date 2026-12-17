import { useLayoutEffect, useRef, useState } from "react";
import { LOGO } from "../lib/format.js";
import { SERVICE_BY_KEY } from "../lib/content.js";
import "../editorial/loading.css";

export default function Loader() {
  const [phase, setPhase] = useState("running");
  const dialog = useRef(null);
  const counter = useRef(null);
  const logo = useRef(null);

  const done = phase === "done";
  useLayoutEffect(() => {
    if (done) return;
    const screen = dialog.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    screen.showModal();
    let frame, exitTimer, removeTimer, finished = false;
    function close() {
      screen.close();
      setPhase("done");
    }
    function display(value) {
      screen.style.setProperty("--loaded", value / 100);
      counter.current.textContent = String(value);
      counter.current.setAttribute("aria-valuenow", String(value));
    }
    function complete() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      display(100);
      exitTimer = setTimeout(() => {
        setPhase("leaving");
        removeTimer = setTimeout(close, reduced ? 0 : 470);
      }, reduced ? 60 : 230);
    }

    // A timed intro, with the final few percent reserved for the first images.
    const portrait = new Image();
    const key = location.pathname.match(/^\/services\/([^/]+)/)?.[1] || location.hash.slice(1);
    portrait.src = SERVICE_BY_KEY[key]?.photo || SERVICE_BY_KEY.wedding.photo;
    let ready = false;
    Promise.allSettled([logo.current.decode(), portrait.decode()]).then(() => { ready = true; });
    let start;
    function tick(now) {
      if (start === undefined) start = now + (reduced ? 0 : 140);
      const elapsed = Math.max(0, now - start);
      const t = Math.min(1, elapsed / (reduced ? 100 : 1950));
      if (t === 1 && ready) return complete();
      display(Math.min(ready ? 99 : 96, Math.floor(100 * (1 - (1-t)**1.32))));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    const deadline = setTimeout(complete, reduced ? 300 : 3500);
    function skip() {
      clearTimeout(deadline);
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
      cancelAnimationFrame(frame);
      close();
    }
    screen.addEventListener("cancel", skip);
    window.addEventListener("hashchange", skip);
    return () => {
      screen.removeEventListener("cancel", skip);
      window.removeEventListener("hashchange", skip);
      clearTimeout(deadline);
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
      cancelAnimationFrame(frame);
      screen.close();
    };
  }, [done]);

  if (phase === "done") return null;
  return <dialog className="ma4-opening" data-phase={phase} ref={dialog} aria-label="Loading MA4 Photography">
    <div className="opening-content">
      <div className="opening-lens">
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <circle className="opening-ticks" cx="80" cy="80" r="76" stroke="#111" strokeWidth="2" pathLength="100" strokeDasharray="1 4"/>
          <circle className="opening-ring" cx="80" cy="80" r="68" stroke="#e5e5e5" strokeWidth="3"/>
          <circle className="opening-arc" cx="80" cy="80" r="68" stroke="#ffcf00" strokeWidth="4" strokeLinecap="round" pathLength="1" strokeDasharray="1"/>
        </svg>
        <img ref={logo} src={LOGO} fetchPriority="high" alt="MA4 Photography logo" />
      </div>
      <div className="opening-title"><strong>MA4</strong> Photography</div>
      <p className="opening-caption">Capturing Moments , Creating Memories</p>
      <div className="opening-meter">
        <div className="opening-track"><i/></div>
        <div><span ref={counter} role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">0</span>%</div>
      </div>
    </div>
  </dialog>;
}
