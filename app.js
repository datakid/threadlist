const $=id=>document.getElementById(id), all=(s,p=document)=>[...p.querySelectorAll(s)], key='gov-index-v9', uid=()=>Math.random().toString(36).slice(2,11)
const entry=(name='',cls='',note='')=>({id:uid(),name,cls,note,src:null}), group=(label='',entries=[entry()])=>({id:uid(),label,entries,source:null})
const defaults={title:'',theme:'theme-thread',lang:'en',mode:'sheet',rows:0,fit:false,freezeHeader:false,bw:true,classic:false,modernCols:14,classicCols:7,printArt:false,showSourcesInPrint:false}
let s={...defaults,title:'Field Trip Roster',groups:[group('Bus One',[entry('Olivia Bennett','6A','Group leader'),entry('Noah Carter','6B','Window seat'),entry('Amelia Brooks','6A','Packed lunch'),entry('Ethan Parker','6C','First aid kit')]),group('Bus Two',[entry('Sophia Mitchell','7A','Group leader'),entry('Lucas Rivera','7B','Photography'),entry('Mia Thompson','7A','Packed lunch'),entry('Oliver Chen','7C','Attendance')]),group('Bus Three',[entry('Isabella Reed','8B','Group leader'),entry('Liam Davis','8A','Attendance'),entry('Ava Cooper','8B','First aid kit'),entry('Leo Hughes','8C','Photography')])]}
let blocked=false,stored=false
try{const v=localStorage.getItem(key)||localStorage.getItem('gov-index-v8');if(v){const p=JSON.parse(v);if(!Array.isArray(p.groups))throw Error();s={...defaults,...p};stored=true}}catch{blocked=true}
const themes={'theme-thread':['Threaded','خيوط','git-fork'],'theme-glass':['Glass','زجاج','layers'],'theme-sketch':['Hand-drawn','رسم يدوي','pencil-line']}
if(!Object.hasOwn(themes,s.theme))s.theme='theme-thread'
const ar=()=>s.lang==='ar',t=(a,b)=>ar()?b:a,esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const iconCache=new Map()
function icon(name,cls=''){
  if(!name)return ''
  const id=name+':'+cls
  if(iconCache.has(id))return iconCache.get(id)
  const shape=window.lucide?.icons?.[name.replace(/(^|-)([a-z0-9])/g,(_,sep,c)=>c.toUpperCase())]
  if(!shape||typeof lucide.createElement!=='function')return `<i class="${cls}" data-lucide="${name}"></i>`
  const svg=lucide.createElement(shape)
  if(cls)svg.classList.add(cls)
  svg.setAttribute('aria-hidden','true')
  iconCache.set(id,svg.outerHTML)
  return iconCache.get(id)
}
function icons(){if(window.lucide&&document.querySelector('i[data-lucide]')){lucide.createIcons();all('svg[data-lucide]').forEach(x=>x.removeAttribute('data-lucide'))}}
const btn=(act,i,label='',cls='',title=label)=>`<button type="button" class="${cls}" data-act="${act}" aria-label="${esc(title)}" title="${esc(title)}">${icon(i)}${label?`<span>${esc(label)}</span>`:''}${cls.includes('down')?icon('chevron-down','caret'):''}</button>`,sep='<i class="sep"></i>',push='<i class="push"></i>'
const el=(cls,html='',tag='div')=>{let node=document.createElement(tag);node.className=cls;node.innerHTML=html;return node}
let stack=[JSON.stringify(s)],cursor=0,selected='',timer,typing=0,last='',menuTarget,drag,printMode=false,report='',saveOK=!blocked,scale=1
const snapshot=()=>JSON.stringify(s),sheet=()=>s.mode==='sheet',names=()=>s.groups.flatMap(g=>g.entries),filled=e=>e.name||e.cls||e.note
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3500)}
function save(value=stack[cursor]){try{if(blocked)throw Error();localStorage.setItem(key,value);stored=saveOK=true}catch{saveOK=false;toast(t('Autosave failed. Export JSON to keep your work.','تعذر الحفظ. صدّر ملف JSON للاحتفاظ بعملك.'))}saveStatus()}
function saveStatus(){if(!$('saved'))return;const status=String(saveOK)+stored+s.lang;if($('saved').dataset.status!==status){$('saved').dataset.status=status;$('saved').innerHTML=icon(saveOK?'cloud-check':'cloud-off')+t(saveOK?(stored?'Saved':'Autosave on'):'Not saved',saveOK?'حفظ تلقائي':'لم يُحفظ');icons()}document.querySelector('[data-act=undo]').disabled=!cursor;document.querySelector('[data-act=redo]').disabled=cursor===stack.length-1}
function commit(field=''){let v=snapshot();if(v===stack[cursor])return;stack.splice(cursor+1);if(field&&last===field&&Date.now()-typing<850)stack[cursor]=v;else{stack.push(v);cursor++;if(stack.length>80){stack.shift();cursor--}}last=field;typing=Date.now();save()}
function restore(n){if(!stack[n])return;cursor=n;s=JSON.parse(stack[n]);last='';save();render()}
const columns=()=>s.classic?s.classicCols:s.modernCols
function rowOptions(){
  const settings=[s.modernCols,s.classicCols]
  const labels=[t('Number','الرقم'),t('Name','الاسم'),t('Class','الصف'),t('Note','الملاحظة')]
  modal(t('Row layout','تخطيط الصفوف'),`<div class="layouts"></div><h3>${t('Visible columns','الأعمدة الظاهرة')}</h3><div id="columns"></div><p>${t('Hidden columns stay in Text mode and data exports.','تبقى الأعمدة المخفية في وضع النص وملفات البيانات.')}</p>`,t('Apply','تطبيق'),()=>{
    s.classic=!!active;[s.modernCols,s.classicCols]=settings;update()
  })
  let active=+s.classic
  const choices=$('dialog').querySelector('.layouts')
  function select(i){
    active=i
    choices.innerHTML=[t('Modern','حديث'),t('Classic','كلاسيكي')].map((label,j)=>`<button aria-pressed="${i===j}">${label}</button>`).join('')
    Array.from(choices.children).forEach((b,j)=>b.onclick=()=>select(j))
    $('columns').innerHTML=labels.map((label,j)=>check('col'+j,label,settings[i]&(1<<j))).join('')
    const inputs=all('input',$('columns'))
    function sync(){
      settings[i]=inputs.reduce((v,c,j)=>v|(Number(c.checked)<<j),0)
      inputs.forEach((c,j)=>c.disabled=settings[i]===(1<<j))
    }
    $('columns').onchange=sync;sync()
  }
  select(active)
}
function render(){clearTimeout(reflowTimer);$('bottom').innerHTML='';document.documentElement.lang=s.lang;document.documentElement.dir=ar()?'rtl':'ltr';document.body.className=s.theme+(s.bw?' bw':'')+(s.classic?' classic':'');const theme=themes[s.theme]
$('bar').innerHTML=`<div class="cluster"><div class="brand"><img src="mark.svg" alt=""><span>Threadlist</span></div>${sep}<div id="saved"></div></div><div class="switch">${btn('sheet','table-2',t('Sheet','جدول'),sheet()?'on':'')}${btn('text','align-left',t('Text','نص'),sheet()?'':'on')}</div><div class="cluster">${btn('import','upload',t('Import','استيراد'))}${btn('export','download',t('Export','تصدير'),'down')}${btn('print','printer',t('Print','طباعة'),'primary')}</div>`
$('tools').innerHTML=btn('themes',theme[2],t(...theme),'theme down')+btn('columns','columns-3',t('Rows','الصفوف'),'minor')+sep+btn('setup','file-cog',t('Page setup','إعداد الصفحة'),'down')+btn('break','between-horizontal-start',t('Page break','فاصل صفحة'),'minor')+btn('fit','shrink',t('Fit to page','صفحة واحدة'),'small '+(s.fit?'active accent':''))+push+btn('undo','undo-2','','',t('Undo','تراجع'))+btn('redo','redo-2','','',t('Redo','إعادة'))+sep+btn('search','search','','',t('Search','بحث'))+btn('more','ellipsis','','',t('More','المزيد'))
$('pages').hidden=!sheet();$('raw').hidden=sheet();if(!sheet())$('raw').value=toText(s);saveStatus();layout();icons()}
const field=(id,v,ph)=>`<div class="field ${id.split('-')[0]}" contenteditable="plaintext-only" role="textbox" spellcheck="false" data-id="${id}" data-ph="${ph}" aria-label="${ph}">${esc(v)}</div>`
function locate(id){let [k,a,b]=id.split('-'),g=s.groups[+a],e=g?.entries[+b];return {k,a:+a,b:+b,g,e,obj:e||g||s}}
function focusField(id,end=false){let f=document.querySelector(`[data-id="${id}"]`)||document.querySelector(`.row[data-key="${id}"] .field`);if(!f)return;f.focus();let r=document.createRange();r.selectNodeContents(f);if(end)r.collapse(false);let sel=getSelection();sel.removeAllRanges();sel.addRange(r);f.scrollIntoView({block:'nearest'})}
function update(id){commit();render();if(id)focusField(id,true)}
function duplicates(){let m=new Map();names().forEach(e=>{let k=e.name.trim().toLowerCase();if(k)m.set(k,(m.get(k)||0)+1)});return new Set([...m.keys()].filter(k=>m.get(k)>1))}
function counts(){return icon('layers-2')+s.groups.length+t(' groups',' مجموعات')+'<b>·</b>'+icon('users-round')+names().filter(filled).length+t(' names',' أسماء')}
function paginate(ratio,one,dup){$('bottom').replaceChildren();const root=$('pages');root.replaceChildren();let page,box,num=0,n=0,part,limit,base=matchMedia('(max-width:735px)').matches&&!printMode?14:16,cap=base===14?920:1154
function overflow(){return box.offsetHeight>limit}
function newPage(){page=el('page');root.append(page);page.style.fontSize=base*ratio+'px';page.style.minHeight=cap+'px';box=el('content');page.append(box);num++;n=0;limit=cap-parseFloat(getComputedStyle(page).paddingTop)-80
if(num===1||s.freezeHeader){let h=el('heading',`<div>${field('title',s.title,t('Untitled list','عنوان الكشف'))}<div class="meta">${counts()}</div></div>${s.noArt||printMode&&!s.printArt?'':'<img src="plane.svg" alt="">'}`,'header');box.append(h);let title=h.querySelector('.title'),size=2.25;while(h.offsetHeight>limit*.45&&size>.35){size*=.85;title.style.fontSize=size+'em'}if(h.offsetHeight>limit*.65)h.style.zoom=limit*.65/h.offsetHeight}}
function start(g,a,b){part=el('group c'+a%4,`<div class="head" data-key="label-${a}"><span class="number">${a+1}</span>${field('label-'+a,g.label,t('Group name','عنوان المجموعة'))}<span class="count">${g.entries.filter(filled).length}</span>${g.source?.file&&s.showSourcesInPrint?`<small>${esc(g.source.file)}</small>`:''}${btn('groupMenu','ellipsis','','',t('Group options','خيارات المجموعة'))}</div>`);box.append(part);if(!one&&(g.break&&!b||g.entries[b]?.break))part.prepend(el('cut',btn('uncut','scissors','','',t('Remove break','إزالة الفاصل'))));part.dataset.key=b||g.entries[b]?.break?`name-${a}-${b}`:`label-${a}`}
newPage();s.groups.forEach((g,a)=>{g.entries.forEach((e,b)=>{let split=!one&&n>0&&(e.break||(!b&&g.break)||s.rows&&n>=s.rows);if(split)newPage();if(!b||split)start(g,a,b)
const mask=columns()
let row=el('row',`<span class="grip${mask&1?' serial':''}">${mask&1?`${a+1}.${b+1}`:icon('grip-vertical')}</span>${mask&2?field(`name-${a}-${b}`,e.name,t('Name','الاسم')):''}${mask&4?field(`cls-${a}-${b}`,e.cls,t('Class','الصف')):''}${mask&8?field(`note-${a}-${b}`,e.note,t('Add note','ملاحظة')):''}${btn('rowMenu','ellipsis','','',t('Row options','خيارات الاسم'))}`);row.dataset.key=`name-${a}-${b}`;if(mask&2&&dup.has(e.name.trim().toLowerCase()))row.querySelector('.name').classList.add('dup');part.append(row);let end=b===g.entries.length-1,add=end?el('add',btn('add','plus',t('Add name','إضافة اسم'))):null;if(add)part.append(add)
if(!one&&overflow()&&n){row.remove();add?.remove();if(!part.querySelector('.row'))part.remove();else part.lastElementChild.classList.add('last');newPage();start(g,a,b);part.append(row);if(add)part.append(add)}
if(!one&&overflow()){part.style.zoom=Math.max(.01,(limit-(box.querySelector('.heading')?.offsetHeight||0)-45)/part.offsetHeight)}n++})})
all('.group',root).forEach(p=>{if(!p.querySelector('.add'))p.lastElementChild.classList.add('last')});{let plus=el('end',btn('new','plus',t('Add group','إضافة مجموعة'),'new'));box.append(plus);if(overflow()){plus.remove();$('bottom').prepend(plus)}}
all('.page',root).forEach((p,i)=>p.append(el('',`<span>${t('Page','صفحة')} ${i+1} / ${num}</span><span>${all('.row',p).length} ${t('rows','صفوف')}</span>`,'footer')));return overflow()}
function layout(){
  if(!sheet()&&!printMode)return
  const dup=duplicates(),single=ratio=>paginate(ratio,true,dup)
  scale=1
  if(s.fit){
    if(single(1)){
      let lo=.5,hi=1
      for(let i=0;i<6;i++){let m=(lo+hi)/2;if(single(m))hi=m;else lo=m}
      scale=lo
      if(single(lo)){scale=1;paginate(1,false,dup);toast(t('Too many rows to fit legibly. Using multiple pages.','الصفوف كثيرة لصفحة واحدة.'))}
    }
  }else{
    const simple=!s.rows&&names().length<=20&&!s.groups.some(g=>g.break||g.entries.some(e=>e.break))
    if(!simple||single(1))paginate(1,false,dup)
  }
  if(dup.size)$('bottom').insertAdjacentHTML('beforeend',btn('dups','copy',t('Duplicate names','أسماء مكررة')))
  icons();if(!$('search').hidden)highlight()
}
function pop(anchor,html){const m=$('menu');m.anchor=anchor;m.innerHTML=html;m.hidden=false;icons();let r=anchor.getBoundingClientRect();m.style.left=Math.max(5,Math.min(innerWidth-m.offsetWidth-6,ar()?r.right-m.offsetWidth:r.left))+'px';m.style.top=(r.bottom+m.offsetHeight+8>innerHeight?Math.max(6,r.top-m.offsetHeight-6):r.bottom+5)+'px'}
function modal(title,html,ok,fn){let d=$('dialog');d.innerHTML=`<div class="cluster"><h2>${esc(title)}</h2>${push}${btn('close','x','','',t('Close','إغلاق'))}</div>${html}${ok?btn('ok','check',ok,'primary'):''}`;icons();if(ok)d.querySelector('[data-act=ok]').onclick=()=>{d.close();fn()};d.showModal()}
const check=(id,title,on)=>`<label><input id="${id}" type="checkbox" ${on?'checked':''}>${title}</label>`
function setup(){const previousRows=s.rows;modal(t('Page setup · A4','إعداد الصفحة · A4'),`<label>${t('Maximum rows per page','الحد الأقصى للصفوف')}<input id="rows" type="number" min="1" max="9999" placeholder="${t('Auto','تلقائي')}" value="${s.rows||''}"></label><p>${t('Leave blank for automatic breaks. Fit to page temporarily overrides row limits and manual breaks.','اتركه فارغا للتقسيم التلقائي. خيار صفحة واحدة يتجاوز الفواصل مؤقتاً.')}</p>`+check('art',t('Paper plane illustration','رسم الطائرة الورقية'),!s.noArt)+check('printArt',t('Include SVG artwork in print','تضمين رسومات SVG في الطباعة'),s.printArt)+check('repeat',t('Repeat title on each page','تكرار العنوان'),s.freezeHeader)+check('bw',t('Black and white print','طباعة بالأبيض والأسود'),s.bw)+check('source',t('Show source files','إظهار المصادر'),s.showSourcesInPrint),t('Apply','تطبيق'),()=>{s.rows=Math.min(9999,Math.max(0,Math.floor(+$('rows').value)));if(s.rows!==previousRows)s.fit=false;s.printArt=$('printArt').checked;s.noArt=!$('art').checked;s.freezeHeader=$('repeat').checked;s.bw=$('bw').checked;s.showSourcesInPrint=$('source').checked;update()})}
function cut(id){let {obj,a,b,g}=locate(id);if(!b&&g?.break)obj=g;if(!a&&!b&&!obj.break){toast(t('Select a row after the first one.','اختر صفا بعد الأول.'));return}s.fit=false;obj.break=!obj.break;update();focusField(id,true)}
function addRow(a,b){s.groups[a].entries.splice(b+1,0,entry());update(`name-${a}-${b+1}`)}
function more(anchor){pop(anchor,btn('lang','languages',ar()?'English':'العربية')+btn('history','history',t('History','السجل'))+btn('bulk','list-plus',t('Add / remove groups','تعديل عدد المجموعات'))+btn('dups','copy',t('Duplicate names','الأسماء المكررة'))+btn('help','keyboard',t('Shortcuts','الاختصارات'))+btn('clear','file-plus',t('New list','كشف جديد'),'danger'))}
function chooseBreak(){let options='';s.groups.forEach((g,a)=>g.entries.forEach((e,b)=>{if(a||b)options+=`<option value="name-${a}-${b}">${e.break?'✂ ':''}${a+1}.${b+1} ${esc(e.name||g.label)}</option>`}));if(!options)return toast(t('Add another name first','أضف اسماً أولاً'));modal(t('Toggle break before row','تبديل الفاصل قبل الصف'),`<label><select id="target" style="width:100%">${options}</select></label>`,t('Apply','تطبيق'),()=>{s.mode='sheet';cut($('target').value)})}
document.addEventListener('click',ev=>{let b=ev.target.closest('[data-act]'),act=b?.dataset.act,same=!$('menu').hidden&&$('menu').anchor===b;$('menu').hidden=true;if(!b||same)return;let target=b.closest('[data-key]');if(target)menuTarget=target.dataset.key;let {a,b:i,g,e,obj}=locate(menuTarget||'');switch(act){
case 'sheet':case 'text':s.mode=act;update();if(!sheet())$('raw').focus();break
case 'themes':pop(b,Object.entries(themes).map(([k,v])=>btn(k,v[2],t(...v),s.theme===k?'active accent':'')).join(''));break
case 'theme-thread':case 'theme-glass':case 'theme-sketch':s.theme=act;update();break
case 'columns':rowOptions();break
case 'setup':setup();break
case 'break':if(sheet()&&selected&&all('.field').some(f=>f.dataset.id===selected)&&selected!=='title'&&(locate(selected).a||locate(selected).b))cut(selected);else chooseBreak();break
case 'fit':s.fit=!s.fit;s.mode='sheet';update();if(s.fit&&all('.page').length===1)toast(t('Fitted to one page','تم الاحتواء في صفحة')+' · '+Math.round(scale*100)+'%');break
case 'undo':restore(cursor-1);break
case 'redo':restore(cursor+1);break
case 'more':more(b);break
case 'search':search();break
case 'next':nextHit();break
case 'closeSearch':$('search').hidden=true;highlight();break
case 'lang':s.lang=ar()?'en':'ar';update();break
case 'new':s.groups.push(group());update('label-'+(s.groups.length-1));break
case 'add':addRow(a,g.entries.length-1);break
case 'groupMenu':case 'rowMenu':pop(b,btn('insert','plus',e?t('Insert row below','إدراج صف'):t('Insert group below','إدراج مجموعة'))+btn('toggleCut','scissors',obj.break?t('Remove page break','إزالة الفاصل'):t('Break before','فاصل قبل'))+btn('up','arrow-up',t('Move up','نقل لأعلى'))+btn('down','arrow-down',t('Move down','نقل لأسفل'))+btn('delete','trash-2',e?t('Delete row','حذف الصف'):t('Delete group','حذف المجموعة'),'danger'));break
case 'insert':if(e)addRow(a,i);else{s.groups.splice(a+1,0,group());update('label-'+(a+1))}break
case 'toggleCut':case 'uncut':cut(menuTarget);break
case 'up':case 'down':case 'delete':{let list=e?g.entries:s.groups,j=e?i:a,k=j+(act==='up'?-1:1);if(act==='delete'){list.splice(j,1);if(!list.length)list.push(e?entry():group());toast(t('Deleted · Ctrl+Z to undo','تم الحذف · Ctrl+Z للتراجع'))}else if(list[k])[list[j],list[k]]=[list[k],list[j]];update();break}
case 'clear':modal(t('Start a new list?','كشف جديد؟'),`<p>${t('Export your current list first if you want to keep a file.','صدّر الكشف الحالي للاحتفاظ بنسخة.')}</p>`,t('New list','كشف جديد'),()=>{s.title='';s.groups=[group()];s.fit=false;s.mode='sheet';update('title')});break
case 'bulk':modal(t('Change group count','تعديل عدد المجموعات'),'<label><input id="amount" type="number" placeholder="+3 / -2" min="-100" max="100"></label>',t('Apply','تطبيق'),()=>{let n=Math.trunc(+$('amount').value);if(n<0)s.groups.splice(Math.max(1,s.groups.length+n));else for(let j=0;j<Math.min(100,n);j++)s.groups.push(group());update()});break
case 'history':modal(t('Session history','سجل الجلسة'),`<label><select id="version" style="width:100%">${stack.map((v,j)=>`<option value="${j}" ${j===cursor?'selected':''}>${j+1} · ${esc(JSON.parse(v).title)}</option>`).reverse().join('')}</select></label><p id="preview"></p>`,t('Restore','استعادة'),()=>restore(+$('version').value));$('version').onchange=()=>$('preview').textContent=toText(JSON.parse(stack[+$('version').value]));$('version').onchange();break
case 'dups':showDups();break
case 'help':modal(t('Shortcuts','الاختصارات'),`<p>${t('Enter — add a name\nTab — next field\nCtrl + Enter — toggle break before row\n/ — search\nCtrl + Z / Shift + Ctrl + Z — undo / redo\nDrag a number to reorder groups.','Enter — أضف اسماً\nTab — الحقل التالي\nCtrl + Enter — فاصل صفحة\n/ — بحث\nCtrl + Z — تراجع')}</p>`);break
case 'close':$('dialog').close();break
case 'import':$('file').click();break
case 'export':pop(b,btn('json','braces','JSON')+btn('csv','file-spreadsheet','CSV')+btn('txt','file-text','TXT')+btn('print','printer',t('Print / Save PDF','طباعة / PDF')));break
case 'print':document.fonts.ready.then(()=>window.print());break
case 'json':case 'csv':case 'txt':download(act);break
}})
