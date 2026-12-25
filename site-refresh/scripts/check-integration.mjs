// 验证内容适配和原有地址，测试修改只发生在隔离目录。
import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir, cp, access, readdir} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import crypto from 'node:crypto';
import {repoRoot,refreshRoot,readLegacyContent} from './legacy-content.mjs';

const json=async file=>JSON.parse(await readFile(file,'utf8'));
const source=path.join(repoRoot,'src/assets/data');
const data=await readLegacyContent();
assert.equal(data.name,'iSys 实验室');
assert.equal(data.englishName,'iSys Laboratory');
const englishData=await readLegacyContent('en');
assert.equal(englishData.name,'iSys Laboratory');
assert.equal(englishData._language,'en');
assert.equal(englishData.members.length,data.members.length);
assert.equal(englishData.papers.length,data.papers.length);
assert.deepEqual(englishData.research.map(r=>r.id),data.research.map(r=>r.id),'研究方向语言切换需使用同一锚点');
assert.equal(englishData.members[0].name,englishData.members[0]._source.name.en);
assert(englishData.introduction.includes('CCF-recommended Class A conferences'));
const gatsbyConfig=JSON.parse(JSON.stringify((await import(pathToFileURL(path.join(repoRoot,'gatsby-config.js')))).default));
const analytics=gatsbyConfig.plugins.find(p=>p.resolve==='gatsby-plugin-google-gtag');
assert(!analytics,'旧统计脚本当前停用；启用访客统计前需实验室确认');
const [conference,journal,team,news,alumni]=await Promise.all([
 'publications/conference_papers.json','publications/journal_papers.json','team/team.json','news/news.json','team/alumni.json'
].map(file=>json(path.join(source,file))));
assert.equal(data.papers.length,conference.length+journal.length);
assert.equal(data.members.length,team.length);assert.equal(data.news.length,news.length);assert.equal(data.alumni.length,alumni.length);
for(const key of ['papers','members','news','research'])assert.equal(new Set(data[key].map(r=>r.id)).size,data[key].length,`${key} 标识重复`);
for(const row of [...conference,...journal])assert(data.papers.some(p=>p._source.paper_id===row.paper_id&&p.title===row.title.replace(/\*\*/g,'')));
// 已核对出版记录的论文不能退回旧的 Accepted/缺年份状态。
const publicationYears=await json(path.join(refreshRoot,'assets/content/publication-years.json'));
for(const record of publicationYears.records){
 const paper=data.papers.find(p=>p._source.paper_id===record.paperId);
 assert(paper&&paper.year===record.year,record.paperId+' 出版年份需与已核验卷期一致');
 assert.equal(paper.venue,record.publication.replace(/\*\*/g,''));
 assert(!/^Accepted\b/.test(paper.venue),record.paperId+' 已发表论文不应继续标注 Accepted');
 assert.equal(englishData.papers.find(p=>p.id===paper.id).year,record.year);
}
// 同名会议/期刊论文必须分别关联原论文，不能把会议 DOI 和配图误用于期刊。
const c=data.papers.find(p=>p._source.paper_id==='C6'),j=data.papers.find(p=>p._source.paper_id==='J8');
if(c&&j){assert.notEqual(c.id,j.id);assert.notEqual(c.image,j.image);assert.notEqual(c.paperUrl,j.paperUrl);}
const figureManifest=await json(path.join(refreshRoot,'assets/content/paper-figures.json'));
assert.equal(figureManifest.figures.length,data.papers.filter(p=>p.image).length,'每张论文配图需保留对应的来源记录');
assert.equal(new Set(figureManifest.figures.map(f=>f.paperId)).size,figureManifest.figures.length,'配图来源不得重复关联同一论文');
for(const figure of figureManifest.figures){
 const paper=data.papers.find(p=>p.id===figure.paperId);
 assert(paper&&paper.image===figure.image,'配图来源需匹配现有论文 ID');
 assert.equal(paper.imageSourceUrl,figure.sourceUrl,'论文图源链接需对应来源记录');
 if(['confirmed-for-lab-website','lab-authorized-public-website'].includes(figure.permission?.status)){
  assert.equal(paper.imagePermission?.status,figure.permission.status);
  assert.equal(paper.imageCredit,figure.imageCredit);
  assert.equal(paper.imageSourcePageUrl,figure.sourcePageUrl);
  assert.equal(englishData.papers.find(p=>p.id===paper.id).imageCaption,paper.imageCaptionEn,'英文图注应保留署名及版权信息');
 }
 await access(path.join(refreshRoot,figure.image));
}

