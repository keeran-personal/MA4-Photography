import { useLayoutEffect, useRef, useState } from "react";
import "../editorial/booking.css";
import { PACKAGES, PACKAGE_PHOTOS as portraits } from "../lib/content.js";
import { fmtDate, fmtTime, money, todayIso, validPhone, waLink } from "../lib/format.js";
import { useBookDialog } from "../lib/hooks.js";
import { EVENT_BRAND } from "../lib/settings.js";

const EMPTY = { name: "", phone: "", venue: "", date: "", time: "" };


export default function BookingModal({ start, onClose }) {
  const [step, setStep] = useState(start.pkg ? "form" : "pkgs");
  const [pkg, setPkg] = useState(start.pkg);
  const [look, setLook] = useState(start.look);
  const [form, setForm] = useState(EMPTY);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(null);
  const { closing, close } = useBookDialog(onClose);

  const modal = useRef(null);
  const heading = useRef(null);
  const [preview, setPreview] = useState(0);
  const photo = pkg ? PACKAGES.findIndex(p=>p.key===pkg.key) : preview;
  useLayoutEffect(() => {
    const el = modal.current;
    el.showModal();
    return () => el.close();
  }, []);
  useLayoutEffect(() => {
    modal.current.scrollTop = 0;
    heading.current.focus({preventScroll:true});
  }, [step]);

  const field = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const pickPackage = (p) => {
    setPkg(p);
    setNote("");
    setStep("form");
  };

  const backToPackages = () => {
    setPkg(null);
    setStep("pkgs");
  };

  const bookAnother = () => {
    setForm(EMPTY);
    setPkg(null);
    setLook(null);
    setNote("");
    setDone(null);
    setStep("pkgs");
  };

  function send(e) {
    e.preventDefault();
    const name = form.name.trim();
    const phone = form.phone.trim();
    const venue = form.venue.trim();
    const { date, time } = form;

    if (!name) return setNote("Please enter your name.");
    if (!validPhone(phone)) return setNote("Please enter a valid phone number.");
    if (venue.length < 3) return setNote("Please enter the event location.");
    if (!date || !time) return setNote("Please choose a date and time.");
    if (new Date(`${date}T${time}`) < new Date()) return setNote("Please choose a later date or time.");

    const dateText = fmtDate(date);
    const timeText = fmtTime(time);

    /* Message to the studio. WhatsApp opens with every detail filled in. */
    const studioText = [
      `*New event booking - ${EVENT_BRAND}*`,
      `Package: ${pkg.name} Package (${money(pkg.price)})`,
      ...(look ? [`Look: ${look}`] : []),
      `Client: ${name}`,
      `Phone: ${phone}`,
      `Location: ${venue}`,
      `Date: ${dateText}`,
      `Time: ${timeText}`,
    ].join("\n");

    const link = waLink(studioText);
    window.open(link, "_blank", "noopener");

    setDone({ text: `${pkg.name} Package · ${dateText} at ${timeText}`, link });
    setStep("done");
  }

  return (
    <dialog ref={modal} className="event-window" data-closing={closing}
      aria-labelledby="event-title" onCancel={e=>{e.preventDefault(); close();}}
      onClick={e=>{if(e.target===e.currentTarget)close();}}>
      <div className="event-spread">
        <div className="event-photo" aria-hidden="true">
          <img key={photo} src={portraits[photo] || portraits[0]} alt=""/>
          <span>MA4 Photography</span>
          <strong>Book your<br/><em>event</em></strong>
        </div>
        <button type="button" className="event-close" aria-label="Close booking" onClick={close}>×</button>
        <div className="event-content" key={step}>
          <div className="event-index">{step==="pkgs"?"01 / 02":step==="form"?"02 / 02":"MA4 Photography"}</div>
          <h2 id="event-title" tabIndex={-1} ref={heading}>
            {step==="pkgs" ? "Choose a package" : step==="form" ? "Event details" : "Ready to send"}
          </h2>
          {step==="pkgs" && (
            <div className="event-options">
              {look && <p>Selected look · {look}</p>}
              {PACKAGES.map((p,i)=>(
                <button key={p.key} type="button" onPointerEnter={()=>setPreview(i)}
                  onFocus={()=>setPreview(i)} onClick={()=>pickPackage(p)}>
                  <span className="event-option-label"><img src={p.photo} alt="" loading="lazy"/><span><b>{p.name}</b><small>{p.summary}</small></span></span>
                  <strong>{money(p.price)}</strong><i aria-hidden="true">→</i>
                </button>
              ))}
            </div>
          )}
          {step==="form" && pkg && (
            <form noValidate onSubmit={send}>
              <div className="event-choice">
                <strong>{pkg.name} · {money(pkg.price)}</strong>
                <button type="button" onClick={backToPackages}>Change package</button>
              </div>
              {look && <p>Selected look · {look}</p>}
              <label>Name<input placeholder="Your name" maxLength={40} autoComplete="name" value={form.name} onChange={field("name")} /></label>
              <label>Phone<input type="tel" placeholder="Phone number" autoComplete="tel" value={form.phone} onChange={field("phone")} /></label>
              <label>Location<input placeholder="Venue or area" maxLength={120} value={form.venue} onChange={field("venue")} /></label>
              <div className="event-when">
                <label>Event date<input type="date" min={todayIso()} value={form.date} onChange={field("date")} /></label>
                <label>Event time<input type="time" value={form.time} onChange={field("time")} /></label>
              </div>
              <p className="event-error" role="status">{note}</p>
              <button type="submit" className="event-send">Send booking on WhatsApp →</button>
            </form>
          )}
          {step!=="done" && <p className="event-policy">Please collect your albums within 6 months of the event.</p>}
          {step==="done" && done && (
            <div className="event-ready">
              <p>{done.text}</p>
              <p>Tap Send in WhatsApp to request your booking. The studio will confirm availability.</p>
              <a className="event-send" href={done.link} target="_blank" rel="noopener">Open WhatsApp →</a>
              <button type="button" onClick={bookAnother}>Book another event</button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
