import {useLayoutEffect,useRef} from 'react';
import {waLink} from '../lib/format.js';
import finish from './finish.js';
import './finish.css';

const links={services:'Our Services',packages:'Our Packages',reviews:'Reviews',social:'Social',contact:'Contact'};
export default function Finale({collection=false}){
 const host=useRef(null);
 useLayoutEffect(()=>{if(!collection)finish(host.current)},[collection]);
 const sectionLink=id=>`${collection?"/":""}#${id}`;
 return <footer className={`fin${collection?" fin--collection":""}`} id="finale" ref={host}>
  <div className="fin__pin">
   <div className="fin__markwrap" aria-hidden="true"><div className="fin__mark">
    <svg viewBox="0 0 1200 270"><text x="600" y="256" textAnchor="middle" textLength="1180" lengthAdjust="spacingAndGlyphs">MA4</text></svg>
   </div></div>
   <div className="fin__fg">
    <div className="fin__slate"><p className="fin__eyebrow">MA4 Photography</p>
    <p className="fin__line">Gandamanur, Theni<br/>Tamil Nadu, India</p></div>
    <a className="fin__call" href={sectionLink("contact")} data-magnet=""><span>Make an enquiry</span><i>→</i></a>
    <nav className="fin__nav" aria-label="Footer">{Object.entries(links).map(([id,title])=><a key={id} href={sectionLink(id)} data-to={'#'+id} data-magnet="">{title}</a>)}</nav>
    <div className="fin__soc"><a href="https://www.instagram.com/ma4_photography/" target="_blank" rel="noopener">Instagram</a><a href={waLink()} target="_blank" rel="noopener">WhatsApp</a></div>
    <a className="fin__top" href={collection?"#collection-top":"#main"} onClick={collection ? e=>{e.preventDefault();window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});}:undefined} data-magnet="">Back to top ↑</a>
    <div className="fin__base"><span>MA4 Photography © 2026, All Rights Reserved.</span>
      <span className="fin__dev">Developed by <a href="https://www.instagram.com/heartstealer._wizard?avpt=MTRqZDJ6cjhneGRncA==" target="_blank" rel="noopener noreferrer" aria-label="Keeran — open Instagram in a new tab">Keeran</a></span>
    </div>
   </div>
  </div>
 </footer>
}
