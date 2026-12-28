{
const F=window.SND||null; // site fora do Claude: servidor próprio, login com PIN e convite por link (nuvem.js)
const $=i=>document.getElementById(i),H=36e5,D=24*H,VK=Object.keys(VOC),VL=[...VK,'LV'],MAX=20;
const esc=s=>String(s??'').replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),num=n=>String(n).replace('.',','),pl=(n,a,b)=>n+' '+(n===1?a:b);
const hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
const hh=t=>{const d=new Date(t);return d.getHours()+'h'+(d.getMinutes()?p2(d.getMinutes()):'')},dd=t=>cap(fmt(t,{weekday:'short'}))+' '+new Date(t).getDate();
const iso=t=>{const d=new Date(t);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const fmt=(t,o)=>new Date(t).toLocaleDateString('pt-BR',o).replace(/\./g,'');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),dl=t=>fmt(t,{weekday:'long',day:'numeric',month:'long'}).replace('-feira','');
const rnd=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

// ---------- server save: 10:00 em Berlim
const bf=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
const off=t=>{const o={};bf.formatToParts(t).forEach(x=>o[x.type]=+x.value);return Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute,o.second)-Math.floor(t/1e3)*1e3};
const ssU=u=>u-off(u-H);
const ssDay=s=>{const[y,m,d]=s.split('-').map(Number);return ssU(Date.UTC(y,m-1,d,10))};
const lastSS=t=>{const b=new Date(t+off(t)),r=ssU(Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate(),10));return r>t?ssU(Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()-1,10)):r};
const addD=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n,12).getTime())};
const ssH=t=>Math.round((t-lastSS(t))/H*10)/10;
const ssR=c=>{const a=ssH(c.s);return 'SS+'+num(a)+' a SS+'+num(Math.round((a+(c.e-c.s)/H)*10)/10)};
const rel=t=>{const d=Math.round((new Date(iso(t)+'T12:00')-new Date(iso(Date.now())+'T12:00'))/D);return d===0?'hoje':d===1?'amanhã':d===-1?'ontem':d>0?`em ${d} dias`:`há ${-d} dias`};

// ---------- estado
let L=[],MR={},IM={},GU={},db=null,as=null,uid=null,own=false,ced=false,cwr=null,noU=false,idd=false;
let got=false,gotM=false,fail='',RO=false,who='',wk=0,sid='',edit=null,sg={},pend=null,adopt='',undo=null,toT=0,FLR={},want=null,seenL=null,seenR=null,auto=false;
let P={leads:[30,5],snd:true,aw:''},lk='';
try{P={...P,...JSON.parse(localStorage.getItem('claims-avisos')||'{}')}}catch{}
if(!Array.isArray(P.leads))P.leads=[30,5];
try{lk=localStorage.getItem('claims-eu')||''}catch{}
const keep=()=>{try{localStorage.setItem('claims-avisos',JSON.stringify(P))}catch{}};
const myId=()=>uid||lk,me=()=>MR[myId()]||null;
// cargos: ADM cuida das hunts; vice também cuida dos membros; líder faz tudo e dá os cargos
const CG={lider:'Líder',vice:'Vice-líder',adm:'ADM','':'Membro'},CO=['lider','vice','adm',''];
const boss=()=>!RO&&(own||noU||!!me()?.cg),alto=()=>!RO&&(own||noU||me()?.cg==='vice');

// troca o conteúdo só quando muda, e devolve o foco ao mesmo botão
const HT={};
function ht(id,h){const e=$(id);if(HT[id]===h)return;const a=document.activeElement;let k='';
 if(a&&a!==e&&e.contains(a))k=Object.entries(a.dataset).map(([n,v])=>`[data-${n}="${CSS.escape(v)}"]`).join('');
 e.innerHTML=HT[id]=h;if(k)e.querySelector(k)?.focus({preventScroll:true})}

// ---------- leitura dos dados (tudo que vem do banco é conferido aqui)
const DP={EK:1,RP:1,MS:1,ED:1,EM:1,LV:0}; // LV = vaga livre, de qualquer classe
const nv=v=>Object.hasOwn(VOC,v)?v:'';
// guia que o líder montou: só passa o que o site conhece
const gLe=d=>({n:String(d.n||'').slice(0,60),k:Object.fromEntries(VK.map(v=>{const c=d.k?.[v]||{},l=x=>(Array.isArray(x)?x:[]).map(String),o={};if(Array.isArray(c.a))o.a=l(c.a).filter(e=>ELEM[e]).slice(0,5);if(Array.isArray(c.d))o.d=l(c.d).filter(e=>ELEM[e]).slice(0,5);if(Array.isArray(c.i))o.i=l(c.i).map(s=>s.slice(0,48)).slice(0,16);if(c.t)o.t=String(c.t).slice(0,200);return[v,o]}).filter(x=>Object.keys(x[1]).length))});
const nk=s=>String(s??'').replace(/\s+/g,' ').trim().slice(0,30);
const claim=(id,d)=>({code:'',note:'',st:'ok',...d,id,s:+d.s,e:+d.e,hunt:String(d.hunt||''),fe:d.fe===true,xp:d.xp!==false,pt:d.pt&&typeof d.pt==='object'?Object.fromEntries(VL.map(v=>[v,Math.min(MAX,Math.max(0,Math.floor(+d.pt[v])||0))])):{...DP}});
const nms=a=>(Array.isArray(a)?a:[]).map(s=>String(s).slice(0,40)).filter(Boolean).slice(0,4);
function member(id,d){const r={};for(const[k,x]of Object.entries(d.r||{}))if(x&&/^[vtn]$/.test(x.s))r[k]={s:x.s,t:+x.t||0,n:nk(x.n)||nk(d.nick)||'?',v:nv(x.v)||nv(d.voc)||'EK',l:+x.l||0};
 return{id,nick:nk(d.nick)||'?',voc:nv(d.voc)||'EK',lvl:+d.lvl||0,own:d.own===true,cg:d.own===true?'lider':d.cg==='adm'||d.cg==='vice'?d.cg:d.lead===true?'vice':'',man:d.manual===true,raw:d,r,up:(Array.isArray(d.up)?d.up:[]).filter(e=>e&&nv(e.v)&&+e.a>+e.de&&+e.de>0&&+e.t>0).slice(0,6).map(e=>({n:nk(e.n)||nk(d.nick),v:e.v,de:+e.de,a:+e.a,t:+e.t})),mo:(F&&Array.isArray(d.mo)?d.mo:[]).filter(e=>e&&+e.t>0&&+e.l>0).slice(0,12).map(e=>({n:nk(e.n)||nk(d.nick),v:nv(e.v)||nv(d.voc)||'EK',l:+e.l,t:+e.t,e:+e.e||+e.t,q:nms(e.q),p:nms(e.p),x:+e.x||0})),of:OT?Object.fromEntries(Object.entries(d.of||{}).map(([k,o])=>[k,rLe(o)]).filter(x=>x[1])):{},ch:(Array.isArray(d.ch)?d.ch:[]).filter(c=>c&&nv(c.v)&&nk(c.n)).slice(0,6).map(c=>({n:nk(c.n),v:c.v,l:+c.l||0}))}}
const raw=c=>({hunt:c.hunt,code:c.code,s:c.s,e:c.e,st:c.st,note:c.note,m:c.m||'cl',pt:c.pt,...(c.fe?{fe:true}:{}),...(c.xp===false?{xp:false}:{})});
const byT=(a,b)=>a.t-b.t;
// level de agora: o do cadastro vale mais que o do dia em que a pessoa confirmou
const lvA=(m,x)=>(x.n.toLowerCase()===m.nick.toLowerCase()?m.lvl:m.ch.find(c=>c.n.toLowerCase()===x.n.toLowerCase())?.l)||x.l||0;
// quem vai: entra por ordem de confirmação, na vaga da sua classe ou numa vaga livre; depois disso, reserva
function roster(c){const go=[],tv=[],no=[],sl=[],rs=[],lv=[],q=Object.fromEntries(VK.map(v=>[v,[]]));
 for(const m of Object.values(MR)){const r=m.r[c.id];if(r)(r.s==='v'?go:r.s==='t'?tv:no).push({...r,id:m.id,l:lvA(m,r)})}
 go.sort(byT);tv.sort(byT);no.sort(byT);
 for(const x of go)(q[x.v].length<c.pt[x.v]?q[x.v]:lv.length<c.pt.LV?lv:rs).push(x);
 for(const v of VK)for(let i=0;i<c.pt[v];i++)sl.push({v,p:q[v][i]||null});
 for(let i=0;i<c.pt.LV;i++)sl.push({v:'LV',p:lv[i]||null});
 const k=sl.filter(x=>x.p).length;
 return{sl,rs,tv,no,n:sl.length,k,full:sl.length>0&&k===sl.length,miss:sl.filter(x=>!x.p).map(x=>x.v)}}
// fechada: a PT completou ou o líder fechou
const shut=(c,r=roster(c))=>c.fe||r.full;
const seat=(r,v)=>r.sl.some(x=>!x.p&&(x.v===v||x.v==='LV'));
// dividir XP (manual do Tibia): o menor level não pode ter menos de 2/3 do maior.
// a faixa conta quem tem vaga e o líder, a não ser que ele marque "Não vou"; ex = quem está sendo conferido
const xpLo=h=>Math.ceil(h*2/3),xpHi=l=>Math.floor(l*3/2);
function xpF(c,r=roster(c),ex=''){if(c.xp===false||r.n<2)return null;
 const s=r.sl.filter(x=>x.p&&x.p.l>0).map(x=>x.p).sort((a,b)=>b.l-a.l),hi=s[0],lo=s[s.length-1],a=s.filter(x=>x.id!==ex).map(x=>x.l),d=Object.values(MR).find(m=>m.own),o=d?.r[c.id];
 if(d&&d.id!==ex&&o?.s!=='n'&&!s.some(x=>x.id===d.id)){const l=o?lvA(d,o):d.lvl;if(l>0)a.push(l)}
 return{a:a.length?xpLo(Math.max(...a)):1,b:a.length?xpHi(Math.min(...a)):9999,livre:!a.length,ruim:hi&&lo.l<xpLo(hi.l)?`Não divide XP: ${hi.n} (${hi.l}) com ${lo.n} (${lo.l})`:''}}
const cabe=(x,l)=>!x||l>=x.a&&l<=x.b;
// hunts em que ainda cabe a minha classe e que eu não respondi
const livres=()=>{const m=me(),n=Date.now();return m?L.filter(c=>{if(c.e<=n||m.r[c.id])return false;const r=roster(c);return !shut(c,r)&&seat(r,m.voc)&&m.lvl>0&&cabe(xpF(c,r,m.id),m.lvl)}):[]};
// uma lista só de claims, da PT toda; cada hunt tem a sua cor
const PAL=['#0a6fb0','#0c7a62','#a83f7a','#8a5a14','#6a4fc4','#a5482c','#3d6b1f'];
const col=h=>PAL[[...new Set(L.map(c=>c.hunt.toLowerCase()))].indexOf(h.toLowerCase())%PAL.length];
const clash=c=>L.find(o=>o.id!==c.id&&o.s<c.e&&o.e>c.s);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),SRV=!!F;
const base=h=>HUNTS.find(m=>m.re.test(h))||CAT.find(m=>m.re.test(h));
const gk=h=>norm(base(h)?.t||h).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'x';
const mob=h=>base(h)||(GU[gk(h)]?{t:GU[gk(h)].n||h,c:'',p:'',mb:[],own:1,fl:[{n:'',m:{},k:{}}]}:null);
const mobs=m=>[...new Set([...m.fl.flatMap(f=>Object.keys(f.m)),...(m.mb||[])])],mobsF=(m,f)=>{const a=Object.keys(f?.m||{});return a.length?a:f?.mb?.length?f.mb:mobs(m)};

// ---------- pedaços de tela
const key=n=>n.toLowerCase().replace(/[^a-z]/g,''),img=n=>{const k=key(n),i=IM[k];return /^[\w-]{8,64}$/.test(i||'')?(F?'/foto/':'/_blob/')+i:F?.fotos.includes(k)?`img/mobs/${k}.gif`:''};
const ico=v=>`<svg class="ic" aria-hidden="true"><use href="#${v}"/></svg>`;
// ---------- outfit de cada personagem, como no jogo (só no site com servidor). O Tibia não mostra o outfit fora do jogo: a própria pessoa ou o líder escolhe
const OT=(()=>{const R=window.ROUPAS;if(!F||!R)return null;const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_.',cx=s=>[...s].map(c=>A.indexOf(c)),z={},o=R.o.split(';').map(s=>{const[n,...g]=s.split('|'),[m,f]=g.map(x=>{const[i,a,b,l,q]=x.split(',');z[i]={n,k:64/l,a:+a,b:+b,q:cx(q)};return +i});return{n,m,f}}),m=R.m.split(';').map(s=>{const[n,i,q]=s.split('|');return{n,i:+i,q:cx(q)}});return{o,m,z,mn:new Map(m.map(x=>[x.i,x.n])),mq:new Map(m.map(x=>[x.i,x.q]))}})();
const rN=(v,a,b)=>Math.min(b,Math.max(a,Math.floor(+v)||0)),rLe=o=>{const i=rN(o?.i,0,65535);return OT&&i?{i,a:rN(o.a,0,3),c:[0,1,2,3].map(k=>rN(o.c?.[k],0,132)),m:rN(o.m,0,65535)}:null};
// outfit ou montaria mais novos que a lista do site aparecem pelo número, sem aproximar
const rZ=i=>OT.z[i]||{n:'Outfit nº '+i,k:1,a:64,b:64},rMt=i=>OT.mn.get(i)||'montaria nº '+i;
const ofN=n=>{const k=n.toLowerCase();for(const m of Object.values(MR))if(m.of[k])return m.of[k];return null};
// quem pinta com as cores da pessoa é um gerador de fora, em dois endereços; se os dois falharem, vale a foto oficial, nas cores de fábrica
const OH=['https://outfit-images.ots.me/latest/','https://outfit-images-oracle.ots.me/latest/'];let ohi=0;
const rOf=(i,a)=>`https://static.tibia.com/images/charactertrade/outfits/${i}_${a}.gif`,rU=o=>ohi<OH.length?`${OH[ohi]}animoutfit.php?id=${o.i}&addons=${o.a}&head=${o.c[0]}&body=${o.c[1]}&legs=${o.c[2]}&feet=${o.c[3]}&mount=${o.m}&direction=3`:rOf(o.i,o.a);
// aproxima o desenho, que ocupa só um canto da foto; montado, o quadro é o do outfit junto com o da montaria
const rS=o=>{const z=rZ(o.i);let{k,a,b}=z;if(o.m&&ohi<OH.length){const q=OT.mq.get(o.m),c=z.q;if(!q||!c)return'';const l=Math.min(q[0],c[0]),t=Math.min(q[1],c[1]),r=Math.max(q[2],c[2]),d=Math.max(q[3],c[3]);k=64/Math.min(64,Math.max(r-l,d-t)+2);a=l+r;b=t+d}
 return `transform:translate(${((50-a/1.28)*k).toFixed(1)}%,${((50-b/1.28)*k).toFixed(1)}%) scale(${k.toFixed(3)})`};
const rI=(o,v)=>`<span class="ic rp"><img src="${esc(rU(o))}" alt="" data-ro="${esc(JSON.stringify(o))}" data-cl="${v}" style="${rS(o)}"></span>`;
function rE(e){const o=rLe(JSON.parse(e.dataset.ro)),i=OH.findIndex(h=>e.src.startsWith(h));if(i<0||!o)return void(e.dataset.cl?e.parentNode.outerHTML=vi(e.dataset.cl):e.classList.remove('ca'));if(i===ohi)ohi++;$('rdw').hidden=ohi<OH.length;e.style.cssText=rS(o);e.src=rU(o)}
// o outfit da pessoa (n = nick) ou o da classe; sem foto, o símbolo da classe
const vi=(v,n)=>n&&OT&&ofN(n)?rI(ofN(n),v):v==='LV'?ico('i-eu'):img(VOC[v])?`<img class="ic" src="${img(VOC[v])}" alt="" data-v="${v}">`:ico(v);
const vn=v=>v==='LV'?'Livre':VOC[v];
// quem está online no Tibia agora (só no site com servidor, que lê a lista do jogo a cada 5 minutos)
const onl=n=>!!F&&F.online(n),OL='<i class="ol" aria-hidden="true"></i>',onT=n=>onl(n)?'<span class="vh"> (online no Tibia)</span>':'';
const face=(v,t,k='',l,o,n)=>`<span class="sl ${k}" style="--c:var(--${v})" title="${v==='LV'?'Vaga livre, qualquer classe':VOC[v]}${o?', online no Tibia agora':''}"><span class="of">${vi(v,n)}${o?OL:''}</span><span class="nm">${esc(t)}${o?'<span class="vh"> (online no Tibia)</span>':''}</span>${l===undefined?'':`<span class="lv ${l?'':'q'}">lvl ${l||'?'}</span>`}</span>`;
const chips=(r,old)=>`<div class="pt">${r.sl.map(x=>x.p?face(x.p.v,x.p.n,'on',x.p.l,!old&&onl(x.p.n),x.p.n):old?'':face(x.v,vn(x.v))).join('')}${old?'':r.rs.map(x=>face(x.v,x.n+' (reserva)','rs',x.l,onl(x.n),x.n)).join('')}</div>`;
const lock='<svg class="ic" aria-hidden="true"><use href="#lk"/></svg>',okI='<svg class="ic" aria-hidden="true"><use href="#ck"/></svg>';
const tag=(c,r)=>c.e<=Date.now()?'':r.full?`<span class="tag ok">${lock}PT completa</span>`:c.fe?`<span class="tag">${lock}Fechada</span>`:c.st==='time'?'<span class="tag fa">Falta time</span>':`<span class="tag">${r.k?(r.n-r.k===1?'Falta 1':'Faltam '+(r.n-r.k)):pl(r.n,'vaga','vagas')}</span>`;
const xpT=(c,r=roster(c))=>{const x=c.e>Date.now()?xpF(c,r):null;return !x?'':x.ruim?`<p class="sm hot">${esc(x.ruim)}</p>`:x.livre?'':`<p class="sm dim">Divide XP: level <b class="xp">${x.a} a ${x.b}</b></p>`};
const AN={v:'Vou participar',t:'Talvez',n:'Não vou'};
const ansB=(c,r=roster(c))=>{if(RO)return '';const m=me(),o=m?.r[c.id],s=o?.s,go=s==='v',inn=go&&r.sl.some(x=>x.p?.id===m.id),i=esc(c.id);
 if(shut(c,r))return go?`<div class="ans"><span class="gv ${inn?'':'rv'}">${inn?okI+'Você vai':'Você está na reserva'}</span><button data-a="n" data-i="${i}">Sair da PT</button></div>`:`<p class="shut">${lock}${r.full?'PT completa, hunt fechada':'O líder fechou esta hunt'}</p>`;
 const nv_=m?(o?lvA(m,o):m.lvl):0;if(m&&!go&&nv_&&!cabe(xpF(c,r,m.id),nv_))return `<p class="shut">${lock}Seu level ${nv_} não divide XP aqui</p>`;
 const lb={...AN,v:go?(inn?AN.v:'Na reserva'):!m||seat(r,o?.v||m.voc)?AN.v:'Entrar na reserva'};
 return `<div class="ans ${s?'':'q'}" role="group" aria-label="Sua presença em ${esc(c.hunt)}">${Object.keys(AN).map(k=>`<button data-a="${k}" data-i="${i}" aria-pressed="${s===k}" ${go&&!inn&&k==='v'?'class="rv"':''}>${s===k&&k==='v'&&inn?okI:''}${lb[k]}</button>`).join('')}</div>`};
// controles do líder: quantas pessoas e fechar ou reabrir
const ldB=(c,r=roster(c))=>!boss()||c.e<=Date.now()?'':`<div class="lb"><div class="stp" role="group" aria-label="Quantas pessoas em ${esc(c.hunt)}"><button data-np="-1" data-i="${esc(c.id)}" aria-label="Menos uma pessoa">−</button><span><b>${r.n}</b> ${r.n===1?'pessoa':'pessoas'}</span><button data-np="1" data-i="${esc(c.id)}" aria-label="Mais uma pessoa">+</button></div>${c.fe?`<button data-lk="${esc(c.id)}"><svg class="ic" aria-hidden="true"><use href="#ul"/></svg>Reabrir hunt</button>`:r.full?'<span class="sm dim">Completou e fechou</span>':`<button data-lk="${esc(c.id)}">${lock}Fechar hunt</button>`}</div>`;
const emb=n=>{const w=n.replace(/[^\p{L}\d ]/gu,' ').split(' ').filter(x=>x&&!/^(de|do|da|e|of|the|and)$/i.test(x)),i=(w.length>1?w[0][0]+w[1][0]:n.slice(0,2)).toUpperCase(),h=[...n].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7);return `<svg viewBox="0 0 30 30" role="img" aria-label="${esc(n)}"><path d="M0 0H30V30H0Z" fill="hsl(${h} 45% 24%)"/><path d="M0 30L30 0V30Z" fill="hsl(${h} 55% 31%)"/><text x="15" y="20" text-anchor="middle" font-size="13.500" font-weight="700" font-family="Chakra Petch,Inter,sans-serif" fill="#fff">${esc(i)}</text></svg>`};
const sym=n=>!SYM[n]?emb(n):`<svg viewBox="-3 -3 30 30" role="img" aria-label="${esc(n)}"><path d="M-3-3H27V27H-3Z" fill="${SYM[n][0]}"/>${SYM[n][1]}</svg>`;
const OFI='https://static.tibia.com/images/',RUIM=new Set(),MBS=new Set([...Object.keys(MOBS),...[...HUNTS,...CAT].flatMap(m=>m.mb||[])]),ofi=u=>SRV&&!RUIM.has(OFI+u)?OFI+u:'';
const inner=n=>{const f=img(n)||(MBS.has(n)?ofi(`library/${RACA[n]||key(n)}.gif`):'');return f?`<img src="${f}" alt="${esc(n)}" data-n="${esc(n)}"${f.startsWith(OFI)?' loading="lazy"':''}>`:sym(n)};
const thumbs=(m,f)=>`<div class="ph">${(f?mobsF(m,f):mobs(m)).slice(0,7).map(n=>`<span class="pic s" title="${esc(n)}">${inner(n)}</span>`).join('')}</div>`;
const mobsN=(m,f)=>(a=>a.length?`<ul class="mbs">${a.map(n=>`<li><span class="pic">${inner(n)}</span><span>${esc(n)}</span></li>`).join('')}</ul>`:'')(mobsF(m,f));
// elemento sempre com o nome e o símbolo; com b (TibiaStats), quanto os mobs dali tomam a mais ou a menos
const eI=e=>`<svg class="ei" aria-hidden="true" style="color:${ELEM[e][1]}"><use href="#e-${e}"/></svg>`,sg_=x=>x?(x>0?'+':'−')+Math.abs(x)+'%':'normal',junta=a=>a.join(', ').replace(/, (?=[^,]*$)/,' e ');
const chip=(e,x='',c='')=>`<span class="ec" style="--c:${ELEM[e][1]}">${eI(e)}${ELEM[e][0]}${x===''?'':`<small class="${c}">${x}</small>`}</span>`;
const els=(a,b)=>`<span class="ecs">${a.map(e=>b&&e in b?chip(e,sg_(b[e]),b[e]>0?'ma':b[e]<0?'me':''):chip(e)).join('')}</span>`;
// amplia o desenho dentro da foto, tirando a sobra transparente
const FT={};
function fit(i){const u=i.src;if(!FT[u]){let t='none';try{const w=i.naturalWidth,h=i.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,w,h).data;let a=w,b=h,e=0,f=0;
 for(let y=0;y<h;y++)for(let q=0;q<w;q++)if(d[(y*w+q)*4+3]>20){a=Math.min(a,q);e=Math.max(e,q+1);b=Math.min(b,y);f=Math.max(f,y+1)}
 if(e>a){const m=Math.max(w,h),k=Math.min(2,.92/Math.max((e-a)/m,(f-b)/m)),cx=.5+((a+e)/2-w/2)/m,cy=.5+((b+f)/2-h/2)/m;t=`translate(${(.5-cx)*k*100}%,${(.5-cy)*k*100}%) scale(${k})`}}catch{}FT[u]=t}
 i.style.transform=FT[u]}
