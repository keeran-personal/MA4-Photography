import { useCallback, useEffect, useState } from "react";
import { api, watchCloud, notifyReviewsChanged } from "../lib/api.js";


export default function ReviewManager({ onSessionEnded }) {
  const [reviews, setReviews] = useState(null);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const load = useCallback(async () => {
    try { setReviews(await api("/api/admin/reviews")); }
    catch (err) {
      if (err.status === 401) onSessionEnded();
      else setNote(err.message);
    }
  }, [onSessionEnded]);
  useEffect(() => watchCloud(load, 'ma4-reviews-changed'), [load]);
  async function remove(review) {
    if (!window.confirm(`Delete the review by ${review.name}? This cannot be undone.`)) return;
    setPending(true);
    setNote("");
    try {
      setReviews(await api("/api/admin/reviews", { method: "DELETE", json: { review } }));
      setNote("Review deleted successfully."); notifyReviewsChanged();
    } catch (err) {
      if (err.status === 401) onSessionEnded();
      else { setNote(err.message); load(); }
    } finally { setPending(false); }
  }
  return (
    <section className="pass-card rv adm-review-manager" aria-labelledby="reviewManagerTitle">
      <span className="tag">CLIENT FEEDBACK ✦</span>
      <h2 id="reviewManagerTitle">Manage <span className="pk">Reviews</span></h2>
      <p className="adm-lead">View and delete reviews shared across all devices.</p>
      <div className="adm-review-toolbar">
        <b>{reviews === null ? "Loading reviews…" : `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`}</b>
        <button className="btn lt adm-small" type="button" onClick={load} disabled={pending}>Refresh</button>
      </div>
      {reviews?.length === 0 && <p className="adm-review-empty">No client reviews yet.</p>}
      <div className="adm-review-list">
        {reviews?.map((r, i) => (
          <article className="adm-review-item" key={r.id || i}>
            <div className="adm-review-copy">
              <b>{r.name}</b>
              <div className="adm-review-stars" aria-label={`${r.rating} out of 5 stars`} role="img">{"★".repeat(r.rating)}<span>{"★".repeat(5-r.rating)}</span></div>
              <p>{r.text}</p>
            </div>
            <button className="adm-review-delete" type="button" disabled={pending} onClick={() => remove(r)} aria-label={`Delete review by ${r.name}`}>Delete Review</button>
          </article>
        ))}
      </div>
      <p className="note" role="status" aria-live="polite">{note}</p>
    </section>
  );
}
