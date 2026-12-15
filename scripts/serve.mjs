import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
const root=resolve(process.argv[2]??'.');
const port=Number(process.env.PORT??4177);
const types=new Map([['.js','text/javascript'],['.mjs','text/javascript'],['.css','text/css'],['.html','text/html'],['.json','application/json'],['.svg','image/svg+xml'],['.webp','image/webp'],['.png','image/png'],['.jpg','image/jpeg'],['.jpeg','image/jpeg'],['.md','text/plain'],['.txt','text/plain']]);
createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');const p=decodeURIComponent(url.pathname);
  const raw=p.endsWith('/')?p+'index.html':p;
  const file=resolve(root,'.'+raw);
  if(!file.startsWith(root+sep)||raw.split('/').some(part=>part.startsWith('.'))||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return;}
  const body=await readFile(file);
  res.writeHead(200,{'Content-Type':(types.get(extname(file))??'text/plain')+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:body);
 }catch{res.writeHead(404,{'Content-Type':'text/plain'}).end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Kitewright: http://127.0.0.1:${port}/`));
