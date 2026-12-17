import { createHmac, randomBytes, scryptSync, timingSafeEqual, randomUUID } from 'node:crypto';
import { SLOTS, SLOT_BY_KEY } from '../src/lib/content.js';
import { newestFirst } from '../src/lib/order.js';
import { config, HttpError, list, usage, readJSON, writeJSON, removeObject, presign, LIMIT, WARNING } from './b2.js';
export const MAX_MEDIA_MB={image:20,video:700};
const TYPES={'image/jpeg':'image','image/png':'image','image/webp':'image','video/mp4':'video','video/webm':'video','video/quicktime':'video'};
const PASS='private/passkey.json';
const validId=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s);
const equal=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
const hmac=(c,s)=>createHmac('sha256',c.secret).update(s).digest('base64url');
export function validateUpload({category,name,mime,size}) {
  const type=Object.hasOwn(TYPES,mime)?TYPES[mime]:null; const slot=Object.hasOwn(SLOT_BY_KEY,category)?SLOT_BY_KEY[category]:null;
  if(!slot||!type||(slot.type!=='mixed'&&slot.type!==type)) throw new HttpError(400,'Unsupported file type for this category.');
  if(!Number.isSafeInteger(size)||size<=0||size>MAX_MEDIA_MB[type]*1024*1024) throw new HttpError(400,`Choose a non-empty file up to ${MAX_MEDIA_MB[type]} MB.`);
  if(typeof name!=='string'||!name.trim()||name.length>180) throw new HttpError(400,'Invalid file name.');
  return type;
}
export function validateReview(body) {
  const name=typeof body.name==='string'?body.name.trim():'',text=typeof body.text==='string'?body.text.trim():'';
  if(!name||name.length>40||!text||text.length>400||!Number.isInteger(body.rating)||body.rating<1||body.rating>5) throw new HttpError(400,'Enter a name, message and rating from 1 to 5.');
  return {name,text,rating:body.rating};
}
export function newPassword(pass) { const salt=randomBytes(16).toString('hex');return {salt,hash:scryptSync(pass,salt,64).toString('hex')}; }
function passwordOK(c,record,pass) { return typeof pass==='string'&&pass.length<=128&&(record?equal(record.hash,scryptSync(pass,record.salt,64).toString('hex')):equal(c.pass,pass)); }
const version=(c,record)=>hmac(c,record?record.hash:c.pass);
export function makeToken(c,record,now=Date.now()) {const data=`${now+12*3600_000}.${version(c,record)}`;return `${data}.${hmac(c,data)}`;}
export function tokenOK(c,record,token,now=Date.now()) { if(typeof token!=='string')return false;const [expiry,v,sig,extra]=token.split('.');return !extra&&!!sig&&Number(expiry)>now&&v===version(c,record)&&equal(sig,hmac(c,`${expiry}.${v}`)); }
function sessionCookie(value,req,clear=false) {const local=String(req.headers.host||'').startsWith('localhost:')||String(req.headers.host||'').startsWith('127.0.0.1:');return `ma4_session=${value}; Path=/; HttpOnly; SameSite=Strict; ${local?'':'Secure; ' }Max-Age=${clear?0:43200}`;}
const cookie=req=>String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('ma4_session='))?.slice(12);
const orderCache=new Map();
async function orderFor(c,files,category) {
  const object=`order/${category}.json`;const file=files.find(f=>f.fileName===object); if(!file)return [];
  if(orderCache.get(object)?.id===file.fileId)return orderCache.get(object).ids;
  const ids=await readJSON(c,object);const safe=Array.isArray(ids)?ids.filter(validId):[];orderCache.set(object,{id:file.fileId,ids:safe});return safe;
}
function mediaRecord(c,f) {
  const m=/^media\/([^/]+)\/(\d+)-([a-f0-9-]{36})\/([A-Za-z0-9_-]+)$/.exec(f.fileName); if(!m||!Object.hasOwn(SLOT_BY_KEY,m[1])||!Object.hasOwn(TYPES,f.contentType))return null;
  const [,category,stamp,id,encoded]=m;
  const type=TYPES[f.contentType],name=Buffer.from(encoded,'base64url').toString('utf8');
  // Keep playback URLs stable for 6 hours; each link is usable for 24 hours.
  const date=new Date(Math.floor(Date.now()/21600_000)*21600_000);
  return {id,category,createdAt:Number(stamp),name,type,size:f.contentLength,url:presign(c,'GET',f.fileName,{seconds:86400,date})};
}
async function media(c,files) {
  const items=files.filter(f=>f.fileName.startsWith('media/')).map(f=>mediaRecord(c,f)).filter(Boolean);
  return Object.fromEntries(await Promise.all(SLOTS.map(async slot=>[slot.key,{...slot,items:newestFirst(items.filter(i=>i.category===slot.key),await orderFor(c,files,slot.key))}])));
}
function reviews(files) {
  return files.filter(f=>f.fileName.startsWith('reviews/')).map(f=>{try{return JSON.parse(Buffer.from(f.fileInfo.review,'base64url').toString());}catch{return null;}}).filter(r=>r&&validId(r.id)).sort((a,b)=>b.createdAt-a.createdAt);
}
const attempts=new Map();
function throttle(key,max,ms) {const now=Date.now();if(attempts.size>1000)for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);const a=attempts.get(key);if(a&&a.until>now){if(a.count>=max)throw new HttpError(429,'Too many attempts. Try again later.');a.count++;}else attempts.set(key,{count:1,until:now+ms});}
const clientIP=req=>String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0];
async function guardCapacity(c,size) {const used=await usage(c);if(used+size>LIMIT)throw new HttpError(409,'9.5 GB storage limit reached. Delete older files before uploading.');return used;}
export async function handle(req,res) {
  res.setHeader('Cache-Control','no-store'); res.setHeader('X-Content-Type-Options','nosniff');
  try {
    const c=config(),method=req.method,op=new URL(req.url,'http://localhost').searchParams.get('op');
    if(!['GET','POST','DELETE'].includes(method))throw new HttpError(405,'Method not allowed.');
    if(method!=='GET'&&req.headers.origin){const origin=new URL(req.headers.origin);if(origin.host!==req.headers.host)throw new HttpError(403,'Cross-origin request blocked.');}
    let b=req.body||{}; if(typeof b==='string')b=JSON.parse(b);if(!b||typeof b!=='object'||Array.isArray(b))throw new HttpError(400,'Invalid JSON.');
    if(method!=='GET'&&Buffer.byteLength(JSON.stringify(b))>100_000)throw new HttpError(413,'Request too large.');
    const send=value=>res.status(200).json(value);
    if(op==='media'&&method==='GET')return send(await media(c,await list(c)));
    if(op==='reviews'&&method==='GET')return send(reviews(await list(c,{prefix:'reviews/'})));
    if(op==='reviews'&&method==='POST') {
      throttle('review:'+clientIP(req),3,600_000);const r=validateReview(b); const files=await list(c,{prefix:'reviews/'});
      if(files.length>=500)throw new HttpError(409,'Review limit reached. Please contact the studio.');
      const ip=hmac(c,clientIP(req));if(files.some(f=>f.fileInfo?.source===ip&&Date.now()-f.uploadTimestamp<60_000))throw new HttpError(429,'Please wait a minute before posting another review.');
      const review={...r,id:randomUUID(),createdAt:Date.now()};const encoded=Buffer.from(JSON.stringify(review)).toString('base64url');
      await guardCapacity(c,10000);await writeJSON(c,`reviews/${review.id}.json`,review,{review:encoded,source:ip});return send(review);
    }
    if(op==='logout'&&method==='POST'){res.setHeader('Set-Cookie',sessionCookie('',req,true));return send({ok:true});}
    const record=await readJSON(c,PASS);const authed=tokenOK(c,record,cookie(req));
    if(op==='session'&&method==='GET')return send({authed,usingDefault:authed&&!record});
    if(op==='login'&&method==='POST'){
      throttle('login:'+clientIP(req),8,600_000);if(!passwordOK(c,record,b.passkey))throw new HttpError(400,'Incorrect passkey.');
      res.setHeader('Set-Cookie',sessionCookie(makeToken(c,record),req));return send({ok:true});
    }
    if(!authed)throw new HttpError(401,'Please log in again.');
    if(op==='passkey'&&method==='POST'){
      if(!passwordOK(c,record,b.current))throw new HttpError(400,'Current passkey is incorrect.');
      if(typeof b.next!=='string'||b.next.length<12||b.next.length>100)throw new HttpError(400,'Use 12–100 characters.');
      const next=newPassword(b.next);await writeJSON(c,PASS,next);res.setHeader('Set-Cookie',sessionCookie(makeToken(c,next),req));return send({ok:true});
    }
    if(op==='admin-media'&&method==='GET')return send(await media(c,await list(c)));
    if(op==='usage'&&method==='GET')return send({used:await usage(c),limit:LIMIT,warning:WARNING});
    if(op==='upload'&&method==='POST') {
      validateUpload(b);await guardCapacity(c,b.size);const id=randomUUID(),object=`media/${b.category}/${Date.now()}-${id}/${Buffer.from(b.name).toString('base64url')}`;
      return send({id,url:presign(c,'PUT',object,{seconds:900,headers:{'content-length':String(b.size),'content-type':b.mime}})});
    }
    if(op==='delete-media'&&method==='DELETE') {
      if(!validId(b.id))throw new HttpError(400,'Invalid media ID.');const f=(await list(c,{prefix:'media/'})).find(f=>f.fileName.includes(`-${b.id}/`));
      if(!f)throw new HttpError(404,'File no longer exists.');await removeObject(c,f.fileName);return send({ok:true});
    }
    if(op==='order'&&method==='POST'){
      if(!Object.hasOwn(SLOT_BY_KEY,b.category)||!Array.isArray(b.ids)||b.ids.length>3000||!b.ids.every(validId))throw new HttpError(400,'Invalid media order.');
      await writeJSON(c,`order/${b.category}.json`,[...new Set(b.ids)]);return send({ok:true});
    }
    if(op==='admin-reviews'&&method==='GET')return send(reviews(await list(c,{prefix:'reviews/'})));
    if(op==='admin-reviews'&&method==='DELETE'){
      if(!validId(b.review?.id))throw new HttpError(400,'Invalid review ID.');await removeObject(c,`reviews/${b.review.id}.json`);return send(reviews(await list(c,{prefix:'reviews/'})));
    }
    throw new HttpError(404,'Unknown action.');
  }catch(e){if(!e.status)console.error('MA4 API',e.name,e.message);return res.status(e.status||500).json({error:e.status?e.message:'Unable to complete request. Check server logs.'});}
}
