import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { validPhone, waLink } from "../lib/format.js";
import { useBookDialog } from "../lib/hooks.js";
import { WhatsAppIcon } from "./Icons.jsx";

export function Social() {
  return (
    <section id="social">
      <div className="wrap soc rv">
        <div className="social-portraits" aria-hidden="true"><div className="social-ring"><img src="/img/Team.jpeg" alt="" loading="lazy"/></div></div>
        <div className="social-copy">
        <span className="tag">05 &nbsp; / &nbsp; Follow on social media</span>
        <h2>
          Follow <span className="pk">MA4</span>
        </h2>
        <div className="socials">
          <a className="sb ig" href="https://www.instagram.com/ma4_photography?bqrl=ZDkxbHRxeTZ2NHV4&utm_source=qr" target="_blank" rel="noopener">
            <svg>
              <use href="#i-ig" />
            </svg>
            Instagram
          </a>
          <a className="sb wa" href={waLink()} target="_blank" rel="noopener">
            <WhatsAppIcon />
            WhatsApp
          </a>
        </div>
      </div>
        </div>
    </section>
  );
}

/* Thank-you alert shown to the client after the contact form is sent. It opens and shuts like a book,
   like the booking window. The message is also sent to WhatsApp, so the link here reopens it if needed. */
function ThanksDialog({ link, onClose }) {
  const { closing, close } = useBookDialog(onClose);

  /* The page behind the alert does not scroll while it is open */
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return createPortal(
    <div
      className={`book-modal${closing ? " closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="thanksTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={`book-panel${closing ? " closing" : ""}`}>
        <button className="book-close" type="button" aria-label="Close" onClick={close}>
          ×
        </button>
        <div className="book-page bk-done" role="alert">
          <span className="bk-check" aria-hidden="true">
            ✓
          </span>
          <h3 id="thanksTitle">
            Thanks For Contact <span className="pk">MA4 Photography</span>
          </h3>
          <p>Your message is ready in WhatsApp.</p>
          <p className="bk-hint">Tap Send there and we will get back to you soon.</p>
          <div className="bk-acts">
            <a className="btn" href={link} target="_blank" rel="noopener">
              Open WhatsApp
            </a>
            <button className="btn lt" type="button" onClick={close}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function Contact() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [thanks, setThanks] = useState(null); // { link } while the thank-you alert is open

  function send(e) {
    e.preventDefault();
    const who = name.trim();
    const number = phone.trim();
    const text = message.trim();
    if (!who || !text || !validPhone(number)) {
      setNote("Please enter your name, a valid phone number and a message.");
      return;
    }
    const link = waLink(`Hi MA4 Photography, I'm ${who}. Phone: ${number}. ${text}`);
    window.open(link, "_blank", "noopener");
    setNote("");
    setName("");
    setPhone("");
    setMessage("");
    setThanks({ link });
  }

  return (
    <section id="contact">
      <div className="wrap">
        <span className="tag rv cin-from-top">06 &nbsp; / &nbsp; Contact</span>
        <h2 className="rv cin-from-left">
          Get In <span className="pk">Touch</span>
        </h2>

        <div className="cn">
          <div className="rv">
            <p className="phone-line">
              <span aria-hidden="true">→</span> 
              <a href="tel:+917502273899">
                <b>+91 75022 73899</b>
              </a>
            </p>
            <p className="phone-line">
              <span aria-hidden="true">→</span> 
              <a href="tel:+919894413265">
                <b>+91 98944 13265</b>
              </a>
            </p>

            <div className="map-card">
              <div className="map-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                  <circle cx="12" cy="9.5" r="2.5" />
                </svg>
              </div>
              <div className="map-body">
                <h4>Visit Studio</h4>
                <p>MA4 Photography, Gandamanur, Theni</p>
                <a
                  className="map-link"
                  href="https://www.google.com/maps/@9.9207271,77.5223486,341a,30y,352.5h,121.09t/data=!3m7!1e1!3m5!1scQOxjrtXymyeCW4Etn9TXw!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D-31.08707814128188%26panoid%3DcQOxjrtXymyeCW4Etn9TXw%26yaw%3D352.4974451577861!7i16384!8i8192?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noopener"
                >
                  Get map directions{" "}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 4h6v6" />
                    <path d="M20 4l-9 9" />
                    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <form className="cbox rv" style={{ "--d": ".15s" }} onSubmit={send}>
            <h3>Send a message</h3>
            <input className="inp" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="inp" type="tel" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <textarea className="inp" rows={4} placeholder="Write your message" value={message} onChange={(e) => setMessage(e.target.value)} />
            <button className="btn" type="submit">
              Send on WhatsApp
            </button>
            <p className="note" role="status">
              {note}
            </p>
          </form>
        </div>
      </div>
      {thanks && <ThanksDialog key={thanks.link} link={thanks.link} onClose={() => setThanks(null)} />}
    </section>
  );
}
