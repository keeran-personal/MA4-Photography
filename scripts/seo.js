import { SERVICES } from '../src/lib/content.js';
import { WA_NUMBER } from '../src/lib/settings.js';

const esc = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const homeTitle = 'MA4 Photography';
const homeDescription = 'MA4 Photography in Gandamanur, Theni offers wedding, outdoor, baby shower and model photography, plus candid videography. Explore packages and book your event.';

// Configure the real public HTTPS origin at deployment. Never use an untrusted Host header for canonical URLs.
export const siteOrigin = "https://ma4photography.vercel.app";
export const servicePaths = SERVICES.map(s => `/services/${s.key}`);
export function pageInfo(path) {
  const normalized = path.replace(/\/+$/, '') || '/';
  if (normalized === '/admin') return {title:'Admin Panel | MA4 Photography', description:'Private studio administration.', noindex:true};
  const service = SERVICES.find(s => normalized === `/services/${s.key}`);
  if (service) {
    const label = service.key === 'candidvideo' ? 'Candid Videography' : `${service.title} Photography`;
    return {title:`${label} in Theni | MA4 Photography`, description:`${service.desc} Explore ${label.toLowerCase()} by MA4 Photography in Gandamanur, Theni and book your event.`, image:service.photo, path:normalized};
  }
  if (normalized !== '/') return {title:'Page not found | MA4 Photography', description:'This page could not be found.', noindex:true, notFound:true};
  return {title:homeTitle,description:homeDescription,image:'/img/Our%20Services/Wedding.jpeg',path:'/'};
}
export function renderSeo(html, info) {
  const meta = (name, value, property = false) => `<meta ${property ? 'property' : 'name'}="${esc(name)}" content="${esc(value)}" />`;
  const tags = [`<title>${esc(info.title)}</title>`, meta('description',info.description),meta('robots',info.noindex?'noindex, nofollow':'index, follow, max-image-preview:large')];
  if (!info.noindex) {
    tags.push(meta('og:type','website',true),meta('og:site_name','MA4 Photography',true),meta('og:locale','en_IN',true),meta('og:title',info.title,true),meta('og:description',info.description,true),meta('twitter:card','summary_large_image'),meta('twitter:title',info.title),meta('twitter:description',info.description));
    if (siteOrigin) {
      const canonical = siteOrigin + info.path;
      const image = siteOrigin + info.image;
      tags.push(`<link rel="canonical" href="${esc(canonical)}" />`,meta('og:url',canonical,true),meta('og:image',image,true),meta('og:image:alt','MA4 Photography service photograph',true),meta('twitter:image',image));
    }
    const schema = {'@context':'https://schema.org','@type':'LocalBusiness',name:'MA4 Photography',description:homeDescription,telephone:`+${WA_NUMBER}`,address:{'@type':'PostalAddress',addressLocality:'Gandamanur, Theni',addressRegion:'Tamil Nadu',addressCountry:'IN'},sameAs:['https://www.instagram.com/ma4_photography/'],hasOfferCatalog:{'@type':'OfferCatalog',name:'Photography and videography services',itemListElement:SERVICES.map(s=>({'@type':'Offer',itemOffered:{'@type':'Service',name:s.title,description:s.desc,...(siteOrigin?{url:`${siteOrigin}/services/${s.key}`}:{})}}))},...(siteOrigin?{url:siteOrigin+'/',image:siteOrigin+'/img/Logo-square.jpg','@id':siteOrigin+'/#business'}:{})};
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>`);
  }
  return html.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, () => tags.join('\n    '));
}
export function robotsText() {
  return `User-agent: *\nAllow: /\nDisallow: /admin\n${siteOrigin ? `Sitemap: ${siteOrigin}/sitemap.xml\n` : ''}`;
}
export function sitemapXml() {
  if (!siteOrigin) return null;
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ['/', ...servicePaths].map(p=>`  <url><loc>${esc(siteOrigin+p)}</loc></url>`).join('\n')+'\n</urlset>\n';
}
