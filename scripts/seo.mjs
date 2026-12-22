import {readdir,readFile,writeFile,stat} from 'node:fs/promises';
const root = new URL('../public/',import.meta.url), base='https://amgdeveloper.cl';
async function walk(dir=''){
 const out=[];for(const e of await readdir(new URL(dir,root),{withFileTypes:true})){
  const p=dir+e.name;if(e.isDirectory())out.push(...await walk(p+'/'));else if(p.endsWith('.html')&&p!=='404.html')out.push(p);
 }return out;
}
const routes=new Map((await walk()).map(p=>[p==='index.html'?'/':'/'+p.slice(0,-5),p]));
const errors=[], titles=new Set(), descriptions=new Set(), pages=new Map(), edges=new Map();
const attr=(tag,k)=>tag?.match(new RegExp('(?:^|\\s)'+k+'=["\\\']([^"\\\']*)["\\\']','i'))?.[1];
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...routes.keys()].sort().map(r=>`  <url><loc>${base}${r}</loc></url>`).join('\n')+'\n</urlset>\n';
if(process.argv.includes('--sitemap'))await writeFile(new URL('sitemap.xml',root),sitemap);
for(const [route,p] of routes){
 const source=await readFile(new URL(p,root),'utf8');
 const tags=[...source.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(m=>m[0]);
 const meta=(k,which='name')=>attr(tags.find(t=>attr(t,which)===k),'content');
 const title=source.match(/<title>(.*?)<\/title>/is)?.[1];
 const desc=meta('description');
 const canonical=attr(tags.find(t=>attr(t,'rel')==='canonical'),'href');
 for(const [value,set,label] of [[title,titles,'title'],[desc,descriptions,'description']]){
  if(!value||set.has(value))errors.push(route+': missing or duplicate '+label);set.add(value);
 }
 if(title!==meta('og:title','property')||title!==meta('twitter:title'))errors.push(route+': inconsistent social title');
 if(desc!==meta('og:description','property')||desc!==meta('twitter:description'))errors.push(route+': inconsistent social description');
 if(canonical!==base+route||meta('og:url','property')!==canonical)errors.push(route+': canonical or og:url mismatch');
 if(!meta('robots')?.includes('index')||meta('robots')?.includes('noindex'))errors.push(route+': robots meta');
 if((source.match(/<h1\b/gi)||[]).length!==1)errors.push(route+': H1');
 if(/garayaa0606@gmail\.com|56953818617|5381 8617/i.test(source))errors.push(route+': old contact');
 const schemas=[...source.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
 if(schemas.length!==1)errors.push(route+': expected one structured-data graph');
 for(const m of schemas){
  try{
   const parsed=JSON.parse(m[1]);const graph=parsed['@graph'];
   const page=graph.find(x=>x['@id']===canonical+'#webpage');
   const org=graph.find(x=>x['@id']===base+'/#organizacion');
   if(page?.url!==canonical||org?.contactPoint?.email!=='alejandro@amgdeveloper.cl'||org?.contactPoint?.telephone!=='+56935401714')errors.push(route+': graph identity');
  }catch{errors.push(route+': invalid JSON-LD');}
 }
 const ids=[...source.matchAll(/\sid=["']([^"']+)["']/g)].map(m=>m[1]);
 if(new Set(ids).size!==ids.length)errors.push(route+': duplicate element ids');
 pages.set(route,{source,ids:new Set(ids)});
}
let links=0;
for(const [route,{source}] of pages){
 const outgoing=new Set();edges.set(route,outgoing);
 for(const m of source.matchAll(/<(a|link|script|img)\b[^>]*>/gi)){
  const kind=m[1].toLowerCase(),tag=m[0],value=attr(tag,kind==='script'||kind==='img'?'src':'href');
  if(!value)continue;
  let u;try{u=new URL(value,base+route)}catch{errors.push(route+': malformed link');continue;}
  if(u.origin==='https://portafolio.amgdeveloper.cl' && kind==='a' && !['/','/proyectos/amg-suite','/proyectos/vitaria','/proyectos/agrobot-alert','/proyectos/tallerpro','/proyectos/transporte','/proyectos/transportes-don-alfonso'].includes(u.pathname))errors.push(route+': invalid portfolio link '+u.pathname);
  if(u.origin!==base)continue;
  const path=u.pathname;
  if(routes.has(path)){
   if(kind==='a'){
    links++;outgoing.add(path);
    if(u.hash&&!pages.get(path).ids.has(decodeURIComponent(u.hash.slice(1))))errors.push(route+': missing anchor '+u.pathname+u.hash);
   }
   continue;
  }
  if(kind==='a')errors.push(route+': missing public route '+path);
  else if(!(await stat(new URL('.'+path,root)).catch(()=>null))?.isFile())errors.push(route+': missing asset '+path);
 }
}
const visited=new Set(['/']),pending=['/'];
while(pending.length)for(const next of edges.get(pending.pop())||[])if(!visited.has(next)){visited.add(next);pending.push(next);}
for(const r of routes.keys())if(!visited.has(r))errors.push(r+': orphaned page');
if((await readFile(new URL('sitemap.xml',root),'utf8'))!==sitemap)errors.push('Sitemap differs: npm run seo:sitemap');
const robots=await readFile(new URL('robots.txt',root),'utf8');
if(!robots.includes('Sitemap: '+base+'/sitemap.xml')||/^Disallow:\s*\/\s*$/m.test(robots))errors.push('robots.txt invalid for public site');
const notfound=await readFile(new URL('404.html',root),'utf8');
if(!notfound.includes('noindex'))errors.push('404 page missing noindex');
console.log(`${routes.size} pages checked; ${visited.size} reachable from home; ${links} internal hyperlinks; ${errors.length} issues`);
for(const e of [...new Set(errors)])console.error(e);if(errors.length)process.exitCode=1;
