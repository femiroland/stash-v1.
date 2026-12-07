(()=>{
const C=STASH_CONFIG,$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PAL=['#00C781','#F5F5F5','#B0B0B0','#858585','#5C5C5C','#3D3D3D'];
const uid=()=>Math.random().toString(36).slice(2,9);
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const age=t=>Math.round((today()-new Date(t.date+'T00:00:00'))/864e5);
const mkRng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

/* ---------- data ---------- */
function seed(){const r=mkRng(42),t=[],add=(o,desc,cat,amt)=>{const d=today();d.setDate(d.getDate()-o);t.push({id:uid(),date:iso(d),desc,cat,amt})};
const names={Food:'Grocery run',Transport:'Rideshare',Leisure:'Streaming & events',Health:'Pharmacy',Shopping:'Online order'},ks=Object.keys(names);
for(let m=0;m<6;m++){const b=m*30;add(b+2,'Salary — Northwind Co.','Salary',6800);add(b+4,'Rent','Housing',-1850);add(b+11,'Dividend payout','Investing',142);
for(let i=0;i<9;i++){const c=ks[i%5];add(b+3+i*3,names[c],c,-Math.round(18+r()*140))}}return t}
const def=()=>({tx:seed(),w:[...C.WATCH],b:{Housing:1850,Food:600,Transport:250,Leisure:300,Health:150,Shopping:350},p:{cur:'USD',theme:'dark',name:'Alex Morgan'}});
const load=()=>{try{const s=JSON.parse(localStorage.getItem(C.KEY));return s&&s.tx&&s.p?s:def()}catch{return def()}};
const save=()=>{try{localStorage.setItem(C.KEY,JSON.stringify(S))}catch{}};
let S=load();
const H=C.HOLD.map(([t,n,c,q,k,p,d])=>({t,n,c,q,k,p,d,v:q*p,cost:q*k}));
const PV=H.reduce((a,h)=>a+h.v,0),COST=H.reduce((a,h)=>a+h.cost,0),CASH=H.filter(h=>h.c==='Cash').reduce((a,h)=>a+h.v,0),INV=PV-CASH;
const DAY=H.reduce((a,h)=>a+h.v*h.d/100,0),NW=PV+C.OTHER-C.LIAB;
const SER=(()=>{const n=730,a=Array(n+1),r=mkRng(7);a[n]=NW;for(let i=n;i>0;i--)a[i-1]=a[i]/(1+.0006+(r()-.5)*.01);const d=today();return a.map((v,i)=>{const x=new Date(d);x.setDate(x.getDate()-(n-i));return{d:x,v}})})();
const per=(a,b)=>S.tx.filter(t=>age(t)>=a&&age(t)<b),sum=(l,f)=>l.reduce((x,t)=>x+f(t),0);
const inc=l=>sum(l,t=>t.amt>0?t.amt:0),exp=l=>sum(l,t=>t.amt<0?-t.amt:0);
const spc=d=>{const o={};per(0,d).forEach(t=>{if(t.amt<0)o[t.cat]=(o[t.cat]||0)-t.amt});return o};
const alloc=()=>{const o={};H.forEach(h=>o[h.c]=(o[h.c]||0)+h.v);o['Other assets']=C.OTHER;return[Object.keys(o),Object.values(o)]};

/* ---------- format ---------- */
const nf=(v,o)=>{const c=S.p.cur,m=C.CUR[c];return new Intl.NumberFormat(m.l,{style:'currency',currency:c,...o}).format(v*m.r)};
const fmt=v=>nf(v,{maximumFractionDigits:Math.abs(v*C.CUR[S.p.cur].r)<100?2:0}),fmtc=v=>nf(v,{notation:'compact',maximumFractionDigits:1});
const pc=v=>`<span class="${v>=0?'up':'dn'}">${v>=0?'+':'−'}${Math.abs(v).toFixed(2)}%</span>`;
const st=(l,v,s='')=>`<div class="card"><p class="lb">${l}</p><p class="v">${v}</p><p class="lb">${s}</p></div>`;
const head=(t,s,x='')=>`<div class="hd"><div><h2>${t}</h2><p class="mu">${s}</p></div>${x}</div>`;
const byDate=(a,b)=>b.date.localeCompare(a.date);

/* ---------- state ---------- */
let view='overview',range='1M',charts=[];
const F={q:'',sort:'value',cat:'All',tq:'',tk:'all',tp:'all'};

/* ---------- charts ---------- */
function mk(id,type,labels,data,o={}){const el=document.getElementById(id);if(!el)return;const cs=getComputedStyle(document.body),g=k=>cs.getPropertyValue(k).trim(),pie=type==='doughnut',f=o.f||fmt,fc=o.f||fmtc;
const ds=o.ds||[{data,borderColor:g('--ac'),backgroundColor:pie?PAL:g('--ac'),borderWidth:pie?0:2,pointRadius:0,tension:.3,borderRadius:2}];
charts.push(new Chart(el,{type,data:{labels,datasets:ds},options:{responsive:true,maintainAspectRatio:false,cutout:'72%',interaction:{intersect:false,mode:'index'},
plugins:{legend:{display:pie||!!o.ds,position:'bottom',labels:{color:g('--mu'),boxWidth:8}},tooltip:{callbacks:{label:c=>(c.dataset.label?c.dataset.label+': ':pie?c.label+': ':'')+f(c.parsed.y??c.parsed)}}},
scales:pie?{}:{x:{ticks:{color:g('--mu'),maxTicksLimit:6},grid:{display:false},border:{color:g('--bd')}},y:{ticks:{color:g('--mu'),callback:fc},grid:{color:g('--bd')},border:{display:false}}}}}))}
const lab=(s,n)=>s.map(p=>p.d.toLocaleDateString('en',n>180?{month:'short',year:'2-digit'}:{month:'short',day:'numeric'}));
const months=()=>[5,4,3,2,1,0].map(i=>{const l=per(i*30,i*30+30),d=today();d.setDate(d.getDate()-i*30);return{m:d.toLocaleDateString('en',{month:'short'}),i:inc(l),e:exp(l)}});

/* ---------- tables ---------- */
const rows=(l,act)=>l.length?`<table class="t"><thead><tr><th>Date<th>Description<th>Category<th class="r">Amount${act?'<th><span class="sr">Actions</span>':''}</thead><tbody>${l.map(t=>`<tr><td data-l="Date">${t.date}<td data-l="Description">${esc(t.desc)}<td data-l="Category">${esc(t.cat)}<td data-l="Amount" class="r ${t.amt>0?'up':''}">${t.amt>0?'+':'−'}${fmt(Math.abs(t.amt))}${act?`<td class="ac"><button class="lk" data-a="edit" data-v="${t.id}">Edit</button><button class="lk" data-a="del" data-v="${t.id}">Delete</button>`:''}`).join('')}</tbody></table>`:'<p class="empty">No transactions match. Add one to get started.</p>';
const rb=()=>`<div class="rg" role="group" aria-label="Date range">${Object.keys(C.RANGES).map(k=>`<button data-a="range" data-v="${k}" aria-pressed="${k===range}">${k}</button>`).join('')}</div>`;
const opts=(a,v)=>a.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('');

const LST={
portfolio(){let l=H.filter(h=>(F.cat==='All'||h.c===F.cat)&&(h.t+h.n).toLowerCase().includes(F.q.toLowerCase()));
const k={value:h=>-h.v,day:h=>-h.d,ret:h=>-(h.p-h.k)/h.k,name:h=>h.n};l.sort((a,b)=>k[F.sort](a)>k[F.sort](b)?1:-1);
return l.length?`<table class="t"><thead><tr><th>Asset<th>Category<th class="r">Price<th class="r">Value<th class="r">Day<th class="r">Return</thead><tbody>${l.map(h=>`<tr><td data-l="Asset"><b>${h.t}</b> <span class="mu">${h.n}</span><td data-l="Category">${h.c}<td data-l="Price" class="r">${fmt(h.p)}<td data-l="Value" class="r">${fmt(h.v)}<td data-l="Day" class="r">${pc(h.d)}<td data-l="Return" class="r">${h.c==='Cash'?'—':pc((h.p-h.k)/h.k*100)}`).join('')}</tbody></table>`:'<p class="empty">No holdings match your search.</p>'},
transactions(){const l=S.tx.filter(t=>(t.desc+t.cat).toLowerCase().includes(F.tq.toLowerCase())&&(F.tk==='all'||(F.tk==='income')===(t.amt>0))&&(F.tp==='all'||age(t)<+F.tp)).sort(byDate);return rows(l,1)},
watchlist(){const l=S.w.map(t=>C.MARKET.find(m=>m[0]===t)).filter(Boolean);
return l.length?`<table class="t"><thead><tr><th>Asset<th>Category<th class="r">Price<th class="r">Change<th><span class="sr">Remove</span></thead><tbody>${l.map(([t,n,c,p,d])=>`<tr><td data-l="Asset"><b>${t}</b> <span class="mu">${n}</span><td data-l="Category">${c}<td data-l="Price" class="r">${fmt(p)}<td data-l="Change" class="r">${pc(d)}<td class="ac"><button class="lk" data-a="wrm" data-v="${t}" aria-label="Remove ${t} from watchlist">Remove</button>`).join('')}</tbody></table>`:'<p class="empty">Your watchlist is empty. Add an asset above.</p>'}};

/* ---------- views ---------- */
const V={
home(){return `<div class="lpn"><span class="wm" style="padding:0">STASH</span><a class="btn" href="#overview">Open dashboard</a></div>
<section class="hero"><h1>Money, with intention.</h1><p>STASH is a front-end personal finance dashboard. It brings net worth, investments, spending and budgets into one calm view, so you can see where your money stands and where it is going.</p><a class="btn pri" href="#overview">Open the dashboard</a></section>
<section class="ft"><div class="card"><h3>Track</h3><p>Net worth, assets, investments, income and expenses, from one week to all time.</p></div><div class="card"><h3>Understand</h3><p>Portfolio holdings, allocation and analytics charts that show what changed and why.</p></div><div class="card"><h3>Manage</h3><p>Add and edit transactions, follow a watchlist and set a budget for each category.</p></div></section>
<section class="card"><h3>Front end only</h3><p>STASH runs entirely in your browser. It has no backend, no sign-in and no bank or brokerage connection. Every figure is simulated demo data, and anything you add is saved only in this browser's LocalStorage.</p></section>`+foot},
overview(){const n=C.RANGES[range],a=SER[SER.length-1-n].v,m=per(0,30),i=inc(m),e=exp(m),top=Object.entries(spc(30)).sort((x,y)=>y[1]-x[1])[0];
return head('Overview',`Welcome back, ${esc(S.p.name.split(' ')[0])}`)+`<section class="card" aria-label="Net worth"><p class="lb">Total net worth</p><div class="big">${fmt(NW)}</div><p>${pc((NW-a)/a*100)} <span class="mu">${fmt(NW-a)} over ${range}</span></p>${rb()}<div class="ch"><canvas id="c0" role="img" aria-label="Net worth over ${range}"></canvas></div></section>
<section class="g4">${st('Total assets',fmt(PV+C.OTHER))}${st('Total investments',fmt(INV))}${st('Monthly income',fmt(i),'Last 30 days')}${st('Monthly expenses',fmt(e),'Last 30 days')}</section>
<div class="g2"><section class="card"><h3>Portfolio allocation</h3><div class="ch s"><canvas id="c1" role="img" aria-label="Allocation"></canvas></div></section>
<section class="card"><h3>Financial activity, last 30 days</h3><dl><dt>Net saved<dd class="${i>=e?'up':'dn'}">${fmt(i-e)}<dt>Savings rate<dd>${i?Math.round((i-e)/i*100):0}%<dt>Transactions<dd>${m.length}<dt>Largest category<dd>${top?esc(top[0]):'—'}<dt>Liabilities<dd>${fmt(C.LIAB)}</dl></section></div>
<section class="card"><h3>Recent transactions</h3>${rows([...S.tx].sort(byDate).slice(0,5))}</section>`},
portfolio(){return head('Portfolio','Simulated holdings')+`<section class="g4">${st('Portfolio value',fmt(PV))}${st('Total returns',fmt(PV-COST),pc((PV-COST)/COST*100))}${st('Today',fmt(DAY),pc(DAY/PV*100))}${st('Holdings',H.length,'Stocks, ETFs, crypto, cash')}</section>
<div class="g2w"><section class="card"><div class="bar"><input data-f="q" type="search" placeholder="Search holdings" aria-label="Search holdings" value="${esc(F.q)}"><select data-f="sort" aria-label="Sort"><option value="value">Sort: value</option><option value="day">Sort: day change</option><option value="ret">Sort: return</option><option value="name">Sort: name</option></select><select data-f="cat" aria-label="Filter by category">${opts(['All','Stocks','ETFs','Crypto','Cash'],F.cat)}</select></div><div id="lst">${LST.portfolio()}</div></section>
<section class="card"><h3>Asset allocation</h3><div class="ch s"><canvas id="c1" role="img" aria-label="Allocation"></canvas></div></section></div>`},
analytics(){return head('Analytics','Based on simulated data')+`<div class="g2"><section class="card"><h3>Income vs expenses</h3><div class="ch"><canvas id="c0"></canvas></div></section><section class="card"><h3>Monthly spending trend</h3><div class="ch"><canvas id="c1"></canvas></div></section>
<section class="card"><h3>Spending categories, 90 days</h3><div class="ch"><canvas id="c2"></canvas></div></section><section class="card"><h3>Net worth progression, 1Y</h3><div class="ch"><canvas id="c3"></canvas></div></section>
<section class="card"><h3>Investment performance, return by holding</h3><div class="ch"><canvas id="c4"></canvas></div></section><section class="card"><h3>Asset allocation</h3><div class="ch"><canvas id="c5"></canvas></div></section></div>`},
transactions(){return head('Transactions','Add, edit and delete entries',`<button class="btn pri" data-a="add">Add transaction</button>`)+`<section class="card"><div class="bar"><input data-f="tq" type="search" placeholder="Search description or category" aria-label="Search transactions" value="${esc(F.tq)}"><select data-f="tk" aria-label="Type"><option value="all">All types</option><option value="income"${F.tk==='income'?' selected':''}>Income</option><option value="expense"${F.tk==='expense'?' selected':''}>Expenses</option></select><select data-f="tp" aria-label="Date range">${[['all','All time'],['30','Last 30 days'],['90','Last 90 days']].map(([v,l])=>`<option value="${v}"${F.tp===v?' selected':''}>${l}</option>`).join('')}</select></div><div id="lst">${LST.transactions()}</div></section>`},
watchlist(){const av=C.MARKET.filter(m=>!S.w.includes(m[0]));return head('Watchlist','Simulated market data')+`<section class="card"><form id="wf" class="bar"><select name="t" aria-label="Asset to add" ${av.length?'':'disabled'}>${av.map(m=>`<option value="${m[0]}">${m[0]} — ${m[1]}</option>`).join('')||'<option>All assets added</option>'}</select><button class="btn pri" ${av.length?'':'disabled'}>Add to watchlist</button></form><div id="lst">${LST.watchlist()}</div></section>`},
budget(){const sp=spc(30),cats=Object.keys(S.b),tot=cats.reduce((a,c)=>a+S.b[c],0),spent=exp(per(0,30));
return head('Budget','Last 30 days')+`<section class="g4">${st('Monthly budget',fmt(tot))}${st('Total spending',fmt(spent))}${st('Remaining',`<span class="${tot>=spent?'':'dn'}">${fmt(tot-spent)}</span>`)}${st('Categories',cats.length)}</section>
<section class="card">${cats.length?cats.map(c=>{const s=sp[c]||0,l=S.b[c],p=l?Math.min(100,s/l*100):100;return`<div class="bl"><label>${esc(c)} <span class="mu">${fmt(s)} of ${fmt(l)}</span><div class="pb"><i class="${s>l?'o':''}" style="width:${p}%"></i></div></label><input type="number" min="0" step="10" value="${l}" data-b="${esc(c)}" aria-label="${esc(c)} monthly limit (USD)"><button class="lk" data-a="bdel" data-v="${esc(c)}" aria-label="Delete ${esc(c)}">Delete</button></div>`}).join(''):'<p class="empty">No budget categories yet. Create one below.</p>'}
<form id="bf" class="bar"><input name="n" placeholder="New category" aria-label="Category name" required maxlength="30"><input name="l" type="number" min="1" placeholder="Monthly limit (USD)" aria-label="Monthly limit" required><button class="btn pri">Add category</button></form></section>`},
settings(){return head('Settings','Preferences are saved in this browser')+`<section class="card"><h3>Profile</h3><label>Display name<input data-s="name" value="${esc(S.p.name)}" maxlength="40"></label></section>
<section class="card"><h3>Display</h3><label>Currency<select data-s="cur">${opts(Object.keys(C.CUR),S.p.cur)}</select></label><label>Theme<select data-s="theme">${opts(['dark','light','system'],S.p.theme)}</select></label><p class="mu">Currency conversion uses fixed demo rates. Budget limits are stored in USD.</p></section>
<section class="card"><h3>Data management</h3><p class="mu" style="margin-bottom:12px">Transactions, watchlist, budget and preferences live in your browser's LocalStorage.</p><button class="btn" data-a="reset">Reset demo data</button></section>
<section class="card"><h3>About</h3><p>STASH 1.0 — Money, with intention.</p><p class="mu">All figures are simulated demo data. STASH is not connected to any bank or brokerage account and does not provide financial advice.</p></section>`}};
const CH={
overview(){const n=C.RANGES[range],s=SER.slice(-n-1);mk('c0','line',lab(s,n),s.map(p=>p.v));const[l,d]=alloc();mk('c1','doughnut',l,d)},
portfolio(){const[l,d]=alloc();mk('c1','doughnut',l,d)},
analytics(){const m=months(),pf=v=>v.toFixed(1)+'%',h=H.filter(x=>x.c!=='Cash'),sp=spc(90),s=SER.slice(-366);
mk('c0','bar',m.map(x=>x.m),0,{ds:[{label:'Income',data:m.map(x=>x.i),backgroundColor:'#00C781',borderRadius:2},{label:'Expenses',data:m.map(x=>x.e),backgroundColor:'#5C5C5C',borderRadius:2}]});
mk('c1','line',m.map(x=>x.m),m.map(x=>x.e));mk('c2','doughnut',Object.keys(sp),Object.values(sp));mk('c3','line',lab(s,365),s.map(p=>p.v));
mk('c4','bar',h.map(x=>x.t),h.map(x=>(x.p-x.k)/x.k*100),{f:pf});const[l,d]=alloc();mk('c5','doughnut',l,d)}};

/* ---------- shell ---------- */
const NAV=[['overview','Overview'],['portfolio','Portfolio'],['analytics','Analytics'],['transactions','Transactions'],['watchlist','Watchlist'],['budget','Budget'],['settings','Settings']];
const link=([k,n])=>`<a href="#${k}" data-nav="${k}">${n}</a>`;
$('#nav').innerHTML=NAV.map(link).join('');
$('#tabs').innerHTML=[0,1,3,5].map(i=>link(NAV[i])).join('')+'<button data-a="more" aria-haspopup="true">More</button>';
$('#more').innerHTML=[2,4,6].map(i=>link(NAV[i])).join('')+'<a href="#home">Home</a>';
const ico={x:'M18.9 2H22l-7.2 8.2L23 22h-6.6l-5.2-6.8L5.2 22H2l7.7-8.8L1.5 2h6.7l4.7 6.2L18.9 2z',li:'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6V21h-4v-5c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z'};
const ext='target="_blank" rel="noopener noreferrer"',X='https://x.com/thefemiroland',LI='https://www.linkedin.com/in/femiroland?utm_source=share_via&utm_content=profile&utm_medium=member_ios';
const foot=`<footer><div>STASH © 2026<br>Developed by <a href="${X}" ${ext} aria-label="Femi Roland on X (opens in new tab)"><u>Femi Roland</u></a>.</div><div class="s"><a href="${X}" ${ext} aria-label="X profile (opens in new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ico.x}"/></svg>X</a><a href="${LI}" ${ext} aria-label="LinkedIn profile (opens in new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ico.li}"/></svg>LinkedIn</a></div></footer>`;
const theme=()=>{const t=S.p.theme;document.documentElement.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t};
function draw(){charts.forEach(c=>c.destroy());charts=[];theme();
const hm=view==='home';document.body.classList.toggle('lp',hm);
$('#main').innerHTML=(hm?'':`<p class="bn" role="note">Simulated demo data. Not connected to any bank or brokerage account.</p>`)+V[view]()+(hm?'':foot);
document.title=hm?'STASH — Money, with intention.':`${NAV.find(n=>n[0]===view)[1]} — STASH`;
document.querySelectorAll('[data-nav]').forEach(a=>a.dataset.nav===view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
try{CH[view]&&CH[view]()}catch(e){console.error(e)}}
const go=()=>{const h=location.hash.slice(1);view=V[h]?h:'home';$('#more').hidden=true;draw();scrollTo(0,0)};

/* ---------- transactions dialog ---------- */
function openTx(id){const t=S.tx.find(x=>x.id===id),f=$('#txf').elements;$('#dt').textContent=t?'Edit transaction':'Add transaction';
f.cat.innerHTML=opts(C.CATS,t?t.cat:'Food');f.tid.value=t?t.id:'';f.desc.value=t?t.desc:'';f.amt.value=t?Math.abs(t.amt):'';f.kind.value=t&&t.amt>0?'in':'out';f.date.value=t?t.date:iso(today());$('#err').textContent='';$('#dlg').showModal()}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t){if(!e.target.closest('#more'))$('#more').hidden=true;return}
const a=t.dataset.a,v=t.dataset.v;
if(a==='range'){range=v;draw()}
else if(a==='add')openTx();else if(a==='edit')openTx(v);else if(a==='close')$('#dlg').close();
else if(a==='del'){if(confirm('Delete this transaction?')){S.tx=S.tx.filter(x=>x.id!==v);save();draw()}}
else if(a==='wrm'){S.w=S.w.filter(x=>x!==v);save();draw()}
else if(a==='bdel'){if(confirm(`Delete the ${v} budget?`)){delete S.b[v];save();draw()}}
else if(a==='more'){e.stopPropagation();$('#more').hidden=!$('#more').hidden}
else if(a==='reset'&&confirm('Reset all data to the demo defaults?')){S=def();save();draw()}});
const flt=e=>{const k=e.target.dataset.f;if(!k)return;F[k]=e.target.value;$('#lst').innerHTML=LST[view]()};
document.addEventListener('input',flt);
document.addEventListener('change',e=>{flt(e);const s=e.target.dataset.s,b=e.target.dataset.b;
if(s){S.p[s]=e.target.value.trim()||S.p[s];save();if(s!=='name')draw()}
if(b){S.b[b]=Math.max(0,+e.target.value||0);save();draw()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=f.elements;
if(f.id==='txf'){const a=Math.abs(parseFloat(d.amt.value)),desc=d.desc.value.trim();
if(!desc||!(a>0)||!d.date.value){$('#err').textContent='Enter a description, an amount above zero and a date.';return}
const o={desc,cat:d.cat.value,date:d.date.value,amt:d.kind.value==='in'?a:-a},t=S.tx.find(x=>x.id===d.tid.value);
t?Object.assign(t,o):S.tx.push({id:uid(),...o});save();$('#dlg').close();draw()}
else if(f.id==='wf'){if(d.t.value&&!S.w.includes(d.t.value)){S.w.push(d.t.value);save();draw()}}
else if(f.id==='bf'){const n=d.n.value.trim();if(n&&!(n in S.b)){S.b[n]=Math.max(1,+d.l.value||0);save();draw()}}});
addEventListener('hashchange',go);
addEventListener('storage',e=>{if(e.key===C.KEY){S=load();draw()}});
save();go();
})();
