// Gatsby 构建前生成中文页面上下文及静态资源；不改原路由和部署设置。
import {readFile, writeFile, mkdir, cp, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {repoRoot, refreshRoot, copyTeamImages} from './legacy-content.mjs';

const cache=path.join(refreshRoot,'.work/gatsby');
const generated=path.join(cache,'source');
const assets=path.join(repoRoot,'static/academic/assets');
await mkdir(cache,{recursive:true});
const result=spawnSync(process.execPath,[path.join(refreshRoot,'scripts/build_c.mjs')],{cwd:refreshRoot,env:{...process.env,BUILD_C_OUTPUT:generated},encoding:'utf8'});
if(result.status!==0)throw new Error(result.stderr||result.stdout||result.error?.message||'中文页面生成失败');
console.log(result.stdout.trim());
// 只清理此构建步骤拥有的资源目录，避免删除页面或遗留已撤下的素材。
await rm(assets,{recursive:true,force:true});
await mkdir(assets,{recursive:true});
for(const directory of ['css','js','fonts','images','files'])await cp(path.join(refreshRoot,'assets',directory),path.join(assets,directory),{recursive:true,filter:source=>!/\.(?:md|json)$/i.test(source)}).catch(error=>{if(error.code!=='ENOENT')throw error});
await copyTeamImages(path.join(assets,'images/team'));
const manifest=JSON.parse(await readFile(path.join(generated,'generated-pages.json'),'utf8'));
const canonical={
 'index.html':'/','team.html':'/team-zh/','research.html':'/research-zh/','publications.html':'/publications-zh/','news.html':'/news-zh/',
 'join.html':'/join-us-zh/','alumni.html':'/alumni/','repository.html':'/repository/','resources.html':'/resources/','life.html':'/life/','about.html':'/about/'
};
for(const file of manifest){
 if(file.startsWith('people/'))canonical[file]='/'+path.posix.basename(file,'.html')+'-zh/';
 if(file.startsWith('news/'))canonical[file]='/news/'+path.posix.basename(file,'.html')+'/';
}
const pages=[];
for(const file of manifest){
 let html=await readFile(path.join(generated,file),'utf8');
 html=html.replace(/\b(href|src)="([^"]*)"/g,(_,attr,value)=>{
  if(/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value))return `${attr}="${value}"`;
  const [,pathname,suffix='']=value.match(/^([^?#]*)([\s\S]*)$/);
  const original=path.posix.normalize(path.posix.join('c',path.posix.dirname(file),pathname));
  if(original.startsWith('assets/'))return `${attr}="/academic/${original}${suffix}"`;
  const key=original.startsWith('c/')?original.slice(2):null;
  if(!key||!canonical[key])throw new Error(`无匹配的 Gatsby 路由：${file} -> ${value}`);
  return `${attr}="${canonical[key]}${suffix}"`;
 });
 let body=html.match(/<body>([\s\S]*?)<\/body>/)[1];
 const englishPath=file.startsWith('people/')?'/'+path.posix.basename(file,'.html')+'/':({
  'index.html':'/en/','team.html':'/team/','research.html':'/research/','publications.html':'/publications/','news.html':'/news/','join.html':'/join-us/'
 }[file]||'/en/');
 body=body.replace('<div class="footer-links">',`<div class="footer-links"><a href="${englishPath}" lang="en">English</a>`);
 pages.push({path:canonical[file],title:html.match(/<title>(.*?)<\/title>/)[1],body,original:file});
}
pages.push({...pages.find(p=>p.path==='/'),path:'/home-zh/',canonical:'/'});
await writeFile(path.join(cache,'pages.json'),JSON.stringify(pages));
await writeFile(path.join(cache,'routes.json'),JSON.stringify(pages.map(({path,original})=>({path,original})),null,2)+'\n');
console.log(`已准备 ${pages.length} 个 Gatsby 中文路由，保留英文入口与原成员路径。`);
