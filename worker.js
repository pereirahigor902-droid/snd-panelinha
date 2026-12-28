// Site da PT SND: entrega as páginas e guarda hunts, membros e presença no banco D1.
// Ligações: DB (D1, obrigatória), ASSETS (arquivos do site) ou VERSAO (commit do GitHub de onde vêm os arquivos).
const VOC = ['EK', 'RP', 'MS', 'ED', 'EM'], VG = [...VOC, 'LV'], MAX = 20;
const REPO = 'pereirahigor902-droid/snd-panelinha';
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', webp: 'image/webp', gif: 'image/gif', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8' };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://static.tibia.com https://outfit-images.ots.me https://outfit-images-oracle.ots.me; connect-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

class Erro extends Error { constructor(status, cod, msg) { super(msg); this.status = status; this.cod = cod; } }
const json = (o, status = 200) => new Response(status === 204 ? null : JSON.stringify(o), { status, headers: { 'content-type': TIPOS.html.replace('text/html', 'application/json'), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

// ---------- segredos
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function trava(pin, sal) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(sal), iterations: 10000 }, k, 256));
}
const convite = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(10)); return [...b].map(x => a[x % a.length]).join(''); };

// ---------- limpeza de tudo que chega
const txt = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const int = (x, a, b) => Math.min(b, Math.max(a, Math.floor(+x) || 0));
const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const ID = /^[\w-]{1,64}$/;
function hunt(d) {
  const c = { hunt: txt(d.hunt, 60), code: txt(d.code, 8).toUpperCase(), s: +d.s, e: +d.e, st: d.st === 'time' ? 'time' : 'ok', note: txt(d.note, 120), m: d.m === 'ss' ? 'ss' : 'cl', pt: Object.fromEntries(VG.map(v => [v, int(obj(d.pt)[v], 0, MAX)])) };
  if (d.fe === true) c.fe = true;
  if (d.xp === false) c.xp = false;
  const n = VG.reduce((a, v) => a + c.pt[v], 0);
  if (!c.hunt || !(c.s > 0) || !(c.e > c.s) || c.e - c.s > 7 * 864e5 || n < 1 || n > MAX) throw new Erro(400, 'dados', 'Confira os dados da hunt.');
  return c;
}
// guia da hunt: por classe, elementos que batem (a), de onde vem o dano (d), itens (i) e dica (t)
const EL = ['fisico', 'terra', 'fogo', 'morte', 'energia', 'sagrado', 'gelo', 'dreno'];
function guia(d) {
  const n = txt(d.n, 60), k = {}, um = (x, m) => [...new Set((Array.isArray(x) ? x : []).slice(0, 60).map(s => txt(s, 48)).filter(Boolean))].slice(0, m);
  if (!n) throw new Erro(400, 'dados', 'Diga o nome da hunt.');
  for (const v of VOC) {
    const c = obj(obj(d.k)[v]), o = {}, t = txt(c.t, 200);
    for (const e of ['a', 'd']) if (Array.isArray(c[e])) o[e] = um(c[e], 60).filter(x => EL.includes(x)).slice(0, 5);
    if (Array.isArray(c.i)) o.i = um(c.i, 16);
    if (t) o.t = t;
    if (Object.keys(o).length) k[v] = o;
  }
  return { n, k };
}
const resp = x => x && /^[vtn]$/.test(x.s) ? { s: x.s, t: Math.min(Date.now(), int(x.t, 0, 9e15)), n: txt(x.n, 30) || '?', v: VOC.includes(x.v) ? x.v : 'EK', l: int(x.l, 0, 9999) } : null;
const pers = a => (Array.isArray(a) ? a : []).filter(c => c && VOC.includes(c.v) && txt(c.n, 30)).slice(0, 6).map(c => ({ n: txt(c.n, 30), v: c.v, l: int(c.l, 0, 9999) }));
const igual = (a, b) => a.toLowerCase() === b.toLowerCase();
// outfit de cada personagem: número (i), addons (a), as 4 cores (c) e a montaria (m). Só dos personagens da pessoa; null tira
const roupa = o => { const i = int(o?.i, 0, 65535); return i ? { i, a: int(o.a, 0, 3), c: [0, 1, 2, 3].map(k => int(o.c?.[k], 0, 132)), m: int(o.m, 0, 65535) } : null; };
const roupas = (velhas, novas, m) => {
  const seus = new Set([m.nick, ...pers(m.ch).map(c => c.n)].map(n => n.toLowerCase())), of = { ...obj(velhas) };
  for (const [k, o] of Object.entries(obj(novas)).slice(0, 12)) of[txt(k, 30).toLowerCase()] = o;
  const l = Object.entries(of).map(([k, o]) => [k, roupa(o)]).filter(([k, o]) => o && seus.has(k));
  if (l.length) m.of = Object.fromEntries(l); else delete m.of;
};

// ---------- banco
let pronto;
const TABELAS = [
  'CREATE TABLE IF NOT EXISTS docs(p TEXT PRIMARY KEY, d TEXT NOT NULL, u INTEGER NOT NULL DEFAULT 1)',
  'CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS contas(id TEXT PRIMARY KEY, nick TEXT NOT NULL UNIQUE COLLATE NOCASE, sal TEXT, pin TEXT, fora INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS sessoes(h TEXT PRIMARY KEY, id TEXT NOT NULL, em INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS freio(k TEXT PRIMARY KEY, n INTEGER NOT NULL, ate INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS fotos(id TEXT PRIMARY KEY, tipo TEXT NOT NULL, b TEXT NOT NULL)',
  "INSERT OR IGNORE INTO meta(k,v) VALUES('v','1')"
];
// XP de cada personagem por dia de Tibia: a primeira leitura do dia (a, na hora ta, com o level la), a última (b, tb, lb) e de onde veio (f: h = ranking do Tibia, exata; l = conta pelo level)
const XP_T = 'CREATE TABLE IF NOT EXISTS xp(k TEXT NOT NULL, dia TEXT NOT NULL, n TEXT NOT NULL, a INTEGER NOT NULL, ta INTEGER NOT NULL, la INTEGER NOT NULL, b INTEGER NOT NULL, tb INTEGER NOT NULL, lb INTEGER NOT NULL, f TEXT NOT NULL, PRIMARY KEY(k,dia))';
TABELAS.push(XP_T);
const abre = env => {
  if (!env.DB) throw new Erro(503, 'banco', 'O banco de dados ainda não foi ligado ao site.');
  return pronto ??= env.DB.batch(TABELAS.map(s => env.DB.prepare(s))).catch(e => { pronto = null; throw e; });
};
// site recém-criado ainda não tem as tabelas: cria e tenta de novo
const comBanco = async (env, f) => { if (!env.DB) return abre(env); try { return await f() } catch (e) { if (!/no such table/i.test(e?.message || '')) throw e; await abre(env); return f() } };
const MUDOU = "UPDATE meta SET v=CAST(v AS INTEGER)+1 WHERE k='v'";
const lote = (env, ...q) => env.DB.batch([...q.map(([s, ...a]) => env.DB.prepare(s).bind(...a)), env.DB.prepare(MUDOU)]);
const le = async (env, p) => { const r = await env.DB.prepare('SELECT d,u FROM docs WHERE p=?').bind(p).first(); return r ? { d: JSON.parse(r.d), u: r.u } : null; };
const todos = async (env, tipo) => (await env.DB.prepare('SELECT p,d FROM docs WHERE p>=? AND p<?').bind(tipo + '/', tipo + '0').all()).results.map(r => ({ id: r.p.slice(tipo.length + 1), ...JSON.parse(r.d) }));

