// Telas do app GoTeamGo usadas nos celulares da página (mesmo desenho do app novo).
// Fica em JS pra não repetir o HTML em cada página e pra não misturar texto de exemplo com o texto do site.
// Cria o sprite de ícones e coloca as telas em #proto .scr (home) ou num molde escondido (outras páginas).
(function () {
  // Raiz do site, tirada do endereço deste arquivo: as telas funcionam na home e nas páginas em subpasta.
  const B = (window.GTG_BASE = (document.currentScript && document.currentScript.src.replace(/js\/telas\.js.*$/, '')) || '/');
  const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-home" viewBox="0 0 24 24"><path class="f" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></symbol>
  <symbol id="i-trophy" viewBox="0 0 24 24"><path class="f" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 6h3v1.5A3.5 3.5 0 0 1 16.6 11M7 6H4v1.5A3.5 3.5 0 0 0 7.4 11M12 14v4M8 21h8"/></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><circle class="f" cx="9" cy="8" r="3.5"/><path class="f" d="M2.5 20a6.5 6.5 0 0 1 13 0z"/><path d="M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle class="f" cx="12" cy="8" r="4"/><path class="f" d="M4 21a8 8 0 0 1 16 0z"/></symbol>
  <symbol id="i-build" viewBox="0 0 24 24"><path class="f" d="M4 21V5.5L12 3v18zM12 8h8v13h-8z"/><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2M2 21h20"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-back" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></symbol>
  <symbol id="i-fwd" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path class="f" d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></symbol>
  <symbol id="i-camera" viewBox="0 0 24 24"><path class="f" d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path class="f" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></symbol>
  <symbol id="i-sheet" viewBox="0 0 24 24"><rect class="f" x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect class="f" x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></symbol>
  <symbol id="i-calc" viewBox="0 0 24 24"><rect class="f" x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle class="f" cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></symbol>
  <symbol id="i-screen" viewBox="0 0 24 24"><rect class="f" x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></symbol>
  <symbol id="i-doc" viewBox="0 0 24 24"><path class="f" d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect class="f" x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-dash" viewBox="0 0 24 24"><rect class="f" x="3" y="3" width="8" height="10" rx="2"/><rect class="f" x="13" y="3" width="8" height="6" rx="2"/><rect class="f" x="13" y="11" width="8" height="10" rx="2"/><rect class="f" x="3" y="15" width="8" height="6" rx="2"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path class="f" d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path class="f" d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></symbol>
  <symbol id="i-leaf" viewBox="0 0 24 24"><path class="f" d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15z"/><path d="M5 19 13 11"/></symbol>
  <symbol id="i-flag" viewBox="0 0 24 24"><path class="f" d="M5 21V4h12l-2.5 4.5L17 13H5"/></symbol>
  <symbol id="i-qr" viewBox="0 0 24 24"><rect class="f" x="3" y="3" width="7" height="7" rx="1.5"/><rect class="f" x="14" y="3" width="7" height="7" rx="1.5"/><rect class="f" x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v.01M17.5 21H21v-3.5M14 20v1"/></symbol>
  <symbol id="i-msg" viewBox="0 0 24 24"><path class="f" d="M4 5h16v11H9l-5 4z"/></symbol>
  <symbol id="i-share" viewBox="0 0 24 24"><circle class="f" cx="18" cy="5" r="3"/><circle class="f" cx="6" cy="12" r="3"/><circle class="f" cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></symbol>
  <symbol id="i-flash" viewBox="0 0 24 24"><path class="f" d="M13 2 4 14h7l-1 8 9-12h-7z"/></symbol>
  <symbol id="i-watch" viewBox="0 0 24 24"><rect class="f" x="6.5" y="6" width="11" height="12" rx="3"/><path d="m9 6 1-3h4l1 3M9 18l1 3h4l1-3M12 10v2.2l1.5 1"/></symbol>
  <symbol id="i-pencil" viewBox="0 0 24 24"><path class="f" d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></symbol>
  <symbol id="i-image" viewBox="0 0 24 24"><rect class="f" x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></symbol>
  <symbol id="i-flip" viewBox="0 0 24 24"><path d="M4.5 9A8 8 0 0 1 18 6.5L20 8.5M19.5 15A8 8 0 0 1 6 17.5L4 15.5M20 4v4.5h-4.5M4 20v-4.5h4.5"/></symbol>
  <symbol id="i-rules" viewBox="0 0 24 24"><path class="f" d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/></symbol>
  <symbol id="i-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle class="f" cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></symbol>
  <symbol id="i-chat" viewBox="0 0 24 24"><path class="f" d="M4 5h16v11H9l-5 4z"/></symbol>
  <symbol id="i-up" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path class="f" d="M8 5.5v13l11-6.5z" style="fill-opacity:1"/></symbol>
  <symbol id="i-wa" viewBox="0 0 24 24"><path class="f" d="M4 20l1.3-4A8 8 0 1 1 8.4 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .8a4 4 0 0 1-1.7-1.7l.8-1-1-2z"/></symbol>
  <symbol id="flame" viewBox="0 0 24 24"><path d="M12 2c.6 4 6 6 6 12a6 6 0 0 1-12 0c0-2.4 1-4 2.4-5.4.2 2 1.2 3.3 2.4 3.6.4-3.6-1.2-6.6 1.2-10.2z" fill="#FF6B4A"/><path d="M12 13c.3 1.6 2.5 2.4 2.5 4.6a2.5 2.5 0 0 1-5 0c0-1.8 1.3-2.6 2.5-4.6z" fill="#FFC533"/></symbol>
  <symbol id="flame-w" viewBox="0 0 24 24"><path d="M12 2c.6 4 6 6 6 12a6 6 0 0 1-12 0c0-2.4 1-4 2.4-5.4.2 2 1.2 3.3 2.4 3.6.4-3.6-1.2-6.6 1.2-10.2z" fill="#fff"/></symbol>
  <symbol id="sbi" viewBox="0 0 66 13"><rect x="0" y="8" width="3.4" height="5" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3.4" height="7.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3.4" height="10" rx="1" fill="currentColor"/><rect x="15" y="0" width="3.4" height="13" rx="1" fill="currentColor"/><path d="M24 4.6a10 10 0 0 1 13 0M26.4 7.4a6.2 6.2 0 0 1 8.2 0M29 10.2a2.4 2.4 0 0 1 3 0" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/><rect x="41" y="1" width="22" height="11" rx="3.4" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".5"/><rect x="43" y="3" width="16" height="7" rx="2" fill="currentColor"/><rect x="64" y="4.5" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".5"/></symbol>
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD3E6"/><stop offset=".55" stop-color="#DDF5F2"/></linearGradient>
    <g id="scene">
      <rect width="390" height="844" fill="url(#sky)"/>
      <circle cx="300" cy="190" r="96" fill="#FFF2C7" opacity=".55"/><circle cx="300" cy="190" r="54" fill="#FFE08A"/>
      <g fill="#CFE1D7"><rect x="18" y="400" width="40" height="70" rx="3"/><rect x="66" y="372" width="30" height="98" rx="3"/><rect x="104" y="410" width="50" height="60" rx="3"/><rect x="246" y="380" width="36" height="90" rx="3"/><rect x="290" y="415" width="44" height="55" rx="3"/><rect x="342" y="392" width="32" height="78" rx="3"/></g>
      <path d="M0 470C90 420 170 430 250 455s110-15 140-10V844H0z" fill="#B6E3BF"/>
      <path d="M0 540c110-40 230-20 390-35V844H0z" fill="#7FCB93"/>
      <path d="M150 844c35-144 90-234 180-284l22 6c-77 49-124 139-130 278z" fill="#EEF6F1"/>
      <g><rect x="49" y="494" width="7" height="34" rx="3" fill="#6B4F3A"/><circle cx="52" cy="472" r="34" fill="#4FAE6E"/><circle cx="98" cy="506" r="24" fill="#5DBB7B"/><rect x="342" y="500" width="7" height="34" rx="3" fill="#6B4F3A"/><circle cx="345" cy="482" r="28" fill="#4FAE6E"/><circle cx="300" cy="524" r="18" fill="#5DBB7B"/></g>
      <path d="M0 700c120-20 260 0 390-10V844H0z" fill="#6CC086"/>
    </g>
  </defs>
</svg>`;

  // Desafio de exemplo: "30 dias em movimento", empresa fictícia com 6 times. A Mariana é da Logística.
  const VIEWS = `
<section class="view" data-view="hoje" aria-label="Tela Hoje do app">
  <div class="sb"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="hj__hero">
    <svg class="deco" viewBox="0 0 390 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="350" cy="40" r="120" fill="#fff" opacity=".1"/><circle cx="20" cy="330" r="90" fill="#fff" opacity=".08"/></svg>
    <div class="hj__top"><h4>Bora, Mariana!</h4><span class="streakpill"><svg viewBox="0 0 24 24"><use href="#flame"/></svg><b data-streak>12</b></span><button class="ibtn" type="button" aria-label="Notificações"><svg class="ai ai--l"><use href="#i-bell"/></svg></button><span class="face" data-face="mariana"></span></div>
    <div class="hj__ring"><div class="ring"><svg viewBox="0 0 176 176" aria-hidden="true"><circle cx="88" cy="88" r="78" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="16"/><circle cx="88" cy="88" r="78" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-dasharray="490" stroke-dashoffset="245" data-ring style="transition:stroke-dashoffset .9s var(--ease)"/></svg><div class="ring__c"><div class="ring__n"><span data-done>1</span><small>/2</small></div><span>treinos hoje</span></div></div><img class="hj__gete" src="${B}img/gete-oi.webp" width="104" height="104" alt=""></div>
    <button class="btn-a btn-a--w hj__btn" type="button" data-to="camera"><svg class="ai ai--l"><use href="#i-camera"/></svg>Postar treino<span class="chip chip--so">até +25</span></button>
    <p class="hj__watch"><i></i>Apple Saúde conectado · 2 treinos novos</p>
  </div>
  <div class="hj__body">
    <button class="cday" type="button" data-to="desafio"><svg viewBox="0 0 84 64" data-minihex aria-hidden="true"></svg><div><p class="cday__k">30 dias em movimento</p><p class="cday__t">Postaram hoje: <b data-total>649</b></p><p class="cday__s"><span data-pct>52,4%</span> da empresa, meta 60%</p></div></button>
    <div class="card seq"><div class="seq__h"><b><span data-streak>12</span> dias</b><span>seguidos</span><em>recorde 14</em></div>
      <div class="seq__d"><div class="done"><i><svg viewBox="0 0 24 24"><use href="#flame-w"/></svg></i>S</div><div class="done"><i><svg viewBox="0 0 24 24"><use href="#flame-w"/></svg></i>T</div><div class="done today"><i><svg viewBox="0 0 24 24"><use href="#flame-w"/></svg></i>Q</div><div><i></i>Q</div><div><i></i>S</div><div><i></i>S</div><div><i></i>D</div></div></div>
    <div class="card chal"><div class="chal__sq" data-myrank>#3</div><div class="chal__r"><b>30 dias em movimento · Logística</b><div class="chal__l"><span class="bar-a bar-a--vi"><i data-gapbar style="transform:scaleX(.8)"></i></span></div><p><strong data-gap>12</strong> pessoas pra Logística passar <span data-above>TI</span></p></div></div>
  </div>
</section>

<section class="view cam" data-view="camera" hidden aria-label="Câmera do app">
  <div class="sb"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="cam__feed"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#scene"/></svg><img src="${B}img/gete-corre.webp" width="230" height="230" alt=""></div>
  <div class="cam__v1"></div><div class="cam__v2"></div>
  <div class="cam__top"><button class="ibtn ibtn--glass" type="button" data-to="hoje" aria-label="Fechar"><svg class="ai ai--l"><use href="#i-close"/></svg></button><span class="cam__pill">30 dias em movimento<i><span data-done>1</span>/2</i><svg class="ai ai--l"><use href="#i-fwd"/></svg></span><span class="ibtn ibtn--glass"><svg class="ai ai--l"><use href="#i-flash"/></svg></span></div>
  <button class="cam__imp" type="button" data-import><svg class="ai ai--l"><use href="#i-watch"/></svg><span data-imp-l>Importar do relógio</span></button>
  <div class="cam__blk"><button class="cam__chip" type="button" data-sheet><span class="dot" data-mod-dot><svg class="ai ai--l"><use href="#i-pencil"/></svg></span><span data-mod-l>Caminhada · ajustado por você</span><svg class="ai ai--l"><use href="#i-fwd"/></svg></button>
    <div class="visor" data-visor><div><b>3,2</b><span>KM</span></div><div><b>32:10</b><span>TEMPO</span></div><div><b>10'03</b><span>POR KM</span></div></div></div>
  <p class="cam__tip" data-tip>Um toque e tá postado</p>
  <div class="cam__ctl"><span class="cam__gal"><svg class="ai ai--l"><use href="#i-image"/></svg></span><button class="shutter" type="button" data-shoot aria-label="Postar o treino"><span><i></i><img src="${B}img/gete-corre.webp" width="46" height="46" alt=""></span><b class="chip chip--so">+25</b></button><span class="ibtn ibtn--glass"><svg class="ai ai--l"><use href="#i-flip"/></svg></span></div>
  <div class="cam__flash" data-flash></div>
  <div class="sheet" data-sheetel><div class="sheet__h"></div><h5>Ajustar treino</h5><div class="pills" data-pills></div><button class="btn-a btn-a--cy" type="button" data-sheet-ok>Pronto</button></div>
</section>

<section class="view suc" data-view="sucesso" hidden aria-label="Tela de sucesso depois do post">
  <div class="sb"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="confetti" data-confetti></div>
  <div class="suc__col"><img src="${B}img/gete-medalha.webp" width="112" height="112" alt=""><div class="suc__pts" data-pts>+25</div><p class="suc__l1">pontos no bolso</p><p class="suc__l2" data-treino>Caminhada · 3,2 km · 32:10 · 10'03/km</p><p class="suc__l3">+25 no desafio · +1 pra Logística</p></div>
  <div class="suc__bot">
    <div class="sc"><span class="sc__sq" style="background:#E9E4FF;color:#4330B0"><svg class="ai ai--l" style="stroke-width:3.2;width:26px;height:26px"><use href="#i-up"/></svg></span><div><div class="sc__rk"><span class="g" style="font-size:20px;color:#5B6E78">#7</span><span style="font:800 18px var(--fb);color:#5B6E78">→</span><span class="g" style="font-size:26px;color:#4330B0">#5</span></div><p>Você passou Rafael Souza</p></div></div>
    <div class="sc"><span class="sc__sq" style="background:#FFE5DD"><svg viewBox="0 0 24 24"><use href="#flame"/></svg></span><div><b class="g" style="font-size:26px;color:#A8331A"><span data-streak>13</span> dias</b><p>seguidos · falta 1 pro seu recorde</p></div></div>
    <button class="sc sc--md" type="button" data-to="medalha"><img src="${B}img/art/obj-bandeira-ouro.svg" width="46" height="46" alt=""><div style="flex:1"><b style="font:800 16px var(--fb)">Você ganhou uma medalha!</b><p style="color:#A8331A;font-weight:700">30 dias em movimento · abrir</p></div><svg class="ai"><use href="#i-fwd"/></svg></button>
    <button class="btn-a btn-a--cy" type="button" data-to="desafio">Continuar</button>
  </div>
</section>

<section class="view" data-view="desafio" hidden aria-label="Tela do desafio 30 dias em movimento">
  <div class="sb sb--d"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="ds__top">
    <div class="ds__row"><button class="ibtn" type="button" data-to="hoje" aria-label="Voltar"><svg class="ai ai--l"><use href="#i-back"/></svg></button><h5>30 dias em movimento</h5><span class="ibtn"><svg class="ai ai--l"><use href="#i-more"/></svg></span></div>
    <div class="ds__nums"><span class="sp">12</span><span class="unit">dias<br>restam</span><span class="ds__sep"></span><span class="sp2" data-pct>52,4%</span><span class="unit">postou<br>hoje</span><span class="ds__rules"><svg class="ai"><use href="#i-rules"/></svg>Regras</span></div>
    <div class="ds__tabs"><span class="on">Ranking</span><span>Metas</span><span>Atividades</span></div>
    <div class="podium" data-podium></div>
  </div>
  <div class="ds__seg"><span>Geral</span><span class="on">Times</span></div>
  <div class="card ds__list" data-dslist></div>
  <div class="ds__foot"><div class="me"><b data-myrank>#3</b><span class="unit" style="font-size:10px">seu time</span></div><div class="mid"><p><strong data-gap>12</strong> pessoas pro <span data-abovepos>2º</span></p><span class="bar-a bar-a--vi"><i data-gapbar style="transform:scaleX(.8)"></i></span></div><button class="btn-a btn-a--cy btn-a--sm" type="button" data-to="camera">Postar</button></div>
</section>

<section class="view" data-view="comunidade" hidden aria-label="Comunidade do app">
  <div class="sb sb--d"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="cm__top"><h5>Comunidade</h5><span class="ibtn"><svg class="ai"><use href="#i-search"/></svg></span><span class="ibtn"><svg class="ai"><use href="#i-bell"/></svg><span class="badge">3</span></span><span class="ibtn ibtn--solid"><svg class="ai"><use href="#i-chat"/></svg><span class="badge">2</span></span></div>
  <div class="stories"><div class="story"><i><span><span class="face" data-face="rafael"></span></span></i>Rafael</div><div class="story"><i><span><span class="face" data-face="carla"></span></span></i>Carla</div><div class="story"><i><span><span class="face" data-face="pedro"></span></span></i>Pedro</div><div class="story"><i><span><span class="face" data-face="juliana"></span></span></i>Juliana</div><div class="story seen"><i><span><span class="face" data-face="bruno"></span></span></i>Bruno</div></div>
  <div class="cm__seg"><span>Todos</span><span class="on">30 dias em movimento</span><span>Logística</span></div>
  <div class="cm__feed" data-feedwrap>
    <article class="card post" data-post>
      <div class="post__h"><span class="face" data-face="carla"></span><div><b>Carla Menezes</b><span>Caminhada · há 5 min · Logística</span></div><span class="ibtn"><svg class="ai"><use href="#i-share"/></svg></span></div>
      <div class="post__ph"><svg class="scene" viewBox="0 330 390 312" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#scene"/></svg><img class="gt" src="${B}img/gete-oi.webp" width="168" height="168" alt=""><span class="chip chip--so">+25</span><div class="post__nums"><div><b>4,1</b><span>KM</span></div><div><b>41:20</b><span>TEMPO</span></div><div><b>10'05</b><span>POR KM</span></div></div></div>
      <p class="post__c">Caminhada com a turma antes do turno. Bora, Logística!</p>
      <div class="post__a" data-actions><button class="btn-a btn-a--cy btn-a--sm" type="button" data-incent>Incentivar</button><span class="post__cm"><svg class="ai"><use href="#i-chat"/></svg>4</span><span class="grow"></span><span class="stk" data-stk><span class="stamp stamp--cy">Voa!</span><span class="stamp stamp--so">Bora!</span><b data-stkn>12</b></span></div>
    </article>
  </div>
</section>

<section class="view md" data-view="medalha" hidden aria-label="Medalha nova">
  <div class="sb"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="md__top">
    <button class="ibtn ibtn--glass md__x" type="button" data-to="hoje" aria-label="Fechar"><svg class="ai ai--l"><use href="#i-close"/></svg></button>
    <div class="confetti" data-confetti></div>
    <div class="md__stage"><div class="rays"></div><div class="est" data-est><img class="ped" src="${B}img/art/ped-so-ouro.svg" width="190" height="209" alt=""><img class="obj" src="${B}img/art/obj-bandeira-ouro.svg" width="96" height="96" alt=""><span class="plq">dia 18</span></div></div>
    <span class="md__chip">Especial · ouro</span><h5>Medalha nova!</h5><p>30 dias em movimento</p>
  </div>
  <div class="md__sheet">
    <div class="md__talk"><img src="${B}img/g2-trofeu.svg" width="116" height="116" alt=""><div class="balloon"><b>Você completou 18 dias do desafio!</b><span>Próxima: 30 dias seguidos</span></div></div>
    <button class="btn-a btn-a--cy" type="button" data-to="comunidade"><svg class="ai ai--l"><use href="#i-users"/></svg>Ver no feed</button>
    <button class="btn-a btn-a--gh" type="button" data-to="hoje">Continuar</button>
  </div>
</section>

<section class="view nv" data-view="nivel" hidden aria-label="Nível novo">
  <div class="sb"><span>9:41</span><svg><use href="#sbi"/></svg></div>
  <div class="nv__top">
    <svg class="deco" viewBox="0 0 390 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="350" cy="70" r="130" fill="#fff" opacity=".1"/><circle cx="20" cy="460" r="100" fill="#fff" opacity=".08"/></svg>
    <span class="ibtn ibtn--glass nv__x"><svg class="ai ai--l"><use href="#i-close"/></svg></span>
    <div class="confetti" data-confetti></div>
    <div class="nv__g"><div class="rays"></div><img src="${B}img/gete-medalha.webp" width="168" height="168" alt=""></div>
    <p class="nv__k">SUBIU DE NÍVEL</p>
    <p class="nv__lv"><span>Nível</span><b data-nvn>12</b></p>
    <p class="nv__fx">Faixa Ritmo</p>
    <div class="nv__xp"><span class="nv__bar"><i data-nvbar></i></span><div class="nv__xpl"><span><b>340</b> / 1.200 XP</span><em>rumo ao nível 13</em></div></div>
  </div>
  <div class="nv__sheet">
    <p class="nv__lib">LIBEROU</p>
    <div class="nv__card"><span class="nv__av"><span class="face" data-face="mariana"></span></span><div><b>Moldura Ritmo</b><span>Já dá pra usar no perfil</span></div></div>
    <div class="nv__card"><span class="nv__cv"><img src="${B}img/art/coroa.svg" width="30" height="30" alt=""></span><div><b>Próxima faixa: Máquina</b><span>No nível 25, com capa nova</span></div></div>
    <span class="btn-a btn-a--cy">Usar a moldura</span>
    <span class="btn-a btn-a--gh">Ver trilha</span>
  </div>
</section>

<nav class="tabbar" aria-label="Abas do app">
  <button class="tb" type="button" aria-selected="true" data-to="hoje" data-tab="hoje"><svg class="ai"><use href="#i-home"/></svg>Hoje</button>
  <button class="tb" type="button" aria-selected="false" data-to="desafio" data-tab="desafio"><svg class="ai"><use href="#i-trophy"/></svg>Desafios</button>
  <button class="tb tb--plus" type="button" data-to="camera" aria-label="Postar treino"><span><i><svg class="ai ai--l"><use href="#i-plus"/></svg></i></span></button>
  <button class="tb" type="button" aria-selected="false" data-to="comunidade" data-tab="comunidade"><svg class="ai"><use href="#i-users"/></svg>Comunidade</button>
  <button class="tb" type="button" aria-selected="false" data-to="medalha" data-tab="medalha"><span class="tb__me"><span class="face" data-face="mariana"></span></span>Você</button>
</nav>`;

  document.body.insertAdjacentHTML('afterbegin', SPRITE);
  let scr = document.querySelector('#proto .scr');
  if (!scr) {
    // Páginas sem protótipo: guarda as telas num molde escondido pra clonar nos celulares.
    document.body.insertAdjacentHTML('beforeend', '<div id="proto" hidden aria-hidden="true"><div class="phone"><div class="scr" data-v="hoje"></div></div></div>');
    scr = document.querySelector('#proto .scr');
  }
  scr.innerHTML = VIEWS;
})();
