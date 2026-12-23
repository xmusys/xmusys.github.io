// 原仓库 JSON/MDX 继续作为内容来源；此适配层只转换展示格式。
import {readFile, writeFile, readdir, mkdir, copyFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';

export const refreshRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const repoRoot=path.resolve(refreshRoot,'..');
const sourceRoot=path.join(repoRoot,'src/assets/data');
const settingsFile=path.join(refreshRoot,'assets/content/settings.json');
const displayFile=path.join(refreshRoot,'assets/content/display.json');
const readJSON=async file=>JSON.parse(await readFile(file,'utf8'));
const sourceJSON=file=>readJSON(path.join(sourceRoot,file));
const sourceText=file=>readFile(path.join(sourceRoot,file),'utf8');
const digest=value=>crypto.createHash('sha256').update(value).digest('hex').slice(0,16);
export const plain=value=>String(value||'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/\*\*|__|`/g,'').trim();
const lang=value=>typeof value==='string'?value:value?.zh||value?.en||'';
const paras=value=>plain(value).split(/\n\s*\n|\n/).map(s=>s.trim()).filter(Boolean);
const normalizeDate=value=>String(value).split('-').map((part,i)=>i?part.padStart(2,'0'):part).join('-');
const roleMap={'Faculty':'教师','Postdoc':'博士后','PhD Student':'博士生','MS Student':'硕士生','Research Assistant':'科研助理','Engineer':'工程技术'};
const degreeMap=Object.fromEntries(Object.entries(roleMap).map(([a,b])=>[b,a]));
const mdParagraphs=md=>md.replace(/^# .*$/gm,'').replace(/^\*[^*\n]+\*\s*$/gm,'').replace(/<[^>]+\/>/g,'').trim();
const listItems=md=>[...md.matchAll(/^\s*-\s+(.+)$/gm)].map(m=>plain(m[1]));

export async function readLegacyContent(language='zh'){
  if(!['zh','en'].includes(language))throw new Error('Unsupported language');
  const pick=value=>typeof value==='string'?value:value?.[language]||value?.zh||value?.en||'';
  const english=await readJSON(path.join(refreshRoot,'assets/content/english.json'));
  const [settings,display,conference,journal,team,news,alumni,home,join,research]=await Promise.all([
    readJSON(settingsFile),readJSON(displayFile),sourceJSON('publications/conference_papers.json'),sourceJSON('publications/journal_papers.json'),
    sourceJSON('team/team.json'),sourceJSON('news/news.json'),sourceJSON('team/alumni.json'),sourceText(`home/home_${language}.mdx`),sourceText(`join_us/join_us_${language}.mdx`),sourceText(`research/research_${language}.mdx`)
  ]);
  const photos=await readdir(path.join(repoRoot,'src/assets/images/team'));
  const members=team.map(source=>{
    const extra=display.members[source.slug]||{};
    const photo=photos.find(file=>path.parse(file).name===source.photo);
    const nativeLinks=source.links||[];
    return {...extra,id:source.slug,name:pick(source.name),nativeName:source.name.zh||'',englishName:source.name.en||'',role:roleMap[source.degree]||'科研助理',
      image:photo?'assets/images/team/'+photo:'assets/images/member-placeholder.svg',
      emails:nativeLinks.filter(l=>l.type==='email').map(l=>l.url.replace(/^mailto:/,'')),
      biography:paras(pick(source.about_me)),education:(source.education?.[language]||source.education?.en||source.education?.zh||[]).map(e=>[e.degree,e.major,e.period].filter(Boolean).join(' | ')),
      awards:source.major_awards?.[language]||source.major_awards?.en||[],_source:source};
  });
  const papers=[...conference.map(s=>[s,'Conference Papers']),...journal.map(s=>[s,'Journal Papers'])].map(([source,category])=>{
    const extra=display.papers[source.paper_id]||{};
    if(extra.sourceTitle&&plain(extra.sourceTitle)!==plain(source.title))console.warn('论文题名已变化，保留原 ID；请核对配图与链接：'+source.paper_id);
    const links=source.links||[];
    const link=types=>links.find(l=>types.includes(l.type?.toLowerCase()))?.url;
    const venue=plain(source.publication);
    const short=source.publication.match(/\*\*([^*]+)\*\*/)?.[1]||extra.venueShort||'';
    const year=Number(venue.match(/\b20\d{2}\b/)?.[0]||((''+short).match(/['’](\d{2})/)?.[1]?'20'+short.match(/['’](\d{2})/)[1]:0))||extra.year||null;
    const figureRef=extra.imageFigure&&(/^(?:Table|Figure)\s/i.test(extra.imageFigure)?extra.imageFigure:`Figure ${extra.imageFigure}`);
    const visualKind=extra.imageKind==='table'?'Representative table':'Representative figure';
    return {...extra,...(language==='en'&&extra.image?{imageAlt:`${visualKind} from ${plain(source.title)}`,imageCaption:extra.imageCaptionEn||(figureRef?`${figureRef} · ${visualKind}`:visualKind)}:{}),id:extra.id||'paper-'+source.paper_id.toLowerCase(),title:plain(source.title),authors:plain(source.authors),venue,description:venue,venueShort:short,year,category,
      paperUrl:link(['paper','doi','publisher'])||extra.paperUrl||null,pdfUrl:link(['pdf'])||extra.pdfUrl||null,arxivUrl:link(['arxiv'])||extra.arxivUrl||null,codeUrl:link(['code','github'])||extra.codeUrl||null,
      homepage:extra.homepage??true,_source:source};
  });
  const newsRows=news.map(source=>{
    const id=source.site_id||'news-'+digest(source.date+'\n'+lang(source.content));
    const extra=display.news[id]||{};
    const description=plain(pick(source.content));
    const related=[...pick(source.content).matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>({text:m[1],url:'https://xmusys.github.io/'+m[2].replace(/^\//,'')}));
    return {...extra,id,date:normalizeDate(source.date),description,text:description,
      title:language==='en'?(english.news[id]||description):(extra.sourceText===lang(source.content)?extra.title:description),
      type:extra.type||(/接收|录用|论文/.test(description)?'学术成果':'团队动态'),links:related,
      relatedMemberIds:[...new Set([...(extra.relatedMemberIds||[]),...related.map(l=>l.url.split('/').filter(Boolean).pop().replace(/-zh$/,''))])].filter(id=>members.some(m=>m.id===id)),
      homepage:extra.homepage??true,_source:source};
  });
  const directions=[...research.matchAll(/^##\s+(.+)\r?\n([\s\S]*?)(?=^##\s|$(?![\s\S]))/gm)].map(([,heading,body])=>{
    const title=heading.trim(),extra=settings.research.find(r=>r.title===title||english.research[r.id]?.title.toLowerCase()===title.toLowerCase())||{};
    const prose=body.replace(/^\s*- .+$/gm,'').replace(/^---\s*$/gm,'').trim();
    const localized=language==='en'?english.research[extra.id]||{}:{};
    return {...extra,...localized,...(language==='en'&&extra.image?{image:extra.image.replace('research/','research/en/')}:{}),id:extra.id||'research-'+digest(title),title:localized.title||title,en:language==='en'?'':extra.en||'',description:plain(prose)||localized.description||extra.description||title,details:listItems(body),_sourceHeading:title};
  });
  const joinIntro=join.split(/^---\s*$/m)[0].replace(/^# .+$/gm,'').replace(/^\s*- .+$/gm,'').trim();
  return {...settings,...(language==='en'?{name:english.name,affiliation:english.affiliation,address:english.address,introductionHighlights:english.introductionHighlights}:{}),_language:language,introduction:mdParagraphs(home),members,papers,news:newsRows,
    life:settings.life.map(item=>({...item,title:language==='en'?english.life[item.title]||item.title:item.title})),
    alumni:alumni.map(source=>({name:pick(source.name),year:source.year,degree:pick(source.degree),firstJob:pick(source.first_job),destination:pick(source.first_job),homepage:true,_source:source})),
    research:directions,join:{...settings.join,description:plain(joinIntro),items:listItems(join.split(/^---\s*$/m)[0])},
    _sourceRevision:digest(JSON.stringify([conference,journal,team,news,alumni,home,join,research,settings,display,english]))};
}

export async function writeLegacyContent(data){
  if(data._language&&data._language!=='zh')throw new Error('英文内容请编辑原英文 JSON/MDX，避免覆盖中文资料');
  const before=await readLegacyContent();
  const oldSettings=await readJSON(settingsFile);
  const display={papers:{},members:{},news:{}};
  const writes=new Map();
  const json=(name,value)=>writes.set(path.join(sourceRoot,name),JSON.stringify(value,null,2)+'\n');
  const paperRows=data.papers.map(p=>{
    const source={...p._source};
    const previous=before.papers.find(row=>row.id===p.id);
    source.paper_id=source.paper_id||p.id.toUpperCase();
    if(!previous||p.title!==previous.title)source.title=p.title;
    if(!previous||p.authors!==previous.authors)source.authors=p.authors;
    if(plain(source.publication)!==p.venue)source.publication=p.venue;
    source.links=source.links||[];
    for(const [field,type] of [['pdfUrl','pdf'],['arxivUrl','arxiv'],['paperUrl','paper'],['codeUrl','code']]){
      if(previous&&p[field]===previous[field])continue;
      source.links=source.links.filter(link=>link.type!==type);
      if(p[field])source.links.push({type,url:p[field]});
    }
    const {title,authors,venue,category,description,_source,...extra}=p;
    display.papers[source.paper_id]={...extra,sourceTitle:p.title};
    return {source,category:p.category};
  });
  json('publications/conference_papers.json',paperRows.filter(p=>p.category==='Conference Papers').map(p=>p.source));
  json('publications/journal_papers.json',paperRows.filter(p=>p.category!=='Conference Papers').map(p=>p.source));
  const team=[];
  for(const m of data.members){
    const source={...m._source};source.slug=m.id;
    const previous=before.members.find(row=>row.id===m.id);
    if(!previous||m.name!==previous.name||m.englishName!==previous.englishName)source.name={...source.name,zh:m.name,en:m.englishName};
    if(!previous||m.role!==previous.role){source.degree=degreeMap[m.role]||'Research Assistant';source.position={...source.position,zh:m.role==='教师'?'教授':m.role};}
    if(!previous||JSON.stringify(m.emails)!==JSON.stringify(previous.emails)){source.links=(source.links||[]).filter(l=>l.type!=='email');source.links.push(...m.emails.map(email=>({type:'email',url:'mailto:'+email})));}
    if(!previous||JSON.stringify(m.biography)!==JSON.stringify(previous.biography))source.about_me={...source.about_me,zh:m.biography.join('\n\n')};
    if(!previous||JSON.stringify(m.education)!==JSON.stringify(previous.education))source.education={...source.education,zh:m.education.map(text=>{const [degree,major,...period]=text.split(/\s*\|\s*/);return {degree,major:major||'',period:period.join(' | ')};})};
    if(!previous||JSON.stringify(m.awards)!==JSON.stringify(previous.awards))source.major_awards={...source.major_awards,zh:m.awards};
    if(!previous||m.image!==previous.image){
      if(m.image.endsWith('member-placeholder.svg'))source.photo='default';
      else {const sourceImage=path.join(refreshRoot,m.image);
        const basename=path.basename(m.image);await copyFile(sourceImage,path.join(repoRoot,'src/assets/images/team',basename));source.photo=path.parse(basename).name;}
    }
    const {id,name,englishName,role,biography,education,awards,emails,image,_source,...extra}=m;
    display.members[m.id]=extra;team.push(source);
  }
  json('team/team.json',team);
  json('news/news.json',data.news.map(n=>{
    const source={...n._source,site_id:n.id};
    if(normalizeDate(source.date)!==n.date)source.date=n.date;
    if(plain(lang(source.content))!==n.description)source.content={...source.content,zh:n.description};
    const {date,description,text,links,_source,...extra}=n;display.news[n.id]={...extra,sourceText:lang(source.content)};
    return source;
  }));
  json('team/alumni.json',data.alumni.map(a=>({...a._source,name:{...a._source?.name,zh:a.name},degree:{...a._source?.degree,zh:a.degree},year:a.year,first_job:{...a._source?.first_job,zh:a.firstJob||a.destination||''}})));
  if(data.introduction!==before.introduction)writes.set(path.join(sourceRoot,'home/home_zh.mdx'),'# 欢迎来到 iSys 实验室！\n\n*高效、可靠、先进的系统研究小组*\n\n'+data.introduction+'\n\n<HomeCarousel />\n');
  if(JSON.stringify(data.join)!==JSON.stringify(before.join))writes.set(path.join(sourceRoot,'join_us/join_us_zh.mdx'),'# 加入我们\n\n'+data.join.description+'\n\n'+data.join.items.map(t=>'- '+t).join('\n')+'\n\n---\n\n# 联系方式\n\n<EmailIcon /> '+data.contact+', '+data.alternateContact+'\n\n<PositionIcon /> '+data.address+'\n');
  if(JSON.stringify(data.research)!==JSON.stringify(before.research))writes.set(path.join(sourceRoot,'research/research_zh.mdx'),'# 研究领域\n\n'+data.research.map(r=>'## '+r.title+'\n\n'+r.description+'\n\n'+r.details.map(t=>'- '+t).join('\n')).join('\n\n---\n\n')+'\n');
  const {papers,members,news,alumni,introduction,_sourceRevision,_language,...settings}=data;
  settings.research=data.research.map(({details,_sourceHeading,...r})=>r);settings.join={note:data.join.note||''};
  // 只写有变化的文件；未编辑的中英文原文、格式及扩展字段保留。
  writes.set(settingsFile,JSON.stringify({...oldSettings,...settings},null,2)+'\n');
  writes.set(displayFile,JSON.stringify(display,null,2)+'\n');
  const previous=new Map();
  try{
    for(const [file,text] of writes){
      const old=await readFile(file,'utf8');
      if(file.endsWith('.json')&&JSON.stringify(JSON.parse(old))===JSON.stringify(JSON.parse(text)))continue;
      if(old!==text){previous.set(file,old);await writeFile(file,text);}
    }
  }catch(error){for(const [file,text] of previous)await writeFile(file,text);throw error;}
}

export async function copyTeamImages(destination){
  await mkdir(destination,{recursive:true});
  for(const file of await readdir(path.join(repoRoot,'src/assets/images/team')))if(/\.(png|jpe?g|webp)$/i.test(file))await copyFile(path.join(repoRoot,'src/assets/images/team',file),path.join(destination,file));
}
