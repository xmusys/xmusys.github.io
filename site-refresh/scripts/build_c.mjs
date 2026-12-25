// C 版静态生成器：只读共享内容，生成可直接迁移的 HTML；无第三方包。
import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readContent, validateContent } from './content-store.mjs';
import {navigation,localizeMarkup} from './i18n.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const d = validateContent(await readContent());
const language=d._language||'zh';
const out = process.env.BUILD_C_OUTPUT || path.join(root, 'c');
await mkdir(out, { recursive: true });
const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const safe = value => typeof value === 'string' && /^(https?:\/\/|mailto:)/.test(value);
const yearOf = p => String(p.year || p.venue.match(/\b(?:19|20)\d{2}\b/)?.[0] || (p.publicationStatus==='accepted'?'accepted':'未注明年份'));
const yearLabel = year => year==='accepted'?'已录用':year;
const nav=navigation;
const heading = (title, href, link = '查看全部') => `<div class="block-heading"><h2>${title}</h2>${href ? `<a href="${href}">${link} <span aria-hidden="true">›</span></a>` : ''}</div>`;
const external = (url, text) => safe(url) ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(text)}<span class="external-mark" aria-hidden="true"> ↗</span></a>` : '';
const selected = (items, n) => items.filter(x => x.homepage).sort((a,b)=>(a.homepageOrder??1000)-(b.homepageOrder??1000)).slice(0,n);
const mail = address => safe('mailto:'+address) ? `<a href="mailto:${e(address)}">${e(address)}</a>` : '';
// 简介保持纯文本存储；只对编辑表单中指定的原文词句加粗，所有内容仍经过 HTML 转义。
function introductionParagraphs() {
  const highlights = [...new Set(d.introductionHighlights || [])].filter(Boolean).sort((a,b)=>b.length-a.length);
  const pattern = highlights.length ? new RegExp('('+highlights.map(text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gu') : null;
  return d.introduction.split(/\n\s*\n/).map(text=>`<p>${pattern ? text.split(pattern).map(part=>highlights.includes(part)?`<strong>${e(part)}</strong>`:e(part)).join('') : e(text)}</p>`).join('');
}

// 新闻图片只取该条新闻明确提供的配图，不自动使用成员头像。
const knownMember = url => d.members.find(m=>m.id===url.replace(/\/$/,'').split('/').pop().replace(/-zh$/,''));
function newsMembers(n) {
  const ids = new Set([...(n.relatedMemberIds || []), ...(n.links || []).map(l=>knownMember(l.url)?.id).filter(Boolean)]);
  return [...ids].map(id=>d.members.find(m=>m.id===id)).filter(Boolean);
}
function newsVisual(n, prefix = '../') {
  if(n.image) return `<figure class="news-visual news-photo"><img src="${prefix}${e(n.image)}" alt="${e(n.imageAlt || n.title)}" loading="lazy">${n.imageCaption?`<figcaption>${e(n.imageCaption)}</figcaption>`:''}</figure>`;
  return '';
}

function layout(title, active, content, relative = '', home = false) {
  const asset = relative + '../';
  const switchLink=`<a class="language-switch" data-language-switch href="https://xmusys.github.io/${language==='zh'?'':'home-zh/'}" lang="${language==='zh'?'en':'zh-CN'}" hreflang="${language==='zh'?'en':'zh-CN'}">${language==='zh'?'English':'中文'}</a>`;
  const html=`<!doctype html>
