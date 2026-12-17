// 仅本机编辑服务，无数据库、无对外监听。候选内容先验证和构建，再保存。
import http from 'node:http';
import {readFile,writeFile,mkdir,readdir,cp,unlink,stat} from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {projectRoot as root,readContent,contentFile,validateContent,writeCompatibility} from './content-store.mjs';
import {copyTeamImages} from './legacy-content.mjs';
const run=promisify(execFile);
const port=Number(process.env.EDITOR_PORT||4180);
const work=path.join(root,'.work/editor');
const backups=path.join(work,'backups');
await mkdir(backups,{recursive:true});
await copyTeamImages(path.join(root,'assets/images/team'));
const token=crypto.randomBytes(24).toString('hex');
const revision=data=>crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
let busy=false;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8'};
function send(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
async function body(req){let bytes=0;const chunks=[];for await(const chunk of req){bytes+=chunk.length;if(bytes>16*1024*1024)throw new Error('请求过大，文件请控制在 10MB 内');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
async function stage(data,name){
  validateContent(data);
  // 图片和 PDF 必须实际存在，防止保存后页面出现破图。
  for(const item of [...data.members,...data.life,...data.research,...data.papers,...data.news])for(const field of ['image','pdfUrl']){
    const value=item[field];if(value?.startsWith('assets/')){
      try{if(!(await stat(path.join(root,value))).isFile())throw new Error('not a file');}
      catch(error){if(error.code&&error.code!=='ENOENT')throw error;throw new Error(`未找到本地文件 ${value}，请重新上传或清空该路径。`);}
    }
  }
  const stageDir=path.join(work,name);await mkdir(stageDir,{recursive:true});
  const input=path.join(stageDir,'content.json');await writeFile(input,JSON.stringify(data,null,2)+'\n');
  await run(process.execPath,[path.join(root,'scripts/build_c.mjs')],{cwd:root,env:{...process.env,CONTENT_FILE:input,BUILD_C_OUTPUT:path.join(stageDir,'c')},timeout:60000,maxBuffer:1024*1024});
  return stageDir;
}
async function commit(data,stageDir){
  const previous=await readContent();
  const backupName=new Date().toISOString().replace(/[:.]/g,'-')+'-'+crypto.randomBytes(3).toString('hex')+'.json';
  await writeFile(path.join(backups,backupName),JSON.stringify(previous,null,2)+'\n');
  const out=path.join(root,'c');
  let oldManifest=[];try{oldManifest=JSON.parse(await readFile(path.join(out,'generated-pages.json'),'utf8'));}catch{}
  const current=JSON.parse(await readFile(path.join(stageDir,'c/generated-pages.json'),'utf8'));
  try{
    await writeFile(contentFile,JSON.stringify(data,null,2)+'\n');
    await writeCompatibility(data);
    await cp(path.join(stageDir,'c'),out,{recursive:true});
    for(const name of oldManifest)if(!current.includes(name)&&/^(?:news\/|people\/)?[a-z0-9-]+\.html$/.test(name))await unlink(path.join(out,name)).catch(error=>{if(error.code!=='ENOENT')throw error;});
  }catch(error){
    await writeFile(contentFile,JSON.stringify(previous,null,2)+'\n');await writeCompatibility(previous);
    await run(process.execPath,[path.join(root,'scripts/build_c.mjs')],{cwd:root,timeout:60000}).catch(()=>{});
    throw new Error('保存失败，已回退内容；原内容备份为 '+backupName+'。'+error.message);
  }
  return backupName;
}
const server=http.createServer(async(req,res)=>{
  try{
    const host=req.headers.host;
    if(![`127.0.0.1:${port}`,`localhost:${port}`].includes(host)){send(res,403,{error:'只允许本机访问'});return;}
    const url=new URL(req.url,`http://${host}`);
    if(url.pathname.startsWith('/api/')){
      if(req.headers.origin&&req.headers.origin!==`http://${host}`){send(res,403,{error:'来源不匹配'});return;}
      if(req.method==='GET'&&url.pathname==='/api/content'){
        const content=await readContent();send(res,200,{content,revision:revision(content),token});return;
      }
      if(req.method==='GET'&&url.pathname==='/api/backups'){
        const files=(await readdir(backups)).filter(n=>/^[\w-]+\.json$/.test(n)).sort().reverse();
        if(url.searchParams.has('name')){
          const name=url.searchParams.get('name');if(!files.includes(name)){send(res,404,{error:'备份不存在'});return;}
          send(res,200,{content:JSON.parse(await readFile(path.join(backups,name),'utf8'))});return;
        }send(res,200,{files});return;
      }
      if(req.method!=='POST'||req.headers['x-editor-token']!==token){send(res,403,{error:'编辑会话无效，请刷新'});return;}
      if(busy){send(res,409,{error:'另一个保存或预览正在进行，请稍后重试'});return;}
      busy=true;
      try{
        const input=await body(req);
        if(url.pathname==='/api/upload'){
          const extension=path.extname(input.name||'').toLowerCase();
          if(!['.png','.jpg','.jpeg','.webp','.pdf'].includes(extension))throw new Error('只支持 PNG、JPEG、WebP 图片与 PDF');
          const file=Buffer.from(String(input.base64||''),'base64');
          if(!file.length||file.length>10*1024*1024)throw new Error('文件应为 1 字节至 10MB');
          const valid=extension==='.pdf'?file.subarray(0,5).toString()==='%PDF-':extension==='.png'?file.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):['.jpg','.jpeg'].includes(extension)?file[0]===255&&file[1]===216:file.subarray(0,4).toString()==='RIFF'&&file.subarray(8,12).toString()==='WEBP';
          if(!valid)throw new Error('文件内容与扩展名不符');
          const relative=(extension==='.pdf'?'assets/files/':'assets/images/uploads/')+Date.now()+'-'+crypto.randomBytes(5).toString('hex')+extension;
          await mkdir(path.dirname(path.join(root,relative)),{recursive:true});await writeFile(path.join(root,relative),file);
          send(res,200,{path:relative});return;
        }
        if(!['/api/save','/api/preview'].includes(url.pathname)){send(res,404,{error:'未知操作'});return;}
        const current=await readContent();
        if(input.revision!==revision(current)){send(res,409,{error:'内容已被其他编辑窗口修改。请先导出当前草稿，再重新加载，避免覆盖他人的修改。'});return;}
        const stageDir=await stage(input.content,url.pathname==='/api/save'?'save':'preview');
        if(url.pathname==='/api/preview'){send(res,200,{url:'/preview/c/index.html'});return;}
        const backupName=await commit(input.content,stageDir);
        const saved=await readContent();
        send(res,200,{content:saved,revision:revision(saved),backup:backupName,url:'/c/index.html'});
      }finally{busy=false;}
      return;
    }
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
    let pathname=decodeURIComponent(url.pathname);
    let base=root;
    if(pathname.startsWith('/preview/c/')){base=path.join(work,'preview');pathname=pathname.slice('/preview'.length);}
    else if(pathname.startsWith('/preview/assets/'))pathname=pathname.slice('/preview'.length);
    if(pathname==='/')pathname='/editor/index.html';
    const target=path.resolve(base,'.'+pathname);const relative=path.relative(base,target);
    const rootFiles=['index.html','prototype-a.html','prototype-b.html','prototype-c.html','README.md','DESIGN.md','C_VERSION.md','CONTENT_MIGRATION.md','EDITOR_GUIDE.md'];
    if(relative.startsWith('..')||path.isAbsolute(relative)||relative.split(path.sep).some(p=>p.startsWith('.'))||(!/^(editor|assets|c|screenshots)(?:[\\/]|$)/.test(relative)&&!rootFiles.includes(relative))){
      res.writeHead(403);res.end('Forbidden');return;
    }
    const file=(await stat(target)).isDirectory()?path.join(target,'index.html'):target;
    const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:bytes);
  }catch(error){send(res,error.code==='ENOENT'?404:400,{error:error.code==='ENOENT'?'页面或资源未找到':error.message});}
});
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`本地编辑工具：http://127.0.0.1:${port}/editor/（仅本机，不用于公开部署）`));
