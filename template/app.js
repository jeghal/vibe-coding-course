(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='vibe-course-v4',st=Object.assign({done:{},last:null,pos:{},fs:17,dark:matchMedia('(prefers-color-scheme: dark)').matches,single:true},(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(_){return {}}})());
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(_){}};
// renumbering: lesson ids moved from 18b/21c style to 1..38; carry saved state over once
const MIG={"lesson-18b":"lesson-19","lesson-19":"lesson-20","lesson-20":"lesson-21","lesson-20b":"lesson-22","lesson-21":"lesson-23","lesson-21b":"lesson-24","lesson-21c":"lesson-25","lesson-22":"lesson-26","lesson-22b":"lesson-27","lesson-23":"lesson-28","lesson-24":"lesson-29","lesson-24b":"lesson-30","lesson-25":"lesson-31","lesson-25b":"lesson-32","lesson-26":"lesson-33","lesson-27":"lesson-34","lesson-28":"lesson-35","lesson-28b":"lesson-36","lesson-29":"lesson-37","lesson-30":"lesson-38"};
const mid=k=>{const m=/^(lesson-\d+[a-z]?)(.*)$/s.exec(k);return m&&MIG[m[1]]?MIG[m[1]]+m[2]:k};
if(!st.ids2){const rk=o=>o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[mid(k),v])):o;
 ['done','pos','part','read','notes','quiz','bm'].forEach(k=>{if(st[k])st[k]=rk(st[k])});
 if(st.bm)Object.values(st.bm).forEach(b=>{if(b&&b.l)b.l=mid(b.l)});if(st.last)st.last=mid(st.last);st.ids2=1;save()}
{const h=location.hash.slice(1);if(/^lesson-\d+[a-z]$/.test(h)||/^lesson-\d+[a-z]-/.test(h)){const n=mid(h);if(n!==h)history.replaceState(null,'','#'+n)}}
const lessons=$$('.main > .lesson');const ids=lessons.map(l=>l.id);
const countable=ids.filter(i=>/^lesson-\d+[a-z]?$/.test(i));
const title=id=>{const a=$(`.sidebar a[data-id="${id}"]`);return a?(a.dataset.t||a.textContent):id};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),1600)};
// prefs
const applyPrefs=()=>{document.documentElement.style.setProperty('--fs',st.fs+'px');document.body.classList.toggle('dark',st.dark);document.body.classList.toggle('single',st.single)};
applyPrefs();
$('#btnTheme').onclick=()=>{st.dark=!st.dark;save();applyPrefs()};
$('#btnFont').onclick=()=>{st.fs=st.fs>=20?15:st.fs+1;save();applyPrefs();toast('حجم الخط: '+st.fs)};
// menu
const menu=o=>{document.body.classList.toggle('menu-open',o);$('#btnMenu').setAttribute('aria-expanded',o)};
$('#btnMenu').onclick=$('#bMenu2').onclick=()=>menu(true);$('#btnClose').onclick=$('#scrim').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const norm=t=>t.toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const esc=t=>t.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let IDX=null;
function buildIdx(){IDX=[];lessons.forEach(l=>{let sec={id:l.id,h:l.querySelector('h1').textContent,t:''};const push=()=>{sec.n=norm(sec.h+' '+sec.t);IDX.push(sec)};
 for(const c of [...l.children].flatMap(c=>c.matches('.part')?[...c.children]:[c])){if(c.tagName==='H2'){push();sec={id:c.id,h:c.textContent,t:'',l:l.id}}else if(!c.matches('.lesson-meta,.ltoc,.done-box,.lesson-nav,.qz,.pbar-l,.part-end,.note-box'))sec.t+=' '+c.textContent}push();
 IDX.forEach(x=>{if(!x.l)x.l=l.id})})}
const sres=$('#sbResults');
$('#sbSearch').oninput=e=>{const raw=e.target.value.trim(),q=norm(raw);const groups=$$('.sb-group');
 if(q.length<2){sres.innerHTML='';groups.forEach(g=>g.style.display='');return}
 if(!IDX)buildIdx();const words=q.split(/\s+/);const hits=[];
 for(const x of IDX){if(words.every(w=>x.n.includes(w))){hits.push(x);if(hits.length>=40)break}}
 groups.forEach(g=>g.style.display='none');
 sres.innerHTML=hits.length?`<p class="sr-count">${hits.length>=40?'أكثر من 40':hits.length} نتيجة</p>`+hits.map(x=>{const t=x.t.replace(/\s+/g,' ');const i=norm(t).indexOf(words[0]);
  const snip=i<0?'':(i>40?'…':'')+t.slice(Math.max(0,i-40),i+90)+'…';
  return `<a class="sr" href="#${x.id}"><small>${esc(title(x.l))}</small><b>${esc(x.h.replace(/^\d+\.\s*/,''))}</b>${snip?`<span>${esc(snip)}</span>`:''}</a>`}).join(''):'<p class="sr-count">لا نتائج. جرّب كلمة أخرى.</p>'};