<html lang="${language==='en'?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)} · iSys 实验室 · 厦门大学</title><meta name="description" content="厦门大学 iSys 实验室，研究智能存储、新兴存储器件、纠删码、KV 存储与大模型系统。"><link rel="icon" href="${asset}assets/images/favicon.svg" type="image/svg+xml"><link rel="preload" href="${asset}assets/fonts/noto-sans-sc-academic.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${asset}assets/css/academic.css"><link rel="stylesheet" href="${asset}assets/css/visual-refresh.css"><script defer src="${asset}assets/js/academic.js"></script></head>
<body><a class="skip" href="#main">跳到正文</a><header class="site-header"><div class="identity wrap"><a class="university" href="https://www.xmu.edu.cn/" target="_blank" rel="noopener noreferrer"><span>厦门大学</span><small>XIAMEN UNIVERSITY</small></a><a class="lab-name" href="${relative}index.html"><strong>${e(d.name)}</strong><span>${e(d.englishName)}</span></a><!--LANGUAGE-SWITCH--><button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-label">菜单</span><span aria-hidden="true">☰</span></button></div><nav id="site-nav" class="site-nav" aria-label="主导航"><div class="nav-wrap wrap"><!--NAV-LINKS--></div></nav></header>
${home ? '' : `<div class="page-heading wrap"><div class="breadcrumb"><a href="${relative}index.html">首页</a><span aria-hidden="true"> / </span><span>${e(title)}</span></div><h1>${e(title)}</h1></div>`}
<main id="main" class="${home ? 'home' : 'content-page'} wrap">${content}</main>
<footer class="site-footer"><div class="footer-main wrap"><div><strong>${e(d.name)}</strong><p>${e(d.affiliation)}</p></div><div><p>联系邮箱：${mail(d.contact)}</p><p>${e(d.address)}</p></div><div class="footer-links"><a href="${relative}join.html">招生与联系</a><a href="${relative}about.html">关于我们</a></div></div><div class="footer-bottom wrap"><span>iSys Laboratory · Xiamen University</span><a href="#main">返回顶部 ↑</a></div></footer></body></html>\n`;
  const links=nav.map(([id,zh,en])=>`<a href="${relative}${id}.html"${active===id?' aria-current="page"':''}><span class="nav-primary" lang="${language==='en'?'en':'zh-CN'}">${language==='en'?en:zh}</span><span class="nav-secondary" lang="${language==='en'?'zh-CN':'en'}">${language==='en'?zh:en}</span></a>`).join('');
  const localized=localizeMarkup(html,language).replaceAll('assets/images/research-overview.svg',language==='en'?'assets/images/research/en/research-overview.svg':'assets/images/research-overview.svg');
  return localized.replace('</head>',`<link rel="stylesheet" href="${asset}assets/css/typography.css">${home?`<link rel="stylesheet" href="${asset}assets/css/homepage.css">`:''}</head>`).replace('<!--NAV-LINKS-->',links).replace('<!--LANGUAGE-SWITCH-->',switchLink);
}

function home() {
  const teacher = d.members.find(m => m.role === '教师');
  const presentation=d.homepagePresentation;
  const examples=presentation.researchExamples.map(example=>({...example,paper:d.papers.find(p=>p._source.paper_id===example.paperId)})).filter(example=>example.paper?.image);
  const exampleHeading=language==='en'?'Research in focus':'研究工作一览';
  const examplesMarkup=examples.map(({paper,name,label})=>`<article class="intro-study"><a class="intro-study-visual" href="publications.html#${e(paper.id)}" aria-label="${e(paper.title)}"><img src="../${e(paper.image)}" alt="${e(paper.imageAlt||paper.title)}" width="400" height="260" loading="lazy"></a><div class="intro-study-copy"><p class="intro-study-topic">${e(label[language])}</p><h3><a href="publications.html#${e(paper.id)}">${e(name)}<span aria-hidden="true"> ↗</span></a></h3><p class="intro-study-venue">${e(paper.venueShort)} · ${e(paper.year)}</p></div><p class="intro-study-source">${e(paper.imageCaption)}</p></article>`).join('');
  return layout('首页', 'index', `<section class="home-cover" aria-labelledby="home-title"><div class="home-cover-copy"><p class="home-cover-affiliation">${e(d.affiliation)}</p><h1 id="home-title">${e(d.name)}</h1><p class="home-cover-focus">${e(presentation.focus[language])}</p><p class="home-cover-themes">${e(presentation.themes[language])}</p></div><figure class="home-cover-media"><img src="../${e(presentation.coverImage)}" width="760" height="475" alt="${e(presentation.coverAlt[language])}" fetchpriority="high"><figcaption>${language==='en'?'Xiamen University':'厦门大学'}</figcaption></figure></section>
