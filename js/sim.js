// Simulação de um dia do desafio "30 dias em movimento" numa empresa fictícia de 1.240 pessoas e 6 times.
// Tudo que é número no telão, no app e no painel sai daqui. "cnt" = pessoas do time que já postaram hoje.
(function () {
  const POP = 1240, META = 0.60;
  const REG = [
    { id: 'logistica', n: 'Logística', pop: 320, rate: 0.75, w: 0.72, seed: [-6, 64], c: '#FF6B4A' },
    { id: 'ti', n: 'TI', pop: 160, rate: 0.83, w: 0.5, seed: [70, 6], c: '#7B61FF' },
    { id: 'rh', n: 'RH', pop: 110, rate: 0.86, w: 0.6, seed: [2, 2], c: '#FFC533' },
    { id: 'comercial', n: 'Comercial', pop: 240, rate: 0.68, w: 0.4, seed: [0, -66], c: '#0BB8C0' },
    { id: 'financeiro', n: 'Financeiro', pop: 140, rate: 0.72, w: 0.55, seed: [-72, -4], c: '#1FBF83' },
    { id: 'atendimento', n: 'Atendimento', pop: 270, rate: 0.64, w: 0.35, seed: [52, 52], c: '#5FDDE3' },
  ];
  const MW = [0, 0, 0, 0, .1, 1.5, 6, 9, 10, 10.5, 10, 7.5, 5, 3.5, 4, 4.5, 4.5, 5, 5.5, 4.5, 2.5, 1, .3, .1];
  const EW = [0, 0, 0, 0, 0, .4, 2, 3.5, 4, 4.5, 4.5, 4, 3.5, 3, 4, 5.5, 7, 9.5, 12, 11, 7, 3, .8, .2];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const sM = sum(MW), sE = sum(EW);
  const cum = (W, s) => { const c = [0]; W.forEach((w, i) => c.push(c[i] + w / s)); return (t) => { if (t <= 0) return 0; if (t >= 24) return 1; const h = Math.floor(t); return c[h] + (c[h + 1] - c[h]) * (t - h); }; };
  const M = cum(MW, sM), E = cum(EW, sE);
  const extra = {}; REG.forEach((r) => (extra[r.id] = 0));
  const POSTS0 = 18765, KM_POR_POST = 3.6, CO2_POR_KM = 0.16;
  const S = {
    POP, META, REG, t: 17.67, extra,
    cnt(r, t = S.t) { return Math.min(r.pop, r.pop * r.rate * (r.w * M(t) + (1 - r.w) * E(t)) + extra[r.id]); },
    total(t = S.t) { return REG.reduce((a, r) => a + S.cnt(r, t), 0); },
    pct(t = S.t) { return S.total(t) / POP; },
    ranked(t = S.t) { return REG.map((r) => ({ r, c: S.cnt(r, t), p: S.cnt(r, t) / r.pop })).sort((a, b) => b.p - a.p); },
    perMin(t = S.t) { const h = Math.floor(t); return REG.reduce((a, r) => a + r.pop * r.rate * (r.w * MW[h] / sM + (1 - r.w) * EW[h] / sE), 0) / 60; },
    posts(t = S.t) { return POSTS0 + S.total(t); },
    km(t = S.t) { return S.posts(t) * KM_POR_POST; },
    co2(t = S.t) { return S.km(t) * CO2_POR_KM; },
    clock(t = S.t) { const m = Math.round(t * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
    nf: new Intl.NumberFormat('pt-BR'),
    pc(x) { return (x * 100).toFixed(1).replace('.', ',') + '%'; },
    fmt(n) { return S.nf.format(Math.round(n)); },
    subs: [],
    on(fn) { S.subs.push(fn); },
    emit(kind) { S.subs.forEach((f) => f(kind)); },
    add(regionId, n) { extra[regionId] += n; S.emit('add'); },
  };
  // Mapa do território em hexágonos: cada time pinta a sua parte.
  const HS = 7, CELLS = [];
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let r = -11; r <= 11; r++) for (let q = -15; q <= 15; q++) {
    const x = HS * Math.sqrt(3) * (q + r / 2), y = HS * 1.5 * r, a = Math.atan2(y, x), d = Math.hypot(x, y);
    if (d > 80 * (1 + 0.15 * Math.sin(3 * a + 0.8) + 0.08 * Math.cos(5 * a - 0.3))) continue;
    let best = REG[0], bd = 1e9;
    REG.forEach((g) => { const dd = Math.hypot(x - g.seed[0], y - g.seed[1]) * (g.id === 'rh' ? 1.75 : 1); if (dd < bd) { bd = dd; best = g; } });
    CELLS.push({ x, y, g: best });
  }
  CELLS.forEach((c) => (c.u = 0.02 + rnd() * 0.95));
  S.CELLS = CELLS; S.HS = HS;
  S.bounds = { x0: Math.min(...CELLS.map((c) => c.x)) - HS, x1: Math.max(...CELLS.map((c) => c.x)) + HS, y0: Math.min(...CELLS.map((c) => c.y)) - HS, y1: Math.max(...CELLS.map((c) => c.y)) + HS };
  S.cent = {}; REG.forEach((g) => { const cs = CELLS.filter((c) => c.g === g); S.cent[g.id] = [sum(cs.map((c) => c.x)) / cs.length, sum(cs.map((c) => c.y)) / cs.length]; });
  window.SIM = S;
})();