// per lesson: meta, toc, done button
lessons.forEach(l=>{
 const h1=l.querySelector('h1');const words=l.innerText.split(/\s+/).length;
 const h2s=[...l.querySelectorAll('h2')];h2s.forEach((h,i)=>{if(!h.id)h.id=l.id+'-s'+(i+1)});
 const meta=document.createElement('div');meta.className='lesson-meta';
 const mins=Math.max(1,Math.round(words/130));l._min=mins;
 meta.innerHTML=`<span>⏱ ~${mins} دقيقة قراءة</span><span>${h2s.length} قسمًا</span>`;
 if(l.id!=='cards'&&!l.classList.contains('review'))h1.after(meta);
 if(h2s.length>3){const d=document.createElement('details');d.className='ltoc';
  d.innerHTML='<summary>محتويات الدرس</summary><ol></ol>';const ol=d.querySelector('ol');
  h2s.forEach((h,i)=>{if(!h.id)h.id=l.id+'-s'+(i+1);const li=document.createElement('li');li.innerHTML=`<a href="#${h.id}"></a>`;li.firstChild.textContent=h.textContent.replace(/^\d+\.\s*/,'');ol.append(li)});
  ol.onclick=e=>{if(e.target.tagName==='A')d.open=false};meta.after(d)}
 if(countable.includes(l.id)){const b=document.createElement('div');b.className='done-box';
  b.innerHTML='<button class="done-btn"></button>';const btn=b.firstChild;
  const upd=()=>{btn.classList.toggle('is-done',!!st.done[l.id]);btn.textContent=st.done[l.id]?'✓ أنهيت هذا الدرس':'أنهيت هذا الدرس'};upd();
  btn.onclick=()=>{st.done[l.id]=!st.done[l.id];save();upd();refresh();if(st.done[l.id])toast('أحسنت! 🎉')};
  const nav=l.querySelector('.lesson-nav');nav?nav.before(b):l.append(b)}
});
// bookmarks on sections and a note per lesson, listed under "محفوظاتي" in the sidebar
// reading time in the index and on the phase tiles
const fmtMin=m=>m<60?`${Math.max(5,Math.round(m/5)*5)} د`:`${(Math.round(m/30)/2).toString().replace('.5','½')} س`;
$$('.sidebar a[data-id]').forEach(a=>{const l=document.getElementById(a.dataset.id);if(!l||!l._min||!/^lesson-/.test(l.id))return;a.dataset.t=a.textContent;const t=document.createElement('small');t.className='rt';t.textContent=fmtMin(l._min);a.append(t)});
$$('.phase').forEach(ph=>{const m=ph.dataset.ids.split(' ').reduce((s,i)=>s+(/^lesson-/.test(i)&&document.getElementById(i)?._min||0),0);if(m){const s=ph.querySelector('small');s.textContent+=(s.textContent?' · ':'')+'قراءة ≈ '+fmtMin(m)}});
st.bm=st.bm||{};st.notes=st.notes||{};
const clean=t=>t.replace(/^\d+\.\s*/,'').trim();
function bmBtn(h){const b=document.createElement('button');b.type='button';b.className='bm';
 const upd=()=>{const on=!!st.bm[h.id];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'إزالة القسم من المحفوظات':'حفظ القسم')};upd();
 b.onclick=e=>{e.stopPropagation();const l=h.closest('.lesson');
  if(st.bm[h.id])delete st.bm[h.id];else st.bm[h.id]={l:l.id,t:clean(h.textContent),at:Date.now()};
  save();upd();renderSaved();toast(st.bm[h.id]?'حُفظ القسم في محفوظاتي':'أُزيل من المحفوظات')};
 h.append(b)}
lessons.forEach(l=>{
 l.querySelectorAll('h2').forEach(bmBtn);
 const box=document.createElement('div');box.className='note-box';
 box.innerHTML=`<label for="note-${l.id}">ملاحظاتي على هذا الدرس</label><textarea id="note-${l.id}" rows="3" placeholder="اكتب ما تريد تذكّره، سؤالًا أو فكرة…"></textarea><small></small>`;
 const ta=box.querySelector('textarea'),msg=box.querySelector('small');ta.value=st.notes[l.id]?.t||'';
 let nt;ta.addEventListener('input',()=>{clearTimeout(nt);msg.textContent='';nt=setTimeout(()=>{const v=ta.value.trim();
  if(v)st.notes[l.id]={t:ta.value,at:Date.now()};else delete st.notes[l.id];save();renderSaved();msg.textContent='حُفظت على هذا الجهاز'},500)});
 const anchor=l.querySelector('.done-box')||l.querySelector('.lesson-nav');anchor?anchor.before(box):l.append(box)});
const savedEl=document.createElement('details');savedEl.className='sb-saved';savedEl.id='sbSaved';
$('#sbResults').after(savedEl);
function renderSaved(){
 const bms=Object.entries(st.bm).sort((a,b)=>ids.indexOf(a[1].l)-ids.indexOf(b[1].l));
 const notes=ids.filter(i=>st.notes[i]);const n=bms.length+notes.length;
 const open=savedEl.open;
 savedEl.innerHTML=`<summary>محفوظاتي <span>${n}</span></summary>`+(n?'':'<p class="sv-empty">اضغط ☆ بجانب عنوان أي قسم لحفظه، واكتب ملاحظاتك في آخر كل درس.</p>')
  +(bms.length?`<h4>أقسام محفوظة</h4>`+bms.map(([id,b])=>`<a class="sv" href="#${id}"><small></small><b></b></a>`).join(''):'')
  +(notes.length?`<h4>ملاحظات</h4>`+notes.map(i=>`<a class="sv" href="#note-${i}"><small></small><b></b></a>`).join('')+'<button class="sv-copy" type="button">نسخ كل الملاحظات</button>':'');
 const links=[...savedEl.querySelectorAll('a.sv')];
 bms.forEach(([id,b],k)=>{links[k].querySelector('small').textContent=title(b.l);links[k].querySelector('b').textContent=b.t});
 notes.forEach((i,k)=>{const a=links[bms.length+k];a.querySelector('small').textContent=title(i);a.querySelector('b').textContent=st.notes[i].t.trim().slice(0,80)});
 savedEl.querySelector('.sv-copy')?.addEventListener('click',async()=>{
  const txt=notes.map(i=>`${title(i)}\n${st.notes[i].t.trim()}`).join('\n\n');
  try{await navigator.clipboard.writeText(txt);toast('نُسخت الملاحظات')}catch(_){toast('تعذّر النسخ')}});
 savedEl.open=open}