document.addEventListener('load',e=>{const d=e.target.dataset;if(d?.n||d?.v||d?.it)fit(e.target)},true);
document.addEventListener('error',e=>{const n=e.target.dataset?.n;if(e.target.dataset?.ro)return rE(e.target);if(e.target.dataset?.rg)return rG(e.target);if(e.target.src?.startsWith?.(OFI))RUIM.add(e.target.src);if(n)e.target.outerHTML=e.target.dataset.k?CAV:sym(n);else if(e.target.dataset?.it)e.target.outerHTML=itD(itm(e.target.dataset.it));else if(nv(e.target.dataset?.v))e.target.outerHTML=ico(e.target.dataset.v)},true);

// ---------- destaque: a faixa com todas as hunts e a escolhida em tamanho grande
let hc=null,sel='';
const next=()=>L.filter(c=>c.e>Date.now());
const mine=c=>/[vt]/.test(me()?.r[c.id]?.s||'');
// sem escolha, mostra a próxima em que a pessoa vai ou ainda pode entrar
const cur=()=>{const a=next();return a.find(c=>c.id===sel)||a.find(c=>boss()||mine(c)||!shut(c))||a[0]};
function rail(){const x=cur();ht('rl',next().map(c=>{const r=roster(c),s=me()?.r[c.id]?.s,z=shut(c,r);return `<button class="rt" data-s="${esc(c.id)}" aria-pressed="${c===x}"><span class="sm">${dd(c.s)}, ${hh(c.s)} às ${hh(c.e)}</span><b>${esc(c.hunt)}</b><span class="sm"><span class="dim">${r.k} de ${r.n}</span>${s==='v'?'<i>Você vai</i>':z?'<span class="dim">Fechada</span>':s==='t'?'<span class="dim">Talvez</span>':s==='n'?'<span class="dim">Não vai</span>':''}</span></button>`}).join(''))}
function pick(i){sel=i;rail();hero();const e=$('rl'),b=e.querySelector('[aria-pressed=true]');if(b)e.scrollTo({left:b.offsetLeft-(e.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}
const blocks=ms=>{const s=Math.max(0,Math.ceil(ms/1e3)),d=Math.floor(s/86400);return [...(d?[[d,d>1?'dias':'dia']]:[]),[p2(Math.floor(s%86400/3600)),'h'],[p2(Math.floor(s%3600/60)),'min'],[p2(s%60),'s']].map(([a,b])=>`<div><b>${a}</b><small>${b}</small></div>`).join('')};
function hero(){const n=Date.now(),a=next(),c=cur(),i=a.indexOf(c);hc=c?{...c,on:c.s<=n}:null;
 if(!c){ht('hk',`<span class="dim">${esc(fail||(got?'Agenda livre':'Carregando as hunts…'))}</span>`);ht('hn',got?'Nenhuma hunt marcada':'SND Panelinha');ht('cd','');ht('ht',got?(boss()?'Toque em "Nova hunt" para marcar a primeira.':'Quando o líder marcar, ela aparece aqui.'):'');ht('hr','');ht('ha','');return}
 const r=roster(c);
 ht('hk',`<span class="tag lv">${hc.on?'Acontecendo agora':i===0?'Próxima hunt':cap(rel(c.s))}</span>${tag(c,r)}<span class="nv">${a.length>1?`<button data-go="-1" aria-label="Hunt anterior" ${i?'':'disabled'}>←</button><button data-go="1" aria-label="Próxima hunt" ${i<a.length-1?'':'disabled'}>→</button>`:''}</span>`);
 ht('hn',`<button data-o="${esc(c.id)}" title="Ver detalhes da PT">${esc(c.hunt)}</button>`);ht('cd',blocks((hc.on?c.e:c.s)-n));
 ht('ht',`${hc.on?'Termina':cap(dl(c.s))+', '+hm(c.s)} às ${hm(c.e)}<br><span class="dim">${ssR(c)}${c.code?', código '+esc(c.code):''}</span>${xpT(c,r)}`);
 ht('hr',chips(r)+ldB(c,r));
 ht('ha',RO?'<p class="dim">Para confirmar presença, peça ao líder um convite por e-mail como Editor.</p>':ansB(c,r))}
function clock(){const n=Date.now(),b=lastSS(n),h=Math.floor((n-b)/H),row=(t,k,on)=>`<div class="${on?'on':''}"><span>SS+${k}</span><span>${hm(t)}</span></div>`,nx=ssDay(addD(iso(b),1)),m=Math.max(1,Math.ceil((nx-n)/6e4));
 $('clk').textContent=`SS+${h}, ${hm(n)}`;
 ht('kv',`<dt>Server save</dt><dd>em ${m>=60?Math.floor(m/60)+'h '+p2(m%60)+'min':m+' min'}</dd><dt>Rashid</dt><dd>${RASHID[new Date(b+off(b)).getUTCDay()]}</dd>`);
 ht('ss',[0,1,2,3].map(i=>{const t=b+(h+i)*H;return row(t,Math.round((t-lastSS(t))/H),!i)}).join(''));
 ht('sf',Array.from({length:24},(_,i)=>row(b+i*H,i,i===h)).join(''))}

// ---------- lista de hunts
const FW=[['','Disponíveis','Hunts disponíveis'],['*f','Fechadas','Hunts fechadas'],['*v','Minhas','Minhas hunts'],['*a','Todas','Todas as hunts']];
const inF=(c,k)=>k==='*a'||(k==='*v'?mine(c):shut(c)===(k==='*f'));
// hunts mexidas agora ficam no lugar até trocar de filtro, para o cartão não sumir debaixo do dedo
const TC=new Set(),MX={},tch=i=>{TC.add(i);MX[i]=Date.now()};
// mob de capa da hunt; sem dados da hunt, o elmo da SND
const cover=(h,k)=>{const m=mob(h),n=m?.t||h,f=img('hunt '+n);return `<span class="pic ${k}">${f?`<img src="${f}" alt="" data-n="${esc(n)}">`:m?.p?inner(m.p):emb(n)}</span>`};
const code=c=>c.code?`<span class="bd">${esc(c.code)}</span>`:'';
// anel: enche conforme a hunt chega perto (24h) e esvazia enquanto ela rola
function ring(c){const n=Date.now(),on=c.s<=n,ms=(on?c.e:c.s)-n,h=ms/H,v=on?ms/(c.e-c.s):Math.max(0,1-h/24),m=Math.max(1,Math.ceil(ms/6e4));
 return `<div class="rg ${on?ms<6e5?'r':'g':''}"><span><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="${Math.round(v*100)} 101"/></svg><b>${m>=1440?Math.floor(m/1440)+' d':m>=60?Math.floor(m/60)+':'+p2(m%60):m+' min'}</b></span>${on?'acaba em':'começa em'}</div>`}
function card(c,old){const n=Date.now(),r=roster(c),m=mob(c.hunt),x=old?null:clash(c);
 return `<article class="hc pn ${old?'':c.s<=n?'lv':shut(c,r)?'fx':''}"><div class="hx">${cover(c.hunt,'big1')}<div class="hd1"><h3><button class="lk" data-o="${esc(c.id)}">${esc(c.hunt)}</button></h3>
 <div class="r sm dim">${code(c)}<span>${m?.c?m.c+', ':''}<span style="white-space:nowrap">${ssR(c).replace(' a SS+',' a ')}</span></span></div><p class="tm"><b>${old?dd(c.s)+', ':''}${hm(c.s)} às ${hm(c.e)}</b></p><div class="ph">${m?mobs(m).filter(q=>q!==m.p).map(q=>`<span class="pic x" title="${esc(q)}">${inner(q)}</span>`).join(''):''}${tag(c,r)}</div></div>${old?'':ring(c)}</div>
 ${x?`<p class="sm hot">Bate com ${esc(x.hunt)}, ${hm(x.s)} às ${hm(x.e)}</p>`:''}${xpT(c,r)}${chips(r,old)}${old?'':ansB(c,r)+ldB(c,r)}</article>`}
function list(){const n=Date.now(),q=$('q').value.trim().toLowerCase();if(who==='*v'&&!me())who='';
 const U=L.filter(c=>c.e>n),hit=c=>!q||(c.hunt+' '+c.code+' '+c.note+' '+Object.values(MR).map(m=>m.r[c.id]?.n||'').join(' ')).toLowerCase().includes(q),f=U.filter(c=>(inF(c,who)||TC.has(c.id))&&hit(c)),o=L.filter(c=>c.e<=n&&(who!=='*v'||mine(c))&&hit(c)).reverse().slice(0,60),g=new Map(),F=FW.find(x=>x[0]===who)||FW[0],ct=k=>U.filter(c=>inF(c,k)).length;
 f.forEach(c=>{const k=iso(Math.max(c.s,Math.min(n,c.e)));g.has(k)?g.get(k).push(c):g.set(k,[c])});
 $('hpt').textContent=F[2];$('hct').textContent=pl(ct(who),'hunt','hunts');const T=P.vw==='t';
 ht('sgv',[['c','Cards'],['t','Linha do tempo']].map(([k,l])=>`<button data-vw="${k}" aria-pressed="${(k==='t')===T}">${l}</button>`).join(''));
 const ds=[];if(T&&f.length)for(let d=iso(lastSS(Math.max(n,f[0].s))),z=lastSS(f[f.length-1].s);ssDay(d)<=z&&ds.length<31;d=addD(d,1))ds.push(d);
 ht('ls',T&&f.length?`<div class="tw" style="margin-top:14px">${board(ds,f)}</div>`:[...g].map(([k,v])=>{const t=new Date(k+'T12:00').getTime();return `<h3 class="dh">${cap(dl(t))}<span>${rel(t)}</span></h3><div class="cs">${v.map(c=>card(c)).join('')}</div>`}).join('')||`<p class="pn dim" style="padding:22px;margin-top:16px">${esc(!got?fail||'Carregando as hunts…':!U.length?'Nenhuma hunt marcada.':q?'Nenhuma hunt com essa busca'+(who==='*a'?'.':' aqui. Procure também em Todas.'):who==='*v'?'Você ainda não confirmou nenhuma hunt.':who==='*f'?'Nenhuma hunt fechada ainda. Quando a PT completa, ela vem para cá.':'Nenhuma hunt com vaga agora. As que completaram estão em Fechadas.')}</p>`);
 ht('ol',o.map(c=>card(c,1)).join(''));$('on').textContent=o.length;$('od').hidden=!o.length;$('add').hidden=!boss();
 ht('fw',FW.filter(x=>x[0]!=='*v'||me()).map(([k,t])=>`<button data-w="${k}" aria-pressed="${k===who}">${t}<b>${ct(k)}</b></button>`).join(''))}
function agenda(){const n=Date.now(),m=me(),a=m?L.filter(c=>c.e>n&&/[vt]/.test(m.r[c.id]?.s||'')):[],mi=livres();
 ht('ag',(!m?`<p class="dim">Entre com seu nick para ver aqui as hunts que você confirmou.</p>`:a.length?a.map(c=>{const x=a.find(o=>o!==c&&o.s<c.e&&o.e>c.s);return `<button class="ag" data-o="${esc(c.id)}"><b>${esc(c.hunt)}</b><span class="sm dim">${m.r[c.id].s==='t'?'talvez':rel(c.s)}</span><span class="sm dim">${dd(c.s)}, ${hm(c.s)} às ${hm(c.e)}</span>${x?`<span class="sm hot" style="grid-column:1/-1">Bate com ${esc(x.hunt)}</span>`:''}</button>`}).join(''):'<p class="dim">Você não confirmou nenhuma hunt ainda.</p>')+(mi.length>1?`<button data-mi="1" style="width:100%;margin-top:10px">${a.length?`Vou nas outras ${mi.length}`:`Vou nas ${mi.length} disponíveis`}</button>`:''));
 const q=(i,t,at,k)=>`<${k||'button'} ${at}><svg aria-hidden="true"><use href="#i-${i}"/></svg>${t}</${k||'button'}>`,g=(i,t,h)=>q(i,t,`class="btn" href="#${h}"`,'a');
 ht('qa',(boss()?q('add','Nova hunt','class="p" data-q="nova"'):'')+q('eu',m?'Meu personagem':'Entrar com nick','data-q="eu"')+(OT&&m?q('rou','Meu outfit','data-rd=""'):'')+g('cls','O que usar na hunt','classes')+g('sem','Ver a semana','semana')+g('loot','Dividir loot','loot')+(F?g('xp','XP de cada dia','xp'):'')+(F&&boss()?q('pt','Copiar link de convite','data-q="conv"'):g('pt',boss()?'Chamar gente':'Quem é da PT','membros'))+g('avi','Avisos com som','avisos')+q('cop','Copiar para o Discord','data-q="disc"'))}

// ---------- quem está online no Tibia: o personagem principal ou outro do cadastro
const noT=m=>[m.nick,...m.ch.map(c=>c.n)].find(onl)||'';
function ligados(){const t=F&&gotM?F.visto():0;$('olp').hidden=!t;if(!t)return;
 const T=Object.values(MR),a=T.map(m=>[m,noT(m)]).filter(x=>x[1]).sort((x,y)=>x[1].localeCompare(y[1]));
 ht('olh',`Online no Tibia <span class="tag">${a.length} de ${T.length}</span>`);
 ht('oll',(a.slice(0,8).map(([m,n])=>{const c=m.ch.find(x=>x.n===n)||{v:m.voc,l:m.lvl},l=n===m.nick?m.lvl:c.l;return `<div class="evr" style="--c:var(--${c.v})"><span class="of">${vi(c.v,n)}${OL}</span><span><b>${esc(n)}</b><span class="sm dim">${VOC[c.v]}${l?', level '+l:''}</span></span></div>`}).join('')||'<p class="dim">Ninguém da PT está online agora.</p>')+`${a.length>8?`<p class="sm dim">e mais ${a.length-8}</p>`:''}<p class="sm dim" style="margin-top:8px">Conferido ${ha(t)}.</p>`)}

// ---------- o que aconteceu no Tibia: quem subiu de level e quem morreu. Uma mensagem para cada pessoa que abre o site e as listas na página inicial
const ha=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'agora':m<60?`há ${m} min`:m<1440?`há ${Math.floor(m/60)} h`:m<2880?'ontem':`há ${Math.floor(m/1440)} dias`};
// avanços seguidos da mesma pessoa viram um só; dia=1 junta só os do mesmo dia
function ups(de,dia){const g=new Map();Object.values(MR).flatMap(m=>m.up.map(e=>({...e,id:m.id}))).filter(e=>e.t>de).sort((a,b)=>a.t-b.t).forEach(e=>{const k=[e.id,e.n.toLowerCase(),dia?iso(e.t):''].join('|'),o=g.get(k);o?Object.assign(o,{a:e.a,t:e.t,v:e.v}):g.set(k,{...e})});return [...g.values()].filter(e=>e.a>e.de).sort((a,b)=>b.t-a.t)}
const upR=(e,x='')=>`<div class="evr" style="--c:var(--${e.v})"><span class="of">${vi(e.v,e.n)}</span><span><b>${esc(e.n)}</b><span class="sm dim">level ${e.de} → <b class="xp">${e.a}</b></span></span>${x}</div>`;
function evol(){const a=ups(Date.now()-14*D,1).slice(0,5);$('evp').hidden=!a.length;ht('ev',a.map(e=>upR(e,`<span class="sm dim">${ha(e.t)}</span>`)).join(''))}
// mortes, lidas pelo servidor na página do personagem no Tibia: t = hora da morte, e = quando o site ficou sabendo, q = bichos, p = jogadores, x = quantos mais
const mrt=(de,c='t')=>Object.values(MR).flatMap(m=>m.mo.map(e=>({...e,id:m.id}))).filter(e=>e[c]>de).sort((a,b)=>b.t-a.t);
const qd=t=>Date.now()-t<36e5?ha(t):`${iso(t)===iso(Date.now())?'hoje':iso(t)===iso(Date.now()-D)?'ontem':fmt(t,{day:'2-digit',month:'2-digit'})} às ${hm(t)}`;
// o Tibia escreve o nome do mob em minúsculas
const MBL=new Map([...MBS].map(n=>[n.toLowerCase(),n])),bic=s=>MBL.get(s.toLowerCase())||s.replace(/[^\s-]+/g,(w,i)=>i&&/^(of|the|and|in|to|a)$/i.test(w)?w:cap(w));
const praQ=e=>{const a=[...e.q.map(bic),...e.p],k=a.slice(0,3),x=a.length-k.length+e.x;return !a.length?'':' para '+(x?k.join(', ')+' e mais '+x:junta(k))};
const CAV='<svg class="cv" aria-hidden="true"><use href="#cv"/></svg>',kI=e=>{const n=e.q[0]?bic(e.q[0]):'',f=n&&(img(n)||ofi(`library/${RACA[n]||key(n)}.gif`));return `<span class="pic kl">${f?`<img src="${f}" alt="" data-n="${esc(n)}" data-k="1">`:CAV}</span>`};
const moR=e=>`<div class="evr" style="--c:var(--${e.v})"><span class="of">${vi(e.v,e.n)}</span><span><b>${esc(e.n)}</b><span class="sm">${esc(praQ(e).trim())}</span><span class="sm dim">lvl ${e.l}, <span class="nb">${qd(e.t)}</span></span></span>${kI(e)}</div>`;
function morto(){const a=mrt(Date.now()-30*D),h=a.filter(e=>Date.now()-e.t<D),lido=!!F&&Object.values(MR).some(m=>Array.isArray(m.raw.mo));$('mtp').hidden=!lido;$('mtf').hidden=!lido||!h.length;if(!lido)return;
 ht('mt',a.slice(0,4).map(moR).join('')||'<p class="dim">Ninguém da PT morreu nos últimos 30 dias.</p>');$('mtd').hidden=a.length<5;$('mts').textContent=$('mtd').open?'Ver menos':`Ver mais ${a.length-4}`;ht('mtl',a.slice(4).map(moR).join(''));
 if(h.length)ht('mtf',`${CAV}<span><b>${esc(h[0].n)}</b> ${esc('morreu'+praQ(h[0]))}, <span class="nb">${qd(h[0].t)}</span>${h.length>1?`<span class="sm dim">e mais ${pl(h.length-1,'morte','mortes')} nas últimas 24 horas</span>`:''}</span><svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`)}
$('mtd').ontoggle=morto;
// uma mensagem por vez, morte primeiro. vu = até onde a pessoa já viu, ou = até onde já ouviu, n = som na fila
const AVS=[{k:'mo',v:'claims-mortes',o:'claims-mortesom',l:de=>mrt(de,'e'),t:e=>e.e,m:a=>moM(a),s:()=>dobre()},{k:'up',v:'claims-ups',o:'claims-upsom',l:de=>ups(de),t:e=>e.t,m:a=>upM(a),s:()=>fanfarra()}];
for(const a of AVS){a.vu=a.ou=a.n=0;try{a.vu=+localStorage.getItem(a.v)||0;a.ou=+localStorage.getItem(a.o)||0}catch{}}
let upT=0,atual=null;
const upF=()=>{clearTimeout(upT);$('up').hidden=true;if(atual?.n)ouviu(atual);atual=null},upE=s=>{clearTimeout(upT);if(!$('up').hidden)upT=setTimeout(upF,s*1e3)};
// a mensagem só aparece com a página à vista e sem outra janela na frente; quem abre depois vê o que perdeu (na primeira vez, o último dia). O som toca mesmo com a página em outra aba
function subiu(){if(!gotM)return;if(!$('up').hidden)return toca();
 for(const a of AVS){const l=a.l(a.vu||Date.now()-D);if(!l.length)continue;const n=Math.max(...l.map(a.t));
  if(document.hidden){if(n>a.ou)a.n=n;continue}
  if(document.querySelector('dialog[open]'))return;
  a.vu=Math.max(...Object.values(MR).flatMap(m=>m[a.k].map(a.t)));try{localStorage.setItem(a.v,a.vu)}catch{}
  a.n=n;atual=a;a.m(l);break}
 toca()}
function upM(a,teste){const e=a[0],eu=e.id===myId(),um=a.length===1;$('up').className='';$('up').style.setProperty('--c',`var(--${e.v})`);
 $('upc').innerHTML=um?`<span class="of">${vi(e.v,e.n)}</span><div><p class="k">${teste?'Teste: é assim que aparece':eu?'Parabéns, você evoluiu!':'Subiu de level!'}</p><b>${esc(e.n)}</b><p>${eu&&!teste?'Você avançou':'avançou'} do level ${e.de} para o ${e.a}</p></div><strong aria-hidden="true">${e.a}</strong>`
 :`<div><p class="k">${a.length} pessoas subiram de level!</p>${a.slice(0,5).map(x=>upR(x)).join('')}${a.length>5?`<p class="sm dim">e mais ${a.length-5}</p>`:''}</div>`;
 $('up').hidden=false;upE(um?10:15);
 const s=um&&$('upc').querySelector('strong');if(s&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/900);s.textContent=Math.round(e.de+(e.a-e.de)*k);if(k<1)requestAnimationFrame(f)};s.textContent=e.de;requestAnimationFrame(f)}}
function moM(a,teste){const e=a[0],um=a.length===1;$('up').className='mrt';$('up').style.setProperty('--c',`var(--${e.v})`);
 $('upc').innerHTML=um?`<span class="of">${vi(e.v,e.n)}</span><div><p class="k">${teste?'Teste: é assim que aparece':'Morte na PT'}</p><b>${esc(e.n)}</b><p>${esc((!teste&&e.id===myId()?'Você morreu':'Morreu')+praQ(e))}</p><p class="sm dim">level ${e.l}, <span class="nb">${qd(e.t)}</span></p></div>${kI(e)}`
 :`<div><p class="k">${a.length} mortes na PT</p>${a.slice(0,5).map(moR).join('')}${a.length>5?`<p class="sm dim">e mais ${a.length-5}</p>`:''}</div>`;
 $('up').hidden=false;upE(um?12:16)}
$('up').onpointerenter=()=>clearTimeout(upT);$('up').onpointerleave=()=>upE(4);$('upx').onclick=upF;
$('mtf').onclick=()=>$('mtp').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'});
// sem servidor (site dentro do Claude), o avanço é anotado quando a própria pessoa ou o líder muda o level
const anota=(m,n,v,l)=>F||!m||!(m.lvl>0)||l<=m.lvl||n.toLowerCase()!==m.nick.toLowerCase()?{}:{up:[{n,v,de:m.lvl,a:l,t:Date.now()},...m.up].slice(0,6)};

