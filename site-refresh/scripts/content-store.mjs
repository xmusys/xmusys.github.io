// JSON 为内容唯一来源；旧 JS 只是兼容 A/B 的输出。
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {readLegacyContent, writeLegacyContent} from './legacy-content.mjs';
export const projectRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const contentFile=path.join(projectRoot,'.work/editor/last-content.json');
export async function readContent(file=process.env.CONTENT_FILE){
  return file?JSON.parse(await readFile(file,'utf8')):readLegacyContent(process.env.BUILD_LANGUAGE||'zh');
}
export async function writeCompatibility(data){
  await writeLegacyContent(data);
}
export function validateContent(data){
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('内容必须为 JSON 对象');
  for(const key of ['name','englishName','affiliation','introduction','contact','address'])if(typeof data[key]!=='string'||!data[key].trim())throw new Error(`基本信息 ${key} 不能为空`);
  if(data.introductionHighlights!==undefined&&(!Array.isArray(data.introductionHighlights)||data.introductionHighlights.some(text=>typeof text!=='string')))throw new Error('简介加粗词句应为文字数组');
  for(const key of ['papers','news','members','alumni','research','repositories','resources','life','navigation'])if(!Array.isArray(data[key])||data[key].length>3000)throw new Error(`${key} 必须为不超过 3000 条的数组`);
  if(!data.join||!Array.isArray(data.join.items)||!data.migration)throw new Error('缺少招生说明或来源信息');
  for(const key of ['papers','news','members','research']){
    const ids=new Set();
    for(const item of data[key]){
      if(!item||typeof item!=='object'||!/^[a-z0-9][a-z0-9-]{0,99}$/.test(item.id)||ids.has(item.id))throw new Error(`${key} 条目 ID 无效或重复`);
      ids.add(item.id);
      for(const field of (key==='papers'?['title','authors','venue']:key==='news'?['title','date','description']:key==='members'?['name','role']:['title','description']))if(typeof item[field]!=='string'||!item[field].trim())throw new Error(`${key} / ${item.id} 的 ${field} 不能为空`);
    }
  }
  for(const n of data.news){
    if(!/^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(n.date))throw new Error('新闻日期应为 YYYY-MM 或 YYYY-MM-DD');
    if(n.date.length===10&&new Date(n.date+'T00:00:00Z').toISOString().slice(0,10)!==n.date)throw new Error('新闻日期不存在');
    if(n.links!==undefined&&!Array.isArray(n.links))throw new Error('新闻相关链接格式无效');
    if(n.image!==undefined&&typeof n.image!=='string')throw new Error('新闻配图应为本地图片路径，留空可不展示');
    for(const field of ['imageAlt','imageCaption'])if(n[field]!==undefined&&typeof n[field]!=='string')throw new Error('新闻图片描述应为文字');
    if(n.relatedMemberIds!==undefined&&(!Array.isArray(n.relatedMemberIds)||n.relatedMemberIds.some(id=>typeof id!=='string'||!data.members.some(m=>m.id===id))))throw new Error('新闻相关成员应填写现有成员页面标识');
  }
  for(const item of [...data.papers,...data.research]){
    if(item.image!==undefined&&item.image!==null&&typeof item.image!=='string')throw new Error('论文或方向配图应为本地图片路径');
    for(const field of ['imageAlt','imageCaption'])if(item[field]!==undefined&&item[field]!==null&&typeof item[field]!=='string')throw new Error('图片描述与图注应为文字');
  }
  for(const m of data.members){
    if(typeof m.image!=='string'||!m.image)throw new Error('成员头像不能为空，可以保留默认占位头像');
    if(!['教师','博士后','博士生','硕士生','科研助理','工程技术'].includes(m.role))throw new Error('成员角色不在支持的分类中');
    for(const key of ['emails','biography','education','awards'])if(m[key]!==undefined&&(!Array.isArray(m[key])||m[key].some(v=>typeof v!=='string')))throw new Error(`成员 ${key} 应为文字数组`);
  }
  for(const a of data.alumni)if(!a.name||!a.year||!a.degree)throw new Error('校友姓名、年份、学位/身份不能为空');
  for(const item of data.life)if(!item.title||!item.image)throw new Error('生活照片标题与图片不能为空');
  for(const item of [...data.repositories,...data.resources])if(!item.title)throw new Error('仓库或资源标题不能为空');
  for(const r of data.research)if(r.details!==undefined&&!Array.isArray(r.details))throw new Error('研究子项应为数组');
  function walk(value,key=''){
    if(typeof value==='string'){
      if(value.length>100000)throw new Error('单个字段过长');
      if(key==='image'&&value&&(!/^assets\/images\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|svg)$/.test(value)||value.split('/').includes('..')))throw new Error('图片必须使用 assets/images/ 内的本地图片');
      if(/url$/i.test(key)&&value&&!/^https?:\/\/[^\s]+$/i.test(value)&&!/^assets\/files\/[a-zA-Z0-9_.-]+\.pdf$/i.test(value))throw new Error(`${key} 必须为 http(s) 链接或本地 PDF`);
      if(key==='externalHomepage'&&value&&(!/^https?:\/\/[^\s]+$/i.test(value)||/^https?:\/\/xmusys\.github\.io(?:\/|$)/i.test(value)))throw new Error('独立个人网站不能填写旧站成员栏目');
    }else if(Array.isArray(value))value.forEach(item=>walk(item,key));
    else if(value&&typeof value==='object')for(const[k,v]of Object.entries(value)){
      if(k==='_source')continue; // 原 JSON 保留字段可含 mailto 和站内路径；公开字段仍按下方规则验证。
      if(['__proto__','constructor','prototype'].includes(k))throw new Error('字段名无效');walk(v,k);
    }
  }
  walk(data);return data;
}
