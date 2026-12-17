import { SERVICE_BY_KEY } from "../lib/content.js";
import { plural } from "../lib/format.js";
import VideoThumbnail from "./VideoThumbnail.jsx";

const MAX_PREVIEW = 4;

/* One category on the dashboard. The whole row is a link to that category's own page. */
export default function CategoryRow({ slot, items, index }) {
  const isVideo = slot.type === "video";
  const isMixed = slot.type === "mixed";
  const shown = (items ?? []).filter((item) => !item.missing);
  const count = items === null ? "Loading…" : plural(items.length, isMixed ? ["file", "files"] : isVideo ? ["video", "videos"] : ["photo", "photos"]);

  return (
    <a className="cat-row rv" href={`#${slot.key}`}>
      {slot.key !== "hero" && <img className="category-cover" src={SERVICE_BY_KEY[slot.key]?.photo} alt=""/>}
      <span className="category-index">0{index+1} / 06</span>
      <span className="cat-row-title">
        <h2>{slot.label}</h2>
        <span className="cat-row-count">
          {count}
        </span>
      </span>
      <span className="cat-go">Open →</span>

      {items !== null && (
        <span className="cat-prev" aria-hidden="true">
          {shown.length === 0 && <span className="cat-none">No uploads</span>}
          {shown.slice(0, MAX_PREVIEW).map((item) =>
            item.type === "video" ? (
              <span className="cat-chip vid" key={item.id}>
                <VideoThumbnail item={item} />
              </span>
            ) : (
              <span className="cat-chip" key={item.id}>
                <img src={item.url} alt="" loading="lazy" />
              </span>
            )
          )}
          {shown.length > MAX_PREVIEW && <span className="cat-more">+{shown.length - MAX_PREVIEW}</span>}
        </span>
      )}
    </a>
  );
}
