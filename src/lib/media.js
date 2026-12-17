import { useCallback, useEffect, useMemo, useState } from "react";
import { readMedia, watchCloud } from "./api.js";

/* Shared cloud gallery; retain last good result on transient failures. */
export function useMedia() {
  const [data, setData] = useState({});
  const [status, setStatus] = useState("loading");
  const [broken, setBroken] = useState(() => new Set());
  useEffect(() => {
    let active = true;
    const stop = watchCloud(async () => {
      try {
        const result = await readMedia();
        if (!active) return;
        setData(result);
        setStatus("ready");
        setBroken(new Set());
      } catch {
        if (active) setStatus("error");
      }
    }, 'ma4-media-changed');
    return () => { active = false; stop(); };
  }, []);

  const markBroken = useCallback((id) => {
    setBroken((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  const media = useMemo(() => {
    if (broken.size === 0) return data;
    const out = {};
    for (const [key, cat] of Object.entries(data)) {
      const items = (cat.items ?? []).filter((item) => !broken.has(item.id));
      out[key] = { ...cat, items, failed: items.length < (cat.items?.length ?? 0) };
    }
    return out;
  }, [data, broken]);

  return { media, status, markBroken };
}

export const itemsFor = (media, key) => (media[key] && Array.isArray(media[key].items) ? media[key].items : []);