<section class="home-intro" aria-labelledby="home-intro-title"><div class="block-heading"><h2 id="home-intro-title">${language==='en'?'About iSys':'实验室简介'}</h2><span class="home-section-kicker" lang="${language==='en'?'zh-CN':'en'}">${language==='en'?'关于实验室':'ABOUT iSYS'}</span></div><div class="home-intro-layout"><div class="home-intro-copy">${introductionParagraphs()}<p class="intro-sub"><a href="people/${e(teacher.id)}.html">沈志荣教授介绍<span aria-hidden="true"> ↗</span></a><a href="join.html">招生与联系<span aria-hidden="true"> ↗</span></a></p></div><aside class="intro-research" aria-labelledby="intro-research-title"><h3 id="intro-research-title">${exampleHeading}</h3>${examplesMarkup}</aside></div></section>
<section class="home-research">${heading('研究方向','research.html','详细介绍')}<ul class="research-brief">${d.research.map(r=>`<li>${r.image?`<a class="research-image-link" href="research.html#${e(r.id)}"><img src="../${e(r.image)}" alt="${e(r.imageAlt||r.title+'研究示意图')}" width="880" height="500" loading="lazy"></a>`:''}<h3><a href="research.html#${e(r.id)}">${e(r.title)}</a></h3><p>${e(r.description)}</p></li>`).join('')}</ul></section>
<div class="home-columns">
<section class="home-news">${heading('新闻资讯', 'news.html')}<ul class="brief-news">${selected(d.news,8).map(n=>`<li class="home-news-item"><time datetime="${e(n.date)}">${e(n.date)}</time><span class="home-news-type">${e(n.type)}</span><h3><a href="news/${e(n.id)}.html">${e(n.title)}</a></h3></li>`).join('')}</ul></section>
<section class="home-papers">${heading('论文选登', 'publications.html')}<ol class="brief-papers">${selected(d.papers,6).map(p => `<li><h3><a href="publications.html#${e(p.id)}">${e(p.title)}</a></h3><p class="brief-paper-meta">${e(p.venueShort || p.category)}${p.year ? ' · '+p.year : ''}</p></li>`).join('')}</ol></section></div>
<div class="home-bottom"><section>${heading('招生与交流', 'join.html', '联系导师')}<p>${e(d.join.description)}</p><ul class="home-join">${d.join.items.slice(0,2).map(item=>`<li>${e(item)}</li>`).join('')}</ul></section><section>${heading('毕业生风采', 'alumni.html', '校友记录')}<p>按年份查看毕业生与离组成员记录。</p><ul class="home-alumni">${selected(d.alumni,3).map(a=>`<li><span>${e(a.name)}</span><span>${e(a.year)} 届 · ${e(a.degree)}</span></li>`).join('')}</ul></section></div>`, '', true);
}

function paper(p, titleTag='h3') {
  const primary=p.pdfUrl||p.arxivUrl||p.paperUrl;
  const paperHref=url=>url?.startsWith('assets/files/')?'../'+url:url;
  const resource=(url,label)=>url?`<a href="${e(paperHref(url))}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`:'';
  const title=primary?`<a href="${e(paperHref(primary))}" target="_blank" rel="noopener noreferrer">${e(p.title)}</a>`:e(p.title);
  const links=[resource(p.pdfUrl,'PDF 全文'),resource(p.arxivUrl,'arXiv'),resource(p.paperUrl,'出版页面 / DOI'),resource(p.codeUrl,'代码')].filter(Boolean);
  if(!p.pdfUrl&&!p.arxivUrl&&p.fullTextStatus!=='not-public')links.push(external('https://arxiv.org/search/advanced?advanced=&terms-0-operator=AND&terms-0-term='+encodeURIComponent(p.title)+'&terms-0-field=title','按题名检索 arXiv'));
  const visual=p.image?`<figure class="paper-visual"><a href="../${e(p.image)}" target="_blank" rel="noopener" data-figure data-caption="${e(p.imageCaption||'论文代表图')}" data-figure-title="${e(p.title)}"${p.imageSourceUrl?` data-source="${e(paperHref(p.imageSourcePageUrl||p.imageSourceUrl))}"`:''}><img src="../${e(p.image)}" alt="${e(p.imageAlt||p.imageCaption||p.title+'中的代表图')}" width="700" height="440" loading="lazy"><span class="figure-expand" aria-hidden="true">查看原图 ↗</span></a><figcaption>${e(p.imageCaption||'论文代表图')}</figcaption></figure>`:`<div class="paper-visual paper-visual-empty" aria-label="该论文暂未提供代表图"><span class="empty-figure-icon" aria-hidden="true"><i></i><i></i><i></i></span><span>暂无公开配图</span></div>`;
  return `<article class="publication" id="${e(p.id)}" data-entry data-category="${p.category==='Conference Papers'?'conference':'journal'}" data-year="${e(yearOf(p))}">${visual}<div class="paper-copy"><p class="authors">${e(p.authors)}</p><${titleTag} class="paper-title">${title}</${titleTag}><p class="venue">${e(p.venue)}</p><div class="publication-links">${links.join('')}${p.bibtex?`<details><summary>BibTeX</summary><pre>${e(p.bibtex)}</pre></details>`:''}</div>${!p.pdfUrl&&!p.arxivUrl&&!p.paperUrl?`<p class="link-pending">${p.fullTextStatus==='not-public'?'全文暂未公开。':'暂无公开全文链接，可尝试搜索论文题名。'}</p>`:''}</div></article>`;
}

