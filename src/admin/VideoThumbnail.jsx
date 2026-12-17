import { useState } from "react";
import { seekThumbnailFrame } from "../lib/video-thumbnail.js";

/* Show a paused frame from the uploaded file, never a stock poster or autoplay. */
export default function VideoThumbnail({ item }) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span className="video-thumb-error" title={item.name}>Preview unavailable</span>
  ) : (
    <video
      src={item.url}
      aria-label={`Video thumbnail: ${item.name || "uploaded video"}`}
      muted
      playsInline
      preload="metadata"
      onLoadedMetadata={(event) => seekThumbnailFrame(event.currentTarget)}
      onError={() => setFailed(true)}
    />
  );
}
