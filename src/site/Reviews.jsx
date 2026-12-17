import ReviewFeed from "./ReviewFeed.jsx";
import { useEffect, useState } from "react";
import { api, readReviews, watchCloud, notifyReviewsChanged } from "../lib/api.js";
const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];
function Stars({ n }) { return <>{"★".repeat(n)}<i className="off">{"★".repeat(5-n)}</i></>; }
function ReviewCard({ review }) {
  return <article className="rc review-card">
    <div className="review-author"><span className="review-avatar" aria-hidden="true">{review.name.slice(0,1).toUpperCase()}</span><b>{review.name}</b><span className="review-quote" aria-hidden="true">“</span></div>
    <div className="stars" role="img" aria-label={`${review.rating} out of 5 stars`}><Stars n={review.rating} /></div>
    <p>{review.text}</p>
  </article>;
}
export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const [posting, setPosting] = useState(false);
  useEffect(() => {
    let active = true;
    const stop = watchCloud(async () => { try { const next = await readReviews(); if (active) setReviews(next); } catch { /* retain last good snapshot */ } }, 'ma4-reviews-changed');
    return () => { active = false; stop(); };
  }, []);
  const avg = reviews.length ? reviews.reduce((sum,r) => sum+r.rating, 0)/reviews.length : 0;
  const [posted,setPosted] = useState(null);
  async function post(e) {
    e.preventDefault(); if (posting) return;
    if (!name.trim() || !message.trim() || !rating) { setNote("Enter your name, choose stars and write a message."); return; }
    setPosting(true); setNote("Posting…");
    try {
      const review = await api('/api/reviews', {method:'POST',json:{name,text:message,rating}});
      setPosted(review.id);
      setReviews(prev => [review,...prev.filter(r => r.id !== review.id)]); setName(""); setMessage(""); setRating(0); setNote("Thank you for your valuable feedback!"); notifyReviewsChanged();
    } catch (err) { setNote(err.message); } finally { setPosting(false); }
  }
  return <section id="reviews"><div className="wrap rw">
    <div className="feedback-copy rv">
      <div className="feedback-cover">
      <span className="index-line">04 &nbsp; / &nbsp; MA4 Photography</span>
      <h2>Client<br/><span className="pk">Feedback</span></h2></div>
      <div className="score"><b>{reviews.length ? avg.toFixed(1) : "—"}</b><span className="stars"><Stars n={Math.round(avg)} /></span><span className="review-count">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span></div>
      <ReviewFeed reviews={reviews} posted={posted} renderCard={r=><ReviewCard key={r.id} review={r}/>}>
        <div className="rc empty-review"><h3>Be the first to review</h3><p>What do you remember most about your shoot?</p></div>
      </ReviewFeed>
    </div>
    <form className="fbox review-form rv" style={{"--d":".15s"}} onSubmit={post}>
      <img className="review-google" src="/img/google-g.svg" alt="Google logo" />
      <span className="index-line">Write a review</span><h3>Share your <em>experience</em></h3>
      <label htmlFor="review-name">Name</label><input id="review-name" className="inp" required placeholder="Your name" maxLength={40} value={name} onChange={e=>setName(e.target.value)}/>
      <label id="review-rating-label">Choose your rating</label>
      <div className="review-rating-picker">
        <div className="rate" role="group" aria-labelledby="review-rating-label">{[1,2,3,4,5].map(v=><button key={v} type="button" className={v<=rating?"on":undefined} aria-label={`${v} ${v===1?"star":"stars"} — ${RATING_LABELS[v]}`} aria-pressed={v===rating} onClick={()=>setRating(v)}><span key={v===rating?`selected-${rating}`:"star"} className={v===rating?"rating-star-pop":undefined}>★</span></button>)}</div>
        <div className="rating-feedback" role="status" aria-live="polite" aria-atomic="true">{rating>0 && <span key={rating} className={`rating-word rating-${rating}`}>{RATING_LABELS[rating]}</span>}</div>
      </div>
      <label htmlFor="review-message">Message</label><textarea id="review-message" className="inp" rows={4} required placeholder="Tell us about your shoot…" maxLength={400} value={message} onChange={e=>setMessage(e.target.value)}/>
      <button className="btn" type="submit" disabled={posting}>{posting ? "Posting…" : "Post Review →"}</button><p className="note" role="status">{note}</p>
    </form>
  </div></section>;
}