function filters(kind, years, categories) {
  return `<form class="filter-bar" data-filter-form role="search" aria-label="筛选${kind}"><div class="search-field"><label for="keyword">关键词</label><input id="keyword" name="q" type="search" placeholder="${kind==='论文'?'题名、作者或发表出处':'标题或正文'}" autocomplete="off"></div><div><label for="year">年份</label><select id="year" name="year"><option value="all">全部年份</option>${years.map(y=>`<option value="${e(y)}">${e(yearLabel(y))}</option>`).join('')}</select></div>${categories ? `<div><label for="category">类型</label><select id="category" name="category"><option value="all">全部类型</option>${categories.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></div>`:''}<button type="submit">查找</button><button type="reset" class="reset-button">重置</button></form><p class="filter-status" role="status" aria-live="polite" data-result-count></p><p class="no-results" data-empty hidden>没有找到匹配的记录。可调整关键词或筛选条件。</p>`;
}

function publications() {
  const years = [...new Set(d.papers.map(yearOf))].sort((a,b)=>a===b?0:a==='accepted'?-1:b==='accepted'?1:a==='未注明年份'?1:b==='未注明年份'?-1:Number(b)-Number(a));
  const categories=[['conference','会议论文','Conference Papers'],['journal','期刊论文','Journal Papers']];
  const categorySections=categories.map(([id,zh,en])=>{
    const items=d.papers.filter(p=>(p.category==='Journal Papers'?'journal':'conference')===id);
    const categoryYears=years.filter(year=>items.some(p=>yearOf(p)===year));
    const count=language==='en'?`${items.length} papers`:`${items.length} 篇`;
    const bilingual=language==='zh'?`<span>${en}</span>`:'';
    return `<section id="${id}-papers" class="publication-category" data-entry-category-group data-publication-category="${id}"><header class="publication-category-heading"><h2>${zh}${bilingual}</h2><p>${count}</p></header>${categoryYears.map(year=>`<section class="year-group" data-entry-group><h3 class="publication-year-heading">${e(yearLabel(year))}</h3>${items.filter(p=>yearOf(p)===year).map(p=>paper(p,'h4')).join('')}</section>`).join('')}</section>`;
  }).join('');
  const index=`<nav class="publication-index" aria-label="论文分类">${categories.map(([id,zh])=>`<a href="#${id}-papers" data-category-jump="${id}">${zh}<span>${d.papers.filter(p=>(p.category==='Journal Papers'?'journal':'conference')===id).length}</span></a>`).join('')}</nav>`;
  return layout('论文成果','publications',`<p class="page-lead">期刊论文与会议论文分别列出，各类内部按年份排列。可按题名、作者、年份或类型筛选；部分全文可能需要学校图书馆权限。</p>${index}${filters('论文',years,[['conference','会议论文'],['journal','期刊论文']])}<div class="publication-catalog" data-collection>${categorySections}</div>`);
}

function news() {
  const years=[...new Set(d.news.map(n=>n.date.slice(0,4)))];
  return layout('新闻资讯','news',`${filters('新闻',years,null)}<div class="news-archive" data-collection>${d.news.map(n=>{
    const visual=newsVisual(n);
    return `<article class="news-entry${visual?' has-media':''}" data-entry data-year="${e(n.date.slice(0,4))}">${visual?`<a class="news-image-link" href="news/${e(n.id)}.html" aria-label="${e(n.title)}">${visual}</a>`:''}<div class="news-copy"><p class="news-meta"><time datetime="${e(n.date)}">${e(n.date)}</time><span>${e(n.type)}</span></p><h2><a href="news/${e(n.id)}.html">${e(n.title)}</a></h2>${n.description!==n.title?`<p class="news-summary">${e(n.description)}</p>`:''}</div></article>`;
  }).join('')}</div>`);
}

function team() {
  const roles=['教师','博士后','博士生','硕士生','科研助理','工程技术'].filter(role=>d.members.some(m=>m.role===role));
  return layout('科研团队','team',`<p class="page-lead">${e(d.introduction.split(/\n\s*\n/)[0])} 点击姓名可查看个人简介、教育经历与相关论文。</p><div class="team-tabs" role="group" aria-label="成员分类"><button type="button" data-member-filter="all" aria-pressed="true">全部成员</button>${roles.map(r=>`<button type="button" data-member-filter="${r}" aria-pressed="false">${r}</button>`).join('')}<a href="alumni.html">毕业生与校友</a></div><p class="filter-status" data-member-count role="status"></p>${roles.map(role=>`<section class="member-group" data-member-group><h2>${role}</h2><div class="member-grid">${d.members.filter(m=>m.role===role).map(m=>`<article class="person" data-member-role="${e(role)}"><a href="people/${e(m.id)}.html"><img src="../${e(m.image)}" alt="${e(m.name)}" width="150" height="170" loading="lazy"><h3>${e(m.name)}</h3></a><p>${e(language==='en'?m.nativeName:m.englishName || '')}</p>${role==='教师'?'<p>教授</p>':''}</article>`).join('')}</div></section>`).join('')}<p class="record-note">毕业或离组成员请见<a href="alumni.html">毕业生风采</a>。</p>`);
}

function alumni() {
  const years=[...new Set(d.alumni.map(a=>a.year))].sort((a,b)=>b.localeCompare(a));
  return layout('毕业生风采','alumni',`<p class="page-lead">按毕业或离组年份浏览校友信息，包括学位或身份，以及毕业后的首份工作。</p><nav class="year-links" aria-label="校友年份">${years.map(y=>`<a href="#year-${e(y)}">${e(y)} 年</a>`).join('')}</nav>${years.map(y=>`<section class="alumni-year" id="year-${e(y)}"><h2>${e(y)} 年</h2><table><caption class="sr-only">${e(y)} 年校友记录</caption><thead><tr><th scope="col">姓名</th><th scope="col">学位 / 身份</th><th scope="col">第一份工作</th></tr></thead><tbody>${d.alumni.filter(a=>a.year===y).map(a=>`<tr><th scope="row">${e(a.name)}</th><td>${e(a.degree)}</td><td>${e(a.firstJob||a.destination)}</td></tr>`).join('')}</tbody></table></section>`).join('')}`);
}

function research() {
  return layout('研究方向','research',`<p class="page-lead">${e(d.introduction.split(/\n\s*\n/)[0])}</p>${d.research.map(r=>`<section class="research-detail" id="${e(r.id)}"><div class="research-detail-copy"><h2>${e(r.title)}<span>${e(r.en)}</span></h2><p>${e(r.description)}</p><h3>研究内容与相关工作</h3><ul>${r.details.map(t=>`<li>${e(t)}</li>`).join('')}</ul></div>${r.image?`<figure class="research-detail-figure"><a href="../${e(r.image)}" target="_blank" rel="noopener" data-figure data-figure-title="${e(r.title)} · 研究主题示意" data-caption="${e(r.imageCaption||'研究方向示意图')}"><img src="../${e(r.image)}" width="880" height="500" alt="${e(r.imageAlt||r.title+'研究示意图')}" loading="lazy"></a><figcaption>${e(r.imageCaption||'研究方向示意图')}</figcaption></figure>`:''}</section>`).join('')}<section class="research-detail research-detail-text"><div><h2>相关系统研究</h2><p>团队也开展键值（KV）存储系统与大模型系统研究，相关成果可在论文栏目中查看。</p><p><a class="inline-link" href="publications.html">查看论文成果 ›</a></p></div></section>`);
}

function join() {
  return layout('招生招聘','join',`<div class="reading-width"><p class="page-lead">${e(d.join.description)}</p><h2>学生与研究合作</h2><ul class="prose-list">${d.join.items.map(t=>`<li>${e(t)}</li>`).join('')}</ul><p>招生名额与申请安排以学院通知和导师回复为准。</p><h2>联系方式</h2><dl class="contact-list"><dt>联系人</dt><dd>沈志荣 教授</dd><dt>校内邮箱</dt><dd>${mail(d.contact)}</dd><dt>备用邮箱</dt><dd>${mail(d.alternateContact)}</dd><dt>地址</dt><dd>${e(d.address)}</dd></dl></div>`);
}

function resources(id,title,items) {
  return layout(title,id,items.length ? `<p class="page-lead">${id==='repository'?'这里汇集实验室公开的代码、数据集和系统工具。':'这里汇集系统、存储与相关研究的学术资源。'}</p><ul class="prose-list">${items.map(item=>`<li><h2>${safe(item.url)?external(item.url,item.title):e(item.title)}</h2><p>${e(item.description)}</p></li>`).join('')}</ul>` : `<div class="empty-section"><h2>相关内容正在整理</h2><p>${id==='repository'?'代码、数据集或系统工具发布后，将在这里提供访问链接。':'学术工具与参考资料整理完成后，将在这里与大家分享。'}</p><p>也可先浏览<a href="publications.html">论文成果</a>和<a href="research.html">研究方向</a>。</p></div>`);
}

function life() {
  return layout('实验室生活','life',`<p class="page-lead">iSys 实验室位于厦门大学翔安校区。这里展示校园中的学习与科研环境。</p><div class="campus-gallery">${d.life.map(l=>`<figure><img src="../${e(l.image)}" alt="${e(l.title)}" width="760" height="475" loading="lazy"><figcaption><strong>${e(l.title)}</strong></figcaption></figure>`).join('')}</div>`);
}

const files = [
  ['index.html',home()],['publications.html',publications()],['news.html',news()],['team.html',team()],
  ['alumni.html',alumni()],['research.html',research()],['join.html',join()],
  ['repository.html',resources('repository','开源仓库',d.repositories)],['resources.html',resources('resources','学术资源',d.resources)],['life.html',life()],
  ['about.html',layout('关于我们','',`<div class="reading-width">${introductionParagraphs()}<h2>研究与成果</h2><p>了解各方向的研究内容与代表性工作，请查看<a href="research.html">研究方向</a>与<a href="publications.html">论文成果</a>。</p><h2>团队与动态</h2><p>浏览<a href="team.html">科研团队</a>成员介绍、<a href="alumni.html">毕业生风采</a>与<a href="news.html">新闻资讯</a>，了解团队的研究和学术交流。</p><h2>招生与联系</h2><p>欢迎查看<a href="join.html">招生与联系</a>，与沈志荣教授交流研究兴趣和合作意向。</p></div>`)]];

for (const n of d.news) {
  const related=newsMembers(n);
  const people=[...related.map(m=>`<a href="../people/${e(m.id)}.html">${e(m.name)}</a>`),...(n.links||[]).filter(l=>!knownMember(l.url)).map(l=>e(l.text))];
  const authorNames=new Set(related.map(m=>(m.englishName||'').toLowerCase().replace(/[^a-z]/g,'')));
  const relatedPapers=n.relatedPaperIds?.length?n.relatedPaperIds.map(id=>d.papers.find(p=>p.id===id)).filter(Boolean):d.papers.filter(p=>authorNames.size&&[...authorNames].some(name=>name&&p.authors.toLowerCase().replace(/[^a-z]/g,'').includes(name))).slice(0,5);
  const relatedSection=(people.length||relatedPapers.length)?`<section class="news-related"><h2>相关内容</h2>${people.length?`<p>相关成员：${people.join('、')}</p>`:''}${relatedPapers.length?`<h3>相关论文</h3><ul>${relatedPapers.map(p=>`<li><a href="../publications.html#${e(p.id)}">${e(p.title)}</a> <span>${e(p.venueShort||'')}</span></li>`).join('')}</ul>`:''}</section>`:'';
  files.push([`news/${n.id}.html`,layout(n.title,'news',`<article class="news-article reading-width"><p class="article-meta"><time datetime="${e(n.date)}">${e(n.date)}</time> · ${e(n.type)}</p>${n.image?newsVisual(n,'../../'):''}<p>${e(n.description)}</p>${!n.image?newsVisual(n,'../../'):''}${relatedSection}<nav class="article-next" aria-label="继续浏览"><h2>继续浏览</h2><a href="../news.html">新闻列表</a><a href="../publications.html">论文成果</a><a href="../research.html">研究方向</a></nav><p class="article-return"><a href="../news.html">‹ 返回新闻列表</a></p></article>`,'../')]);
}
for (const m of d.members) {
  const authorName=(m.englishName||'').toLowerCase().replace(/[^a-z]/g,'');
  const related=d.papers.filter(p=>!p.excludeFromProfiles&&authorName&&p.authors.toLowerCase().replace(/[^a-z]/g,'').includes(authorName));
  const paragraphs=values=>(values||[]).map(text=>`<p>${e(text)}</p>`).join('');
  const section=(title,values)=>values?.length?`<section class="profile-section"><h2>${title}</h2>${paragraphs(values)}</section>`:'';
  const extra=section('个人简介',m.biography)+section('教育经历',m.education)+section('获奖与荣誉',m.awards);
  const publications=related.length?`<section class="profile-section"><h2>相关论文</h2><ul class="profile-papers">${related.map(p=>`<li><a href="../publications.html#${e(p.id)}">${e(p.title)}</a><span>${e(p.venueShort||'')}</span></li>`).join('')}</ul></section>`:'';
  files.push([`people/${m.id}.html`,layout(m.name,'team',`<article class="profile reading-width"><img src="../../${e(m.image)}" alt="${e(m.name)}" width="175" height="200"><div><p class="profile-en">${e(m.englishName||'')}</p><p>${e(m.role==='教师'?'教授':m.role)} · ${e(d.affiliation)}</p>${m.emails.length?`<ul class="email-list">${m.emails.map(address=>`<li>${mail(address)}</li>`).join('')}</ul>`:''}${m.externalHomepage?`<p>${external(m.externalHomepage,'独立个人网站（站外）')}</p>`:''}</div></article><div class="reading-width">${extra}${publications}</div><p class="article-return"><a href="../team.html">‹ 返回科研团队</a></p>`,'../')]);
}
let previous=[];
try { previous=JSON.parse(await readFile(path.join(out,'generated-pages.json'),'utf8')); } catch(error) { if(error.code!=='ENOENT')throw error; }
const current=new Set(files.map(([name])=>name));
for(const name of previous)if(!current.has(name)&&/^(?:people\/|news\/)?[a-z0-9-]+\.html$/.test(name)){
  try{await unlink(path.join(out,name));}catch(error){if(error.code!=='ENOENT')throw error;}
}
for (const [name, content] of files) {
  await mkdir(path.dirname(path.join(out,name)), {recursive:true});
  await writeFile(path.join(out,name),content,'utf8');
}
console.log(`C 版已生成 ${files.length} 个静态页面；首页最多 6 篇论文、8 条新闻，独立栏目保留全部资料。`);

await writeFile(path.join(out,'generated-pages.json'),JSON.stringify([...current],null,2)+'\n','utf8');
