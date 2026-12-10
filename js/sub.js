// Páginas de solução: monta os celulares do herói com as telas do app (telas.js) e os números da simulação (sim.js).
(() => {
  const S = window.SIM, BASE = window.GTG_BASE || '';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ART = (n) => `${BASE}img/art/${n}.svg`;
  const ME = 'logistica';
  const proto = $('#proto .scr');
  if (!proto || !S) return;

  const FACES = { mariana: ['#FFD3C2', '#8A3A10', 'a'], rafael: ['#CDEFF1', '#234B55', 'a'], carla: ['#E9E4FF', '#4330B0', 'b'], pedro: ['#FFF2C7', '#5C4300', 'a'], juliana: ['#FFE5DD', '#A8331A', 'b'], bruno: ['#D6F5E8', '#0F6B49', 'a'] };
  const HAIR = { a: 'M5 18a15 15 0 0 1 30 0c-4-4-9-6-15-6s-11 2-15 6z', b: 'M5 20a15 15 0 0 1 30 0v6c-2-8-6-13-15-13S7 18 5 26z' };
  const faceSvg = (k) => { const [bg, h, s] = FACES[k] || FACES.mariana; return `<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${bg}"/><path d="${HAIR[s]}" fill="${h}"/><circle cx="14.5" cy="22" r="1.9" fill="#10222B"/><circle cx="25.5" cy="22" r="1.9" fill="#10222B"/><path d="M15 28c3 3 7 3 10 0" stroke="#10222B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`; };
  const hexPts = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 180 * (60 * i - 30); return (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1); }).join(' ');
  function miniHex(svg) {
    const cols = ['#FF6B4A', '#0BB8C0', '#2A4650', '#1FBF83', '#0BB8C0', '#FF6B4A', '#FF6B4A', '#7B61FF', '#2A4650', '#0BB8C0', '#FF6B4A', '#1FBF83'];
    let s = '';
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const cx = 10 + q * 17 + (r % 2 ? 8.5 : 0), cy = 11 + r * 15; s += `<polygon points="${hexPts(cx, cy, 9.5)}" fill="${cols[r * 4 + q]}"/>`; }
    svg.innerHTML = s;
  }

  // números do app
  const set = (root, sel, v) => $$(sel, root).forEach((e) => (e.textContent = v));
  function fill(root) {
    const rk = S.ranked(), me = rk.findIndex((x) => x.r.id === ME), above = me > 0 ? rk[me - 1] : null;
    set(root, '[data-total]', S.fmt(S.total()));
    set(root, '[data-pct]', S.pc(S.pct()));
    set(root, '[data-myrank]', '#' + (me + 1));
    set(root, '[data-gap]', S.fmt(above ? Math.ceil((above.p - rk[me].p) * rk[me].r.pop) : 0));
    set(root, '[data-above]', above ? above.r.n : 'ninguém');
    set(root, '[data-abovepos]', me + 'º');
    const av = (g, cls) => `<span class="${cls}" style="background:${g.c}"><img src="${ART('pin')}" alt=""></span>`;
    const pod = [[1, 64, '#B9C8CF', 72, '#C5D3D9', '#3E525C'], [0, 78, '#FFC533', 100, '#FFC533', '#5C4300'], [2, 64, '#FF9F7A', 52, '#FF9F7A', '#7A2A12']];
    $$('[data-podium]', root).forEach((el) => (el.innerHTML = pod.map(([i, a, ring, h, bc, nc]) => { const x = rk[i], mine = x.r.id === ME; return `<div class="pod"><span class="pod__av" style="width:${a}px;height:${a}px;background:${x.r.c};box-shadow:0 0 0 4px ${mine ? '#0BB8C0' : ring}"><img src="${ART('pin')}" alt=""></span><b>${x.r.n}</b><em>${S.pc(x.p)}</em><span class="pod__blk" style="height:${h}px;background:${bc};color:${nc}">${i + 1}</span></div>`; }).join('')));
    $$('[data-dslist]', root).forEach((el) => (el.innerHTML = rk.slice(3).map((x, j) => `<div class="lr${x.r.id === ME ? ' me' : ''}"><span class="lr__p">${j + 4}</span>${av(x.r, 'lr__av')}<span class="lr__n"><b>${x.r.n}</b><span>${S.fmt(x.r.pop)} pessoas · ${S.fmt(x.c)} postaram</span></span><span class="lr__v">${S.pc(x.p)}</span></div>`).join('')));
    $$('[data-face]', root).forEach((e) => { if (!e.firstElementChild) e.innerHTML = faceSvg(e.dataset.face); });
    $$('[data-minihex]', root).forEach(miniHex);
    $$('[data-pills]', root).forEach((e) => (e.innerHTML = ''));
    $$('[data-nvbar]', root).forEach((b) => (b.style.transform = 'scaleX(.28)'));
  }

  // celulares: <div class="pw" data-phone="hoje" style="--k:.7"></div>
  const tabbar = $('.tabbar', proto);
  $$('[data-phone]').forEach((host) => {
    const v = host.dataset.phone;
    host.innerHTML = '<div class="phone"><div class="scr"></div></div>';
    const scr = $('.scr', host);
    const view = $(`[data-view="${v}"]`, proto); if (!view) return;
    const n = view.cloneNode(true); n.hidden = false; scr.appendChild(n); scr.dataset.v = v;
    if (['hoje', 'desafio', 'comunidade', 'nivel'].includes(v)) { const tb = tabbar.cloneNode(true); $$('.tb[data-tab]', tb).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === v))); scr.appendChild(tb); }
    host.setAttribute('aria-hidden', 'true'); host.inert = true;
    fill(scr);
  });
})();
