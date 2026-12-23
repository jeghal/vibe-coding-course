(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='vibe-course-v4',st=Object.assign({done:{},last:null,pos:{},fs:17,dark:matchMedia('(prefers-color-scheme: dark)').matches,single:true},(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(_){return {}}})());
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(_){}};
const lessons=$$('.main > .lesson');const ids=lessons.map(l=>l.id);
const countable=ids.filter(i=>/^lesson-\d+$/.test(i));
const title=id=>{const a=$(`.sidebar a[data-id="${id}"]`);return a?a.textContent:id};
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
 for(const c of l.children){if(c.tagName==='H2'){push();sec={id:c.id,h:c.textContent,t:'',l:l.id}}else if(!c.matches('.lesson-meta,.ltoc,.done-box,.lesson-nav'))sec.t+=' '+c.textContent}push();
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
 meta.innerHTML=`<span>⏱ ~${Math.max(1,Math.round(words/130))} دقيقة قراءة</span><span>${h2s.length} قسمًا</span>`;
 h1.after(meta);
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
let cur=null;
function setCurrent(id,scroll){
 if(!ids.includes(id))return;cur=id;st.last=id;save();
 lessons.forEach(l=>l.classList.toggle('current',l.id===id));document.body.classList.remove('home');
 $$('.sidebar a').forEach(a=>a.classList.toggle('active',a.dataset.id===id));
 const k=ids.indexOf(id);$('#bPrev').disabled=k<=0;$('#bNext').disabled=k>=ids.length-1;
 $('#bPrev').title=k>0?title(ids[k-1]):'';$('#bNext').title=k<ids.length-1?title(ids[k+1]):'';
 if(scroll&&st.single)window.scrollTo({top:0,behavior:'instant'})}
function route(){const h=decodeURIComponent(location.hash.slice(1));
 if(!h){if(st.single){document.body.classList.add('home');lessons.forEach(l=>l.classList.remove('current'));cur=null;$$('.sidebar a').forEach(a=>a.classList.remove('active'));$('#bPrev').disabled=true;$('#bNext').disabled=false}return}
 const el=document.getElementById(h);if(!el)return;const les=el.closest('.main > .lesson');menu(false);
 if(les){const changed=les.id!==cur;setCurrent(les.id,false);requestAnimationFrame(()=>{if(el!==les)el.scrollIntoView(changed?{behavior:'instant'}:undefined);else if(changed)window.scrollTo({top:0,behavior:'instant'})})}}
window.addEventListener('hashchange',route);route();
const go=d=>{const k=ids.indexOf(cur)+d;if(ids[k])location.hash=ids[k]};
$('#bPrev').onclick=()=>go(-1);$('#bNext').onclick=()=>go(1);
// resume (lesson + position)
let posT;addEventListener('scroll',()=>{clearTimeout(posT);posT=setTimeout(()=>{if(cur&&!document.body.classList.contains('home')){st.pos[cur]=Math.round(scrollY);save()}},400)},{passive:true});
if(!st.last){$('#resume').innerHTML=`<div class="resume"><span>ابدأ بتجهيز أدواتك، ثم الدرس الأول.</span><a href="#${ids[0]}">ابدأ الدورة</a></div>`}
else if(!location.hash){$('#resume').innerHTML=`<div class="resume"><span>تابع من حيث توقفت: <b></b></span><a href="#${st.last}" id="resumeGo">متابعة</a></div>`;$('#resume b').textContent=(m=>m?'الدرس '+m[1]+': '+m[2]:title(st.last))(title(st.last).match(/^(\d+)\.\s*(.*)/));
 $('#resumeGo').onclick=e=>{e.preventDefault();const y=st.pos[st.last]||0;location.hash=st.last;setTimeout(()=>scrollTo({top:y,behavior:'instant'}),60)}}
// reading bar + active in full-page mode
let tick=false;addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;
 const d=document.documentElement,p=d.scrollTop/(d.scrollHeight-d.clientHeight||1);$('#readFill').style.width=(p*100)+'%';
 if(!st.single){const y=innerHeight*.3;const l=lessons.find(l=>{const r=l.getBoundingClientRect();return r.top<=y&&r.bottom>y});if(l&&l.id!==cur)setCurrent(l.id)}})},{passive:true});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
// swipe between lessons (RTL: swipe left = next)
let sx=0,sy=0;document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{if(!st.single||document.body.classList.contains('menu-open')||e.target.closest('pre,table,.flow'))return;
 const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>90&&Math.abs(dy)<40)go(dx>0?1:-1)},{passive:true});
})();
