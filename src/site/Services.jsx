import { SERVICES } from "../lib/content.js";

export default function Services() {
  return (
    <section id="services">
      <div className="wrap">
        <span className="tag rv cin-from-top">OUR SERVICES ✦</span>
        <h2 className="rv cin-from-left">
          Our <span className="pk">Services</span>
        </h2>
        <div className="sg">
          {SERVICES.map((s, i) => {
            return (
              <div className="sg-item rv" key={s.key} style={{ "--d": `${i * 0.08}s` }}>
                <a className="svc" href={`/services/${s.key}`}>
                  <span className="si ph" data-slot={s.slot}>
                    <img src={s.photo} alt={`${s.title} photography by MA4 Photography`} loading="lazy" decoding="async" style={{ objectPosition: s.focus }} />
                  </span>
                  <span className="ico" aria-hidden="true">
                    {s.icon}
                  </span>
                  <div className="sbody">
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                    <span className="go" aria-hidden="true">
                      →
                    </span>
                  </div>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
