import test from 'node:test';
import assert from 'node:assert/strict';
import { presign, LIMIT } from '../server/b2.js';
import { validateUpload,validateReview,makeToken,tokenOK,newPassword } from '../server/logic.js';
import { newestFirst,moveItem } from '../src/lib/order.js';
import { PACKAGES } from '../src/lib/content.js';
test('media validation including 700 MB boundary',()=>{
  assert.equal(validateUpload({category:'hero',name:'clip.mp4',mime:'video/mp4',size:700*1024*1024}),'video');
  assert.throws(()=>validateUpload({category:'hero',name:'clip.mp4',mime:'video/mp4',size:700*1024*1024+1}),/700 MB/);
  assert.throws(()=>validateUpload({category:'wedding',name:'clip.mp4',mime:'video/mp4',size:1}),/Unsupported/);
  assert.throws(()=>validateUpload({category:'hero',name:'clip.jpg',mime:'image/jpeg',size:20*1024*1024+1}),/20 MB/);
  assert.equal(LIMIT,9500000000);
});
test('signed PUT binds size and MIME and never exposes application key',()=>{
  const c={id:'test-id',key:'secret-test-key',bucket:'example-bucket',host:'s3.us-west-004.backblazeb2.com',region:'us-west-004'};
  const params={seconds:900,headers:{'content-length':'123','content-type':'video/mp4'},date:new Date('2026-12-12T10:00:00Z')};
  const u=new URL(presign(c,'PUT','media/hero/a',params));
  assert.equal(u.searchParams.get('X-Amz-SignedHeaders'),'content-length;content-type;host');assert.equal(u.searchParams.get('X-Amz-Date'),'20261212T100000Z');assert.match(u.searchParams.get('X-Amz-Signature'),/^[a-f0-9]{64}$/);assert.ok(!u.href.includes(c.key));
  assert.notEqual(u.href,presign(c,'PUT','media/hero/a',{...params,headers:{...params.headers,'content-length':'124'}}));
});
test('session expires, rejects tampering and is invalidated by password change',()=>{
  const c={secret:'x'.repeat(32),pass:'test-passkey-123'};const token=makeToken(c,null,100);assert.ok(tokenOK(c,null,token,200));assert.ok(!tokenOK(c,null,token+'x',200));assert.ok(!tokenOK(c,null,token,50000000));assert.ok(!tokenOK(c,newPassword('changed-password'),token,200));
});
test('reviews validate and trim public fields',()=>{assert.deepEqual(validateReview({name:' A ',text:' Good ',rating:5}),{name:'A',text:'Good',rating:5});assert.throws(()=>validateReview({name:'A',text:'B',rating:6}));});
test('new uploads first, saved order retained, existing packages unchanged',()=>{const files=[{id:'old',createdAt:1},{id:'new',createdAt:2}];assert.deepEqual(newestFirst(files).map(x=>x.id),['new','old']);assert.deepEqual(moveItem(newestFirst(files),'old','new'),['old','new']);assert.deepEqual(PACKAGES.map(p=>p.price),[40000,55000,116000,136000]);});