// segura quem tenta adivinhar PIN ou convite
async function freia(env, k, max, janela) {
  const n = Date.now(), r = await env.DB.prepare('INSERT INTO freio(k,n,ate) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN ate<?3 THEN 1 ELSE n+1 END, ate=CASE WHEN ate<?3 THEN ?2 ELSE ate END RETURNING n').bind(k, n + janela, n).first();
  if (r.n > max) throw new Erro(429, 'calma', 'Muitas tentativas. Espere 15 minutos e tente de novo.');
}
const rede = async req => 'ip:' + (await sha('snd' + (req.headers.get('cf-connecting-ip') || '?'))).slice(0, 20);

// quem da PT apareceu online na última leitura (n), quando ela foi feita (t) e há quanto tempo (ha)
const ligados = s => { let o = {}; try { o = obj(JSON.parse(s || '{}')) } catch { } const t = +o.t || 0; return { t, ha: Math.max(0, Date.now() - t), n: Array.isArray(o.n) ? o.n : [] }; };
// quem está pedindo: sessão (já entrou), convite (abriu pelo link) ou ninguém
async function quem(req, env) {
  const tk = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), cv = txt(req.headers.get('x-convite'), 20).toUpperCase();
  const q = await env.DB.prepare("SELECT (SELECT v FROM meta WHERE k='v') v,(SELECT v FROM meta WHERE k='convite') c,(SELECT v FROM meta WHERE k='lider') l,(SELECT v FROM meta WHERE k='online') o,(SELECT id FROM sessoes WHERE h=?) s").bind(/^[0-9a-f]{64}$/.test(tk) ? await sha(tk) : '').first();
  return { v: +q.v, on: ligados(q.o), id: q.s || null, conv: q.c || '', vazio: !q.l, ok: !!q.s || (!!q.c && cv === q.c), errou: !!cv && !!q.c && cv !== q.c && !q.s };
}
// cargos: ADM cuida das hunts; vice também cuida dos membros; líder faz tudo e dá os cargos
const cargo = d => d?.own === true ? 'lider' : d?.cg === 'adm' ? 'adm' : d?.cg === 'vice' || d?.lead === true ? 'vice' : '';
async function eu(env, w) {
  const m = w.id && await le(env, 'members/' + w.id);
  if (!m) throw new Erro(401, 'sessao', 'Entre com seu nick e PIN.');
  const c = cargo(m.d);
  return { id: w.id, m, lider: c === 'lider', alto: c === 'lider' || c === 'vice', chefe: c !== '' };
}
const soChefe = x => { if (!x.chefe) throw new Erro(403, 'negado', 'Só o líder, um vice ou um ADM pode fazer isso.'); };
const soAlto = (x, alvo) => { if (!x.alto || (alvo && !x.lider && cargo(alvo) === 'vice') || cargo(alvo) === 'lider') throw new Erro(403, 'negado', cargo(alvo) === 'lider' ? 'O líder não pode ser mexido.' : x.alto ? 'Só o líder mexe em um vice.' : 'Só o líder ou um vice pode fazer isso.'); };

async function tudo(env, id) {
  const [a, b, c, l] = await env.DB.batch([env.DB.prepare("SELECT v FROM meta WHERE k='v'"), env.DB.prepare('SELECT p,d FROM docs'), env.DB.prepare("SELECT v FROM meta WHERE k='convite'"), env.DB.prepare("SELECT v FROM meta WHERE k='online'")]);
  const o = { v: +a.results[0].v, eu: null, online: ligados(l.results[0]?.v), docs: { claims: {}, members: {}, mobs: {}, guias: {} } };
  for (const r of b.results) { const [t, k] = r.p.split('/'); if (o.docs[t]) o.docs[t][k] = JSON.parse(r.d); }
  const m = id && o.docs.members[id];
  if (m) { o.eu = id; if (cargo(m)) o.convite = c.results[0]?.v || ''; }
  return o;
}

// ---------- entrar: primeira vez cria o cadastro, depois confere o PIN
async function entrar(req, env, w) {
  const b = await corpo(req, 4096), nick = txt(b.nick, 30), pin = String(b.pin ?? ''), lvl = int(b.lvl, 0, 9999), voc = b.voc, agora = Date.now();
  if (nick.length < 2) throw new Erro(400, 'dados', 'Digite o seu nick.');
  if (!/^\d{4,6}$/.test(pin)) throw new Erro(400, 'pin', 'O PIN tem de 4 a 6 números.');
  await freia(env, await rede(req), 60, 9e5);
  const a = await env.DB.prepare('SELECT * FROM contas WHERE nick=?').bind(nick).first(), q = [];
  let id, novo = false;
  if (b.novo) {
    if (!w.vazio && !w.ok) throw new Erro(403, 'convite', 'Peça o link de convite ao líder.');
    if (!VOC.includes(voc)) throw new Erro(400, 'dados', 'Escolha a sua vocação.');
    if (a && !a.fora && a.pin) throw new Erro(409, 'nick', 'Esse nick já tem cadastro. Se é você, toque em "Já tenho cadastro" e use o seu PIN.');
    // quem o líder colocou à mão assume o próprio nome, com a presença já marcada
    const x = (await todos(env, 'members')).find(m => igual(m.nick, nick)), zerado = a && !a.fora && !a.pin;
    if (x && !x.manual && !(zerado && x.id === a.id)) throw new Erro(409, 'nick', 'Esse nick já tem cadastro. Peça ao líder para zerar o seu PIN.');
    if (!lvl && !x?.lvl) throw new Erro(400, 'level', 'Digite o level. É ele que mostra quem divide XP.');
    id = x ? x.id : 'u_' + rnd(8);
    novo = (await env.DB.prepare("INSERT OR IGNORE INTO meta(k,v) VALUES('lider',?)").bind(id).run()).meta.changes === 1;
    if (novo) q.push(["INSERT OR IGNORE INTO meta(k,v) VALUES('convite',?)", convite()]);
    const r = {};
    for (const [k, o] of Object.entries(obj(x?.r))) if (o) r[k] = { ...o, n: nick, v: o.v === x.voc ? voc : o.v, l: lvl || o.l };
    const d = { nick, voc, lvl: lvl || x?.lvl || 0, ch: [{ n: nick, v: voc, l: lvl || x?.lvl || 0 }, ...pers(x?.ch).filter(c => !igual(c.n, nick))].slice(0, 6), r, at: x?.at || agora, ...(novo || x?.own ? { own: true } : {}), ...(cargo(x) && !x.own ? { cg: cargo(x) } : {}), ...(x?.up ? { up: x.up } : {}), ...(x?.mo ? { mo: x.mo } : {}) };
    roupas(x?.of, null, d);
    const sal = rnd(16);
    q.push(['DELETE FROM contas WHERE nick=? AND id<>?', nick, id], ['INSERT INTO contas(id,nick,sal,pin,fora) VALUES(?1,?2,?3,?4,0) ON CONFLICT(id) DO UPDATE SET nick=?2,sal=?3,pin=?4,fora=0', id, nick, sal, await trava(pin, sal)],
      ['INSERT INTO docs(p,d) VALUES(?1,?2) ON CONFLICT(p) DO UPDATE SET d=?2,u=u+1', 'members/' + id, JSON.stringify(d)]);
  } else {
    if (!a || a.fora) throw new Erro(404, 'nick', 'Não achei esse nick. Toque em "Primeira vez" para se cadastrar.');
    if (!a.pin) throw new Erro(409, 'zerado', 'O seu PIN foi zerado. Toque em "Primeira vez" e crie outro.');
    await freia(env, 'pin:' + a.id, 8, 9e5);
    if (await trava(pin, a.sal) !== a.pin) throw new Erro(403, 'pin', 'PIN errado.');
    id = a.id;
    q.push(['DELETE FROM freio WHERE k=?', 'pin:' + id]);
  }
  const chave = rnd(32);
  await lote(env, ...q, ['INSERT INTO sessoes(h,id,em) VALUES(?,?,?)', await sha(chave), id, agora]);
  return { chave, ...await tudo(env, id) };
}

