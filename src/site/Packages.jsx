import { PACKAGES } from "../lib/content.js";
import { money } from "../lib/format.js";

export default function Packages({ onBook }) {
  return (
    <section id="packages">
      <div className="wrap">
        <span className="tag rv cin-from-top">OUR PACKAGES ✦</span>
        <h2 className="rv cin-from-left">
          Our <span className="pk">Packages</span>
        </h2>
        <p className="sec-sub rv">Choose a package and book your event in a few taps.</p>
        <div className="pkg-grid">
          {PACKAGES.map((p, i) => (
            <div className="pkg-wrap rv" key={p.key} style={{ "--d": `${i * 0.1}s` }}>
              <article className="pkg">
                <div className="pkg-head">
                  <span className="pkg-medal" aria-hidden="true">
                    {p.medal}
                  </span>
                  <h3>
                    {p.name} <span className="pk">Package</span>
                  </h3>
                  <p className="pkg-price">{money(p.price)}</p>
                </div>
                <ul className="pkg-list">
                  {p.deliver.map(([icon, text], j) => (
                    <li key={j}>
                      <span className="li-ic" aria-hidden="true">
                        {icon}
                      </span>
                      {text}
                    </li>
                  ))}
                </ul>
                <p className="pkg-with">With</p>
                <ul className="pkg-list pkg-extra">
                  {p.extras.map(([icon, text], j) => (
                    <li key={j}>
                      <span className="li-ic" aria-hidden="true">
                        {icon}
                      </span>
                      {text}
                    </li>
                  ))}
                </ul>
                <div className="pkg-foot">
                  <button className="btn pkg-btn" type="button" onClick={() => onBook({ pkg: p })}>
                    Book Your Event →
                  </button>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
