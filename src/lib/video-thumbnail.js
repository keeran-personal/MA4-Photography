/* Seek slightly into the clip to avoid the initial black frame where possible.
   The video stays paused; no file conversion or mutation is performed. */
export function seekThumbnailFrame(video) {
  const duration = video.duration;
  if (Number.isFinite(duration) && duration > 0) {
    try { video.currentTime = Math.min(1, duration / 4); } catch { /* retain the first decoded frame */ }
  }
}