// ---------- gravação das hunts, dos membros e das fotos
// level de agora: o do cadastro vale mais que o do dia em que a pessoa confirmou
const nivel = (m, r) => (igual(r.n, m.nick) ? m.lvl : pers(m.ch).find(c => igual(c.n, r.n))?.l) || r.l || 0;
// quem tem vaga na PT, por ordem de confirmação (mesma conta que o site faz)
function sentados(c, ms, k) {
  const q = { ...c.pt }, s = [];
  let lv = q.LV || 0;
  for (const x of ms.filter(m => obj(m.r)[k]?.s === 'v').map(m => ({ id: m.id, t: m.r[k].t, v: m.r[k].v, l: nivel(m, m.r[k]) })).sort((a, b) => a.t - b.t)) {
    if (q[x.v] > 0) { q[x.v]--; s.push(x); } else if (lv > 0) { lv--; s.push(x); }
  }
  return s;
}
const vagas = c => VG.reduce((a, v) => a + (c.pt[v] || 0), 0);
// dividir XP: o menor level não pode ter menos de 2/3 do maior; conta quem tem vaga e o líder, se ele não marcou "Não vou"
function faixa(c, ms, k, ex) {
  if (c.xp === false || vagas(c) < 2) return null;
  const s = sentados(c, ms, k), l = s.filter(x => x.id !== ex).map(x => x.l), d = ms.find(m => m.own), o = d && obj(d.r)[k];
  if (d && d.id !== ex && o?.s !== 'n' && !s.some(x => x.id === d.id)) l.push(o ? nivel(d, o) : d.lvl);
  const n = l.filter(x => x > 0);
  return n.length ? [Math.ceil(Math.max(...n) * 2 / 3), Math.floor(Math.min(...n) * 3 / 2)] : null;
}
async function grava(req, env, w) {
  const x = await eu(env, w), b = await corpo(req, 65536), [tipo, id] = String(b.p).split('/'), op = b.op, d = obj(b.d), p = tipo + '/' + id;
  if (!['claims', 'members', 'mobs', 'guias'].includes(tipo) || !ID.test(id || '') || !['set', 'update', 'delete'].includes(op)) throw new Erro(400, 'dados', 'Pedido inválido.');
  const meu = tipo === 'members' && id === x.id;
  if (!meu) soChefe(x);
  if (op === 'delete') {
    if (tipo === 'members') {
      const a = (await le(env, p))?.d;
      if (meu) throw new Erro(403, 'negado', 'Peça a outra pessoa para remover o seu cadastro.');
      if (!a?.manual || cargo(a)) soAlto(x, a);
      await lote(env, ['DELETE FROM docs WHERE p=?', p], ['DELETE FROM sessoes WHERE id=?', id], ['UPDATE contas SET fora=1 WHERE id=?', id]);
    } else await lote(env, ['DELETE FROM docs WHERE p=?', p]);
    return tudo(env, x.id);
  }
  for (let i = 0; i < 6; i++) {
    const o = await le(env, p);
    let n; const extra = [];
    if (op === 'update' && !o) throw new Erro(404, 'sumiu', 'Isso já foi apagado.');
    if (tipo === 'claims') n = hunt(op === 'set' ? d : { ...o.d, ...d });
    else if (tipo === 'guias') n = guia(op === 'set' ? d : { ...o.d, ...d });
    else if (tipo === 'mobs') { if (!ID.test(d.img || '')) throw new Erro(400, 'dados', 'Foto inválida.'); n = { img: d.img }; }
    else if (op === 'set') {
      // o líder coloca alguém à mão, ou desfaz uma remoção
      if (meu || o) throw new Erro(409, 'nick', 'Esse cadastro já existe.');
      const nick = txt(d.nick, 30), c = await env.DB.prepare('SELECT id FROM contas WHERE id=?').bind(id).first();
      if (!nick || !VOC.includes(d.voc)) throw new Erro(400, 'dados', 'Confira o nick e a vocação.');
      if ((await todos(env, 'members')).some(m => igual(m.nick, nick))) throw new Erro(409, 'nick', 'Já tem alguém com esse nick na lista.');
      n = { nick, voc: d.voc, lvl: int(d.lvl, 0, 9999), ch: pers(d.ch), at: int(d.at, 0, 9e15) || Date.now(), r: {}, ...(c ? {} : { manual: true }), ...(d.own !== true && cargo(d) && (x.lider || (x.alto && cargo(d) === 'adm')) ? { cg: cargo(d) } : {}) };
      for (const [k, v] of Object.entries(obj(d.r)).slice(0, 400)) { const r = resp(v); if (ID.test(k) && r) n.r[k] = r; }
      roupas(d.of, null, n);
      if (c) extra.push(['UPDATE contas SET fora=0 WHERE id=?', id]);
    } else {
      n = { ...o.d, r: { ...obj(o.d.r) } };
      if (meu) {
        const nick = 'nick' in d ? txt(d.nick, 30) : n.nick;
        if (nick.length < 2) throw new Erro(400, 'dados', 'Digite o seu nick.');
        if (nick !== n.nick) {
          if ((await todos(env, 'members')).some(m => m.id !== id && igual(m.nick, nick))) throw new Erro(409, 'nick', 'Já tem alguém com esse nick na lista.');
          extra.push(['DELETE FROM contas WHERE nick=? AND id<>? AND fora=1', nick, id], ['UPDATE contas SET nick=? WHERE id=?', nick, id]);
        }
        n.nick = nick;
        if (VOC.includes(d.voc)) n.voc = d.voc;
        if (int(d.lvl, 0, 9999)) n.lvl = int(d.lvl, 1, 9999);
        if ('ch' in d) n.ch = pers(d.ch);
      }
      if ('lvl' in d && !meu && n.manual) { n.lvl = int(d.lvl, 0, 9999); n.ch = [{ n: n.nick, v: n.voc, l: n.lvl }]; }
      if ('of' in d || 'ch' in d || 'nick' in d) roupas(o.d.of, d.of, n);
      if ('cg' in d && !meu) {
        soAlto(x, o.d);
        if (!['adm', 'vice', null, ''].includes(d.cg) || n.manual || (d.cg === 'vice' && !x.lider)) throw new Erro(403, 'negado', n.manual ? 'Só quem tem cadastro pode ter cargo.' : 'Só o líder escolhe os vices.');
        delete n.lead; delete n.cg;
        if (d.cg) n.cg = d.cg;
      }
      let ms;
      for (const [k, v] of Object.entries(obj(d.r)).slice(0, 400)) {
        const r = resp(v);
        if (!ID.test(k)) continue;
        if (!r) { delete n.r[k]; continue; }
        // o nome da presença tem de ser um personagem do cadastro, senão o level seria inventado
        if (meu && ![n.nick, ...pers(n.ch).map(c => c.n)].some(z => igual(z, r.n))) r.n = n.nick;
        // entrar na PT: hunt aberta e level que divide XP; voltar de um "desfazer" traz a hora antiga e passa
        if (meu && r.s === 'v' && obj(o.d.r)[k]?.s !== 'v' && r.t > Date.now() - 6e4) {
          const c = await le(env, 'claims/' + k), so = Object.keys(d.r).length < 2;
          ms ??= await todos(env, 'members');
          if (!c || (!x.chefe && (c.d.fe === true || sentados(c.d, ms, k).length >= vagas(c.d)))) { if (!so) continue; throw new Erro(409, 'fechada', 'Esta hunt acabou de fechar. Veja as outras em Disponíveis.'); }
          const l = nivel(n, { ...r, l: 0 }), f = faixa(c.d, ms, k, id);
          if (l < 1) { if (!so) continue; throw new Erro(409, 'level', 'Coloque o seu level antes de confirmar.'); }
          if (f && (l < f[0] || l > f[1])) { if (!so) continue; throw new Erro(409, 'xp', `Level ${l} não divide XP nesta hunt. Precisa ser de ${f[0]} a ${f[1]}.`); }
        }
        n.r[k] = r;
      }
      if (Object.keys(n.r).length > 400) n.r = Object.fromEntries(Object.entries(n.r).sort((a, b) => b[1].t - a[1].t).slice(0, 300));
    }
    const t = JSON.stringify(n);
    // grava só se ninguém mexeu no mesmo cadastro no meio do caminho; se mexeu, lê de novo e repete
    const g = o ? ['UPDATE docs SET d=?,u=u+1 WHERE p=? AND u=?', t, p, o.u] : ['INSERT OR IGNORE INTO docs(p,d) VALUES(?,?)', p, t];
    const s = await env.DB.prepare(g[0]).bind(...g.slice(1)).run();
    if (s.meta.changes === 1) { await lote(env, ...extra); return tudo(env, x.id); }
  }
  throw new Erro(409, 'ocupado', 'Muita gente mexendo ao mesmo tempo. Tente de novo.');
}

