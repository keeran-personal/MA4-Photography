/* =========================================================
   WEBSITE CONTENT
   Packages, prices and service descriptions are edited here.
   Service card photos are fixed; gallery uploads come from the admin panel.
   ========================================================= */
import { pic } from "./format.js";



/* Home page service cards. `key` is the service page the card opens, `slot` is the admin upload slot.
   `photo` is the permanent cover picture (public/img/Our Services).
   `focus` is the part of that picture kept in view when the card crops it to its 4:3 shape. */
export const SERVICES = [
  { key: "outdoor", title: "Outdoor", desc: "Natural light portraits in beautiful outdoor settings.", icon: "🌿", slot: "outdoor", photo: pic("Our Services/Outdoor.jpeg"), focus: "center 25%" },
  { key: "wedding", title: "Wedding", desc: "Wedding moments, captured with care.", icon: "💍", slot: "wedding", photo: pic("Our Services/Wedding.jpeg"), focus: "center 22%" },
  { key: "babyshower", title: "Baby Shower", desc: "Joyful, heartfelt moments from the celebration.", icon: "🍼", slot: "babyshower", photo: pic("Our Services/Baby Shower.jpeg"), focus: "center 40%" },
  { key: "model", title: "Model", desc: "Polished poses and portfolio-ready shots.", icon: "👗", slot: "model", photo: pic("Our Services/Model.jpeg"), focus: "center 22%" },
  { key: "candidvideo", title: "Candid Video", desc: "Natural, unposed moments on video.", icon: "🎥", slot: "candidvideo", photo: pic("Our Services/Candid Video.jpeg"), focus: "center 50%" },
];
export const SERVICE_BY_KEY = Object.fromEntries(SERVICES.map((s) => [s.key, s]));

/* Admin upload slots, in display order. `card` is the display name of the gallery. */
export const SLOTS = [
  { key: "hero", label: "Hero image & video", type: "mixed", icon: "🎬", card: "Home background" },
  { key: "outdoor", label: "Outdoor", type: "image", icon: "🌿", card: "Outdoor" },
  { key: "wedding", label: "Wedding", type: "image", icon: "💍", card: "Wedding" },
  { key: "babyshower", label: "Baby shower", type: "image", icon: "🍼", card: "Baby Shower" },
  { key: "model", label: "Model", type: "image", icon: "👗", card: "Model" },
  { key: "candidvideo", label: "Candid video", type: "video", icon: "🎥", card: "Candid Video" },
];
export const SLOT_BY_KEY = Object.fromEntries(SLOTS.map((s) => [s.key, s]));

/* Packages and prices. `deliver` and `extras` are [icon, text] pairs shown on each card. */
export const PACKAGES = [
  {
    key: "silver",
    name: "Silver",
    photo: pic("Our Packeges/Silver.jpeg"),
    medal: "🥈",
    price: 40000,
    summary: "Traditional photo and video coverage",
    deliver: [
      ["📸", "Traditional photos"],
      ["🎥", "Traditional videos"],
      ["💍", "Pre Wedding"],
    ],
    extras: [
      ["📖", "Album 12×36"],
      ["🖼️", "Frames ×2"],
      ["📅", "Calendars ×2"],
    ],
  },
  {
    key: "gold",
    name: "Gold",
    photo: pic("Our Packeges/Gold.jpeg"),
    medal: "🎖️",
    price: 55000,
    summary: "Traditional coverage plus candid photos",
    deliver: [
      ["📸", "Traditional photos"],
      ["🎥", "Traditional videos"],
      ["💍", "Pre Wedding"],
      ["📷", "Candid photos"],
    ],
    extras: [
      ["📖", "Album 12×36"],
      ["🖼️", "Frames ×2"],
      ["📅", "Calendars ×2"],
    ],
  },
  {
    key: "platinum",
    name: "Platinum",
    photo: pic("Our Packeges/Platinum.jpeg"),
    medal: "🥉",
    price: 116000,
    summary: "Traditional and candid photos and videos",
    deliver: [
      ["📸", "Traditional photos"],
      ["🎥", "Traditional videos"],
      ["💍", "Pre Wedding"],
      ["📷", "Candid photos"],
      ["📹", "Candid videos"],
    ],
    extras: [
      ["📖", "Album 12×36"],
      ["📖", "Album 24×15"],
      ["🖼️", "Frames ×2"],
      ["📅", "Calendars ×2"],
    ],
  },
  {
    key: "premium",
    name: "Premium",
    photo: pic("Our Packeges/Premium.jpeg"),
    medal: "🥇",
    price: 136000,
    summary: "Everything in Platinum, plus drone coverage",
    deliver: [
      ["📸", "Traditional photos"],
      ["🎥", "Traditional videos"],
      ["💍", "Pre Wedding"],
      ["📷", "Candid photos"],
      ["📹", "Candid videos"],
      ["🚁", "Drone"],
    ],
    extras: [
      ["📖", "Album 12×36"],
      ["📖", "Album 24×15"],
      ["🖼️", "Frames ×2"],
      ["📅", "Calendars ×2"],
    ],
  },
];

/* Optional seed reviews as { name, text, rating }. Empty, so the page starts with none. */
export const REVIEWS = [];

/* Service pages. `groups` can hold extra look cards later: { icon, title, items: [{ name, img }] }. */
export const PAGES = {
  outdoor: { title: "Outdoor", sub: "Outdoor photo sessions", slot: "outdoor", emptyText: "Outdoor photos will appear here soon.", groups: [] },
  wedding: { title: "Wedding", sub: "Wedding photo coverage", slot: "wedding", emptyText: "Wedding photos will appear here soon.", groups: [] },
  babyshower: { title: "Baby Shower", sub: "Baby shower photo coverage", slot: "babyshower", emptyText: "Baby shower photos will appear here soon.", groups: [] },
  model: { title: "Model", sub: "Model photo shoots", slot: "model", emptyText: "Model photos will appear here soon.", groups: [] },
  candidvideo: { title: "Candid Video", sub: "Natural, unposed moments on video", slot: "candidvideo", emptyText: "Video samples will appear here soon.", groups: [] },
};

export const PACKAGE_PHOTOS = PACKAGES.map(pkg => pkg.photo);