// ---------- semana
function board(ds,F){const n=Date.now(),b0=ssDay(ds[0]);
 return `<div class="tb"><div class="tl h"><span>Hunt</span><div>${[0,4,8,12,16,20].map(i=>`<b>SS+${i}<small>${hm(b0+i*H)}</small></b>`).join('')}</div></div>`+ds.map(d=>{const b=ssDay(d),e=ssDay(addD(d,1)),on=n>=b&&n<e,a=F.filter(c=>c.s<e&&c.e>b);
  return `<div class="dy ${on?'t':''}"><b>${cap(dl(b))}</b><span class="tag">${a.length?pl(a.length,'hunt','hunts'):on?'hoje, livre':'livre'}</span></div>`+a.map(c=>{const r=roster(c),s=me()?.r[c.id]?.s,x=Math.max(c.s,b),z=Math.min(c.e,e),big=z-x>2.5*H;
   return `<div class="tl"><button class="tn" data-o="${esc(c.id)}">${cover(c.hunt,'x')}<span><b>${esc(c.hunt)}</b><small>${c.code?esc(c.code)+', ':''}${hh(c.s)} às ${hh(c.e)}</small></span></button><div class="gt">${on?`<i class="nw" style="left:${(n-b)/(e-b)*100}%"></i>`:''}<button class="wb ${c.st==='time'&&!shut(c,r)?'fa':''} ${c.e<n?'old':''}" data-o="${esc(c.id)}" title="${esc(c.hunt+', '+hm(c.s)+' às '+hm(c.e))}" style="background:${col(c.hunt)};left:${(x-b)/(e-b)*100}%;width:calc(${(z-x)/(e-b)*100}% - 2px)">${s==='v'&&big?'<svg class="ic" aria-label="Você vai"><use href="#ck"/></svg>':''}<span>${r.k} de ${r.n}</span>${shut(c,r)&&big?'<svg class="ic" aria-label="Fechada"><use href="#lk"/></svg>':''}</button></div></div>`}).join('')}).join('')+'</div>'}
function week(){const n=Date.now(),st=addD(iso(lastSS(n)),wk*7);
 ht('wk',board(Array.from({length:7},(_,i)=>addD(st,i)),L));$('kw').textContent=[L.some(c=>c.st==='time'&&!shut(c))?'Contorno tracejado: falta time':'',L.some(c=>shut(c))?'Cadeado: hunt fechada':''].filter(Boolean).join('. ');
 const g=new Map();L.filter(c=>c.e>n).forEach(c=>{const k=c.hunt.toLowerCase();g.has(k)?g.get(k).push(c):g.set(k,[c])});
 ht('bh',[...g.values()].map(a=>{const m=mob(a[0].hunt);return `<article class="dc pn"><header><h3>${esc(a[0].hunt)}</h3><span class="dim">${pl(a.length,'data','datas')}</span>${m?`<div style="margin-top:8px">${thumbs(m)}</div>`:''}</header>${a.map(c=>{const r=roster(c);return `<button class="dt" data-o="${esc(c.id)}"><span class="n"><i style="background:${col(c.hunt)}">${fmt(c.s,{weekday:'short'})}</i><b>${new Date(c.s).getDate()}</b>${fmt(c.s,{month:'short'})}</span><span><b style="font-size:17px">${hm(c.s)} às ${hm(c.e)}</b> <span class="dim">${rel(c.s)}</span><br><span class="sm dim">${ssR(c)}</span><br><span class="sm">${r.k?`${r.k} de ${r.n} na PT`:'Ninguém confirmou ainda'}${shut(c,r)?', fechada':''}</span></span></button>`}).join('')}</article>`}).join('')||'<p class="dim">Nenhuma hunt marcada.</p>')}

// ---------- guia da hunt: elemento, dano e o que levar, classe por classe. O que o líder escolheu vale mais que o do site
const IT=Object.fromEntries(ITENS.map(i=>[norm(i.n),i])),itm=n=>IT[norm(n)]||{n,c:'outro',p:{},l:0,s:'',q:'',w:''};
const itD=i=>`<svg viewBox="0 0 32 32" aria-hidden="true">${DI[i.c](i)}</svg>`,itI=i=>{const f=img(i.n)||(i.id?ofi(`charactertrade/objects/${i.id}.gif`):'');return f?`<img src="${f}" alt="" data-it="${esc(i.n)}"${f.startsWith(OFI)?' loading="lazy"':''}>`:itD(i)};
const elN=e=>ELEM[e][0].toLowerCase(),prT=i=>{const a=Object.entries(i.p);return a.length===7&&a.every(x=>x[1]===a[0][1])?`tudo ${a[0][1]}%`:a.map(([e,x])=>`${elN(e)} ${x>0?'':'−'}${Math.abs(x)}%`).join(', ')};
// ordem que o líder marcou vira peso para a conta; sem os números medidos, o site não mostra porcentagem
const temB=f=>!!f?.b&&Object.keys(f.b).length>0,temE=m=>!!m&&m.fl.some(f=>Object.keys(f.k).length||temB(f)),temD=m=>!!m&&m.fl.some(f=>f.df?.length);
// elemento da classe ali: o do guia; onde o guia não fala da classe, o que mais bate (hunts da Blackout, resistências ou TibiaStats)
const melhor=(v,b)=>{const a=USA[v].filter(e=>e in b).sort((x,y)=>b[y]-b[x]);return a.filter(e=>b[e]>=b[a[0]]-2).slice(0,3)},bate=(f,v)=>f?.k?.[v]||(temB(f)?[melhor(v,f.b),'',f.bk?'k':f.bw?'c':'t']:null);
// quem fica atrás toma dano diferente de quem bloqueia, onde isso foi medido
const dfs=(f,v)=>{const a=f?.df||[];return v&&a.length>1?[a[v==='EK'||v==='EM'?0:1]]:a};
const PES=[[100],[62,38],[50,30,20],[42,27,18,13],[38,25,17,12,8]];
function gia(h,v,f){const m=mob(h),u=GU[gk(h)]?.k?.[v]||{},fl=f||m?.fl[0],b=bate(fl,v),eu=me(),lv=eu?.voc===v&&eu.lvl||999,ap=!!u.d?.length,d=ap?Object.fromEntries(u.d.map((e,i)=>[e,PES[u.d.length-1][i]])):dfs(fl,v)[0]?.v||null,au=!Array.isArray(u.i);
 return{a:u.a?.length?u.a:b?b[0]:[],t:u.t||(u.a?.length||!b?'':b[1]),src:u.a?.length?'l':b?b[2]:'',d,ap,au,i:au?rec(v,d,b?.[3]||[],lv):u.i}}
const andar=(m,h)=>{const F=m.fl.filter(f=>!f.x||f.x.test(h));return F.length?F:m.fl},prin=(m,h)=>{const F=andar(m,h);return F.find(f=>f.p)||F[0]};
const FT_=['colar','anel','trinket','imb','mun','runa','poc','outro'],ordI=a=>a.map(itm).sort((x,y)=>(x.ap||0)-(y.ap||0)||FT_.indexOf(x.c)-FT_.indexOf(y.c));
const itX=(i,d,ap)=>d&&!ap&&!i.ap&&/colar|anel|trinket/.test(i.c)?Math.round(corta(i,d)):0,itT=(i,d,ap)=>{const x=itX(i,d,ap),a=[i.ap?`${i.q}, só no apuro`:TI[i.c],i.s,prT(i),i.w].filter(Boolean).join(' · ');return `<div class="it"><span class="ii">${itI(i)}</span><span><b>${esc(i.n)}</b><small>${esc(a)}${x>=1?`<em>Tira ${x}% do dano daqui</em>`:''}</small></span></div>`};
const leva=(g,L=g.i)=>L.length?`<div class="its">${ordI(L).map(i=>itT(i,g.d,g.ap)).join('')}</div>${L.some(n=>itX(itm(n),g.d,g.ap)>=1)?'<p class="sm dim" style="margin-top:8px">O "tira" é conta do site: a proteção do item em cima do dano desta hunt.</p>':''}`:'<p class="sm dim">Nenhum item marcado.</p>';
const um_=g=>g.au&&['colar','anel'].some(c=>g.i.map(itm).filter(i=>i.c===c&&!i.ap).length>1)?'<p class="sm dim" style="margin:0 0 8px">Colar e anel, um por vez: o primeiro só protege, o segundo também dá skill.</p>':'';
const mini=(n,k='')=>{const i=itm(n);return `<span class="ii ${k}" title="${esc(i.n)}">${itI(i)}</span>`};
// de onde vem o dano: uma barra por elemento, do que dá mais para o que dá menos; o que dá pouco vai junto numa linha
const dord=d=>Object.entries(d||{}).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);
const danB=(d,ap)=>{const a=dord(d);if(!a.length)return '';const M=a[0][1],g=ap?a:a.filter((x,i)=>i<3||x[1]>=8),p=a.filter(x=>!g.includes(x));
 return `<p class="dn1">Proteja primeiro de ${junta(a.filter((x,i)=>!i||i<3&&(ap||x[1]>=12)).map(x=>`<b>${elN(x[0])}</b>`))}.</p><ol class="dnl${ap?' ap':''}">${g.map(([e,x],i)=>`<li style="--c:${ELEM[e][1]}">${eI(e)}<span>${ELEM[e][0]}</span>${ap?'':`<i><b style="width:${Math.max(3,x/M*100)}%"></b></i>`}<strong>${ap?i+1+'º':x+'%'}</strong></li>`).join('')}</ol>${p.length?`<p class="sm dim">E um pouco de ${junta(p.map(([e,x])=>`${elN(e)} (${x}%)`))}.</p>`:''}`};
