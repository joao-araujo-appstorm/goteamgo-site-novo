// Home do GoTeamGo: telão, celulares do app, painel e jogo, todos lendo a mesma simulação (sim.js).
// Veio da página do Challenge Day; a cidade virou uma empresa com 6 times no desafio "30 dias em movimento".
(() => {
  const S = window.SIM;
  const ME = 'logistica';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const BASE = window.GTG_BASE || '';
  const ART = (n) => `${BASE}img/art/${n}.svg`;

  // ---------- rostos do app (nunca iniciais) ----------
  const FACES = { mariana: ['#FFD3C2', '#8A3A10', 'a'], rafael: ['#CDEFF1', '#234B55', 'a'], carla: ['#E9E4FF', '#4330B0', 'b'], pedro: ['#FFF2C7', '#5C4300', 'a'], juliana: ['#FFE5DD', '#A8331A', 'b'], bruno: ['#D6F5E8', '#0F6B49', 'a'], livia: ['#E7F3F4', '#10222B', 'b'] };
  const HAIR = { a: 'M5 18a15 15 0 0 1 30 0c-4-4-9-6-15-6s-11 2-15 6z', b: 'M5 20a15 15 0 0 1 30 0v6c-2-8-6-13-15-13S7 18 5 26z' };
  const faceSvg = (k) => { const [bg, h, s] = FACES[k] || FACES.mariana; return `<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${bg}"/><path d="${HAIR[s]}" fill="${h}"/><circle cx="14.5" cy="22" r="1.9" fill="#10222B"/><circle cx="25.5" cy="22" r="1.9" fill="#10222B"/><path d="M15 28c3 3 7 3 10 0" stroke="#10222B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`; };
  const paintFaces = (root = document) => $$('[data-face]', root).forEach((e) => { if (!e.firstElementChild) e.innerHTML = faceSvg(e.dataset.face); });

  // ---------- desenhos que só dependem dos dados ----------
  const hexPts = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 180 * (60 * i - 30); return (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1); }).join(' ');
  function drawHexMap(el, opts) {
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    const b = S.bounds, k = Math.min(W / (b.x1 - b.x0), H / (b.y1 - b.y0));
    const ox = (W - (b.x1 - b.x0) * k) / 2 - b.x0 * k, oy = (H - (b.y1 - b.y0) * k) / 2 - b.y0 * k;
    const prog = {}; S.REG.forEach((g) => (prog[g.id] = Math.min(1, S.cnt(g) / (g.pop * g.rate))));
    let s = '';
    S.CELLS.forEach((c) => { const on = c.u < prog[c.g.id]; s += `<polygon points="${hexPts(c.x * k + ox, c.y * k + oy, S.HS * k * 0.9)}" ${on ? `fill="${c.g.c}" fill-opacity="${c.u > prog[c.g.id] - 0.06 ? 1 : 0.78}"` : 'class="off"'}/>`; });
    if (opts && opts.labels) S.REG.forEach((g) => { const [x, y] = S.cent[g.id]; s += `<text x="${(x * k + ox).toFixed(1)}" y="${(y * k + oy + 5).toFixed(1)}">${g.n}</text>`; });
    el.innerHTML = `<svg width="${W}" height="${H}">${s}</svg>`;
  }
  function drawMiniHex(svg) {
    const cols = ['#FF6B4A', '#0BB8C0', '#2A4650', '#1FBF83', '#0BB8C0', '#FF6B4A', '#FF6B4A', '#7B61FF', '#2A4650', '#0BB8C0', '#FF6B4A', '#1FBF83'];
    let s = '';
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const cx = 10 + q * 17 + (r % 2 ? 8.5 : 0), cy = 11 + r * 15; s += `<polygon points="${hexPts(cx, cy, 9.5)}" fill="${cols[r * 4 + q]}"/>`; }
    s += '<circle cx="35.5" cy="26" r="6" fill="#fff" stroke="#FF6B4A" stroke-width="3"><animate attributeName="r" values="5;7;5" dur="1.6s" repeatCount="indefinite"/></circle>';
    svg.innerHTML = s;
  }

  // ---------- celulares do herói: as mesmas telas do protótipo ----------
  paintFaces();
  const proto = $('#proto .scr');
  function makePhone(host, views) {
    host.innerHTML = '<div class="phone"><div class="scr"></div></div>';
    const scr = $('.scr', host);
    views.forEach((v) => scr.appendChild($(`[data-view="${v}"]`, proto).cloneNode(true)));
    scr.insertAdjacentHTML('beforeend', `<div class="push" data-push><span class="push__i"><img src="${BASE}img/logo-g-branco.png" alt=""></span><div><b>GoTeamGo<em>agora</em></b><span data-push-t></span></div></div>`);
    host.setAttribute('aria-hidden', 'true'); host.inert = true;
    return scr;
  }
  const heroL = makePhone($('[data-hero-phone="l"]'), ['camera', 'sucesso']);
  const heroR = makePhone($('[data-hero-phone="r"]'), ['desafio']);
  const show = (scr, v) => { scr.dataset.v = v; $$('.view', scr).forEach((n) => (n.hidden = n.dataset.view !== v)); };
  show(heroL, 'camera'); show(heroR, 'desafio');

  // ---------- render: tudo que é número na página ----------
  const set = (sel, fn) => $$(sel).forEach((e) => { const v = fn(e); if (e.textContent !== v) e.textContent = v; });
  let lastFlash = null;
  function regAvatar(g, size) { return `<span class="${size}" style="background:${g.c}"><img src="${ART('pin')}" alt=""></span>`; }
  function render() {
    const T = S.total(), P = S.pct(), rk = S.ranked();
    set('[data-total]', () => S.fmt(T));
    set('[data-pct]', () => S.pc(P));
    set('[data-clock]', () => S.clock());
    set('[data-perhour]', () => '+' + S.fmt(S.perMin() * 60) + ' na última hora');
    set('[data-posts]', () => S.fmt(S.posts()));
    set('[data-km]', () => S.fmt(S.km()));
    set('[data-co2]', () => S.fmt(S.co2()) + ' kg');
    set('[data-tvsub]', () => `${S.fmt(T)} pessoas · 6 times`);
    $$('[data-pctbar]').forEach((e) => (e.style.transform = `scaleX(${Math.min(1, P / S.META).toFixed(3)})`));
    set('[data-float-bs]', () => P >= S.META ? 'meta batida!' : 'faltam ' + S.fmt(S.META * S.POP - T) + ' pessoas');
    // telão: ranking dos times
    const top = rk[0].p, cols = ['#0BB8C0', '#FF8A3D', '#7B61FF', '#1FBF83', '#FFC533', '#2F7FE0'];
    const tv = $('[data-tvrank]');
    if (tv) tv.innerHTML = rk.map((x, i) => `<div class="tvr${x.r.id === lastFlash ? ' up' : ''}"><span class="tvr__p">${i + 1}º</span>${regAvatar(x.r, 'tvr__av')}<span class="tvr__n"><b>${x.r.n}</b><span>${S.fmt(x.c)} pessoas</span></span><span class="tvr__bar"><i style="transform:scaleX(${(x.p / top).toFixed(3)});background:${cols[i]}"></i></span><span class="tvr__v">${S.pc(x.p)}</span></div>`).join('');
    // desafio no app (a Mariana é da Logística)
    const me = rk.findIndex((x) => x.r.id === ME), above = me > 0 ? rk[me - 1] : null;
    const gapN = above ? Math.ceil((above.p - rk[me].p) * rk[me].r.pop) : 0;
    set('[data-myrank]', () => '#' + (me + 1));
    set('[data-gap]', () => S.fmt(gapN));
    set('[data-above]', () => above ? above.r.n : 'ninguém');
    set('[data-abovepos]', () => me + 'º');
    $$('[data-gapbar]').forEach((e) => (e.style.transform = `scaleX(${above ? (rk[me].p / above.p).toFixed(3) : 1})`));
    const podCfg = [[1, 64, '#B9C8CF', 72, '#C5D3D9', '#3E525C'], [0, 78, '#FFC533', 100, '#FFC533', '#5C4300'], [2, 64, '#FF9F7A', 52, '#FF9F7A', '#7A2A12']];
    $$('[data-podium]').forEach((el) => (el.innerHTML = podCfg.map(([i, av, ring, h, bc, nc]) => { const x = rk[i]; const mine = x.r.id === ME; return `<div class="pod"><span class="pod__av" style="width:${av}px;height:${av}px;background:${x.r.c};box-shadow:0 0 0 4px ${mine ? '#0BB8C0' : ring}"><img src="${ART('pin')}" alt=""></span><b>${x.r.n}</b><em>${S.pc(x.p)}</em><span class="pod__blk" style="height:${h}px;background:${bc};color:${nc}">${i + 1}</span></div>`; }).join('')));
    $$('[data-dslist]').forEach((el) => (el.innerHTML = rk.slice(3).map((x, j) => `<div class="lr${x.r.id === ME ? ' me' : ''}"><span class="lr__p">${j + 4}</span>${regAvatar(x.r, 'lr__av')}<span class="lr__n"><b>${x.r.n}</b><span>${S.fmt(x.r.pop)} pessoas · ${S.fmt(x.c)} postaram</span></span><span class="lr__v">${S.pc(x.p)}</span></div>`).join('')));
    // painel do RH
    const rb = $('[data-regbars]');
    if (rb) rb.innerHTML = rk.map((x, i) => `<div class="rb${i ? '' : ' lead'}"><span>${x.r.n}</span><span class="bar-a"><i style="transform:scaleX(${Math.min(1, x.p / 0.9).toFixed(3)})"></i></span><b>${S.pc(x.p)}</b></div>`).join('');
    const hr = $('[data-hours]');
    if (hr) { const hs = []; for (let h = 5; h <= 21; h++) hs.push(h); const per = (h) => S.perMin(h + 0.5); const mx = Math.max(...hs.map(per)); hr.innerHTML = hs.map((h) => { const cur = Math.floor(S.t) === h, fut = h > S.t; return `<i class="${fut ? 'fut' : cur ? 'now' : ''}" style="transform:scaleY(${Math.max(0.05, per(h) / mx * (cur ? S.t - h : 1)).toFixed(3)})"></i>`; }).join(''); }
    // jogo
    $$('[data-hexmap]').forEach((el) => drawHexMap(el, { labels: true }));
    const lg = $('[data-legend]');
    if (lg) lg.innerHTML = rk.map((x, i) => `<li class="${i ? '' : 'lead'}"><i style="background:${x.r.c}"></i>${x.r.n}<b>${S.pc(x.p)}</b></li>`).join('');
  }

  // ---------- celular do protótipo ----------
  const MODS = {
    Caminhada: { art: 'caminhada', v: [['3,2', 'KM'], ['32:10', 'TEMPO'], ["10'03", 'POR KM']] },
    Corrida: { art: 'corrida', v: [['5,4', 'KM'], ['28:40', 'TEMPO'], ["5'18", 'POR KM']] },
    Bike: { art: 'bike', v: [['12,6', 'KM'], ['41:05', 'TEMPO'], ["3'16", 'POR KM']] },
    Funcional: { art: 'halter', v: [['45:00', 'TEMPO'], ['12', 'REPETIÇÕES']] },
    Yoga: { art: 'yoga', v: [['30:00', 'TEMPO']] },
    Natação: { art: 'natacao', v: [['1,2', 'KM'], ['35:00', 'TEMPO']] },
  };
  let mod = 'Caminhada', viaWatch = false, done = 1, streak = 12, posted = false;
  function paintCam(scr, m, watch) {
    const M = MODS[m];
    $$('[data-visor]', scr).forEach((v) => (v.innerHTML = M.v.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')));
    $$('[data-mod-l]', scr).forEach((l) => (l.textContent = `${m} · ${watch ? 'via relógio' : 'ajustado por você'}`));
    $$('[data-mod-dot]', scr).forEach((d) => { d.classList.toggle('ok', watch); d.innerHTML = `<svg class="ai ai--l"><use href="#i-${watch ? 'check' : 'pencil'}"/></svg>`; });
    $$('[data-treino]', scr).forEach((t) => (t.textContent = [m, ...M.v.map(([a, b]) => b === 'KM' ? a + ' km' : b === 'POR KM' ? a + '/km' : b === 'TEMPO' ? a : a + ' ' + b.toLowerCase())].join(' · ')));
  }
  $('[data-pills]', proto).innerHTML = Object.keys(MODS).map((m) => `<button class="pl" type="button" aria-pressed="${m === mod}" data-mod="${m}"><img src="${ART(MODS[m].art)}" alt="">${m}</button>`).join('');
  paintCam(proto, mod, false);

  function confetti(scr) {
    const cols = ['#fff', '#FFC533', '#FF6B4A', '#7B61FF', '#CFF7F8', '#1FBF83'];
    $$('[data-confetti]', scr).forEach((c) => {
      let s = '';
      for (let i = 0; i < 34; i++) { const round = i % 4 === 0, w = round ? 9 : 7 + (i * 7) % 5, h = round ? 9 : 12 + (i * 5) % 9; s += `<i style="left:${(i * 37) % 100}%;width:${w}px;height:${h}px;${round ? 'border-radius:50%;' : ''}background:${cols[i % cols.length]};--d:${2.2 + ((i * 13) % 17) / 10}s;--dl:-${((i * 7) % 30) / 10}s;--r:${(i % 2 ? 1 : -1) * (360 + (i * 47) % 360)}deg"></i>`; }
      c.innerHTML = RM ? '' : s;
    });
  }
  function countPts(scr) {
    const el = $('[data-pts]', scr); if (!el) return;
    const view = $('[data-view="sucesso"]', scr); view.classList.remove('pop'); void view.offsetWidth; view.classList.add('pop');
    if (RM) { el.textContent = '+25'; return; }
    const t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / 700); el.textContent = '+' + Math.round(25 * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  const STEP = { hoje: 'hoje', camera: 'registrar', sucesso: 'sucesso', desafio: 'desafio', comunidade: 'comunidade', medalha: 'perfil' };
  function go(v) {
    show(proto, v);
    $$('.tb[data-tab]', proto).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === v)));
    $$('.step').forEach((s) => { const on = s.dataset.go === STEP[v]; s.setAttribute('aria-current', String(on)); const l = s.closest('.steps'); if (on && l && l.scrollWidth > l.clientWidth + 4) l.scrollTo({ left: s.parentElement.offsetLeft - 16, behavior: RM ? 'auto' : 'smooth' }); });
    if (v === 'sucesso') { confetti(proto); countPts(proto); }
    if (v === 'medalha') { confetti(proto); const e = $('[data-est]', proto); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
    if (v !== 'camera') $('[data-sheetel]', proto).classList.remove('on');
  }
  const board = $('#board');
  function bump(el, cls = 'bump') { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  async function postProto() {
    const cam = $('[data-view="camera"]', proto);
    if (proto.dataset.v !== 'camera') { go('camera'); await sleep(RM ? 0 : 500); }
    if (!RM) { bump($('[data-flash]', cam), 'go'); cam.classList.add('posting'); $('[data-tip]', cam).textContent = 'Postando…'; await sleep(900); }
    cam.classList.remove('posting'); $('[data-tip]', cam).textContent = 'Um toque e tá postado';
    S.add(ME, 1); lastFlash = ME;
    if (!posted) { posted = true; done = 2; streak = 13; addMyPost(); }
    $$('[data-done]', proto).forEach((e) => (e.textContent = done));
    $$('[data-streak]', proto).forEach((e) => (e.textContent = streak));
    const ring = $('[data-ring]', proto); if (ring) ring.style.strokeDashoffset = String(490 - 490 * done / 2);
    render(); bump(board); ticket();
    go('sucesso');
  }
  function addMyPost() {
    const tpl = $('[data-post]', proto).cloneNode(true);
    tpl.removeAttribute('data-post');
    $('.face', tpl).dataset.face = 'mariana'; $('.face', tpl).innerHTML = faceSvg('mariana');
    $('.post__h b', tpl).textContent = 'Mariana Costa';
    $('.post__h div span', tpl).textContent = `${mod} · agora · Logística`;
    $$('[data-stk] .stamp', tpl).forEach((s) => s.remove());
    const cm = $('.post__cm', tpl); if (cm) cm.lastChild.textContent = '0';
    $('.post__c', tpl).textContent = 'Treino de hoje feito. Bora, Logística!';
    $('.post__nums', tpl).innerHTML = MODS[mod].v.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
    $('.gt', tpl).src = BASE + 'img/gete-corre.webp';
    $('[data-stkn]', tpl).textContent = '0';
    $('[data-feedwrap]', proto).prepend(tpl);
  }
  proto.addEventListener('click', (e) => {
    const t = e.target.closest('button,[data-to]'); if (!t || !proto.contains(t)) return;
    if (t.matches('[data-shoot]')) { postProto(); return; }
    if (t.matches('[data-sheet]')) { $('[data-sheetel]', proto).classList.add('on'); return; }
    if (t.matches('[data-mod]')) { mod = t.dataset.mod; $$('[data-mod]', proto).forEach((p) => p.setAttribute('aria-pressed', String(p === t))); viaWatch = false; paintCam(proto, mod, false); return; }
    if (t.matches('[data-sheet-ok]')) { $('[data-sheetel]', proto).classList.remove('on'); return; }
    if (t.matches('[data-import]')) { viaWatch = true; mod = 'Caminhada'; paintCam(proto, mod, true); t.classList.add('ok'); $('[data-imp-l]', t).textContent = 'Caminhada do relógio importada'; return; }
    if (t.matches('[data-incent]')) { pickStamps(t.closest('.post')); return; }
    if (t.matches('[data-stamp]')) { stampIt(t); return; }
    if (t.dataset.to) go(t.dataset.to);
  });
  function pickStamps(post) {
    const a = $('[data-actions]', post); a.dataset.prev = a.innerHTML;
    a.innerHTML = '<div class="post__pick">' + [['co', 'Brutal'], ['cy', 'Voa!'], ['vi', 'Lenda'], ['so', 'Bora!']].map(([c, l]) => `<button class="stamp stamp--md stamp--${c}" type="button" data-stamp="${c}">${l}</button>`).join('') + '</div>';
  }
  async function stampIt(b) {
    const post = b.closest('.post'), a = $('[data-actions]', post);
    $$('.stamp', a).forEach((s) => { if (s !== b) s.style.opacity = '.25'; });
    bump(b, 'thud');
    await sleep(RM ? 0 : 650);
    const tmp = document.createElement('div'); tmp.innerHTML = a.dataset.prev;
    const stk = $('[data-stk]', tmp), n = $('[data-stkn]', tmp);
    n.textContent = String(+n.textContent + 1);
    const mine = document.createElement('span'); mine.className = `stamp stamp--${b.dataset.stamp} thud`; mine.textContent = b.textContent; stk.prepend(mine);
    const inc = $('[data-incent]', tmp); inc.outerHTML = '<span class="btn-a btn-a--line btn-a--sm">Incentivado</span>';
    a.innerHTML = tmp.innerHTML;
  }
  $$('.step').forEach((s) => s.addEventListener('click', () => {
    const v = Object.keys(STEP).find((k) => STEP[k] === s.dataset.go);
    if (v === 'sucesso') postProto(); else go(v);
    if (innerWidth < 980) $('#proto').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  }));
  go('hoje');

  // ---------- painel: linhas chegando, aprovação e relatório ----------
  const adm = $('#adm'), rows = $('[data-rows]', adm), queue = [...$('template[data-queue]', adm).content.children], startRows = rows.innerHTML;
  const cursor = $('[data-cursor]', adm), toastEl = $('[data-toast]', adm);
  function admToast(t, s) { $('[data-toast-t]', adm).textContent = t; $('[data-toast-s]', adm).textContent = s; toastEl.hidden = true; void toastEl.offsetWidth; toastEl.hidden = false; }
  async function cursorTo(el) {
    const a = adm.getBoundingClientRect(), r = el.getBoundingClientRect();
    cursor.classList.add('on'); cursor.style.transform = `translate(${r.left - a.left + r.width * 0.55}px,${r.top - a.top + r.height * 0.55}px)`;
    await sleep(950);
  }
  const REG_OF = Object.fromEntries(S.REG.map((r) => [r.n, r.id]));

  // ---------- jogo ----------
  const sg = $('[data-streakgrid]');
  if (sg) sg.innerHTML = Array.from({ length: 30 }, (_, i) => `<i class="${i < 22 ? 'on' : i === 22 ? 'today' : ''}"></i>`).join('');
  let tick = 4127;
  function ticket() { tick += 1; set('[data-ticket]', () => '0' + S.fmt(tick)); const n = $('[data-tickets]'); if (n) n.textContent = String(+n.textContent + 1); }
  async function copaStep() {
    const ol = $('[data-copa]'); if (!ol) return;
    const items = [...ol.children]; const i = 1 + Math.floor(Math.random() * 3); const li = items[i];
    const em = $('em', li); em.textContent = String(+em.textContent + 20 + Math.floor(Math.random() * 60));
    const first = new Map(items.map((x) => [x, x.getBoundingClientRect().top]));
    items.sort((a, b) => +$('em', b).textContent - +$('em', a).textContent).forEach((x, j) => { ol.appendChild(x); $('.pos', x).textContent = j + 1; $('img', x).src = j === 0 ? ART('trofeu') : ART('pessoas'); });
    if (!RM) items.forEach((x) => { const d = first.get(x) - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' }); });
  }

  // ---------- herói: posta no celular, sobe no telão ----------
  const stage = $('#stage'), dot = $('[data-fly]');
  const finger = document.createElement('span'); finger.className = 'finger'; stage.appendChild(finger);
  function rel(el) { const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; }
  async function fly(fromEl, toEl) {
    const [x0, y0] = rel(fromEl), [x1, y1] = rel(toEl), mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 140;
    const anim = dot.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 },
      { transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${mx}px,${my}px) scale(1.15)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1, offset: 0.92 },
      { transform: `translate(${x1}px,${y1}px) scale(2)`, opacity: 0 },
    ], { duration: 1100, easing: 'cubic-bezier(.45,0,.25,1)' });
    await anim.finished.catch(() => {});
  }
  const HERO_POSTS = [
    { m: 'Caminhada', reg: ME, n: 1, push: () => `Mariana postou uma caminhada pela Logística. ${S.fmt(S.total())} pessoas já postaram hoje.` },
    { m: 'Corrida', reg: 'comercial', n: 1, push: () => `${S.ranked()[0].r.n} lidera o dia com ${S.pc(S.ranked()[0].p)} do time.` },
    { m: 'Bike', reg: 'ti', n: 1, push: () => S.pct() >= S.META ? 'A empresa bateu a meta de 60% hoje!' : `Faltam ${S.fmt(S.META * S.POP - S.total())} pessoas pra empresa bater a meta de 60% hoje.` },
  ];
  let hi = 0;
  const vis = { hero: false, adm: false, jogo: false };
  const until = async (k) => { while (!vis[k] || document.hidden) await sleep(400); };
  async function heroLoop() {
    for (;;) {
      await until('hero');
      const p = HERO_POSTS[hi++ % HERO_POSTS.length];
      show(heroL, 'camera'); paintCam(heroL, p.m, hi % 3 === 1);
      await sleep(1300);
      const sh = $('[data-shoot]', heroL);
      const [fx, fy] = rel(sh);
      finger.style.left = fx + 30 + 'px'; finger.style.top = fy + 90 + 'px'; finger.classList.add('on');
      await sleep(60); finger.style.left = fx + 'px'; finger.style.top = fy + 'px';
      await sleep(850); bump(finger, 'hit'); sh.classList.add('is-press');
      const cam = $('[data-view="camera"]', heroL); bump($('[data-flash]', cam), 'go'); cam.classList.add('posting'); $('[data-tip]', cam).textContent = 'Postando…';
      await sleep(250); finger.classList.remove('on'); sh.classList.remove('is-press');
      await sleep(500);
      const target = $('[data-kpi-people]');
      fly(sh, target).then(() => { S.add(p.reg, p.n); lastFlash = p.reg; render(); bump(target); bump(board); ticket(); });
      cam.classList.remove('posting'); $('[data-tip]', cam).textContent = 'Um toque e tá postado';
      show(heroL, 'sucesso'); confetti(heroL); countPts(heroL);
      await sleep(1300);
      const push = $('[data-push]', heroR); $('[data-push-t]', push).textContent = p.push(); push.classList.add('on');
      await sleep(3000); push.classList.remove('on'); lastFlash = null;
      await sleep(600);
    }
  }
  async function admLoop() {
    let qi = 0;
    for (;;) {
      await until('adm'); await sleep(1800); await until('adm');
      if (qi < queue.length) {
        const row = queue[qi].cloneNode(true); row.classList.add('is-new'); rows.prepend(row);
        while (rows.children.length > 6) rows.lastElementChild.remove();
        const reg = REG_OF[$('.col-opt', row).textContent], n = +$('.tn', row).textContent;
        S.add(reg, n); render(); $$('.kpi b[data-total]', adm).forEach((b) => bump(b.parentElement));
        admToast(n > 1 ? `${$('.who b', row).textContent}: ${n} pessoas` : `${$('.who b', row).textContent} postou`, `${$('.who small', row).textContent} · ${$('.col-opt', row).textContent}`);
      }
      if (qi === 1) { const tag = $('[data-swap]', adm); if (tag) { await sleep(1600); await cursorTo(tag); tag.className = 'tag tag--ok'; tag.textContent = 'Aprovado'; tag.removeAttribute('data-swap'); const m = $('[data-mod]', adm); m.textContent = '2'; admToast('Moderação aprovou 1 foto', 'Caminhada do time, TI, 12 pessoas'); } }
      if (qi === 3) { await sleep(1600); const ex = $('[data-export]', adm); await cursorTo(ex); ex.classList.add('is-press'); await sleep(160); ex.classList.remove('is-press'); admToast('Relatório pronto', 'PDF e planilha por time, unidade e modalidade, com CO2 evitado'); }
      qi++;
      if (qi > queue.length) { await sleep(3500); cursor.classList.remove('on'); toastEl.hidden = true; rows.innerHTML = startRows; $('[data-mod]', adm).textContent = '3'; qi = 0; }
    }
  }
  async function jogoLoop() {
    const quiz = $('[data-quiz]');
    for (;;) { await until('jogo'); await sleep(1600); quiz && quiz.classList.add('done'); await copaStep(); await sleep(2600); await copaStep(); await sleep(2000); quiz && quiz.classList.remove('done'); }
  }

  // ---------- visibilidade, relógio e detalhes ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => (vis[e.target.dataset.vis] = e.isIntersecting)), { threshold: 0.2 });
  stage.dataset.vis = 'hero'; io.observe(stage); adm.dataset.vis = 'adm'; io.observe(adm); const jg = $('#jogo'); jg.dataset.vis = 'jogo'; io.observe(jg);
  render();
  $$('[data-minihex]').forEach(drawMiniHex);
  new ResizeObserver(() => $$('[data-hexmap]').forEach((el) => drawHexMap(el, { labels: true }))).observe($('[data-hexmap]'));
  if (!RM) {
    heroLoop(); admLoop(); jogoLoop();
    setInterval(() => { if (document.hidden || S.t >= 22) return; S.t = Math.min(22, S.t + 0.0035); render(); }, 1200);
  } else { $('[data-quiz]') && $('[data-quiz]').classList.add('done'); }

  // ---------- apresentação do GoTeamGo ----------
  const countTo = (el, a, b, ms) => { if (!el) return; if (RM) { el.textContent = String(b); return; } const t0 = performance.now(); const st = (now) => { const k = Math.min(1, (now - t0) / ms); el.textContent = String(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };
  // leque: as cinco abas do app, com a de agora na frente
  const fanEl = $('#fan');
  if (fanEl) {
    const hosts = $$('.fan__p', fanEl), tabs = $$('.tour__b', fanEl), tour = $('.tour', fanEl);
    const tabbar = $('.tabbar', proto);
    const scrs = hosts.map((h) => {
      const v = h.dataset.fview, sc = makePhone(h, [v]);
      $('[data-push]', sc).remove();
      const tb = tabbar.cloneNode(true); sc.appendChild(tb);
      $$('.tb[data-tab]', tb).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === v)));
      show(sc, v); return sc;
    });
    paintCam(scrs[1], 'Corrida', true);
    let cur = 0;
    const gap = () => (innerWidth < 760 ? 112 : innerWidth < 1020 ? 168 : 232);
    function place() {
      const n = hosts.length, dx = gap();
      hosts.forEach((h, i) => {
        let s = (((i - cur) % n) + n) % n; if (s > 2) s -= n;
        const a = Math.abs(s);
        h.style.transform = `translateX(${s * dx}px) translateY(${a * 30}px) rotate(${s * 5}deg) scale(${(1 - a * 0.1).toFixed(2)})`;
        h.style.zIndex = String(10 - a);
        h.classList.toggle('is-on', a === 0); h.classList.toggle('is-far', a === 2);
      });
      tabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === cur)));
      if (tour.scrollWidth > tour.clientWidth + 4) tour.scrollTo({ left: tabs[cur].offsetLeft - 16, behavior: RM ? 'auto' : 'smooth' });
    }
    function enter(i) {
      if (RM) return;
      const sc = scrs[i], v = hosts[i].dataset.fview;
      if (v === 'nivel') { confetti(sc); countTo($('[data-nvn]', sc), 11, 12, 600); const b = $('[data-nvbar]', sc); b.style.transition = 'none'; b.style.transform = 'scaleX(0)'; void b.offsetWidth; b.style.transition = ''; b.style.transform = 'scaleX(.28)'; }
      if (v === 'hoje') { const r = $('[data-ring]', sc); const tr = r.style.transition; r.style.transition = 'none'; r.style.strokeDashoffset = '490'; void r.getBoundingClientRect(); r.style.transition = tr; r.style.strokeDashoffset = '245'; }
      if (v === 'comunidade') { const s = $('.stk .stamp', sc); if (s) bump(s, 'thud'); }
      if (v === 'camera') bump($('[data-flash]', sc), 'go');
    }
    const goFan = (i) => { cur = (i + hosts.length) % hosts.length; place(); enter(cur); };
    tabs.forEach((t, i) => t.addEventListener('click', () => goFan(i)));
    $('.fan__stage', fanEl).addEventListener('click', (e) => { const r = fanEl.getBoundingClientRect(); const x = e.clientX - (r.left + r.width / 2); if (Math.abs(x) > 70) goFan(cur + (x > 0 ? 1 : -1)); });
    tour.addEventListener('animationend', (e) => { if (e.animationName === 'tourfill') goFan(cur + 1); });
    addEventListener('resize', place, { passive: true });
    place();
    new IntersectionObserver((es) => es.forEach((e) => tour.classList.toggle('run', e.isIntersecting && !RM)), { threshold: 0.35 }).observe(fanEl);
  }

  // mapa da cidade em hexágonos (tela de território)
  function drawCityMap(svg) {
    const W = 390, H = 844, rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    let s = `<rect width="${W}" height="${H}" fill="#DDEFE3"/>`;
    for (let r = 0, y = -10; y < H; r++, y += 56) for (let x = r % 2 ? -34 : 0; x < W; x += 72) s += `<rect x="${x + 6}" y="${y + 6}" width="${60 - (r * 7 + x) % 9}" height="44" rx="9" fill="#EEF6F1"/>`;
    s += '<path d="M226 286c38-26 112-12 124 40s-36 96-86 86-76-100-38-126z" fill="#B6E3BF"/><path d="M-20 600c40-30 110-20 120 20s-50 70-90 60z" fill="#B6E3BF"/>';
    [[262, 318], [300, 340], [282, 372], [318, 384], [250, 356], [30, 620], [60, 640]].forEach(([x, y]) => (s += `<circle cx="${x}" cy="${y}" r="8" fill="#7FCB93"/>`));
    s += '<path d="M-30 470C70 430 130 520 220 500S350 420 430 452" fill="none" stroke="#6CC4E2" stroke-width="40" stroke-linecap="round"/><path d="M-30 470C70 430 130 520 220 500S350 420 430 452" fill="none" stroke="#8ED8EE" stroke-width="33"/>';
    s += '<path d="M-30 470C70 430 130 520 220 500S350 420 430 452" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 18"/>';
    const av = ['M-10 262L400 300', 'M132 -10L168 860', 'M-10 690L400 650'], st = ['M-10 380L400 360', 'M60 -10L40 860', 'M250 -10L270 860', 'M-10 560L400 590'];
    st.forEach((d) => (s += `<path d="${d}" stroke="#CFE1D7" stroke-width="6.5" fill="none"/><path d="${d}" stroke="#fff" stroke-width="4.5" fill="none"/>`));
    av.forEach((d) => (s += `<path d="${d}" stroke="#BCD3C8" stroke-width="14" fill="none"/><path d="${d}" stroke="#fff" stroke-width="10" fill="none"/>`));
    const hw = 'M330 -10C300 260 372 520 336 860';
    s += `<path d="${hw}" stroke="#E2B84A" stroke-width="20" fill="none"/><path d="${hw}" stroke="#FFE08A" stroke-width="15" fill="none"/><path d="${hw}" stroke="#fff" stroke-width="2" stroke-dasharray="9 10" fill="none"/>`;
    const TEAMS = [{ c: '#FF6B4A', me: 1, p: [[100, 560], [60, 300]] }, { c: '#0BB8C0', p: [[250, 300], [330, 180]] }, { c: '#1FBF83', p: [[290, 520]] }, { c: '#7B61FF', p: [[200, 720], [20, 440]] }];
    const R = 26, w = Math.sqrt(3) * R; let k = 0;
    for (let j = 0, y = 120; y < 800; j++, y += 1.5 * R) for (let x = j % 2 ? w / 2 : 0; x < W + w; x += w, k++) {
      const u = rnd(k); if (u < 0.22) { s += `<polygon points="${hexPts(x, y, 24.4)}" fill="none" stroke="rgba(16,34,43,.09)" stroke-width="1.4"/>`; continue; }
      let best = null, bd = 1e9; TEAMS.forEach((t) => t.p.forEach(([px, py]) => { const d = Math.hypot(px - x, py - y) * (0.8 + rnd(k + 99) * 0.5); if (d < bd) { bd = d; best = t; } }));
      s += `<polygon class="hx${best.me ? ' hx--me' : ''}" data-hx="${k}" points="${hexPts(x, y, 24.4)}" fill="${best.c}" fill-opacity="${best.me ? 0.44 : 0.34}" stroke="${best.c}" stroke-opacity=".7" stroke-width="1.6"/>`;
      if (u > 0.93) s += `<polygon points="${hexPts(x, y, 13.4)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-dasharray="7 5"/>`;
    }
    s += '<circle cx="200" cy="420" r="64" fill="#FF6B4A" fill-opacity=".12" stroke="#FF6B4A" stroke-width="3" stroke-dasharray="10 7"/>';
    s += '<g transform="translate(232 330)"><rect x="-3" y="10" width="6" height="12" fill="#DB9E00"/><circle r="22" fill="#fff" stroke="#FFC533" stroke-width="4"/><circle r="7" fill="#FFC533"/></g>';
    s += '<g transform="translate(58 400)"><rect x="-22" y="-22" width="44" height="44" rx="14" fill="#FFF2C7" stroke="#FFC533" stroke-width="3"/><rect x="-11" y="-6" width="22" height="16" rx="3" fill="#DB9E00"/><rect x="-11" y="-10" width="22" height="7" rx="3" fill="#FFC533"/></g>';
    s += '<g transform="translate(186 300)"><rect x="-46" y="-12" width="92" height="22" rx="11" fill="#10222B"/><text class="crown" y="3">Rei do Centro</text></g>';
    s += '<text x="186" y="262">CENTRO</text><text x="120" y="604">VILA NOVA</text><text x="292" y="520">JD. DAS FLORES</text><text x="290" y="416">PARQUE</text>';
    s += '<g transform="translate(124 548)"><circle class="you-p" r="44" fill="#FF6B4A" fill-opacity=".35"/><circle r="16" fill="#fff" style="filter:drop-shadow(0 3px 4px rgba(16,34,43,.3))"/><circle r="11" fill="#FF6B4A"/></g>';
    svg.innerHTML = s;
  }
  const cityMap = $('[data-citymap]');
  if (cityMap) {
    drawCityMap(cityMap);
    const near = $$('.hx', cityMap).filter((p) => !p.classList.contains('hx--me'));
    if (!RM) (async () => { for (;;) { await until('gb'); await sleep(1800); const p = near[Math.floor(Math.random() * near.length)]; p.setAttribute('fill', '#FF6B4A'); p.setAttribute('stroke', '#FF6B4A'); p.setAttribute('fill-opacity', '.44'); p.classList.add('hx--me'); bump(p, 'flash'); } })();
  }

  // trilha de níveis: do 1 ao 100, faixa por faixa
  const trilha = $('[data-trilha]');
  if (trilha) {
    const FX = [[1, 'Largada'], [10, 'Ritmo'], [25, 'Máquina'], [40, 'Fera'], [60, 'Imparável'], [80, 'Elite'], [100, 'Ícone']];
    const UN = { 10: 'Moldura', 25: 'Capa', 40: 'Moldura', 60: 'Capa', 80: 'Moldura', 100: 'Coroa' };
    $('[data-tnodes]', trilha).innerHTML = FX.map(([l, n], i) => `<div class="tnd" style="left:${((i / 6) * 100).toFixed(3)}%" data-l="${l}"><span class="tnd__c">${l}</span><b>${n}</b>${UN[l] ? `<small class="tnd__u${l === 100 ? ' tnd__u--k' : ''}">${l === 100 ? `<img src="${ART('coroa')}" alt="">` : ''}${UN[l]}</small>` : ''}</div>`).join('');
    const nodes = $$('.tnd', trilha), fill = $('[data-tfill]', trilha), me = $('[data-tme]', trilha), lv = $('[data-tlvl]', trilha), fx = $('[data-tfx]', trilha);
    const xOf = (L) => { for (let i = 0; i < 6; i++) { const a = FX[i][0], b = FX[i + 1][0]; if (L <= b) return (i + (L - a) / (b - a)) / 6; } return 1; };
    const setL = (L) => {
      const x = xOf(L); fill.style.transform = `scaleX(${x.toFixed(4)})`; me.style.setProperty('--x', x.toFixed(4));
      lv.textContent = String(Math.round(L)); let name = FX[0][1];
      nodes.forEach((n) => { const on = L >= +n.dataset.l; n.classList.toggle('on', on); if (on) name = $('b', n).textContent; });
      fx.textContent = name;
    };
    setL(RM ? 37 : 1);
    trilha.dataset.vis = 'trilha'; io.observe(trilha);
    if (!RM) (async () => { for (;;) {
      await until('trilha'); await sleep(700);
      await new Promise((res) => { const t0 = performance.now(), D = 8200; const st = (now) => { const k = Math.min(1, (now - t0) / D), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; setL(1 + 99 * e); if (k < 1) requestAnimationFrame(st); else res(); }; requestAnimationFrame(st); });
      trilha.classList.add('top'); await sleep(2600); trilha.classList.remove('top'); setL(1); await sleep(400);
    } })();
  }

  // carimbos, X1 e GoCoins se mexendo
  const gbEl = $('.gb');
  if (gbEl) { gbEl.dataset.vis = 'gb'; io.observe(gbEl); }
  const stv = $('[data-stv]');
  if (stv && !RM) (async () => { const sts = $$('.stamp', stv), n = $('[data-stvn]', stv); let i = 0; for (;;) { await until('gb'); await sleep(1400); const s2 = sts[i++ % sts.length]; bump(s2, 'hit'); n.style.left = s2.offsetLeft + s2.offsetWidth - 18 + 'px'; n.style.top = s2.offsetTop - 16 + 'px'; bump(n, 'go'); } })();
  const x1 = $('[data-x1]');
  if (x1 && !RM) (async () => { const ok = $('[data-x1ok]', x1); for (;;) { await until('gb'); await sleep(2400); ok.classList.add('press'); await sleep(200); ok.classList.remove('press'); x1.classList.add('ok'); await sleep(2600); x1.classList.remove('ok'); } })();
  const coins = $('[data-coins]');
  if (coins && !RM) (async () => { let c = 1250; for (;;) { await until('gb'); await sleep(3400); c += 25; coins.textContent = S.fmt(c); bump(coins.parentElement); } })();

})();
