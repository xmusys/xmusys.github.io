/* C 版仅为静态正文添加筛选与手机导航；禁用 JavaScript 时仍能阅读全部内容。 */
(function(global){
  'use strict';
  if(!global)return;
  let activeCleanup;
  function mount(root,language){
  activeCleanup?.();
  if(!root)return ()=>{};
  const controller=new AbortController();
  const on=(target,type,listener)=>target?.addEventListener(type,listener,{signal:controller.signal});
  const find=selector=>root.querySelector(selector);
  const all=selector=>[...root.querySelectorAll(selector)];
  const english=language==='en';
  document.documentElement.lang=english?'en':'zh-CN';
  let viewer;
  const cleanup=()=>{controller.abort();viewer?.remove();root.removeAttribute('data-interactions-ready');document.documentElement.classList.remove('js');};
  activeCleanup=cleanup;
  const label=(zh,en)=>english?en:zh;
  // 切换到当前页面的另一语言版本，并保留论文锚点和筛选条件。
  function syncLanguageLinks(){
    all('[data-language-switch]').forEach(link=>{
      const url=new URL(link.dataset.languageTarget||link.getAttribute('href'),location.href);url.search='';
      const params=new URLSearchParams(location.search);
      for(const key of ['q','year','category'])if(params.has(key))url.searchParams.set(key,params.get(key));
      url.hash=location.hash;link.href=url.href;
    });
  }
  syncLanguageLinks();on(window,'hashchange',syncLanguageLinks);
  document.documentElement.classList.add('js');
  const menu = find('.menu-button');
  const nav = find('#site-nav');
  const close = () => { menu.setAttribute('aria-expanded','false'); nav.classList.remove('open'); };
  on(menu,'click',() => { const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open); });
  on(document,'keydown',event=>{if(event.key==='Escape')close();});
  on(window.matchMedia('(min-width: 1060px)'),'change',close);

  // 原图链接在无脚本时仍可直接打开；增强后可在当前页查看并返回原位置。
  const figures=all('a[data-figure]');
  if(figures.length&&typeof HTMLDialogElement!=='undefined'){
    viewer=document.createElement('dialog');viewer.className='figure-viewer';
    viewer.setAttribute('aria-labelledby','figure-viewer-title');
    viewer.innerHTML=`<div class="figure-viewer-bar"><h2 id="figure-viewer-title">${label('图片原图','Full image')}</h2><button type="button" class="figure-viewer-close" aria-label="${label('关闭原图','Close image')}">${label('关闭','Close')} ×</button></div><img class="figure-viewer-image" alt=""><div class="figure-viewer-notes"><p class="figure-viewer-caption"></p><a class="figure-viewer-source" target="_blank" rel="noopener noreferrer">${label('查看论文来源','View source')} ↗</a></div>`;
    document.body.append(viewer);
    const image=viewer.querySelector('img'),caption=viewer.querySelector('.figure-viewer-caption'),source=viewer.querySelector('.figure-viewer-source');
    on(viewer.querySelector('button'),'click',()=>viewer.close());
    on(viewer,'click',event=>{const r=viewer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)viewer.close();});
    figures.forEach(link=>on(link,'click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();image.src=link.href;image.alt=link.querySelector('img').alt;
      viewer.querySelector('h2').textContent=link.dataset.figureTitle||label('图片原图','Full image');
      caption.textContent=link.dataset.caption||'';source.hidden=!link.dataset.source;
      if(link.dataset.source)source.href=link.dataset.source;
      viewer.showModal();
    }));
  }

  const form = find('[data-filter-form]');
  if (form) {
    const entries=all('[data-entry]');
    const groups=all('[data-entry-group],[data-entry-category-group]');
    const count=find('[data-result-count]');
    const empty=find('[data-empty]');
    const q=form.elements.q;
    const year=form.elements.year;
    const category=form.elements.category;
    const params=new URLSearchParams(location.search);
    q.value=params.get('q')||'';
    if ([...year.options].some(o=>o.value===params.get('year')))year.value=params.get('year');
    if (category && [...category.options].some(o=>o.value===params.get('category')))category.value=params.get('category');
    const searchable=new Map(entries.map(entry=>[entry,entry.textContent.toLocaleLowerCase().normalize('NFKC')]));
    function apply(updateUrl=true) {
      const query=q.value.trim().toLocaleLowerCase().normalize('NFKC');
      const words=query.split(/\s+/).filter(Boolean);
      let visible=0;
      for (const entry of entries) {
        const match=words.every(w=>searchable.get(entry).includes(w)) && (year.value==='all'||entry.dataset.year===year.value) && (!category||category.value==='all'||entry.dataset.category===category.value);
        entry.hidden=!match;if(match)visible++;
      }
      for(const group of groups)group.hidden=![...group.querySelectorAll('[data-entry]')].some(entry=>!entry.hidden);
      all('[data-category-jump]').forEach(link=>{
        link.hidden=!!find(`[data-publication-category="${link.dataset.categoryJump}"]`)?.hidden;
      });
      count.textContent=english?`Showing ${visible} of ${entries.length} entries`:`显示 ${visible} 条，共 ${entries.length} 条`;
      empty.hidden=visible!==0;
      if(updateUrl && location.protocol!=='file:') {
        const url=new URL(location.href);url.search='';
        if(q.value.trim())url.searchParams.set('q',q.value.trim());
        if(year.value!=='all')url.searchParams.set('year',year.value);
        if(category&&category.value!=='all')url.searchParams.set('category',category.value);
        history.replaceState(null,'',url);
        syncLanguageLinks();
      }
    }
    on(form,'submit',event=>{event.preventDefault();apply();});
    on(q,'input',()=>apply());
    on(year,'change',()=>apply());
    on(category,'change',()=>apply());
    on(form,'reset',()=>setTimeout(()=>{if(!controller.signal.aborted)apply();},0));
    on(window,'popstate',()=>{
      const current=new URLSearchParams(location.search);
      q.value=current.get('q')||'';
      year.value=[...year.options].some(o=>o.value===current.get('year'))?current.get('year'):'all';
      if(category)category.value=[...category.options].some(o=>o.value===current.get('category'))?current.get('category'):'all';
      apply(false);syncLanguageLinks();
    });
    apply(false);
  }
  const buttons=all('[data-member-filter]');
  if (buttons.length) {
    const cards=all('[data-member-role]');
    const groups=all('[data-member-group]');
    const apply=role=>{
      let visible=0;
      cards.forEach(card=>{card.hidden=role!=='all'&&card.dataset.memberRole!==role;if(!card.hidden)visible++;});
      groups.forEach(group=>{group.hidden=![...group.querySelectorAll('[data-member-role]')].some(card=>!card.hidden);});
      buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.memberFilter===role)));
      find('[data-member-count]').textContent=english?`Showing ${visible} members`:`显示 ${visible} 位成员`;
    };
    buttons.forEach(button=>on(button,'click',()=>apply(button.dataset.memberFilter)));
    apply('all');
  }
  root.setAttribute('data-interactions-ready',language);
  return cleanup;
  }
  global.iSysWebsite={mount};
  // 原生本地预览自动初始化；Gatsby 由 React 生命周期显式挂载、卸载。
  if(!document.querySelector('.academic-site'))mount(document.body,document.documentElement.lang==='en'?'en':'zh');
})(typeof window==='undefined'?null:window);
