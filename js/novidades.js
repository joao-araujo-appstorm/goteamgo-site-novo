/* Novidades em teste (10/12): animação do quiz ao vivo (#quiz-ao-vivo) e da corrida (#corrida).
   Pra tirar: apagar as duas seções da home, este arquivo e o css/novidades.css. */
(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => n.toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'pt-BR');
  const ao = (el, fn, limiar = 0.3) => {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(([e]) => fn(e.isIntersecting), { threshold: limiar }).observe(el);
  };
  const CORES = ['#FFC533', '#0BB8C0', '#E5484D', '#4D7CFE', '#2EAB61', '#FFFFFF'];
  function confete(caixa, n, { x = 50, abre = 40, t0 = '-6%', dur = 2 } = {}) {
    for (let k = 0; k < n; k++) {
      const i = document.createElement('i');
      const w = 6 + Math.random() * 6;
      i.style.cssText = `--x:${x + (Math.random() - 0.5) * abre}%;--dx:${Math.round((Math.random() - 0.5) * 160)}px;--r:${Math.round(300 + Math.random() * 500) * (Math.random() < 0.5 ? -1 : 1)}deg;--d:${(dur * (0.75 + Math.random() * 0.5)).toFixed(2)}s;--dl:${(Math.random() * 0.35).toFixed(2)}s;--w:${w.toFixed(1)}px;--c:${CORES[k % CORES.length]};--t0:${t0}`;
      caixa.append(i);
      setTimeout(() => i.remove(), (dur * 1.3 + 0.5) * 1000);
    }
  }

  // ---------- quiz ao vivo: sala › pergunta › resposta › pódio, em volta ----------
  const qv = document.querySelector('[data-qv]');
  if (qv) {
    const FASES = [['sala', 5600], ['perg', 5400], ['res', 4000], ['podio', 5800]];
    const passos = [...document.querySelectorAll('[data-qv-passos] button')];
    const caixaPassos = document.querySelector('[data-qv-passos]');
    const nomes = qv.querySelector('[data-qv-nomes]');
    const pessoas = qv.querySelector('[data-qv-n]');
    const tempo = qv.querySelector('[data-qv-t]');
    const anel = qv.querySelector('.qv__timer');
    const respostas = qv.querySelector('[data-qv-r]');
    const conf = qv.querySelector('[data-qv-confete]');
    const GENTE = [['Ana', '#E5484D'], ['Bruno', '#4D7CFE'], ['Carla', '#F5B300'], ['Diego', '#2EAB61'], ['Elisa', '#4D7CFE'], ['Fábio', '#E5484D'], ['Gabi', '#2EAB61'], ['Camila', '#F5B300']];
    let atual = 0, timers = [], rodando = false;
    const depois = (fn, ms) => timers.push(setTimeout(fn, ms));
    const para = () => { timers.forEach(clearTimeout); timers = []; };
    const chip = ([nome, cor]) => {
      const s = document.createElement('span');
      s.innerHTML = `<i style="--c:${cor}">${nome[0]}</i>${nome}`;
      nomes.append(s);
    };

    function mostra(k, auto) {
      para();
      atual = k;
      const [fase, dur] = FASES[k];
      qv.dataset.fase = fase;
      passos.forEach((b, j) => {
        b.classList.remove('is-on');
        b.classList.toggle('is-feito', j < k);
        b.style.setProperty('--dur', `${dur}ms`);
        b.setAttribute('aria-pressed', String(j === k));
      });
      void caixaPassos.offsetWidth; // recomeça a barrinha da etapa
      passos[k].classList.add('is-on');
      caixaPassos.classList.toggle('is-parado', !auto);
      const lento = !auto || reduz;

      if (fase === 'sala') {
        nomes.textContent = '';
        pessoas.textContent = '0';
        if (lento) { GENTE.forEach(chip); pessoas.textContent = String(GENTE.length); }
        else GENTE.forEach((g, j) => depois(() => { chip(g); pessoas.textContent = String(j + 1); }, 400 + j * 430));
      } else {
        pessoas.textContent = String(GENTE.length);
      }
      if (fase === 'perg') {
        respostas.textContent = '0';
        anel.style.setProperty('--t', 1);
        tempo.textContent = '20';
        if (lento) { respostas.textContent = '8'; anel.style.setProperty('--t', 0.4); tempo.textContent = '8'; }
        else {
          for (let s = 1; s <= 20; s++) depois(() => { tempo.textContent = String(20 - s); anel.style.setProperty('--t', (20 - s) / 20); }, s * 240);
          [700, 1300, 1700, 2300, 2700, 3200, 3900, 4400].forEach((ms, j) => depois(() => { respostas.textContent = String(j + 1); }, ms));
        }
      }
      if (fase === 'res') { respostas.textContent = '8'; tempo.textContent = '0'; anel.style.setProperty('--t', 0); }
      if (fase === 'podio' && !reduz) depois(() => confete(conf, 56, { x: 50, abre: 70, dur: 2.4 }), lento ? 200 : 2100);
      if (auto) depois(() => mostra((k + 1) % FASES.length, true), dur);
    }

    passos.forEach((b, j) => b.addEventListener('click', () => mostra(j, rodando && !reduz)));
    if (reduz) mostra(2, false);
    else {
      ao(qv, (sim) => {
        if (sim && !rodando) { rodando = true; mostra(atual, true); }
        else if (!sim && rodando) { rodando = false; para(); }
      }, 0.35);
      document.addEventListener('visibilitychange', () => { if (document.hidden && rodando) { rodando = false; para(); } });
    }
  }

  // ---------- corrida: corredores cruzam a chegada, o relógio corre, o placar atualiza ----------
  const rc = document.querySelector('[data-rc]');
  if (rc) {
    const gente = rc.querySelector('[data-rc-gente]');
    const relogio = rc.querySelector('[data-rc-relogio]');
    const lista = rc.querySelector('[data-rc-lista]');
    const nChegou = rc.querySelector('[data-rc-n]');
    const barra = rc.querySelector('[data-rc-barra]');
    const conf = rc.querySelector('[data-rc-confete]');
    const TOTAL = 312;
    // largura de cada quadro / altura da tira (6 quadros por tira)
    const SPR = [['corre-a', 220, 360], ['corre-b', 239, 360], ['corre-c', 221, 360], ['corre-d', 242, 360], ['corre-e', 239, 360], ['corre-f', 226, 360], ['gingo', 567, 640]];
    const NOMES = ['Ana', 'Bruno', 'Camila', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Heitor', 'Isa', 'João', 'Lara', 'Marcos', 'Nina', 'Otávio', 'Paula', 'Rafa', 'Sofia', 'Téo', 'Vitor', 'Bia'];
    // pistas: pé (cqh a partir do chão da cena), altura do corredor (cqh) e camada
    const PISTAS = [{ y: 19, h: 30, z: 1 }, { y: 10.5, h: 35, z: 2 }, { y: 2.5, h: 40, z: 3 }];
    // linha de chegada, em % da largura: vem do --fx do CSS (muda no celular)
    const lerFx = () => parseFloat(getComputedStyle(rc).getPropertyValue('--fx')) || 68;
    let FX = lerFx();
    let W = rc.clientWidth, H = rc.clientHeight;
    let seg = 23 * 60 + 48, chegaram = 36, rodando = false, raf = 0, ultimo = 0, acc = 0, nome = 0;
    const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const bibNovo = () => String(100 + Math.floor(Math.random() * 900)).padStart(4, '0');
    const ocupadas = [0, 0, 0];

    const corredores = SPR.map(([arq, fw, fh], k) => {
      const el = document.createElement('div');
      el.className = `rc__r${arq === 'gingo' ? ' rc__r--gingo' : ''}`;
      el.innerHTML = `<span class="rc__spr" style="--ar:${fw}/${fh}"><img src="img/gente/${arq}.webp" width="${fw * 6}" height="${fh}" alt="" decoding="async" draggable="false"></span><span class="rc__bib"></span>`;
      gente.append(el);
      return { el, bib: el.querySelector('.rc__bib'), gingo: arq === 'gingo', k };
    });

    function veste(r, inicio) {
      if (r.pista != null) ocupadas[r.pista]--;
      r.pista = [0, 1, 2].sort((a, b) => ocupadas[a] - ocupadas[b] + (Math.random() - 0.5))[0];
      ocupadas[r.pista]++;
      const p = PISTAS[r.pista];
      const h = r.gingo ? p.h * 0.82 : p.h;
      r.el.style.cssText = `--y:${p.y};--h:${h.toFixed(1)};z-index:${p.z}`;
      r.el.querySelector('.rc__spr').style.setProperty('--pas', `${(0.52 + Math.random() * 0.14).toFixed(2)}s`);
      r.nome = r.gingo ? 'Gingo' : NOMES[nome++ % NOMES.length];
      r.numero = r.gingo ? '0001' : bibNovo();
      r.bib.textContent = r.numero;
      r.bib.classList.remove('is-tempo');
      r.v = 0.075 + Math.random() * 0.035; // fração da largura por segundo
      r.x = inicio != null ? inicio : -0.08 - Math.random() * 0.35;
      r.chegou = r.x > FX / 100;
    }
    // onde a linha de chegada (inclinada) cruza a pista de cada um
    const linha = (r) => (FX / 100) + (0.012 * W + Math.tan(24 * Math.PI / 180) * (PISTAS[r.pista].y / 100) * H) / W;

    function chega(r) {
      chegaram = chegaram >= TOTAL ? 37 : chegaram + 1;
      const t = mmss(seg);
      r.bib.textContent = t;
      r.bib.classList.add('is-tempo');
      setTimeout(() => { if (r.chegou) { r.bib.classList.remove('is-tempo'); r.bib.textContent = r.numero; } }, 1500);
      const li = document.createElement('li');
      li.className = 'is-novo';
      li.innerHTML = `<i>${chegaram}º</i><span>${r.nome}</span><b>${t}</b>`;
      lista.querySelectorAll('.is-novo').forEach((x) => x.classList.remove('is-novo'));
      lista.prepend(li);
      while (lista.children.length > 3) lista.lastElementChild.remove();
      nChegou.textContent = fmt(chegaram);
      barra.style.setProperty('--p', ((chegaram / TOTAL) * 100).toFixed(1));
      if (r.gingo) confete(conf, 40, { x: FX + 1, abre: 26, t0: '28%', dur: 1.8 });
      else confete(conf, 8, { x: FX + 1, abre: 10, t0: '30%', dur: 1.4 });
    }

    function quadro(t) {
      if (!rodando) return;
      const dt = Math.min(0.05, (t - (ultimo || t)) / 1000);
      ultimo = t;
      acc += dt;
      while (acc >= 0.2) { // o relógio da prova anda 5x mais rápido
        acc -= 0.2;
        seg = seg >= 38 * 60 ? 23 * 60 + 48 : seg + 1;
        relogio.textContent = mmss(seg);
      }
      corredores.forEach((r) => {
        r.x += r.v * dt;
        if (!r.chegou && r.x >= linha(r)) { r.chegou = true; chega(r); }
        if (r.x > 1.12) veste(r);
        r.el.style.transform = `translate3d(${(r.x * W).toFixed(1)}px,0,0)`;
      });
      raf = requestAnimationFrame(quadro);
    }

    // começa com a galera espalhada pela pista
    const espalha = [0.06, 0.2, 0.33, 0.47, 0.58, 0.8, 0.93];
    corredores.forEach((r, k) => veste(r, espalha[k]));
    corredores.forEach((r) => { r.el.style.transform = `translate3d(${(r.x * W).toFixed(1)}px,0,0)`; });
    if ('ResizeObserver' in window) new ResizeObserver(() => {
      W = rc.clientWidth; H = rc.clientHeight; FX = lerFx();
      if (!rodando) corredores.forEach((r) => { r.el.style.transform = `translate3d(${(r.x * W).toFixed(1)}px,0,0)`; });
    }).observe(rc);

    if (!reduz) {
      ao(rc, (sim) => {
        if (sim && !rodando) { rodando = true; ultimo = 0; raf = requestAnimationFrame(quadro); }
        else if (!sim && rodando) { rodando = false; cancelAnimationFrame(raf); }
      }, 0.15);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { rodando = false; cancelAnimationFrame(raf); }
        else if (!rodando && rc.getBoundingClientRect().top < innerHeight && rc.getBoundingClientRect().bottom > 0) { rodando = true; ultimo = 0; raf = requestAnimationFrame(quadro); }
      });
    }
  }

  // ---------- inscrição paga: aguardando o Pix › pago, e o arrecadado sobe ----------
  const pg = document.querySelector('[data-pg]');
  if (pg && !reduz) {
    const arr = document.querySelector('[data-pg-arr]');
    const pagos = document.querySelector('[data-pg-n]');
    const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    let total = 24848.9, n = 311, timers = [], rodando = false;
    const para = () => { timers.forEach(clearTimeout); timers = []; };
    function volta() {
      pg.dataset.st = 'espera';
      timers.push(setTimeout(() => {
        pg.dataset.st = 'pago';
        total += 79.9; n += 1;
        arr.textContent = brl(total);
        pagos.textContent = fmt(n);
        arr.classList.remove('is-sobe'); void arr.offsetWidth; arr.classList.add('is-sobe');
      }, 2200));
      timers.push(setTimeout(volta, 5200));
    }
    ao(pg, (sim) => {
      if (sim && !rodando) { rodando = true; volta(); }
      else if (!sim && rodando) { rodando = false; para(); }
    }, 0.5);
  } else if (pg) pg.dataset.st = 'pago';

  // botão com data-objetivo: já escolhe o objetivo no formulário de contato
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-objetivo]');
    const sel = document.querySelector('#leadForm select[name="objetivo"]');
    if (b && sel) sel.value = b.dataset.objetivo;
  });
})();
