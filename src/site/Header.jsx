import { LOGO } from "../lib/format.js";

/* The header sits straight on the hero photo (no bar). */
export default function Header({ menuOpen, setMenuOpen, onBook, onHero }) {
  return (
    <header className={onHero ? "on-hero" : undefined}>
      <div className="wrap hd">
        <a href="/#main" className="brand" aria-label="MA4 Photography home">
          <span className="bl">
            <img src={LOGO} alt="MA4 Photography logo" />
          </span>
          <span className="bn">MA4 Photography</span>
        </a>

        <nav id="nv" className={menuOpen ? "open" : undefined} onClick={(e) => e.target.closest("a") && setMenuOpen(false)}>
          <a href="/#main">Home</a>
          <a href="/#services">Services</a>
          <a href="/#packages">Packages</a>
          <a href="/#reviews">Reviews</a>
          <a href="/#contact">Contact</a>
        </nav>

        <button className="btn hb" type="button" onClick={() => onBook()}>
          Book Your Event
        </button>
        <button
          className={`mb${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="nv"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="mb-box" aria-hidden="true">
            <span className="mb-line"></span>
            <span className="mb-line"></span>
            <span className="mb-line"></span>
          </span>
        </button>
      </div>
    </header>
  );
}
