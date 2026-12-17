import { useRef } from "react";
import { LOGO } from "../lib/format.js";

// Same logo, link groups and menu as the editorial homepage, with real home URLs.
export default function CollectionHeader() {
  const menu=useRef(null);
  const link=(id,label)=><a href={`/#${id}`}>{label}</a>;
  return <header className="collection-header" id="collection-top">
    <a className="collection-logo" href="/" aria-label="MA4 Photography home"><img src={LOGO} alt="MA4 Photography" /></a>
    <nav className="collection-nav collection-nav-left" aria-label="Primary">
      {link('services','Services')}{link('packages','Packages')}{link('social','Social')}
    </nav>
    <nav className="collection-nav collection-nav-right" aria-label="Secondary">
      {link('reviews','Reviews')}{link('contact','Contact')}
    </nav>
    <button className="collection-menu-toggle" type="button" aria-label="Open menu" onClick={()=>menu.current.showModal()}><span/><span/><span/></button>
    <dialog ref={menu} className="collection-menu" onClick={e=>{if(e.target===menu.current)menu.current.close();}}>
      <button type="button" className="collection-menu-close" aria-label="Close menu" onClick={()=>menu.current.close()}>×</button>
      {link('services','Our Services')}{link('packages','Our Packages')}{link('reviews','Reviews')}{link('social','Social')}{link('contact','Contact')}
    </dialog>
  </header>;
}
