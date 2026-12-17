import { useState } from "react";
import { api } from "../lib/api.js";
import PasskeyField from "./PasskeyField.jsx";

/* Changes the passkey. The current passkey must be typed in first. */
export default function PasskeyForm({ onSaved, onSessionEnded }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [note, setNote] = useState("");

  async function save(e) {
    e.preventDefault();
    if (next.length < 12) {
      setNote("The new passkey needs at least 12 characters.");
      return;
    }
    if (next !== repeat) {
      setNote("The two new passkeys do not match.");
      return;
    }
    setNote("Saving…");
    try {
      await api("/api/admin/passkey", { method: "POST", json: { current, next } });
      setCurrent("");
      setNext("");
      setRepeat("");
      onSaved();
      setNote("Passkey changed. Use the new passkey the next time you log in.");
    } catch (err) {
      if (err.status === 401) onSessionEnded();
      else setNote(err.message);
    }
  }

  return (
    <form className="adm-form" onSubmit={save}>
      <PasskeyField placeholder="Current passkey" autoComplete="current-password" required value={current} onChange={setCurrent} />
      <PasskeyField placeholder="New passkey" autoComplete="new-password" minLength={12} required value={next} onChange={setNext} />
      <PasskeyField placeholder="Repeat new passkey" autoComplete="new-password" minLength={12} required value={repeat} onChange={setRepeat} />
      <button className="btn" type="submit">
        Save passkey
      </button>
      <p className="note" role="status" aria-live="polite">
        {note}
      </p>
    </form>
  );
}