renderSaved();
// text flow diagrams → drawn diagrams: chains of boxes with arrows, key/value rows and definitions
const FL_SEP=/\s*(→|↔|(?<=\s)(?:=|≠|>)(?=\s))\s*/;
function flKind(t){
 if(/^(GET|POST|PUT|DELETE|PATCH)\s+\//.test(t)||/\b(Request|Response|JSON|HTTP|Bearer|token|Token)\b/.test(t))return 'msg';
 if(/(Database|SQLite|PostgreSQL|\bSQL\b|database\.py|INSERT|SELECT|UPDATE|DELETE|COMMIT|ROLLBACK|BEGIN|RETURNING|users\.|tasks\.|Tables?\b|\bRow\b|Storage|mytasks_)/.test(t))return 'db';
 if(/(FastAPI|Backend|\bAPI\b|Route|Server|Pydantic|main\.py|auth\.py|routers|Validation|validates|get_current_user|Current User|current user|Business Logic|Server Logic)/.test(t))return 'be';
 if(/(React|Frontend|Browser|\bUI\b|DOM|HTML|CSS|JavaScript|Vite|TaskForm|TaskItem|TaskList|\bApp\b|main\.jsx|fetch|useEffect|setTasks|Login Form|render)/i.test(t))return 'fe';
 return '';
}
function flNode(t){const s=document.createElement('span');s.className='fn '+flKind(t);s.textContent=t;return s}
function flSym(sym){const s=document.createElement('span');s.className='fa';s.setAttribute('aria-hidden','true');
 s.dataset.s=sym;s.textContent=sym==='→'?'→':sym==='↔'?'⇄':sym==='>'?'أفضل من':sym;return s}
// a request and its response: Client ⇄ Server as two sides with a going and a returning arrow
// "A → Request → X → … → Response → A" (also "U → A → Request … Response → A → U")
function flTrip(n,syms){
 if(n.length<5||syms.some(s=>s!=='→')||n[0]!==n[n.length-1])return null;
 const i=n.findIndex(t=>/Request/.test(t)),j=n.length-1-[...n].reverse().findIndex(t=>/Response/.test(t));
 if(i<1||j>=n.length-1||j-i<2)return null;
 const client=n.slice(0,i),after=n.slice(j+1).reverse(),inner=n.slice(i+1,j);
 if(client.join('|')!==after.join('|')||inner.some(t=>flKind(t)==='msg'))return null;
 const side=(items,syms)=>{const d=document.createElement('div');d.className='rt-side';
  items.forEach((t,k)=>{if(k){const a=document.createElement('span');a.className='rt-v';a.setAttribute('aria-hidden','true');a.textContent=syms[k-1];d.append(a)}d.append(flNode(t))});return d};
 const arrow=(label,dir)=>{const d=document.createElement('div');d.className='rt-a '+dir;
  const l=document.createElement('span');l.className='fn msg';l.textContent=label;
  const ln=document.createElement('span');ln.className='ln';ln.setAttribute('aria-hidden','true');d.append(l,ln);return d};
 let srv=inner,ss=inner.slice(1).map(()=>'↓');
 if(inner.length>=3&&inner[inner.length-1]===inner[inner.length-3]){srv=inner.slice(0,-1);ss=srv.slice(1).map(()=>'↓');ss[ss.length-1]='⇅'}
 const row=document.createElement('div');row.className='fr rt';
 const mid=document.createElement('div');mid.className='rt-mid';mid.append(arrow(n[i],'go'),arrow(n[j],'back'));
 row.append(side(client,client.slice(1).map(()=>'⇅')),mid,side(srv,ss));
 return row}
function drawFlow(el){
 if(el._drawn)return;el._drawn=true;
 const tmp=el.innerHTML.replace(/&nbsp;/g,' ').replace(/<br\s*\/?>\s*↓/gi,' → ').replace(/<br\s*\/?>/gi,'\n\n');
 const txt=new DOMParser().parseFromString('<p>'+tmp+'</p>','text/html').body.textContent;
 const rows=txt.split(/\n\s*\n|\s\|\s/).map(r=>r.replace(/\s+/g,' ').trim()).filter(Boolean);
 const parsed=rows.map(r=>{const parts=r.split(FL_SEP);const nodes=[],syms=[];parts.forEach((p,i)=>i%2?syms.push(p):nodes.push(p.trim()));return {nodes,syms}});
 const out=document.createElement('div');out.className='fd';out.setAttribute('role','img');out.setAttribute('aria-label',rows.join('، '));
 const pairs=parsed.every(r=>r.nodes.length===2);
 parsed.forEach(r=>{
  const row=document.createElement('div');
  if(r.nodes.length===1){const m=r.nodes[0].match(/^(.+?):\s+(.+)$/);
   if(m&&rows.length>1){row.className='fr kv';row.append(flNode(m[1]),flSym(':'),Object.assign(document.createElement('span'),{className:'fv',textContent:m[2]}))}
   else{row.className='fr one';row.append(flNode(r.nodes[0]))}}
  else if(pairs&&r.syms[0]!=='≠'&&r.syms[0]!=='>'&&r.syms[0]!=='↔'){row.className='fr kv';const v=document.createElement('span');v.className='fv';v.textContent=r.nodes[1];row.append(flNode(r.nodes[0]),flSym(r.syms[0]),v)}
  else if(flTrip(r.nodes,r.syms)){out.append(flTrip(r.nodes,r.syms));return}
  else{const len=r.nodes.join('').length,n=r.nodes.length,cmp=r.syms.every(s=>s!=='→');
   row.className='fr chain '+(n<=3&&(cmp?len<=40:len<=22)?'h':n<=6&&len<=60?'hv':'v');
   r.nodes.forEach((t,i)=>{if(i)row.append(flSym(r.syms[i-1]));row.append(flNode(t))})}
  out.append(row)});
 el.classList.add('drawn');el.replaceChildren(out)}
$$('.flow').forEach(drawFlow);
// lesson parts: long lessons are shown a few sections at a time (about 5 minutes each)
st.part=st.part||{};st.read=st.read||{};
const PART_SCREENS=5,wc=el=>(el.textContent.match(/\S+/g)||[]).length;
const partTitle=p=>{const h=p.querySelector(':scope > h2');return h?h.textContent.replace(/^\d+\.\s*/,''):'مقدمة الدرس'};
// parts are cut the first time a lesson is shown, by measured height on this screen
function makeParts(l){if(l._parted||!l.offsetHeight)return;l._parted=true;
 const kids=[...l.children];const head=kids.filter(c=>c.matches('h1,.lesson-meta,.ltoc'));
 const body=kids.filter(c=>!head.includes(c));
 const secs=[];for(const c of body){if(c.tagName==='H2'||!secs.length)secs.push([]);secs[secs.length-1].push(c)}
 const H=innerHeight*PART_SCREENS,top=e=>e.getBoundingClientRect().top;
 const hs=secs.map((s,k)=>(k<secs.length-1?top(secs[k+1][0]):l.getBoundingClientRect().bottom)-top(s[0])),total=hs.reduce((a,b)=>a+b,0);
 if(total<H*1.5)return;
 const groups=[[]],gh=[0];
 secs.forEach((s,k)=>{if(gh.at(-1)>0&&gh.at(-1)+hs[k]>H*1.15){groups.push([]);gh.push(0)}groups.at(-1).push(...s);gh[gh.length-1]+=hs[k]});
 if(groups.length>1&&gh.at(-1)<H*.4){const g=groups.pop();groups.at(-1).push(...g)}
 if(groups.length<2)return;
 const parts=groups.map((g,i)=>{const p=document.createElement('div');p.className='part';p.dataset.p=i;g[0].before(p);p.append(...g);return p});
 l.parts=parts;l.classList.add('has-parts');
 const bar=document.createElement('div');bar.className='pbar-l';
 bar.innerHTML=`<div class="pb-top"><b></b></div><div class="pb-seg">${parts.map((p,i)=>`<button data-p="${i}" aria-label="الجزء ${i+1}"><i></i></button>`).join('')}</div>`;
 (l.querySelector(':scope > .ltoc')||l.querySelector(':scope > .lesson-meta')).after(bar);
 bar.querySelectorAll('.pb-seg button').forEach(b=>b.onclick=()=>showPart(l,+b.dataset.p,true));
 parts.forEach((p,i)=>{if(i===parts.length-1)return;const e=document.createElement('div');e.className='part-end';
  e.innerHTML=`<button class="qz-btn qz-main pe-next"><small>الجزء ${i+2} من ${parts.length}</small><span></span></button>${i?'<button class="pe-prev">الجزء السابق</button>':''}`;
  e.querySelector('.pe-next span').textContent=partTitle(parts[i+1]);
  e.querySelector('.pe-next').onclick=()=>{markRead(l,i);showPart(l,i+1,true)};
  e.querySelector('.pe-prev')?.addEventListener('click',()=>showPart(l,i-1,true));p.append(e)});
 const meta=l.querySelector(':scope > .lesson-meta');meta.lastElementChild.textContent=parts.length+' أجزاء';
 showPart(l,Math.min(st.part[l.id]||0,parts.length-1),false);
 partEndObs.observe(parts.at(-1).lastElementChild);
}
function markRead(l,i){const r=st.read[l.id]=st.read[l.id]||[];if(!r.includes(i)){r.push(i);save()}paintBar(l)}
function paintBar(l){if(!l.parts)return;const i=+l.dataset.part,r=st.read[l.id]||[],bar=l.querySelector('.pbar-l');
 bar.querySelector('.pb-top b').textContent=`الجزء ${i+1} من ${l.parts.length}: ${partTitle(l.parts[i])}`;
 bar.querySelectorAll('.pb-seg button').forEach((b,j)=>{b.classList.toggle('on',j===i);b.classList.toggle('read',r.includes(j))})}
function showPart(l,i,scroll){if(!l.parts)return;i=Math.max(0,Math.min(i,l.parts.length-1));l.dataset.part=i;
 l.parts.forEach((p,j)=>p.classList.toggle('on',j===i));st.part[l.id]=i;save();paintBar(l);
 if(scroll)window.scrollTo({top:0,behavior:'instant'})}
const partOf=el=>{const p=el.closest('.part');return p?+p.dataset.p:null};
// last part read when its end is reached
const partEndObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const l=e.target.closest('.lesson');const p=e.target.closest('.part');if(l&&p&&p.classList.contains('on'))markRead(l,+p.dataset.p)}}),{threshold:.6});
// glossary terms: the first mention of each term in a part becomes a tap target that shows its meaning
const GL={};$$('#glossary table tr').forEach(tr=>{const td=tr.querySelectorAll('td');if(td.length===2)GL[td[0].textContent.trim()]=td[1].innerHTML});
const glKeys=Object.keys(GL).sort((a,b)=>b.length-a.length);
const glRe=glKeys.length?new RegExp('(?<![A-Za-z_])('+glKeys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(s?)(?![A-Za-z_])','g'):null;
const SKIP='pre,code,h1,h2,h3,h4,a,button,summary,label,th,textarea,.qz,.qz-src,.pbar-l,.part-end,.note-box,.lesson-meta,.ltoc,.flow,.done-box,.lesson-nav,.term';
function linkTerms(l){if(!glRe||l._terms||l.id==='glossary')return;l._terms=true;
 const nodes=[],w=document.createTreeWalker(l,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 while(w.nextNode())nodes.push(w.currentNode);
 const seen=new Map();
 for(const n of nodes){const unit=n.parentElement.closest('.part')||l;if(!seen.has(unit))seen.set(unit,new Set());const got=seen.get(unit);
  const t=n.nodeValue;glRe.lastIndex=0;let m,last=0,frag=null;
  while((m=glRe.exec(t))){const k=m[1];if(got.has(k))continue;got.add(k);frag=frag||document.createDocumentFragment();
   frag.append(t.slice(last,m.index));const b=document.createElement('button');b.type='button';b.className='term';b.dataset.k=k;b.textContent=m[0];frag.append(b);last=m.index+m[0].length}
  if(frag){frag.append(t.slice(last));n.replaceWith(frag)}}}
const sheet=document.createElement('div');sheet.className='term-sheet';sheet.setAttribute('role','dialog');sheet.hidden=true;
sheet.innerHTML='<div class="ts-head"><b></b><button type="button" class="ts-x" aria-label="إغلاق">✕</button></div><div class="ts-def"></div><a href="#glossary" class="ts-all">القاموس كاملًا</a>';
document.body.append(sheet);
const closeSheet=()=>{sheet.hidden=true;$$('.term.on').forEach(x=>x.classList.remove('on'))};
document.addEventListener('click',e=>{const t=e.target.closest('.term');
 if(t){closeSheet();t.classList.add('on');sheet.querySelector('b').textContent=t.dataset.k;sheet.querySelector('.ts-def').innerHTML=GL[t.dataset.k];sheet.hidden=false;return}
 if(!e.target.closest('.term-sheet')||e.target.closest('.ts-x,.ts-all'))closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
addEventListener('hashchange',closeSheet);
// label "don't do this" and "better" code examples from the line just before them
$$('.lesson pre').forEach(pre=>{const p=pre.previousElementSibling;if(!p||p.tagName!=='P')return;const t=p.textContent.trim();
 const k=/^(سيئ|بدل|لا تكتب|ضعيف|لا تستخدم|تجنب|تجنّب|هذا خطأ|خطأ|لا تحتاج|لا تفعل|خطير)\s*:$/.test(t)?'bad':/^(أفضل|الأفضل|صحيح|الصحيح|الطريقة الصحيحة|آمن)\s*:$/.test(t)?'good':'';
 if(!k)return;pre.classList.add('ex-'+k);pre.dataset.ex=k==='bad'?'✕ مثال يجب تجنّبه':'✓ الطريقة الأفضل'});
// copy buttons
$$('pre').forEach(p=>{const b=document.createElement('button');b.className='copy';b.type='button';b.dataset.t='نسخ';b.setAttribute('aria-label','نسخ الكود');
 b.onclick=async()=>{const t=p.querySelector('code')?.innerText??p.innerText;try{await navigator.clipboard.writeText(t)}catch(_){const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();document.execCommand('copy');x.remove()}b.dataset.t='تم ✓';b.classList.add('ok');setTimeout(()=>{b.dataset.t='نسخ';b.classList.remove('ok')},1400)};p.append(b)});
// progress
function refresh(){
 $$('.phase').forEach(ph=>{const ls=ph.dataset.ids.split(' ');const lc=ls.filter(i=>countable.includes(i));const set=lc.length?lc:ls;const d=set.filter(i=>st.done[i]).length;ph.querySelector('em').textContent=lc.length?d+' من '+lc.length:(d?'✓':'');ph.querySelector('i').style.width=(d/set.length*100)+'%';ph.classList.toggle('complete',d===set.length)});
const n=countable.filter(i=>st.done[i]).length;$('#progText').textContent=`${n} من ${countable.length}`;
 $$('.sidebar a').forEach(a=>a.classList.toggle('done',!!st.done[a.dataset.id]));
 $$('.sb-group').forEach(g=>{const ls=[...g.querySelectorAll('a[data-id^="lesson-"]')];const c=g.querySelector('.gc');if(c&&ls.length)c.textContent=ls.filter(a=>st.done[a.dataset.id]).length+' من '+ls.length})}
refresh();
// current lesson / routing
let cur=null,pendingPart=null;
function setCurrent(id,scroll){
 if(!ids.includes(id))return;cur=id;st.last=id;save();
 lessons.forEach(l=>l.classList.toggle('current',l.id===id));document.body.classList.remove('home');makeParts(document.getElementById(id));linkTerms(document.getElementById(id));
 $$('.sidebar a').forEach(a=>a.classList.toggle('active',a.dataset.id===id));
 const k=ids.indexOf(id);$('#bPrev').disabled=k<=0;$('#bNext').disabled=k>=ids.length-1;
 $('#bPrev').title=k>0?title(ids[k-1]):'';$('#bNext').title=k<ids.length-1?title(ids[k+1]):'';
 if(scroll&&st.single)window.scrollTo({top:0,behavior:'instant'})}
function route(){const h=decodeURIComponent(location.hash.slice(1));
 if(!h){if(st.single){document.body.classList.add('home');lessons.forEach(l=>l.classList.remove('current'));cur=null;$$('.sidebar a').forEach(a=>a.classList.remove('active'));$('#bPrev').disabled=true;$('#bNext').disabled=false}return}
 const el=document.getElementById(h);if(!el)return;const les=el.closest('.main > .lesson');menu(false);
 if(les){const changed=les.id!==cur;setCurrent(les.id,false);
  if(el!==les&&partOf(el)!==null)showPart(les,partOf(el),false);
  else if(el===les&&pendingPart!==null&&les.parts){showPart(les,pendingPart==='last'?les.parts.length-1:pendingPart,false)}
  pendingPart=null;
  requestAnimationFrame(()=>{if(el!==les)el.scrollIntoView(changed?{behavior:'instant'}:undefined);else if(changed)window.scrollTo({top:0,behavior:'instant'})})}}
window.addEventListener('hashchange',route);route();
const go=d=>{const l=cur&&document.getElementById(cur);
 if(l&&l.parts){const i=+l.dataset.part+d;if(i>=0&&i<l.parts.length){if(d>0)markRead(l,i-1);showPart(l,i,true);return}if(d>0)markRead(l,l.parts.length-1)}
 const k=ids.indexOf(cur)+d;if(ids[k]){pendingPart=d>0?0:'last';location.hash=ids[k]}};
$('#bPrev').onclick=()=>go(-1);$('#bNext').onclick=()=>go(1);
// resume (lesson + position)
let posT;addEventListener('scroll',()=>{clearTimeout(posT);posT=setTimeout(()=>{if(cur&&!document.body.classList.contains('home')){st.pos[cur]=Math.round(scrollY);save()}},400)},{passive:true});
if(!st.last){$('#resume').innerHTML=`<div class="resume"><span>ابدأ بتجهيز أدواتك، ثم الدرس الأول.</span><a href="#${ids[0]}">ابدأ الدورة</a></div>`}
else if(!location.hash){$('#resume').innerHTML=`<div class="resume"><span>تابع من حيث توقفت: <b></b></span><a href="#${st.last}" id="resumeGo">متابعة</a></div>`;$('#resume b').textContent=(m=>m?'الدرس '+m[1]+': '+m[2]:title(st.last))(title(st.last).match(/^(\d+[^\s.]*)\.\s*(.*)/));
 $('#resumeGo').onclick=e=>{e.preventDefault();const y=st.pos[st.last]||0;location.hash=st.last;setTimeout(()=>scrollTo({top:y,behavior:'instant'}),60)}}
// reading bar + active in full-page mode
let tick=false;addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;
 const d=document.documentElement,p=d.scrollTop/(d.scrollHeight-d.clientHeight||1);$('#readFill').style.width=(p*100)+'%';
 if(!st.single){const y=innerHeight*.3;const l=lessons.find(l=>{const r=l.getBoundingClientRect();return r.top<=y&&r.bottom>y});if(l&&l.id!==cur)setCurrent(l.id)}})},{passive:true});