const sandbox=path.join(refreshRoot,'.work','bridge-test-'+crypto.randomBytes(5).toString('hex'));
await mkdir(path.join(sandbox,'site-refresh/scripts'),{recursive:true});
await cp(source,path.join(sandbox,'src/assets/data'),{recursive:true});
await cp(path.join(repoRoot,'src/assets/images/team'),path.join(sandbox,'src/assets/images/team'),{recursive:true});
await cp(path.join(refreshRoot,'assets/content'),path.join(sandbox,'site-refresh/assets/content'),{recursive:true});
await cp(path.join(refreshRoot,'scripts/legacy-content.mjs'),path.join(sandbox,'site-refresh/scripts/legacy-content.mjs'));
const adapter=await import(pathToFileURL(path.join(sandbox,'site-refresh/scripts/legacy-content.mjs')));
let fixture=await adapter.readLegacyContent();
const unchangedFiles=['publications/conference_papers.json','publications/journal_papers.json','team/team.json','news/news.json','team/alumni.json'];
const originalTexts=await Promise.all(unchangedFiles.map(file=>readFile(path.join(sandbox,'src/assets/data',file),'utf8')));
await adapter.writeLegacyContent(fixture);
for(const [i,file] of unchangedFiles.entries())assert.equal(await readFile(path.join(sandbox,'src/assets/data',file),'utf8'),originalTexts[i],`未改内容不应重写原文件：${file}`);
const english=fixture.members[0]._source.about_me.en;
const slug=fixture.members[0].id,newsID=fixture.news[0].id;
fixture.members[0].biography.push('测试中文简介往返。');
fixture.members[0].education.push('测试学位 | 测试专业 | 2000 - 2001');
fixture.members[0].awards.push('测试荣誉');
fixture.papers[0].authors+=' (fixture)';
fixture.introduction+='\n\n测试简介段落。';
fixture.news[0].description+=' 测试新闻正文更新。';
await adapter.writeLegacyContent(fixture);
let after=await adapter.readLegacyContent();
assert.equal(after.members[0]._source.about_me.en,english,'中文编辑不应覆盖英文');
assert.equal(after.members[0].id,slug);assert.equal(after.news[0].id,newsID);
assert(after.members[0].biography.includes('测试中文简介往返。'));
assert(after.papers[0].authors.endsWith('(fixture)'));
for(const original of data.papers.filter(p=>p.fullTextStatus==='not-public')){
 const saved=after.papers.find(p=>p.id===original.id);
 assert.equal(saved.fullTextStatus,'not-public','表单保存需保留全文未公开状态');
 assert.equal(saved.excludeFromProfiles,original.excludeFromProfiles,'表单保存需保留暂不更新个人主页的设置');
 assert.equal(saved.publicationStatus,original.publicationStatus,'表单保存需保留录用状态');
}
assert(after.introduction.endsWith('测试简介段落。'));
assert(after.news[0].description.endsWith('测试新闻正文更新。'));
const nativeTeam=await json(path.join(sandbox,'src/assets/data/team/team.json'));
assert.deepEqual(nativeTeam[0].education.en,team[0].education.en);
assert.deepEqual(nativeTeam[0].major_awards.en,team[0].major_awards.en);
// 第二次保存和添加、删除原 JSON 记录，也应继续生效，不能回到旧快照。
after.news[0].title='测试第二次保存';await adapter.writeLegacyContent(after);
assert.equal((await adapter.readLegacyContent()).news[0].title,'测试第二次保存');
const nativeFile=path.join(sandbox,'src/assets/data/publications/conference_papers.json');
const native=await json(nativeFile);
native.unshift({paper_id:'COMPAT_TEST',title:'Fixture paper',authors:'Fixture author',publication:'A fixture venue, 2030.',links:[],custom_preserved:'keep'});
await writeFile(nativeFile,JSON.stringify(native));
after=await adapter.readLegacyContent();
assert.equal(after.papers.length,data.papers.length+1);
assert.equal(after.papers[0].title,'Fixture paper');assert.equal(after.papers[0].year,2030);
await adapter.writeLegacyContent(after);assert.equal((await json(nativeFile))[0].custom_preserved,'keep');
await writeFile(nativeFile,JSON.stringify(native.slice(1)));
assert.equal((await adapter.readLegacyContent()).papers.length,data.papers.length);
console.log(`内容兼容检查通过：${data.papers.length} 篇论文、${data.members.length} 位成员、${data.news.length} 条新闻；表单往返、英文保留、直接增删原 JSON 均通过。`);

