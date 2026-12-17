import { useCallback, useEffect, useState } from "react";
import "../styles/admin.css";
import { useCinemaMotion } from "../lib/cinema.js";
import { useReveal } from "../lib/hooks.js";
import { api, watchCloud } from "../lib/api.js";
import { LOGO } from "../lib/format.js";
import { SLOTS, SLOT_BY_KEY } from "../lib/content.js";
import CategoryPage from "./CategoryPage.jsx";
import CategoryRow from "./CategoryRow.jsx";
import PasskeyField from "./PasskeyField.jsx";
import PasskeyForm from "./PasskeyForm.jsx";
import ReviewManager from "./ReviewManager.jsx";

const SESSION_ENDED = "Your session has ended. Please log in again.";

/* The category named in the address (#outdoor, #wedding...), or null for the list of all five */
const categoryFromHash = () => {
  const key = window.location.hash.slice(1);
  return SLOT_BY_KEY[key] ? key : null;
};

/* The admin panel: log in with the passkey, then open a category to add or delete its photos and videos */
export default function AdminApp() {
  useCinemaMotion();
  useReveal();
  const [view, setView] = useState("loading"); // loading | login | dashboard
  const [usingDefault, setUsingDefault] = useState(false);
  const [usage, setUsage] = useState(null);
  const [media, setMedia] = useState(null); // the admin listing, once loaded
  const [passkey, setPasskey] = useState("");
  const [loginNote, setLoginNote] = useState("");
  const [dashNote, setDashNote] = useState("");
  const [checking, setChecking] = useState(false);
  const [openKey, setOpenKey] = useState(categoryFromHash);

  /* The address decides which category is open, so the browser's Back button and bookmarks work */
  useEffect(() => {
    const onHash = () => {
      setOpenKey(categoryFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.title = "Admin Panel · MA4 Photography";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => {
      robots.remove();
      document.title = "MA4 Photography";
    };
  }, []);

  /* Any session-ended answer from the cloud API sends the owner back to the login screen */
  const endSession = useCallback(() => {
    setMedia(null);
    setView("login");
    setLoginNote(SESSION_ENDED);
  }, []);

  const loadMedia = useCallback(async () => {
    try {
      setMedia(await api("/api/admin/media"));
      setDashNote("");
    } catch (err) {
      if (err.status === 401) endSession();
      else setDashNote(err.message);
    }
  }, [endSession]);

  /* On opening the page: is the owner already logged in? */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await api("/api/admin/session");
        if (cancelled) return;
        setUsingDefault(session.usingDefault);
        if (session.authed) {
          setView("dashboard");
          loadMedia();
        } else {
          setView("login");
        }
      } catch (err) {
        if (cancelled) return;
        setView("login");
        setLoginNote(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadMedia]);

  useEffect(() => {
    if (view !== 'dashboard') return;
    return watchCloud(loadMedia, 'ma4-media-changed');
  }, [view, loadMedia]);
  useEffect(() => {
    if (view !== 'dashboard') return;
    let active = true;
    const refresh = async () => { if (document.hidden) return; try { const result = await api('/api/admin/usage'); if(active) setUsage(result); } catch { if(active) setUsage(null); } };
    refresh(); const timer = setInterval(refresh,30000); window.addEventListener('ma4-media-changed',refresh);
    return () => { active=false;clearInterval(timer);window.removeEventListener('ma4-media-changed',refresh); };
  }, [view]);

  async function login(e) {
    e.preventDefault();
    if (!passkey) {
      setLoginNote("Enter the passkey.");
      return;
    }
    setChecking(true);
    setLoginNote("Checking…");
    try {
      await api("/api/admin/login", { method: "POST", json: { passkey } });
      setPasskey("");
      setLoginNote("");
      const session = await api("/api/admin/session");
      setUsingDefault(session.usingDefault);
      setView("dashboard");
      await loadMedia();
    } catch (err) {
      setLoginNote(err.message);
    } finally {
      setChecking(false);
    }
  }

  async function logout() {
    try {
      await api("/api/admin/logout", { method: "POST" });
    } catch {
      setDashNote("Unable to confirm logout. Please retry.");
      return;
    }
    setMedia(null);
    setView("login");
    setLoginNote("You have logged out.");
  }

  const openSlot = openKey ? SLOT_BY_KEY[openKey] : null;
  const itemsOf = (slot) => (media ? media[slot.key]?.items ?? [] : null);

  return (
    <div className="adm" data-screen={view}>
      <header className="adm-bar">
        <a className="adm-brand" href="/">
          <span className="adm-logo">
            <img src={LOGO} alt="" />
          </span>
          <span>
            MA4 <span className="pk">Studio</span>
          </span>
        </a>
        <div className="adm-bar-r">
          <a className="adm-link" href="/" target="_blank" rel="noopener">
            View website →
          </a>
          {view === "dashboard" && (
            <button className="btn lt adm-small" type="button" onClick={logout}>
              Log out
            </button>
          )}
        </div>
      </header>

      <main className="adm-main">
        {view === "login" && (
          <div className="access">
          <section className="login-card rv" aria-labelledby="loginTitle">
            <span className="index-line">Admin panel</span>
            <h1 id="loginTitle">
              Studio <span className="pk">access</span>
            </h1>
            <p className="adm-lead">Secure cloud gallery manager. Enter your passkey to manage galleries and reviews across all devices.</p>
            <form className="adm-form" onSubmit={login}>
              <label className="sr-only" htmlFor="passkey">
                Passkey
              </label>
              <PasskeyField
                id="passkey"
                placeholder="Passkey"
                autoComplete="current-password"
                required
                value={passkey}
                onChange={setPasskey}
              />
              <button className="btn" type="submit" disabled={checking}>
                Unlock studio →
              </button>
              <p className="note" role="status" aria-live="polite">
                {loginNote}
              </p>
            </form>
          </section></div>
        )}

        {view === "dashboard" && usage && <section className="pass-card" aria-label="Cloud storage usage" style={{marginBottom:16}}>
          <span className="tag">BACKBLAZE B2 STORAGE</span>
          <p><b>{(usage.used / 1e9).toFixed(3)} GB</b> / 9.5 GB configured upload limit</p>
          <progress style={{width:'100%',accentColor:usage.used>=usage.warning?'#d32f2f':'#e0ac00'}} max={usage.limit} value={Math.min(usage.used,usage.limit)} />
          {usage.used >= usage.warning && <p role="alert" style={{color:'#c62828'}}>Storage is nearly full. New uploads stop when the 9.5 GB limit would be exceeded.</p>}
        </section>}
        {view === "dashboard" && openSlot && (
          <CategoryPage
            key={openSlot.key}
            slot={openSlot}
            items={itemsOf(openSlot)}
            onChanged={loadMedia}
            onSessionEnded={endSession}
          />
        )}

        {view === "dashboard" && !openSlot && (
          <div>
            <div className="adm-head rv">
              <span className="tag">MA4 / ADMIN PANEL</span>
              <h1>
                Media <span className="pk">library</span>
              </h1>
              <p className="adm-lead">Select a gallery to upload, reorder or remove photos and videos. Changes are saved in Backblaze B2 and shared across devices.</p>
            </div>

            {usingDefault && <div className="warn" role="alert">You are using the initial setup passkey. Change it at the bottom of this page.</div>}
            <p className="adm-notice" role="status" aria-live="polite">
              {dashNote}
            </p>

            <div className="cat-list" role="navigation" aria-label="Categories">
              {SLOTS.map((slot,index) => (
                <CategoryRow index={index} key={slot.key} slot={slot} items={itemsOf(slot)} />
              ))}
            </div>

            <ReviewManager onSessionEnded={endSession} />

            <section className="pass-card rv" aria-labelledby="passTitle">
              <h2 id="passTitle">
                Change <span className="pk">passkey</span>
              </h2>
              <p className="adm-lead">Use at least 12 characters. You will need the new passkey the next time you log in.</p>
              <PasskeyForm onSaved={() => setUsingDefault(false)} onSessionEnded={endSession} />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
