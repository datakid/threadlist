let reflowTimer,composing=false
function reflow(){if(drag){schedule();return}if(printMode||composing||!sheet())return;const f=document.activeElement,id=f?.dataset.id,sel=getSelection(),pos=id?sel.focusOffset:0,anchor=id?sel.anchorOffset:0,copy=id?all('.field').filter(x=>x.dataset.id===id).indexOf(f):0;layout();if(id){let matches=all('.field').filter(x=>x.dataset.id===id),dest=matches[copy]||matches[0];if(dest){dest.focus({preventScroll:true});let node=dest.firstChild||dest;sel.setBaseAndExtent(node,Math.min(node.length||0,anchor),node,Math.min(node.length||0,pos))}}}
function schedule(){clearTimeout(reflowTimer);reflowTimer=setTimeout(reflow,420)}
$('pages').addEventListener('focusin',ev=>{if(ev.target.dataset.id)selected=ev.target.dataset.id})
$('pages').addEventListener('compositionstart',()=>composing=true)
$('pages').addEventListener('compositionend',()=>{composing=false;schedule()})
$('pages').addEventListener('input',ev=>{let f=ev.target,id=f.dataset.id;if(!id)return;let {k,obj}=locate(id);obj[k]=f.textContent.replace(/[\r\n]+/g,' ');if(!obj[k]&&!composing)f.replaceChildren();commit(id);schedule()})
$('pages').addEventListener('paste',ev=>{let f=ev.target,id=f.dataset.id;if(!id)return;let text=ev.clipboardData.getData('text/plain');if(/[\r\n]/.test(text)){ev.preventDefault();document.execCommand('insertText',false,text.replace(/[\r\n]+/g,' '))}})
const pages=$('pages')
pages.addEventListener('pointerdown',ev=>{
  const handle=ev.target.closest('.grip,.number')
  if(!handle||drag||ev.button!==0||!ev.isPrimary)return
  ev.preventDefault()
  $('menu').hidden=true
  pages.setPointerCapture(ev.pointerId)
  const node=handle.closest('.head,.row')
  drag={id:ev.pointerId,node,from:locate(node.dataset.key),startX:ev.clientX,startY:ev.clientY}
})
function beginMove(d){
  const items=all(d.from.e?'.head,.row':'.group',pages)
  d.targets=items.map(node=>{
    const r=node.getBoundingClientRect(),head=node.classList.contains('head')
    const {a,b}=locate(head?node.nextElementSibling.dataset.key:node.dataset.key)
    return {a,index:d.from.e?b:a,head,top:r.top+scrollY,bottom:r.bottom+scrollY,left:r.left,width:r.width}
  })
  d.ghost=el('moving');d.line=el('drop-line')
  d.ghost.textContent=d.from.e?[d.from.e.name,d.from.e.cls,d.from.e.note].filter(Boolean).join(' · ')||t('Row','صف'):d.from.g.label||t('Group','مجموعة')
  d.node.classList.add('origin');document.body.classList.add('sorting')
  document.body.append(d.line,d.ghost)
}
function positionMove(d){
  const y=d.y+scrollY
  let lo=0,hi=d.targets.length-1
  while(lo<hi){let mid=(lo+hi)>>1;if(y>(d.targets[mid].bottom+d.targets[mid+1].top)/2)lo=mid+1;else hi=mid}
  const r=d.targets[lo],after=r.head||y>(r.top+r.bottom)/2
  d.dest=d.x>=r.left-48&&d.x<=r.left+r.width+48&&y>=d.targets[0].top-60&&y<=d.targets.at(-1).bottom+80?{a:r.a,index:r.index+Number(after&&!r.head)}:null
  d.line.hidden=!d.dest
  d.line.style.width=r.width+'px'
  d.line.style.transform=`translate3d(${r.left}px,${(after?r.bottom:r.top)-scrollY}px,0)`
  d.ghost.style.transform=`translate3d(${Math.max(6,Math.min(innerWidth-220,d.x-100))}px,${d.y-49}px,0)`
}
function moveFrame(now){
  const d=drag
  d.raf=0
  const speed=Math.min(1,Math.max(0,(d.y-innerHeight+72)/72))-Math.min(1,Math.max(0,(72-d.y)/72))
  if(speed){window.scrollBy(0,speed*Math.min(32,now-(d.time||now-16)));d.raf=requestAnimationFrame(moveFrame)}
  d.time=now;positionMove(d)
}
pages.addEventListener('pointermove',ev=>{
  const d=drag
  if(!d||d.id!==ev.pointerId)return
  d.x=ev.clientX;d.y=ev.clientY
  if(!d.ghost){if(Math.hypot(d.x-d.startX,d.y-d.startY)<4)return;beginMove(d)}
  if(!d.raf)d.raf=requestAnimationFrame(moveFrame)
})
function endMove(ev){
  const d=drag
  if(!d||ev?.pointerId!=null&&ev.pointerId!==d.id)return
  drag=null
  if(pages.hasPointerCapture(d.id))pages.releasePointerCapture(d.id)
  if(!d.ghost)return
  cancelAnimationFrame(d.raf)
  if(ev?.type==='pointerup'){d.x=ev.clientX;d.y=ev.clientY;positionMove(d)}else d.dest=null
  d.node.classList.remove('origin');document.body.classList.remove('sorting');d.line.remove();d.ghost.remove()
  if(!d.dest)return
  const {a,b,g,e}=d.from,src=e?g.entries:s.groups,dst=e?s.groups[d.dest.a].entries:s.groups,i=e?b:a
  const j=d.dest.index-Number(src===dst&&i<d.dest.index)
  if(src===dst&&i===j)return
  dst.splice(j,0,...src.splice(i,1))
  if(!src.length)src.push(entry())
  commit();layout()
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])pages.addEventListener(type,endMove)
for(const type of ['blur','resize','beforeprint'])window.addEventListener(type,endMove)
document.addEventListener('keydown',ev=>{if(drag){if(ev.key==='Escape')endMove();ev.preventDefault();return}if($('dialog').open)return;let id=ev.target.dataset?.id,mod=ev.ctrlKey||ev.metaKey,k=ev.key;if(k==='Escape'){$('menu').hidden=true;$('search').hidden=true;highlight();return}if(ev.isComposing)return
if(mod&&k.toLowerCase()==='z'&&ev.target!==$('raw')&&ev.target.tagName!=='INPUT'){ev.preventDefault();restore(cursor+(ev.shiftKey?1:-1));return}
if((k==='/'&&!id&&!ev.target.matches('input,textarea'))||mod&&k.toLowerCase()==='f'){ev.preventDefault();search();return}
if(!id)return;let {g,e,a,b}=locate(id)
if(k==='Enter'){ev.preventDefault();if(mod&&id!=='title')cut(id);else if(e)addRow(a,b);else if(g)focusField('name-'+a+'-0');else if(s.groups.length)focusField('label-0');else{s.groups.push(group());update('label-0')}}
if(k==='Tab'){let fields=all('.field'),dest=fields[fields.indexOf(ev.target)+(ev.shiftKey?-1:1)];if(dest){ev.preventDefault();dest.focus();let r=document.createRange();r.selectNodeContents(dest);getSelection().removeAllRanges();getSelection().addRange(r)}}})
let searchIndex=-1
function search(){if(!sheet()){s.mode='sheet';render()}$('search').hidden=false;$('search').innerHTML=`<input id="query" placeholder="${t('Search this list','ابحث في الكشف')}"><span id="found"></span>${btn('next','arrow-down','','',t('Next match','التالي'))}${btn('closeSearch','x','','',t('Close','إغلاق'))}`;icons();$('query').focus();$('query').oninput=()=>{searchIndex=-1;highlight()};$('query').onkeydown=ev=>{if(ev.key==='Enter')nextHit()}}
function highlight(){let q=$('search').hidden?'':$('query').value.trim().toLowerCase();all('.field').forEach(f=>f.classList.toggle('hit',!!q&&f.textContent.toLowerCase().includes(q)));if($('found'))$('found').textContent=q?all('.hit').length:''}
function nextHit(){let hits=all('.hit');if(!hits.length)return;searchIndex=(searchIndex+1)%hits.length;hits[searchIndex].scrollIntoView({block:'center'});$('found').textContent=searchIndex+1+' / '+hits.length}
function showDups(){let d=duplicates();if(!d.size)return toast(t('No duplicate names','لا توجد أسماء مكررة'));modal(t('Duplicate names','الأسماء المكررة'),'<p>'+esc([...d].join('\n'))+'</p>',t('Keep first of each','الاحتفاظ بالأول فقط'),()=>{let seen=new Set();s.groups.forEach(g=>{g.entries=g.entries.filter(e=>{let k=e.name.trim().toLowerCase();if(!k)return true;if(seen.has(k))return false;seen.add(k);return true});if(!g.entries.length)g.entries.push(entry())});update()})}
const textValue=v=>String(v||'').replaceAll('\\','\\\\').replaceAll('|','\\|').replace(/[\r\n]/g,' ')
function toText(doc){let lines=doc.title?['# '+doc.title]:[];doc.groups.forEach(g=>{if(lines.length)lines.push('');if(g.break)lines.push('---');lines.push('== '+g.label);g.entries.forEach(e=>{if(e.break)lines.push('---');let fields=[e.name,e.cls,e.note].map(textValue);while(fields.length>1&&!fields.at(-1))fields.pop();lines.push(fields.join(' | ').replace(/^(#|==|---)/,'\\$1')||'|')})});return lines.join('\n')}
function parseText(text,prev=[]){let title='',groups=[],g,br=false
for(let l of text.split(/\r?\n/)){l=l.trim();if(!l)continue;if(l==='---'){br=true;continue}if(l.startsWith('#')){title=l.slice(1).trim();continue}if(l.startsWith('==')){g=group(l.slice(2).trim(),[]);g.break=br;br=false;groups.push(g);continue}if(!g){g=group('',[]);groups.push(g)}let fields=[''];for(let j=0;j<l.length;j++){if(l[j]==='\\'&&j+1<l.length&&'|\\#=-'.includes(l[j+1]))fields[fields.length-1]+=l[++j];else if(l[j]==='|'&&fields.length<3)fields.push('');else fields[fields.length-1]+=l[j]}let e=entry(...fields.map(x=>x.trim()));e.break=br;br=false;g.entries.push(e)}
let used=new Set();groups.forEach((g,a)=>{if(!g.entries.length)g.entries.push(entry());let old=prev.find(x=>x.label===g.label&&!used.has(x))||prev[a];if(old&&!used.has(old)){used.add(old);g.id=old.id;g.source=old.source;g.entries.forEach((e,b)=>{let o=old.entries.find(x=>x.name===e.name&&!used.has(x))||old.entries[b];if(o&&!used.has(o)){used.add(o);e.id=o.id;e.src=o.src}})}});return {title,groups}}
$('raw').oninput=()=>{Object.assign(s,parseText($('raw').value,s.groups));commit('raw')}
const csvCell=x=>'"'+String(x??'').replaceAll('"','""')+'"'
function download(type){let v=type==='json'?JSON.stringify(s,null,2):type==='txt'?toText(s):'\ufeffGroup,Name,Class,Note\r\n'+s.groups.flatMap(g=>g.entries.map(e=>[g.label,e.name,e.cls,e.note].map(csvCell).join(','))).join('\r\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([v],{type:'text/plain;charset=utf-8'}));a.download=(s.title||'Threadlist').slice(0,90)+'.'+type;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function parseCSV(v){let rows=[],row=[],cell='',q=false,delim=v.split(/\r?\n/)[0].match(/[,;\t]/)?.[0]||',';for(let i=0;i<=v.length;i++){let c=v[i]??'\n';if(c==='"'){if(q&&v[i+1]==='"'){cell+='"';i++}else q=!q}else if(!q&&(c===delim||c==='\n')){row.push(cell.trim());cell='';if(c==='\n'){rows.push(row);row=[]}}else cell+=c}if(q)throw Error();let h=rows[0].map(x=>x.toLowerCase()),ni=h.findIndex(x=>['name','الاسم','اسم'].includes(x)),header=ni!==-1,idx=(re,f)=>header?h.findIndex(x=>re.test(x)):f,gi=idx(/group|مجموعة/,h.length>=4?0:-1),ci=idx(/class|صف|فصل/,gi===0?2:1),oi=idx(/note|ملاحظ/,gi===0?3:2);if(header)rows.shift();else ni=gi===0?1:0;let groups=[],skip=0;for(let r of rows){if(!r.some(Boolean))continue;let e=entry(r[ni],r[ci],r[oi]);if(!filled(e)){skip++;continue}let label=r[gi]||'',g=groups.find(x=>x.label===label);if(!g){g=group(label,[]);groups.push(g)}g.entries.push(e)}return {groups,skip}}
const validMask=(v,fallback)=>Number.isInteger(v)&&v>0&&v<16?v:fallback
function parseJson(v){let p=JSON.parse(v),list=Array.isArray(p)?p:p.groups;if(!Array.isArray(list))throw Error();let groups=list.map(x=>{if(!Array.isArray(x.entries))throw Error();let g=group(String(x.label||''),x.entries.map(y=>({...entry(String(y.name||''),String(y.cls||''),String(y.note||'')),break:!!y.break,src:y.src||null})));if(!g.entries.length)g.entries.push(entry());g.source=x.source||null;g.break=!!x.break;return g});return {groups,title:String(p.title||''),settings:{classic:!!p.classic,modernCols:validMask(p.modernCols,14),classicCols:validMask(p.classicCols,7),printArt:!!p.printArt,noArt:!!p.noArt,rows:Math.max(0,Number(p.rows)||0),fit:!!p.fit,freezeHeader:!!p.freezeHeader,theme:Object.hasOwn(themes,p.theme)?p.theme:s.theme,bw:p.bw!==false,showSourcesInPrint:!!p.showSourcesInPrint}}}
$('file').onchange=async ev=>{let files=[...ev.target.files];ev.target.value='';let result=[],lines=[];for(let f of files){try{let text=(await f.text()).replace(/^\ufeff/,''),p=/\.json$/i.test(f.name)?parseJson(text):/\.csv$/i.test(f.name)?parseCSV(text):parseText(text);if(!p.groups.length)throw Error();result.push({...p,file:f.name});lines.push(`${f.name}: ${p.groups.length} ${t('groups','مجموعات')} · ${p.groups.flatMap(g=>g.entries).length} ${t('rows','صفوف')} · ${p.skip||0} ${t('skipped','متروكة')}`)}catch{lines.push(f.name+t(': invalid file',': ملف غير صالح'))}}
if(!files.length)return;modal(t('Import files','استيراد ملفات'),`<p>${esc(lines.join('\n'))}</p><select id="method"><option>${t('Append','إلحاق')}</option><option>${t('Replace current list','استبدال الكشف')}</option><option>${t('Merge by group label','دمج حسب المجموعة')}</option></select>`+check('tag',t('Tag file source','وسم المصدر'),false),result.length?t('Import','استيراد'):'',()=>{let mode=$('method').selectedIndex;if(mode===1){s.groups=[];s.title=result[0].title||'';Object.assign(s,result[0].settings)}result.forEach(p=>p.groups.forEach(g=>{if($('tag').checked){g.source={file:p.file,at:Date.now()};g.entries.forEach(e=>e.src=p.file)}let old=mode===2&&s.groups.find(x=>x.label===g.label);if(old)old.entries.push(...g.entries);else s.groups.push(g)}));update();if(duplicates().size)toast(t('Duplicate names found','تم العثور على أسماء مكررة'))})}
window.addEventListener('resize',()=>{if(!printMode)schedule()});window.addEventListener('scroll',()=>{$('menu').hidden=true});window.addEventListener('beforeprint',()=>{printMode=true;$('pages').hidden=false;document.body.classList.add('printing');document.body.classList.toggle('no-svg',!s.printArt);layout()});window.addEventListener('afterprint',()=>{printMode=false;document.body.classList.remove('printing','no-svg');$('pages').hidden=!sheet();layout()});render();if(document.fonts.status==='loading')document.fonts.ready.then(reflow);if(blocked)toast(t('Browser data unavailable. Autosave is off.','تعذر قراءة البيانات. الحفظ متوقف.'))