// install as an app (Android): the browser's own prompt when it offers one, otherwise short steps
{const box=$('#install');let evt=null;
 const app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 const android=/Android/i.test(navigator.userAgent);
 const draw=()=>{if(!box)return;if(app()||st.instHide||(!evt&&!android)){box.innerHTML='';return}
  box.innerHTML=`<div class="install"><div><b>ثبّت الدورة كتطبيق</b><small>${evt?'أيقونة على الشاشة الرئيسية، تفتح بملء الشاشة وتعمل دون اتصال.':'من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}</small></div>${evt?'<button class="inst-go">تثبيت</button>':''}<button class="inst-x" aria-label="إخفاء">✕</button></div>`;
  box.querySelector('.inst-go')?.addEventListener('click',async()=>{const e=evt;evt=null;e.prompt();const r=await e.userChoice.catch(()=>null);if(r&&r.outcome==='accepted'){st.instHide=1;save()}draw()});
  box.querySelector('.inst-x').onclick=()=>{st.instHide=1;save();draw()}};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();evt=e;draw()});
 addEventListener('appinstalled',()=>{st.instHide=1;save();draw();toast('ثُبّتت الدورة على هاتفك')});
 draw()}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
 navigator.serviceWorker.register('sw.js').then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
 // a new version of the course was installed in the background: offer to open it
 navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type!=='updated'||$('#updBar'))return;
  const bar=document.createElement('div');bar.id='updBar';bar.className='upd-bar';bar.setAttribute('role','status');
  bar.innerHTML='<span>نسخة جديدة من الدورة جاهزة.</span><button type="button" class="upd-go">تحديث الآن</button><button type="button" class="upd-x" aria-label="لاحقًا">✕</button>';
  bar.querySelector('.upd-go').onclick=()=>location.reload();bar.querySelector('.upd-x').onclick=()=>bar.remove();document.body.append(bar)});
}
// flashcards: glossary terms with spaced repetition (Leitner boxes)
st.fc=st.fc||{};
const FC_DAYS=[0,1,3,7,16,35],DAY=864e5,terms=Object.keys(GL);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fcStats=()=>{const now=Date.now();return{all:terms.length,m:terms.filter(k=>st.fc[k]?.b>=3).length,due:terms.filter(k=>st.fc[k]&&st.fc[k].due<=now).length,nw:terms.filter(k=>!st.fc[k]).length}};
function renderPractice(){const e=$('#practice');if(!e||!terms.length)return;const s=fcStats();
 e.innerHTML=`<a class="practice" href="#cards"><b>بطاقات المصطلحات</b><small>${s.due?s.due+' بطاقة مستحقة اليوم':s.m+' من '+s.all+' متقنة'}</small><span>تدرّب ←</span></a>`}
