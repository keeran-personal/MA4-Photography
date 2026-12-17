import { useState } from "react";
import { SERVICES, PAGES, SLOT_BY_KEY } from "../lib/content.js";
import MediaViewer from "./MediaViewer.jsx";
import VideoThumbnail from "../admin/VideoThumbnail.jsx";
import { itemsFor } from "../lib/media.js";

// Gallery-only detail page; the fixed service cover stays on the home page.
export default function ServicePage({ pageKey, media, status, onBook, onBroken }) {
  const page = PAGES[pageKey];
  const slot = SLOT_BY_KEY[page.slot];
  const uploads = itemsFor(media, page.slot).filter(item => !item.missing && item.url);
  const [selectedId, setSelectedId] = useState(null);
  const selected = uploads.find(item => item.id === selectedId);
  const unavailable = media[page.slot]?.failed || status === "error" || (status === "ready" && !Array.isArray(media[page.slot]?.items));
  const retry = () => window.dispatchEvent(new Event("ma4-media-changed"));

  const i=SERVICES.findIndex(s=>s.key===pageKey);
  const service=SERVICES[i];
  const next=SERVICES[(i+1)%SERVICES.length];
  return (
    <div className="collection">
      <div className="wrap collection-intro">
        <a href="/#services" className="index-line">← All services</a>
        <h1>{page.title}</h1>
        <p>{service.desc}</p>
        <button type="button" className="btn booking-text" onClick={()=>onBook()}>Book Your Event</button>
      </div>
      <div className="wrap collection-gallery">
      <div className="collection-strip"><h2>Gallery</h2><a className="line-action" href={'/services/'+next.key}>Next &nbsp; / &nbsp; {next.title} →</a></div>
      {uploads.length > 0 ? (
        <>
          <div className="igrid media-grid">
            {uploads.map((m, i) => (
              <button key={m.id} type="button" className={`media-tile${m.type === "video" ? " video" : ""} rv`} style={{ "--d": `${(i % 6) * 0.05}s` }} onClick={() => setSelectedId(m.id)} aria-label={`Open ${m.name || slot.label}`}>
                {m.type === "video" ? <><VideoThumbnail item={m} /><span className="tile-play" aria-hidden="true">▶</span></> : <img loading="lazy" src={m.url} alt={`${slot.label} photo`} onError={() => onBroken(m.id)} />}
              </button>
            ))}
          </div>
        </>
      ) : status === "loading" ? (
        <p className="page-empty" role="status">Loading gallery…</p>
      ) : unavailable ? (
        <div className="page-empty" role="status">
          <p>Couldn’t load the gallery.</p>
          <button type="button" className="line-action" onClick={retry}>Try again</button>
        </div>
      ) : (
        <p className="page-empty rv">{page.emptyText}</p>
      )}

      {selected && <MediaViewer item={selected} onStep={uploads.length>1 ? delta=>{
        const index=uploads.findIndex(m=>m.id===selected.id);
        setSelectedId(uploads[(index+delta+uploads.length)%uploads.length].id);
      }:undefined} onClose={() => setSelectedId(null)} />}
      </div>
    </div>
  );
}
