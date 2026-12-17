import { createHash, createHmac } from 'node:crypto';
export const LIMIT = 9_500_000_000, WARNING = 9_000_000_000;
export const enc = s => encodeURIComponent(s).replace(/[!'()*]/g, c => '%'+c.charCodeAt(0).toString(16).toUpperCase());
const hash = s => createHash('sha256').update(s).digest('hex');
const mac = (key, s) => createHmac('sha256', key).update(s).digest();
export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
export function config() {
  const { B2_KEY_ID:id, B2_APPLICATION_KEY:key, B2_BUCKET:bucket, B2_BUCKET_ID:bucketId, B2_ENDPOINT:endpoint, ADMIN_PASSKEY:pass, SESSION_SECRET:secret } = process.env;
  if (![id,key,bucket,bucketId,endpoint,pass,secret].every(Boolean) || pass.length < 12 || secret.length < 32) throw new HttpError(503,'Cloud setup incomplete. Check server environment variables.');
  const host = new URL(endpoint.startsWith('https://') ? endpoint : `https://${endpoint}`).hostname;
  const region = /^s3\.([a-z0-9-]+)\.backblazeb2\.com$/.exec(host)?.[1];
  if (!region || !/^[a-zA-Z0-9-]+$/.test(bucket)) throw new HttpError(503,'Invalid B2 endpoint or bucket.');
  return {id,key,bucket,bucketId,host,region,pass,secret};
}
// AWS Signature V4 for direct browser PUT and GET. No credentials are shipped to the frontend.
export function presign(c, method, object, { seconds=900, headers={}, date=new Date(), query={} }={}) {
  const stamp=date.toISOString().replace(/[:-]|\.\d{3}/g,''); const day=stamp.slice(0,8);
  const scope=`${day}/${c.region}/s3/aws4_request`;
  const uri='/'+[c.bucket,...object.split('/')].map(enc).join('/');
  const hs={host:c.host,...headers}; const names=Object.keys(hs).sort();
  const signed=names.join(';');
  const params={...query,'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':`${c.id}/${scope}`,'X-Amz-Date':stamp,'X-Amz-Expires':String(seconds),'X-Amz-SignedHeaders':signed};
  const qs=Object.entries(params).map(([k,v])=>[enc(k),enc(v)]).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>`${k}=${v}`).join('&');
  const canonical=[method,uri,qs,names.map(k=>`${k}:${String(hs[k]).trim()}\n`).join(''),signed,'UNSIGNED-PAYLOAD'].join('\n');
  const signing=mac(mac(mac(mac('AWS4'+c.key,day),c.region),'s3'),'aws4_request');
  const sig=mac(signing,`AWS4-HMAC-SHA256\n${stamp}\n${scope}\n${hash(canonical)}`).toString('hex');
  return `https://${c.host}${uri}?${qs}&X-Amz-Signature=${sig}`;
}
let authCache, authPending;
async function auth(c) {
  if (authCache?.id===c.id && authCache.until>Date.now()) return authCache.value;
  if (!authPending) authPending=(async()=>{
    const r=await fetch('https://api.backblazeb2.com/b2api/v4/b2_authorize_account',{headers:{Authorization:'Basic '+Buffer.from(`${c.id}:${c.key}`).toString('base64')}});
    if(!r.ok) throw new HttpError(503,'Backblaze authorization failed. Check the application key.');
    const j=await r.json(); const value={...j.apiInfo.storageApi,token:j.authorizationToken};
    authCache={id:c.id,until:Date.now()+3600_000,value}; return value;
  })().finally(()=>{authPending=null;});
  return authPending;
}
async function checked(r, missing=false) {
  if(missing && r.status===404) return null;
  if(!r.ok) { const j=await r.json().catch(()=>({})); console.error('B2 request failed',r.status,j.code); throw new HttpError(r.status===403||r.status===429?503:502,'Cloud storage request failed. Check B2 permissions, caps and connection.'); }
  return r;
}
export async function call(c, action, body) {
  const a=await auth(c); const r=await fetch(`${a.apiUrl}/b2api/v4/${action}`,{method:'POST',headers:{Authorization:a.token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  return (await checked(r)).json();
}
export async function list(c,{prefix='',versions=false}={}) {
  let cursor={}, out=[];
  do {
    const j=await call(c,versions?'b2_list_file_versions':'b2_list_file_names',{bucketId:c.bucketId,prefix,maxFileCount:1000,...cursor});
    out.push(...j.files); cursor=j.nextFileName?{startFileName:j.nextFileName,...(versions&&j.nextFileId?{startFileId:j.nextFileId}:{})}:null;
  } while(cursor);
  return out;
}
export async function readJSON(c,object) {
  const a=await auth(c); const r=await checked(await fetch(`${a.downloadUrl}/file/${enc(c.bucket)}/${object.split('/').map(enc).join('/')}`,{headers:{Authorization:a.token}}),true);
  return r? r.json():null;
}
export async function writeJSON(c,object,value,info={}) {
  const data=Buffer.from(JSON.stringify(value)); const upload=await call(c,'b2_get_upload_url',{bucketId:c.bucketId});
  const headers={Authorization:upload.authorizationToken,'X-Bz-File-Name':enc(object),'Content-Type':'application/json','Content-Length':String(data.length),'X-Bz-Content-Sha1':createHash('sha1').update(data).digest('hex')};
  for(const [k,v] of Object.entries(info)) headers['X-Bz-Info-'+k]=enc(v);
  return (await checked(await fetch(upload.uploadUrl,{method:'POST',headers,body:data}))).json();
}
export async function removeObject(c,object) {
  const files=(await list(c,{prefix:object,versions:true})).filter(f=>f.fileName===object);
  // Old versions first so an old photo or review cannot reappear while deleting.
  for(const f of files.reverse()) await call(c,f.action==='start'?'b2_cancel_large_file':'b2_delete_file_version',f.action==='start'?{fileId:f.fileId}:{fileName:f.fileName,fileId:f.fileId});
  return files.length;
}
export async function usage(c) { return (await list(c,{versions:true})).reduce((n,f)=>n+Number(f.contentLength||0),0); }
