import { useEffect, useRef } from "react";

// Native modal keeps focus inside and displays the uploaded file without re-encoding or cropping.
export default function MediaViewer({ item, onClose, onStep }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { el.close(); document.body.style.overflow = overflow; };
  }, []);
  return <dialog ref={dialog} className="media-viewer" aria-label={item.name || "Gallery media"}
    onKeyDown={e=>{if(onStep && ['ArrowRight','ArrowLeft'].includes(e.key))onStep(e.key==='ArrowRight'?1:-1)}}
    onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="media-viewer-inner">
      <button type="button" className="media-close" onClick={onClose} autoFocus aria-label="Close media">✕</button>
      {item.type === "video" ? <video src={item.url} controls autoPlay playsInline preload="metadata" /> : <img src={item.url} alt={item.name || "Gallery photo"} />}
      <div className="media-caption">{onStep && <button aria-label="Previous photograph" onClick={()=>onStep(-1)}>←</button>}{item.name}{onStep && <button aria-label="Next photograph" onClick={()=>onStep(1)}>→</button>}</div>
    </div>
  </dialog>;
}
