import {useLayoutEffect,useRef} from 'react';
import {SERVICES, PACKAGES, PACKAGE_PHOTOS} from '../lib/content.js';
import {LOGO,pic} from '../lib/format.js';

import {itemsFor} from '../lib/media.js';
import layout from './layout.html?raw';
import css from './layout.css?raw';
import skin from './skin.css?raw';
import modernHover from './modern-hover.css?raw';
import hero from './hero.js';
import { mountHomeVideo } from './home-video.js';
import navigation from './navigation.js';
import folio from './folio.js';

import behind from './behind.js';



export default function Editorial({media,onBook}) {
  const host=useRef(null);
  const upload=itemsFor(media,'hero').find(item=>item.url && !item.missing);
  // One persistent scene per home page. The shadow tree isolates the reference's
  // reset and pinned sections from the studio forms and admin styles.
  useLayoutEffect(()=>{
    if(host.current.shadowRoot)return;
    const view=host.current.attachShadow({mode:'open'});
    view.innerHTML='<style>'+css+skin+modernHover+'</style><div class="edition" data-state="preload">'+layout.replaceAll('MA4_PORTRAIT',pic('Home Backround Video/poster.jpg')).replaceAll('MA4_LOGO',LOGO).replaceAll('MA4_POSTER',pic('Home Backround Video/poster.jpg')).replaceAll('MA4_VIDEO',pic('Home Backround Video/Home Backround Video.mp4'))+'</div>';
    const menu=document.createElement('dialog');
    menu.className='directory';
    menu.innerHTML='<button aria-label="Close menu">×</button><a href="#services">Our Services</a><a href="#packages">Our Packages</a><a href="#reviews">Reviews</a><a href="#social">Social</a><a href="#contact">Contact</a>';
    view.querySelector('.edition').append(menu);
    view.querySelector('.burger').onclick=()=>menu.showModal();
    menu.onclick=e=>{
      menu.close();
      const a=e.target.closest('a');
      if(!a)return;
      e.preventDefault();
      const target=view.getElementById(a.hash.slice(1))||document.getElementById(a.hash.slice(1));
      target?.scrollIntoView();
    };
    view.querySelectorAll('.book,[href="#book"]').forEach(el=>el.onclick=e=>{e.preventDefault();onBook()});
    for(const init of [hero,navigation,folio,behind])init(view,PACKAGE_PHOTOS,SERVICES,PACKAGES,onBook);
  },[onBook]);

  useLayoutEffect(()=>{
    return mountHomeVideo(host.current.shadowRoot, upload, {
      video: pic('Home Backround Video/Home Backround Video.mp4'),
      poster: pic('Home Backround Video/poster.jpg'),
    });
  },[upload?.url,upload?.type]);
  return <div ref={host} id="editorial"/>;
}
