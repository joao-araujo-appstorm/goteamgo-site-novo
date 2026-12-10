// Monte seu app (/monte-seu-app/). O visitante escolhe o objetivo, os recursos e a cara da empresa, e o celular ao lado
// vira o app dele: cada recurso escolhido encaixa um card na tela inicial e as abas mudam.
// No fim abre o WhatsApp com tudo preenchido (como o formulário do site). A montagem fica no endereço (#o=…&m=…),
// então o link copiado abre o mesmo app pra quem receber. A logo não vai no link nem na mensagem: fica só no navegador.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BASE = window.GTG_BASE || '';
  const ART = (n) => `${BASE}img/art/${n}.svg`;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA_NUMBER = '5512988321916';
  const track = (name, params = {}) => { if (typeof gtag === 'function') gtag('event', name, params); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => n.toLocaleString('pt-BR');
  const nw = (t) => String(t).replace(/(\S+-\S+)/g, '<span class="ma-nw">$1</span>');

  // ---------- catálogo: só o que o app já tem ----------
  const GRUPOS = [
    ['mov', 'Movimento', 'Atividade física medida pelo celular ou pelo relógio.'],
    ['dig', 'Desafios digitais', 'Jogos e conteúdo pra participar de qualquer lugar.'],
    ['comp', 'Competição', 'O que faz o time voltar todo dia.'],
    ['pre', 'Premiação', 'Ponto que vira prêmio.'],
    ['com', 'Comunidade', 'A conversa acontece dentro do app.'],
  ];
  const MODS = {
    ativ: ['mov', 'Desafios de atividade', 'Corrida, caminhada, bike e mais. Cada treino vira ponto pro time.', 'corrida'],
    saude: ['mov', 'Relógio e apps de treino', 'O treino chega sozinho do Apple Saúde, do Health Connect ou do Strava.', 'relogio'],
    mapa: ['mov', 'Território no mapa', 'Os times conquistam os hexágonos da cidade com os treinos.', 'pin'],
    quiz: ['dig', 'Quiz', 'Perguntas rápidas sobre qualquer tema, valendo pontos.', 'check'],
    missao: ['dig', 'Missões e trilhas', 'Tarefas em sequência: conteúdo, foto, check-in e quiz.', 'bandeira'],
    cartas: ['dig', 'Cartas colecionáveis', 'Pacotes pra abrir e uma coleção pra completar.', 'coroa'],
    rank: ['comp', 'Ranking por equipe', 'Pódio ao vivo por área, unidade ou cidade.', 'trofeu'],
    x1: ['comp', 'X1', 'Duelo entre duas pessoas, com revanche e ranking.', 'raio'],
    torneio: ['comp', 'Torneios', 'Chave de mata-mata com inscrição, jogos e campeão.', 'obj-trofeu-ouro'],
    seq: ['comp', 'Sequência, nível e medalhas', 'Dias seguidos, nível que sobe e medalha a cada conquista.', 'chama'],
    loja: ['pre', 'Loja com GoCoins', 'Os pontos viram moeda pra trocar por prêmios.', 'estrela'],
    sorteio: ['pre', 'Raspadinha e sorteios', 'Prêmios surpresa pra quem participa.', 'ped-so-ouro'],
    feed: ['com', 'Feed e stories', 'Foto do treino, incentivo e comentário entre colegas.', 'coracao'],
    grupos: ['com', 'Grupos e conversas', 'Turmas por interesse, com chat dentro do app.', 'pessoas'],
    avisos: ['com', 'Comunicados e agenda', 'Avisos da empresa, eventos com inscrição e aniversariantes.', 'carimbo'],
  };
  const IDS = Object.keys(MODS);
  const OBJS = [
    ['bem', 'Saúde e bem-estar', 'Movimento, hábitos e saúde mental no dia a dia.', 'yoga', ['ativ', 'saude', 'seq', 'quiz', 'rank', 'feed', 'loja'], 'NR-1'],
    ['eng', 'Engajamento e cultura', 'Integração, valores e reconhecimento entre as áreas.', 'pessoas', ['rank', 'quiz', 'missao', 'feed', 'avisos', 'loja']],
    ['comp', 'Competição entre equipes', 'Áreas, unidades ou cidades disputando o placar.', 'trofeu', ['ativ', 'rank', 'x1', 'torneio', 'mapa', 'seq']],
    ['trein', 'Treinamento e integração', 'Trilhas de missões e quiz pra aprender jogando.', 'montanha', ['missao', 'quiz', 'cartas', 'seq', 'loja', 'avisos']],
    ['evento', 'Evento corporativo', 'Missões, ranking ao vivo e prêmios no dia do evento.', 'obj-bandeira-ouro', ['missao', 'rank', 'sorteio', 'feed', 'avisos']],
    ['esg', 'ESG e voluntariado', 'Ações sociais e ambientais com participação medida.', 'folha', ['missao', 'ativ', 'rank', 'feed', 'avisos']],
  ];
  const OBJ = Object.fromEntries(OBJS.map((o) => [o[0], o]));
  const CURTO = { bem: 'bem-estar', eng: 'engajamento', comp: 'competição', trein: 'treinamento', evento: 'evento', esg: 'ESG' };
  const lista = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`);
  const PESSOAS = ['Até 50', '51–200', '201–500', '501–1.000', '+1.000'];
  // o último é o "Personalizar": abre um campo pra escrever as datas (datas definidas, espaçadas, eventos diferentes)
  const TEMPOS = ['Um dia de evento', '1 mês', '3 meses', 'O ano todo', 'Personalizar'];
  const T_LIVRE = TEMPOS.length - 1;
  const CORES = [['#0BB8C0', 'Ciano'], ['#2563EB', 'Azul'], ['#7B61FF', 'Violeta'], ['#E11D48', 'Vermelho'], ['#FF6B4A', 'Coral'], ['#F5A524', 'Amarelo'], ['#16A34A', 'Verde'], ['#10222B', 'Grafite']];
  const COR0 = CORES[0][0];

  const st = { obj: new Set(), manual: new Map(), empresa: '', cor: COR0, logo: '', pessoas: -1, tempo: -1, tempoTxt: '', passo: 1 };
  let tocou = false; // só escreve no endereço depois que a pessoa mexer

  const sugeridos = () => { const s = new Set(); st.obj.forEach((o) => OBJ[o][4].forEach((m) => s.add(m))); return s; };
  const ativos = () => { const s = sugeridos(); st.manual.forEach((v, k) => (v ? s.add(k) : s.delete(k))); return IDS.filter((k) => s.has(k)); };

  // ---------- cores da marca: o celular inteiro sai de uma cor só ----------
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = (h) => { const c = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  function tema(c) {
    let t = c; // versão da cor que dá pra ler em fundo branco
    for (let i = 0; i < 14 && contraste(t, '#FFFFFF') < 4.5; i++) t = mix(t, '#000000', 0.12);
    const claro = lum(c) > 0.42;
    const s = document.body.style;
    s.setProperty('--mc', c);
    s.setProperty('--mc-d', mix(c, '#000000', 0.24));
    s.setProperty('--mc-l', mix(c, '#FFFFFF', claro ? 0.12 : 0.24));
    s.setProperty('--mc-s', mix(c, '#FFFFFF', 0.86));
    s.setProperty('--mc-t', t);
    s.setProperty('--mc-ink', claro ? '#10222B' : '#FFFFFF');
    document.body.classList.toggle('ma--claro', claro);
  }

  // ---------- rostos (os mesmos do site) ----------
  const FACES = { mariana: ['#FFD3C2', '#8A3A10', 'a'], rafael: ['#CDEFF1', '#234B55', 'a'], carla: ['#E9E4FF', '#4330B0', 'b'], pedro: ['#FFF2C7', '#5C4300', 'a'], juliana: ['#FFE5DD', '#A8331A', 'b'], bruno: ['#D6F5E8', '#0F6B49', 'a'] };
  const HAIR = { a: 'M5 18a15 15 0 0 1 30 0c-4-4-9-6-15-6s-11 2-15 6z', b: 'M5 20a15 15 0 0 1 30 0v6c-2-8-6-13-15-13S7 18 5 26z' };
  const faceSvg = (k) => { const [bg, h, s] = FACES[k] || FACES.mariana; return `<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${bg}"/><path d="${HAIR[s]}" fill="${h}"/><circle cx="14.5" cy="22" r="1.9" fill="#10222B"/><circle cx="25.5" cy="22" r="1.9" fill="#10222B"/><path d="M15 28c3 3 7 3 10 0" stroke="#10222B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`; };
  const faces = (root) => $$('[data-face]', root).forEach((e) => { if (!e.firstElementChild) e.innerHTML = faceSvg(e.dataset.face); });

  // ---------- celular: tela inicial montada com os recursos ----------
  const ic = (n) => `<svg class="ai" aria-hidden="true"><use href="#${n}"/></svg>`;
  const hexPts = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 180) * (60 * i - 30); return (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1); }).join(' ');
  function mapaSvg() {
    const cor = ['#FF6B4A', '#7B61FF', '#FFC533', '#1FBF83', '#0BB8C0'], g = '#E3EEF0';
    const dono = 'aabbx0cxcc0ae0aabxdc1aabxxddcceaxbbddce0xbbdxcee0'; // letras = times, x/0/1 = vazio
    let s = '', i = 0;
    for (let r = 0; r < 4; r++) for (let q = 0; q < 12; q++, i++) {
      const ch = dono[i] || 'x', k = 'abcde'.indexOf(ch), cx = 14 + q * 26 + (r % 2 ? 13 : 0), cy = 16 + r * 22;
      const meu = ch === 'a' && (q === 3 || q === 4) && r === 2;
      s += `<polygon points="${hexPts(cx, cy, 13.4)}" fill="${k >= 0 ? cor[k] : g}"${meu ? ' class="pulsa"' : ''}/>`;
    }
    return `<svg class="mh__map" viewBox="0 0 330 92" aria-hidden="true">${s}</svg>`;
  }
  const CARDS = {
    avisos: () => `<div class="mh__ch">${ic('i-bell')}Da empresa</div>
      <div class="mh__av"><span class="mh__date"><small>seg</small><b class="g">15</b></span><div><b>Semana da saúde</b><span>Palestra às 10h no auditório. Inscrição pelo app.</span></div></div>`,
    rank: () => `<div class="mh__ch">${ic('i-trophy')}Ranking dos times<span class="mh__live">ao vivo</span></div>
      <div class="mh__pod">
        <div><span class="mh__pav" style="background:#7B61FF"><img src="${ART('pin')}" alt=""></span><b>TI</b><i style="height:50px">2</i></div>
        <div><span class="mh__pav mh__pav--1" style="background:#FFC533"><img src="${ART('pin')}" alt=""></span><b>RH</b><i style="height:68px">1</i></div>
        <div class="me"><span class="mh__pav" style="background:#FF6B4A"><img src="${ART('pin')}" alt=""></span><b>Logística</b><i style="height:38px">3</i></div>
      </div>
      <p class="mh__p">Faltam <b>12 pessoas</b> pra Logística passar o TI.</p>`,
    missao: () => `<div class="mh__ch">${ic('i-flag')}Trilha de integração<small>2 de 5</small></div>
      <div class="mh__trail"><i class="ok">${ic('i-check')}</i><b class="ok"></b><i class="ok">${ic('i-check')}</i><b class="ok"></b><i class="now">3</i><b></b><i>4</i><b></b><i>5</i></div>
      <p class="mh__p"><b>Agora:</b> check-in na palestra de boas-vindas<span class="chip chip--so">+20</span></p>`,
    quiz: () => `<div class="mh__ch">${ic('i-spark')}Quiz da semana<small>3 de 5</small></div>
      <p class="mh__q">Quantos minutos de atividade por semana a OMS recomenda, no mínimo?</p>
      <div class="mh__opts"><span>75 min</span><span class="ok">150 min${ic('i-check')}</span><span>30 min</span></div>`,
    x1: () => `<div class="mh__ch">${ic('i-flash')}X1<span class="chip chip--so">valendo</span></div>
      <div class="mh__vs"><div><span class="face" data-face="mariana"></span><b>Você</b></div><em class="sp">vs</em><div><span class="face" data-face="rafael"></span><b>Rafael</b></div></div>
      <p class="mh__p mh__p--c">5 km até domingo. Entre vocês: <b>2 a 1 pra você</b>.</p>`,
    torneio: () => `<div class="mh__ch">${ic('i-trophy')}Torneio de beach tennis<small>quartas</small></div>
      <svg class="mh__chave" viewBox="0 0 322 96" aria-hidden="true">
        <g fill="#F2FAFA" stroke="#D7E8EA" stroke-width="2"><rect x="1" y="4" width="96" height="24" rx="8"/><rect x="1" y="38" width="96" height="24" rx="8" class="eu"/><rect x="1" y="68" width="96" height="24" rx="8"/><rect x="225" y="36" width="96" height="24" rx="8"/></g>
        <g fill="none" stroke="#D7E8EA" stroke-width="2.5" stroke-linecap="round"><path d="M97 16H120V48H160"/><path d="M97 80H120V48"/><path d="M200 48H225"/></g>
        <path class="eu-l" d="M97 50H120V48H160" fill="none" stroke-width="3" stroke-linecap="round"/>
        <rect x="160" y="34" width="40" height="28" rx="9" fill="#FFF2C7"/><text x="180" y="53" text-anchor="middle" font-size="15" font-weight="800" fill="#5C4300">sáb</text>
        <g font-size="12.5" font-weight="700" fill="#5B6E78"><text x="12" y="20">Pedro e Bia</text><text x="12" y="54" class="eu-t">Você e Carla</text><text x="12" y="84">Rafa e Léo</text><text x="236" y="52">Vencedor</text></g>
      </svg>
      <p class="mh__p">Seu jogo: sábado, 9h, quadra 2.</p>`,
    mapa: () => `<div class="mh__ch">${ic('i-flag')}Território<small>12 hexágonos</small></div>${mapaSvg()}
      <p class="mh__p">A Logística tomou <b>3 hexágonos</b> hoje.</p>`,
    seq: () => `<div class="seq__h"><b>12 dias</b><span>seguidos</span><em>nível 7</em></div>
      <div class="seq__d"><div class="done"><i><svg viewBox="0 0 24 24"><use href="#flame-w"/></svg></i>S</div><div class="done"><i><svg viewBox="0 0 24 24"><use href="#flame-w"/></svg></i>T</div><div class="done today"><i><svg viewBox="0 0 24 24"><use href="#flame-w"/></svg></i>Q</div><div><i></i>Q</div><div><i></i>S</div><div><i></i>S</div><div><i></i>D</div></div>
      <div class="mh__med"><img src="${ART('obj-bandeira-ouro')}" alt=""><span><b>Medalha nova</b> 30 dias em movimento</span></div>`,
    loja: () => `<div class="mh__ch">${ic('i-spark')}Loja<span class="mh__coin"><i></i>1.240</span></div>
      <div class="mh__shop"><div><img src="${ART('agua')}" alt=""><b>Garrafa</b><span>900</span></div><div><img src="${ART('halter')}" alt=""><b>Kit treino</b><span>2.400</span></div><div><img src="${ART('yoga')}" alt=""><b>Aula de yoga</b><span>1.500</span></div></div>`,
    cartas: () => `<div class="mh__ch">${ic('i-sheet')}Coleção<small>12 de 40</small></div>
      <div class="mh__cards"><div class="mh__fan"><span style="--r:-12deg;--x:-46px"><img src="${ART('coroa')}" alt=""></span><span style="--r:0deg;--x:0px"><img src="${ART('estrela')}" alt=""></span><span style="--r:12deg;--x:46px"><img src="${ART('raio')}" alt=""></span></div><span class="btn-a btn-a--cy btn-a--sm">Abrir pacote</span></div>`,
    sorteio: () => `<div class="mh__ch">${ic('i-spark')}Raspadinha liberada</div>
      <div class="mh__rasp"><b class="g">+200</b><span>GoCoins</span><i aria-hidden="true"></i></div>
      <p class="mh__p">Sorteio da semana: sexta, 17h.</p>`,
    feed: () => `<div class="mh__post"><span class="face" data-face="carla"></span><div><b>Carla Menezes</b><span>Caminhada, há 5 min</span></div></div>
      <div class="mh__ph"><svg class="scene" viewBox="0 330 390 312" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#scene"/></svg><img src="${BASE}img/gete-oi.webp" width="120" height="120" alt=""><span class="chip chip--so">+25</span></div>
      <div class="mh__act"><span class="btn-a btn-a--cy btn-a--sm">Incentivar</span><span class="stamp stamp--so">Bora!</span><b>12</b></div>`,
    grupos: () => `<div class="mh__ch">${ic('i-chat')}Grupos</div>
      <div class="mh__grp"><span class="face" data-face="bruno"></span><div><b>Corredores da Logística</b><span>Pedro: amanhã 6h no parque?</span></div><em>3</em></div>
      <div class="mh__grp"><span class="face" data-face="juliana"></span><div><b>Yoga de sexta</b><span>Juliana: trouxe tapete extra</span></div></div>`,
  };
  const ORDEM = ['avisos', 'rank', 'missao', 'quiz', 'x1', 'torneio', 'mapa', 'seq', 'loja', 'cartas', 'sorteio', 'feed', 'grupos'];

  const scr = $('#maScr'), phone = $('#maPhone');
  scr.innerHTML = `
<section class="view mh" data-v="inicio" aria-label="Tela inicial do app">
  <div class="sb"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="mh__hero">
    <svg class="deco" viewBox="0 0 390 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="350" cy="40" r="120" fill="#fff" opacity=".1"/><circle cx="20" cy="330" r="90" fill="#fff" opacity=".08"/></svg>
    <div class="mh__top"><span class="mh__logo" data-logo-box><b data-inicial>G</b></span><div class="mh__who"><b data-nome-app>GoTeamGo</b><span>Bora, Mariana!</span></div><span class="ibtn">${ic('i-bell')}</span><span class="face" data-face="mariana"></span></div>
    <div class="mh__mov" data-hero-mov>
      <div class="mh__ring"><svg viewBox="0 0 176 176" aria-hidden="true"><circle cx="88" cy="88" r="78" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="16"/><circle cx="88" cy="88" r="78" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-dasharray="490" stroke-dashoffset="245"/></svg><div class="mh__rc"><b class="g">1<small>/2</small></b><span>treinos hoje</span></div><img src="${BASE}img/gete-oi.webp" width="96" height="96" alt=""></div>
      <span class="btn-a btn-a--w mh__btn">${ic('i-camera')}Postar treino<span class="chip chip--so">até +25</span></span>
    </div>
    <div class="mh__pts" data-hero-pts><div><b class="g">1.240</b><span>pontos</span></div><div class="mh__lv"><span>Nível 7</span><i><b style="width:62%"></b></i><small>160 pro nível 8</small></div><img src="${BASE}img/gete-oi.webp" width="92" height="92" alt=""></div>
    <p class="mh__watch" data-hero-watch><i></i>Apple Saúde conectado, 2 treinos novos</p>
  </div>
  <div class="mh__body" data-body>
    <div class="mh__empty" data-empty><img src="${BASE}img/g2-aceno.svg" width="64" height="64" alt=""><b>Seu app começa aqui</b><span>Escolha os recursos e eles aparecem nesta tela.</span></div>
    ${ORDEM.map((k) => `<div class="mh__c${k === 'seq' ? ' card seq' : ''}${k === 'feed' ? ' mh__c--feed' : ''}" data-m="${k}" hidden>${CARDS[k]()}</div>`).join('')}
  </div>
</section>
<section class="view mh mh--loja" data-v="loja" hidden aria-label="Loja do app">
  <div class="sb sb--d"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="mh__lh"><h5>Loja</h5><span class="mh__coin mh__coin--g"><i></i>1.240</span></div>
  <p class="mh__ls">Troque seus GoCoins por prêmios da empresa.</p>
  <div class="mh__lg">${[['agua', 'Garrafa térmica', 900], ['halter', 'Kit treino', 2400], ['yoga', 'Aula de yoga', 1500], ['estrela', 'Moldura de ouro', 600], ['corrida', 'Inscrição na corrida', 3200], ['coracao', 'Doação pra ONG', 1000]].map(([a, n, p]) => `<div class="card"><img src="${ART(a)}" alt=""><b>${n}</b><span class="mh__coin"><i></i>${fmt(p)}</span></div>`).join('')}</div>
</section>`;
  const home = $('[data-v="inicio"]', scr), body = $('[data-body]', scr);

  // telas de verdade do app, já preenchidas pelo sub.js
  const real = { desafios: 'desafio', comunidade: 'comunidade', voce: 'nivel' };
  Object.entries(real).forEach(([aba, v]) => {
    const src = $(`#maSrc [data-view="${v}"]`); if (!src) return;
    const n = src.cloneNode(true); n.hidden = true; n.dataset.v = aba; n.removeAttribute('data-view'); scr.appendChild(n);
  });
  scr.insertAdjacentHTML('beforeend', '<nav class="tabbar mh__tabs" aria-label="Abas do app" data-tabs></nav>');
  faces(scr);
  // o celular é só prévia (o resumo em texto fica no palco e no passo 4): fora da ordem do Tab e dos leitores de tela
  phone.setAttribute('aria-hidden', 'true');
  $$('button,a,[tabindex]', scr).forEach((b) => (b.tabIndex = -1));

  let aba = 'inicio';
  function abrirAba(a) {
    if (!$(`[data-v="${a}"]`, scr)) a = 'inicio';
    aba = a;
    $$('.view', scr).forEach((v) => (v.hidden = v.dataset.v !== a));
    $$('.tb[data-tab]', scr).forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === a)));
  }
  function abas(a) {
    const tem = (...k) => k.some((x) => a.includes(x));
    const t = [['inicio', 'Início', 'i-home']];
    if (tem('ativ', 'rank', 'x1', 'torneio', 'mapa')) t.push(['desafios', 'Desafios', 'i-trophy']);
    if (tem('feed', 'grupos')) t.push(['comunidade', 'Comunidade', 'i-users']);
    if (tem('loja', 'cartas', 'sorteio')) t.push(['loja', 'Loja', 'i-spark']);
    t.push(['voce', 'Você', '']);
    const html = t.map(([id, l, i]) => `<button class="tb" type="button" data-tab="${id}" aria-selected="false">${i ? ic(i) : '<span class="tb__me"><span class="face" data-face="mariana"></span></span>'}${l}</button>`);
    if (t.length === 4 && tem('ativ', 'feed')) html.splice(2, 0, `<span class="tb tb--plus" aria-hidden="true"><span><i><svg class="ai ai--l"><use href="#i-plus"/></svg></i></span></span>`);
    const nav = $('[data-tabs]', scr);
    nav.innerHTML = html.join('');
    nav.dataset.n = t.length;
    $$('button', nav).forEach((b) => (b.tabIndex = -1));
    faces(nav);
    if (!t.some((x) => x[0] === aba)) aba = 'inicio';
    abrirAba(aba);
  }
  scr.addEventListener('click', (e) => {
    const tb = e.target.closest('.tb[data-tab]'); if (tb) { abrirAba(tb.dataset.tab); return; }
    const to = e.target.closest('[data-to]'); if (!to) return;
    const m = { hoje: 'inicio', desafio: 'desafios', comunidade: 'comunidade', medalha: 'voce', nivel: 'voce' }[to.dataset.to];
    if (m && $(`.tb[data-tab="${m}"]`, scr)) abrirAba(m);
  });

  // ---------- atualizar tudo ----------
  let antes = [];
  const label = (k) => MODS[k][1];
  function sync(animar = true) {
    const a = ativos(), novos = a.filter((k) => !antes.includes(k)), saiu = antes.filter((k) => !a.includes(k));
    // celular
    const mov = a.includes('ativ');
    $('[data-hero-mov]', scr).hidden = !mov;
    $('[data-hero-pts]', scr).hidden = mov;
    $('[data-hero-watch]', scr).hidden = !a.includes('saude');
    let alvo = null;
    ORDEM.forEach((k) => {
      const el = $(`[data-m="${k}"]`, body), on = a.includes(k);
      if (on && el.hidden) {
        el.hidden = false; el.classList.remove('is-out');
        if (animar && !RM) { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); }
        if (novos.includes(k)) alvo = alvo || el;
      } else if (!on && !el.hidden) {
        if (animar && !RM) { el.classList.add('is-out'); setTimeout(() => { if (!ativos().includes(k)) { el.hidden = true; el.classList.remove('is-out'); } }, 260); } else el.hidden = true;
      }
    });
    $('[data-empty]', scr).hidden = a.some((k) => ORDEM.includes(k));
    abas(a);
    if (novos.length && animar) {
      if (aba !== 'inicio') abrirAba('inicio');
      if (alvo) setTimeout(() => body.scrollTo({ top: Math.max(0, alvo.offsetTop - 14), behavior: RM ? 'auto' : 'smooth' }), 30);
      else if (novos.some((k) => k === 'ativ' || k === 'saude')) body.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    }
    // painel
    const sug = sugeridos();
    $$('.ma-mod[data-mod]').forEach((b) => { b.setAttribute('aria-pressed', String(a.includes(b.dataset.mod))); const t = $('.ma-tag', b); if (t) t.hidden = !sug.has(b.dataset.mod); });
    $$('.ma-obj').forEach((b) => b.setAttribute('aria-pressed', String(st.obj.has(b.dataset.obj))));
    $$('[data-count]').forEach((e) => (e.textContent = a.length));
    $$('[data-count-l]').forEach((e) => (e.textContent = a.length === 1 ? 'recurso' : 'recursos'));
    $('[data-obj-s]').textContent = st.obj.size ? `Foco em ${lista([...st.obj].map((o) => CURTO[o]))}` : '';
    $('[data-cap-n]').innerHTML = a.length ? `<b>${a.length}</b> ${a.length === 1 ? 'recurso' : 'recursos'} no app` : 'Nenhum recurso ainda';
    // o que acabou de mudar
    if (animar && (novos.length || saiu.length)) {
      const last = $('[data-last]');
      if (novos.length === 1 && !saiu.length) { last.textContent = `${label(novos[0])} entrou no app`; last.dataset.k = 'add'; }
      else if (saiu.length === 1 && !novos.length) { last.textContent = `${label(saiu[0])} saiu do app`; last.dataset.k = 'rem'; }
      else { const q = (n, um, varios) => `${n} ${n === 1 ? `recurso ${um}` : `recursos ${varios}`}`;
        last.textContent = [novos.length ? q(novos.length, 'entrou', 'entraram') : '', saiu.length ? q(saiu.length, 'saiu', 'saíram') : ''].filter(Boolean).join(', '); last.dataset.k = novos.length ? 'add' : 'rem'; }
      if (!RM) { last.classList.remove('is-on'); void last.offsetWidth; last.classList.add('is-on'); }
    }
    antes = a;
    if (st.passo === 4) ficha();
    salvar();
  }

  // título do palco: nome comprido diminui a letra em vez de partir a palavra no meio
  const capT = $('.ma-cap__t');
  function caber() {
    capT.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(capT).fontSize);
    capT.style.overflowWrap = 'normal';
    while (fs > 15 && capT.scrollWidth > capT.clientWidth + 1) { fs -= 1; capT.style.fontSize = fs + 'px'; }
    capT.style.overflowWrap = '';
  }
  function marca() {
    const nome = st.empresa.trim();
    $$('[data-empresa]').forEach((e) => (e.textContent = nome || 'sua empresa'));
    caber();
    $('[data-nome-app]', scr).textContent = nome || 'GoTeamGo';
    const box = $('[data-logo-box]', scr);
    if (st.logo) box.innerHTML = `<img src="${st.logo}" alt="">`;
    else box.innerHTML = `<b data-inicial>${esc((nome || 'G').charAt(0).toUpperCase())}</b>`;
    box.classList.toggle('is-img', !!st.logo);
    tema(st.cor);
    salvar();
  }

  // ---------- endereço: guarda a montagem pra compartilhar ----------
  function codigo() {
    const p = new URLSearchParams();
    if (st.obj.size) p.set('o', [...st.obj].join('.'));
    p.set('m', ativos().join('.'));
    if (st.empresa.trim()) p.set('e', st.empresa.trim());
    if (st.cor !== COR0) p.set('c', st.cor.slice(1));
    if (st.pessoas >= 0) p.set('p', st.pessoas);
    if (st.tempo >= 0) p.set('t', st.tempo);
    if (st.tempo === T_LIVRE && st.tempoTxt.trim()) p.set('tx', st.tempoTxt.trim());
    return p.toString();
  }
  const linkDoApp = () => `${location.origin}${location.pathname}#${codigo()}`;
  let tSalvar;
  function salvar() { if (!tocou) return; clearTimeout(tSalvar); tSalvar = setTimeout(() => history.replaceState(null, '', '#' + codigo()), 250); }
  function ler() {
    if (location.hash.length < 3) return false;
    const p = new URLSearchParams(location.hash.slice(1));
    (p.get('o') || '').split('.').filter((o) => OBJ[o]).forEach((o) => st.obj.add(o));
    if (p.has('m')) {
      const quer = new Set((p.get('m') || '').split('.').filter((k) => MODS[k])), sug = sugeridos();
      IDS.forEach((k) => { if (quer.has(k) !== sug.has(k)) st.manual.set(k, quer.has(k)); });
    }
    st.empresa = (p.get('e') || '').slice(0, 28);
    const c = p.get('c'); if (c && /^[0-9a-f]{6}$/i.test(c)) st.cor = '#' + c.toUpperCase();
    const pe = +p.get('p'), te = +p.get('t');
    if (p.has('p') && PESSOAS[pe]) st.pessoas = pe;
    if (p.has('t') && TEMPOS[te]) st.tempo = te;
    st.tempoTxt = (p.get('tx') || '').slice(0, 200);
    tocou = true;
    return p.has('m') ? 'app' : 'obj';
  }

  // ---------- painel: passos ----------
  $('[data-objs]').innerHTML = OBJS.map(([id, t, d, art, , tag]) => `<button class="ma-obj" type="button" data-obj="${id}" aria-pressed="false"><img src="${ART(art)}" width="44" height="44" alt=""><b>${nw(t)}${tag ? ` <em>${tag}</em>` : ''}</b><span>${nw(d)}</span><i class="ma-ok-i" aria-hidden="true">${ic('i-check')}</i></button>`).join('');
  $('[data-grupos]').innerHTML = GRUPOS.map(([g, t, d]) => `<section class="ma-grp" aria-labelledby="g-${g}"><h3 id="g-${g}">${t}</h3><p>${d}</p><div class="ma-mods">${IDS.filter((k) => MODS[k][0] === g).map((k) => `<button class="ma-mod" type="button" data-mod="${k}" aria-pressed="false"><img src="${ART(MODS[k][3])}" width="44" height="44" alt=""><span><b><span>${nw(MODS[k][1])}</span><i class="ma-tag" hidden>sugerido</i></b><small>${nw(MODS[k][2])}</small></span><i class="ma-sw" aria-hidden="true"></i></button>`).join('')}</div></section>`).join('')
    + `<section class="ma-grp" aria-labelledby="g-painel"><h3 id="g-painel">Sempre incluso</h3><div class="ma-mods"><div class="ma-mod ma-mod--fixo"><img src="${ART('check')}" width="44" height="44" alt=""><span><b>Painel da empresa</b><small>Participação, ranking e relatórios ao vivo, pra quem organiza.</small></span><svg class="ai ai--l ma-lock" aria-hidden="true"><use href="#i-lock"/></svg></div></div></section>`;
  $('[data-cores]').innerHTML = CORES.map(([c, n], i) => `<label class="ma-cor" style="--c:${c}"><input type="radio" name="cor" value="${c}"${i === 0 ? ' checked' : ''}><span class="ma-vh">${n}</span></label>`).join('')
    + `<label class="ma-cor ma-cor--livre" title="Outra cor"><input type="color" value="#0BB8C0" data-cor-livre><span class="ma-vh">Outra cor</span></label>`;
  const radios = (sel, nome, itens) => ($(sel).innerHTML = itens.map((t, i) => `<label class="ma-chip"><input type="radio" name="${nome}" value="${i}"><span>${t}</span></label>`).join(''));
  radios('[data-pessoas]', 'pessoas', PESSOAS);
  radios('[data-tempo]', 'tempo', TEMPOS);

  $('[data-objs]').addEventListener('click', (e) => {
    const b = e.target.closest('.ma-obj'); if (!b) return;
    tocou = true;
    const o = b.dataset.obj;
    if (st.obj.has(o)) st.obj.delete(o); else st.obj.add(o);
    // ao marcar um objetivo, os recursos dele voltam a valer (mesmo os que a pessoa tinha tirado)
    if (st.obj.has(o)) OBJ[o][4].forEach((m) => { if (st.manual.get(m) === false) st.manual.delete(m); });
    track('configurator_objective', { objective: o, on: st.obj.has(o) });
    sync();
  });
  $('[data-grupos]').addEventListener('click', (e) => {
    const b = e.target.closest('.ma-mod[data-mod]'); if (!b) return;
    tocou = true;
    const k = b.dataset.mod, on = ativos().includes(k), sug = sugeridos().has(k);
    if (on) { if (sug) st.manual.set(k, false); else st.manual.delete(k); } else { if (sug) st.manual.delete(k); else st.manual.set(k, true); }
    track('configurator_module', { module: k, on: !on });
    sync();
  });
  $('#maEmpresa').addEventListener('input', (e) => { tocou = true; st.empresa = e.target.value; $('#maEmpresa2').value = st.empresa; marca(); });
  $('#maEmpresa2').addEventListener('input', (e) => { tocou = true; st.empresa = e.target.value; $('#maEmpresa').value = st.empresa; marca(); });
  $('[data-cores]').addEventListener('change', (e) => {
    tocou = true;
    if (e.target.matches('[data-cor-livre]')) { st.cor = e.target.value.toUpperCase(); $$('input[name=cor]').forEach((r) => (r.checked = false)); e.target.closest('.ma-cor').classList.add('is-on'); }
    else if (e.target.name === 'cor') { st.cor = e.target.value; $('.ma-cor--livre').classList.remove('is-on'); }
    marca();
  });
  $('[data-cor-livre]').addEventListener('input', (e) => { st.cor = e.target.value.toUpperCase(); $$('input[name=cor]').forEach((r) => (r.checked = false)); e.target.closest('.ma-cor').classList.add('is-on'); tocou = true; marca(); });
  $('[data-logo]').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (f.size > 4 * 1024 * 1024) { alert('Essa imagem é grande demais. Use uma de até 4 MB.'); e.target.value = ''; return; }
    const r = new FileReader();
    r.onload = () => { st.logo = String(r.result); $('[data-logo-l]').textContent = 'Trocar a logo'; $('[data-logo-x]').hidden = false; marca(); };
    r.readAsDataURL(f);
  });
  $('[data-logo-x]').addEventListener('click', () => { st.logo = ''; $('[data-logo]').value = ''; $('[data-logo-l]').textContent = 'Escolher a logo'; $('[data-logo-x]').hidden = true; marca(); });
  $('[data-pessoas]').addEventListener('change', (e) => { tocou = true; st.pessoas = +e.target.value; salvar(); });
  const tempoX = $('[data-tempo-x]'), tempoTxt = $('#maTempoTxt');
  function tempoLivre(foco) {
    tempoX.hidden = st.tempo !== T_LIVRE;
    if (!foco || tempoX.hidden) return;
    tempoTxt.focus({ preventScroll: true });
    tempoX.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  $('[data-tempo]').addEventListener('change', (e) => { tocou = true; st.tempo = +e.target.value; tempoLivre(true); salvar(); });
  tempoTxt.addEventListener('input', () => { tocou = true; st.tempoTxt = tempoTxt.value; salvar(); });
  // texto da duração pro resumo e pra mensagem
  const duracao = () => (st.tempo === T_LIVRE ? st.tempoTxt.trim().replace(/[.\s]+$/, '') || 'datas personalizadas, a combinar' : TEMPOS[st.tempo]);

  // ---------- resumo e envio ----------
  function ficha() {
    const a = ativos(), nome = st.empresa.trim();
    const linha = (t, v, passo) => `<div class="ma-fi"><dt>${t}</dt><dd>${v}</dd>${passo ? `<button class="ma-txt" type="button" data-go="${passo}">Mudar<span class="ma-vh"> ${t.toLowerCase()}</span></button>` : ''}</div>`;
    const objs = st.obj.size ? [...st.obj].map((o) => nw(OBJ[o][1] + (o === 'bem' ? ' (apoio à NR-1)' : ''))).join(', ') : '<span class="ma-vazio">Nenhum marcado</span>';
    const mods = a.length ? `<span class="ma-fchips">${a.map((k) => `<span><img src="${ART(MODS[k][3])}" alt="">${nw(MODS[k][1])}</span>`).join('')}</span>` : '<span class="ma-vazio">Nenhum ainda</span>';
    $('[data-ficha]').innerHTML = `<div class="ma-fh"><span class="ma-fsw" style="background:${st.cor}"></span><b>O app da ${esc(nome || 'sua empresa')}</b></div>
      <dl>${linha('Objetivo', objs, 1)}${linha(`${a.length} ${a.length === 1 ? 'recurso' : 'recursos'}`, mods, 2)}${linha('Pessoas', st.pessoas >= 0 ? PESSOAS[st.pessoas] : '<span class="ma-vazio">A definir</span>', 3)}${linha('Duração', st.tempo >= 0 ? esc(duracao()) : '<span class="ma-vazio">A definir</span>', 3)}</dl>
      <p class="ma-fplus">${ic('i-lock')}Painel da empresa incluso</p>`;
    $('[data-emp2]').hidden = !!nome && document.activeElement !== $('#maEmpresa2');
  }
  function mensagem(d) {
    const a = ativos(), empresa = st.empresa.trim();
    const linhas = [
      `Olá! Montei o app da ${empresa} no site do GoTeamGo e quero uma demonstração.`,
      st.obj.size ? `Objetivo: ${[...st.obj].map((o) => OBJ[o][1]).join(', ')}.` : '',
      `Recursos (${a.length}): ${a.length ? a.map(label).join(', ') : 'ainda não escolhi'}.`,
      st.pessoas >= 0 ? `Pessoas: ${PESSOAS[st.pessoas]}.` : '',
      st.tempo === T_LIVRE ? `Duração: personalizada${st.tempoTxt.trim() ? `. ${duracao()}` : ', a combinar'}.` : st.tempo >= 0 ? `Duração: ${duracao()}.` : '',
      st.cor !== COR0 ? `Cor da marca: ${st.cor}.` : '',
      `Meu nome é ${d.nome} e meu e-mail é ${d.email}.`,
      d.ideia ? `Ideia ou algo que não achei: ${d.ideia}` : '',
      `App montado: ${linkDoApp()}`,
    ];
    return linhas.filter(Boolean).join('\n');
  }
  const form = $('#maForm'), err = $('[data-err]');
  form.addEventListener('input', (e) => { if (e.target.matches('[aria-invalid=true]')) e.target.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = $('#maNome'), email = $('#maEmail'), emp = $('#maEmpresa2');
    if (!st.empresa.trim() && emp.value.trim()) st.empresa = emp.value.trim();
    const falta = [];
    if (!nome.value.trim()) falta.push(nome);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) falta.push(email);
    if (!st.empresa.trim()) { $('[data-emp2]').hidden = false; falta.push(emp); }
    [nome, email, emp].forEach((i) => (falta.includes(i) ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')));
    if (falta.length) { err.textContent = 'Preencha seu nome, o nome da empresa e um e-mail válido.'; err.hidden = false; falta[0].focus(); return; }
    err.hidden = true;
    tocou = true; marca(); history.replaceState(null, '', '#' + codigo());
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(mensagem({ nome: nome.value.trim(), email: email.value.trim(), ideia: $('#maIdeia').value.trim() }))}`;
    track('generate_lead', { page_name: 'monte-seu-app', lead_source: 'configurador', modules: ativos().length, objective: [...st.obj].join(','), has_idea: !!$('#maIdeia').value.trim() });
    window.open(url, '_blank', 'noopener');
    $('[data-wa-link]').href = url;
    form.hidden = true; $('[data-ficha]').hidden = true; $('[data-ok]').hidden = false; $('[data-ok]').focus();
    festa();
  });
  $('[data-ok-x]').addEventListener('click', () => { form.hidden = false; $('[data-ficha]').hidden = false; $('[data-ok]').hidden = true; $('.mh__festa', scr)?.remove(); });
  $('[data-copy]').addEventListener('click', async () => {
    tocou = true; history.replaceState(null, '', '#' + codigo());
    const l = $('[data-copy-l]'), url = linkDoApp();
    try { await navigator.clipboard.writeText(url); l.textContent = 'Link copiado'; } catch { prompt('Copie o link do app montado:', url); }
    track('configurator_share', { modules: ativos().length });
    setTimeout(() => (l.textContent = 'Copiar o link do app montado'), 2400);
  });
  function festa() {
    abrirAba('inicio');
    $('.mh__festa', scr)?.remove();
    home.insertAdjacentHTML('beforeend', `<div class="mh__festa"><img src="${BASE}img/gete-festa.webp" width="150" height="150" alt=""><b>App da ${esc(st.empresa.trim())} montado!</b><span>Agora é com a gente.</span></div>`);
  }

  // ---------- navegação entre os passos ----------
  const painel = $('#painel');
  function irPara(n, foco = true) {
    st.passo = n;
    document.body.dataset.passo = n;
    $$('.ma-step').forEach((s) => (s.hidden = +s.dataset.step !== n));
    $$('.ma-steps [data-go]').forEach((b) => { const k = +b.dataset.go; b.toggleAttribute('aria-current', k === n); if (k === n) b.setAttribute('aria-current', 'step'); b.classList.toggle('is-done', k < n); });
    $('[data-passo-n]').textContent = n;
    $('[data-prev]').hidden = n === 1;
    const nx = $('[data-next]');
    nx.hidden = n === 4;
    nx.textContent = n === 3 ? 'Ver o resumo' : 'Continuar';
    if (n === 4) { ficha(); if (!$('[data-ok]').hidden) { /* já enviado */ } }
    if (foco) {
      const top = painel.getBoundingClientRect().top + scrollY - ($('.ma-top').offsetHeight + (matchMedia('(max-width: 899px)').matches && n !== 4 ? $('.ma-stage').offsetHeight : 0));
      if (scrollY > top) scrollTo({ top: Math.max(0, top), behavior: RM ? 'auto' : 'smooth' });
      $(`.ma-step[data-step="${n}"] .ma-step__t`).focus({ preventScroll: true });
    }
    track('configurator_step', { step: n });
    escala();
  }
  $('[data-next]').addEventListener('click', () => irPara(Math.min(4, st.passo + 1)));
  $('[data-prev]').addEventListener('click', () => irPara(Math.max(1, st.passo - 1)));
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) irPara(+g.dataset.go); });

  // ---------- tamanho do celular e tela cheia ----------
  const wrap = $('.ma-wrap'), stage = $('.ma-stage');
  function escala() {
    const r = wrap.getBoundingClientRect(); if (!r.width || !r.height) return;
    const k = Math.max(0.26, Math.min(0.92, r.height / 868, r.width / 414));
    phone.style.setProperty('--k', k.toFixed(4));
  }
  new ResizeObserver(escala).observe(wrap);
  let tCaber;
  addEventListener('resize', () => { clearTimeout(tCaber); tCaber = setTimeout(caber, 120); });
  if (document.fonts) document.fonts.ready.then(caber);
  const cheia = (on) => { stage.classList.toggle('is-full', on); document.body.classList.toggle('ma--full', on); if (on) $('[data-full-x]').focus(); else $('[data-full]').focus(); requestAnimationFrame(escala); };
  $('[data-full]').addEventListener('click', () => cheia(true));
  $('[data-full-x]').addEventListener('click', () => cheia(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && stage.classList.contains('is-full')) cheia(false); });

  // ---------- começo ----------
  const veioDeLink = ler();
  if (veioDeLink) {
    $('#maEmpresa').value = $('#maEmpresa2').value = st.empresa;
    const r = $(`input[name=cor][value="${st.cor}"]`);
    if (r) r.checked = true; else { $$('input[name=cor]').forEach((x) => (x.checked = false)); $('[data-cor-livre]').value = st.cor.toLowerCase(); $('.ma-cor--livre').classList.add('is-on'); }
    if (st.pessoas >= 0) $(`input[name=pessoas][value="${st.pessoas}"]`).checked = true;
    if (st.tempo >= 0) $(`input[name=tempo][value="${st.tempo}"]`).checked = true;
    tempoTxt.value = st.tempoTxt;
    tempoLivre(false);
  }
  marca();
  sync(false);
  irPara(veioDeLink === 'app' ? 4 : 1, false);
})();
