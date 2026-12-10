// Comum a todas as páginas do site: idioma PT/EN, menu do celular, fundo do herói, vídeo, formulário que abre
// o WhatsApp e os eventos do GA4 e do Google Ads (os mesmos nomes do site anterior: generate_lead, cta_click,
// click_whatsapp, video_start e solution_navigation).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA_NUMBER = '5512988321916';
  // Google Ads: preencher depois de criar a ação de conversão na conta. Ex.: 'AW-1012139402/AbCdEfGhIjk'.
  const GOOGLE_ADS_SEND_TO = '';
  const page = document.body.dataset.page || 'home';

  const track = (name, params = {}) => { if (typeof gtag === 'function') gtag('event', name, params); };
  const adsConversion = () => { if (GOOGLE_ADS_SEND_TO && typeof gtag === 'function') gtag('event', 'conversion', { send_to: GOOGLE_ADS_SEND_TO }); };

  // origem da visita (UTM e cliques do Google), guardada na sessão pra ir junto no lead
  const acq = (() => {
    const q = new URLSearchParams(location.search), d = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'].forEach((k) => { const v = q.get(k); if (v) d[k] = v; });
    try { if (Object.keys(d).length) sessionStorage.setItem('gtg_acquisition', JSON.stringify(d)); return JSON.parse(sessionStorage.getItem('gtg_acquisition') || '{}'); } catch { return d; }
  })();

  // o chat do Gingo (js/gingo-chat.js) usa estes pra mandar o lead e os eventos igual ao formulário
  window.GTG = { track, adsConversion, acq, WA_NUMBER, page };

  // ---------- idioma: o português está no HTML; o inglês fica em data-en ----------
  // Não detecta o idioma do navegador de propósito: o Google lê a página em inglês e indexaria a versão errada.
  const I18N = $$('[data-en]');
  let lang = 'pt';
  const langBtn = $('.nav__lang');
  function setLang(l) {
    lang = l === 'en' ? 'en' : 'pt';
    I18N.forEach((el) => {
      if (el.dataset.pt === undefined) el.dataset.pt = el.tagName === 'TITLE' ? el.textContent : el.innerHTML;
      const v = lang === 'en' ? el.dataset.en : el.dataset.pt;
      if (el.tagName === 'TITLE') { document.title = v; return; }
      if (el.tagName === 'OPTION') { el.textContent = v; return; }
      if (el.innerHTML !== v) el.innerHTML = v;
    });
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (langBtn) { // no cabeçalho é um botão só, com o idioma pra onde ele leva
      const alvo = lang === 'en' ? 'pt' : 'en', rot = alvo === 'en' ? 'View in English' : 'Ver em português';
      langBtn.dataset.alvo = alvo; langBtn.querySelector('span').textContent = alvo.toUpperCase();
      langBtn.setAttribute('aria-label', rot); langBtn.title = rot;
    }
    try { localStorage.setItem('gtg_lang', lang); } catch {}
    document.dispatchEvent(new CustomEvent('gtg:lang', { detail: lang }));
  }
  $$('.lang button').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); track('language_switch', { language: b.dataset.lang }); }));
  langBtn?.addEventListener('click', () => { const l = langBtn.dataset.alvo; setLang(l); track('language_switch', { language: l }); });
  const qLang = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('gtg_lang'); } catch {}
  if (qLang === 'en' || (!qLang && saved === 'en')) setLang('en');

  // ---------- nav ----------
  // A pílula de vidro fica escura (texto branco) enquanto passa por cima de uma seção data-tone="dark".
  const nav = $('#nav'), pill = $('.nav__in'), darks = $$('[data-tone="dark"]');
  function navTone() {
    if (!nav) return;
    nav.classList.toggle('is-solid', scrollY > 40 || !$('#menu')?.hidden);
    const y = pill ? pill.getBoundingClientRect().top + pill.offsetHeight / 2 : 40;
    nav.classList.toggle('is-dark', darks.some((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
  }
  const onScroll = () => navTone();
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); navTone();
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  function setMenu(open) { if (!menu) return; menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); onScroll(); }
  menuBtn && menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu && menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  // ---------- fundo de hexágonos do herói ----------
  const hx = $('#heroHex');
  if (hx) {
    const r = 20, w = Math.sqrt(3) * r, cs = [[w / 2, r], [0, 2.5 * r], [w, 2.5 * r], [0, -0.5 * r], [w, -0.5 * r]];
    const pts = (cx, cy, rr) => [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 180 * (60 * i - 30); return (cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1); }).join(' ');
    hx.innerHTML = `<svg width="100%" height="100%"><defs><pattern id="hx" width="${w.toFixed(2)}" height="${3 * r}" patternUnits="userSpaceOnUse">${cs.map(([x, y]) => `<polygon points="${pts(x, y, r * 0.92)}" fill="none" stroke="rgba(111,221,227,.16)" stroke-width="1"/>`).join('')}</pattern></defs><rect width="100%" height="100%" fill="url(#hx)"/></svg>`;
  }

  // ---------- hero da home: pausa fora da tela; tocar no Gingo dá um sprint (tudo acelera por 1,5 s) ----------
  const hero = $('.hx');
  if (hero) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let naTela = true;
    new IntersectionObserver(([e]) => { naTela = e.isIntersecting; hero.classList.toggle('is-paused', !naTela); }).observe(hero);
    // imagens da cena não arrastam nem abrem o menu de "salvar imagem"
    hero.addEventListener('dragstart', (e) => { if (e.target.closest('.hx__scene')) e.preventDefault(); });
    hero.addEventListener('contextmenu', (e) => { if (e.target.closest('.hx__scene')) e.preventDefault(); });

    // parallax: cada camada (data-pz="mouse rolagem") anda um pouco com o mouse e fica pra trás na rolagem
    const lays = $$('[data-pz]', hero).map((el) => { const [m, r] = el.dataset.pz.split(' ').map(Number); return { el, m, r }; });
    if (lays.length && !still) {
      const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
      let alvo = 0, x = 0, raf = 0;
      const pinta = () => {
        raf = 0;
        x += (alvo - x) * 0.07;
        if (Math.abs(alvo - x) < 0.001) x = alvo;
        const y = Math.min(Math.max(scrollY, 0), hero.offsetHeight);
        lays.forEach((l) => { l.el.style.translate = `${(-x * l.m * 26).toFixed(2)}px ${(y * l.r).toFixed(1)}px`; });
        if (x !== alvo) raf = requestAnimationFrame(pinta);
      };
      const pede = () => { if (!raf && naTela) raf = requestAnimationFrame(pinta); };
      addEventListener('scroll', pede, { passive: true });
      if (mouse) {
        hero.addEventListener('pointermove', (e) => { alvo = (e.clientX / innerWidth) * 2 - 1; pede(); });
        hero.addEventListener('pointerleave', () => { alvo = 0; pede(); });
      }
      pede();
    }
    const runner = $('[data-hx-runner]', hero);
    let sprintT = 0;
    runner && !still && runner.addEventListener('click', () => {
      const anims = hero.getAnimations ? hero.getAnimations({ subtree: true }) : [];
      anims.forEach((a) => { a.playbackRate = 2.4; });
      clearTimeout(sprintT);
      sprintT = setTimeout(() => anims.forEach((a) => { a.playbackRate = 1; }), 1500);
    });
  }

  // ---------- vídeo: só carrega o YouTube no clique ----------
  $$('[data-yt]').forEach((box) => {
    const b = $('.yt__b', box); if (!b) return;
    b.addEventListener('click', () => {
      const id = box.dataset.yt, title = box.dataset.ytTitle || 'GoTeamGo';
      track('video_start', { video_title: title });
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title.replace(/"/g, '&quot;')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    });
  });

  // ---------- formulário: abre o WhatsApp com tudo preenchido ----------
  const form = $('#leadForm');
  if (form) {
    const err = $('[data-lform-erro]', form);
    form.addEventListener('input', (e) => { if (e.target.matches('[aria-invalid=true]')) e.target.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let bad = null;
      ['nome', 'empresa', 'email'].forEach((n) => {
        const i = form.elements[n], v = i.value.trim();
        const ok = !!v && (n !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        if (ok) i.removeAttribute('aria-invalid'); else { i.setAttribute('aria-invalid', 'true'); bad = bad || i; }
      });
      if (bad) { err.textContent = lang === 'en' ? 'Please fill in name, company and a valid email.' : 'Preencha nome, empresa e um e-mail válido.'; err.hidden = false; bad.focus(); return; }
      err.hidden = true;
      const d = new FormData(form);
      const participantes = d.get('participantes'), pagina = d.get('pagina') || page;
      const extra = participantes ? ` Público estimado: ${participantes}.` : '';
      const origem = acq.utm_campaign ? ` Campanha: ${acq.utm_campaign}.` : '';
      const termo = acq.utm_term ? ` Busca/termo: ${acq.utm_term}.` : '';
      const msg = `Olá! Meu nome é ${d.get('nome').trim()}, da empresa ${d.get('empresa').trim()}. Gostaria de conhecer a GoTeamGo e avaliar uma campanha de ${d.get('objetivo')}.${extra} Meu e-mail é ${d.get('email').trim()}. Página de origem: ${pagina}.${origem}${termo}`;
      track('generate_lead', { page_name: pagina, lead_objective: String(d.get('objetivo') || ''), participant_range: String(participantes || ''), campaign: acq.utm_campaign || '(direct)' });
      adsConversion();
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
  }

  // ---------- eventos de clique ----------
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a,button'); if (!a) return;
    if (a.matches('a[href*="wa.me"],a[href*="api.whatsapp.com"]')) track('click_whatsapp', { link_url: a.href, page_name: page });
    if (a.matches('.btn')) track('cta_click', { cta_text: (a.textContent || '').trim().slice(0, 80), page_name: page });
    if (a.matches('.sol,.uso[href],.mais a')) track('solution_navigation', { link_text: (a.querySelector('h3')?.textContent || a.textContent || '').trim().slice(0, 100), link_url: a.href });
    if (a.matches('a[href*="apps.apple.com"],a[href*="play.google.com"]')) track('app_store_click', { link_url: a.href, page_name: page });
  });

  // ---------- fim da história: o Gingo chega correndo no contato e comemora (CSS da .chegada no site.css) ----------
  const chegada = $('.chegada');
  if (chegada && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    chegada.classList.add('chegada--js');
    const viu = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { chegada.classList.add('is-on'); viu.disconnect(); }
    }, { threshold: 0.9 });
    viu.observe(chegada);
  }

  $$('[data-ano]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
})();