// ---------- level e vocação direto do Tibia (API pública TibiaData)
const VT = { knight: 'EK', paladin: 'RP', sorcerer: 'MS', druid: 'ED', monk: 'EM' };
const API = (env, rota, v) => fetch((env.TIBIA || 'https://api.tibiadata.com/v5/') + rota + encodeURIComponent(v), { headers: { 'user-agent': 'pt-snd (site de guild)' }, signal: AbortSignal.timeout(7000) });
// mortes que o Tibia mostra na página do personagem (uns 30 dias): hora (t), level (l) e quem matou, bichos (q) ou jogadores (p); x = quantos ficaram de fora
const mortes = a => (Array.isArray(a) ? a : []).map(m => {
  const k = (Array.isArray(m?.killers) ? m.killers : []).filter(z => z?.name), nomes = j => [...new Set(k.filter(z => !!z.player === j).map(z => txt(z.name, 40).replace(/^an? /i, '')))];
  const q = nomes(false), p = nomes(true), x = Math.max(0, q.length - 4) + Math.max(0, p.length - 4);
  return { t: Date.parse(m?.time) || 0, l: int(m?.level, 0, 9999), q: q.slice(0, 4), ...(p.length ? { p: p.slice(0, 4) } : {}), ...(x ? { x } : {}) };
}).filter(m => m.t > 0 && m.l > 0);
async function busca(env, nick) {
  const r = await API(env, 'character/', nick);
  if (r.status === 404) return null;
  if (!r.ok) throw new Erro(502, 'tibia', 'O Tibia não respondeu agora. Tente de novo daqui a pouco.');
  const g = (await r.json())?.character, c = g?.character;
  return c?.name && c.level > 0 ? { nick: txt(c.name, 30), voc: VT[String(c.vocation).toLowerCase().split(' ').pop()] || '', lvl: int(c.level, 1, 9999), mundo: txt(c.world, 20), sexo: c.sex === 'female' ? 'f' : 'm', mortes: mortes(g.deaths) } : null;
}
// quem destes nicks está online num mundo, com o level de agora; null quando o Tibia não respondeu.
// Procura os nicks direto no texto, para gastar pouco: a lista tem centenas de pessoas. Se o formato mudar, lê do jeito comum
async function online(env, w, nicks) {
  try {
    const r = await API(env, 'world/', w);
    if (!r.ok) return null;
    const s = await r.text();
    if (/"online_players"\s*:\s*\[\s*\{\s*"name"\s*:\s*"[^"]*"\s*,\s*"level"\s*:\s*\d/.test(s)) {
      const x = new RegExp('"name"\\s*:\\s*"(' + nicks.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')"\\s*,\\s*"level"\\s*:\\s*(\\d+)', 'gi');
      return new Map([...s.matchAll(x)].map(m => [m[1].toLowerCase(), int(m[2], 1, 9999)]));
    }
    const l = JSON.parse(s)?.world?.online_players;
    return Array.isArray(l) && l.length ? new Map(l.map(p => [String(p.name).toLowerCase(), int(p.level, 1, 9999)])) : null;
  } catch { return null }
}
// Mortes do cadastro: as que já estavam mais as novas da página, 30 dias, as 12 últimas, só dos personagens da pessoa.
// "e" é quando o site ficou sabendo: é por ele que cada visitante recebe o aviso uma vez. Morte velha, ou de antes de entrar no site, entra sem aviso
function juntas(d, lidas, agora) {
  const mo = Array.isArray(d.mo) ? [...d.mo] : [], dela = new Set([d.nick, ...d.ch.map(c => c.n), ...lidas.map(x => x[0])].map(n => n.toLowerCase()));
  for (const [n, voc, l] of lidas) for (const m of l) if (!mo.some(e => e.t === m.t && igual(e.n, n))) {
    const meu = igual(n, d.nick);
    mo.push({ n: meu ? d.nick : n, v: voc || (meu ? '' : d.ch.find(c => igual(c.n, n))?.v) || d.voc, ...m, e: agora - m.t > 864e5 || m.t < (+d.at || 0) ? m.t : agora });
  }
  return mo.filter(e => agora - e.t < 30 * 864e5 && dela.has(e.n.toLowerCase())).sort((a, b) => b.t - a.t).slice(0, 12);
}
// Atualiza os levels e as mortes. O level da página só muda quando a pessoa sai do jogo; a lista de quem está online mostra o level de agora. As mortes só aparecem na página.
// Para cada nick o banco guarda [mundo, visto online, página lida, último level certo, quando perdeu level], e quem passou do último level certo ganha um aviso.
// O plano grátis dá 10 ms de processador por rodada e cada página gasta perto de 1 ms: lê no máximo 5 por rodada, quem deve ter morrido na frente.
async function niveis(env, todosOs) {
  const agora = Date.now(), MIN = 6e4, DOCS = 'SELECT p,d,u FROM docs WHERE p>=? AND p<?';
  const [cs, me, mt] = await env.DB.batch([env.DB.prepare(DOCS).bind('claims/', 'claims0'), env.DB.prepare(DOCS).bind('members/', 'members0'), env.DB.prepare("SELECT v FROM meta WHERE k='tibia'")]);
  const fut = new Set(cs.results.filter(r => JSON.parse(r.d).e > agora).map(r => r.p.slice(7))), ms = {}, q = [];
  for (const r of me.results) {
    const m = JSON.parse(r.d), id = r.p.slice(8), velho = (Array.isArray(m.up) ? m.up : []).some(e => agora - e.t >= 15 * 864e5);
    ms[id] = { d: m, t: r.d, u: r.u };
    for (const n of new Set([m.nick, ...Object.entries(obj(m.r)).filter(([k, x]) => x && fut.has(k) && !igual(x.n, m.nick)).map(([, x]) => x.n)])) q.push({ id, n, k: n.toLowerCase(), l: igual(n, m.nick) ? m.lvl : pers(m.ch).find(c => igual(c.n, n))?.l, velho, mo: Array.isArray(m.mo) });
  }
  if (!q.length) return { n: 0, ok: 0, nao: [] };
  let antes = {};
  try { antes = obj(JSON.parse(mt.results[0]?.v || '{}')) } catch { }
  const st = {}, on = {}, novo = {}, lem = {}, nao = [], pag = [], nicks = [...new Set(q.map(x => x.k))];
  let ok = 0;
  for (const x of q) st[x.k] = Array.isArray(antes[x.k]) ? [...antes[x.k]] : ['', 0, 0, 0];
  await Promise.all([...new Set(q.map(x => st[x.k][0]).filter(Boolean))].slice(0, 5).map(async w => { on[w] = await online(env, w, nicks) }));
  // só mexe no cadastro quando algo muda
  const vale = (x, l) => { ok++; if (l !== x.l || l !== st[x.k][3] || x.velho) (novo[x.id] ??= []).push([x.n, l, st[x.k][3]]) };
  for (const x of q) {
    const [w, visto, lida, certo] = st[x.k], l = on[w]?.get(x.k), faz = agora - lida;
    if (l) { if (certo > 0 && l < certo) st[x.k][4] = agora; st[x.k][1] = agora; x.on = true; vale(x, l); }
    // vez de cada um: perdeu level ou acabou de sair (deve ter morrido), nunca foi lido, e os outros
    x.vez = agora - (st[x.k][4] || 0) < 20 * MIN || !l && agora - visto < 15 * MIN ? 0 : lida ? 2 : 1; x.lida = lida;
    // no jogo ou recém-saído: lê a página em toda rodada, para a morte aparecer logo. Fora do jogo ninguém morre, e nick que não existe não muda: basta de hora em hora
    if (todosOs || !w && (!lida || faz > 60 * MIN) || w && !x.mo || faz > 1440 * MIN || faz > 4 * MIN && (l || agora - visto < 15 * MIN) || !l && on[w] && (faz > 60 * MIN || certo > 0 && x.l > 0 && x.l !== certo || visto > lida - 15 * MIN && faz > 4 * MIN)) pag.push(x);
  }
  // no botão Atualizar levels, quem está fora do jogo vai na frente: o level de quem está online já veio da lista
  pag.sort((a, b) => todosOs && !!a.on - !!b.on || a.vez - b.vez || a.lida - b.lida).splice(todosOs ? 20 : 5);
  for (let i = 0; i < pag.length; i += 6) await Promise.all(pag.slice(i, i + 6).map(async x => {
    try {
      const c = await busca(env, x.n), s = st[x.k];
      s[2] = agora;
      (lem[x.id] ??= []).push([x.n, c?.voc || '', c?.mortes || []]);
      if (!c) return x.on || nao.push(x.n);
      s[0] = c.mundo;
      if (x.on) return;
      // logo depois de sair do jogo a página ainda pode mostrar o level velho: por 30 min só vale se for maior
      if (c.lvl >= s[3] || on[c.mundo] && agora - s[1] > 30 * MIN) vale(x, c.lvl); else ok++;
    } catch { if (x.lida) st[x.k][2] = Math.max(x.lida, agora - 5 * MIN); } // não respondeu: tenta de novo, mas atrás de quem espera há mais tempo
  }));
  let mudou = false;
  const muda = [];
  for (const id of new Set([...Object.keys(novo), ...Object.keys(lem)])) {
    const o = ms[id], d = { ...o.d, ch: pers(o.d.ch) };
    let up = Array.isArray(d.up) ? d.up : [];
    for (const [n, l, de] of novo[id] || []) {
      const meu = igual(n, d.nick), c = d.ch.find(c => igual(c.n, n)), v = meu ? d.voc : c?.v;
      if (meu) d.lvl = l;
      if (c) c.l = l;
      st[n.toLowerCase()][3] = l;
      if (de > 0 && l > de && VOC.includes(v) && !up.some(e => igual(e.n, n) && e.a >= l && agora - e.t < 60 * MIN)) up = [{ n: meu ? d.nick : n, v, de, a: l, t: agora }, ...up];
    }
    up = up.filter(e => agora - e.t < 15 * 864e5).slice(0, 6);
    if (up.length) d.up = up; else delete d.up;
    if (lem[id]) d.mo = juntas(d, lem[id], agora);
    const t = JSON.stringify(d);
    if (t !== o.t) muda.push([id, env.DB.prepare('UPDATE docs SET d=?,u=u+1 WHERE p=? AND u=?').bind(t, 'members/' + id, o.u)]);
  }
  // se a pessoa mexeu no próprio cadastro bem nessa hora, o avanço e a morte dela ficam para a próxima rodada
  if (muda.length) (await env.DB.batch(muda.map(x => x[1]))).forEach((r, i) => {
    if (r.meta.changes) return mudou = true;
    for (const [n, , de] of novo[muda[i][0]] || []) st[n.toLowerCase()][3] = de;
    for (const [n] of lem[muda[i][0]] || []) st[n.toLowerCase()][2] = 0;
  });
  // quem está online agora; se a lista de um mundo não veio, a última vista vale por 15 min
  const lig = new Set();
  for (const x of q) { const s = st[x.k], w = on[s[0]]; if (w?.has(x.k)) s[1] = agora; if (w ? w.has(x.k) : agora - s[1] < 15 * MIN) lig.add(x.k); }
  const nota = (k, v) => env.DB.prepare('INSERT INTO meta(k,v) VALUES(?1,?2) ON CONFLICT(k) DO UPDATE SET v=?2').bind(k, v), t = JSON.stringify(st), g = [];
  if (t !== mt.results[0]?.v) g.push(nota('tibia', t));
  if (Object.values(on).some(Boolean)) g.push(nota('online', JSON.stringify({ t: agora, n: [...lig] })));
  if (mudou) g.push(env.DB.prepare(MUDOU));
  if (g.length) await env.DB.batch(g);
  return { n: q.length, ok, nao };
}

// ---------- XP de cada dia
// O Tibia monta o ranking de experiência (highscores) de hora em hora, com a XP exata do top 1000 de cada mundo. A TibiaData só deixa ler o ranking de todas as vocações juntas.
// Quando já deve ter ranking novo, a rodada procura cada membro nele. O site guarda a página de cada um, então costuma bastar uma página por pessoa.
// Quem está fora do top 1000 entra pela conta do level (f = 'l'), que é só uma estimativa: a XP mínima do level em que a pessoa está.
// O dia de Tibia vai de um server save (10:00 em Berlim) ao outro. A XP de um dia é a primeira leitura do dia seguinte menos a primeira dele.
const comXP = async (env, f) => { try { return await f() } catch (e) { if (!/no such table/i.test(e?.message || '')) throw e; await env.DB.prepare(XP_T).run(); return f() } };
const BERLIM = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' });
const diaTibia = t => { const o = {}; for (const x of BERLIM.formatToParts(t)) o[x.type] = +x.value; return new Date(Date.UTC(o.year, o.month - 1, o.day - (o.hour < 10 ? 1 : 0))).toISOString().slice(0, 10); };
const xpDoLevel = l => (50 * l ** 3 - 300 * l ** 2 + 850 * l - 600) / 3;
const lerJson = s => { try { return obj(JSON.parse(s || '{}')) } catch { return {} } };
// uma página do ranking: quando o Tibia montou (t), quantas páginas tem e a lista [nome em minúsculas, level, xp, nome]
async function ranking(env, w, p) {
  try {
    const r = await API(env, `highscores/${encodeURIComponent(w)}/experience/all/`, p);
    if (!r.ok) return null;
    const j = await r.json(), h = j?.highscores, l = h?.highscore_list;
    if (!Array.isArray(l) || !l.length) return null;
    return { t: (Date.parse(j.information?.timestamp) || Date.now()) - int(h.highscore_age, 0, 1440) * 6e4, tot: int(h.highscore_page?.total_pages, 1, 40), l: l.map(e => [String(e?.name ?? '').toLowerCase(), int(e?.level, 0, 9999), Math.max(0, Math.floor(+e?.value) || 0), txt(e?.name, 30)]) };
  } catch { return null }
}
// O banco guarda em meta 'xp': t = hora do último ranking lido, c = última procura, p = página de cada um (0 = fora do top 1000),
// m = menor level de cada mundo no ranking e v = versão, que muda a cada XP nova (quem está com a aba aberta só baixa de novo quando ela muda)
async function experiencia(env) {
  const agora = Date.now(), MIN = 6e4;
  const [me, mt, mx] = await env.DB.batch([env.DB.prepare('SELECT d FROM docs WHERE p>=? AND p<?').bind('members/', 'members0'), env.DB.prepare("SELECT v FROM meta WHERE k='tibia'"), env.DB.prepare("SELECT v FROM meta WHERE k='xp'")]);
  const st = lerJson(mt.results[0]?.v), es = lerJson(mx.results[0]?.v), antes = JSON.stringify(es), pg = es.p = obj(es.p), mn = es.m = obj(es.m), alvos = [];
  // o personagem principal de cada um, com o mundo e o level que a rodada dos levels acabou de ler
  for (const r of me.results) {
    const n = txt(JSON.parse(r.d).nick, 30), k = n.toLowerCase(), s = st[k];
    if (n && Array.isArray(s) && s[0] && s[3] > 0 && !alvos.some(x => x.k === k)) alvos.push({ k, n, w: s[0], l: int(s[3], 1, 9999) });
  }
  for (const k of Object.keys(pg)) if (!alvos.some(x => x.k === k)) delete pg[k];
  const leu = [], ult = +es.t || 0;
  // quem pode estar no ranking: já achado, ainda não procurado, ou que já tem level para entrar
  const quer = alvos.filter(x => pg[x.k] !== 0 || !(mn[x.w] > 0) || x.l >= mn[x.w]);
  if (quer.length && agora - ult >= 61 * MIN && agora - (+es.c || 0) >= 4 * MIN) {
    es.c = agora;
    const cache = new Map();
    let gasto = 0, novo = 0, velho = false, falta = false;
    // no máximo 14 páginas por rodada (o plano grátis deixa 50 pedidos e a rodada dos levels usa até 10); quem sobrar fica para a próxima
    const pede = async (w, p) => { const c = w + '|' + p; if (cache.has(c)) return cache.get(c); if (gasto >= 14) return null; gasto++; const r = await ranking(env, w, p); cache.set(c, r); if (r && p >= r.tot) mn[w] = r.l[r.l.length - 1][1]; return r; };
    for (const x of quer.sort((a, b) => (pg[b.k] > 0) - (pg[a.k] > 0))) {
      // o ranking vai do maior level para o menor. Começa pela página guardada (ou pelo meio) e vai pelo level; o level de agora pode estar 1 ou 2 acima do que o ranking mostra
      let lo = 1, hi = 20, p = pg[x.k] > 0 ? pg[x.k] : 10, achou = null, fora = false, viz = null;
      const viu = new Set();
      for (let i = 0; i < 8 && !achou && !fora; i++) {
        viu.add(p);
        const r = await pede(x.w, p);
        if (!r) break;
        // a primeira página da rodada diz se o ranking já é novo (a TibiaData guarda cada página por 15 min)
        if (!novo) { if (r.t <= ult + 10 * MIN) { velho = true; break } novo = r.t; }
        hi = Math.min(hi, r.tot);
        const j = r.l.findIndex(e => e[0] === x.k), top = r.l[0][1], fim = r.l[r.l.length - 1][1];
        if (j >= 0) { achou = [r.l[j], r.t, p]; break }
        // o level bate com esta página e o nome não está nela: só pode estar na vizinha de mesmo level
        if (!viz && x.l - 2 <= top && x.l >= fim) viz = [x.l >= top - 1 ? p - 1 : 0, x.l <= fim + 2 ? p + 1 : 0].filter(v => v >= 1 && v <= r.tot && !viu.has(v));
        if (viz) { if (viz.length) p = viz.shift(); else fora = true; continue }
        if (x.l - 2 > top) hi = p - 1; else lo = p + 1;
        if (lo > hi) { fora = true; break }
        p = i === 0 && pg[x.k] > 0 ? Math.min(hi, Math.max(lo, x.l - 2 > top ? p - 1 : p + 1)) : Math.floor((lo + hi) / 2);
        if (viu.has(p)) fora = true;
      }
      if (velho) break;
      if (achou) { const [e, t, pa] = achou; pg[x.k] = pa; leu.push([x.k, e[3] || x.n, t, e[2], e[1], 'h']); }
      else if (fora) pg[x.k] = 0;
      else { falta = true; if (!novo) break; } // a TibiaData não respondeu nem a primeira página: tenta de novo na próxima rodada
    }
    // ranking novo lido por inteiro: só volta a procurar daqui a uma hora
    if (novo && !velho && !falta) es.t = Math.max(ult, novo);
  }
  // fora do top 1000: vale o level de agora
  for (const x of alvos) if (pg[x.k] === 0) leu.push([x.k, x.n, agora, xpDoLevel(x.l), x.l, 'l']);
  // grava a leitura no dia dela. Mesmo dia e mesma fonte: só troca a última leitura. Pelo level, só grava quando o level muda; a leitura exata sempre vale mais que a estimada
  let mudou = false;
  if (leu.length) {
    const s = 'INSERT INTO xp(k,dia,n,a,ta,la,b,tb,lb,f) VALUES(?1,?2,?3,?4,?5,?6,?4,?5,?6,?7) ON CONFLICT(k,dia) DO UPDATE SET n=excluded.n, a=CASE WHEN xp.f=excluded.f THEN xp.a ELSE excluded.a END, ta=CASE WHEN xp.f=excluded.f THEN xp.ta ELSE excluded.ta END, la=CASE WHEN xp.f=excluded.f THEN xp.la ELSE excluded.la END, b=excluded.b, tb=excluded.tb, lb=excluded.lb, f=excluded.f WHERE (excluded.tb>xp.tb OR excluded.f=\'h\' AND xp.f=\'l\') AND (excluded.f=\'h\' OR xp.f<>excluded.f OR excluded.lb<>xp.lb)';
    mudou = (await env.DB.batch(leu.map(([k, n, t, x, l, f]) => env.DB.prepare(s).bind(k, diaTibia(t), n, x, t, l, f)))).some(r => r.meta.changes > 0);
  }
  if (mudou) es.v = (+es.v || 0) + 1;
  if (JSON.stringify(es) !== antes) await env.DB.prepare("INSERT INTO meta(k,v) VALUES('xp',?1) ON CONFLICT(k) DO UPDATE SET v=?1").bind(JSON.stringify(es)).run();
  return { n: alvos.length, h: leu.filter(x => x[5] === 'h').length, l: leu.filter(x => x[5] === 'l').length };
}
// o que a aba XP mostra: as leituras dos últimos 400 dias de cada personagem. Sem XP nova desde a última vez (v), responde vazio
async function xpLe(env, v) {
  const es = lerJson((await env.DB.prepare("SELECT v FROM meta WHERE k='xp'").first())?.v);
  if (v === String(+es.v || 0)) return json(null, 204);
  const x = await env.DB.prepare('SELECT k,dia,n,a,ta,la,b,tb,lb,f FROM xp WHERE dia>=? ORDER BY k,dia').bind(diaTibia(Date.now() - 400 * 864e5)).all(), p = {};
  for (const r of x.results) { const o = p[r.k] ??= { n: r.n, r: [] }; o.n = r.n; o.r.push([r.dia, r.a, r.b, r.la, r.lb, r.f, r.ta, r.tb]); }
  return json({ v: +es.v || 0, t: +es.t || 0, c: +es.c || 0, hoje: diaTibia(Date.now()), m: obj(es.m), p });
}

// ---------- fotos de mobs e outfits
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const tipoFoto = u => { const h = hex(u.slice(0, 12)); return h.startsWith('89504e47') ? 'png' : h.startsWith('47494638') ? 'gif' : h.startsWith('ffd8ff') ? 'jpg' : h.startsWith('52494646') && h.slice(16) === '57454250' ? 'webp' : ''; };
async function foto(req, env, w, url) {
  if (req.method === 'GET') {
    const id = url.pathname.slice(6), r = ID.test(id) && await env.DB.prepare('SELECT tipo,b FROM fotos WHERE id=?').bind(id).first();
    if (!r) return new Response('Não achei.', { status: 404 });
    return new Response(Uint8Array.from(atob(r.b), c => c.charCodeAt(0)), { headers: { 'content-type': TIPOS[r.tipo], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'" } });
  }
  soChefe(await eu(env, w));
  if (req.method === 'DELETE') { await env.DB.prepare('DELETE FROM fotos WHERE id=?').bind(url.searchParams.get('id') || '').run(); return json({}); }
  const u = new Uint8Array(await bytes(req, 5e5)), t = tipoFoto(u);
  if (!t) throw new Erro(415, 'unsupported_type', 'Use PNG, GIF, JPG ou WebP.');
  const id = rnd(16);
  await env.DB.prepare('INSERT INTO fotos(id,tipo,b) VALUES(?,?,?)').bind(id, t, b64(u)).run();
  return json({ id });
}

// ---------- pedidos
async function bytes(req, max) {
  if (+(req.headers.get('content-length') || 0) > max) throw new Erro(413, 'grande', 'Arquivo grande demais. O limite é 500 KB.');
  const b = await req.arrayBuffer();
  if (b.byteLength > max) throw new Erro(413, 'grande', 'Arquivo grande demais. O limite é 500 KB.');
  return b;
}
async function corpo(req, max) { try { return obj(JSON.parse(new TextDecoder().decode(await bytes(req, max)))); } catch (e) { if (e instanceof Erro) throw e; throw new Erro(400, 'dados', 'Pedido inválido.'); } }
async function api(req, env, url) {
  const r = url.pathname.slice(5), w = await comBanco(env, () => quem(req, env)), post = req.method === 'POST';
  if (r === 'tudo' && req.method === 'GET') {
    if (w.vazio) return json({ v: 0, vazio: true, eu: null, docs: { claims: {}, members: {}, mobs: {}, guias: {} } });
    if (!w.ok) { if (w.errou) await freia(env, 'cv:' + await rede(req), 40, 9e5); throw new Erro(403, 'convite', w.errou ? 'Este convite não vale mais. Peça o link novo ao líder.' : 'Abra o site pelo link de convite da guild.'); }
    // nada mudou nas hunts: manda só quem está online, e só se houve leitura nova (página aberta antes desta versão não pede "on")
    if (url.searchParams.get('v') === String(w.v) && (url.searchParams.get('eu') || '') === (w.id || '')) { const on = url.searchParams.get('on'); return on === null || on === String(w.on.t) ? json(null, 204) : json({ online: w.on }); }
    return json(await tudo(env, w.id));
  }
  if (r === 'foto') return foto(req, env, w, url);
  if (r === 'xp' && req.method === 'GET') {
    if (w.vazio) return json({ v: 0, t: 0, c: 0, hoje: diaTibia(Date.now()), m: {}, p: {} });
    if (!w.ok) throw new Erro(403, 'convite', 'Abra o site pelo link de convite da guild.');
    return comXP(env, () => xpLe(env, url.searchParams.get('v')));
  }
  if (r === 'nick' && req.method === 'GET') {
    if (!w.vazio && !w.ok) throw new Erro(403, 'convite', 'Abra o site pelo link de convite da guild.');
    await freia(env, 'nk:' + await rede(req), 80, 9e5);
    const n = txt(url.searchParams.get('n'), 30);
    const { mortes: _, ...c } = (n.length > 1 && await busca(env, n)) || {};
    return json(c);
  }
  if (!post) throw new Erro(404, 'rota', 'Não achei.');
  if (r === 'entrar') return json(await entrar(req, env, w));
  if (r === 'doc') return json(await grava(req, env, w));
  if (r === 'sair') { if (w.id) await env.DB.prepare('DELETE FROM sessoes WHERE h=?').bind(await sha(req.headers.get('authorization').slice(7))).run(); return json({}); }
  const x = await eu(env, w), b = await corpo(req, 4096);
  if (r === 'pin') {
    if (!/^\d{4,6}$/.test(String(b.pin ?? ''))) throw new Erro(400, 'pin', 'O PIN tem de 4 a 6 números.');
    const sal = rnd(16);
    await env.DB.prepare('UPDATE contas SET sal=?,pin=? WHERE id=?').bind(sal, await trava(String(b.pin), sal), x.id).run();
    return json({});
  }
  soChefe(x);
  if (r === 'convite') { soAlto(x); await lote(env, ["INSERT INTO meta(k,v) VALUES('convite',?1) ON CONFLICT(k) DO UPDATE SET v=?1", convite()]); return json(await tudo(env, x.id)); }
  if (r === 'niveis') { await freia(env, 'nv', 6, 6e5); const n = await niveis(env, true); return json({ ...n, ...await tudo(env, x.id) }); }
  if (r === 'zerar') {
    const m = ID.test(b.id || '') && await le(env, 'members/' + b.id);
    if (!m) throw new Erro(404, 'sumiu', 'Esse cadastro já foi apagado.');
    soAlto(x, m.d);
    await lote(env, ['UPDATE contas SET pin=NULL WHERE id=?', b.id], ['DELETE FROM sessoes WHERE id=?', b.id]);
    return json(await tudo(env, x.id));
  }
  throw new Erro(404, 'rota', 'Não achei.');
}

// ---------- páginas
// arquivos do site: jsDelivr primeiro; se ele falhar (acontece logo depois de uma versão nova), direto do GitHub. Erro nunca fica guardado
async function arquivo(p, v) {
  const cf = { cacheEverything: true, cacheTtlByStatus: { '200-299': 31536000, '300-599': 0 } };
  let r;
  for (const u of [`https://cdn.jsdelivr.net/gh/${REPO}@${v}/site${p}`, `https://raw.githubusercontent.com/${REPO}/${v}/site${p}`]) {
    try { r = await fetch(u, { cf }); if (r.ok) return r } catch {}
  }
  return r || new Response(null, { status: 502 });
}

// cada página pede os arquivos da própria versão (?v=): na troca, ninguém recebe metade de cada uma. Só valem as versões anotadas no banco
async function versao(env, url, ext) {
  const v = url.searchParams.get('v') || '';
  if (!env.VERSAO || v === env.VERSAO || ext === 'html' || !/^[0-9a-f]{40}$/.test(v)) return env.VERSAO;
  const r = await env.DB?.prepare("SELECT 1 x FROM meta WHERE k='versoes' AND instr(v,?)>0").bind(v).first().catch(() => null);
  return r ? v : env.VERSAO;
}

async function pagina(req, env, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Não achei.', { status: 405 });
  let p = url.pathname === '/' ? '/index.html' : url.pathname;
  const ext = p.split('.').pop();
  if (!/^\/[\w/.-]+$/.test(p) || p.includes('..') || !TIPOS[ext] || p === '/_worker.js') return Response.redirect(url.origin + '/' + url.search, 302);
  const v = await versao(env, url, ext), pediu = url.searchParams.get('v'), etag = v && `"${v}"`, vivo = ext === 'html' || ext === 'js';
  const h = { 'content-type': TIPOS[ext], 'cache-control': v && pediu === v && ext !== 'html' ? 'public, max-age=31536000, immutable' : pediu && ext !== 'html' ? 'no-store' : vivo ? 'no-cache' : 'public, max-age=604800', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow', ...(ext === 'html' ? { 'content-security-policy': CSP } : {}), ...(etag ? { etag } : {}) };
  if (etag && req.headers.get('if-none-match')?.includes(v)) return new Response(null, { status: 304, headers: h });
  const r = v ? await arquivo(p, v) : await env.ASSETS.fetch(new Request(url.origin + p));
  if (!r.ok && ext === 'html') return new Response('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="4"><title>PT SND</title><body style="background:#0a111d;color:#eaf4ff;font:18px system-ui;padding:40px 24px">O site está atualizando. Ele abre sozinho em alguns segundos.', { status: 503, headers: { 'content-type': TIPOS.html, 'cache-control': 'no-store', 'retry-after': '4' } });
  if (!r.ok) return new Response('Não achei.', { status: r.status === 404 ? 404 : 502 });
  if (!etag && r.headers.get('etag')) h.etag = r.headers.get('etag');
  return new Response(ext === 'html' ? (await r.text()).replaceAll('%ORIGEM%', url.origin).replaceAll('%VERSAO%', v || 'local') : r.body, { headers: h });
}

const saida = {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, env, url);
      if (url.pathname.startsWith('/foto/')) return await comBanco(env, () => foto(req, env, null, url));
      return await pagina(req, env, url);
    } catch (e) {
      if (e instanceof Erro) return json({ erro: e.cod, msg: e.message }, e.status);
      console.error(e?.stack || e);
      return /limit/i.test(e?.message || '') ? json({ erro: 'limite', msg: 'O limite grátis de hoje acabou. O site volta sozinho às 21h.' }, 503) : json({ erro: 'servidor', msg: 'Não deu para salvar agora. Tente de novo em alguns segundos.' }, 500);
    }
  },
  // de 5 em 5 minutos: levels, mortes e quem está online; depois a XP, que nunca atrapalha a rodada dos levels
  async scheduled(ev, env) {
    try { await comBanco(env, () => niveis(env)); }
    finally { await comXP(env, () => experiencia(env)).catch(e => console.error(e?.stack || e)); }
  }
};
export { saida as default };
