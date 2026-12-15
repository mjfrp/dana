import fs from 'node:fs';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
export const root=path.dirname(fileURLToPath(import.meta.url));
export function openFamily(directory=process.env.DANA_DATA||path.join(root,'data')){
 fs.mkdirSync(directory,{recursive:true,mode:0o700});
 const sqlite=new DatabaseSync(path.join(directory,'progress.sqlite3'));
 sqlite.exec('PRAGMA busy_timeout=5000;PRAGMA journal_mode=WAL;');
 sqlite.exec(fs.readFileSync(path.join(root,'schema.sql'),'utf8').replaceAll('CREATE TABLE ','CREATE TABLE IF NOT EXISTS ').replaceAll('CREATE UNIQUE INDEX ','CREATE UNIQUE INDEX IF NOT EXISTS '));
 const keyfile=path.join(directory,'family.key');
 if(!fs.existsSync(keyfile))fs.writeFileSync(keyfile,randomBytes(18).toString('base64url')+'\n',{mode:0o600,flag:'wx'});
 const familyKey=fs.readFileSync(keyfile,'utf8').trim();
 if(familyKey.length<20)throw Error('Family key is invalid.');
 const db={
  prepare(sql){
   const stmt=sqlite.prepare(sql);
   return {bind(...values){return {first:()=>stmt.get(...values),run:()=>({meta:stmt.run(...values)})}}};
  },
  batch(ops){
   sqlite.exec('BEGIN IMMEDIATE');
   try{const res=ops.map(op=>op.run());sqlite.exec('COMMIT');return res}
   catch(e){sqlite.exec('ROLLBACK');throw e}
  },
 };
 const legacy=grade=>{
  if(!sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='progress'").get())return {};
  return Object.fromEntries(sqlite.prepare("SELECT chapter,payload FROM progress WHERE substr(chapter,2,1)=?").all(grade).map(r=>[r.chapter,JSON.parse(r.payload)]));
 };
 return {owner:'family',familyKey,legacy,db,sqlite};
}
