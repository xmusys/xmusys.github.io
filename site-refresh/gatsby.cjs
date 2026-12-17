const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const component=path.join(root,'src/components/academic/page.jsx');
let pages;
exports.prepare=()=>{
 execFileSync(process.execPath,[path.join(__dirname,'scripts/prepare.mjs')],{cwd:root,stdio:'inherit'});
 pages=JSON.parse(fs.readFileSync(path.join(__dirname,'.work/gatsby/pages.json'),'utf8'));
};
const pageMap=()=>pages||(pages=JSON.parse(fs.readFileSync(path.join(__dirname,'.work/gatsby/pages.json'),'utf8')));
exports.createPages=({actions})=>{
 for(const {path:academicPath,...context} of pageMap())actions.createPage({path:academicPath,component,context:{...context,academicPath,academicRefresh:true}});
};
exports.onCreatePage=({page,actions})=>{
 if(page.context.academicRefresh)return;
 const normalized=page.path==='/'?'/':page.path.replace(/\/$/,'')+'/';
 const context=pageMap().find(p=>p.path===normalized);
 if(context){const {path:academicPath,...content}=context;actions.deletePage(page);actions.createPage({...page,component,context:{...page.context,...content,academicPath,academicRefresh:true}});}
};
