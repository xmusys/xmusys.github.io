/* 本地表单编辑，不执行用户输入的代码。字段外的来源信息随记录保留。 */
(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const field=(key,label,type='text',hint='',options=null)=>({key,label,type,hint,options});
  const schemas={
    papers:[field('title','论文题名'),field('authors','作者列表'),field('venue','完整发表信息','textarea'),field('venueShort','会议 / 期刊简称'),field('year','发表年份','number'),field('category','类型','select','',[['Conference Papers','会议论文'],['Journal Papers','期刊论文']]),field('image','论文代表图（选填）','image','上传本论文中的流程图、架构图或代表性结果图；留空时保留配图位置'),field('imageAlt','图片内容描述'),field('imageCaption','图号与说明','text','例如 Figure 2 · System architecture'),field('imageSourceUrl','图片来源 / 论文地址','url','填写对应论文公开 PDF 或出版页地址'),field('pdfUrl','PDF 全文地址','url','可粘贴公开 PDF 地址，或上传本地 PDF'),field('arxivUrl','arXiv 论文地址','url','填写已确认的 abs 页面，搜索链接不要填入这里'),field('paperUrl','出版页面 / DOI','url'),field('codeUrl','代码仓库','url'),field('bibtex','BibTeX 原文','textarea'),field('homepage','在首页精选中展示','checkbox')],
    news:[field('title','新闻标题'),field('date','日期','text','YYYY-MM 或 YYYY-MM-DD，不知道具体日时只填年月'),field('type','分类','select','',[['学术成果','学术成果'],['团队动态','团队动态'],['交流活动','交流活动'],['招生通知','招生通知'],['实验室生活','实验室生活']]),field('description','正文','textarea'),field('image','新闻配图（选填）','image','仅上传与该新闻对应的活动照片或成果图片；留空时显示纯文字，不自动配头像'),field('imageAlt','图片内容描述','text','供读屏和图片加载失败时阅读'),field('imageCaption','图片说明 / 来源'),field('relatedMemberIds','相关成员标识（选填）','lines','每行一个成员页面标识，如 rong-long-wu。只在新闻详情中显示文字链接，不作为配图'),field('homepage','在首页展示','checkbox')],
    members:[field('name','中文姓名'),field('englishName','英文姓名'),field('role','身份','select','',['教师','博士后','博士生','硕士生','科研助理','工程技术'].map(x=>[x,x])),field('research','职务 / 研究方向'),field('image','头像','image'),field('emails','邮箱','lines','每行一个邮箱'),field('biography','个人简介','lines','每行一段；新站直接显示这些内容'),field('education','教育经历','lines','每行一条，例如 2024—至今｜硕士｜厦门大学'),field('awards','奖项','lines','每行一条'),field('externalHomepage','独立个人网站（选填）','url','仅真实独立网站，不填 xmusys 旧站成员页；留空不会显示此按钮'),field('homepage','在首页精选中展示','checkbox')],
    alumni:[field('name','姓名'),field('year','毕业 / 离组年份'),field('degree','学位 / 身份'),field('firstJob','第一份工作','text','保留历史去向含义，不填作现任单位')],
    research:[field('title','方向名称'),field('en','英文名称'),field('description','方向简介','textarea'),field('image','方向配图','image','说明性示意图或可公开的实际研究图，不使用无关人物照片'),field('imageAlt','图片内容描述'),field('imageCaption','图注与来源'),field('details','研究子项','lines','每行一项')],
    repositories:[field('title','项目名称'),field('description','说明','textarea'),field('url','仓库 / 下载链接','url')],
    resources:[field('title','资源名称'),field('description','说明','textarea'),field('url','资源链接','url')],
    life:[field('title','图片标题'),field('image','图片','image'),field('caption','图片说明')],
    settings:[field('name','研究小组中文名'),field('englishName','英文全称'),field('affiliation','所属单位'),field('introduction','实验室简介','textarea','空一行划分段落，首页和关于我们会同步更新'),field('introductionHighlights','简介加粗词句（选填）','lines','每行填写一段简介中的原文，用于强调成果级别、基金或奖项，不需要写代码'),field('mission','研究定位'),field('contact','联系邮箱'),field('alternateContact','备用邮箱'),field('address','地址'),field('join.description','招生说明','textarea'),field('join.items','招生条目','lines','每行一项；填写当前已确认的安排'),field('join.note','招生备注')]
  };
  let data,revision,token,dirty=false,current='settings',selected=0,busy=false;
  const status=(text,error=false)=>{$('#status').textContent=text;$('#status').classList.toggle('error',error);};
  const changed=()=>{dirty=true;status('有未保存的修改。可以先预览，再保存到本地网站。');};
  const get=(object,key)=>key.split('.').reduce((o,k)=>o?.[k],object);
  function set(object,key,value){const parts=key.split('.');let target=object;for(const k of parts.slice(0,-1))target=target[k]??={};target[parts.at(-1)]=value;}
  const record=()=>current==='settings'?data:data[current][selected];
  async function api(url,options={}){
    const response=await fetch(url,{...options,headers:{'Content-Type':'application/json','X-Editor-Token':token||'',...options.headers}});
    const result=await response.json();if(!response.ok)throw new Error(result.error||'请求失败');return result;
  }
  async function action(fn){if(busy)return;busy=true;const controls=[...document.querySelectorAll('button,input,select,textarea')].filter(control=>!control.disabled);controls.forEach(control=>control.disabled=true);try{await fn();}catch(error){status(error.message,true);}finally{busy=false;controls.forEach(control=>control.disabled=false);}}
  function renderList(){
    const setting=current==='settings';$('#record-panel').hidden=setting;$('#delete').hidden=setting;$('#search').value='';
    if(setting)return;
    const rows=data[current];$('#record-count').textContent=`共 ${rows.length} 条`;
    $('#records').innerHTML=rows.map((r,i)=>`<button type="button" class="record" data-index="${i}" aria-pressed="${i===selected}"><span>${esc(r.title||r.name||'未命名条目')}</span><small>${esc(r.date||r.year||r.role||r.venueShort||'')}</small></button>`).join('')||'<p class="empty">暂无记录，可点击“新增”。</p>';
    document.querySelectorAll('[data-index]').forEach(button=>button.addEventListener('click',()=>{selected=Number(button.dataset.index);renderList();renderForm();}));
  }
  function renderForm(){
    const r=record();$('#edit-title').textContent=current==='settings'?'基本信息与招生':r?.title||r?.name||'新增内容';
    if(!r){$('#fields').innerHTML='<p class="empty">请选择或新增一条内容。</p>';$('#delete').hidden=true;return;}
    $('#delete').hidden=current==='settings';
    $('#fields').innerHTML=schemas[current].map(f=>{
      const value=get(r,f.key);const id='f-'+f.key.replaceAll('.','-');let input;
      if(f.type==='checkbox')input=`<input id="${id}" type="checkbox" ${value?'checked':''}>`;
      else if(['textarea','lines'].includes(f.type))input=`<textarea id="${id}" rows="${f.type==='lines'?5:4}">${esc(f.type==='lines'?(Array.isArray(value)?value.join('\n'):''):value)}</textarea>`;
      else if(f.type==='select')input=`<select id="${id}">${f.options.map(([v,label])=>`<option value="${esc(v)}" ${value===v?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
      else input=`<input id="${id}" type="${f.type==='image'?'text':f.type}" value="${esc(value)}">`;
      const upload=f.type==='image'||f.key==='pdfUrl'?`<div class="upload-row"><label for="upload-${id}">上传${f.type==='image'?'图片':'PDF'}</label><input type="file" id="upload-${id}" accept="${f.type==='image'?'image/png,image/jpeg,image/webp':'application/pdf'}" data-upload-field="${f.key}">${f.type==='image'&&value?`<img src="/${esc(value)}" alt="当前图片">`:''}</div>`:'';
      return `<div class="field ${['textarea','lines','image'].includes(f.type)||f.key==='pdfUrl'?'full':''}"><label for="${id}">${f.label}</label>${input}${f.hint?`<small>${f.hint}</small>`:''}${upload}</div>`;
    }).join('');
    if(r.id)$('#fields').insertAdjacentHTML('beforeend',`<div class="field full"><label for="record-id">页面标识（新增时自动生成）</label><input id="record-id" readonly value="${esc(r.id)}"><small>保留稳定地址，删除后该页面将从生成网站移除。</small></div>`);
    for(const f of schemas[current]){
      const input=$('#f-'+f.key.replaceAll('.','-'));
      const update=()=>{
        let value=f.type==='checkbox'?input.checked:f.type==='lines'?input.value.split('\n').map(x=>x.trim()).filter(Boolean):f.type==='number'?(input.value?Number(input.value):null):input.value;
        if(/Url$/.test(f.key)||f.key==='externalHomepage'||f.key==='bibtex')value=value||null;
        set(r,f.key,value);changed();
        // 更新列表标签，不重绘正在输入的表单。
        const button=$(`[data-index="${selected}"]`);if(button)button.querySelector('span').textContent=r.title||r.name||'未命名条目';
      };
      input.addEventListener(f.type==='checkbox'||f.type==='select'?'change':'input',update);
    }
    document.querySelectorAll('[data-upload-field]').forEach(input=>input.addEventListener('change',()=>action(async()=>{
      const file=input.files[0];if(!file)return;if(file.size>10*1024*1024)throw new Error('文件请控制在 10MB 内');
      const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});
      status('正在保存本地文件……');const result=await api('/api/upload',{method:'POST',body:JSON.stringify({name:file.name,base64})});
      set(r,input.dataset.uploadField,result.path);changed();renderForm();
    })));
  }
  function render(){renderList();renderForm();}
  async function load(){const result=await api('/api/content');data=result.content;revision=result.revision;token=result.token;dirty=false;selected=0;render();status('已加载本地内容。修改后先预览，再保存；关闭窗口不会自动保存草稿。');}
  $('#collection').addEventListener('change',()=>{current=$('#collection').value;selected=0;render();});
  $('#search').addEventListener('input',()=>{const q=$('#search').value.toLowerCase();document.querySelectorAll('.record').forEach(button=>button.hidden=!button.textContent.toLowerCase().includes(q));});
  $('#fields').addEventListener('submit',event=>event.preventDefault());
  function move(delta){const next=selected+delta;if(next<0||next>=data[current].length)return;const rows=data[current];[rows[selected],rows[next]]=[rows[next],rows[selected]];selected=next;changed();render();}
  $('#move-up').addEventListener('click',()=>move(-1));
  $('#move-down').addEventListener('click',()=>move(1));
  $('#add').addEventListener('click',()=>{
    const id=current.replace(/s$/,'')+'-'+Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).slice(0,4);
    const defaults={papers:{id,title:'新论文',authors:'',venue:'',year:new Date().getFullYear(),category:'Conference Papers',paperUrl:null,pdfUrl:null,arxivUrl:null,codeUrl:null,bibtex:null,homepage:false,resourceLinks:[]},news:{id,title:'新新闻',date:new Date().toLocaleDateString('sv-SE').slice(0,7),type:'学术成果',description:'',homepage:false,links:[]},members:{id,name:'新成员',role:'硕士生',englishName:'',image:'assets/images/member-placeholder.svg',emails:[],biography:[],education:[],awards:[],externalHomepage:null,homepage:false},alumni:{name:'新校友',year:String(new Date().getFullYear()),degree:'硕士',firstJob:''},research:{id,title:'新研究方向',en:'',description:'',details:[]},repositories:{title:'新项目',description:'',url:null},resources:{title:'新资源',description:'',url:null},life:{title:'新照片',image:'assets/images/member-placeholder.svg',caption:''}};
    data[current].unshift(defaults[current]);selected=0;changed();render();
  });
  $('#delete').addEventListener('click',()=>{const r=record();if(!r||!confirm(`删除“${r.title||r.name}”？保存前仍只是草稿。`))return;data[current].splice(selected,1);selected=Math.max(0,selected-1);changed();render();});
  $('#save').addEventListener('click',()=>action(async()=>{
    status('正在校验内容、备份并更新本地网站……');const result=await api('/api/save',{method:'POST',body:JSON.stringify({content:data,revision})});data=result.content;revision=result.revision;dirty=false;render();status('保存成功，原仓库内容与网站已同步更新。自动备份：'+result.backup);
  }));
  $('#preview').addEventListener('click',()=>action(async()=>{
    status('正在生成草稿预览，不改动网站当前内容……');const result=await api('/api/preview',{method:'POST',body:JSON.stringify({content:data,revision})});
    $('#preview-frame').src=result.url+'?preview='+Date.now();$('#preview-new').href=result.url;$('#preview-dialog').showModal();status(dirty?'草稿预览已生成，尚未保存。':'预览已生成。');
  }));
  $('#close-preview').addEventListener('click',()=>$('#preview-dialog').close());
  $('#reload').addEventListener('click',()=>{if(dirty&&!confirm('重新加载将丢弃本窗口未保存修改，继续？'))return;action(load);});
  $('#export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='eras-content-'+new Date().toISOString().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);status('已导出当前草稿，可用于备份或交接。');});
  $('#import').addEventListener('change',()=>action(async()=>{const file=$('#import').files[0];if(!file)return;if(file.size>8*1024*1024)throw new Error('JSON 文件过大');const next=JSON.parse(await file.text());if(!next||!Array.isArray(next.papers)||!Array.isArray(next.members))throw new Error('不是本项目的内容文件');if(dirty&&!confirm('导入将替换当前草稿，继续？'))return;data=next;selected=0;changed();render();status('已导入为草稿。预览或保存时会进行完整校验。');$('#import').value='';}));
  $('#backups').addEventListener('click',()=>action(async()=>{const result=await api('/api/backups');$('#backup-list').innerHTML=result.files.map(name=>`<button type="button" data-backup="${esc(name)}">${esc(name)}</button>`).join('')||'<p>保存过内容后会在此出现备份。</p>';document.querySelectorAll('[data-backup]').forEach(button=>button.addEventListener('click',()=>action(async()=>{if(dirty&&!confirm('载入备份会替换当前草稿，继续？'))return;const backup=await api('/api/backups?name='+encodeURIComponent(button.dataset.backup));data=backup.content;selected=0;changed();render();$('#backup-dialog').close();status('备份已载入为草稿，可预览后保存恢复。');})));$('#backup-dialog').showModal();}));
  $('#close-backups').addEventListener('click',()=>$('#backup-dialog').close());
  window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
  action(load);
})();
