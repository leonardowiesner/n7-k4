// node t.mjs open|seal|new [key]
import fs from'fs';import path from'path';import{webcrypto as c}from'crypto';
const[,,m,key]=process.argv;
if(m==='new'){console.log(Buffer.from(c.getRandomValues(new Uint8Array(16))).toString('base64url'));process.exit()}
const k=await c.subtle.importKey('raw',Buffer.from(key,'base64url'),'AES-GCM',false,['encrypt','decrypt']);
if(m==='seal'){const T=fs.readdirSync('src',{recursive:true}).map(String).filter(f=>fs.statSync('src/'+f).isFile()).sort(),E=f=>/^b[\\/]/.test(f);for(const[O,L]of[['d.bin',T.filter(f=>!E(f))],['e.bin',T.filter(E)]]){const D=L.map(f=>fs.readFileSync('src/'+f)),h=Buffer.from(JSON.stringify(L.map((f,i)=>[f.replaceAll('\\','/'),D[i].length]))),n=Buffer.alloc(4);n.writeUInt32BE(h.length);
const iv=c.getRandomValues(new Uint8Array(12));fs.writeFileSync(O,Buffer.concat([iv,Buffer.from(await c.subtle.encrypt({name:'AES-GCM',iv},k,Buffer.concat([n,h,...D])))]))}}
else if(m==='open')for(const O of['d.bin','e.bin']){const d=fs.readFileSync(O),p=Buffer.from(await c.subtle.decrypt({name:'AES-GCM',iv:d.subarray(0,12)},k,d.subarray(12)));const n=p.readUInt32BE(0);let o=4+n;for(const[f,l]of JSON.parse(p.subarray(4,4+n))){const q=path.join('src',f);fs.mkdirSync(path.dirname(q),{recursive:true});fs.writeFileSync(q,p.subarray(o,o+l));o+=l}}