// o mesmo, curto: só os nomes com o número
const danC=(d,ap)=>`<span class="ecs">${dord(d).filter((x,i)=>i<3||x[1]>=8).map(([e,x],i)=>chip(e,ap?i+1+'º':x+'%')).join('')}</span>`;
const hf=(u,n)=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`,TST='https://tibiastats.pl/en/hunting-places/',BKS='https://blackout.tibiakaiser.com/hunt-stats/respawn/';
// de onde saiu o número do dano
const DWT={n:'contando quantos nascem aqui',k:'contando quantos a Blackout mata por hora',i:'com cada mob valendo igual'};
const danF=(f,x)=>!x?'':(f.md?`Medido em ${x.s} no HuntAnalyser, lido em 22/12. O TibiaStats estima ${junta(dord(f.ts).slice(0,4).map(([e,n])=>`${elN(e)} ${n}%`))}.`:f.dw?`Conta do site: o maior golpe de cada mob na TibiaWiki BR, ${DWT[f.dw]}.`:'Estimativa do TibiaStats, pelos ataques dos mobs daqui.')+(f.av?' '+f.av:'');
const danO=f=>`<p class="sm dim">Dano ainda sem número em site confiável.${f?.nd?' '+f.nd:''}</p>`;
// de onde saiu o elemento, e o aviso quando o guia e o TibiaStats não combinam
const SRC={g:'Elemento indicado no guia do TibiaPal.',m:'Guia do TibiaPal, junto com a conta das resistências dos mobs daqui.',c:'Sem guia para esta classe aqui: é a conta das resistências dos mobs.',t:'Sem guia para esta classe aqui: é o que mais bate pela conta do TibiaStats.',k:'Sem guia para esta classe aqui: é o que mais bate nas hunts da Blackout.',l:'Escolha do líder da PT.'};
const eleF=(g,f,v)=>{const b=temB(f)?f.b:null,m=b&&g.src==='g'&&/EK|MS|EM/.test(v)?melhor(v,b):[],x=m.length&&b[m[0]]-Math.max(...g.a.map(e=>b[e]??0))>=15;
 return `<p class="sm dim">${SRC[g.src]||''}${b&&g.a.some(e=>e in b)?` A porcentagem é ${f.bk?`de ${pl(f.bk[1],'hunt','hunts')} da Blackout no TibiaKaiser`:f.bw?'da conta das resistências na TibiaWiki BR':'do TibiaStats'}: quanto os mobs daqui tomam a mais ou a menos.`:''}</p>${x?`<p class="sm hot">As fontes não combinam: ${f.bk?'nas hunts da Blackout':f.bw?'pelas resistências':'pelo TibiaStats'}, ${junta(m.map(elN))} bate melhor aqui.</p>`:''}`};
const fonte=(m,f)=>m.own?'':`<p class="sm dim fo">Fontes: ${junta([Object.values(f.k).some(k=>/[gm]/.test(k[2]))?'elemento no '+hf('https://tibiapal.com/hunting','TibiaPal'):'',f.bk?(m.mu?'o que bate':'mobs e o que bate')+' nas '+hf(BKS+f.bk[0]+'?mode=solo','hunts da Blackout'):'',f.u?(m.mu?'dano':f.df&&!f.dw?'dano e mobs':'mobs')+' no '+hf(TST+f.u+'/','TibiaStats'):'',m.mu?'mobs no '+hf(m.mu,/tibiaroute/.test(m.mu)?'TibiaRoute':'TibiaGG'):f.u||f.bk?'':'mobs no bestiário do jogo',(f.dw?'dano e itens':'itens')+' na '+hf('https://www.tibiawiki.com.br/wiki/Amuletos_e_Colares','TibiaWiki BR')].filter(Boolean))}. Conferido em 24/12/2026.</p>`;
const cvs=(v,at)=>`<div class="cvs" role="group" aria-label="Classe">${VK.map(k=>`<button type="button" ${at}="${k}" aria-pressed="${k===v}" style="--c:var(--${k})">${vi(k)}<span>${VOC[k]}</span></button>`).join('')}</div>`;
const flB=(m,fs,p)=>fs.length>1?`<div class="fl">${fs.map(x=>`<button type="button" data-f="${m.fl.indexOf(x)}" data-h="${esc(m.t)}" aria-pressed="${x===p}">${x.n}</button>`).join('')}</div>`:'';
const lvT=(m,f)=>[(f?.lp||m.lp)?`PT ${f?.lp||m.lp}+`:'',(f?.lv||m.lv)?`solo ${f?.lv||m.lv}+`:''].filter(Boolean).join(', ');
const gBt=(h,k='')=>SRV&&boss()?`<button type="button" ${k} data-gd="${esc(h)}">${temE(mob(h))||GU[gk(h)]?'Ajustar o guia':'Montar o guia'}</button>`:'';
let gv='';
function guiaB(h,o){const m=mob(h),v=gv||o||me()?.voc||cv()||'EK';
 if(!m)return SRV&&boss()?`<div class="pn gu"><h3>O que usar</h3><p class="dim">Esta hunt ainda não tem guia. Marque o elemento de cada classe, o que mais dá dano e o que levar, e a PT toda vê aqui.</p><div class="r">${gBt(h,'class="p"')}</div></div>`:'';
 const fs=andar(m,h),fx=m.fl[FLR[m.t]],p=fs.includes(fx)?fx:prin(m,h),g=gia(h,v,p),x=dfs(p,v)[0];
 return `<div class="pn gu"><h3>O que usar de ${VOC[v]}</h3>${cvs(v,'data-gv')}${flB(m,fs,p)}
 <div><h4>Bata com</h4>${g.a.length?els(g.a,p.b)+(g.t?`<p>${esc(g.t)}</p>`:'')+eleF(g,p,v):'<p class="sm dim">Nenhuma fonte fala desta classe aqui.</p>'}</div>
 <div><h4>O que mais dá dano em você</h4>${g.d?danB(g.d,g.ap)+(g.ap?'<p class="sm dim">Ordem marcada pelo líder da PT.</p>':`<p class="sm dim">${danF(p,x)}</p>`):danO(p)+(SRV&&boss()?'<p class="sm dim">Se vocês souberem, marque em Ajustar o guia: com isso o site escolhe o colar, o anel e o imbuement.</p>':'')}</div>
 <div><h4>O que levar</h4>${um_(g)}${leva(g)}</div>
 ${mobsF(m,p).length?`<div><h4>Mobs daqui</h4>${mobsN(m,p)}</div>`:''}${fonte(m,p)}
 <div class="r">${m.fl.some(f=>Object.keys(f.m).length)?'<a class="lkk" href="#classes">Ver os números de cada mob</a>':''}${gBt(h)}</div></div>`}

// ---------- classes e mobs
const avg=(o,e)=>{const i=ORD.indexOf(e);let s=0,n=0;for(const k in o){s+=MOBS[k].r[i]*o[k];n+=o[k]}return Math.round(s/n)};
const volta=(o,e)=>Object.keys(o).filter(k=>MOBS[k].v===e);
const cv=()=>{const c=String(P.cls??'').toUpperCase();return P.cls===''?'':nv(c)||me()?.voc||''};
const use=()=>{const n=Date.now(),s=new Map();for(const c of L)if(c.e>n){const m=mob(c.hunt);if(m&&!s.has(m.t))s.set(m.t,m)}return s.size?[...s.values()]:HUNTS};
const prot=(f,k)=>{const v=dfs(f,k)[0]?.v||{},a=Object.keys(v).filter(e=>IMB[e]&&v[e]>=9);return a.length?`Imbuement que ajuda: ${a.map(e=>`${IMB[e]} (${elN(e)})`).join(', ')}.${v.dreno>=10?' Garlic Necklace segura o dreno de vida.':''}`:''};
function cls(){const v=cv();
 ht('cb0',['',...VK].map(k=>`<button data-c="${k}" aria-pressed="${k===v}">${k?`<span style="color:var(--${k});display:flex">${vi(k)}</span>`:''}${k?VOC[k]:'Todas'}</button>`).join(''));
 ht('ct',use().map(m=>{const i=Math.min(FLR[m.t]??Math.max(0,m.fl.findIndex(f=>f.p)),m.fl.length-1),f=m.fl[i],tem=Object.keys(f.m).length>0,G=Object.fromEntries(VK.map(k=>[k,gia(m.t,k,f)])),g=v&&G[v],df=v?null:VK.map(k=>G[k]).find(x=>x.ap);
  const bars=v&&(tem||temB(f))?USA[v].map(e=>[e,tem?avg(f.m,e):100+(f.b[e]??0),tem?volta(f.m,e):[]]).sort((a,b)=>b[1]-a[1]):[],num=!(g?g.ap:df)&&!!f.df?.length;
  return `<article class="cc pn"><header><div class="r sp"><h3>${esc(m.t)}</h3>${gBt(m.t)}</div>${mobsF(m,f).length?`<div style="margin-top:8px">${thumbs(m,f)}</div>`:''}${flB(m,m.fl,f)}</header>
  ${v?`<div><p class="dim">${VOC[v]}, bata com</p>${g.a.length?`<p class="big" style="font-size:24px;margin:2px 0 6px">${g.a.map(e=>ELEM[e][0]).join(', ').replace(/, (?=[^,]*$)/,' ou ')}</p>`:'<p style="margin-top:4px">Nenhuma fonte fala desta classe aqui.</p>'}${g.t?`<p>${esc(g.t)}</p>`:''}${bars.length?`<ol class="dnl bt">${bars.map(([e,n,b])=>`<li style="--c:${ELEM[e][1]}">${eI(e)}<span>${ELEM[e][0]}</span><i><b style="width:${Math.min(100,n/1.4)}%"></b></i><strong>${n}%</strong>${b.length?`<small class="hot">${b.map(x=>x.split(' ')[0]).join(' e ')} devolve</small>`:''}</li>`).join('')}</ol>`:''}${g.a.length?`<div style="margin-top:8px">${eleF(g,f,v)}</div>`:''}</div>`
  :`<div style="display:grid;gap:14px">${VK.map(k=>`<div class="ck"><span class="vo" style="--c:var(--${k})">${vi(k)}${VOC[k]}</span><div>${G[k].a.length?els(G[k].a,f.b):'<span class="sm dim">Nenhuma fonte fala desta classe.</span>'}${G[k].t?`<p class="sm dim">${esc(G[k].t)}</p>`:''}${G[k].i.length?`<button class="mi" data-c="${k}" title="Ver o que levar de ${VOC[k]}" aria-label="Ver o que levar de ${VOC[k]}">${ordI(G[k].i).slice(0,9).map(i=>mini(i.n)).join('')}</button>`:''}</div></div>`).join('')}</div>`}
  ${num?`<div style="display:grid;gap:12px"><b style="font-size:18px">${v?'O que mais dá dano em você':'O que mais dá dano em vocês'}</b>${dfs(f,v).map(d=>`<div>${d.n?`<p><b>${d.n}</b></p>`:''}${danB(d.v)}<p class="sm dim" style="margin-top:6px">${danF(f,d)}</p></div>`).join('')}${prot(f,v)?`<p class="sm">${prot(f,v)}</p>`:''}</div>`:g?.d||df?`<div><b style="font-size:18px">O que mais dá dano</b><div style="margin-top:6px">${danB((g||df).d,true)}</div></div>`:`<div><b style="font-size:18px">O que mais dá dano</b>${danO(f)}${SRV&&boss()?'<p class="sm dim">Se vocês souberem, marque em Ajustar o guia: com isso o site escolhe o colar, o anel e o imbuement.</p>':''}</div>`}
  ${v?`<div><b style="font-size:18px">O que levar</b><div style="margin-top:8px">${um_(g)}${leva(g)}</div></div>`:''}${m.own?'':`<div>${fonte(m,f)}</div>`}</article>`}).join(''));
 const up=as&&boss();
 ht('mb',use().filter(m=>mobs(m).some(n=>MOBS[n])).map(m=>`<article class="cc pn"><header><h3>${m.t}</h3></header>${mobs(m).filter(n=>MOBS[n]).map(n=>{const b=MOBS[n],pc=up?`<label class="pic" title="Trocar a foto de ${esc(n)}">${inner(n)}<input type="file" data-p="${esc(n)}" aria-label="Foto de ${esc(n)}" accept="image/png,image/gif,image/jpeg,image/webp"></label>`:`<span class="pic">${inner(n)}</span>`;
  return `<div class="mb">${pc}<div><b style="font-size:18px">${n}</b><p class="sm dim">${b.hp.toLocaleString('pt-BR')} HP, ${b.xp.toLocaleString('pt-BR')} XP</p>${b.v?`<p class="sm hot">Devolve ${ELEM[b.v][0].toLowerCase()}</p>`:''}<div class="r"><a class="lkk sm" href="https://www.tibiawiki.com.br/wiki/${n.replace(/ /g,'_')}" target="_blank" rel="noopener">Ver na TibiaWiki BR</a>${up&&IM[key(n)]?`<button data-z="${esc(n)}" style="min-height:36px;padding:0 10px;font-size:14px">Tirar foto</button>`:''}</div></div>
  <div class="mt">${ORD.map((e,j)=>`<span class="${b.v===e||!b.r[j]?'z':b.r[j]>100?'g':b.r[j]<=60?'d':''}">${ELEM[e][0]}<b>${b.r[j]}</b></span>`).join('')}</div></div>`}).join('')}</article>`).join(''));
 $('many').hidden=$('mh').hidden=$('ou').hidden=$('itf').hidden=!up;
 if(up){const pc=(n,i,c='ii')=>`<label class="itp" title="Trocar a foto de ${esc(n)}"><span class="${c}">${i}</span><span>${esc(n)}</span><input type="file" data-p="${esc(n)}" aria-label="Foto de ${esc(n)}" accept="image/png,image/gif,image/jpeg,image/webp"></label>`,nm=use().flatMap(m=>(m.mb||[])).filter(n=>!MOBS[n]);
  $('itn').textContent=SRV?`${ITENS.length}) e dos mobs (${MBS.size}`:`${ITENS.filter(i=>img(i.n)).length} de ${ITENS.length}`;if(SRV)$('itx').textContent='As fotos vêm do site oficial do Tibia. Para trocar alguma, toque nela. Para enviar várias, use o botão Enviar várias fotos e deixe cada arquivo com o nome, como Prismatic Ring.gif.';// primeiro os que aparecem nas hunts marcadas
  const us=new Set(use().flatMap(m=>m.fl.flatMap(f=>VK.flatMap(k=>gia(m.t,k,f).i)))),ps=a=>a.sort((x,y)=>FT_.indexOf(x.c)-FT_.indexOf(y.c)),A=ps([...us].map(itm)),B=ps(ITENS.filter(i=>!us.has(i.n))),gr=(t,a,x='')=>a.length?`<h3>${t}${SRV?'':`: ${a.filter(i=>img(i.n)).length} de ${a.length}`}</h3>`+x+a.map(i=>pc(i.n,itI(i))).join(''):'';
  ht('itl',gr('Nas hunts marcadas',A,SRV?'':[...new Set(nm)].map(n=>pc(n,inner(n))).join(''))+gr('Os outros',B)+(SRV?`<h3>Mobs das hunts da lista</h3>`+[...MBS].map(n=>pc(n,inner(n),'pic')).join(''):''))}
 ht('oul',up?VK.map(v=>`<label class="sl on" style="--c:var(--${v})"><span class="of">${vi(v)}</span><span class="nm">${VOC[v]}</span><input type="file" data-p="${VOC[v]}" aria-label="Outfit de ${VOC[v]}" accept="image/png,image/gif,image/jpeg,image/webp"></label>`).join(''):'')}

// ---------- membros
function membros(){const n=Date.now(),b=boss(),my=myId(),al=alto(),a=Object.values(MR).sort((x,y)=>CO.indexOf(x.cg)-CO.indexOf(y.cg)||x.nick.localeCompare(y.nick));
 ht('ml',a.map(m=>{const k=L.filter(c=>c.e>n&&m.r[c.id]?.s==='v').length;
  return `<article class="mm pn" style="--c:var(--${m.voc})"><span class="of">${vi(m.voc,m.nick)}${noT(m)?OL:''}</span><div><b>${esc(m.nick)}</b>${(o=>o?` <span class="tag onl">${OL}Online${o===m.nick?'':' com '+esc(o)}</span>`:'')(noT(m))}${m.cg?` <span class="tag">${CG[m.cg]}</span>`:''}${m.id===my?' <span class="tag ok">Você</span>':''}<p class="sm dim">${VOC[m.voc]}, ${m.lvl?'level '+m.lvl:'<span class="hot">falta o level</span>'}</p>${m.lvl?`<p class="sm dim">Divide XP com ${xpLo(m.lvl)} a ${xpHi(m.lvl)}</p>`:''}${(e=>e?`<p class="sm xu">Subiu do ${e.de} para o ${e.a}, ${ha(e.t)}</p>`:'')(ups(n-7*D).find(e=>e.id===m.id))}${(e=>e?`<p class="sm mrc">${CAV}<span>${esc('Morreu'+praQ(e))}, <span class="nb">${qd(e.t)}</span></span></p>`:'')(mrt(n-7*D).find(e=>e.id===m.id))}<p class="sm">${k?'Confirmou '+pl(k,'hunt','hunts'):'Nenhuma hunt confirmada'}</p>${m.man?`<p class="sm dim">Colocado pelo líder.${al?' Só recebe cargo depois que entrar no site.':''}</p>`:''}</div>
  ${b&&m.man?`<form class="r fl_" data-fl="${esc(m.id)}"><input type="number" min="1" max="9999" inputmode="numeric" value="${m.lvl||''}" placeholder="Level" aria-label="Level de ${esc(m.nick)}"><button>Salvar level</button></form>`:''}
  ${m.id===my?'<div class="r">'+(OT?(m.of[m.nick.toLowerCase()]?'<button data-rd="">Trocar outfit</button>':'<button class="p" data-rd="">Escolher outfit</button>'):'')+'<button data-me="1">Trocar nick, vocação ou level</button></div>':m.own?'':`${al&&!m.man&&(own||m.cg!=='vice')?`<label class="crg">Cargo<select data-cg="${esc(m.id)}">${(own?['','adm','vice']:['','adm']).map(k=>`<option value="${k}" ${k===m.cg?'selected':''}>${CG[k]}</option>`).join('')}</select></label>`:''}${al&&(own||m.cg!=='vice')||b&&m.man?`<div class="r">${OT?`<button data-rd="${esc(m.id)}">Outfit</button>`:''}${F&&!m.man?`<button data-zp="${esc(m.id)}">Zerar PIN</button>`:''}<button data-mx="${esc(m.id)}">Remover</button></div>`:''}`}</article>`}).join('')||`<p class="dim">${gotM?'Ninguém entrou ainda.':esc(fail||'Carregando…')}</p>`);
 $('iv').hidden=!b;$('atl').hidden=!(F&&b&&a.length);$('lvi').hidden=!F;$('cgx').hidden=!b;if($('ivt'))$('ivt').hidden=!al;if(F&&b)ht('ivl',`<span class="dim" style="overflow-wrap:anywhere">${esc(F.link())}</span>`)}

// ---------- XP de cada dia (só no site com servidor)
// O servidor lê o ranking do Tibia de hora em hora e guarda, por dia de SS, a primeira e a última leitura de cada um ([dia, xp a, xp b, level a, level b, fonte, hora a, hora b]).
// A XP de um dia é a primeira leitura do dia seguinte menos a primeira dele; hoje, ou sem o dia seguinte, vale a última leitura. Morte tira XP, então o dia pode dar negativo. Fora do top 1000 do mundo, a conta é pelo level (≈)
let XP=null,xpV=-1,xpQ=0,xpE='',xpTd=false,xpC=[],xpS=null,xpRz=0,xpTec=false;
const kk=n=>{const a=Math.abs(n);return (n<-499?'−':'')+(a>=1e9?num((a/1e9).toFixed(2))+'kkk':a>=1e6?num((a/1e6).toFixed(a>=99.95e6?0:1))+'kk':a>=1e3?Math.round(a/1e3)+'k':String(Math.round(a)))};
const diaT=t=>{const s=lastSS(t),b=new Date(s+off(s));return b.getUTCFullYear()+'-'+p2(b.getUTCMonth()+1)+'-'+p2(b.getUTCDate())};
const xdl=d=>{const t=ssDay(d);return cap(fmt(t,{weekday:'short'}))+' '+fmt(t,{day:'2-digit',month:'2-digit'})};
const xpLv=l=>(50*l**3-300*l**2+850*l-600)/3; // XP mínima do level
async function xpBusca(j){if(!F||!j&&Date.now()-xpQ<3e5)return;xpQ=Date.now();
 try{const r=await F.xp(xpV);xpE='';if(r){XP=r;xpV=r.v}}catch(e){xpE=e?.message||'Não deu para ler a XP agora.'}
 xpAba()}
const xpDs=r=>r.map((x,i)=>{const[dia,a,b,la,lb,f,ta]=x,y=r[i+1],s=!!y&&y[0]===addD(dia,1);return{dia,x:(s?y[1]:b)-a,de:la,ate:s?y[3]:lb,ok:f==='h'&&(!s||y[5]==='h'),ta,fim:s?y[1]:b,f}});
const XPP=[['h','Hoje'],['o','Ontem'],['7','7 dias'],['30','30 dias'],['t','Tudo']];
const xpIn=(d,k,h)=>k==='h'?d===h:k==='o'?d===addD(h,-1):k==='t'||d>addD(h,-k);
// período escolhido: um dos botões ou as datas De e Até, em dias de Tibia (de um SS ao outro)
function xpPer(h,ini){const k=P.xpp==='d'&&P.xpd?.de&&P.xpd?.ate?'d':XPP.some(x=>x[0]===P.xpp)?P.xpp:'7',
  r=k==='h'?[h,h]:k==='o'?[addD(h,-1),addD(h,-1)]:k==='t'?[ini,h]:k==='d'?[P.xpd.de,P.xpd.ate]:[addD(h,1-k),h];
 return{k,de:r[0],ate:r[1]}}
const xpTit=p=>p.k==='h'?'hoje':p.k==='o'?'ontem':p.k==='t'?'desde o começo':p.k==='d'?(p.de===p.ate?'em '+xdl(p.de):`de ${xdl(p.de)} a ${xdl(p.ate)}`):'em '+XPP.find(x=>x[0]===p.k)[1];
// as datas escolhidas viram o período; um dia só é De e até no mesmo dia
// quem digita a data pelo teclado passa por datas pela metade: o acerto espera a pessoa sair do campo
function xpData(ev){const h=XP?.hoje||diaT(Date.now()),ok=v=>/^(19|20)\d\d-\d\d-\d\d$/.test(v);let a=$('xde').value,b=$('xat').value;if(!ok(a)||!ok(b))return false;
 if((a>h||b>h||a>b)&&xpTec&&ev?.type==='change')return true;
 if(a>h)a=h;if(b>h)b=h;if(a>b){if(ev?.target?.id==='xat')a=b;else b=a}
 P.xpp='d';P.xpd={de:a,ate:b};keep();xpAba();$('xde').value=a;$('xat').value=b;return true}
function xpAba(){if(!F||$('v-xp').hidden)return;
 const h=XP?.hoje||diaT(Date.now()),dias=new Map(),my=myId(),
  G=Object.values(MR).map(m=>{const d=XP?.p?.[m.nick.toLowerCase()];return{m,d:d?xpDs(d.r):[]}});
 G.forEach(g=>g.d.forEach(d=>{const o=dias.get(d.dia)||{dia:d.dia,x:0,ok:true,p:[]};o.x+=d.x;o.ok=o.ok&&d.ok;o.p.push([g.m,d]);dias.set(d.dia,o)}));
 // do dia mais velho ao de hoje; ≈ quando alguma parte veio da conta pelo level
 const DS=[...dias.values()].sort((a,b)=>a.dia<b.dia?-1:1),dz=o=>{const t=Math.min(...o.p.map(x=>x[1].ta));return t-ssDay(o.dia)>54e5?'desde as '+hm(t):''},q=(v,ok,t='')=>`<span${v<-499?' class="neg"':''} title="${esc((ok?'':'Estimado pelo level: ')+(v<0?'perdeu '+gp(Math.round(-v)):gp(Math.round(v)))+' de XP'+t)}">${ok?'':'≈'}${kk(v)}</span>`;
 const ini=DS[0]?.dia||h,pr=xpPer(h,ini),inR=d=>d>=pr.de&&d<=pr.ate;
 ht('xpi',XP?.t?`O Tibia atualiza o ranking de hora em hora. Última leitura às ${hm(XP.t)}, ${ha(XP.t)}.`:xpE?esc(xpE):XP?'Esperando a primeira leitura do ranking do Tibia, que sai em até 1 hora.':'Carregando a XP…');
 // números do topo: hoje, ontem, a semana e o maior dia da PT
 const hj=dias.get(h),on=dias.get(addD(h,-1)),s7=DS.filter(d=>xpIn(d.dia,'7',h)),t7=s7.reduce((s,d)=>s+d.x,0),rc=DS.length>1?DS.reduce((b,d)=>d.x>(b?.x||0)?d:b,null):null,
  lid=o=>{const t=o.p.slice().sort((a,b)=>b[1].x-a[1].x)[0];return t&&t[1].x>0?esc(t[0].nick)+' na frente':''},
  tile=(a,v,s,c='')=>`<div class="${c}"><span>${a}</span><b>${v}</b><small>${s}</small></div>`;
 ht('xpk',DS.length?tile('Hoje',hj?q(hj.x,hj.ok):'0',hj?(dz(hj)||'até agora')+(lid(hj)?', '+lid(hj):''):'ainda sem leitura')+tile('Ontem',on?q(on.x,on.ok):'—',on?lid(on)||'ninguém fez XP':'sem leitura')+tile('Últimos 7 dias',q(t7,s7.every(d=>d.ok)),s7.length>1?`média de ${kk(t7/s7.length)} por dia`:'contando desde hoje')+tile('Recorde da PT em um dia',rc?q(rc.x,rc.ok):'—',rc&&rc.x>0?(rc.dia===h?'hoje, até agora':xdl(rc.dia)):'ainda sem dia completo','rec'):'');
 $('xpv').hidden=!!DS.length||!XP;$('xpc').hidden=!XP;$('xff').hidden=!DS.length;$('xff').classList.toggle('cu',pr.k==='d');$('xgc').hidden=$('xtc').hidden=!DS.length;
 // o filtro: os botões e as datas, que mostram o período de agora (sem mexer na que a pessoa está digitando)
 ht('xpp',XPP.map(([v,t])=>`<button data-xpp="${v}" aria-pressed="${v===pr.k}">${t}</button>`).join(''));
 for(const[i,v]of[['xde',pr.de],['xat',pr.ate]]){const e=$(i);e.min=ini;e.max=h;if(document.activeElement!==e)e.value=v}
 // quem fez mais no período escolhido, com o recorde de cada um e quanto falta para o próximo level
 const R=G.map(g=>{const a=g.d.filter(d=>inR(d.dia)),u=g.d[g.d.length-1],rc=g.d.length>1?g.d.reduce((b,d)=>d.x>(b?.x||0)?d:b,null):null;return{...g,a,u,rc,x:a.reduce((s,d)=>s+d.x,0),ok:a.every(d=>d.ok)}}).sort((a,b)=>b.x-a.x||b.d.length-a.d.length||a.m.nick.localeCompare(b.m.nick)),mx=Math.max(1,...R.map(r=>r.x));
 $('xpt').textContent='Quem fez mais XP '+xpTit(pr);
 const tem=R.some(r=>r.x!==0);
 ht('xpl',R.map((r,i)=>{const m=r.m,l=Math.max(r.u?.ate||0,m.lvl||0),sb=r.a.length?r.a[r.a.length-1].ate-r.a[0].de:0,fal=r.u&&r.u.f==='h'&&r.u.dia===h&&r.u.ate===l&&l?xpLv(l+1)-r.u.fim:0,nv=r.rc&&r.rc.dia===h&&r.d.length>1&&r.rc.x>0,
   dt=[r.a.length>1?`média de ${kk(r.x/r.a.length)} por dia`:'',r.rc&&r.rc.x>0?`recorde ${kk(r.rc.x)}${r.rc.dia===h?' hoje':' em '+xdl(r.rc.dia)}`:'',fal>0?`faltam ${kk(fal)} para o ${l+1}`:''].filter(Boolean).join(' · ');
  return `<li style="--c:var(--${m.voc})"><span class="ps">${tem&&r.a.length?i+1+'º':''}</span><span class="of">${vi(m.voc,m.nick)}</span><span class="nm2"><b>${esc(m.nick)}${m.id===my?' <span class="tag ok">Você</span>':''}${nv?' <span class="tag lv">Recorde hoje</span>':''}</b><span class="sm dim">${VOC[m.voc]}${l?', level '+l:''}${sb>0?`, subiu ${pl(sb,'level','levels')}`:''}</span></span><span class="xv">${r.a.length?q(r.x,r.ok):'<span class="sm dim">sem leitura</span>'}</span><span class="br" aria-hidden="true"><i style="width:${(Math.max(0,r.x)/mx*100).toFixed(1)}%"></i></span>${dt?`<span class="xd">${dt}</span>`:''}</li>`}).join('')||`<li class="dim">${gotM?'Ninguém entrou ainda.':'Carregando…'}</li>`);
 // gráfico: os dias do período (os 90 últimos); período de menos de 7 dias mostra 2 semanas em volta dele, com os dias escolhidos em destaque
 const nd=Math.round((ssDay(pr.ate)-ssDay(pr.de))/864e5)+1,lg=nd>=7,fim=addD(pr.ate,7)<h?addD(pr.ate,7):h,C=(lg?DS.filter(d=>inR(d.dia)):DS.filter(d=>d.dia>addD(fim,-14)&&d.dia<=fim)).slice(-90);
 if(C.length>=3)xpGr(C,h,lg?null:inR);else{xpC=[];ht('xg',`<p class="dim" style="padding:6px 4px 10px">${DS.length<3?`O gráfico aparece com 3 dias de leitura (${DS.length===1?'falta 2':DS.length===2?'falta 1':'faltam 3'}).`:'Poucos dias com leitura nesse período para fazer o gráfico.'}</p>`)}
 $('xgs').textContent=C.length>=3?`${xdl(C[0].dia)} a ${C[C.length-1].dia===h?'hoje':xdl(C[C.length-1].dia)}`:'';
 // dia a dia: uma coluna por pessoa, a mais forte do dia em destaque e uma estrela no recorde de cada um
 const TD=DS.filter(d=>inR(d.dia)).reverse(),vs=xpTd?TD:TD.slice(0,14),cs=R.filter(r=>r.d.length),rd=new Map(cs.map(r=>[r.m.id,r.rc?.x>0?r.rc.dia:''])),mo=new Map(cs.map(r=>[r.m.id,new Set(r.m.mo.filter(e=>e.n.toLowerCase()===r.m.nick.toLowerCase()).map(e=>diaT(e.t)))])),ST='<svg class="xst" aria-hidden="true"><use href="#i-rec"/></svg><span class="vh"> recorde</span>';
 ht('xtw',TD.length?`<div class="tw"><table class="xt"><caption class="vh">XP de cada um por dia</caption><thead><tr><th scope="col">Dia</th>${cs.map(r=>`<th scope="col" style="--c:var(--${r.m.voc})"><span class="of">${vi(r.m.voc,r.m.nick)}</span>${esc(r.m.nick)}</th>`).join('')}<th scope="col">PT</th></tr></thead><tbody>${vs.map(o=>{const by=new Map(o.p.map(([m,d])=>[m.id,d])),top=Math.max(...o.p.map(x=>x[1].x));
  return `<tr${o.dia===h?' class="hj"':''}><th scope="row">${xdl(o.dia)}${o.dia===h||dz(o)?`<small>${[dz(o),o.dia===h?'até agora':''].filter(Boolean).join(', ')}</small>`:''}</th>${cs.map(r=>{const d=by.get(r.m.id);return d?`<td${d.x>0&&d.x===top&&o.p.length>1?' class="mx"':''}>${mo.get(r.m.id)?.has(o.dia)?CAV+'<span class="vh">morreu, </span>':''}${q(d.x,d.ok,`. Level ${d.de} → ${d.ate}`)}${rd.get(r.m.id)===o.dia?ST:''}</td>`:'<td class="dim">—</td>'}).join('')}<td class="xs">${q(o.x,o.ok)}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="dim" style="padding:4px 2px">Nenhum dia com leitura nesse período.</p>');
 $('xta').hidden=TD.length<=14;$('xta').textContent=xpTd?'Ver só os 14 mais recentes':`Ver todos os ${TD.length} dias`;
 // quem entra pela conta do level
 const es=R.filter(r=>r.u&&r.u.f==='l'),mw=Object.entries(XP?.m||{});
 ht('xpf',es.length?`${junta(es.map(r=>esc(r.m.nick)))} ${es.length>1?'estão':'está'} fora do top 1000 do mundo${mw.length===1?` (em ${esc(mw[0][0])}, o ranking vai até o level ${mw[0][1]})`:''}. Até entrar, a XP ${es.length>1?'deles':'dele'} é estimada pelo level e aparece com ≈.`:'')}
// colunas da PT por dia: a de hoje num azul mais escuro porque o dia não acabou, dia que perdeu XP desce em vermelho e o maior dia ganha o número em cima
function xpGr(C,h,sel){const box=$('xg'),W=Math.max(300,Math.round(box.clientWidth||640)-24),Hc=230,mt=20,mb=26,n=C.length,mv=Math.max(1,...C.map(d=>d.x)),mn=Math.min(0,...C.map(d=>d.x)),
  st=(v=>{const e=10**Math.floor(Math.log10(v)),f=v/e;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*e})((mv-mn)/4),tp=Math.ceil(mv/st)*st,bt=Math.floor(mn/st)*st,
  ml=Math.max(40,12+7.5*Math.max(kk(tp).length,kk(bt).length)),pw=W-ml-6,ph=Hc-mt-mb,bw=pw/n,w=Math.max(3,Math.min(24,bw-2)),y=v=>mt+(tp-v)/(tp-bt)*ph,E=sel?C.filter(d=>sel(d.dia)):C,rc=(E.length?E:C).reduce((b,d)=>d.x>b.x?d:b,(E.length?E:C)[0]),cada=Math.ceil(n/8),b0=y(0);
 let s=`<svg viewBox="0 0 ${W} ${Hc}" width="${W}" height="${Hc}" role="img" aria-label="XP da PT por dia, de ${xdl(C[0].dia)} a ${xdl(C[n-1].dia)}. Os números estão na tabela Dia a dia.">`;
 for(let v=bt;v<=tp+st/2;v+=st)s+=`<line x1="${ml}" x2="${W-6}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="gl${Math.abs(v)<st/2?' b0':''}"/><text x="${ml-8}" y="${(y(v)+4).toFixed(1)}" class="yt">${Math.abs(v)<st/2?'0':kk(v)}</text>`;
 C.forEach((d,i)=>{const cx=ml+bw*i+bw/2,x0=cx-w/2,yy=y(d.x),hh=Math.abs(b0-yy),r=Math.min(4,hh,w/2),R_=r.toFixed(1),ng=d.x<0;
  s+=`<g class="xq" data-i="${i}" tabindex="0" aria-label="${esc(xdl(d.dia)+': '+(d.ok?'':'cerca de ')+(d.x<0?'perdeu '+kk(-d.x):kk(d.x))+(d.dia===h?', até agora':''))}"><rect class="hit" x="${(ml+bw*i).toFixed(1)}" y="${mt}" width="${bw.toFixed(1)}" height="${ph}"/>${hh>.5?`<path class="bx${ng?' ng':d.dia===h?' hj':''}${sel&&!sel(d.dia)?' fd':''}" d="M${x0.toFixed(1)} ${b0.toFixed(1)}V${(ng?yy-r:yy+r).toFixed(1)}a${R_} ${R_} 0 0 ${ng?0:1} ${R_} ${ng?'':'-'}${R_}h${(w-2*r).toFixed(1)}a${R_} ${R_} 0 0 ${ng?0:1} ${R_} ${ng?'-':''}${R_}V${b0.toFixed(1)}Z"/>`:''}</g>`;
  if((n-1-i)%cada===0)s+=`<text x="${cx.toFixed(1)}" y="${Hc-6}" class="xl">${d.dia===h?'hoje':+d.dia.slice(8)}</text>`;
  if(d===rc&&d.x>0)s+=`<text x="${cx.toFixed(1)}" y="${(yy-7).toFixed(1)}" class="vl">${kk(d.x)}</text>`});
 xpC=C;xpS=sel;ht('xg',s+'</svg><div id="xtt" hidden></div>')}
// o número de cada coluna ao passar o dedo ou o mouse, ou ao chegar pelo teclado
function xpTip(e){const t=$('xtt'),g=e.target.closest?.('.xq'),d=g&&xpC[+g.dataset.i];if(!t)return;if(!d){t.hidden=true;return}
 const h=XP?.hoje||diaT(Date.now()),el=(tg,tx,c)=>{const x=document.createElement(tg);x.textContent=tx;if(c)x.className=c;return x};
 t.replaceChildren(el('b',(d.ok?'':'≈')+kk(d.x)),el('span',xdl(d.dia)+(d.dia===h?', até agora':''),'dim'),...d.p.slice().sort((a,b)=>b[1].x-a[1].x).map(([m,x])=>{const r=el('span','','tr');r.append(el('b',(x.ok?'':'≈')+kk(x.x)),document.createTextNode(m.nick));return r}));
 t.hidden=false;const bx=$('xg').getBoundingClientRect(),gr=g.getBoundingClientRect();t.style.left=Math.max(4,Math.min(gr.left-bx.left+gr.width/2-t.offsetWidth/2,bx.width-t.offsetWidth-4))+'px'}

// ---------- divisor de loot: lê o texto que o Party Hunt copia e diz quem paga quem
// a conta é a mesma do TibiaMaps: o balance total dividido igual, sem quebrar gp, e na ordem em que o jogo lista as pessoas
const gp=n=>n.toLocaleString('pt-BR'),LK_=/(session data|session|loot type|loot|supplies|balance|damage|healing)\s*:/gi;
function leL(t){t=String(t||'').slice(0,2e4).replace(/[`*>|]/g,' ').replace(/\s+/g,' ').trim();
 const x={t,solo:/xp gain|killed monsters|looted items/i.test(t),quando:'',tipo:''};let g=[],b=null,nome='',k='',i=0,m;
 // cada pedaço é o valor de um campo; o que sobra depois do número é o nick da próxima pessoa
 const usa=v=>{if(!k){nome=v;return}
  if(k==='session data'){if(g.some(q=>q.n))x.duas=true;g=[];b=null;nome='';x.quando=v;return}
  if(k==='session'||k==='loot type'){if(k!=='session')x.tipo=v;nome='';return}
  if(k==='loot')g.push(b={n:nome});nome='';const r=/^(-?\d[\d.,]*)\s*(.*)$/.exec(v);if(!b||!r)return;b[k]=+r[1].replace(/[.,]/g,'');nome=r[2]};
 LK_.lastIndex=0;while(m=LK_.exec(t)){usa(t.slice(i,m.index).trim());k=m[1].toLowerCase();i=LK_.lastIndex}usa(t.slice(i).trim());
 const u=new Map();for(const q of g){const n=nk(q.n.replace(/\(leader\)/i,''));if(!n||q.loot===undefined||q.supplies===undefined)continue;
  const s=q.loot-q.supplies;u.set(n.toLowerCase(),{n,ld:/\(leader\)/i.test(q.n),lo:q.loot,su:q.supplies,b:q.balance??s,ruim:q.balance!==undefined&&q.balance!==s,d:q.damage||0,h:q.healing||0})}
 x.p=[...u.values()];const T=g.find(q=>!q.n&&q.loot!==undefined),so=c=>x.p.reduce((a,q)=>a+q[c],0);
 x.falta=!!T&&(so('lo')!==T.loot||T.supplies!==undefined&&so('su')!==T.supplies);
 const w=/(\d{4})-(\d\d)-(\d\d), (\d\d):(\d\d)(?::\d\d)? to (?:(\d{4})-(\d\d)-(\d\d), )?(\d\d):(\d\d)/.exec(x.quando);
 if(w){const[,a,c,d,e,f,A,C,D_,E,G]=w;x.s=new Date(a,c-1,d,e,f).getTime();x.e=new Date(A||a,(C||c)-1,D_||d,E,G).getTime();if(!A&&x.e<x.s)x.e+=D}
 return x}
function divL(p){const t=p.reduce((a,q)=>a+q.b,0),c=Math.floor(t/p.length),de=p.filter(q=>q.b>c).map(q=>[q.n,q.b-c]),pg=[];let i=0;
 for(const q of p)for(let f=c-q.b;f>0;){const d=de[i],v=Math.min(f,d[1]);pg.push({de:d[0],pa:q.n,v});f-=v;d[1]-=v;if(!d[1])i++}
 return{t,c,pg}}
// a hunt do site em que essa sessão aconteceu: mesmo horário e pelo menos metade das pessoas
const huntL=x=>x.s&&L.find(c=>Math.min(c.e,x.e)-Math.max(c.s,x.s)>(x.e-x.s)/2&&x.p.filter(q=>Object.values(MR).some(m=>m.r[c.id]?.s==='v'&&m.r[c.id].n.toLowerCase()===q.n.toLowerCase())).length*2>=x.p.length);
const vocL=n=>{n=n.toLowerCase();for(const m of Object.values(MR)){if(m.nick.toLowerCase()===n)return m.voc;const c=m.ch.find(c=>c.n.toLowerCase()===n);if(c)return c.v}return ''};
let tL='',foraL=new Set(),copL=new Set(),contaL=null;
try{const o=JSON.parse(localStorage.getItem('claims-loot')||'{}');tL=String(o.t||'');foraL=new Set(Array.isArray(o.f)?o.f:[])}catch{}
const guardaL=()=>{try{tL?localStorage.setItem('claims-loot',JSON.stringify({t:tL.slice(0,2e4),f:[...foraL]})):localStorage.removeItem('claims-loot')}catch{}};
const LEX=`Session data: From 2026-12-20, 20:00:00 to 2026-12-20, 23:12:00
Session: 03:12h
Loot Type: Leader
Loot: 9,876,543
Supplies: 3,210,987
Balance: 6,665,556
Knight Exemplo (Leader)
	Loot: 7,641,976
	Supplies: 1,409,753
	Balance: 6,232,223
	Damage: 7,000,222
	Healing: 1,000,333
Sorcerer Exemplo
	Loot: 1,234,567
	Supplies: 901,234
	Balance: 333,333
	Damage: 9,000,111
	Healing: 1,000
Druid Exemplo
	Loot: 1,000,000
	Supplies: 900,000
	Balance: 100,000
	Damage: 5,000,333
	Healing: 4,000,444`;
function loot(){const x=leL(tL),p=x.p.filter(q=>!foraL.has(q.n.toLowerCase())),sm=n=>`<p class="hot">${n}</p>`;const z=p.length>1?divL(p):null;contaL=z&&{x,...z};$('lli').hidden=!tL;$('ltx').classList.toggle('c',!!z);
 if(!tL.trim()){$('lst').textContent='';return ht('lrs',`<h3>Como copiar no Tibia</h3><div class="mw" aria-hidden="true"><b>Party Hunt<i>≡</i></b><span>Session:<i>03:12h</i></span><span>Loot Type:<i>Leader</i></span><span>Loot:<i>9,876,543</i></span><span>Supplies:<i>3,210,987</i></span><span>Balance:<i>6,665,556</i></span><div><span>Reset Data of Last Session</span><b>Copy To Clipboard</b></div></div><ol><li>No jogo, abra a janela <b>Party Hunt</b>.</li><li>Clique no menu do topo dela e escolha <b>Copy To Clipboard</b>.</li><li>Cole o texto aqui. O site diz na hora quem paga quem.</li></ol>`)}
 if(x.p.length<2){$('lst').textContent='';return ht('lrs',sm(x.solo?'Esse texto é do Hunt Analyser de uma pessoa só. Copie o da janela Party Hunt.':x.p.length?`Só achei uma pessoa no texto (${esc(x.p[0].n)}). Copie de novo o Party Hunt inteiro.`:'Não reconheci esse texto. Ele começa com "Session data" e traz Loot, Supplies e Balance de cada pessoa.')+'<p class="dim sm" style="margin-top:8px">No jogo: janela Party Hunt, menu do topo, Copy To Clipboard.</p>')}
 const r=contaL,eu=new Set((m=>m?[m.nick,...m.ch.map(c=>c.n)]:[])(me()).map(n=>n.toLowerCase())),sd=x.p.reduce((a,q)=>a+q.d,0),sh=x.p.reduce((a,q)=>a+q.h,0),h=huntL(x),pc=(a,b)=>Math.round(a/b*100)+'%';
 const cab=r?`<div class="ltt"><div class="${r.c<0?'mal':''}"><span>${r.c<0?'Cada um perde':'Cada um fica com'}</span><b>${gp(Math.abs(r.c))} gp</b></div><div><span>Balance total</span><b>${gp(r.t)} gp</b></div><div><span>Pessoas</span><b>${p.length}</b></div></div><p class="sm dim">Já com os supplies de cada um pagos.${x.s?` ${h?esc(h.hunt)+', ':''}${fmt(x.s,{day:'numeric',month:'long'})}, ${hm(x.s)} às ${hm(x.e)}.`:''}${x.tipo&&x.tipo.length<20?` Preços do Party Hunt (Loot Type: ${esc(x.tipo)}).`:''}</p>`:sm('Deixe pelo menos duas pessoas na divisão.');
 const av=[x.duas?'O texto tem mais de uma hunt. Usei a última.':'',x.falta?'A soma das pessoas não bate com o total da sessão. Confira se o texto foi copiado inteiro.':'',...x.p.filter(q=>q.ruim).map(q=>`O Balance de ${esc(q.n)} não é o Loot menos os Supplies. Confira esse número.`)].filter(Boolean).map(sm).join('');
 const pag=!r?'':r.pg.length?`<h3>Quem paga quem</h3><ul class="lpg">${r.pg.map((q,i)=>{const a=eu.has(q.de.toLowerCase()),b=eu.has(q.pa.toLowerCase()),v=vocL(q.de),c=copL.has(i);return `<li><button data-tr="${i}" class="${a?'eu':''}" title="Copiar o transfer para o NPC do banco"><span class="of" style="--c:var(--${v||'LV'})">${v?vi(v,q.de):ico('i-eu')}</span><span><span><b>${a?'Você':esc(q.de)}</b> paga <b class="din">${gp(q.v)} gp</b> para <b>${b?'você':esc(q.pa)}</b></span><code>transfer ${q.v} to ${esc(q.pa)}</code></span><span class="cpy ${c?'ok':''}">${c?okI+'Copiado':'Copiar'}</span></button></li>`}).join('')}</ul><p class="sm dim">Toque na linha para copiar. No banco do Tibia, diga hi, cole o transfer e confirme com yes.</p><div class="r"><button class="p" data-lt="tudo">Copiar tudo para o grupo</button></div>`:'<p>Ninguém precisa pagar nada: todo mundo já está com o mesmo balance.</p>';
 ht('lrs',cab+av+pag+`<h3>Quem entra na divisão</h3><p class="sm dim">Desmarque quem não divide, por exemplo quem saiu no começo.</p><div class="lqm">${x.p.map(q=>{const v=vocL(q.n),k=q.n.toLowerCase();return `<label><input type="checkbox" data-lq="${esc(k)}" ${foraL.has(k)?'':'checked'}><span class="nq"><b${v?` style="color:var(--${v})"`:''}>${esc(q.n)}</b>${q.ld?' <span class="sm dim">líder</span>':''}${sd||sh?`<span class="sm dim">${[sd?'dano '+pc(q.d,sd):'',sh?'cura '+pc(q.h,sh):''].filter(Boolean).join(', ')}</span>`:''}</span><span>Loot<b>${gp(q.lo)}</b></span><span>Supplies<b>${gp(q.su)}</b></span><span>Balance<b class="${q.b<0?'hot':''}">${gp(q.b)}</b></span></label>`}).join('')}</div>`);
 const s=r?`${r.c<0?'Cada um perde':'Cada um fica com'} ${gp(Math.abs(r.c))} gp. ${r.pg.length?pl(r.pg.length,'pagamento','pagamentos'):'Ninguém paga nada'}.`:'';if($('lst').textContent!==s)$('lst').textContent=s}
function novoL(t,rola){if(t)hide();if(t!==tL){const a=leL(t).p.map(q=>q.n.toLowerCase());copL.clear();if(![...foraL].every(n=>a.includes(n)))foraL.clear()}tL=t;if($('ltx').value!==t)$('ltx').value=t;guardaL();loot();
 if(rola&&contaL&&innerWidth<900)$('lrs').scrollIntoView({behavior:'smooth',block:'start'})}
const copia=async(t,ok)=>{try{await navigator.clipboard.writeText(t);toast(ok);return true}catch{toast('O navegador não deixou copiar.');return false}};
// o texto que vai para o grupo: os transfers de cada pessoa, juntos
const grupoL=()=>{const{x,c,pg}=contaL,h=huntL(x),g=new Map();for(const q of pg)g.set(q.de,[...(g.get(q.de)||[]),`transfer ${q.v} to ${q.pa}`]);
 return `Loot${h?' de '+h.hunt:' da hunt'}${x.s?`, ${fmt(x.s,{day:'2-digit',month:'2-digit'})}, ${hm(x.s)} às ${hm(x.e)}`:''}\n${c<0?'Cada um perde':'Cada um fica com'} ${gp(Math.abs(c))} gp\n\n`+[...g].map(([n,a])=>n+' paga:\n'+a.join('\n')).join('\n\n')};
async function botL(k){if(k==='ex')return novoL(LEX,1);
 if(k==='limpa'){const o=tL,f=foraL;foraL=new Set();novoL('');$('ltx').focus();return toast('Texto apagado.',()=>{novoL(o);foraL=f;guardaL();loot()})}
 if(k==='cola'){try{const t=await navigator.clipboard.readText();if(!t.trim())return toast('Não tem nada copiado. No jogo, use Copy To Clipboard no Party Hunt.');return novoL(t,1)}catch{$('ltx').focus();return toast('Clique no campo e cole com Ctrl+V.')}}
 if(k==='tudo'&&contaL)copia(grupoL(),'Copiado. Cole no grupo da PT.')}
$('ltx').value=tL;$('ltx').oninput=e=>novoL($('ltx').value,e.inputType==='insertFromPaste');
document.addEventListener('change',e=>{const k=e.target.dataset?.lq;if(!k)return;e.target.checked?foraL.delete(k):foraL.add(k);copL.clear();guardaL();loot();document.querySelector(`[data-lq="${CSS.escape(k)}"]`)?.focus({preventScroll:true})});

// ---------- avisos
let ctx=null,sing=0,last=Date.now();
const wake=()=>{try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().then(()=>{sBtn();toca()},()=>{})}catch{}sBtn();toca()};
function sBtn(){$('snd').textContent=!P.snd?'Som desligado':ctx?.state==='running'?'Som ligado':'Toque para liberar o som';$('snd').setAttribute('aria-pressed',P.snd);const u=P.up!==false;$('ups').textContent=u?'Som de up ligado':'Som de up desligado';$('ups').setAttribute('aria-pressed',u);const o=P.mo!==false;$('mos').textContent=o?'Som de morte ligado':'Som de morte desligado';$('mos').setAttribute('aria-pressed',o);$('ups').disabled=$('mos').disabled=!P.snd;$('mor').hidden=!F}
function bell(){if(!P.snd||ctx?.state!=='running')return;[[659,0],[880,.18],[1319,.36]].forEach(([f,d])=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+d;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.75)})}
// som de up, feito na hora e sem arquivo: notas subindo, um acorde aberto e um brilho no fim
function fanfarra(c=ctx){const t0=c.currentTime+.03,m=c.createGain(),f=c.createBiquadFilter();m.gain.value=.75;f.type='lowpass';f.frequency.setValueAtTime(1700,t0);f.frequency.exponentialRampToValueAtTime(8000,t0+.5);f.connect(m).connect(c.destination);
 const nota=(hz,t,d,v,tipo='triangle',des=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.value=hz;o.detune.value=des;g.gain.setValueAtTime(.0001,t0+t);g.gain.exponentialRampToValueAtTime(v,t0+t+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+t+d);o.connect(g).connect(f);o.start(t0+t);o.stop(t0+t+d+.03)};
 [392,523.25,659.25,783.99].forEach((h,i)=>{nota(h,i*.085,.24,.34);nota(h,i*.085,.17,.1,'sawtooth',6)});
 [[523.25,.2],[783.99,.2],[1046.5,.27],[1318.5,.17]].forEach(([h,v],i)=>{nota(h,.35+i*.012,1.25,v);nota(h,.35,.75,v*.28,'sawtooth',i%2?7:-7)});nota(130.81,.35,.55,.34,'sine');
 [2093,2637,3136,4186].forEach((h,i)=>nota(h,.52+i*.09,.4,.075,'sine'))}
// som de morte: três notas graves descendo, como sino ao longe
function dobre(c=ctx){const t0=c.currentTime+.03,m=c.createGain(),f=c.createBiquadFilter();m.gain.value=.8;f.type='lowpass';f.frequency.setValueAtTime(3200,t0);f.frequency.exponentialRampToValueAtTime(700,t0+2.4);f.connect(m).connect(c.destination);
 const nota=(hz,t,d,v,tipo='sine')=>{const o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.value=hz;g.gain.setValueAtTime(.0001,t0+t);g.gain.exponentialRampToValueAtTime(v,t0+t+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+t+d);o.connect(g).connect(f);o.start(t0+t);o.stop(t0+t+d+.03)};
 [[392,0,1.1],[311.13,.42,1.2],[261.63,.84,1.9]].forEach(([h,t,d],i)=>{const v=.27+i*.03;nota(h,t,d,v,'triangle');nota(h/2,t,d,v*.7);nota(h*2.4,t,d*.5,v*.3);nota(h*3.01,t,d*.35,v*.2)})}
// toca uma vez para cada leva de novidades, um som depois do outro; se o navegador ainda não liberou o som, toca no primeiro toque enquanto a mensagem está na tela
let livre=0;const ouviu=a=>{a.ou=Math.max(a.ou,a.n);a.n=0;try{localStorage.setItem(a.o,a.ou)}catch{}};
function toca(){if(!P.snd||sing||ctx?.state!=='running'||ctx.currentTime<livre)return;const a=AVS.find(a=>a.n&&P[a.k]!==false&&(document.hidden||a===atual));if(!a)return;const novo=a.n>a.ou;ouviu(a);if(novo){livre=ctx.currentTime+2.8;a.s()}}
const T0=document.title;
function quiet(){clearInterval(sing);sing=0;document.title=T0}
function alarm(k,h,t){quiet();$('ak').textContent=k;$('ah').textContent=h;$('at').textContent=t;if($('av').open)$('av').close();$('av').showModal();let i=0;bell();document.title='⚔ '+k+' '+h;
 sing=setInterval(()=>{if(++i>20)return quiet();bell();document.title=i%2?T0:'⚔ '+k+' '+h},2000)}
const names=a=>{const l=a.filter(v=>v==='LV').length;return [...a.filter(v=>v!=='LV').map(v=>VOC[v]),...(l?[pl(l,'vaga livre','vagas livres')]:[])].join(', ')};
function check(){const n=Date.now();for(const c of L){if(P.aw==='*v'&&me()?.r[c.id]?.s!=='v')continue;
 const ev=[...P.leads.map(m=>[c.s-m*6e4,m===60?'Falta 1 hora':`Faltam ${m} minutos`]),[c.s,'Começou agora'],[c.e-6e5,'Acaba em 10 minutos'],[c.e,'Claim encerrado']];
 for(const[t,k]of ev)if(t>last&&t<=n&&n-t<3e5){const r=roster(c);alarm(k,c.hunt,`${hm(c.s)} às ${hm(c.e)}.${t<=c.s&&r.k?' Na PT: '+r.sl.filter(x=>x.p).map(x=>x.p.n).join(', ')+'.':''}${t<=c.s&&r.miss.length?' Falta '+names(r.miss)+'.':''}`)}}
 last=n}
function avisos(){ht('ld','<span>Avisar antes:</span>'+[60,30,15,5].map(m=>`<button data-l="${m}" aria-pressed="${P.leads.includes(m)}">${m===60?'1 hora':m+' min'}</button>`).join(''));
 ht('aw','<span>Avisar de:</span>'+[['','Todas as hunts'],['*v','Só as que confirmei']].map(([k,t])=>`<button data-aw="${k}" aria-pressed="${k===(P.aw==='*v'?'*v':'')}">${t}</button>`).join(''));sBtn()}

function head(){const m=me();ht('me',m?`<b style="color:var(--${m.voc});display:flex">${vi(m.voc,m.nick)}</b><span>${esc(m.nick)}</span>`:'Entrar');$('me').className=m?'':'p';$('me').setAttribute('aria-label',m?`${m.nick}, ${VOC[m.voc]}. Trocar nick ou vocação`:'Entrar com nick e vocação');$('me2').hidden=!!m}
function all(){lvr();head();rail();hero();list();agenda();ligados();evol();morto();rFa();week();cls();membros();xpAba();loot();avisos();if(sid)rsh();
 if(want&&L.some(c=>c.id===want)){const w=want;want=null;sheet(w)}}
let mi_=-1;
function tick(){const n=Date.now(),m=new Date(n).getMinutes();clock();check();subiu();
 if(hc){const on=hc.s<=n;if(n>=hc.e||on!==hc.on)return all();ht('cd',blocks((on?hc.e:hc.s)-n))}
 if(m!==mi_){if(!(m%10))ohi=0;if(mi_>=0)all();mi_=m;if(F&&!$('v-xp').hidden&&!document.hidden)xpBusca()}}

// ---------- gravação: uma por vez em cada documento
const Q={};
function wr(path,op,d){const f=()=>op==='delete'?db.doc(path).delete():db.doc(path)[op](d);return Q[path]=(Q[path]||Promise.resolve()).then(f,f)}
async function save(path,op,d){if(!db){toast('Ainda sem conexão com os dados. Tente de novo em alguns segundos.');return false}
 try{await wr(path,op,d);return true}catch(e){const c=e?.code;
  if(F){if(c==='sessao'){sai();toast('Entre de novo com seu nick e PIN.')}else toast(e?.message||'Não deu para salvar agora. Tente de novo em alguns segundos.');return false}
  if(c==='invalid_argument'&&!own){RO=true;all();toast('Sua conta ainda não pode salvar aqui. Peça ao líder um convite por e-mail como Editor e abra de novo.')}
  else toast(c==='quota_exceeded'?'O espaço de dados do site encheu. Apague hunts antigas e tente de novo.':'Não deu para salvar agora. Tente de novo em alguns segundos.');return false}}
// pedidos ao servidor que não são gravação de documento
const vai=async f=>{try{await f();return true}catch(e){toast(e?.message||'Não deu certo agora. Tente de novo em alguns segundos.');return false}};
const sai=()=>{uid=null;own=false;all()};
const hide=()=>{clearTimeout(toT);try{$('to').hidePopover?.()}catch{}$('to').hidden=true};
function toast(t,u){hide();$('tt').textContent=t;undo=u||null;$('tu').hidden=!u;const d=[...document.querySelectorAll('dialog[open]')].pop()||document.body;if($('to').parentNode!==d)d.append($('to'));$('to').hidden=false;try{$('to').showPopover?.()}catch{}toT=setTimeout(hide,u?9000:6000)}
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{if(d.contains($('to'))){const t=$('tt').textContent,u=undo,v=!$('to').hidden;hide();document.body.append($('to'));if(v)toast(t,u)}}));

// ---------- presença
async function ans(i,s,ch){const c=L.find(x=>x.id===i),m=me();if(!c)return;if(!m)return login({i,s});
 const o=m.r[i],p={...(ch||(o?{n:o.n,v:o.v,l:o.l}:{n:m.nick,v:m.voc,l:m.lvl}))},out=!ch&&o?.s===s;
 if(s==='v'&&o?.s!=='v'&&shut(c))return toast('Esta hunt acabou de fechar. Veja as outras em Disponíveis.');
 if(!out&&o)p.l=lvA(m,o)||p.l;
 if(s==='v'&&!out){if(!p.l)return login({i,s,lv:1});const fx=xpF(c,roster(c),m.id);if(o?.s!=='v'&&!cabe(fx,p.l))return toast(`Level ${p.l} não divide XP em ${c.hunt}. Precisa ser de ${fx.a} a ${fx.b}.`)}
 const nw={s,t:o&&o.s===s&&o.v===p.v?o.t:Date.now(),n:p.n,v:p.v,l:p.l||0};tch(i);
 if(!await save('members/'+m.id,'update',{r:{[i]:out?null:nw}}))return;
 const y=me();if(y){if(out)delete y.r[i];else y.r[i]=nw;all()}
 const volta=()=>{tch(i);return save('members/'+m.id,'update',{r:{[i]:o}})};
 if(out)return toast('Você saiu da lista: '+c.hunt,volta);
 if(s!=='v')return toast(o?.s==='v'?`Você saiu da PT: ${c.hunt}`:`${AN[s]}: ${c.hunt}`,o?.s==='v'?volta:null);
 const x=L.find(q=>q.id!==i&&q.s<c.e&&q.e>c.s&&me()?.r[q.id]?.s==='v'),R=roster(c),rs=R.rs.some(q=>q.id===m.id);
 toast(`Presença confirmada: ${c.hunt}, com ${p.n} (${VOC[p.v]}, level ${p.l}).`+(rs?` Você ficou na reserva: sem vaga de ${VOC[p.v]} no momento.`:R.full?' A PT completou e a hunt fechou.':'')+(x?` Atenção: bate com ${x.hunt}, ${hm(x.s)} às ${hm(x.e)}.`:''))}
// avisa o que os outros mudaram enquanto a página está aberta
let seenF=null,seenC=null;
function news(){if(!got||!gotM)return;const r={},f={},n=Date.now();let t='';for(const m of Object.values(MR))for(const k in m.r)if(m.r[k].s==='v')r[m.id+' '+k]=m.r[k].n;
 if(seenR&&boss())for(const k in r)if(!(k in seenR)){const[a,b]=k.split(' '),c=L.find(x=>x.id===b);if(a!==myId()&&c&&!MR[a].man)t=`${r[k]} vai: ${c.hunt}, ${rel(c.s)} às ${hm(c.s)}.`+(roster(c).full?' A PT completou e a hunt fechou.':'')}
 for(const c of L)if(c.e>n)f[c.id]=shut(c);
 if(seenF&&!t&&(me()||boss()))for(const i in f)if(i in seenF&&f[i]!==seenF[i]&&n-(MX[i]||0)>4000){const c=L.find(x=>x.id===i);t=`${!f[i]?'Abriu vaga':roster(c).full?'PT completa':'Hunt fechada'}: ${c.hunt}, ${rel(c.s)} às ${hm(c.s)}.`}
 const mc=me()?.cg??null;if(seenC!==null&&mc&&mc!==seenC)t=`Agora você é ${CG[mc]} no site.`;seenC=mc;
 seenR=r;seenF=f;if(t)toast(t)}

// ---------- líder: quantas pessoas, fechar e reabrir
// a vaga muda na hora na tela; no banco vai uma gravação por vez, sempre com o último valor
const PD={};
async function setPt(c,pt){const p=PD[c.id]??={o:c.pt};p.v=pt;c.pt=pt;tch(c.id);all();if(p.run)return;p.run=true;let ok=true,x;
 while(ok&&x!==p.v){x=p.v;ok=await save('claims/'+c.id,'update',{pt:x})}
 delete PD[c.id];if(!ok){const q=L.find(y=>y.id===c.id);if(q)q.pt=p.o;all()}}
function pes(c,n){const r=roster(c),o=c.pt,pt={...o};let t;
 if(n>0){if(r.n>=MAX)return toast(`O máximo é ${MAX} pessoas.`);pt.LV++;t='entrou uma vaga livre, para qualquer classe'}
 else{const e=[...r.sl].reverse().find(x=>!x.p);if(!e)return toast('A PT está completa. Tire alguém antes de diminuir.');if(r.n<2)return toast('A hunt precisa de pelo menos uma vaga.');pt[e.v]--;t='saiu a vaga '+(e.v==='LV'?'livre':'de '+VOC[e.v])}
 setPt(c,pt);toast(`${c.hunt} agora é para ${pl(r.n+n,'pessoa','pessoas')}: ${t}.`,()=>{const q=L.find(x=>x.id===c.id);if(q)setPt(q,o)})}
async function lk_(c){const st=c.st,fe=!c.fe,up=(a,s)=>{tch(c.id);return save('claims/'+c.id,'update',{fe:a||null,st:s})};
 if(!await up(fe,fe?'ok':st))return;const r=roster(c);
 toast(fe?`Hunt fechada: ${c.hunt}. Ninguém mais entra.`:r.full?`Hunt reaberta: ${c.hunt}. A PT está completa, use o + para abrir vaga.`:`Hunt reaberta: ${c.hunt}. Ela voltou para as disponíveis.`,()=>up(!fe,st))}

// ---------- entrar com nick e vocação
function lvr(){const v=voc(),h=VK.map(v=>`<label style="--c:var(--${v})"><span class="of">${vi(v)}</span>${VOC[v]}<input type="radio" name="voc" value="${v}"></label>`).join('');if(HT.lv===h)return;ht('lv',h);if(v)document.querySelector(`#lv [value=${v}]`).checked=true}
const voc=()=>document.querySelector('#lv :checked')?.value||'';
function lfill(c){$('lnick').value=c.n||'';$('llvl').value=c.l||'';document.querySelectorAll('#lv input').forEach(i=>i.checked=i.value===c.v)}
let lmd='n';
// fora do Claude: primeira vez pede nick, vocação e PIN; quem já tem cadastro só nick e PIN
function lmode(){const e=lmd==='e'&&!me();document.querySelectorAll('[data-md]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.md===lmd));for(const i of['lvf','lll'])$(i).hidden=e;$('lch').hidden=e||!$('lch').innerHTML;$('lm').textContent='';
 $('lok').textContent=me()?'Salvar':e?'Entrar':'Criar cadastro';$('lpt').textContent=me()?'Trocar PIN (deixe vazio para manter)':e?'PIN':'Crie um PIN de 4 a 6 números';$('lph').hidden=!!me();$('lph').textContent=e?'Esqueceu? Peça ao líder para zerar o seu PIN.':'Serve para entrar em outro aparelho. Não use a senha do Tibia.'}
function login(p){pend=p||null;adopt='';const m=me(),one=!!(m&&p?.ch),r=one?m.r[p.i]:null;
 $('lgt').textContent=one?'Com qual personagem?':m?'Seu personagem':'Entrar na SND';
 $('lgs').textContent=one?'Vale só para esta hunt.':m?'É o que a PT vê quando você confirma presença.':p?'Diga quem você é para confirmar a presença.':'Escolha o nick e a vocação que a PT vai ver.';
 if(p?.lv)$('lgs').textContent='Falta o seu level. É ele que mostra se a PT divide XP.';$('lnm').textContent='';
 lfill(r?{n:r.n,v:r.v,l:lvA(m,r)}:m?{n:m.nick,v:m.voc,l:m.lvl}:{});
 const a=m?m.ch.map((c,i)=>['c'+i,c.n,c.v]):Object.values(MR).filter(x=>x.man||x.id===lk||(!uid&&x.id.startsWith('k_'))).map(x=>[x.id,x.nick,x.voc]);
 ht('lch',(m?a.length>1:a.length)?`<span class="dim sm" style="width:100%">${m?'Seus personagens':'Já está na lista? Toque no seu nick.'}</span>`+a.map(([i,n,v])=>`<button type="button" data-lc="${esc(i)}"><b style="color:var(--${v});display:flex">${vi(v,n)}</b>${esc(n)}</button>`).join(''):'');
 $('lch').hidden=!$('lch').innerHTML;$('lok').textContent=m?'Salvar':'Entrar';$('lno').textContent=m?'Cancelar':'Só olhar';$('lout').hidden=!(m&&!uid&&!one);$('lm').textContent='';
 if(F){const z=!m&&F.vazio;$('lmd').hidden=!!m||z;$('lpin').value='';$('lpl').hidden=one;if(z){lmd='n';$('lgt').textContent='Crie o cadastro do líder';$('lgs').textContent='Você é o primeiro a entrar, então vira o líder: marca as hunts e cuida das vagas.'}$('lout').hidden=!m||one;$('lout').textContent='Sair deste aparelho';$('lno').hidden=z;lmode()}
 if(!$('lg').open)$('lg').showModal();$('lg').scrollTop=0}
$('lf').onsubmit=async e=>{e.preventDefault();const n=nk($('lnick').value),v=voc(),l=Math.min(9999,Math.max(0,Math.floor(+$('llvl').value)||0)),m=me(),one=!!(m&&pend?.ch),say=t=>{$('lm').textContent=t};
 if(!n){say('Digite o seu nick.');$('lnick').focus();return}
 const pin=F?$('lpin').value.trim():'',ent=F&&!m&&lmd==='e';
 if(!v&&!ent)return say('Escolha a sua vocação.');
 if(F&&!one&&(m?pin:true)&&!/^\d{4,6}$/.test(pin)){say('O PIN tem de 4 a 6 números.');$('lpin').focus();return}
 if(!ent&&l<1){say('Digite o level. É ele que mostra quem divide XP.');$('llvl').focus();return}
 if(one){const c=L.find(x=>x.id===pend.i),fx=c&&xpF(c,roster(c),m.id);if(c&&!cabe(fx,l))return say(`Level ${l} não divide XP nesta hunt. Precisa ser de ${fx.a} a ${fx.b}.`)}
 const dup=F&&!m?null:Object.values(MR).find(x=>x.id!==m?.id&&x.id!==adopt&&x.nick.toLowerCase()===n.toLowerCase());
 if(dup&&!one){if(!m&&dup.man)adopt=dup.id;else return say('Já tem alguém com esse nick na lista. Se for você, peça ao líder para remover o cadastro antigo.')}
 $('lok').disabled=true;say('');let ok;
 const ch=[{n,v,l},...(m?.ch||[]).filter(c=>c.n.toLowerCase()!==n.toLowerCase())].slice(0,6);
 if(one){const o=m.r[pend.i];ok=await save('members/'+m.id,'update',{ch,r:{[pend.i]:{s:o?.s||'v',t:o&&o.v===v?o.t:Date.now(),n,v,l}}})}
 else if(m){const r={},t=Date.now();for(const c of L){const o=m.r[c.id];if(o&&c.e>t&&o.n===m.nick)r[c.id]={...o,n,v,l,t:o.v===v?o.t:t}}
  ok=await save('members/'+m.id,'update',{nick:n,voc:v,lvl:l,ch,r,...anota(m,n,v,l),...(own?{own:true}:{})})}
 else if(F){let w='';try{await F.entrar({nick:n,pin,voc:v,lvl:l,novo:!ent})}catch(e){w=e?.message||'Não deu certo agora. Tente de novo.'}
  if(w){$('lok').disabled=false;return say(w)}
  uid=F.eu;own=me()?.own===true;ok=true}
 else{const id=uid||lk||'k_'+rnd(),o=MR[adopt],r={};
  if(o)for(const k in o.r)r[k]={...o.r[k],n,v:o.r[k].v===o.voc?v:o.r[k].v,l};
  const dn={nick:n,voc:v,lvl:l,ch,r,at:Date.now(),...(own?{own:true}:{})};ok=await save('members/'+id,'set',dn);
  if(ok){MR[id]??=member(id,dn);if(!uid){lk=id;try{localStorage.setItem('claims-eu',id)}catch{}}if(o&&o.id!==id)save('members/'+o.id,'delete')}}
 $('lok').disabled=false;
 if(!ok)return say($('tt').textContent);
 if(F&&m&&pin&&!one&&!await vai(()=>F.pin(pin)))return;
 if(!one&&pend?.s){const q=pend,y=me();pend=null;if(m&&y){y.nick=n;y.voc=v;y.lvl=l}$('lg').close();all();if(y&&y.r[q.i]?.s!==q.s)return ans(q.i,q.s)}
 const c=pend?.i&&L.find(x=>x.id===pend.i);if(c)tch(c.id);pend=null;$('lg').close();all();
 toast(c?`Presença salva: ${c.hunt}, com ${me()?.nick||n} (${VOC[me()?.voc||v]}).`:m?'Personagem salvo.'+(q=>q.length?` Atenção: ${q[0]}.`:'')(L.filter(x=>x.e>Date.now()&&me()?.r[x.id]?.s==='v').map(x=>xpF(x)?.ruim).filter(Boolean)):F&&own?'Você é o líder. Toque em Copiar link de convite e mande no grupo.':`Bem-vindo, ${n}! Agora toque em Vou participar nas hunts em que você vai.`)};
$('lno').onclick=()=>{if(!me()){P.look=1;keep()}$('lg').close()};
$('lout').onclick=()=>{if(F){$('lg').close();F.sair();sai();return toast('Você saiu deste aparelho.')}lk='';try{localStorage.removeItem('claims-eu')}catch{}all();login()};
$('me').onclick=$('me2').onclick=()=>login();
// na primeira visita, quem pode confirmar já vê a tela de entrada
// fora do Claude: vocação e level vêm do próprio Tibia pelo nick
let nkN=0;async function puxa(n,f){if(!F||nk(n).length<2)return;const k=++nkN;try{const x=await F.nick(nk(n));if(k===nkN)f(x)}catch{if(k===nkN)f(null)}}
$('lnick').onchange=()=>{if(!F||lmd==='e'&&!me())return;$('lnm').textContent='Procurando no Tibia…';puxa($('lnick').value,x=>{if(!x||!$('lg').open){$('lnm').textContent='';return}
 if(!x.nick){$('lnm').textContent='Não achei esse nick no Tibia. Confira, ou preencha o level à mão.';return}
 $('lnick').value=x.nick;$('llvl').value=x.lvl||'';if(x.voc)document.querySelector(`#lv [value=${x.voc}]`).checked=true;$('lnm').textContent=`Achei no Tibia: ${VOC[x.voc]||'sem vocação'}, level ${x.lvl}, ${x.mundo}.`})};
let nvz=false;
function first(){if(F&&!nvz&&gotM&&boss()&&Object.values(MR).some(m=>!m.lvl)){nvz=true;F.niveis().catch(()=>{})} // busca os levels que faltam
 if(auto||!idd||!gotM||!got||me()||P.look||!(own||ced||cwr)||document.querySelector('dialog[open]'))return;auto=true;login()}

// ---------- ficha da hunt
const v2=v=>v==='LV'?'vaga livre, qualquer classe':'vaga de '+VOC[v];
function sheet(i){sid=i;gv='';$('pn').value=$('plv').value='';rsh();if(sid&&!$('sh').open){$('sh').showModal();$('sh').scrollTop=0}}
function rsh(){const c=L.find(x=>x.id===sid);if(!c){sid='';if($('sh').open)$('sh').close();return}
 const n=Date.now(),old=c.e<=n,r=roster(c),m=me(),a=m?.r[c.id],x=clash(c),b=boss();
 const li=(p,t,bt)=>`<li style="--c:var(--${p.v})">${vi(p.v,p.n)}<span><b>${esc(p.n)}${!old&&onl(p.n)?`<span class="onx">${OL}online</span>`:''}</b><small>${VOC[p.v]}, ${p.l?'level '+p.l:'<span class="hot">falta o level</span>'}${t||''}</small></span><span class="r">${bt||''}${b&&!old?`<button data-rm="${esc(p.id)}" aria-label="Tirar ${esc(p.n)} da PT">Tirar</button>`:''}</span></li>`;
 $('sht').textContent=c.hunt;
 ht('sh1',`<div><p class="tm"><b>${cap(dl(c.s))}, <span style="white-space:nowrap">${hm(c.s)} às ${hm(c.e)}</span></b></p><p class="dim">${ssR(c)}, ${c.s<=n&&!old?'acontecendo agora':rel(c.s)}.${c.code?' Código '+esc(c.code)+'.':''}</p>${c.note?`<p style="margin-top:6px">${esc(c.note)}</p>`:''}${x&&!old?`<p class="hot" style="margin-top:6px">Bate com ${esc(x.hunt)}, ${hm(x.s)} às ${hm(x.e)}.</p>`:''}</div>
 ${old||RO?'':`<div>${ansB(c)}${m?`<div class="r sp" style="margin-top:8px"><span class="sm">${a?.s==='v'?'Você vai com':'Seu personagem:'} <b>${esc(a?.n||m.nick)}</b> (${VOC[a?.v||m.voc]}, level ${(a?lvA(m,a):m.lvl)||'?'})</span><button data-ch="1" style="font-size:14px;padding:0 12px">Trocar personagem</button></div>`:''}</div>`}
 <div><div class="r sp"><h3>Quem vai</h3>${tag(c,r)}</div>${ldB(c,r)}${old?'':xpB(c,r,b)}<ul class="ro">${r.sl.map(q=>q.p?li(q.p):`<li class="va" style="--c:var(--${q.v})">${vi(q.v)}${b&&!old?`<select data-vg="${q.v}" aria-label="Classe desta vaga">${VL.map(v=>`<option value="${v}" ${v===q.v?'selected':''}>${v==='LV'?'Qualquer classe':'Vaga de '+VOC[v]}</option>`).join('')}</select><button data-cv="${q.v}" aria-label="Tirar ${v2(q.v)}">Tirar</button>`:`<span><b>${cap(v2(q.v))}</b></span><span></span>`}</li>`).join('')}${r.rs.map(p=>li(p,', na reserva',b&&!old?`<button data-ov="${p.v}" aria-label="Abrir mais uma vaga de ${VOC[p.v]}">Abrir vaga</button>`:'')).join('')}</ul>
 ${r.tv.length?`<p style="margin-top:10px"><b>Talvez:</b> ${r.tv.map(p=>`${esc(p.n)} (${VOC[p.v]})`).join(', ')}</p>`:''}${r.no.length?`<p class="dim" style="margin-top:6px">Não vão: ${r.no.map(p=>esc(p.n)).join(', ')}</p>`:''}</div>`);
 $('pf').hidden=!b||old;
 ht('pl',Object.values(MR).filter(q=>q.r[c.id]?.s!=='v').map(q=>`<option value="${esc(q.nick)}">`).join(''));
 const g='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Hunt: '+c.hunt)+'&dates='+gz(c.s)+'/'+gz(c.e);
 ht('sh2',guiaB(c.hunt,a?.v||m?.voc)+
 `<div class="r"><button data-d="${esc(c.id)}">Copiar para o Discord</button><a class="btn" href="${g}" target="_blank" rel="noopener">Pôr na agenda</a>${b?`<button data-e="${esc(c.id)}">Editar hunt</button><button data-x="${esc(c.id)}">Apagar</button>`:''}</div>`)}
const xpB=(c,r,b)=>{const x=xpF(c,r),d=Object.values(MR).find(m=>m.own),ct=x&&!x.livre&&d&&d.lvl&&d.r[c.id]?.s!=='n'&&!r.sl.some(q=>q.p?.id===d.id);if(r.n<2)return '';
 return `<div class="xb"><p>${c.xp===false?'Trava de XP desligada: entra qualquer level.':x.ruim?`<span class="hot">${esc(x.ruim)}.</span>`:x.livre?'Divide XP: o primeiro a entrar define a faixa de level.':`Divide XP: level <b>${x.a} a ${x.b}</b>.`}${ct?`<br><span class="sm dim">Conta o level do líder (${d.lvl}). ${d.id===myId()?'Se você não vai, marque Não vou.':''}</span>`:''}</p>${b?`<button data-xl="1">${c.xp===false?'Ligar':'Desligar'} trava</button>`:''}</div>`};
const gz=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,'');
$('pvo').innerHTML=VK.map(v=>`<option value="${v}">${VOC[v]}</option>`).join('');
$('pn').oninput=()=>{const n=nk($('pn').value).toLowerCase(),m=Object.values(MR).find(x=>x.nick.toLowerCase()===n);if(m){$('pvo').value=m.voc;$('plv').value=m.lvl||''}};
$('pn').onchange=()=>{const n=nk($('pn').value);if(!Object.values(MR).some(x=>x.lvl&&x.nick.toLowerCase()===n.toLowerCase()))puxa(n,x=>{if(!x?.nick||nk($('pn').value)!==n)return;$('pn').value=x.nick;$('plv').value=x.lvl||'';if(x.voc)$('pvo').value=x.voc})};
$('pf').onsubmit=async e=>{e.preventDefault();const c=L.find(x=>x.id===sid),n=nk($('pn').value),v=$('pvo').value,lv=Math.min(9999,Math.max(0,Math.floor(+$('plv').value)||0));if(!c||!n)return;
 const m=Object.values(MR).find(x=>x.nick.toLowerCase()===n.toLowerCase()||x.ch.some(k=>k.n.toLowerCase()===n.toLowerCase())),a={s:'v',t:Date.now(),n:m&&m.nick.toLowerCase()===n.toLowerCase()?m.nick:n,v,l:lv||(m&&m.voc===v?m.lvl:0)},fx=xpF(c,roster(c),m?.id);
 if(!a.l){$('plv').focus();return toast('Digite o level. É ele que mostra se a PT divide XP.')}
 if(!cabe(fx,a.l))return toast(`Level ${a.l} não divide XP em ${c.hunt} (${fx.a} a ${fx.b}). Para colocar assim mesmo, desligue a trava desta hunt.`);
 if(m?await save('members/'+m.id,'update',{r:{[c.id]:a},...(m.man&&m.nick===a.n?{lvl:a.l}:{})}):await save('members/m_'+rnd(),'set',{nick:n,voc:v,lvl:a.l,manual:true,at:Date.now(),ch:[],r:{[c.id]:a}})){$('pn').value=$('plv').value='';toast(`${n} está na lista: ${c.hunt}`)}};
$('shx').onclick=()=>$('sh').close();$('sh').addEventListener('close',()=>{if(!$('sh').open)sid=''});
for(const i of['sh','lg','gd'])$(i).addEventListener('click',e=>{if(e.target===$(i))$(i).close()});

// ---------- marcar e editar hunt
const FI=['hunt','code','day','mode','sa','sb','ca','cb','st','note'];
// escolher a hunt: as que a PT já marcou, as que o líder criou e as do guia, com busca
let hlA=false;
const nomesH=()=>{const s=new Map(),add=(n,k)=>{const x=norm(n);if(n&&!s.has(x))s.set(x,[n,k])};[...L].sort((a,b)=>b.s-a.s).forEach(c=>add(c.hunt,'Vocês já marcaram'));Object.values(GU).forEach(g=>add(g.n,'Criada por vocês'));NOMES.forEach(n=>add(n,''));return [...s.values()]};
function hl_(){const v=$('hunt').value.trim(),q=norm(v),all=nomesH(),ig=all.some(x=>norm(x[0])===q),pn=x=>norm(x[0]).includes(q),a=!q?all:[...all.filter(pn),...all.filter(x=>!pn(x)&&mob(x[0])&&mobs(mob(x[0])).some(n=>norm(n).includes(q)))];
 $('hl').hidden=!hlA;if(hlA)ht('hl',a.map(([n,k])=>{const m=mob(n);return `<button type="button" data-hn="${esc(n)}" aria-pressed="${norm(n)===q}">${cover(n,'s')}<span><b>${esc(n)}</b><small>${[k,m?lvT(m,prin(m,n)):'',m?.c].filter(Boolean).join(', ')||(m?'':'Sem guia ainda')}</small></span>${m?(ok=>`<i class="${ok?'ok':''}">${ok?'Guia completo':temE(m)?'Falta o dano':'Só os mobs'}</i>`)(temE(m)&&temD(m)||GU[gk(n)]):''}</button>`}).join('')+(q&&!ig?`<button type="button" data-hn="${esc(v)}" class="nova">${cover(v,'s')}<span><b>Usar "${esc(v)}"</b><small>Hunt fora da lista: você monta o guia</small></span></button>`:''));hsum()}
function hsum(){const n=$('hunt').value.trim(),m=n&&!hlA?mob(n):null;if(!n||hlA)return ht('hr2','');
 const f=m&&prin(m,n),G=m&&Object.fromEntries(VK.map(v=>[v,gia(n,v,f)])),ap=G&&VK.map(v=>G[v]).find(g=>g.ap),D=!m?[]:ap?[{v:ap.d}]:dfs(f);
 ht('hr2',`<div class="hs_"><div class="r sp"><span class="r">${cover(n,'s')}<span><b>${esc(n)}</b>${m?`<small>${esc([f.n,lvT(m,f),m.c].filter(Boolean).join(', '))}</small>`:''}</span></span><button type="button" data-hn="">Trocar</button></div>${m?`${mobsF(m,f).length?mobsN(m,f):''}
 <div><h4>O que mais dá dano em vocês</h4>${D.length?D.map(d=>`<p class="dc_">${d.n?`<span class="sm">${d.n}</span>`:''}${danC(d.v,!!ap)}</p>`).join(''):danO(f)}</div>
 <div><p class="hsh"><span>Classe e elemento</span><span>Colar e anel</span></p><ul>${VK.map(v=>{const g=G[v];return `<li style="--c:var(--${v})">${vi(v)}<span><b>${VOC[v]}</b>${g.a.length?els(g.a):'<span class="sm dim">Falta o elemento</span>'}</span><span class="mi">${ordI(g.i).filter(i=>/colar|anel/.test(i.c)&&!i.ap).slice(0,3).map(i=>mini(i.n)).join('')}</span></li>`}).join('')}</ul></div>${gBt(n)}`:`<p class="sm dim">Esta hunt ainda não tem guia.${SRV&&boss()?' Escolha o elemento de cada classe, o que mais dá dano e o que levar.':''}</p>${gBt(n,'class="p"')}`}</div>`)}
const hpega=n=>{$('hunt').value=n;hlA=!n;hl_();if(!n&&matchMedia('(hover:hover)').matches)$('hunt').focus({preventScroll:true})};
$('hunt').onfocus=()=>{if(!hlA&&!$('hunt').value){hlA=true;hl_()}};$('hunt').oninput=()=>{hlA=true;hl_()};
$('hunt').onkeydown=e=>{if(e.key!=='Enter'||!hlA)return;const q=norm($('hunt').value.trim()),b=$('hl').querySelector('button');if(b&&q){e.preventDefault();hpega((nomesH().find(x=>norm(x[0])===q)||[b.dataset.hn])[0])}};
function calc(){const d=$('day').value;if(!d)return null;let s,e;
 if($('mode').value==='ss'){if($('sa').value===''||$('sb').value==='')return null;const b=ssDay(d);s=b+$('sa').value*H;e=b+$('sb').value*H}
 else{if(!$('ca').value||!$('cb').value)return null;s=new Date(d+'T'+$('ca').value).getTime();e=new Date(d+'T'+$('cb').value).getTime();if(e<=s)e=new Date(addD(d,1)+'T'+$('cb').value).getTime()}
 return s<e?{s,e}:null}
function form(){const m=$('mode').value;document.querySelectorAll('[data-m]').forEach(l=>l.hidden=l.dataset.m!==m);
 const r=calc();let t='O fim precisa ser depois do começo.';
 if(r){const x=clash({id:edit,...r});t=`${cap(dl(r.s))}, ${hm(r.s)} às ${hm(r.e)} (${ssR(r)}).`+(x?` Atenção: bate com ${x.hunt}, ${hm(x.s)} às ${hm(x.e)}.`:'')}
 $('pvw').textContent=t}
const stp=(at,n)=>`<div class="stp"><button type="button" ${at}="-1" aria-label="Menos uma pessoa">−</button><span><b>${n}</b> ${n===1?'pessoa':'pessoas'}</span><button type="button" ${at}="1" aria-label="Mais uma pessoa">+</button></div>`,tot=()=>VL.reduce((a,v)=>a+(sg[v]||0),0);
const vagas=()=>{ht('sgt',stp('data-sn',tot())+'<span class="sm dim">Escolha as classes abaixo.</span>');ht('sg',VL.map(v=>`<div style="--c:var(--${v})">${vi(v)}<span>${v==='LV'?'Qualquer classe':VOC[v]}</span><button type="button" data-sg="${v}" data-n="-1" aria-label="Menos uma ${v2(v)}">−</button><output>${sg[v]||0}</output><button type="button" data-sg="${v}" data-n="1" aria-label="Mais uma ${v2(v)}">+</button></div>`).join(''))};
function open_(c){edit=c?c.id:null;$('ft').textContent=c?'Editar hunt':'Nova hunt';sg={...(c?c.pt:DP)};
 const n=Date.now(),b0=lastSS(c?c.s:n),k=Math.floor((n-b0)/H)+1,dp=!c&&k>20,b=dp?lastSS(b0+D+2*H):b0,a=c?ssH(c.s):dp?0:k,ss=!c||(c.s-b)%(H/2)===0&&c.e-b<=D;
 const v={hunt:c?.hunt||'',code:c?.code||'',mode:ss&&!(c&&c.m==='cl')?'ss':'cl',sa:a,sb:c?Math.min(24,a+(c.e-c.s)/H):a+4,ca:c?hm(c.s):'20:00',cb:c?hm(c.e):'23:00',st:c?.st||'ok',note:c?.note||''};
 v.day=v.mode==='ss'?iso(b):iso(c.s);FI.forEach(i=>$(i).value=v[i]);
 $('fv').style.display=c||!me()?'none':'flex';$('fgo').checked=true;$('fxp').checked=c?c.xp!==false:true;vagas();form();hlA=!v.hunt;hl_();$('dg').showModal();if(hlA&&matchMedia('(hover:hover)').matches)$('hunt').focus();$('hl').scrollTop=$('dg').scrollTop=0}
$('mode').onchange=()=>{const d=$('day').value;if($('mode').value==='cl'&&d&&$('sa').value!==''){const b=ssDay(d);$('ca').value=hm(b+$('sa').value*H);$('cb').value=hm(b+$('sb').value*H);$('day').value=iso(b+$('sa').value*H)}
 else if(d&&$('ca').value){const s=new Date(d+'T'+$('ca').value).getTime(),b=lastSS(s);let e=new Date(d+'T'+$('cb').value).getTime();if(e<=s)e+=D;$('sa').value=ssH(s);$('sb').value=Math.min(24,ssH(s)+(e-s)/H);$('day').value=iso(b)}form()};
$('fm').oninput=form;
$('fm').onsubmit=async e=>{e.preventDefault();const r=calc();if(!r)return form();
 if(!tot()){$('pvw').textContent='Deixe pelo menos uma vaga na PT.';return}
 const nw=!edit,c={id:edit||'c'+rnd(),hunt:$('hunt').value.replace(/\s+/g,' ').trim(),code:$('code').value.trim().toUpperCase(),st:$('st').value,note:$('note').value.trim(),m:$('mode').value,pt:{...DP,...sg},fe:!!L.find(x=>x.id===edit)?.fe,xp:$('fxp').checked,...r};
 if(!c.hunt){hlA=true;hl_();$('pvw').textContent='Escolha a hunt na lista ou escreva o nome.';return}
 if(!await save('claims/'+c.id,'set',raw(c))){$('pvw').textContent=$('tt').textContent;return}
 const go=nw&&me()&&$('fgo').checked;$('dg').close();
 if(go){const m=me();await save('members/'+m.id,'update',{r:{[c.id]:{s:'v',t:Date.now(),n:m.nick,v:m.voc,l:m.lvl}}})}
 toast(nw?`Hunt marcada: ${c.hunt}. A PT já pode confirmar.`:'Hunt salva: '+c.hunt)};
async function del(c){if($('sh').open)$('sh').close();if(await save('claims/'+c.id,'delete'))toast('Hunt apagada: '+c.hunt,()=>save('claims/'+c.id,'set',raw(c)))}
$('cx').onclick=()=>$('dg').close();$('add').onclick=()=>open_();

// ---------- tela "Meu outfit": outfit, addons, as 4 cores e a montaria, como na janela do jogo
let re=null;
// as 133 cores do Tibia, na mesma ordem da paleta do jogo: 19 por linha, 7 linhas
const corT=n=>{const h=n%19,s=n/19|0;if(!h){const g=Math.floor((1-s/7)*255);return `rgb(${g},${g},${g})`}
 const[S,V]=[[.25,1],[.25,.75],[.5,.75],[.667,.75],[1,1],[1,.75],[1,.5]][s],a=h/3,k=Math.min(5,Math.floor(a)),f=a-k,b=V*(1-S),u=b+(V-b)*f,d=V-(V-b)*f;return `rgb(${[[V,u,b],[d,V,b],[b,V,u],[b,d,V],[u,b,V],[V,b,d]][k].map(x=>Math.floor(x*255+1e-6)).join()})`};
const RPA=['Cabeça','Principal','Secundária','Detalhe'];
// montarias que no jogo têm pintura própria (Krakoloss, Gorgon Hydra e Guardian Lion): o gerador só tem a foto sem pintura
const CORM=new Set([1363,1724,1961]);
// o código que o Tibia copia na janela Customise Character, em Copy (all) ou Copy (colours): Base64 com um mapa CBOR dentro
function rCod(t){t=String(t);for(const w of [...t.matchAll(/[A-Za-z0-9+/]{30,}/g),...t.replace(/\s+/g,'').matchAll(/[A-Za-z0-9+/]{30,}/g)])try{const b=Uint8Array.from(atob(w[0]),c=>c.charCodeAt(0));let i=0;
 const L=()=>{const x=b[i++],t=x>>5,q=x&31;let v=q;if(x===undefined||q>27)throw 0;if(q>23){v=0;for(let k=1<<q-24;k--;)v=v*256+b[i++]}if(i>b.length)throw 0;
  if(t===7)return q===21?true:q===20?false:null;if(t<2)return t?-1-v:v;if(t<4){if(i+v>b.length)throw 0;const s=b.subarray(i,i+v);i+=v;return t===3?new TextDecoder().decode(s):null}if(t===6)return L();
  const o=Object.create(null);for(let k=0;k<v;k++){const a=t===5?L():k;o[a]=L()}return o},
 o=L(),c=x=>[x?.head,x?.torso,x?.legs,x?.detail],f=o.outfit;
 if(f?.id>0)return rLe({i:f.id,a:(f.firstAddOn?1:0)|(f.secondAddOn?2:0),c:c(f.color),m:o.mount?.id});
 if('head'in o&&'torso'in o)return{c:rLe({i:1,c:c(o)}).c}}catch{}return null}
function rUsa(t){const x=rCod(t);if(!x||!re)return false;const o=re.o;if(x.i){re.o=x;re.s=OT.o.some(y=>y.f===x.i)?'f':'m';rGr()}else o.c=x.c;$('rcx').value='';rDr();
 toast(x.i?`Peguei do Tibia: ${[rZ(x.i).n,['','addon 1','addon 2','os 2 addons'][x.a],x.m?rMt(x.m):''].filter(Boolean).join(', ')}. Agora toque em Salvar.`:'Peguei só as cores. Para trazer tudo, use Copy (all) no Tibia.');return true}
function rAbre(id,n){const m=MR[id]||me();if(!OT||!m)return;n=n||m.nick;const o=m.of[n.toLowerCase()],v=m.ch.find(c=>c.n.toLowerCase()===n.toLowerCase())?.v||m.voc,b=OT.o.find(x=>x.n==={EK:'Knight',RP:'Hunter',MS:'Mage',ED:'Druid',EM:'Monk'}[v]);
 re={id:m.id,n,v,b,tem:!!o,o:o?{...o,c:[...o.c]}:{i:b.m,a:0,c:[78,69,58,76],m:0},p:0,l:'o',s:o&&OT.o.some(x=>x.f===o.i)?'f':'m'};
 re.v0=JSON.stringify(re.o);$('rdx').textContent='Voltar';$('rdq').value=$('rcx').value='';rGr();rDr();if(!$('rd').open)$('rd').showModal();$('rd').scrollTop=0;
 // o Tibia diz se o personagem é homem ou mulher
 if(!o){const q=re;F.nick(n).then(r=>{if(re===q&&r?.sexo==='f'&&q.s==='m'&&q.o.i===b.m){q.s='f';q.o.i=b.f;q.v0=JSON.stringify(q.o);rGr();rDr()}},()=>{})}}
// no celular a prévia fica presa no alto: ao trocar de aba, a lista volta para o começo
const rTo=()=>{const d=$('rd'),y=$('rd2').offsetTop;if(d.scrollTop>y)d.scrollTop=y};
const rSx=()=>OT.o.find(x=>x.m===re.o.i||x.f===re.o.i);
function rDr(){const o=re.o,z=rZ(o.i),m=MR[re.id],eu=re.id===myId(),ch=m?[m.nick,...m.ch.map(c=>c.n).filter(n=>n.toLowerCase()!==m.nick.toLowerCase())]:[re.n];
 $('rdt').textContent=eu?'Meu outfit':'Outfit de '+re.n;
 ht('rcl',eu?'<li>No Tibia, clique com o botão direito no seu personagem e em <b>Customise Character</b>.</li><li>Clique em <b>Copy (all)</b>, ao lado das cores.</li><li>Volte aqui e toque em <b>Colar</b>.</li>':`<li>Peça para ${esc(re.n)} abrir <b>Customise Character</b> no Tibia e clicar em <b>Copy (all)</b>.</li><li>Peça para mandar o código para você.</li><li>Copie o código e toque em <b>Colar</b>.</li>`);ht('rdc',ch.length>1?ch.map(n=>`<button type="button" data-rn="${esc(n)}" aria-pressed="${n===re.n}">${esc(n)}</button>`).join(''):'');$('rdc').hidden=ch.length<2;
 const i=$('rdi'),u=rU(o);i.dataset.ro=JSON.stringify(o);if(i.getAttribute('src')!==u){i.classList.add('ca');i.src=u}i.style.cssText=rS(o);i.alt=`${z.n}${o.m?', montado em '+rMt(o.m):''}`;
 $('rdn').textContent=z.n;$('rdm').textContent=o.m?`Montado em ${rMt(o.m)}${CORM.has(o.m)?'. A pintura da montaria não aparece aqui':''}`:'Sem montaria';
 ht('rda',[1,2].map(k=>`<button type="button" data-ra="${k}" aria-pressed="${!!(o.a&k)}">Addon ${k}</button>`).join(''));
 ht('rdk',RPA.map((t,k)=>`<button type="button" data-rp="${k}" aria-pressed="${k===re.p}"><i style="background:${corT(o.c[k])}"></i>${t}</button>`).join(''));
 ht('rdl',Array.from({length:133},(_,k)=>`<button type="button" data-rc="${k}" style="background:${corT(k)}" aria-label="${RPA[re.p]}, cor ${k%19+1} da linha ${(k/19|0)+1}" aria-pressed="${k===o.c[re.p]}"></button>`).join(''));
 $('rdg').querySelectorAll('[data-ri]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ri===(re.l==='m'?o.m:o.i)));$('rdz').hidden=!re.tem;$('rdw').hidden=ohi<OH.length}
// a lista: fotos oficiais do Tibia, nas cores de fábrica
function rGr(){const q=norm($('rdq').value.trim()),mt=re.l==='m';
 $('rd2').dataset.l=re.l;ht('rdo',[['o','Outfit'],['c','Cores'],['m','Montaria']].map(([k,t])=>`<button type="button" data-rl="${k}" aria-pressed="${k===re.l}">${t}</button>`).join(''));
 ht('rds',[['m','Masculino'],['f','Feminino']].map(([k,t])=>`<button type="button" data-rs="${k}" aria-pressed="${k===re.s}">${t}</button>`).join(''));$('rds').hidden=mt;$('rdq').placeholder=mt?'Buscar montaria':'Buscar outfit';$('rdq').setAttribute('aria-label',$('rdq').placeholder);
 const a=(mt?OT.m.map(x=>[x.i,x.n]):OT.o.map(x=>[x[re.s],x.n])).filter(x=>!q||norm(x[1]).includes(q)),on=mt?re.o.m:re.o.i;
 ht('rdg',(mt&&!q?`<button type="button" data-ri="0" aria-pressed="${!on}"><span class="rp nm0">✕</span><span>Sem montaria</span></button>`:'')+a.map(([i,n])=>`<button type="button" data-ri="${i}" aria-pressed="${i===on}"><span class="rp"><img loading="lazy" alt="" data-rg="${i}" src="${mt?`https://static.tibia.com/images/charactertrade/mounts/${i}.gif`:rOf(i,3)}" style="${mt?'':rS({i,m:0})}"></span><span>${esc(n)}</span></button>`).join('')||'<p class="dim" style="grid-column:1/-1;padding:14px 4px">Nenhum com esse nome.</p>')}
// foto da lista que o Tibia não entregou: pede ao gerador, uma vez
function rG(e){const i=e.dataset.rg;if(e.src.startsWith(OH[0]))return void(e.style.visibility='hidden');e.src=`${OH[0]}animoutfit.php?id=${i}&addons=${re?.l==='m'?0:3}&head=78&body=69&legs=58&feet=76&mount=0&direction=3`}
$('rdi').onload=()=>$('rdi').classList.remove('ca');
$('rdq').oninput=()=>rGr();
const rSai=()=>{if(!re||JSON.stringify(re.o)===re.v0||$('rdx').textContent!=='Voltar')return true;$('rdx').textContent='Sair sem salvar';toast('Você ainda não salvou o outfit.');return false};
$('rdx').onclick=()=>{if(rSai())$('rd').close()};$('rd').addEventListener('cancel',e=>{if(!rSai())e.preventDefault()});$('rd').addEventListener('close',()=>{if(!$('rd').open)re=null});

$('rd').addEventListener('click',e=>{const b=e.target.closest('button'),d=b?.dataset;if(!d||!re)return;
 if(d.ra)re.o.a^=+d.ra;else if(d.rp)re.p=+d.rp;else if(d.rc)re.o.c[re.p]=+d.rc;
 else if(d.ri){if(re.l==='m')re.o.m=+d.ri;else re.o.i=+d.ri}
 else if(d.rl){if(re.l!==d.rl){re.l=d.rl;$('rdq').value='';rGr();$('rdg').scrollTop=0;rTo()}}
 else if(d.rs){const x=rSx();re.s=d.rs;if(x)re.o.i=x[d.rs];rGr()}
 else if(d.rn)return d.rn===re.n||!rSai()?0:rAbre(re.id,d.rn);else return;rDr()});
async function rSal(o){const{id,n}=re,eu=id===myId();$('rdok').disabled=true;const ok=await save('members/'+id,'update',{of:{[n]:o}});$('rdok').disabled=false;if(!ok)return;$('rd').close();toast(!o?`Voltou a foto da classe: ${n}.`:eu?'Outfit salvo. A PT já vê você assim.':`Outfit salvo: ${n}.`)}
// Colar: pelo botão, no campo ou com Ctrl+V em qualquer lugar da janela
const RNC='Isso não é o código do Tibia. Na janela Customise Character, use o botão Copy (all).';
$('rcb').onclick=async()=>{const c=$('rcx'),v=c.value.trim();if(v){if(!rUsa(v)){toast(RNC);c.select()}return}let t='';try{t=await navigator.clipboard.readText()}catch{c.focus();return toast('Toque no campo ao lado e cole o código do Tibia.')}
 if(!rUsa(t)){c.focus();toast(t.trim()?RNC:'Não tem nada copiado. No Tibia, use o botão Copy (all).')}};
$('rcx').oninput=()=>{const v=$('rcx').value;if(v.length>29)rUsa(v)};$('rcx').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('rcb').click()}};
$('rd').addEventListener('paste',e=>{if(e.target.id!=='rdq'&&e.target.id!=='rcx'&&rUsa(e.clipboardData?.getData('text')||''))e.preventDefault()});
$('rdok').onclick=()=>rSal(re.o);$('rdz').onclick=()=>rSal(null);
// convite para quem ainda não escolheu; "Agora não" some com ele neste aparelho
let rNao=false;try{rNao=!!localStorage.getItem('claims-outfit')}catch{}
function rFa(){const m=me(),v=!!(OT&&m&&gotM&&!RO&&!rNao&&!ofN(m.nick));$('rof').hidden=!v;if(v)ht('rofi',vi(m.voc))}
$('rofx').onclick=()=>{rNao=true;try{localStorage.setItem('claims-outfit','1')}catch{}rFa()};

// ---------- editor do guia: elemento, dano, itens e dica de cada classe
let ge=null;
function gEd(h){const m=mob(h),n=m?.t||h;ge={n,id:gk(h),v:gv||me()?.voc||'EK',q:'',c:'',add:false,k:JSON.parse(JSON.stringify(GU[gk(h)]?.k||{}))};ge.o=JSON.stringify(ge.k);$('gdx').textContent='Voltar';gDr();if(!$('gd').open)$('gd').showModal();$('gd').scrollTop=0}
// o que vale agora para a classe aberta: o que foi mexido ou o do site
function gNow(v=ge.v){const m=base(ge.n),f=m?prin(m,ge.n):null,b=bate(f,v),u=ge.k[v]||{},df=dfs(f,v)[0]?.v||null,dd=dord(df).filter(x=>x[1]>=9&&x[0]!=='afoga').map(x=>x[0]).slice(0,5),
 d=u.d||dd,D=u.d?(u.d.length?Object.fromEntries(u.d.map((e,i)=>[e,PES[u.d.length-1][i]])):null):df;return{a:u.a||(b?b[0]:[]),d,D,ap:!!u.d,i:u.i||rec(v,D,b?.[3]||[]),au:!u.i,t:u.t??(u.a||!b?'':b[1])}}
const gSet=(c,x)=>{(ge.k[ge.v]??={})[c]=x;gDr()};
function gDr(){const v=ge.v,g=gNow(),m=base(ge.n),up=as&&boss(),ch=(c,a)=>`<div class="r che">${Object.keys(ELEM).filter(e=>e!=='afoga'&&(c==='d'||e!=='dreno')).map(e=>{const i=a.indexOf(e);return `<button type="button" data-ge="${c}" data-e="${e}" aria-pressed="${i>=0}" style="--c:${ELEM[e][1]}">${eI(e)}${ELEM[e][0]}${i>=0&&a.length>1?`<b>${i+1}º</b>`:''}</button>`}).join('')}</div>`;
 $('gdt').textContent=ge.n;ht('gdf',up?`<label class="pic s" title="Foto da hunt">${cover(ge.n,'s')}<input type="file" data-p="${esc('hunt '+ge.n)}" aria-label="Foto da hunt ${esc(ge.n)}" accept="image/png,image/gif,image/jpeg,image/webp"></label>`:cover(ge.n,'s'));
 ht('gdc',VK.map(k=>`<button type="button" data-gc="${k}" aria-pressed="${k===v}" style="--c:var(--${k})"><span class="of">${vi(k)}</span>${VOC[k]}${ge.k[k]&&Object.keys(ge.k[k]).length?'<i title="Mexido por vocês"></i>':''}</button>`).join(''));
 ht('gda',`<h3>Bata com</h3><p class="sm dim">O primeiro que você marcar é o principal.${m&&andar(m,ge.n).length>1?' O que você marcar aqui vale para todos os andares.':''}</p>${ch('a',g.a)}`);
 ht('gdd',`<div class="r sp"><h3>O que mais dá dano em ${VOC[v]}</h3><button type="button" data-gx="d" class="mn">Igual para todas as classes</button></div><p class="sm dim">Marque do que dá mais para o que dá menos. O site escolhe o colar, o anel e o imbuement por aqui.</p>${ch('d',g.d)}`);
 ht('gdi',`<div class="r sp"><h3>O que levar</h3>${g.au?'<span class="tag">Sugestão do site</span>':'<button type="button" data-gx="auto" class="mn">Voltar à sugestão</button>'}</div><div class="its">${ordI(g.i).map(i=>{const x=itT(i,g.D,g.ap);return x.replace('<span class="ii">',up?`<label class="ii" title="Trocar a foto"><input type="file" data-p="${esc(i.n)}" aria-label="Foto de ${esc(i.n)}" accept="image/png,image/gif,image/jpeg,image/webp">`:'<span class="ii">').replace(/<\/span><span><b>/,up?'</label><span><b>':'</span><span><b>').replace(/<\/div>$/,`<button type="button" data-gi="${esc(i.n)}" aria-label="Tirar ${esc(i.n)}">✕</button></div>`)}).join('')||'<p class="sm dim">Nenhum item. Toque em Adicionar item.</p>'}</div><div class="r"><button type="button" data-gx="add" class="${ge.add?'':'p'}">${ge.add?'Fechar a lista':'Adicionar item'}</button><button type="button" data-gx="i">Levar em todas as classes</button></div>`);
 $('gdp').hidden=!ge.add;if(ge.add)gPk(g);if($('gdn').value!==g.t&&document.activeElement!==$('gdn'))$('gdn').value=g.t;$('gdr').hidden=!GU[ge.id];$('gdr').textContent=m?'Voltar ao guia do site':'Apagar este guia'}
function gPk(g=gNow()){const q=norm($('gdq').value.trim()),tem=new Set(g.i.map(norm)),a=ITENS.filter(i=>(!i.v||i.v.includes(ge.v))&&(!ge.c||i.c===ge.c)&&(!q||norm(i.n+' '+prT(i)+' '+i.w+' '+i.s+' '+TI[i.c]).includes(q)));
 ht('gdk',['','colar','anel','trinket','imb',...(ge.v==='RP'?['mun']:[]),'runa','poc'].map(c=>`<button type="button" data-gt="${c}" aria-pressed="${ge.c===c}">${c?TI[c]:'Tudo'}</button>`).join(''));
 ht('gdg',a.map(i=>`<button type="button" class="it" data-gi="${esc(i.n)}" aria-pressed="${tem.has(norm(i.n))}"><span class="ii">${itI(i)}</span><span><b>${esc(i.n)}</b><small>${esc([i.s,prT(i),i.w,i.l?'level '+i.l:'',i.ap?i.q:''].filter(Boolean).join(' · '))}</small></span></button>`).join('')+(q&&!IT[q]?`<button type="button" class="it" data-gi="${esc(nkI($('gdq').value))}"><span class="ii">${itD({c:'outro'})}</span><span><b>Adicionar "${esc(nkI($('gdq').value))}"</b><small>Item fora da lista</small></span></button>`:''))}
const nkI=s=>String(s).replace(/\s+/g,' ').trim().slice(0,48);
function gIt(n){const g=gNow(),x=norm(n),a=ordI(g.i).map(i=>i.n);if(!a.some(i=>norm(i)===x)&&a.length>=16)return toast('São no máximo 16 itens por classe.');gSet('i',a.some(i=>norm(i)===x)?a.filter(i=>norm(i)!==x):[...a,n])}
function gBo(k){const g=gNow();
 if(k==='add'){ge.add=!ge.add;$('gdq').value='';ge.c='';gDr();if(ge.add){$('gdp').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});if(matchMedia('(hover:hover)').matches)$('gdq').focus({preventScroll:true})}return}
 if(k==='auto'){delete ge.k[ge.v].i;return gDr()}
 if(k==='d'){for(const v of VK)(ge.k[v]??={}).d=[...g.d];gDr();return toast('Mesmo dano marcado nas cinco classes.')}
 if(k==='i'){const s=ordI(g.i).filter(i=>!i.v).map(i=>i.n);for(const v of VK)if(v!==ge.v){const o=gNow(v);(ge.k[v]??={}).i=[...new Set([...s,...ordI(o.i).filter(i=>i.v||i.c==='outro').map(i=>i.n)])].slice(0,16)}else(ge.k[v]??={}).i=ordI(g.i).map(i=>i.n);gDr();return toast('Os itens que servem para todos foram para as cinco classes.')}}
$('gdn').oninput=()=>{(ge.k[ge.v]??={}).t=$('gdn').value.slice(0,200)};$('gdq').oninput=()=>gPk();
const gSai=()=>{if(!ge||JSON.stringify(ge.k)===ge.o||$('gdx').textContent!=='Voltar')return true;$('gdx').textContent='Sair sem salvar';toast('Você mexeu no guia e ainda não salvou.');return false};
$('gdx').onclick=()=>{if(gSai())$('gd').close()};$('gd').addEventListener('cancel',e=>{if(!gSai())e.preventDefault()});$('gd').addEventListener('close',()=>{const n=ge?.n;ge=null;if($('dg').open)hl_();if(sid)rsh()});
$('gds').onclick=async()=>{const k={};for(const v of VK){const u=ge.k[v],o={};if(!u)continue;for(const c of['a','d','i'])if(u[c])o[c]=u[c];if(u.t!==undefined&&u.t.trim()!==((m=>m&&bate(prin(m,ge.n),v)?.[1])(base(ge.n))||''))o.t=u.t.trim();if(Object.keys(o).length)k[v]=o}
 const n=ge.n,id=ge.id,novo=!mob(n);if(!Object.keys(k).length&&!novo){if(!GU[id])return $('gd').close();if(await save('guias/'+id,'delete')){$('gd').close();toast('Guia do site de volta: '+n)}return}
 $('gds').disabled=true;const ok=await save('guias/'+id,'set',{n,k});$('gds').disabled=false;if(ok){$('gd').close();toast(`Guia salvo: ${n}. A PT toda já vê.`)}};
$('gdr').onclick=async()=>{const o=GU[ge.id],id=ge.id,n=ge.n;if(o&&await save('guias/'+id,'delete')){$('gd').close();toast(base(n)?'Guia do site de volta: '+n:'Guia apagado: '+n,()=>save('guias/'+id,'set',{n:o.n,k:o.k}))}};

// ---------- fotos dos mobs, das hunts e dos itens
const TDN=[...Object.keys(SYM),...Object.values(VOC),...ITENS.map(i=>i.n),...CAT.flatMap(m=>m.mb)].sort((a,b)=>key(b).length-key(a).length);
async function send(fs,one){let ok=0;const no=[];if(!as||!db)return;toast('Enviando…');
 for(const f of fs){const k=key(f.name.replace(/\.[^.]+$/,'')),n=one||TDN.find(x=>k.includes(key(x)));if(!n){no.push(f.name);continue}
  try{const old=IM[key(n)],u=await as.upload(f);await wr('mobs/'+key(n),'set',{img:u.id});ok++;if(old)as.delete(old).catch(()=>{})}
  catch(e){no.push(f.name+(e?.code==='unsupported_type'?' (use PNG, GIF, JPG ou WebP)':''))}}
 toast((ok?pl(ok,'foto salva','fotos salvas')+'. ':'')+(no.length?'Não entrou: '+no.join(', '):''))}
// cargo de um membro
document.addEventListener('change',async e=>{const m=MR[e.target.dataset?.cg];if(!m)return;const v=e.target.value,o=m.cg,g=x=>save('members/'+m.id,'update',{cg:x||null,lead:null});
 if(v!==o&&await g(v))toast(`${m.nick} agora é ${CG[v]}.`,()=>g(o));else membros()});
// level de quem o líder colocou à mão
document.addEventListener('submit',async e=>{const m=MR[e.target.dataset?.fl];if(!m)return;e.preventDefault();const l=Math.min(9999,Math.max(0,Math.floor(+e.target.querySelector('input').value)||0));if(l&&await save('members/'+m.id,'update',{lvl:l,...anota(m,m.nick,m.voc,l)}))toast(`${m.nick} agora está com level ${l}.`)});
// trocar a classe de uma vaga vazia, na ficha
document.addEventListener('change',e=>{const t=e.target,o=t.dataset?.vg,c=o&&L.find(x=>x.id===sid);if(!c||o===t.value)return;const v=t.value;setPt(c,{...c.pt,[o]:c.pt[o]-1,[v]:c.pt[v]+1});$('sh1').querySelector(`[data-vg=${v}]`)?.focus()});
document.addEventListener('change',e=>{const t=e.target;if(t.type!=='file'||!t.files.length)return;const f=[...t.files];t.value='';send(f,t.dataset.p)});

// ---------- botões
$('ax').onclick=()=>$('av').close();$('av').addEventListener('close',quiet);
$('tu').onclick=()=>{const u=undo;hide();u?.()};
$('tst').onclick=()=>{wake();setTimeout(()=>alarm('Faltam 30 minutos','Teste de aviso','É assim que a hunt vai te chamar.'),150)};
$('ups').onclick=()=>{P.up=P.up===false;keep();wake()};$('mos').onclick=()=>{P.mo=P.mo===false;keep();wake()};
$('upq').onclick=()=>{const m=me(),l=m?.lvl||100;wake();upF();upM([{id:'',n:m?.nick||'Seu personagem',v:m?.voc||'MS',de:l,a:l+1}],1);if(ctx)ctx.state==='running'?fanfarra():ctx.resume().then(()=>fanfarra(),()=>{})};
$('moq').onclick=()=>{const m=me();wake();upF();moM([{id:'',n:m?.nick||'Seu personagem',v:m?.voc||'MS',l:m?.lvl||100,t:Date.now(),q:['falcon knight'],p:[],x:0}],1);if(ctx)ctx.state==='running'?dobre():ctx.resume().then(()=>dobre(),()=>{})};
$('snd').onclick=()=>{if(ctx?.state==='running'||!P.snd)P.snd=!P.snd;keep();wake()};
$('q').oninput=list;
$('pv').onclick=()=>{wk--;week()};$('nx').onclick=()=>{wk++;week()};$('td').onclick=()=>{wk=0;week()};
addEventListener('pointerdown',()=>wake(),{once:true});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,c=L.find(x=>x.id===(d.o||d.e||d.x||d.d||d.lk||(d.np&&d.i)||sid));
 if(d.a)ans(d.i,d.a);
 else if(d.lt)botL(d.lt);
 else if('hn'in d)hpega(d.hn);
 else if('rd'in d)rAbre(d.rd);
 else if(d.gd)gEd(d.gd);
 else if(d.gv){gv=d.gv;rsh()}
 else if(d.gc&&ge){ge.v=d.gc;ge.q='';$('gdq').value='';gDr()}
 else if(d.ge&&ge){const a=gNow()[d.ge],e=d.e;gSet(d.ge,a.includes(e)?a.filter(x=>x!==e):[...a,e].slice(0,5))}
 else if(d.gi&&ge)gIt(d.gi);
 else if(d.gx&&ge)gBo(d.gx);
 else if('gt'in d&&ge){ge.c=d.gt;gPk()}
 else if(d.tr){const i=+d.tr,q=contaL?.pg[i];if(q&&await copia(`transfer ${q.v} to ${q.pa}`,`Copiado: transfer ${q.v} to ${q.pa}`)){copL.add(i);loot()}}
 else if(d.s)pick(d.s);
 else if(d.vw){P.vw=d.vw;keep();TC.clear();list()}
 else if(d.xpp){P.xpp=d.xpp;keep();xpAba()}
 else if(d.xpa){xpTd=!xpTd;xpAba()}
 else if(d.q==='nova')open_();
 else if(d.q==='eu')login();
 else if(d.q==='conv'){try{await navigator.clipboard.writeText(F.link());toast('Link copiado. Mande no grupo da guild.')}catch{toast('Link de convite: '+F.link())}}
 else if(d.q==='conv2'){if(await vai(()=>F.novoConvite()))toast('O link antigo não vale mais. Copie o novo e mande no grupo.')}
 else if(d.zp){const m=MR[d.zp];if(m&&await vai(()=>F.zerar(m.id)))toast(`PIN zerado. Agora ${m.nick} toca em "Primeira vez" e cria outro.`)}
 else if(d.md){lmd=d.md;lmode()}
 else if(d.q==='disc'){const a=next();if(!a.length)return toast('Nenhuma hunt marcada.');
  const ln=a=>a.map(c=>{const r=roster(c),s=Math.floor(c.s/1e3);return `<t:${s}:f> **${c.hunt}**${c.code?' ('+c.code+')':''}, PT ${r.k}/${r.n}${!shut(c,r)&&r.miss.length?', falta '+names(r.miss):''}`}).join('\n'),A=a.filter(c=>!shut(c)),B=a.filter(c=>shut(c));
  try{await navigator.clipboard.writeText([A.length?'**Hunts da SND com vaga**\n'+ln(A):'',B.length?'**Hunts fechadas**\n'+ln(B):''].filter(Boolean).join('\n\n'));toast('Copiado. Cole no Discord.')}catch{toast('O navegador não deixou copiar.')}}
 else if(d.xl){if(c){const o=c.xp;tch(c.id);if(await save('claims/'+c.id,'update',{xp:o===false?null:false}))toast(o===false?`Trava de XP ligada: ${c.hunt}. Só entra quem divide XP com a PT.`:`Trava de XP desligada: ${c.hunt}. Entra qualquer level.`)}}
 else if(d.q==='lvl'){b.disabled=true;toast('Buscando os levels no Tibia…');let x;if(await vai(async()=>{x=await F.niveis()}))toast(`Levels conferidos: ${x.ok} de ${x.n}.`+(x.nao.length?` Não achei no Tibia: ${x.nao.join(', ')}.`:''));b.disabled=false}
 else if(d.np)c&&pes(c,+d.np);
 else if(d.lk)c&&lk_(c);
 else if(d.go){const a=next(),k=a[a.indexOf(cur())+ +d.go];if(k)pick(k.id)}
 else if(d.o)c&&sheet(d.o);
 else if(d.e)c&&open_(c);
 else if(d.x)c&&del(c);
 else if(d.ch)login({i:sid,ch:1});
 else if(d.rm){const m=MR[d.rm],o=m?.r[sid],i=sid;if(o&&await save('members/'+m.id,'update',{r:{[i]:null}}))toast(o.n+' saiu da PT.',()=>save('members/'+m.id,'update',{r:{[i]:o}}))}
 else if(d.ov||d.cv){const v=d.ov||d.cv;if(!c)return;const k=roster(c).n;if(d.ov?k>=MAX:k<2)return toast(d.ov?`O máximo é ${MAX} pessoas.`:'A hunt precisa de pelo menos uma vaga.');setPt(c,{...c.pt,[v]:Math.max(0,c.pt[v]+(d.ov?1:-1))})}
 else if(d.sg){if(+d.n>0&&tot()>=MAX)return;sg[d.sg]=Math.max(0,(sg[d.sg]||0)+ +d.n);vagas()}
 else if(d.sn){if(+d.sn>0){if(tot()<MAX)sg.LV=(sg.LV||0)+1}else if(tot()>1)sg[[...VL].reverse().find(v=>sg[v]>0)]--;vagas()}
 else if(d.lc){const m=me(),x=m?m.ch[+d.lc.slice(1)]:MR[d.lc];if(x){lfill(m?x:{n:x.nick,v:x.voc,l:x.lvl});if(!m)adopt=x.id}}
 else if(d.me)login();
 else if(d.mi){const m=me(),t=Date.now(),a=livres();a.forEach(x=>tch(x.id));if(await save('members/'+m.id,'update',{r:Object.fromEntries(a.map((x,i)=>[x.id,{s:'v',t:t+i,n:m.nick,v:m.voc,l:m.lvl}]))}))toast('Presença confirmada em '+pl(a.length,'hunt','hunts')+'.',()=>save('members/'+m.id,'update',{r:Object.fromEntries(a.map(x=>[x.id,null]))}))}
 else if(d.mx){const m=MR[d.mx];if(m&&await save('members/'+m.id,'delete'))toast(m.nick+' saiu da lista.',()=>save('members/'+m.id,'set',{...m.raw}))}
 else if(d.z){const k=key(d.z),o=IM[k];if(await save('mobs/'+k,'delete'))as?.delete(o).catch(()=>{})}
 else if('c'in d){P.cls=d.c;keep();cls()}
 else if('f'in d){FLR[d.h]=+d.f;cls();if(sid)rsh()}
 else if('w'in d){who=d.w;TC.clear();list()}
 else if('aw'in d){P.aw=d.aw;keep();avisos()}
 else if(d.l){const m=+d.l;P.leads=P.leads.includes(m)?P.leads.filter(x=>x!==m):[...P.leads,m];keep();avisos()}
 else if(d.d&&c){const r=roster(c),s=Math.floor(c.s/1e3),z=Math.floor(c.e/1e3),g=r.sl.filter(x=>x.p);
  try{await navigator.clipboard.writeText(`**${c.hunt}**${c.code?' ('+c.code+')':''}\n<t:${s}:F> até <t:${z}:t> (<t:${s}:R>)\nPT ${r.k}/${r.n}${g.length?': '+g.map(x=>`${VOC[x.p.v]} ${x.p.n}${x.p.l?' ('+x.p.l+')':''}`).join(', '):''}${r.full?'\nPT completa, hunt fechada.':c.fe?'\nHunt fechada.':r.miss.length?'\nFalta '+names(r.miss)+'. Quem vem?':''}${(x=>x&&!x.livre&&!r.full&&!c.fe?`\nDivide XP: level ${x.a} a ${x.b}`:'')(xpF(c,r))}`);toast('Copiado. Cole no Discord.')}catch{toast('O navegador não deixou copiar.')}}});

// ---------- abas
const TB=['hunts','semana','classes','loot',...(F?['xp']:[]),'membros','avisos'];
function tab(){const h=TB.includes(location.hash.slice(1))?location.hash.slice(1):'hunts';TB.forEach(t=>$('v-'+t).hidden=t!==h);
 document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#'+h;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(TC.size){TC.clear();list()}if($('sh').open)$('sh').close();const y=$('hd').offsetHeight;if(scrollY>y)scrollTo(0,y);
 if(h==='xp'){xpAba();xpBusca(Date.now()-xpQ>6e4)}}
addEventListener('hashchange',tab);tab();

// ---------- começo
if(F){F.mudou=all;$('nxp').hidden=false;
 for(const k of['pointerover','focusin'])$('xg').addEventListener(k,xpTip);$('xg').addEventListener('pointerleave',()=>{if($('xtt'))$('xtt').hidden=true});$('xg').addEventListener('focusout',e=>{if(!$('xg').contains(e.relatedTarget)&&$('xtt'))$('xtt').hidden=true});
 addEventListener('resize',()=>{clearTimeout(xpRz);xpRz=setTimeout(()=>{if(!$('v-xp').hidden&&xpC.length)xpGr(xpC,XP?.hoje||diaT(Date.now()),xpS)},150)});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('v-xp').hidden)xpBusca()});
 for(const i of['xde','xat']){const e=$(i);e.addEventListener('change',xpData);e.addEventListener('keydown',()=>{xpTec=true});
  e.addEventListener('blur',ev=>{const t=xpTec;xpTec=false;setTimeout(()=>{if(t?!xpData(ev):!e.value)xpAba()})})}}
(async()=>{const slow=setTimeout(()=>{if(!got){fail=F?'As hunts estão demorando para carregar. Confira a internet.':'As hunts estão demorando para carregar. Confira a internet ou entre na sua conta Claude.';all()}},10000);
 try{db=await window.claude?.use('db')}catch{}
 if(!db){clearTimeout(slow);fail='Entre na sua conta Claude para ver as hunts.';return all()}
 const err=e=>{clearTimeout(slow);if(!got){fail=F&&e?.message||'Não foi possível carregar as hunts. Recarregue a página.';all()}};
 db.collection('claims').onSnapshot(s=>{clearTimeout(slow);got=true;fail='';L=s.docs.map(d=>claim(d.id,d.data())).filter(c=>c.s<c.e&&c.hunt).sort((a,b)=>a.s-b.s);
  if(!s.metadata?.fromCache){const ids=new Set(L.map(c=>c.id));if(seenL&&!boss()){const c=L.find(x=>!seenL.has(x.id)&&x.e>Date.now());if(c)toast(`Hunt nova: ${c.hunt}, ${rel(c.s)} às ${hm(c.s)}. Você vai?`)}seenL=ids}
  L.forEach(c=>{if(PD[c.id])c.pt=PD[c.id].v});if(!s.metadata?.fromCache)news();
  all();first()},err);
 db.collection('members').onSnapshot(s=>{MR=Object.fromEntries(s.docs.map(d=>[d.id,member(d.id,d.data())]));if(F){uid=F.eu;own=MR[uid]?.own===true}if(!s.metadata?.fromCache){gotM=true;news()}all();first()},()=>{gotM=true;all()});
 db.collection('mobs').onSnapshot(s=>{IM=Object.fromEntries(s.docs.map(d=>[d.id,d.data().img]));all();if(ge)gDr();if($('dg').open)hl_()},()=>{});
 if(F)db.collection('guias').onSnapshot(s=>{GU=Object.fromEntries(s.docs.map(d=>[d.id,gLe(d.data())]));all();if($('dg').open)hl_()},()=>{})})();
(async()=>{let u=null;try{u=await window.claude?.use('user')}catch{}
 if(u)[uid,own,ced,cwr]=await Promise.all([u.id(),u.isOwner(),u.canEdit(),u.can('data.write')]);else noU=!!window.claude;
 idd=true;if(cwr===false&&!own&&!ced)RO=true;all();first()})();
(async()=>{try{as=await window.claude?.use('assets')}catch{}if(as)all()})();
all();clock();mi_=new Date().getMinutes();setInterval(tick,1000);

// guarda o que estava aberto quando o site é atualizado
const hot=window.claude?.hot,LF=['lnick','llvl'];
hot?.snapshot?.(()=>({fxp:$('fxp').checked,who,sel,wk,FLR,sid,edit,sg,dg:$('dg').open,lg:$('lg').open,pend,adopt,f:FI.map(i=>$(i).value),l:LF.map(i=>$(i).value),v:voc(),q:$('q').value,fgo:$('fgo').checked}));
const back=d=>{if(!d||!d.f)return;who=d.who||'';sel=d.sel||'';wk=d.wk||0;FLR=d.FLR||{};want=d.sid||null;$('q').value=d.q||'';all();
 if(d.dg){open_();edit=d.edit;sg=d.sg||sg;$('ft').textContent=edit?'Editar hunt':'Nova hunt';FI.forEach((i,n)=>$(i).value=d.f[n]);$('fgo').checked=d.fgo;$('fxp').checked=d.fxp!==false;if(edit)$('fv').style.display='none';vagas();form()}
 if(d.lg){auto=true;login(d.pend);adopt=d.adopt||'';lfill({n:d.l[0],l:d.l[1],v:d.v})}};
hot?.ready?hot.ready(back):back(hot?.data);
}
