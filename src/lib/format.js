import { WA_NUMBER } from "./settings.js";

/* Every photo lives in public/img. encodeURI handles the spaces in folder names. */
export const pic = (path) => "/img/" + encodeURI(path);

/* The logo as a square picture, so it fits the round logo spots (header, footer, loading screen, admin) */
export const LOGO = pic("Logo-square.jpg");

export const waLink = (text = "Hi, I would like to book an event.") =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

export const validPhone = (value) => /^\+?[\d\s]{10,}$/.test(value);

/* Indian digit grouping, so 136000 is shown as 1,36,000 */
export const money = (amount) => `Rs. ${amount.toLocaleString("en-IN")}/-`;

export const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;

export const fmtDate = (value) =>
  new Date(`${value}T00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const fmtTime = (value) => {
  const [h, m] = value.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
};

/* The date picker cannot go back before today (local time) */
export const todayIso = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
