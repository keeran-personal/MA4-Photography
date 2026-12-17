// Hero links target both the isolated animated scenes and the regular page sections.
export default function navigation(view) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const target = link => view.getElementById(link.hash.slice(1)) || document.getElementById(link.hash.slice(1));
  view.querySelectorAll('a[data-scroll]').forEach(link => {
    link.addEventListener('click', event => {
      const section = target(link);
      if (!section) return;
      event.preventDefault();
      section.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    });
  });
  const links = [...view.querySelectorAll('.secnav__list a')];
  const sections = links.map(target);
  function markSection() {
    const middle = innerHeight / 2;
    const current = sections.findIndex(section => {
      if (!section) return false;
      const rect = section.getBoundingClientRect();
      return rect.top <= middle && rect.bottom >= middle;
    });
    links.forEach((link,index) => {
      if (index === current) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll',markSection,{passive:true});
  markSection();
}
