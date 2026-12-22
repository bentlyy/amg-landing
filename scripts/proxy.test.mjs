import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
const listen = server=>new Promise((resolve,reject)=>{server.on('error',reject);server.listen(0,'127.0.0.1',()=>resolve(server.address().port));});
const close = server=>new Promise(resolve=>server.close(resolve));
test('local API proxy preserves method, query, body, upstream status and cookies',async()=>{
 const mock=createServer(async(req,res)=>{
  let body='';for await(const chunk of req)body+=chunk;
  res.writeHead(201,{'content-type':'application/json','set-cookie':'amg-test=mock; HttpOnly; Path=/'});
  res.end(JSON.stringify({method:req.method,url:req.url,body,forwardedHost:req.headers['x-forwarded-host'],contentType:req.headers['content-type']}));
 });
 const upstream=await listen(mock);
 const reserve=createServer();const port=await listen(reserve);await close(reserve);
 const proc=spawn(process.execPath,['src/server.mjs'],{env:{...process.env,PORT:String(port),AUTH_PUBLIC_URL:'http://127.0.0.1:'+upstream,AUTH_INTERNAL_URL:'http://127.0.0.1:'+upstream},stdio:['ignore','pipe','pipe']});
 try{
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('startup timeout')),5000);
   proc.once('exit',c=>{clearTimeout(timer);reject(Error('server exited '+c));});
   proc.stdout.on('data',b=>{if(b.toString().includes('AMG landing')){clearTimeout(timer);resolve();}});
  });
  const r=await fetch('http://127.0.0.1:'+port+'/api/sample?test=1',{method:'POST',headers:{'content-type':'application/json'},body:'{"sample":true}',redirect:'manual'});
  assert.equal(r.status,201);assert.equal(r.headers.get('x-robots-tag'),'noindex');assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('set-cookie'),/amg-test=mock/);
  const j=await r.json();assert.equal(j.method,'POST');assert.equal(j.url,'/api/sample?test=1');assert.equal(j.body,'{"sample":true}');assert.equal(j.forwardedHost,'127.0.0.1:'+port);assert.equal(j.contentType,'application/json');
 }finally{proc.kill();await close(mock);}
});
