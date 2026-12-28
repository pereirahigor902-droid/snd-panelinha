// Liga o site ao servidor próprio: busca as novidades, grava, e cuida do convite e da entrada com PIN.
(()=>{
const LC='snd-acesso',LI='snd-convite',guarda=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}},pega=k=>{try{return localStorage.getItem(k)||''}catch{return ''}};
let tk=pega(LC),cv=(new URLSearchParams(location.search).get('c')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,20);
if(cv)guarda(LI,cv);else cv=pega(LI);
const D={claims:{},members:{},mobs:{},guias:{}},J={},S={claims:[],members:[],mobs:[],guias:[]},E=[];
let V=-1,pronto=false,falhas=0,tm=0,ult=Date.now(),busca=0,abriu;
const primeira=new Promise(r=>abriu=r);
async function api(rota,m,b,cru){let r;
 try{r=await fetch('/api/'+rota,{method:m||'GET',cache:'no-store',headers:{...(tk?{authorization:'Bearer '+tk}:{}),...(cv?{'x-convite':cv}:{}),...(b?{'content-type':'application/json'}:{})},body:cru||(b?JSON.stringify(b):undefined)})}
 catch{throw Object.assign(new Error('Sem internet agora. Tente de novo em alguns segundos.'),{code:'rede'})}
 if(r.status===204)return null;let d={};try{d=await r.json()}catch{}
 if(r.ok)return d;
 if(d.erro==='sessao')esquece();
 throw Object.assign(new Error(d.msg||'Não deu certo agora. Tente de novo em alguns segundos.'),{code:d.erro||'servidor'})}
const esquece=()=>{tk='';guarda(LC,'');F.eu=null;V=-1};
const foto=c=>({docs:Object.keys(D[c]).sort().map(id=>({id,exists:true,data:()=>D[c][id]})),metadata:{fromCache:false}});
// quem está online no Tibia: vale por 16 minutos depois da leitura (o servidor lê a cada 5)
let ol={t:0,em:0,n:new Set()};
function liga(o){if(!o||o.t<ol.t)return;ol={t:o.t,em:Date.now()-o.ha,n:new Set(o.n)};if(pronto)F.mudou?.()}
// aplica o que veio do servidor; resposta atrasada é ignorada
function recebe(t){liga(t?.online);if(!t||!('v'in t)||(!t.vazio&&t.v<V))return;V=t.v;F.vazio=!!t.vazio;F.convite=t.convite||'';const outro=F.eu!==(t.eu||null);F.eu=t.eu||null;if(tk&&!t.eu&&!t.vazio){tk='';guarda(LC,'')}
 const mud=Object.keys(S).filter(c=>{const x=t.docs[c]||{},j=JSON.stringify(x);if(pronto&&j===J[c]&&!(outro&&c==='members'))return false;J[c]=j;D[c]=x;return true});
 pronto=true;abriu();porta(false);mud.forEach(c=>S[c].forEach(f=>f(foto(c))))}
// a cada 5 s com a pessoa mexendo, 15 s com a página parada, 1 min com a página escondida
async function olha(){clearTimeout(tm);busca=Date.now();
 try{recebe(await api('tudo?v='+V+'&eu='+(F.eu||'')+'&on='+ol.t));falhas=0}
 catch(e){falhas++;if(e.code==='convite')porta(true,e.message);if(!pronto)E.forEach(f=>f(e))}
 tm=setTimeout(olha,(document.hidden?6e4:Date.now()-ult<12e4?5e3:15e3)*Math.min(8,2**falhas))}
for(const e of['pointerdown','keydown','wheel','touchmove'])addEventListener(e,()=>{ult=Date.now();if(ult-busca>6e3&&!falhas)olha()},{passive:true}); // voltou a mexer: busca na hora
document.addEventListener('visibilitychange',()=>{if(!document.hidden){ult=Date.now();falhas=0;olha()}});
addEventListener('online',()=>{falhas=0;olha()});
// quem chega sem convite não vê as hunts
let pt=null;
function porta(abre,msg){
 if(!abre){if(pt?.open)pt.close();return}
 if(!pt){pt=document.createElement('dialog');pt.id='gt';pt.setAttribute('aria-labelledby','gtt');
  pt.innerHTML='<div class="db"><h2 id="gtt">Entrada da PT SND</h2><p id="gtm" role="status"></p><form id="gtf" style="display:grid;gap:12px;grid-template-columns:minmax(0,1fr)"><label>Código do convite<input id="gtc" maxlength="200" autocomplete="off" autocapitalize="characters" placeholder="Fica no fim do link"></label><button class="p" type="submit">Abrir</button></form></div>';
  document.body.append(pt);pt.addEventListener('cancel',e=>e.preventDefault());
  pt.querySelector('#gtf').onsubmit=e=>{e.preventDefault();const v=pt.querySelector('#gtc').value,m=v.match(/[?&]c=([a-z0-9]+)/i);cv=(m?m[1]:v).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,20);guarda(LI,cv);falhas=0;olha()}}
 pt.querySelector('#gtm').textContent=msg;if(!pt.open)pt.showModal()}
const grava=async(p,op,d)=>{ult=Date.now();recebe(await api('doc','POST',{p,op,d}))};
const db={doc:p=>({set:d=>grava(p,'set',d),update:d=>grava(p,'update',d),delete:()=>grava(p,'delete')}),
 collection:c=>({onSnapshot(f,e){S[c].push(f);if(e)E.push(e);if(pronto)f(foto(c))}})};
const user={id:async()=>{await primeira;return F.eu},isOwner:async()=>{await primeira;return D.members[F.eu]?.own===true},canEdit:async()=>true,can:async()=>true};
const assets={upload:async f=>{if(f.size>5e5)throw Object.assign(new Error('grande'),{code:'grande'});return api('foto','POST',null,f)},delete:id=>api('foto?id='+encodeURIComponent(id),'DELETE')};
const F=window.SND={eu:null,vazio:false,convite:'',
 fotos:'arachnophobica bursterspectre dworcshadowstalker falconknight falconpaladin flimsylostsoul freakishlostsoul gazerspectre gloommaw grimreaper meanlostsoul norcferatuheartless norcferatunightweaver orclopsbloodbreaker ripperspectre varg knight paladin sorcerer druid monk'.split(' '),
 async entrar(b){const r=await api('entrar','POST',b);tk=r.chave;guarda(LC,tk);V=-1;recebe(r);if(r.convite)guarda(LI,cv=r.convite)},
 sair(){api('sair','POST',{}).catch(()=>{});esquece();setTimeout(olha,300)},
 pin:p=>api('pin','POST',{pin:p}),
 nick:n=>api('nick?n='+encodeURIComponent(n)),
 visto:()=>ol.t&&Date.now()-ol.em<96e4?ol.em:0,
 online:n=>!!F.visto()&&ol.n.has(n.toLowerCase()),
 niveis:async()=>{const r=await api('niveis','POST',{});recebe(r);return r},
 xp:v=>api('xp?v='+v), // XP de cada dia; null quando nada mudou desde a versão v
 zerar:async id=>recebe(await api('zerar','POST',{id})),
 novoConvite:async()=>{recebe(await api('convite','POST',{}));guarda(LI,cv=F.convite)},
 link:()=>location.origin+'/?c='+F.convite};
window.claude={use:async n=>({db,user,assets})[n]||null};
olha();
})();
