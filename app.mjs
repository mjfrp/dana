import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {openFamily,root} from './database.mjs';
import {players} from './server/players.mjs';
export function familyHandler(store){
const staticRoot=path.join(root,'static');
const files=new Map();
for(const name of fs.readdirSync(staticRoot,{recursive:true})){
 const file=path.join(staticRoot,name);
 if(fs.statSync(file).isFile())files.set('/'+name,fs.readFileSync(file));
}
files.set('/',files.get('/index.html'));
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
return async(req,res)=>{
 const headers={'cache-control':'no-store','referrer-policy':'same-origin','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; img-src 'self' data:; base-uri 'none'; form-action 'self'; object-src 'none'"};
 const send=(status,body,type='application/json',extra={})=>{
  res.writeHead(status,{...headers,'content-type':type,...extra});res.end(req.method==='HEAD'?undefined:body);
 };
 try{
  const pathName=req.url.split('?')[0];
  if(pathName.startsWith('/api/players/')){
   if(req.method!=='POST')return send(405,'{}');
   const chunks=[];let n=0;
   for await (const chunk of req){n+=chunk.byteLength;if(n>1048576)return send(413,'{}');chunks.push(chunk)}
   const request=new Request('https://game.local'+pathName,{method:'POST',headers:{'content-type':req.headers['content-type']||'','x-dana-session':req.headers['x-dana-session']||'','sec-fetch-site':req.headers['sec-fetch-site']||''},body:Buffer.concat(chunks)});
   const reply=await players(request,store);
   return send(reply.status,await reply.text(),'application/json; charset=utf-8');
  }
  if(!['GET','HEAD'].includes(req.method))return send(405,'{}');
  if(pathName==='/health'){store.sqlite.prepare('SELECT 1 FROM players LIMIT 1').get();return send(200,'{"ok":true,"game":"dana-island"}')}
  if(!files.has(pathName))return send(404,'{}');
  send(200,files.get(pathName),types[path.extname(pathName)]||'text/html; charset=utf-8',{'cache-control':'no-cache'});
 }catch{send(500,'{"error":"service"}')}
};
}
if(import.meta.main)createServer(familyHandler(openFamily())).listen(Number(process.env.PORT||8000),process.env.DANA_HOST||'0.0.0.0');