const fcBox=$('#fc');
if(fcBox&&terms.length){let q=[],i=0,ok=0,seen=0,again=new Set();
 const stat=s=>`<p class="fc-stat"><span>مستحقة اليوم <b>${s.due}</b></span><span>جديدة <b>${s.nw}</b></span><span>متقنة <b>${s.m}</b></span></p>`;
 const intro=()=>{const s=fcStats();
  fcBox.innerHTML=`<div class="qz-head"><b>بطاقات المصطلحات</b><span>${s.m} من ${s.all} متقنة</span></div>
  <p class="qz-sub">ترى المصطلح، تتذكر معناه، ثم تقلب البطاقة. ما تعرفه يعود بعد أيام، وما لا تعرفه يعود قريبًا.</p>${stat(s)}
  <button class="qz-btn qz-main">${s.due+s.nw?'ابدأ جلسة (حتى 10 بطاقات)':'لا شيء مستحق: راجع 10 عشوائية'}</button>`;
  fcBox.querySelector('.qz-main').onclick=start};
 const start=()=>{const now=Date.now();q=[...shuf(terms.filter(k=>st.fc[k]&&st.fc[k].due<=now)),...shuf(terms.filter(k=>!st.fc[k]))].slice(0,10);
  if(!q.length)q=shuf(terms).slice(0,10);i=0;ok=0;seen=q.length;again=new Set();show()};
 const show=()=>{const k=q[i];
  fcBox.innerHTML=`<div class="qz-head"><b>بطاقات المصطلحات</b><span>${Math.min(i+1,seen)} من ${seen}${i>=seen?' · إعادة':''}</span></div>
  <button class="fc-card"><span class="fc-term" dir="ltr"></span><span class="fc-hint">ما معناه؟ اضغط لقلب البطاقة</span></button><div class="fc-act"></div>`;
  fcBox.querySelector('.fc-term').textContent=k;const card=fcBox.querySelector('.fc-card');
  card.onclick=()=>{if(card.classList.contains('flip'))return;card.classList.add('flip');
   card.innerHTML=`<span class="fc-term fc-small" dir="ltr"></span><span class="fc-def">${GL[k]}</span>`;card.querySelector('.fc-term').textContent=k;
   const act=fcBox.querySelector('.fc-act');act.innerHTML=`<div class="qz-row"><button class="qz-btn qz-yes">عرفتها</button><button class="qz-btn qz-no">لم أعرفها</button></div>`;
   act.querySelector('.qz-yes').onclick=()=>grade(k,true);act.querySelector('.qz-no').onclick=()=>grade(k,false)};
  if(fcBox.getBoundingClientRect().top<60)fcBox.scrollIntoView({block:'start',behavior:'instant'})};
 const grade=(k,good)=>{const c=st.fc[k]||{b:0};const first=i<seen;
  if(good){if(first){c.b=Math.min(c.b+1,FC_DAYS.length-1);ok++}}
  else{c.b=0;if(!again.has(k)){again.add(k);q.push(k)}}
  c.due=Date.now()+FC_DAYS[c.b]*DAY;st.fc[k]=c;save();i++;i<q.length?show():end()};
 const end=()=>{const s=fcStats();
  fcBox.innerHTML=`<div class="qz-head"><b>انتهت الجلسة</b></div><p class="qz-score">${ok} من ${seen}</p>
  <p class="qz-sub">${again.size?'البطاقات التي لم تعرفها ستعود في الجلسة القادمة.':'ممتاز! ستعود هذه البطاقات بعد أيام.'}</p>${stat(s)}
  <div class="qz-row"><button class="qz-btn qz-main">جلسة أخرى</button><a class="qz-btn qz-again" href="#glossary">القاموس كاملًا</a></div>`;
  fcBox.querySelector('.qz-main').onclick=start;renderPractice()};
 intro()}
