import { SLOT_BY_KEY } from './content.js';
export const MAX_MEDIA_MB=Object.freeze({image:20,video:700});
export const CHANGE_KEY='ma4.cloud.changed.v1';
export const MEDIA_KEY=CHANGE_KEY;
export const SYNC_MS=10000;
export class ApiError extends Error {constructor(message,status=0){super(message);this.status=status;}}
const TYPES={'image/jpeg':'image','image/png':'image','image/webp':'image','video/mp4':'video','video/webm':'video','video/quicktime':'video'};
const ops={'/api/admin/session':'session','/api/admin/login':'login','/api/admin/logout':'logout','/api/admin/passkey':'passkey','/api/admin/media':'admin-media','/api/admin/reviews':'admin-reviews','/api/admin/usage':'usage','/api/media':'media','/api/reviews':'reviews','/api/admin/order':'order','/api/admin/upload':'upload'};
export async function api(url,{method='GET',json={}}={}) {
  let op=ops[url];if(url.startsWith('/api/admin/media/')&&method==='DELETE'){op='delete-media';json={id:decodeURIComponent(url.slice('/api/admin/media/'.length))};}
  if(!op)throw new ApiError('Unknown cloud action.',404);
  let r;try{r=await fetch(`/api/cloud?op=${op}`,{method,credentials:'same-origin',cache:'no-store',...(method==='GET'?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(json)})});}catch{throw new ApiError('Cannot reach the cloud. Check your connection.');}
  const data=await r.json().catch(()=>null);if(!r.ok||data===null)throw new ApiError(data?.error||'Cloud API unavailable. Run Vercel dev or check deployment.',r.status);return data;
}
export const readMedia=()=>api('/api/media');
export const readReviews=()=>api('/api/reviews');
export const saveMediaOrder=(category,ids)=>api('/api/admin/order',{method:'POST',json:{category,ids}});
export function notifyMediaChanged(){window.dispatchEvent(new Event('ma4-media-changed'));try{localStorage.setItem(CHANGE_KEY,crypto.randomUUID());}catch{}}
export function notifyReviewsChanged(){window.dispatchEvent(new Event('ma4-reviews-changed'));}
export async function uploadMedia(category,file,onProgress=()=>{}) {
  const slot=Object.hasOwn(SLOT_BY_KEY,category)?SLOT_BY_KEY[category]:null,type=Object.hasOwn(TYPES,file.type)?TYPES[file.type]:null;
  if(!slot||!type||(slot.type!=='mixed'&&slot.type!==type))throw new ApiError('Unsupported file type for this category.');
  if(!file.size||file.size>MAX_MEDIA_MB[type]*1024*1024)throw new ApiError(`Choose a non-empty file up to ${MAX_MEDIA_MB[type]} MB.`);
  const result=await api('/api/admin/upload',{method:'POST',json:{category,name:file.name,mime:file.type,size:file.size}});
  await new Promise((resolve,reject)=>{
    const xhr=new XMLHttpRequest();xhr.open('PUT',result.url);xhr.setRequestHeader('Content-Type',file.type);
    xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.min(.99,e.loaded/e.total));};
    xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(new ApiError(`Backblaze upload failed (${xhr.status}). Check CORS, storage cap and key permissions.`));
    xhr.onerror=()=>reject(new ApiError('Direct upload failed. Check B2 CORS or your connection. Refresh the gallery before retrying.'));
    xhr.onabort=()=>reject(new ApiError('Upload cancelled.'));onProgress(0);xhr.send(file);
  });onProgress(1);return result;
}
// Pause polling when a tab is hidden; refresh immediately when it becomes visible.
export function watchCloud(load,eventName){
  let active=true,running=false,queued=false;
  const refresh=async()=>{if(!active||document.hidden)return;if(running){queued=true;return;}running=true;try{await load();}finally{running=false;if(active&&queued){queued=false;refresh();}}};
  const timer=setInterval(refresh,SYNC_MS);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener(eventName,refresh);refresh();
  return ()=>{active=false;clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener(eventName,refresh);};
}
