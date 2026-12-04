/* ================= Cards da página inicial =================
   Três animações que contam o que cada produto faz:
   - Sites e sistemas: um pedido vira um site no ar, e o site traz um cliente pelo WhatsApp.
   - Impressão 3D: a impressora sobe camada por camada imprimindo a logo da Caverna, trocando de filamento.
   - Treinamento: a mesma tarefa sem IA e com IA, e o tempo que volta.
   Cada uma só roda quando está na tela. Com "reduzir movimento", mostra o resultado parado. */
(function(){
  const C = window.Caverna; if(!C) return;
  const R = C.reduced;
  const $ = (s, r)=>(r || document).querySelector(s);
  const lerp = (a, b, t)=>a + (b - a)*t;
  const ease = t=>t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2;

  /* roda só com o card visível e a página inicial aberta */
  function lifecycle(el, api){
    let vis = !('IntersectionObserver' in window);
    const sync = ()=>{ if(vis && C.current === 'inicio' && !document.hidden) api.play(); else api.pause(); };
    if('IntersectionObserver' in window) new IntersectionObserver(es=>{ vis = es[es.length - 1].isIntersecting; sync(); }, {threshold:.15}).observe(el);
    C.on('view', ()=>requestAnimationFrame(sync));
    document.addEventListener('visibilitychange', sync);
  }

  /* ---------------- Sites e sistemas ---------------- */
  function MiniSite(el){
    const prompt = $('.mx-prompt', el), cta = $('.mx-cta', el), n = $('.mx-n', el), nl = $('.mx-nl', el);
    const url = $('.mx-url', el), msg = $('.mx-msg', el), ic = $('.mx-ic', el);
    /* um negócio diferente a cada volta */
    const BIZ = [
      {p:'site da padaria com encomenda',  u:'suapadaria.com.br', m:'Oi! Dá pra encomendar um bolo pra sábado?', d:'M5 11h14l-1.6 8H6.6z M6.5 11a5.5 5 0 0 1 11 0 M12 6V4'},
      {p:'site da clínica com agendamento', u:'suaclinica.com.br', m:'Oi! Tem horário amanhã de manhã?', d:'M12 20s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.5 2.4C19.5 15.6 12 20 12 20z M8 12h2l1-2 2 4 1-2h2'},
      {p:'site da loja com catálogo',       u:'sualoja.com.br',    m:'Oi! Ainda tem esse no tamanho M?', d:'M5 8h14l-1 12H6z M9 8V6.5a3 3 0 0 1 6 0V8'},
      {p:'site da empresa com orçamento',   u:'suaempresa.com.br', m:'Oi! Pode me mandar um orçamento?', d:'M4 8h16v11H4z M9 8V5.5h6V8 M4 13h16 M11 13v2h2v-2'}
    ];
    let timers = [], on = false, leads = 0, bi = -1, TXT = '';
    function pick(){ bi = (bi + 1) % BIZ.length; const b = BIZ[bi]; TXT = b.p; url.textContent = b.u; msg.textContent = b.m; ic.setAttribute('d', b.d); }
    const later = (fn, ms)=>timers.push(setTimeout(fn, ms));
    const S = k=>el.classList.add('s' + k);
    const clear = ()=>{ timers.forEach(clearTimeout); timers = []; };
    function home(){ el.style.setProperty('--cx', (el.clientWidth - 34) + 'px'); el.style.setProperty('--cy', (el.clientHeight - 28) + 'px'); }
    function aim(){ const a = el.getBoundingClientRect(), b = cta.getBoundingClientRect(); el.style.setProperty('--cx', Math.round(b.left - a.left + b.width*.55) + 'px'); el.style.setProperty('--cy', Math.round(b.top - a.top + b.height*.4) + 'px'); }
    function reset(){ clear(); el.className = 'mini mini-site'; prompt.textContent = ''; home(); }
    function cycle(){
      reset(); pick();
      let i = 0;
      const type = ()=>{ i++; prompt.textContent = TXT.slice(0, i); if(i < TXT.length) later(type, 34); else later(build, 380); };
      later(type, 350);
    }
    function build(){
      S(1);
      later(()=>S(2), 250); later(()=>S(3), 550); later(()=>S(4), 900); later(()=>S(5), 1250); later(()=>S(6), 1650);
      later(()=>{ S(7); requestAnimationFrame(aim); }, 2050);
      later(()=>S(8), 2950);
      later(()=>{ leads++; n.textContent = '+' + leads; nl.textContent = leads === 1 ? 'cliente hoje' : 'clientes hoje'; S(9); }, 3350);
      later(()=>el.classList.add('fade'), 5700);
      later(()=>{ if(on) cycle(); }, 6200);
    }
    function still(){ reset(); bi = -1; pick(); prompt.textContent = TXT; n.textContent = '+1'; [1,2,3,4,5,6,8,9].forEach(S); }
    return {
      play(){ if(on) return; on = true; if(R) still(); else cycle(); },
      pause(){ if(!on) return; on = false; clear(); }
    };
  }

  /* ---------------- Impressão 3D ---------------- */
  function MiniPrinter(canvas){
    const ctx = canvas.getContext('2d');
    const LH = 3, T_PRINT = 5600, T_DONE = 1600, T_OUT = 700, T_ALL = T_PRINT + T_DONE + T_OUT;
    let W = 0, H = 0, dpr = 1, raf = 0, on = false, t0 = 0, P = null, lastPhase = '', lastNow = 0, lastKind = 'r', sparks = [];
    const geo = ()=>{ const narrow = W < 380; return {narrow, cx: narrow ? W*.5 : Math.max(W*.6, 210), bedY: H - 30, top: 14}; };
    function size(){
      const r = canvas.getBoundingClientRect(); if(r.width < 10) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
      canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build(); return true;
    }
    /* a peça: a caverna (cinza) com o cérebro e o pedestal (verde), em pé, vista de frente */
    function build(){
      const g = geo(), ph = Math.max(60, Math.min(112, H - 80)), k = ph/84;
      const m = document.createElement('canvas'); m.width = Math.ceil(78*k); m.height = Math.ceil(ph);
      const c = m.getContext('2d'); c.scale(k, k);
      c.fillStyle = '#ff0000'; c.beginPath();
      [[2,84],[4,64],[10,54],[12,36],[22,24],[30,8],[48,10],[54,20],[64,24],[70,38],[72,54],[76,62],[77,84],[60,84],[59,60],[54,46],[40,37],[26,43],[20,55],[18,84]].forEach((p, i)=>i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      c.closePath(); c.fill();
      c.fillStyle = '#00ff00';
      c.beginPath(); c.ellipse(39, 79, 16, 4.5, 0, 0, Math.PI*2); c.fill(); c.fillRect(24, 79, 30, 5);
      c.beginPath(); c.ellipse(34, 61, 8.5, 10, 0, 0, Math.PI*2); c.ellipse(44, 61, 8.5, 10, 0, 0, Math.PI*2); c.fill();
      c.globalCompositeOperation = 'destination-out'; c.fillRect(38.3, 50, 1.4, 22); c.globalCompositeOperation = 'source-over';
      const d = c.getImageData(0, 0, m.width, m.height).data, layers = [];
      for(let y = m.height - LH; y >= 0; y -= LH){
        const sy = Math.min(m.height - 1, Math.round(y + LH/2)), segs = []; let cur = null, sx = 0;
        for(let x = 0; x <= m.width; x++){
          let kind = null;
          if(x < m.width){ const i = (sy*m.width + x)*4; if(d[i + 3] > 120) kind = d[i] > d[i + 1] ? 'r' : 'g'; }
          if(kind !== cur){ if(cur && x - sx > 1) segs.push([sx, x, cur]); cur = kind; sx = x; }
        }
        if(segs.length) layers.push({y, segs});
      }
      P = {w: m.width, h: m.height, x0: Math.round(g.cx - m.width/2), y0: g.bedY - m.height, layers, N: layers.length};
    }
    function pal(){
      const light = document.documentElement.dataset.skin === 'light';
      return {acc: C.cssVar('--accent'), strong: C.cssVar('--accent-strong'), line: C.cssVar('--line'), lineS: C.cssVar('--line-strong'), muted: C.cssVar('--muted'), text: C.cssVar('--text'),
        rock: light ? ['#5E6870', '#4A535C', '#7A848C'] : ['#9AA3AA', '#7E878F', '#C9D0D5'], white: light ? '#C9CED3' : '#ECEFF1', gold: '#E2BE62'};
    }
    function rr(x, y, w, h, r){ ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
    function segColor(k, kind, i, fresh){ if(kind === 'g') return fresh ? k.strong : (i % 2 ? k.acc : k.strong); return fresh ? k.rock[2] : k.rock[i % 2]; }
    function draw(t, now){
      if(!P) return;
      const k = pal(), g = geo(), dt = Math.min(64, now - (lastNow || now)); lastNow = now;
      ctx.clearRect(0, 0, W, H);
      const bedW = Math.max(P.w + 76, 164), bx = g.cx - bedW/2, bedY = g.bedY;
      let phase = t < T_PRINT ? 'print' : t < T_PRINT + T_DONE ? 'done' : 'out';
      const p = phase === 'print' ? t/T_PRINT : 1;
      const lf = p*P.N, n = Math.min(P.N, Math.floor(lf)), frac = lf - n;
      const park = {x: bx + bedW - 8, y: g.top + 40};
      let hx, hy, kind = null, extruding = false;
      if(phase === 'print' && n < P.N){
        const L = P.layers[n], a = L.segs[0][0], b = L.segs[L.segs.length - 1][1], dir = n % 2 ? -1 : 1;
        const sx = dir > 0 ? a + (b - a)*frac : b - (b - a)*frac;
        hx = P.x0 + sx; hy = P.y0 + L.y;
        const sg = L.segs.find(s=>sx >= s[0] && sx <= s[1]); if(sg){ kind = sg[2]; extruding = true; lastKind = kind; }
      } else if(phase === 'done'){
        const u = ease(Math.min(1, (t - T_PRINT)/550)); hx = lerp(P.x0 + P.w/2, park.x, u); hy = lerp(P.y0, park.y, u);
      } else {
        const v = ease((t - T_PRINT - T_DONE)/T_OUT); const L0 = P.layers[0];
        hx = lerp(park.x, P.x0 + L0.segs[0][0], v); hy = lerp(park.y, P.y0 + L0.y, v);
      }
      if(phase === 'done' && lastPhase !== 'done' && !R){
        for(let i = 0; i < 26; i++){ const a = -Math.PI/2 + (Math.random() - .5)*2.4, s = .06 + Math.random()*.12; sparks.push({x: P.x0 + P.w/2, y: P.y0 + P.h*.45, vx: Math.cos(a)*s, vy: Math.sin(a)*s, life: 1, c: [k.acc, k.strong, '#C8FF4D', '#FFFFFF'][i % 4]}); }
      }
      lastPhase = phase;

      /* mesa com pontinhos */
      ctx.fillStyle = k.line;
      for(let x = bx + 8; x < bx + bedW - 4; x += 12) for(let y = g.top + 30; y < bedY - 4; y += 12){ ctx.globalAlpha = .35; ctx.fillRect(x, y, 1.5, 1.5); }
      ctx.globalAlpha = 1;

      /* AMS lite: quatro carretéis, o ativo gira e brilha */
      const spools = [k.rock[0], k.acc, k.white, k.gold], act = lastKind === 'g' ? 1 : 0;
      let sxA = 0, syA = 0;
      if(!g.narrow){
        const ax = 16, ay = 22, gap = 27;
        ctx.fillStyle = k.line; rr(ax - 6, ay + 14, gap*4 + 4, 7, 3); ctx.fill();
        ctx.fillRect(ax + gap*2 - 4, ay + 20, 4, bedY - ay - 12);
        spools.forEach((cc, i)=>{
          const x = ax + 8 + i*gap, y = ay, on = i === act;
          if(on){ ctx.save(); ctx.shadowColor = cc; ctx.shadowBlur = 14; }
          ctx.fillStyle = cc; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI*2); ctx.fill();
          if(on) ctx.restore();
          ctx.fillStyle = k.line; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = k.line; ctx.lineWidth = 1.5; const ang = on && extruding ? now/160 : i;
          ctx.beginPath(); for(let s = 0; s < 3; s++){ const a = ang + s*2.094; ctx.moveTo(x + Math.cos(a)*4, y + Math.sin(a)*4); ctx.lineTo(x + Math.cos(a)*9, y + Math.sin(a)*9); } ctx.stroke();
          if(on){ sxA = x; syA = y - 11; }
        });
        /* tubo até o cabeçote */
        ctx.lineWidth = 2; ctx.strokeStyle = k.lineS; ctx.beginPath(); ctx.moveTo(sxA, syA); ctx.bezierCurveTo(sxA, 2, hx, 2, hx, hy - 36); ctx.stroke();
        if(extruding){ ctx.save(); ctx.strokeStyle = spools[act]; ctx.setLineDash([4, 10]); ctx.lineDashOffset = -now/25; ctx.shadowColor = spools[act]; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(sxA, syA); ctx.bezierCurveTo(sxA, 2, hx, 2, hx, hy - 36); ctx.stroke(); ctx.restore(); }
      }

      /* estrutura: colunas, base e mesa */
      ctx.fillStyle = k.lineS;
      ctx.fillRect(bx - 10, g.top, 6, bedY - g.top + 10); ctx.fillRect(bx + bedW + 4, g.top, 6, bedY - g.top + 10);
      ctx.fillStyle = k.line; rr(bx - 18, bedY + 10, bedW + 36, 8, 3); ctx.fill();
      ctx.fillStyle = k.lineS; rr(bx, bedY, bedW, 6, 2); ctx.fill();
      ctx.fillStyle = k.acc; ctx.globalAlpha = .35; ctx.fillRect(bx + 6, bedY + 1, bedW - 12, 1); ctx.globalAlpha = 1;

      /* a peça, camada por camada */
      const out = phase === 'out' ? ease((t - T_PRINT - T_DONE)/T_OUT) : 0;
      ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(0, -out*14);
      const done = phase === 'print' ? n : P.N;
      for(let i = 0; i < done; i++){
        const L = P.layers[i];
        for(const [a, b, kk] of L.segs){ ctx.fillStyle = segColor(k, kk, i, false); ctx.fillRect(P.x0 + a, P.y0 + L.y + .5, b - a, LH - .8); }
      }
      if(phase === 'print' && n < P.N){
        const L = P.layers[n], dir = n % 2 ? -1 : 1, sx = hx - P.x0;
        for(const [a, b, kk] of L.segs){
          const s0 = dir > 0 ? a : Math.max(a, sx), s1 = dir > 0 ? Math.min(b, sx) : b;
          if(s1 > s0){ ctx.fillStyle = segColor(k, kk, n, true); ctx.fillRect(P.x0 + s0, P.y0 + L.y + .5, s1 - s0, LH - .8); }
        }
      }
      if(phase !== 'print'){
        const pulse = phase === 'done' ? .5 + .5*Math.sin((t - T_PRINT)/90) : 0;
        ctx.save(); ctx.shadowColor = k.acc; ctx.shadowBlur = 10 + pulse*16;
        P.layers.forEach((L, i)=>{ for(const [a, b, kk] of L.segs) if(kk === 'g'){ ctx.fillStyle = segColor(k, kk, i, false); ctx.fillRect(P.x0 + a, P.y0 + L.y + .5, b - a, LH - .8); } });
        ctx.restore();
      }
      ctx.restore();

      /* pórtico e cabeçote */
      const gy = hy - 30;
      ctx.fillStyle = k.lineS; ctx.fillRect(bx - 10, gy, bedW + 20, 5);
      ctx.fillStyle = k.text; rr(hx - 12, gy - 8, 24, 22, 4); ctx.fill();
      ctx.fillStyle = extruding ? spools[act] : k.muted; ctx.beginPath(); ctx.arc(hx + 6, gy - 1, 2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = k.muted; ctx.beginPath(); ctx.moveTo(hx - 5, gy + 14); ctx.lineTo(hx + 5, gy + 14); ctx.lineTo(hx + 1.5, hy - 1); ctx.lineTo(hx - 1.5, hy - 1); ctx.closePath(); ctx.fill();
      if(extruding){
        const fc = kind === 'g' ? k.acc : k.rock[2];
        const rg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 12); rg.addColorStop(0, fc); rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = .55; ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(hx, hy, 12, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1;
      }

      /* faíscas quando termina */
      if(sparks.length){
        sparks.forEach(s=>{ s.x += s.vx*dt; s.y += s.vy*dt; s.vy += .00022*dt; s.life -= dt/1100; });
        sparks = sparks.filter(s=>s.life > 0);
        sparks.forEach(s=>{ ctx.globalAlpha = Math.max(0, s.life); ctx.fillStyle = s.c; ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); });
        ctx.globalAlpha = 1;
      }

      /* painel */
      ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace'; ctx.textBaseline = 'top';
      if(phase === 'print'){
        ctx.fillStyle = k.muted; ctx.textAlign = 'right';
        ctx.fillText('camada ' + Math.min(n + 1, P.N) + '/' + P.N + '  ' + Math.round(p*100) + '%', W - 12, 12);
        if(!g.narrow){ ctx.textAlign = 'left'; ctx.fillText(lastKind === 'g' ? 'PLA verde' : 'PLA cinza', 12, 44); }
      } else {
        ctx.fillStyle = k.acc; ctx.textAlign = 'left'; ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText('✓ PEÇA PRONTA', 12, g.narrow ? 12 : 44);
      }
      ctx.textAlign = 'left';
    }
    function frame(now){ if(!t0) t0 = now; draw((now - t0) % T_ALL, now); raf = requestAnimationFrame(frame); }
    function still(){ if(!P && !size()) return; lastKind = 'g'; draw(T_PRINT + T_DONE - 1, performance.now()); }
    if(window.ResizeObserver) new ResizeObserver(()=>{ if(size() && (R || !on)) still(); }).observe(canvas);
    C.onSkin.push(()=>{ if(R || !on) still(); });
    return {
      play(){ if(on) return; if(!P && !size()) return; on = true; if(R){ still(); return; } t0 = 0; lastNow = 0; sparks = []; raf = requestAnimationFrame(frame); },
      pause(){ if(!on) return; on = false; cancelAnimationFrame(raf); raf = 0; }
    };
  }

  /* ---------------- Treinamento ---------------- */
  function MiniTrain(el){
    const rows = Array.from(el.querySelectorAll('.mt-list li')), bars = rows.map(r=>r.querySelector('b')), ems = rows.map(r=>r.querySelector('em')), time = $('.mt-time', el);
    const SEM = [40, 45, 40, 15], COM = [15, 20, 15, 10], MAX = 45;
    let timers = [], on = false, raf = 0;
    const later = (fn, ms)=>timers.push(setTimeout(fn, ms));
    const fmt = m=>Math.floor(m/60) + 'h' + String(Math.round(m % 60)).padStart(2, '0');
    const setBar = (i, w, d)=>{ bars[i].style.setProperty('--d', d + 'ms'); bars[i].style.setProperty('--w', w + '%'); };
    function count(to, ms){ cancelAnimationFrame(raf); const t0 = performance.now(); const step = now=>{ const p = Math.min(1, (now - t0)/ms); time.textContent = fmt(to*p); if(p < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
    function zero(d){ rows.forEach(r=>r.classList.remove('ok')); ems.forEach(e=>{ e.textContent = '0 min'; }); bars.forEach((b, i)=>setBar(i, 0, d)); time.textContent = '0h00'; }
    /* uma etapa depois da outra, como no trabalho de verdade */
    function phase(vals, total, ms){
      el.classList.add('run'); let acc = 0;
      vals.forEach((v, i)=>{
        const d = ms*v/total;
        later(()=>setBar(i, v/MAX*100, d), acc);
        later(()=>{ ems[i].textContent = v + ' min'; if(el.classList.contains('ai')) rows[i].classList.add('ok'); }, acc + d);
        acc += d;
      });
      count(total, ms); later(()=>el.classList.remove('run'), ms);
    }
    function reset(){ timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); el.classList.remove('ai', 'free', 'run'); zero(0); }
    function cycle(){
      reset();
      later(()=>phase(SEM, 140, 2800), 350);
      later(()=>{ el.classList.add('ai'); zero(250); }, 3750);
      later(()=>phase(COM, 60, 1200), 4250);
      later(()=>el.classList.add('free'), 5550);
      later(()=>{ if(on) cycle(); }, 8400);
    }
    function still(){ reset(); el.classList.add('ai', 'free'); COM.forEach((v, i)=>{ setBar(i, v/MAX*100, 0); ems[i].textContent = v + ' min'; rows[i].classList.add('ok'); }); time.textContent = '1h00'; }
    return {
      play(){ if(on) return; on = true; if(R) still(); else cycle(); },
      pause(){ if(!on) return; on = false; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); el.classList.remove('run'); }
    };
  }

  const site = $('#miniSite'), printer = $('#miniPrinter'), train = $('#miniTrain');
  if(site) lifecycle(site, MiniSite(site));
  if(printer && printer.getContext) lifecycle(printer, MiniPrinter(printer));
  if(train) lifecycle(train, MiniTrain(train));
})();