if(process.argv.includes('--built')){
 const publicRoot=path.join(repoRoot,'public');
 const pages=await json(path.join(refreshRoot,'.work/gatsby/pages.json'));
 const pageMap=new Map(pages.map(page=>[page.path,page]));
 assert.equal(pageMap.get('/').language,'en','默认入口应直接显示英文');
 assert.equal(pageMap.get('/home-zh/').language,'zh','中文首页需保留固定地址');
 assert.equal(pageMap.get('/en/').language,'en','旧英文入口需继续可用');
 assert.equal(pageMap.get('/en/').canonical,'/','英文别名规范地址应为根首页');
 for(const [language,home] of [['zh','/home-zh/'],['en','/']]){
  for(const page of pages.filter(p=>p.language===language)){
   assert(page.body.includes(`class="lab-name" href="${home}"`),page.path+' 标识应返回同语言首页');
  }
 }
 const checked=new Set();let localLinks=0;
 const stylesheetVersions=new Map();
 const routeFile=route=>path.join(publicRoot,route.replace(/^\//,''),route.endsWith('/')?'index.html':'');
 for(const {path:route} of pages){
  const file=routeFile(route),html=await readFile(file,'utf8');
  assert(html.includes('academic-site'),route+' 未使用新版模板');
  assert(html.includes('iSys'),route+' 缺少新实验室名称');
  assert(!/ERAS Research Group|ERAS 研究小组|Efficient, Reliable, and Advanced System Research Group/.test(html),route+' 仍显示旧名称');
  const current=pageMap.get(route);
  const other=current.language==='zh'?'en':'zh';
  const alternate=pageMap.get(current.alternates[other]);
  assert(alternate&&alternate.original===current.original&&alternate.language===other,route+' 语言切换未对应当前页面');
  assert(html.includes(`data-language-switch href="${alternate.path}"`),route+' 缺少对应语言切换');
  assert(html.includes('typography.css'),route+' 缺少共享字体规则');
  assert.equal(current.stylesheets.length,current.original==='index.html'?4:3,route+' 样式加载顺序或数量错误');
  for(const href of current.stylesheets){
   const match=href.match(/^\/academic\/assets\/css\/([a-z-]+\.css)\?v=([a-f0-9]{12})$/);
   assert(match,route+' 样式缺少内容版本号：'+href);
   if(!stylesheetVersions.has(match[1]))stylesheetVersions.set(match[1],crypto.createHash('sha256').update(await readFile(path.join(publicRoot,'academic/assets/css',match[1]))).digest('hex').slice(0,12));
   assert.equal(match[2],stylesheetVersions.get(match[1]),route+' 样式版本与构建文件不一致');
   assert(html.includes(`href="${href}"`),route+' 未加载对应版本的样式');
  }
  if(current.original==='index.html')assert(!html.includes('home-section-kicker'),route+' 仍有多余的简介副标题');
  assert(html.includes('class="nav-secondary"'),route+' 缺少中英双行导航');
  for(const [,raw] of html.matchAll(/\b(?:href|src)="([^"]*)"/g)){
   const href=raw.replace(/&amp;/g,'&');if(/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href))continue;
   const parsed=new URL(href,'https://local.test'+route);
   if(parsed.origin!=='https://local.test')continue;
   const target=parsed.pathname.endsWith('/')?routeFile(parsed.pathname):path.join(publicRoot,decodeURIComponent(parsed.pathname));
   await access(target).catch(()=>{throw new Error(`无效站内链接：${route} -> ${href}`)});
   if(parsed.hash&&target.endsWith('.html')){
    const text=await readFile(target,'utf8');
    assert(text.includes(`id="${decodeURIComponent(parsed.hash.slice(1))}"`),`${route} -> ${href} 锚点不存在`);
   }
   checked.add(parsed.pathname);localLinks++;
  }
 }
 for(const route of ['/en/','/team/','/research/','/publications/','/news/','/join-us/',...team.flatMap(m=>['/'+m.slug+'/','/'+m.slug+'-zh/'])])await access(routeFile(route));
 const nameKey=value=>value.toLowerCase().replace(/[^a-z]/g,'');
 for(const member of team){
  const expected=data.papers.filter(p=>!p.excludeFromProfiles&&p.authors.split(/,|，|\band\b/).some(author=>nameKey(author)===nameKey(member.name.en))).map(p=>p.id).sort();
  for(const suffix of ['','-zh']){
   const route='/'+member.slug+suffix+'/',html=await readFile(routeFile(route),'utf8');
   const list=html.match(/<ul class="profile-papers">([\s\S]*?)<\/ul>/)?.[1]||'';
   const actual=[...list.matchAll(/href="[^"#]*#([^"#]+)"/g)].map(match=>match[1]).sort();
   assert.deepEqual(actual,expected,route+' 必须包含该成员参与的全部论文，不限第一作者');
  }
 }
 for(const forbidden of ['editor','content','scripts','.work','temp_r'])await assert.rejects(access(path.join(publicRoot,'academic',forbidden)));
 await assert.rejects(access(path.join(publicRoot,'site-refresh','temp_r')));
 const sitemapIndex=await readFile(path.join(publicRoot,'sitemap-index.xml'),'utf8');assert(sitemapIndex.includes('sitemap-0.xml'));
 const sitemap=await readFile(path.join(publicRoot,'sitemap-0.xml'),'utf8');assert(sitemap.includes('/publications-zh/'));assert(sitemap.includes('/en/'));
 for(const route of ['/publications/','/publications-zh/']){
  const html=await readFile(routeFile(route),'utf8');
  assert(html.includes('data-publication-category="journal"'),route+' 缺少期刊论文分栏');
  assert(html.includes('data-publication-category="conference"'),route+' 缺少会议论文分栏');
  assert(html.indexOf('data-publication-category="conference"')<html.indexOf('data-publication-category="journal"'),route+' 会议应显示在期刊之前');
  for(const record of publicationYears.records){
   const paper=data.papers.find(p=>p._source.paper_id===record.paperId);
   assert(html.includes(`id="${paper.id}" data-entry data-category="journal" data-year="${record.year}"`),route+' '+record.paperId+' 年份分组错误');
  }
  if(data.papers.every(p=>p.year))assert(!html.includes('未注明年份')&&!html.includes('Year not specified'),route+' 已有年份的条目不应显示未知年份');
 }
 console.log(`构建检查通过：${pages.length} 个中英文路由、所有原成员地址与双向语言切换、${localLinks} 个链接与资源引用（${checked.size} 个目标）；编辑器和内容源未发布。`);
}
