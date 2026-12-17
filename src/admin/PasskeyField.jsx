import { useState } from "react";

/* A passkey box with an eye button. While the passkey is hidden the eye has a slash through it. Pressing the eye
   shows the passkey: the slash slides away and the eye opens with a quick blink. Pressing again hides it. */
export default function PasskeyField({ id, placeholder, autoComplete, required, minLength, value, onChange }) {
  const [shown, setShown] = useState(false);
  const label = shown ? "Hide passkey" : "Show passkey";

  return (
    <div className="pw">
      <input
        id={id}
        className="inp"
        type={shown ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" className={`pw-eye${shown ? " is-shown" : ""}`} aria-label={label} title={label} onClick={() => setShown((s) => !s)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle className="pw-eye-iris" cx="12" cy="12" r="3" />
          <path className="pw-eye-slash" pathLength="1" d="M3 3l18 18" />
        </svg>
      </button>
    </div>
  );
}
