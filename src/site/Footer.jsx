import { LOGO, waLink } from "../lib/format.js";
import { WhatsAppIcon } from "./Icons.jsx";

export default function Footer() {
  return (
    <footer>
      <div className="wrap ft">
        <div className="ft-top rv cin-from-top">
          <div className="fbrand">
            <div className="flogo">
              <img src={LOGO} alt="MA4 Photography logo" />
            </div>
            <div>
              <b>MA4</b>
            <span>Photography</span>
            </div>
          </div>

          <div className="fsocial">
            <span className="fslabel">FOLLOW US ON</span>
            <div className="fsi">
              <a className="fi-ig" href="https://www.instagram.com/ma4_photography?bqrl=ZDkxbHRxeTZ2NHV4&utm_source=qr" target="_blank" rel="noopener" aria-label="Instagram">
                <svg aria-hidden="true">
                  <use href="#i-ig" />
                </svg>
              </a>
              <a className="fi-wa" href={waLink()} target="_blank" rel="noopener" aria-label="WhatsApp">
                <WhatsAppIcon />
              </a>
            </div>
          </div>
        </div>

        <div className="ft-nav rv">
          <a href="/#main">HOME</a>
          <a href="/#services">SERVICES</a>
          <a href="/#packages">PACKAGES</a>
          <a href="/#reviews">REVIEWS</a>
          <a href="/#contact">CONTACT</a>
        </div>

        <div className="ft-bottom">
          <p className="copy">MA4 Photography © 2026<span className="copy-rights">, All Rights Reserved.</span></p>
          <p className="footer-developer">
            Developed by{" "}
            <a href="https://www.instagram.com/heartstealer._wizard?avpt=MTRqZDJ6cjhneGRncA==" target="_blank" rel="noopener noreferrer" aria-label="Keeran — open Instagram in a new tab">Keeran</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
