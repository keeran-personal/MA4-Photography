import { useCallback, useEffect, useRef, useState } from "react";
import { PAGES } from "../lib/content.js";
import { useHash, useReveal } from "../lib/hooks.js";
import { useCinemaMotion } from "../lib/cinema.js";
import "../styles/cinematic.css";
import { useMedia } from "../lib/media.js";
import BookingModal from "./BookingModal.jsx";
import { Contact, Social } from "./Contact.jsx";
import FloatingButtons from "./FloatingButtons.jsx";
import Finale from "../editorial/Finale.jsx";
import Editorial from "../editorial/Editorial.jsx";
import { IconSprite } from "./Icons.jsx";

import Reviews from "./Reviews.jsx";
import ServicePage from "./ServicePage.jsx";
import CollectionHeader from "./CollectionHeader.jsx";
import "../styles/collection-navigation.css";

/* The public website. The address hash decides what shows: #outdoor, #wedding and so on open that
   service's page, while #services, #packages and the other section ids scroll to that part of the home page. */
export default function SiteApp() {
  const sectionHash = useHash();
  const pathKey = window.location.pathname.match(/^\/services\/([^/]+)\/?$/)?.[1];
  const hash = pathKey && Object.hasOwn(PAGES, pathKey) ? pathKey : sectionHash;
  const { media, status, markBroken } = useMedia();
  useReveal();
  useCinemaMotion();

  const [booking, setBooking] = useState(null); // { id, pkg, look } while the booking window is open
  const bookingCount = useRef(0);

  const page = Object.hasOwn(PAGES, hash) ? PAGES[hash] : null;

  const openBooking = useCallback((start = {}) => {
    bookingCount.current += 1;
    setBooking({ id: bookingCount.current, pkg: start.pkg ?? null, look: start.look ?? null });
  }, []);

  const closeBooking = useCallback(() => setBooking(null), []);

  /* Moving to a new address moves the page: a service page starts at the top, a section scrolls into view */
  useEffect(() => {
    if (Object.hasOwn(PAGES, hash)) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const target = hash && (document.getElementById(hash) || document.getElementById("editorial")?.shadowRoot?.getElementById(hash));
    if (target) {
      const timer = setTimeout(() => target.scrollIntoView({behavior:"instant"}), 40);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [hash]);

  /* A photo that fails to load is hidden rather than showing a broken icon */
  useEffect(() => {
    const hideBroken = (e) => {
      if (e.target.tagName === "IMG") e.target.style.display = "none";
    };
    document.addEventListener("error", hideBroken, true);
    return () => document.removeEventListener("error", hideBroken, true);
  }, []);

  return (
    <>
      
      <IconSprite />


      {!(pathKey && page) && <main id="main" hidden={page !== null}>
        <Editorial onBook={openBooking} media={media} />

        
        <Reviews />
        <Social />
        <Contact />
      </main>}

      {page && <CollectionHeader />}
      <div id="pg" hidden={page === null}>
        {page && <ServicePage key={hash} pageKey={hash} media={media} status={status} onBook={openBooking} onBroken={markBroken} />}
      </div>

      {booking && <BookingModal key={booking.id} start={booking} onClose={closeBooking} />}
      <Finale key={page ? "collection" : "home"} collection={!!page} />
      {!page && <FloatingButtons />}
    </>
  );
}
