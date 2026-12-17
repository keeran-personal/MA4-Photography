import { useEffect, useRef, useState } from "react";
import { WA_NUMBER } from "../lib/settings.js";
import { CallIcon } from "./Icons.jsx";

const RING = 2 * Math.PI * 24; // circumference of the progress ring (radius 24)

/* Back to top (its ring fills as the page is read) and the WhatsApp button, fixed on the right */
export default function FloatingButtons() {
  const [show, setShow] = useState(false);
  const bar = useRef(null);

  useEffect(() => {
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
      setShow(window.scrollY > 400);
      if (bar.current) {
        bar.current.style.strokeDasharray = RING;
        bar.current.style.strokeDashoffset = RING * (1 - progress);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="fab-contact">
      <button
        className={`to-top${show ? " show" : ""}`}
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <svg className="tt-ring" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" className="tt-track" />
          <circle cx="26" cy="26" r="24" className="tt-bar" ref={bar} />
        </svg>
        <svg className="tt-arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <a className="fab fab-wa" href={`tel:+${WA_NUMBER}`} aria-label="Call MA4 Photography">
        <span className="fab-label" aria-hidden="true">
          Call
        </span>
        <CallIcon />
      </a>
    </div>
  );
}
