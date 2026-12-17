import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "../editorial/review-feed.css";

const motion = "(prefers-reduced-motion: reduce)";

export default function ReviewFeed({reviews, posted, renderCard, children}) {
  const box = useRef(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia(motion).matches);
  const newest = reviews[0]?.id;
  const loop = reviews.length >= 2 && !reduced;

  useEffect(() => {
    const query = matchMedia(motion);
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    if (box.current) box.current.scrollTop = 0;
  }, [newest]);

  useEffect(() => {
    if (!posted || !box.current) return;
    const el = box.current;
    const card = el.querySelector(".review-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) {
      el.scrollIntoView({block:"center",behavior:matchMedia(motion).matches?"instant":"smooth"});
    }
    card.classList.add("just-posted");
    const timer = setTimeout(() => card.classList.remove("just-posted"), 3200);
    return () => clearTimeout(timer);
  }, [posted]);

  useEffect(() => {
    if (!loop || paused) return;
    const el = box.current;
    const half = el.firstElementChild;
    let frame, previous, position = el.scrollTop;
    let visible = false, touched = false, hovering = false;
    let resumeAt = performance.now() + 3000;
    function stop() {
      cancelAnimationFrame(frame);
      frame = null;
      previous = null;
    }
    function tick(time) {
      if (previous && time > resumeAt) {
        const height = half.offsetHeight;
        if (height && el.scrollHeight - el.clientHeight >= height - 1) {
          // Keep fractional pixels so the speed stays consistent across displays.
          position = (position + Math.min(64,time-previous)*0.021) % height;
          el.scrollTop = position;
        }
      } else position = el.scrollTop;
      previous = time;
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      stop();
      if (visible && !document.hidden && !hovering && !touched && !el.matches(":focus-visible")) {
        position = el.scrollTop;
        frame = requestAnimationFrame(tick);
      }
    }
    function enter(e) { if (e.pointerType==="mouse") {hovering=true;sync();} }
    function leave() { hovering=false;sync(); }
    function touch() { touched=true;stop(); }
    function wheel() { resumeAt=performance.now()+3000;position=el.scrollTop; }
    function release() { touched=false;resumeAt=performance.now()+3000;sync(); }
    const observer = new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;sync();});
    observer.observe(el);
    const events = {pointerenter:enter,pointerleave:leave,touchstart:touch,touchend:release,
      touchcancel:release,wheel,focus:stop,blur:sync};
    for (const [name,fn] of Object.entries(events)) el.addEventListener(name,fn,{passive:true});
    document.addEventListener("visibilitychange",sync);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange",sync);
      for (const [name,fn] of Object.entries(events)) el.removeEventListener(name,fn);
    };
  }, [loop,paused,newest,reviews.length]);

  if (!reviews.length) return children;
  return <div className="review-feed">
    <div className="feed-heading"><span>CLIENT REVIEWS</span><span className="feed-mode">{loop ? (paused ? "Paused" : "Auto scroll") : `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`}</span></div>
    {loop && <button type="button" className="feed-toggle" aria-label={paused?"Resume review scrolling":"Pause review scrolling"}
      onClick={()=>setPaused(value=>!value)}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={paused?"M3 1 L15 8 L3 15Z":"M3 2h3v12H3zM10 2h3v12h-3z"}/>
      </svg>
    </button>}
    <div ref={box} role="region" aria-label="Client reviews" tabIndex={loop?0:undefined} className={loop?"feed-window moving":"feed-window"}>
      <div className="review-half">{reviews.map(renderCard)}</div>
      {loop && <div className="review-half" aria-hidden="true">{reviews.map(renderCard)}</div>}
    </div>
  </div>;
}
