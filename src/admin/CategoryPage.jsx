import { useRef, useState } from "react";
import { api, notifyMediaChanged, uploadMedia, MAX_MEDIA_MB, saveMediaOrder } from "../lib/api.js";
import { plural } from "../lib/format.js";
import { moveItem } from "../lib/order.js";
import VideoThumbnail from "./VideoThumbnail.jsx";

const KIND = {
  image: {
    accept: "image/jpeg,image/png,image/webp",
    help: `JPG, PNG or WEBP · up to ${MAX_MEDIA_MB.image} MB each`,
    noun: ["photo", "photos"],
    addLabel: "+ Add photos",
  },
  video: {
    accept: "video/mp4,video/webm,video/quicktime",
    help: `MP4, WEBM or MOV · up to ${MAX_MEDIA_MB.video} MB each`,
    noun: ["video", "videos"],
    addLabel: "+ Add videos",
  },
};

/* One category's own page: the upload row, then its photos or videos. An empty category shows a full-page prompt. */
export default function CategoryPage({ slot, items, onChanged, onSessionEnded }) {
  const isHero = slot.key === "hero";
  const kind = isHero ? { noun: ["file", "files"], help: `${KIND.image.help} · ${KIND.video.help}` } : KIND[slot.type];
  const isVideo = slot.type === "video";
  const inputRef = useRef(null);
  const heroImageRef = useRef(null);
  const heroVideoRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [dragTarget, setDragTarget] = useState(null);
  const [dragging, setDragging] = useState(null);
  const drag = useRef(null);
  async function reorder(from, to) {
    if (!from || !to || from === to || busy) return;
    setBusy(true);
    try {
      await saveMediaOrder(slot.key, moveItem(items, from, to));
      setStatus("Order saved.");
      notifyMediaChanged(); await onChanged();
    } catch (err) { if (err.status === 401) onSessionEnded(); else setStatus(err.message); } finally { setBusy(false); }
  }
  function targetAt(e) {
    return document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-media-id]")?.dataset.mediaId;
  }
  function startDrag(e, id) {
    if (busy || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = id;
    setDragging(id);
  }
  function finishDrag(e, cancelled = false) {
    if (!drag.current) return;
    const from = drag.current;
    drag.current = null;
    setDragging(null);
    setDragTarget(null);
    if (!cancelled) reorder(from, targetAt(e));
  }

  async function addFiles(files) {
    setBusy(true);
    let added = 0;
    const problems = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        await uploadMedia(slot.key, file, (share) =>
          setStatus(`Saving ${i + 1} of ${files.length}: ${file.name} ${share === 1 ? "(saved)" : `(${Math.round(share * 100)}%)`}`)
        );
        added += 1;
      } catch (err) {
        if (err.status === 401) {
          onSessionEnded();
          return;
        }
        problems.push(`${file.name}: ${err.message}`);
      }
    }
    setBusy(false);
    setStatus(
      problems.length
        ? `${plural(added, ["file", "files"])} added. Not added: ${problems.join(" ")}`
        : `${plural(added, ["file", "files"])} added to ${slot.label}.`
    );
    if (added) notifyMediaChanged();
    onChanged();
  }

  async function remove(item) {
    if (!window.confirm("Delete this file from cloud storage? This cannot be undone.")) return;
    setStatus("Deleting…");
    try {
      await api(`/api/admin/media/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      setStatus("Deleted.");
      notifyMediaChanged();
    } catch (err) {
      if (err.status === 401) {
        onSessionEnded();
        return;
      }
      setStatus(err.message);
    }
    onChanged();
  }

  const addButton = isHero ? (
    <>
      <button className="btn adm-add" type="button" disabled={busy} onClick={() => heroImageRef.current.click()}>+ Upload hero image</button>
      <button className="btn adm-add" type="button" disabled={busy} onClick={() => heroVideoRef.current.click()}>+ Upload hero video</button>
    </>
  ) : (
    <button className="btn adm-add" type="button" disabled={busy} onClick={() => inputRef.current.click()}>
      {kind.addLabel}
    </button>
  );

  return (
    <section className="cat-page" aria-labelledby="catTitle">
      <a className="cat-back" href="#">
        ← All categories
      </a>

      <div className="cat-head rv">
        <span className="slot-ico" aria-hidden="true">
          {slot.icon}
        </span>
        <div>
          <h1 id="catTitle">
            {slot.label} <span className="pk">{isHero ? "background" : isVideo ? "clips" : "photos"}</span>
          </h1>
          <p className="slot-help">{isHero ? "The first image or video is the home background. Upload a new file or move a saved file to the first position to change it." : `Shows in the ${slot.card} gallery`}</p>
        </div>
      </div>

      {/* Upload row: the add button sits on the same left edge as the grid of files below */}
      <div className="cat-upload rv">
        <div className="cat-upload-left">
          <span className="slot-count" aria-live="polite">
            {items ? plural(items.length, kind.noun) : ""}
          </span>
          {addButton}
        </div>
        <p className="slot-note">{kind.help}</p>
        {(isHero ? [[heroImageRef, KIND.image.accept], [heroVideoRef, KIND.video.accept]] : [[inputRef, kind.accept]]).map(([ref, accept]) => (
          <input key={accept} ref={ref} type="file" hidden multiple={!isHero} accept={accept}
            onChange={(e) => {
              const files = [...e.target.files];
              e.target.value = "";
              if (files.length && !busy) addFiles(files);
            }} />
        ))}
      </div>
      <p className="slot-status" role="status" aria-live="polite">
        {status}
      </p>

      {items === null && <p className="slot-empty">Loading…</p>}

      {items !== null && items.length === 0 && (
        <div className="cat-empty rv">
          <span className="slot-ico cat-empty-ico" aria-hidden="true">
            {slot.icon}
          </span>
          <h2>
            Nothing added <span className="pk">yet</span>
          </h2>
          <p>{isHero ? "Upload an image or video to replace the bundled home background across all devices." : `Add your first ${kind.noun[0]} and it appears in the ${slot.card} gallery across all devices.`}</p>
          {addButton}
        </div>
      )}

      {items?.length > 0 && (
        <><p className="reorder-help">Drag or swipe the ⠿ handle to another tile to rearrange. Use the arrow buttons for precise moves.</p>
        <div className={`thumbs${isVideo ? " is-video" : ""}`}>
          {items.map((item, index) => (
            <figure key={item.id} data-media-id={item.id} className={`thumb${item.type === "video" ? " vid" : ""}${item.missing ? " missing" : ""}${dragging === item.id ? " dragging" : ""}${dragTarget === item.id ? " drag-target" : ""}`}>
              <button className="drag-handle" type="button" disabled={busy} aria-label={`Drag ${item.name}`} onPointerDown={e => startDrag(e, item.id)} onPointerMove={e => { if (drag.current) setDragTarget(targetAt(e)); }} onPointerUp={e => finishDrag(e)} onPointerCancel={e => finishDrag(e, true)} onLostPointerCapture={e => finishDrag(e, true)}>⠿</button>
              <div className="move-buttons">
                <button type="button" disabled={busy || index === 0} aria-label={`Move ${item.name} earlier`} onClick={() => reorder(item.id, items[index-1]?.id)}>←</button>
                <button type="button" disabled={busy || index === items.length-1} aria-label={`Move ${item.name} later`} onClick={() => reorder(item.id, items[index+1]?.id)}>→</button>
              </div>
              {isHero && index === 0 && <span className="active-hero">ACTIVE</span>}
              {item.missing ? (
                <span className="thumb-missing">File missing. Delete it, then add the {kind.noun[0]} again.</span>
              ) : item.type === "video" ? (
                <VideoThumbnail item={item} />
              ) : (
                <img src={item.url} alt="" loading="lazy" />
              )}
              <button className="thumb-del" type="button" disabled={busy} aria-label={`Delete ${item.name || kind.noun[0]}`} onClick={() => remove(item)}>
                Delete
              </button>
            </figure>
          ))}
        </div></>
      )}
    </section>
  );
}
