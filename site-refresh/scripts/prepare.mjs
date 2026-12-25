// 中英文共用模板、样式和内容关联；保留原有 Gatsby 地址。
import {readFile, writeFile, mkdir, cp, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {repoRoot, refreshRoot, copyTeamImages} from './legacy-content.mjs';
import {writeEnglishFigures} from './english-figures.mjs';

const cache=path.join(refreshRoot,'.work/gatsby');
const assets=path.join(repoRoot,'static/academic/assets');
await mkdir(cache,{recursive:true});
// 只清理此构建步骤拥有的资源目录，避免删除页面或遗留已撤下的素材。
await rm(assets,{recursive:true,force:true});
await mkdir(assets,{recursive:true});
for(const directory of ['css','js','fonts','images','files'])await cp(path.join(refreshRoot,'assets',directory),path.join(assets,directory),{recursive:true,filter:source=>!/\.(?:md|json)$/i.test(source)}).catch(error=>{if(error.code!=='ENOENT')throw error});
await copyTeamImages(path.join(assets,'images/team'));
await writeEnglishFigures(assets);
const routes={zh:{
 'index.html':'/home-zh/','team.html':'/team-zh/','research.html':'/research-zh/','publications.html':'/publications-zh/','news.html':'/news-zh/',
 'join.html':'/join-us-zh/','alumni.html':'/alumni/','repository.html':'/repository/','resources.html':'/resources/','life.html':'/life/','about.html':'/about/'
},en:{'index.html':'/','team.html':'/team/','research.html':'/research/','publications.html':'/publications/','news.html':'/news/','join.html':'/join-us/','alumni.html':'/en/alumni/','repository.html':'/en/repository/','resources.html':'/en/resources/','life.html':'/en/life/','about.html':'/en/about/'}};
const sources={};
for(const language of ['zh','en']){
 const generated=path.join(cache,'source',language);
 const result=spawnSync(process.execPath,[path.join(refreshRoot,'scripts/build_c.mjs')],{cwd:refreshRoot,env:{...process.env,BUILD_LANGUAGE:language,BUILD_C_OUTPUT:generated},encoding:'utf8'});
 if(result.status!==0)throw new Error(result.stderr||result.stdout||result.error?.message||'页面生成失败');
 const manifest=JSON.parse(await readFile(path.join(generated,'generated-pages.json'),'utf8'));
 sources[language]={generated,manifest};
 for(const file of manifest){
  if(file.startsWith('people/'))routes[language][file]='/'+path.posix.basename(file,'.html')+(language==='zh'?'-zh':'')+'/';
  if(file.startsWith('news/'))routes[language][file]=(language==='zh'?'/news/':'/en/news/')+path.posix.basename(file,'.html')+'/';
 }
}
const pages=[];
for(const language of ['zh','en']){
 const other=language==='zh'?'en':'zh';
 const {generated,manifest}=sources[language];
 for(const file of manifest){
 let html=await readFile(path.join(generated,file),'utf8');
 html=html.replace(/(data-language-switch href=")[^"]*(")/g,`$1${routes[other][file]}$2 data-language-target="${routes[other][file]}"`);
 html=html.replace(/\b(href|src)="([^"]*)"/g,(_,attr,value)=>{
  if(/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/)/i.test(value))return `${attr}="${value}"`;
  const [,pathname,suffix='']=value.match(/^([^?#]*)([\s\S]*)$/);
  const original=path.posix.normalize(path.posix.join('c',path.posix.dirname(file),pathname));
  if(original.startsWith('assets/'))return `${attr}="/academic/${original}${suffix}"`;
  const key=original.startsWith('c/')?original.slice(2):null;
  if(!key||!routes[language][key])throw new Error(`无匹配的 Gatsby 路由：${file} -> ${value}`);
  return `${attr}="${routes[language][key]}${suffix}"`;
 });
 let body=html.match(/<body>([\s\S]*?)<\/body>/)[1];
 const stylesheets=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match=>match[1]);
 pages.push({path:routes[language][file],language,title:html.match(/<title>(.*?)<\/title>/)[1],description:html.match(/<meta name="description" content="([^"]*)"/)[1],stylesheets,body,original:file,alternates:{zh:routes.zh[file],en:routes.en[file]}});
 }
}
// Keep the former English entry as a real page alias, including without JavaScript.
pages.push({...pages.find(p=>p.path==='/'),path:'/en/',canonical:'/'});
await writeFile(path.join(cache,'pages.json'),JSON.stringify(pages));
await writeFile(path.join(cache,'routes.json'),JSON.stringify(pages.map(({path,language,original,alternates})=>({path,language,original,alternates})),null,2)+'\n');
console.log(`已准备 ${pages.length} 个中英文同版式路由；原成员、栏目地址保留。`);
