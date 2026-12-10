// Chat do Gingo: assistente do site que roda só no navegador (sem servidor, sem API, sem IA).
// - Responde com as perguntas e respostas da própria página (.faq details) e com o roteiro abaixo (INTENCOES).
// - Todo caminho termina em montar a proposta (vira a mesma mensagem de WhatsApp do formulário), no WhatsApp
//   ou no Monte seu app.
// - Solta balões pontuais conforme a pessoa rola a página: no máximo 3 por visita, um por vez, nunca com o chat aberto.
// - Segue o idioma do site (PT/EN) pelo <html lang>. Os eventos vão pro GA4 pelo window.GTG do site.js.
// Visual em css/gingo-chat.css.
(() => {
  if (window.__gingoChat) return;
  window.__gingoChat = 1;

  const RAIZ = (document.currentScript?.src || '').replace(/js\/gingo-chat\.js.*$/, '');
  const G = () => window.GTG || {};
  const WA = () => G().WA_NUMBER || '5512988321916';
  const ingles = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const t = (pt, en) => (ingles() ? en : pt);
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celular = () => matchMedia('(max-width: 560px)').matches;
  const espera = (ms) => new Promise((r) => setTimeout(r, parado ? Math.min(ms, 120) : ms));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = (s) => ` ${String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const track = (nome, p = {}) => {
    if (G().track) G().track(nome, p);
    else if (typeof gtag === 'function') gtag('event', nome, p);
  };
  const sessao = {
    get(k, d) { try { const v = sessionStorage.getItem(`gc_${k}`); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { sessionStorage.setItem(`gc_${k}`, JSON.stringify(v)); } catch { /* modo privado */ } },
  };

  // ---------- páginas e links ----------
  const PAGINAS = {
    eventos: ['gamificacao-para-eventos/', 'Gamificação para eventos', 'Event gamification', 'Evento gamificado'],
    esg: ['gamificacao-esg/', 'Gamificação ESG', 'ESG gamification', 'Campanha ESG'],
    bemestar: ['bem-estar-corporativo/', 'Bem-estar corporativo', 'Corporate wellness', 'Engajamento e bem-estar'],
    desafios: ['desafios-corporativos/', 'Desafios corporativos', 'Corporate challenges', 'Desafio entre times'],
    gamificacao: ['gamificacao-corporativa/', 'Gamificação corporativa', 'Corporate gamification', 'Cultura e RH'],
    cidade: ['challenge-day/', 'Challenge Day', 'Challenge Day', 'Challenge Day pra cidade'],
  };
  const link = (k) => `${RAIZ}${PAGINAS[k][0]}`;
  const nomePag = (k) => t(PAGINAS[k][1], PAGINAS[k][2]);
  const MONTE = `${RAIZ}monte-seu-app/`;
  const waLink = (msg) => `https://wa.me/${WA()}?text=${encodeURIComponent(msg)}`;
  const waDuvida = () => waLink(t('Olá! Vim pelo site da GoTeamGo e queria tirar uma dúvida.', 'Hi! I came from the GoTeamGo website and have a question.'));
  const ICONE_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';

  // ---------- dúvidas da página (a mesma fonte da seção "Dúvidas") ----------
  const faqs = () => [...document.querySelectorAll('.faq details, #duvidas details')].map((d) => {
    const s = d.querySelector('summary');
    const corpo = [...d.children].filter((c) => c !== s).map((c) => c.innerHTML).join(' ');
    return { q: s ? s.textContent.trim() : '', h: corpo.trim(), n: norm(`${s ? s.textContent : ''} ${d.textContent}`) };
  }).filter((f) => f.q && f.h);
  const faq = (re) => faqs().find((f) => re.test(norm(f.q)));

  // opções do formulário da página (mesmos valores que o time já recebe)
  const opcoes = (nome, padrao) => {
    const sel = document.querySelector(`#leadForm select[name="${nome}"]`);
    if (!sel) return padrao.map((v) => ({ v, pt: v, en: v }));
    return [...sel.options].map((o) => ({ v: o.value || o.textContent.trim(), pt: o.dataset.pt || o.value || o.textContent.trim(), en: o.dataset.en || o.textContent.trim() }));
  };
  const OBJETIVOS = () => opcoes('objetivo', ['Engajamento e bem-estar', 'Desafio entre times', 'Campanha ESG', 'Cultura e RH', 'Evento gamificado', 'Challenge Day pra cidade', 'Outro projeto']);
  const PESSOAS = () => opcoes('participantes', ['Até 50', '51–200', '201–500', '501–1.000', '+1.000']);

  // ---------- roteiro ----------
  // k: palavras (sem acento) que puxam a intenção; quanto mais bater, mais forte. A ordem desempata.
  const INTENCOES = [
    { id: 'proposta', k: ['proposta', 'demonstra', 'demo', 'reuniao', 'contratar', 'fechar', 'quero comecar', 'comecar', 'testar', 'orcamento', 'proposal', 'meeting', 'sign up', 'buy', 'comprar', 'quote'] },
    { id: 'preco', k: ['preco', 'custa', 'custo', 'valor', 'quanto', 'plano', 'planos', 'mensalidade', 'gratis', 'price', 'cost', 'pricing', 'how much', 'free'] },
    { id: 'wa', k: ['whatsapp', 'zap', 'wpp', 'falar com', 'humano', 'atendente', 'vendedor', 'comercial', 'telefone', 'ligar', 'contato', 'talk to', 'human', 'sales', 'phone', 'call', 'contact'] },
    { id: 'monte', k: ['monte seu app', 'montar o app', 'montar app', 'simular', 'simulador', 'ver o app', 'como fica o app', 'build my app', 'see the app'] },
    { id: 'integra', k: ['relogio', 'strava', 'apple', 'health', 'garmin', 'smartwatch', 'watch', 'widget', 'integra', 'passos', 'steps', 'google fit', 'saude conecta'] },
    { id: 'fraude', k: ['fraud', 'trapac', 'roub', 'fals', 'burl', 'engan', 'evitam', 'evitar', 'cheat', 'fake', 'prova', 'mentir'] },
    { id: 'semcel', k: ['sem celular', 'nao tem celular', 'chao de fabrica', 'operacional', 'turno', 'no phone', 'without a phone'] },
    { id: 'dados', k: ['dados', 'lgpd', 'privacidade', 'seguranca', 'privacy', 'security', 'data', 'gdpr'] },
    { id: 'instalar', k: ['instalar', 'baixar', 'app store', 'google play', 'android', 'iphone', 'ios', 'navegador', 'download', 'install'] },
    { id: 'resultado', k: ['resultado', 'relatorio', 'painel', 'dashboard', 'indicador', 'acompanh', 'medir', 'report', 'metrics', 'track'] },
    { id: 'personaliza', k: ['personaliz', 'customiz', 'minha marca', 'logo', 'identidade', 'regras', 'premio', 'premiac', 'brand', 'prize', 'reward'] },
    { id: 'duracao', k: ['quanto tempo', 'duracao', 'dura', 'curta', 'continua', 'por mes', 'mensal', 'um dia', 'how long', 'duration', 'monthly'] },
    { id: 'tamanho', k: ['quantas pessoas', 'quantos funcionarios', 'funcionarios', 'colaboradores', 'tamanho', 'pequena', 'grande', 'limite', 'how many', 'employees', 'team size'] },
    { id: 'quiz', k: ['quiz', 'qr code', 'qrcode', 'qr', 'perguntas ao vivo', 'kahoot', 'trivia', 'telao'] },
    { id: 'corrida', k: ['corrida', 'corrida de rua', 'maratona', 'meia maratona', 'numero de peito', 'inscricao', 'inscricoes', 'pagamento', 'largada', '5 km', '5km', '10 km', '10km', 'race', 'running', 'run'] },
    { id: 'eventos', k: ['evento', 'congresso', 'feira', 'convencao', 'event'] },
    { id: 'esg', k: ['esg', 'sustentab', 'voluntari', 'co2', 'carbono', 'ambiental', 'sustainab'] },
    { id: 'bemestar', k: ['bem estar', 'saude mental', 'nr 1', 'nr1', 'qualidade de vida', 'wellness', 'wellbeing', 'saude'] },
    { id: 'cidade', k: ['prefeitura', 'cidade', 'municipio', 'challenge day', 'city'] },
    { id: 'desafios', k: ['desafio', 'competicao', 'ranking', 'equipes', 'times', 'challenge', 'competition', 'teams'] },
    { id: 'formatos', k: ['solucoes', 'formato', 'tipos', 'para que serve', 'serve pra', 'solutions', 'use cases'] },
    { id: 'como', k: ['como funciona', 'o que e', 'oque e', 'funciona', 'goteamgo', 'gamificacao', 'what is', 'how does', 'how it works'] },
    { id: 'email', k: ['email', 'e mail'] },
    { id: 'obrigado', k: ['obrigad', 'valeu', 'vlw', 'thanks', 'thank you'] },
    { id: 'oi', k: ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'hello', 'hi', 'hey'] },
  ];
  const PARADA = new Set(' a o e de da do das dos que em um uma para pra pro com no na nos nas se eu voce vcs meu minha the is to of and in it for how what can do does my your'.split(' '));

  function entende(texto) {
    const n = norm(texto);
    let melhor = null, pontos = 0;
    INTENCOES.forEach((it) => {
      const p = it.k.reduce((s, k) => s + (n.includes(` ${k}`) ? k.split(' ').length : 0), 0);
      if (p > pontos) { pontos = p; melhor = it.id; }
    });
    if (melhor) return { id: melhor };
    // sem palavra-chave: procura a dúvida da página com mais palavras em comum
    const palavras = n.trim().split(' ').filter((w) => w.length > 3 && !PARADA.has(w));
    let f = null, comum = 0;
    faqs().forEach((x) => { const c = palavras.filter((w) => x.n.includes(` ${w}`)).length; if (c > comum) { comum = c; f = x; } });
    return comum >= 2 ? { faq: f } : { id: 'naosei' };
  }

  // botões de resposta rápida
  const OP = {
    proposta: () => ({ txt: t('Quero uma proposta', 'I want a proposal'), ac: 'proposta', tipo: 'sim' }),
    preco: () => ({ txt: t('Quanto custa?', 'How much is it?'), ac: 'preco' }),
    como: () => ({ txt: t('Como funciona?', 'How does it work?'), ac: 'como' }),
    integra: () => ({ txt: t('Conecta com relógio?', 'Works with watches?'), ac: 'integra' }),
    resultado: () => ({ txt: t('O que o RH acompanha?', 'What does HR see?'), ac: 'resultado' }),
    formatos: () => ({ txt: t('Pra que dá pra usar?', 'What can I use it for?'), ac: 'formatos' }),
    monte: () => ({ txt: t('Ver o app da minha empresa', 'See my company’s app'), href: MONTE }),
    wa: () => ({ txt: t('Falar no WhatsApp', 'Chat on WhatsApp'), href: waDuvida(), tipo: 'wa', fora: true }),
  };
  const principais = () => [OP.como(), OP.preco(), OP.integra(), OP.proposta(), OP.wa()];

  const RESPOSTAS = {
    oi: () => [t('<p>Oi! Me conta o que você quer saber, ou escolhe uma opção aqui embaixo.</p>', '<p>Hi! Tell me what you want to know, or pick an option below.</p>'), principais()],
    como: () => {
      const f = faq(/o que e o goteamgo|what is goteamgo/);
      return [`${f ? `<p>${f.h}</p>` : t('<p>O GoTeamGo é uma plataforma de gamificação corporativa: desafios, missões, pontos, rankings e equipes, com app pra quem participa e painel pra empresa.</p>', '<p>GoTeamGo is a corporate gamification platform: challenges, missions, points, rankings and teams, with an app for participants and a dashboard for the company.</p>')}${t('<p>Quer ver na prática? No Monte seu app você escolhe os recursos e vê o app da sua empresa tomando forma.</p>', '<p>Want to see it for real? In Build your app you pick the features and watch your company’s app take shape.</p>')}`, [OP.monte(), OP.proposta(), OP.preco()]];
    },
    preco: () => {
      const f = faq(/custa|cost/);
      return [`${f ? `<p>${f.h}</p>` : t('<p>O valor depende do formato e do tamanho da campanha. Pra quem participa, o app é grátis.</p>', '<p>It depends on the format and size of the campaign. For participants, the app is free.</p>')}${t('<p>Quer que eu já monte o pedido de proposta com você? Leva 1 minuto.</p>', '<p>Want me to put the proposal request together with you? It takes 1 minute.</p>')}`, [OP.proposta(), OP.wa()]];
    },
    integra: () => {
      const f = faq(/dados|data/);
      return [t('<p>Conecta com Apple Saúde, Health Connect, Strava e relógios: o treino entra sozinho no desafio. Ainda tem widget no celular e aviso de treino novo.</p>', '<p>It connects with Apple Health, Health Connect, Strava and smartwatches: workouts flow straight into the challenge. There’s also a phone widget and new-workout alerts.</p>') + t('<p>As integrações são opcionais e só leem o que a pessoa autoriza.</p>', '<p>Integrations are optional and only read what each person allows.</p>'), [OP.proposta(), OP.como(), OP.wa()]];
    },
    tamanho: () => [t('<p>Funciona de times pequenos a campanhas grandes: as faixas que a gente atende vão de até 50 pessoas a mais de 1.000. Quantas pessoas você imagina na sua?</p>', '<p>It works from small teams to large campaigns: we cover everything from up to 50 people to over 1,000. How many people do you have in mind?</p>'),
      PESSOAS().map((o) => ({ txt: t(o.pt, o.en), ac: `pessoas:${o.v}` }))],
    formatos: () => [t('<p>Dá pra usar em várias frentes. Toca na que tem mais a ver com você:</p>', '<p>It works on several fronts. Tap the one closest to you:</p>'),
      ['bemestar', 'desafios', 'eventos', 'esg', 'gamificacao', 'cidade'].map((k) => ({ txt: nomePag(k), ac: k }))],
    wa: () => [t('<p>Claro! Toca aqui que abre o WhatsApp do time:</p>', '<p>Sure! Tap here to open the team’s WhatsApp:</p>'), [OP.wa(), OP.proposta()]],
    email: () => [t('<p>Pode escrever pra <a href="mailto:contato@goteamgo.com.br">contato@goteamgo.com.br</a>. Se preferir, chama no WhatsApp.</p>', '<p>You can write to <a href="mailto:contato@goteamgo.com.br">contato@goteamgo.com.br</a>, or message us on WhatsApp.</p>'), [OP.wa(), OP.proposta()]],
    monte: () => [t('<p>No Monte seu app você escolhe o que entra e vê o app tomar forma. No fim, manda pra gente e a demonstração já chega do seu jeito.</p>', '<p>In Build your app you choose what goes in and watch the app take shape. At the end, send it to us and the demo arrives your way.</p>'), [OP.monte(), OP.proposta()]],
    obrigado: () => [t('<p>Por nada! Se quiser seguir, eu monto a proposta com você rapidinho.</p>', '<p>Anytime! If you want to move forward, I can put the proposal together with you.</p>'), [OP.proposta(), OP.wa()]],
    quiz: () => [t('<p>Tem sim! O quiz aparece no telão com um QR code: a galera aponta o celular, entra e responde na hora, e os votos e o pódio aparecem ao vivo, na frente de todo mundo. Cada acerto pode valer ponto no desafio.</p>', '<p>Yes! The quiz shows on the big screen with a QR code: people point their phones, join and answer on the spot, and the votes and podium show up live in front of everyone. Every right answer can score points in the challenge.</p>'), [OP.proposta(), { txt: t('Ver como funciona', 'See how it works'), href: `${RAIZ}#quiz-ao-vivo` }, OP.wa()]],
    corrida: () => [t('<p>A gente organiza a corrida da sua empresa de ponta a ponta: inscrição e pagamento pelo app, semanas de preparação em desafio com ranking entre times e o dia da prova com resultado no telão.</p><p>Quer que eu monte a proposta da corrida com você?</p>', '<p>We organize your company’s run end to end: registration and payment in the app, weeks of training as a challenge with a team ranking, and race day with results on the big screen.</p><p>Want me to put the proposal together with you?</p>'), [OP.proposta(), { txt: t('Ver a corrida', 'See the run'), href: `${RAIZ}#corrida` }, OP.wa()]],
    naosei: () => [t('<p>Essa eu ainda não sei responder sozinho. O time da GoTeamGo te responde no WhatsApp, ou eu posso montar a proposta com você.</p>', '<p>I can’t answer that one on my own yet. The GoTeamGo team can help on WhatsApp, or I can put a proposal together with you.</p>'), [OP.wa(), OP.proposta(), OP.como()]],
  };
  // dúvidas da página que viram resposta direta
  const DA_PAGINA = { resultado: /resultados|results|track/, personaliza: /personaliz|customiz/, duracao: /curtas|short|continu/, instalar: /instalar|install/, fraude: /falsa|fake/, semcel: /celular|phone/, dados: /dados|data/ };
  const SEGUE = {
    resultado: () => [OP.proposta(), OP.monte()], personaliza: () => [OP.proposta(), OP.monte()], duracao: () => [OP.proposta(), OP.formatos()],
    instalar: () => [OP.proposta(), OP.integra()], fraude: () => [OP.proposta(), OP.integra()], semcel: () => [OP.proposta(), OP.como()], dados: () => [OP.proposta(), OP.wa()],
  };

  // ---------- montagem da tela ----------
  const raiz = document.createElement('div');
  raiz.className = 'gchat gchat--fora';
  raiz.innerHTML = `
    <button class="gchat__btn" type="button" aria-expanded="false" aria-controls="gcPainel">
      <span class="gchat__jan"><img src="${RAIZ}img/gete-oi.webp" width="512" height="512" alt="" draggable="false"></span>
      <span class="gchat__dot" hidden>1</span><span class="gchat__sr" data-r="abrir"></span>
    </button>
    <section class="gchat__p" id="gcPainel" role="dialog" aria-labelledby="gcTitulo" inert>
      <header class="gchat__h">
        <span class="gchat__av"><img src="${RAIZ}img/gete-oi.webp" width="512" height="512" alt="" draggable="false"></span>
        <div class="gchat__ti"><h2 id="gcTitulo">Gingo</h2><p data-r="status"></p></div>
        <button class="gchat__x" type="button" data-r="fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </header>
      <div class="gchat__log" role="log" aria-live="polite"></div>
      <form class="gchat__f" autocomplete="off">
        <label class="gchat__sr" for="gcTexto" data-r="rotulo"></label>
        <input class="gchat__in" id="gcTexto" name="t" maxlength="300" enterkeyhint="send">
        <button class="gchat__env" type="submit" data-r="enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
    </section>`;
  document.body.append(raiz);
  const $ = (s) => raiz.querySelector(s);
  const btn = $('.gchat__btn'), painel = $('.gchat__p'), log = $('.gchat__log'), form = $('.gchat__f'), campo = $('.gchat__in'), dot = $('.gchat__dot');

  function rotulos() {
    $('[data-r="abrir"]').textContent = t('Abrir o chat do Gingo', 'Open the Gingo chat');
    $('[data-r="status"]').textContent = t('Assistente do site · responde na hora', 'Website assistant · instant answers');
    $('[data-r="fechar"]').setAttribute('aria-label', t('Fechar o chat', 'Close the chat'));
    $('[data-r="rotulo"]').textContent = t('Sua mensagem', 'Your message');
    $('[data-r="enviar"]').setAttribute('aria-label', t('Enviar', 'Send'));
    campo.placeholder = fluxo ? PERGUNTAS[fluxo.passo]?.ph?.() || '' : t('Escreva sua dúvida…', 'Type your question…');
  }
  new MutationObserver(rotulos).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // ---------- mensagens ----------
  const hist = sessao.get('hist', []);
  const rolaFim = () => { log.scrollTop = log.scrollHeight; };
  function mensagem(quem, html, guardar = true) {
    const m = document.createElement('div');
    m.className = `gchat__m gchat__m--${quem}`;
    m.innerHTML = html;
    log.append(m);
    if (guardar) { hist.push([quem, html]); if (hist.length > 40) hist.shift(); sessao.set('hist', hist); }
    rolaFim();
    return m;
  }
  function botoes(lista) {
    log.querySelectorAll('.gchat__ops:not(.gchat__ops--usado)').forEach((o) => o.classList.add('gchat__ops--usado'));
    if (!lista || !lista.length) return;
    const box = document.createElement('div');
    box.className = 'gchat__ops';
    lista.forEach((o) => {
      const el = document.createElement(o.href ? 'a' : 'button');
      el.className = `gchat__op${o.tipo ? ` gchat__op--${o.tipo}` : ''}`;
      el.innerHTML = (o.tipo === 'wa' ? ICONE_WA : '') + esc(o.txt);
      if (o.href) {
        el.href = o.href;
        if (o.fora) { el.target = '_blank'; el.rel = 'noopener'; }
        el.addEventListener('click', () => {
          track('chat_link', { link_url: o.href, page_name: G().page || '' });
          const u = new URL(o.href, location.href);
          if (u.hash && u.pathname === location.pathname) fechaChat();
        });
      } else {
        el.type = 'button';
        el.addEventListener('click', () => { mensagem('eu', esc(o.txt)); acao(o.ac); });
      }
      box.append(el);
    });
    log.append(box);
    rolaFim();
  }
  let fila = Promise.resolve();
  function fala(html, ops) {
    fila = fila.then(async () => {
      const d = mensagem('bot', '<i></i><i></i><i></i>', false);
      d.classList.add('gchat__m--dig');
      d.setAttribute('aria-label', t('Gingo está digitando', 'Gingo is typing'));
      await espera(380 + Math.min(html.replace(/<[^>]+>/g, '').length * 7, 720));
      d.remove();
      mensagem('bot', html);
      botoes(ops);
    });
    return fila;
  }
  const responde = ([html, ops]) => fala(html, ops);
  const diz = (html) => { fila = fila.then(() => { mensagem('eu', html); }); return fila; };

  // ---------- pedido de proposta, passo a passo ----------
  let fluxo = null;
  const PERGUNTAS = {
    objetivo: { q: () => t('<p>Bora! Qual é o objetivo da campanha?</p>', '<p>Let’s go! What is the campaign’s goal?</p>'), ops: () => OBJETIVOS().map((o) => ({ txt: t(o.pt, o.en), ac: `obj:${o.v}` })) },
    pessoas: { q: () => t('<p>E mais ou menos quantas pessoas vão participar?</p>', '<p>And roughly how many people will take part?</p>'), ops: () => PESSOAS().map((o) => ({ txt: t(o.pt, o.en), ac: `pessoas:${o.v}` })) },
    nome: { q: () => t('<p>Qual é o seu nome?</p>', '<p>What’s your name?</p>'), ph: () => t('Seu nome', 'Your name') },
    empresa: { q: () => t(`<p>Prazer, ${esc(fluxo.nome.split(' ')[0])}! E qual é a empresa?</p>`, `<p>Nice to meet you, ${esc(fluxo.nome.split(' ')[0])}! What’s the company?</p>`), ph: () => t('Nome da empresa', 'Company name') },
    email: { q: () => t('<p>Por último: qual é o seu e-mail corporativo? É pra onde vai a proposta.</p>', '<p>Last one: what’s your work email? That’s where the proposal goes.</p>'), ph: () => t('voce@empresa.com.br', 'you@company.com') },
  };
  const ORDEM = ['objetivo', 'pessoas', 'nome', 'empresa', 'email'];
  const cancelar = () => ({ txt: t('Agora não', 'Not now'), ac: 'cancelar' });

  function proximo() {
    const passo = ORDEM.find((p) => !fluxo[p]);
    if (!passo) return fecha();
    fluxo.passo = passo;
    const p = PERGUNTAS[passo];
    campo.placeholder = p.ph ? p.ph() : t('Escreva sua dúvida…', 'Type your question…');
    campo.type = passo === 'email' ? 'email' : 'text';
    campo.autocomplete = { nome: 'name', empresa: 'organization', email: 'email' }[passo] || 'off';
    fala(p.q(), [...(p.ops ? p.ops() : []), cancelar()]).then(() => { if (!p.ops && !celular()) campo.focus(); });
  }
  function comeca(pre = {}) {
    fluxo = { ...pre };
    track('chat_proposta', { page_name: G().page || '' });
    proximo();
  }
  function responde_fluxo(texto) {
    const v = texto.trim();
    if (fluxo.passo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      fala(t('<p>Hmm, esse e-mail não parece completo. Confere pra mim?</p>', '<p>Hmm, that email doesn’t look complete. Can you check it?</p>'), [cancelar()]);
      return;
    }
    if (fluxo.passo === 'nome' && v.length < 2) return;
    fluxo[fluxo.passo] = v;
    proximo();
  }
  function fecha() {
    const d = fluxo;
    fluxo = null;
    campo.type = 'text';
    campo.placeholder = t('Escreva sua dúvida…', 'Type your question…');
    const acq = G().acq || {};
    const pagina = G().page || 'home';
    const msg = `Olá! Meu nome é ${d.nome}, da empresa ${d.empresa}. Gostaria de conhecer a GoTeamGo e avaliar uma campanha de ${d.objetivo}. Público estimado: ${d.pessoas}. Meu e-mail é ${d.email}. Página de origem: ${pagina} (chat do Gingo).${acq.utm_campaign ? ` Campanha: ${acq.utm_campaign}.` : ''}${acq.utm_term ? ` Busca/termo: ${acq.utm_term}.` : ''}`;
    const resumo = `<div class="gchat__res"><b>${esc(d.nome)}</b> · ${esc(d.empresa)}<br>${esc(d.objetivo)} · ${esc(d.pessoas)}<br>${esc(d.email)}</div>`;
    fala(t(`<p>Fechou! Vou abrir o WhatsApp com tudo preenchido pro time da GoTeamGo te responder:</p>${resumo}`, `<p>Done! I’ll open WhatsApp with everything filled in so the GoTeamGo team can reply:</p>${resumo}`),
      [{ txt: t('Enviar no WhatsApp', 'Send on WhatsApp'), href: waLink(msg), tipo: 'wa', fora: true, lead: d }, { txt: t('Corrigir', 'Edit'), ac: 'proposta' }]).then(() => {
      const a = log.querySelector('.gchat__ops:not(.gchat__ops--usado) .gchat__op--wa');
      if (a) a.addEventListener('click', () => {
        track('generate_lead', { page_name: pagina, lead_objective: d.objetivo, participant_range: d.pessoas, campaign: acq.utm_campaign || '(direct)', lead_source: 'chat_gingo' });
        if (G().adsConversion) G().adsConversion();
        fala(t('<p>Pronto! Agora é só mandar a mensagem lá no WhatsApp. Enquanto isso, que tal montar o app da sua empresa?</p>', '<p>All set! Just send the message on WhatsApp. Meanwhile, how about building your company’s app?</p>'), [OP.monte()]);
      }, { once: true });
    });
  }

  // ---------- ações ----------
  function acao(ac, texto = '') {
    track('chat_message', { intent: String(ac).split(':')[0], page_name: G().page || '' });
    if (ac === 'cancelar') {
      fluxo = null; campo.type = 'text'; rotulos();
      return fala(t('<p>Tranquilo! Se quiser, é só chamar. Posso ajudar com mais alguma coisa?</p>', '<p>No problem! Just call me if you need. Anything else I can help with?</p>'), principais());
    }
    if (ac.startsWith('obj:')) { if (fluxo) { fluxo.objetivo = ac.slice(4); return proximo(); } return comeca({ objetivo: ac.slice(4) }); }
    if (ac.startsWith('pessoas:')) { if (fluxo) { fluxo.pessoas = ac.slice(8); return proximo(); } return comeca({ pessoas: ac.slice(8) }); }
    if (ac === 'proposta') return comeca();
    if (PAGINAS[ac]) {
      const aqui = location.pathname.includes(PAGINAS[ac][0].replace(/\/$/, ''));
      return fala(t(`<p>${aqui ? 'Você está na página certa: ' : 'Tem uma página só sobre isso: '}<a href="${link(ac)}">${esc(nomePag(ac))}</a>. Quer que eu monte uma proposta nesse formato com você?</p>`,
        `<p>${aqui ? 'You’re on the right page: ' : 'There’s a page just about that: '}<a href="${link(ac)}">${esc(nomePag(ac))}</a>. Want me to put a proposal together in that format?</p>`),
      [{ txt: t('Quero uma proposta', 'I want a proposal'), ac: `obj:${PAGINAS[ac][3]}`, tipo: 'sim' }, ...(aqui ? [] : [{ txt: t('Ver a página', 'See the page'), href: link(ac) }]), OP.preco()]);
    }
    if (DA_PAGINA[ac]) {
      const f = faq(DA_PAGINA[ac]);
      if (f) return fala(`<p>${f.h}</p>`, SEGUE[ac]());
      return fala(t(`<p>Essa tem resposta nas <a href="${RAIZ}#duvidas">dúvidas da página inicial</a>. Se preferir, o time te responde no WhatsApp ou eu monto a proposta com você.</p>`,
        `<p>That one is answered in the <a href="${RAIZ}#duvidas">FAQ on the home page</a>. Or the team can reply on WhatsApp, or I can put a proposal together with you.</p>`), [OP.proposta(), OP.wa()]);
    }
    if (ac === 'faq') {
      const f = texto;
      return fala(`<p>${f.h}</p>`, [OP.proposta(), OP.wa()]);
    }
    return responde((RESPOSTAS[ac] || RESPOSTAS.naosei)());
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = campo.value.trim();
    if (!v) return;
    campo.value = '';
    mensagem('eu', esc(v));
    log.querySelectorAll('.gchat__ops:not(.gchat__ops--usado)').forEach((o) => o.classList.add('gchat__ops--usado'));
    if (fluxo && ['nome', 'empresa', 'email'].includes(fluxo.passo)) return responde_fluxo(v);
    if (fluxo && /^(cancelar|agora nao|sair|cancel|stop)$/.test(norm(v).trim())) return acao('cancelar');
    if (fluxo && fluxo.passo === 'objetivo') { fluxo.objetivo = v; return proximo(); }
    if (fluxo && fluxo.passo === 'pessoas') { fluxo.pessoas = v; return proximo(); }
    const r = entende(v);
    if (r.faq) return acao('faq', r.faq);
    acao(r.id);
  });

  // ---------- abrir e fechar ----------
  let aberto = false;
  const heroi = document.querySelector('.hx') || document.querySelector('main > section, body > section');
  let saiuHeroi = !heroi;
  const mostraBotao = () => raiz.classList.toggle('gchat--fora', !saiuHeroi && !aberto);
  if (heroi && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      saiuHeroi = e.intersectionRatio < 0.3;
      mostraBotao();
      if (!saiuHeroi) escondeBolha(true);
    }, { threshold: [0, 0.3, 0.6] }).observe(heroi);
  } else saiuHeroi = true;
  function abre(motivo = 'botao', depois) {
    if (aberto) { if (depois) depois(); return; }
    aberto = true;
    escondeBolha(true);
    dot.hidden = true;
    rotulos();
    raiz.classList.add('gchat--aberto');
    painel.removeAttribute('inert');
    btn.setAttribute('aria-expanded', 'true');
    if (celular()) document.documentElement.classList.add('gchat-preso');
    sessao.set('abriu', true);
    track('chat_open', { trigger: motivo, page_name: G().page || '' });
    if (!log.children.length) {
      if (hist.length) {
        hist.forEach(([q, h]) => mensagem(q, h, false));
        botoes(principais());
      } else {
        fala(t('<p>Oi! Eu sou o <b>Gingo</b>, o mascote do GoTeamGo.</p>', '<p>Hi! I’m <b>Gingo</b>, GoTeamGo’s mascot.</p>'));
        if (!depois) fala(t('<p>Posso te contar como funciona, falar de preço ou montar uma proposta pra sua empresa. O que você quer saber?</p>', '<p>I can explain how it works, talk about pricing or put together a proposal for your company. What would you like to know?</p>'), principais());
      }
    }
    if (depois) depois();
    setTimeout(() => { if (!celular()) campo.focus(); else painel.querySelector('.gchat__x').focus(); }, parado ? 0 : 320);
  }
  function fechaChat() {
    if (!aberto) return;
    aberto = false;
    raiz.classList.remove('gchat--aberto');
    mostraBotao();
    painel.setAttribute('inert', '');
    btn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('gchat-preso');
    btn.focus();
  }
  btn.addEventListener('click', () => (aberto ? fechaChat() : abre('botao')));
  $('.gchat__x').addEventListener('click', fechaChat);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberto) fechaChat(); });
  // no celular o chat ocupa a tela: o Tab não sai dele
  painel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !celular()) return;
    const f = [...painel.querySelectorAll('a[href],button:not([disabled]),input')].filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });

  // ---------- balões pontuais ----------
  // De vez em quando, e só pra quem parece interessado: depois de sair da hero, 25 s na página e alguma
  // atividade (rolar bastante, abrir uma dúvida, clicar nas seções). Aparecem quando a pessoa para de rolar.
  // No máximo 2 por visita, 90 s entre eles, nenhum depois que ela abriu o chat ou fechou dois balões.
  const BOLHAS = {
    inicio: { pt: 'Curtindo? Eu te mostro como fica um desafio na sua empresa.', en: 'Enjoying it? I can show you a challenge at your company.', bpt: 'Me mostra', ben: 'Show me', ac: 'como' },
    painel: { pt: 'O RH acompanha tudo ao vivo no painel. Quer saber o que dá pra medir?', en: 'HR follows everything live on the dashboard. Want to know what you can measure?', bpt: 'Quero saber', ben: 'Tell me', ac: 'resultado' },
    solucoes: { pt: 'Empresa, evento ou ESG? Te ajudo a achar o formato certo.', en: 'Company, event or ESG? I’ll help you find the right format.', bpt: 'Me ajuda', ben: 'Help me', ac: 'formatos' },
    duvidas: { pt: 'Não achou sua dúvida aí? Pergunta pra mim.', en: 'Didn’t find your question? Ask me.', bpt: 'Perguntar', ben: 'Ask', ac: '' },
    contato: { pt: 'Se preferir, eu monto a proposta com você por aqui. Leva 1 minuto.', en: 'If you prefer, I can put the proposal together with you here. It takes 1 minute.', bpt: 'Bora', ben: 'Let’s go', ac: 'proposta' },
    saida: { pt: 'Já vai? Te ajudo a pedir uma proposta sem compromisso.', en: 'Leaving already? I can help you request a no-strings proposal.', bpt: 'Pode ser', ben: 'Sure', ac: 'proposta' },
  };
  let bolhaAtual = null, ultimaBolha = 0, timerBolha = 0;
  const chegou = Date.now();
  let interesse = 0, ultimoY = scrollY;
  addEventListener('scroll', () => { if (Math.abs(scrollY - ultimoY) > 500) { interesse += 1; ultimoY = scrollY; } }, { passive: true });
  document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('details') && e.target.open) interesse += 2; }, true);
  document.addEventListener('click', (e) => { if (!raiz.contains(e.target) && e.target.closest('section')) interesse += 1; }, true);
  const interessado = () => Date.now() - chegou > 25000 && interesse >= 4;
  const podeBolha = (id) => {
    const vistos = sessao.get('bolhas', []);
    return saiuHeroi && interessado() && !aberto && !sessao.get('abriu', false) && !document.hidden && !bolhaAtual
      && vistos.length < 2 && !vistos.includes(id) && sessao.get('fechou', 0) < 2 && Date.now() - ultimaBolha > 90000;
  };
  function escondeBolha(rapido) {
    clearTimeout(timerBolha);
    const b = bolhaAtual;
    bolhaAtual = null;
    if (!b) return;
    if (rapido || parado) { b.remove(); return; }
    b.classList.add('is-sai');
    setTimeout(() => b.remove(), 260);
  }
  function bolha(id) {
    if (!podeBolha(id)) return false;
    const c = BOLHAS[id];
    sessao.set('bolhas', [...sessao.get('bolhas', []), id]);
    ultimaBolha = Date.now();
    const b = document.createElement('div');
    b.className = 'gchat__bolha';
    b.innerHTML = `<button class="gchat__bolha-t" type="button">${esc(t(c.pt, c.en))}<b>${esc(t(c.bpt, c.ben))}</b></button><button class="gchat__bolha-x" type="button" aria-label="${t('Fechar o balão', 'Close')}">×</button>`;
    raiz.append(b);
    bolhaAtual = b;
    dot.hidden = false;
    track('chat_bubble', { bubble: id, page_name: G().page || '' });
    b.querySelector('.gchat__bolha-t').addEventListener('click', () => {
      abre(`balao_${id}`, () => {
        if (c.ac) { diz(esc(t(c.bpt, c.ben))); acao(c.ac); }
        else fala(t('<p>Manda sua pergunta aqui embaixo, ou escolhe uma das opções:</p>', '<p>Type your question below, or pick one of the options:</p>'), principais());
      });
    });
    b.querySelector('.gchat__bolha-x').addEventListener('click', () => { sessao.set('fechou', sessao.get('fechou', 0) + 1); dot.hidden = true; escondeBolha(); });
    timerBolha = setTimeout(() => escondeBolha(), 9000);
    return true;
  }

  // quando a pessoa para de rolar: o balão da seção que está no meio da tela, ou o geral
  const SECOES = [['#painel', 'painel'], ['#solucoes', 'solucoes'], ['#duvidas, .faq', 'duvidas'], ['#contato, .contato', 'contato']];
  const tenta = () => {
    for (const [sel, id] of SECOES) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4) { if (bolha(id)) return; break; }
    }
    bolha('inicio');
  };
  let parou = 0;
  addEventListener('scroll', () => { clearTimeout(parou); parou = setTimeout(tenta, 1500); }, { passive: true });
  // saída: mouse indo pra barra de endereço (só no computador e só pra quem já estava interessado)
  document.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget && e.clientY < 8 && matchMedia('(hover: hover)').matches) bolha('saida');
  });

  rotulos();
})();
