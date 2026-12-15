// Check deployment paths, security boundary, assets and offline cache without opening a listening port.
import {familyHandler} from '../app.mjs';
import {openFamily,root} from '../database.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import os from 'node:os';
import {Readable} from 'node:stream';
import assert from 'node:assert/strict';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dana-bundle-')),store=openFamily(tmp);
const handler=familyHandler(store);
const dispatch=async(url,params={},method='GET',headers={})=>{
 let status,meta,value;
 const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(params))]),{method,url,headers:{'content-type':'application/json',...headers}});
 await handler(req,{writeHead(code,h){status=code;meta=h},end(data){value=data}});
 return {status,meta,value,text:String(value||'')};
};
try{
 const index=await dispatch('/');
 assert.equal(index.status,200);assert(index.text.includes('name="dana-vps"'));
 assert.equal((await dispatch('/health')).status,200);
 assert.equal((await dispatch('/health',{},'HEAD')).value,undefined);
 for(const uri of ['/../family.key','/data/family.key','/server/players.mjs','/schema.sql','/progress.sqlite3','/database.mjs'])assert.equal((await dispatch(uri)).status,404);
 const events={},files=new Set(),cache={addAll(names){for(const name of names)files.add(name)}};
 const sw={URL,Set,caches:{open:async()=>cache},self:{registration:{scope:'https://test.invalid/dana/'},addEventListener(key,fn){events[key]=fn}}};
 const worker=await dispatch('/worker.js');assert.equal(worker.status,200);
 vm.runInNewContext(worker.text,sw);
 let done;events.install({waitUntil(p){done=p}});await done;
 for(const name of files){
  assert(!name.includes('api/'));
  const r=await dispatch(name.slice(1));assert.equal(r.status,200,name);
  assert(r.value.length>0&&r.meta['content-type'],name);
 }
 for(const ref of index.text.matchAll(/(?:href|src)="(\.\/[^"]+)"/g))assert(files.has(ref[1]),ref[1]);
 for(const {src} of JSON.parse((await dispatch('/dana.webmanifest')).text).icons)assert(files.has(src));
 for(const name of fs.readdirSync(path.join(root,'static/art')))if(name!=='iconbase.svg')assert(files.has('./art/'+name),name);
 let intercepted=false;
 for(const method of ['GET','POST'])events.fetch({request:{method,url:'https://test.invalid/dana/api/players/login'},respondWith(){intercepted=true}});
 assert(!intercepted);
 const params={name:'آزمون بسته',grade:'2',password:'stub-fake2',family:store.familyKey};
 assert.equal((await dispatch('/api/players/register',params,'POST',{'sec-fetch-site':'cross-site'})).status,403);
 assert.equal((await dispatch('/api/players/register',params,'POST')).status,200);
 const login=await dispatch('/api/players/login',params,'POST');assert.equal(login.status,200);
 assert.equal(login.meta['cache-control'],'no-store');
 const {token,id}=JSON.parse(login.text);
 assert.equal(JSON.parse((await dispatch('/api/players/current',{},'POST',{'x-dana-session':token})).text).id,id);
 console.log('Passed: VPS handler, static routes, health, manifest, '+files.size+' cached assets, private data isolation and account routes.');
}finally{store.sqlite.close();fs.rmSync(tmp,{recursive:true,force:true})}