renderPractice();addEventListener('hashchange',renderPractice);
// interactive quizzes: one question at a time, built from each lesson's <ol class="quiz">
// - <li data-choices="A|B|C" data-answer="1"> : multiple choice, instant feedback
// - otherwise, with answers in the next <details class="details">: think, reveal, self-mark
// - otherwise (no answers): checklist with yes / not yet
st.quiz=st.quiz||{};
// a quiz's saved score is keyed by its lesson and its place in that lesson (older keys used the place on the whole page)
if(!st.ids3){for(const k of Object.keys(st.quiz)){const m=/^(.*)-(\d+)$/.exec(k);if(m&&ids.includes(m[1])){if(!st.quiz[m[1]])st.quiz[m[1]]=st.quiz[k];delete st.quiz[k]}}st.ids3=1;save()}
$$('.main > .lesson ol.quiz').forEach(ol=>{
 const l=ol.closest('.lesson');const qn=[...l.querySelectorAll('ol.quiz')].indexOf(ol);const key=l.id+(qn?'-q'+qn:'');
 let det=ol.nextElementSibling;if(!(det&&det.matches('details.details')))det=null;
 const ans=det?[...det.querySelectorAll('ol > li')].map(x=>x.innerHTML):[];
 const Q=[...ol.children].map((li,i)=>({q:li.innerHTML,a:ans[i]||'',
  ch:li.dataset.choices?li.dataset.choices.split('|').map(s=>s.trim()):null,ok:+li.dataset.answer}));
 if(!Q.length)return;
 const mode=Q.every(x=>x.ch)?'mcq':ans.length?'self':'check';
 ol.classList.add('qz-src');det?.classList.add('qz-src');
 const box=document.createElement('div');box.className='qz';ol.before(box);
 let order=[],pos=0,res={},runFull=false;const pick=+ol.dataset.pick||0;
 const dots=()=>`<div class="qz-dots">${order.map((k,i)=>`<i class="${res[k]===true?'y':res[k]===false?'n':i===pos?'c':''}"></i>`).join('')}</div>`;
 const head=()=>`<div class="qz-head"><b>${mode==='check'?'راجع نفسك':'اختبر نفسك'}</b><span>${pos+1} من ${order.length}</span></div>`+dots();
 function start(only){if(only)order=only;else{order=Q.map((_,i)=>i);if(pick&&pick<order.length){for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}order=order.slice(0,pick)}}runFull=!only;pos=0;res={};show()}
 function intro(){const last=st.quiz[key];
  box.innerHTML=`<div class="qz-head"><b>${mode==='check'?'راجع نفسك':'اختبر نفسك'}</b><span>${pick&&pick<Q.length?pick:Q.length} أسئلة</span></div>
  <p class="qz-sub">${pick&&pick<Q.length?'في كل محاولة '+pick+' أسئلة عشوائية من '+Q.length+' سؤالًا في دروس هذه المرحلة. ':''}${mode==='mcq'?'اختر الإجابة، وستعرف فورًا إن كانت صحيحة.':mode==='self'?'فكّر في الإجابة أولًا، ثم اكشفها وقيّم نفسك.':'أجب بصدق: هل تستطيع ذلك الآن؟'}</p>
  ${last?`<p class="qz-last">آخر نتيجة: ${last.s} من ${last.t}</p>`:''}
  <button class="qz-btn qz-main">${last?'أعد الاختبار':'ابدأ'}</button>`;
  box.querySelector('.qz-main').onclick=()=>start()}
 function next(){pos++;pos<order.length?show():end()}
 function show(){const k=order[pos],x=Q[k];
  box.innerHTML=head()+`<div class="qz-q">${x.q}</div><div class="qz-body"></div>`;
  const body=box.querySelector('.qz-body');
  if(mode==='mcq'){
   body.innerHTML=`<div class="qz-ch">${x.ch.map((c,i)=>`<button class="qz-opt" data-i="${i}"></button>`).join('')}</div><div class="qz-fb"></div>`;
   const P=x.ch.map((_,i)=>i);for(let i=P.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[P[i],P[j]]=[P[j],P[i]]}
   body.querySelectorAll('.qz-opt').forEach((b,i)=>{b.textContent=x.ch[P[i]];b.dataset.i=P[i];b.onclick=()=>{
    const good=P[i]===x.ok;res[k]=good;body.querySelectorAll('.qz-opt').forEach((o,j)=>{o.disabled=true;if(P[j]===x.ok)o.classList.add('ok');else if(j===i)o.classList.add('bad')});
    body.querySelector('.qz-fb').innerHTML=`<p class="${good?'qz-good':'qz-bad'}">${good?'إجابة صحيحة':'ليست هذه'}</p>${x.a&&!good?`<div class="qz-a">${x.a}</div>`:''}<button class="qz-btn qz-main">${pos<order.length-1?'السؤال التالي':'النتيجة'}</button>`;
    box.querySelector('.qz-dots').outerHTML=dots();
    body.querySelector('.qz-main').onclick=next;body.querySelector('.qz-main').focus()}})}
  else if(mode==='self'){
   body.innerHTML=`<button class="qz-btn qz-main">أظهر الإجابة</button>`;
   body.querySelector('.qz-main').onclick=()=>{
    body.innerHTML=`<div class="qz-a">${x.a}</div><p class="qz-sub">هل كانت إجابتك قريبة من هذه؟</p><div class="qz-row"><button class="qz-btn qz-yes">عرفتها</button><button class="qz-btn qz-no">لم أعرفها</button></div>`;
    body.querySelector('.qz-yes').onclick=()=>{res[k]=true;next()};body.querySelector('.qz-no').onclick=()=>{res[k]=false;next()}}}
  else{
   body.innerHTML=`<div class="qz-row"><button class="qz-btn qz-yes">نعم</button><button class="qz-btn qz-no">ليس بعد</button></div>`;
   body.querySelector('.qz-yes').onclick=()=>{res[k]=true;next()};body.querySelector('.qz-no').onclick=()=>{res[k]=false;next()}}
  if(box.getBoundingClientRect().top<60)box.scrollIntoView({block:'start',behavior:'instant'})}
 function end(){const miss=order.filter(k=>!res[k]);const s=order.length-miss.length,t=order.length,full=runFull;
  if(full){st.quiz[key]={s,t};save()}
  const btnDone=l.querySelector('.done-btn');const canDone=btnDone&&!st.done[l.id]&&full&&s>=Math.ceil(t*.7);
  box.innerHTML=`<div class="qz-head"><b>النتيجة</b></div>
  <p class="qz-score">${s} من ${t}</p>
  <p class="qz-sub">${miss.length===0?(mode==='check'?'أنت جاهز.':'ممتاز! أتقنت هذا الدرس.'):mode==='check'?'راجع الدروس المرتبطة بما لم تُتقنه بعد.':'راجع الأقسام المرتبطة بالأسئلة التي لم تعرفها، ثم أعدها.'}</p>
  ${miss.length?`<div class="qz-miss">${miss.map(k=>`<div>${Q[k].q}</div>`).join('')}</div>`:''}
  <div class="qz-row">${miss.length?`<button class="qz-btn qz-main qz-retry">أعد ما لم تعرفه (${miss.length})</button>`:''}<button class="qz-btn qz-again">${pick&&pick<Q.length?'أسئلة جديدة':'أعد الاختبار كاملًا'}</button></div>
  ${canDone?`<button class="qz-btn qz-yes qz-done">علّم الدرس كمُنتهٍ</button>`:''}`;
  box.querySelector('.qz-retry')?.addEventListener('click',()=>start(miss));
  box.querySelector('.qz-again').onclick=()=>start();
  box.querySelector('.qz-done')?.addEventListener('click',e=>{btnDone.click();e.target.remove()});
  if(box.getBoundingClientRect().top<0)box.scrollIntoView({block:'start',behavior:'instant'})}
 intro();
});
// swipe between lessons (RTL: swipe left = next)
let sx=0,sy=0;document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{if(!st.single||document.body.classList.contains('menu-open')||e.target.closest('pre,table,.flow,.qz,textarea'))return;
 const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>90&&Math.abs(dy)<40)go(dx>0?1:-1)},{passive:true});
})();
