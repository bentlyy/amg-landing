import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:net';
const port=await new Promise((resolve,reject)=>{const srv=createServer();srv.on('error',reject);srv.listen(0,'127.0.0.1',()=>{const p=srv.address().port;srv.close(()=>resolve(p));});});
const base='http://127.0.0.1:'+port;
const proc=spawn(process.execPath,['src/server.mjs'],{env:{...process.env,PORT:String(port),AUTH_PUBLIC_URL:'http://127.0.0.1:1',AUTH_INTERNAL_URL:'http://127.0.0.1:1'},stdio:['ignore','pipe','pipe']});
const started=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('server startup timeout')),5000);proc.once('exit',c=>{clearTimeout(timer);reject(Error('server exited '+c));});proc.stdout.on('data',b=>{if(b.toString().includes('AMG landing')){clearTimeout(timer);resolve();}});});
const get=(path,method='GET')=>fetch(base+path,{redirect:'manual',method});
test('landing: local HTTP and canonical paths',async t=>{
 try{
 await started;
 const sitemap=await readFile('public/sitemap.xml','utf8');
 const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
 assert.equal(urls.length,29);
 for(const url of urls) await t.test(url.pathname,async()=>{
  const res=await get(url.pathname);assert.equal(res.status,200);
  assert.match(res.headers.get('content-type'),/text\/html/);
  const text=await res.text();
  assert.ok(text.includes('href="'+url.href+'"'), 'canonical missing: '+url.pathname);
  assert.ok(!text.includes('garayaa0606@gmail.com')&&!text.includes('56953818617'));
  const head=await get(url.pathname,'HEAD');assert.equal(head.status,200);assert.equal(await head.text(),'');
 });
 for (const [path,status,location] of [
 ['/index.html?x=1',301,'/?x=1'],
 ['/soluciones/software-a-medida.html?x=1',301,'/soluciones/software-a-medida?x=1'],
 ['/soluciones/software-a-medida/',301,'/soluciones/software-a-medida'],
 ['/contacto?ref=test',301,'/solicitar-proyecto?ref=test'],
 ['/login',302,'/'],['/registro',302,'/'],['/productos',301,'/sistemas#programas'],
 ]) await t.test('redirect '+path,async()=>{const r=await get(path);assert.equal(r.status,status);assert.equal(r.headers.get('location'),location);});
 const rules=(await readFile('public/_redirects','utf8')).split(/\r?\n/).filter(l=>l.trim()&&!l.startsWith('#')).map(l=>l.trim().split(/\s+/));
 const seen=new Set();
 for(const [source,target,status] of rules) {
  assert.ok(!seen.has(source),'duplicate redirect: '+source);seen.add(source);
  if(Number(status)!==301)continue;
  await t.test('migration '+source,async()=>{
   const [path,fragment]=target.split('#');const expected=path+'?utm_source=seo'+(fragment?'#'+fragment:'');
   for(const method of ['GET','HEAD']){const r=await get(source+'?utm_source=seo',method);assert.equal(r.status,301);assert.equal(r.headers.get('location'),expected);}
   if(target.startsWith('/'))assert.equal((await get(path)).status,200,'destination '+target);
  });
 }
 for(const path of ['/terminos','/terminos/','/portafolio/desconocido','/proyectos/desconocido','/inexistente-amg','/soluciones/no-existe','/assets/no-existe.js','/404','/404.html','/llms.txt','/_headers','/_routes.json']) await t.test('404 '+path,async()=>{const r=await get(path);assert.equal(r.status,404);assert.equal(r.headers.get('x-robots-tag'),'noindex');assert.match(await r.text(),/Esta página no está disponible/);});
 for(const path of ['/robots.txt','/sitemap.xml','/assets/landing.css','/assets/contact-events.js','/favicon-amg.svg','/site.webmanifest?v=2','/health']) await t.test('public '+path,async()=>{const r=await get(path);assert.equal(r.status,200);});
 await t.test('non-GET static rejected',async()=>assert.equal((await get('/','POST')).status,405));
 await t.test('API failure explicit (no core running)',async()=>assert.equal((await get('/api/test')).status,502));
 }finally{proc.kill();}
});
