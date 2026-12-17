/* Keep the bundled film playable and the homepage covered even when playback fails. */
export function mountHomeVideo(view, upload, fallback) {
  const video = view.querySelector('.home-video');
  const hero = view.querySelector('.hero');
  const images = view.querySelectorAll('.hero .layer--bg img,.hero .girl__img');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let stopped = false;
  let source = upload?.type === 'video' && upload.url ? upload.url : fallback.video;
  let unavailable = false;
  const showStill = url => images.forEach(img => { img.src = url; });
  showStill(upload?.type === 'image' ? upload.url : fallback.poster);
  video.pause();
  if (upload?.type === 'image') {
    video.hidden = true;
    return () => video.pause();
  }
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  video.loop = true;
  video.preload = 'auto';
  video.poster = fallback.poster;
  video.hidden = reduce.matches;

  const sync = () => {
    if (stopped) return;
    video.hidden = unavailable || reduce.matches;
    if (visible && !document.hidden && !video.hidden) {
      video.muted = true;
      if (video.paused) video.play().catch(() => { /* Poster stays visible; retry on interaction. */ });
    } else video.pause();
  };
  const failed = () => {
    if (stopped) return;
    if (source !== fallback.video) {
      source = fallback.video;
      video.src = source;
      video.load();
      sync();
    } else {
      unavailable = true;
      sync();
    }
  };
  video.addEventListener('error', failed);
  video.addEventListener('canplay', sync);
  if (video.getAttribute('src') !== source) {
    video.src = source;
    video.load();
  }
  // Also cover a cached failure that happened before the listeners were attached.
  if (video.error) failed();
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: 0.05 });
  observer.observe(hero);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('pointerdown', sync);
  document.addEventListener('keydown', sync);
  reduce.addEventListener('change', sync);
  return () => {
    stopped = true;
    observer.disconnect();
    video.pause();
    video.removeEventListener('error', failed);
    video.removeEventListener('canplay', sync);
    document.removeEventListener('visibilitychange', sync);
    document.removeEventListener('pointerdown', sync);
    document.removeEventListener('keydown', sync);
    reduce.removeEventListener('change', sync);
  };
}
