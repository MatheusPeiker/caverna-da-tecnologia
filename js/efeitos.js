/* ================= Caverna da Tech: animações e interatividade =================
   Tudo aqui é enfeite: se este arquivo falhar, o site continua funcionando.
   Quem pede "reduzir movimento" no sistema recebe a versão parada. */
(function(){
  const C = window.Caverna; if(!C) return;
  const R = C.reduced;
  const root = document.documentElement;
  const $ = (s, r)=>(r || document).querySelector(s);
  const $$ = (s, r)=>Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b)=>Math.max(a, Math.min(b, v));
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- faíscas ---------- */
  const SPARK = ['#2BDC74','#74F5A8','#C8FF4D','#FFFFFF'];
  function burst(x, y, n, spread){
    if(R || !document.body.animate) return;
    n = n || 22; spread = spread || 120;
    for(let i = 0; i < n; i++){
      const p = document.createElement('i'); p.className = 'spark-p'; p.style.setProperty('--c', SPARK[i % SPARK.length]);
      document.body.appendChild(p);
      const a = Math.random()*Math.PI*2, d = spread*(.35 + Math.random()*.85), s = .6 + Math.random()*1.1;
      const dx = Math.cos(a)*d, dy = Math.sin(a)*d - spread*.35;
      const an = p.animate([
        {transform:`translate(${x}px,${y}px) scale(${s})`, opacity:1},
        {transform:`translate(${x+dx}px,${y+dy+spread*.55}px) scale(0) rotate(${Math.round(Math.random()*360)}deg)`, opacity:0}
      ], {duration:700 + Math.random()*600, easing:'cubic-bezier(.2,.7,.3,1)'});
      an.onfinish = ()=>p.remove();
    }
  }
  C.burst = burst;

  /* ---------- abertura: o vídeo da logo; se não tocar, o cérebro acende e voa para o topo ---------- */
  let introOk; C.introDone = new Promise(r=>{ introOk = r; });
  if(root.classList.contains('intro')) intro(); else introOk();
  function intro(){
    const ov = document.createElement('div'); ov.className = 'intro-ov'; ov.setAttribute('aria-hidden', 'true');
    const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'intro-skip'; skip.textContent = 'Pular abertura';
    document.body.append(ov, skip);
    let ended = false, started = false, plan = false; const timers = [];
    function end(){
      if(ended) return; ended = true; timers.forEach(clearTimeout);
      root.classList.remove('intro', 'intro-fly'); ov.remove(); skip.remove();
      try{ sessionStorage.setItem('ct-intro', '1'); }catch(e){}
      introOk();
    }
    skip.addEventListener('click', end);
    timers.push(setTimeout(end, 8000)); /* nunca prende a pessoa */

    /* 1) o vídeo */
    const v = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.poster = 'video/abertura-capa.jpg'; v.className = 'intro-vid';
    v.src = 'video/abertura.mp4';
    ov.appendChild(v);
    const reveal = ()=>{ if(ended) return; root.classList.remove('intro'); ov.classList.add('out'); v.classList.add('out'); timers.push(setTimeout(end, 650)); };
    v.addEventListener('playing', ()=>{ started = true; });
    v.addEventListener('timeupdate', ()=>{ if(v.duration && v.currentTime > v.duration - .45) reveal(); });
    v.addEventListener('ended', reveal);
    v.addEventListener('error', fallback);
    try{ const p = v.play(); if(p && p.catch) p.catch(fallback); }catch(e){ fallback(); }
    timers.push(setTimeout(()=>{ if(!started) fallback(); }, 1600));

    /* 2) reserva: a imagem acende como neon e voa para o lugar dela no topo */
    function fallback(){
      if(started || plan || ended) return; plan = true;
      v.remove();
      const img = new Image(); img.alt = ''; img.src = 'img/simbolo.webp'; ov.appendChild(img);
      const go = ()=>{
        img.classList.add('on');
        timers.push(setTimeout(()=>{
          root.classList.add('intro-fly'); root.classList.remove('intro'); ov.classList.add('out');
          const tgt = $('#heroSym img');
          if(tgt && img.animate){
            const a = img.getBoundingClientRect(), b = tgt.getBoundingClientRect();
            if(b.width > 0 && a.width > 0){
              const k = b.width/a.width, dx = (b.left + b.width/2) - (a.left + a.width/2), dy = (b.top + b.height/2) - (a.top + a.height/2);
              img.animate([{transform:'none'}, {transform:`translate(${dx}px,${dy}px) scale(${k})`}], {duration:700, easing:'cubic-bezier(.65,0,.2,1)', fill:'forwards'}).finished.then(end, end);
              return;
            }
          }
          timers.push(setTimeout(end, 450));
        }, 1350));
      };
      if(img.complete && img.naturalWidth) go(); else { img.onload = go; img.onerror = end; }
    }
  }

  /* ---------- sons (botão no topo, desligado por padrão) ---------- */
  const snd = $('#sndToggle');
  if(snd){
    const setSnd = v=>{ C.sound = v; snd.setAttribute('aria-pressed', v ? 'true' : 'false'); snd.setAttribute('aria-label', v ? 'Desligar os sons do site' : 'Ligar os sons do site'); try{ localStorage.setItem('caverna-som', v ? '1' : '0'); }catch(e){} };
    let on = false; try{ on = localStorage.getItem('caverna-som') === '1'; }catch(e){}
    setSnd(on);
    snd.addEventListener('click', ()=>{ setSnd(!C.sound); if(C.sound) C.sfx('plim'); });
  }
  document.addEventListener('click', e=>{
    if(e.target.closest('a[href*="wa.me"]')) C.sfx('plim');
    else if(e.target.closest('.chip,.pj-tab,.nav a')) C.sfx('tick');
  });

  /* ---------- lanterna no cursor + calor perto da logo e dos botões finais ---------- */
  let mx = -999, my = -999;
  function heat(){
    const hs = $('#heroSym');
    if(hs && C.current === 'inicio'){ const r = hs.getBoundingClientRect(); const d = Math.hypot(mx - (r.left + r.width/2), my - (r.top + r.height/2)); hs.style.setProperty('--heat', clamp(1 - d/440, 0, 1).toFixed(3)); }
    $$('.view.is-active .final-cta').forEach(c=>{ const b = c.querySelector('.acts .btn'); if(!b) return; const r = b.getBoundingClientRect(); const d = Math.hypot(mx - (r.left + r.width/2), my - (r.top + r.height/2)); c.style.setProperty('--heat', clamp(1 - d/520, 0, 1).toFixed(3)); });
  }
  if(fine && !R){
    const ln = document.createElement('div'); ln.className = 'lantern'; ln.setAttribute('aria-hidden', 'true'); document.body.appendChild(ln);
    let raf = 0;
    addEventListener('pointermove', e=>{
      if(e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if(raf) return;
      raf = requestAnimationFrame(()=>{ raf = 0; ln.style.setProperty('--mx', mx + 'px'); ln.style.setProperty('--my', my + 'px'); ln.classList.add('on'); heat(); });
    }, {passive:true});
    document.documentElement.addEventListener('pointerleave', ()=>ln.classList.remove('on'));
  }

  /* ---------- conteúdo "impresso" ao rolar ---------- */
  const RV = '.sec-head,.step,.final-cta,.lrow,.orow,.offers-head,.cred-award,.pj-tabs,#view-impressao-3d .fact,#view-inicio .bench,#view-inicio .award,#view-inicio .stat,#view-inicio .ask';
  const rvEls = $$(RV), rvSet = new Set(rvEls);
  function revealed(el){ el.classList.remove('rv-in'); el.classList.add('rv-done'); el.style.removeProperty('--rv-d'); C.emit('reveal', el); }
  if(R || !('IntersectionObserver' in window)) rvEls.forEach(revealed);
  else {
    const io = new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      const sibs = Array.from(el.parentElement.children).filter(x=>rvSet.has(x) && !x.classList.contains('rv-done'));
      el.style.setProperty('--rv-d', Math.min(Math.max(0, sibs.indexOf(el)), 6)*70 + 'ms');
      el.classList.add('rv-in');
      const fin = ev=>{ if(ev.target === el && ev.animationName === 'printIn'){ el.removeEventListener('animationend', fin); revealed(el); } };
      el.addEventListener('animationend', fin);
      setTimeout(()=>{ if(!el.classList.contains('rv-done')) revealed(el); }, 1800);
    }), {threshold:.12, rootMargin:'0px 0px -6% 0px'});
    rvEls.forEach(el=>io.observe(el));
  }

  /* ---------- números que contam ---------- */
  function countUp(el){
    const n = +el.dataset.count; if(!n || R) return;
    const suf = el.textContent.replace(/[\d.,\s]/g, ''), t0 = performance.now(), D = 1300;
    const step = now=>{ const p = Math.min(1, (now - t0)/D), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(n*e) + suf; if(p < 1) requestAnimationFrame(step); };
    el.textContent = '0' + suf; requestAnimationFrame(step);
  }
  C.on('reveal', el=>{ if(el.matches('[data-count]')) countUp(el); $$('[data-count]', el).forEach(countUp); });

  /* ---------- passos: o bico extruda a linha conforme a rolagem ---------- */
  $$('.steps .step').forEach(st=>{
    const f = document.createElement('i'); f.className = 'fil'; f.setAttribute('aria-hidden', 'true');
    const z = document.createElement('span'); z.className = 'noz'; z.setAttribute('aria-hidden', 'true'); z.appendChild(document.createElement('i'));
    st.append(f, z);
  });
  function stepsTick(){
    const vh = innerHeight;
    $$('.view.is-active .steps').forEach(list=>{
      const r = list.getBoundingClientRect(); if(r.bottom < -50 || r.top > vh + 50) return;
      const p = R ? 1 : clamp((vh*.88 - r.top)/(r.height + vh*.3), 0, 1);
      const items = $$('.step', list), n = items.length;
      items.forEach((st, i)=>{
        const f = clamp(p*n*1.05 - i, 0, 1);
        st.style.setProperty('--f', f.toFixed(3));
        st.style.setProperty('--nz', f > .01 && f < .99 ? '1' : '0');
        const lit = f >= .99; if(lit && !st.classList.contains('lit')) C.sfx('tick');
        st.classList.toggle('lit', lit);
      });
    });
  }

  /* ---------- botão flutuante: compacto enquanto rola, faísca de vez em quando ---------- */
  const wa = $('#waFloat'); let idleT = 0;
  function waTick(){
    if(!wa) return;
    wa.classList.add('compact'); clearTimeout(idleT);
    idleT = setTimeout(()=>{ if(scrollY > 420) wa.classList.remove('compact'); }, 900);
  }
  if(wa && !R) setInterval(()=>{ if(document.hidden || wa.classList.contains('is-hidden')) return; wa.classList.remove('ping'); void wa.offsetWidth; wa.classList.add('ping'); }, 11000);

  /* ---------- logo do topo brilha mais quando a rolagem é rápida ---------- */
  const brand = $('.top .brand'); let lastY = scrollY, lastT = performance.now(), boost = 0, decay = 0;
  function boostTick(){
    if(!brand || R) return;
    const now = performance.now(), v = Math.abs(scrollY - lastY)/Math.max(16, now - lastT);
    lastY = scrollY; lastT = now; boost = Math.max(boost, clamp(v/3, 0, 1));
    if(!decay){ const dec = ()=>{ boost *= .92; brand.style.setProperty('--boost', boost.toFixed(3)); if(boost > .02) decay = requestAnimationFrame(dec); else { boost = 0; brand.style.setProperty('--boost', '0'); decay = 0; } }; decay = requestAnimationFrame(dec); }
  }

  let sRaf = 0;
  addEventListener('scroll', ()=>{ if(sRaf) return; sRaf = requestAnimationFrame(()=>{ sRaf = 0; stepsTick(); waTick(); boostTick(); }); }, {passive:true});
  addEventListener('resize', stepsTick);
  if(wa) wa.classList.add('compact');

  /* ---------- easter egg: 5 cliques na logo ---------- */
  if(brand){
    let clicks = [];
    brand.addEventListener('click', ()=>{
      const now = Date.now(); clicks = clicks.filter(t=>now - t < 2500); clicks.push(now);
      if(clicks.length < 5) return;
      clicks = [];
      const r = brand.querySelector('.brand-sym').getBoundingClientRect();
      burst(r.left + r.width/2, r.top + r.height/2, 64, 230);
      root.classList.add('overdrive'); C.sfx('done'); C.toast('Você achou a caverna secreta.');
      setTimeout(()=>root.classList.remove('overdrive'), 2600);
    });
  }

  /* ---------- chamadas finais: a logo acende com o mouse chegando no botão ---------- */
  $$('.final-cta').forEach(c=>{
    const acts = c.querySelector('.acts'); if(!acts) return;
    const o = new Image(); o.src = 'img/simbolo-128.webp'; o.alt = ''; o.width = 128; o.height = 89; o.className = 'cta-orb'; o.setAttribute('aria-hidden', 'true'); o.loading = 'lazy';
    acts.prepend(o);
    $$('.btn', acts).forEach(b=>b.addEventListener('click', ()=>{ const r = b.getBoundingClientRect(); burst(r.left + r.width/2, r.top + r.height/2, 26, 140); }));
  });
  if(!fine && 'IntersectionObserver' in window){
    const io = new IntersectionObserver(es=>es.forEach(e=>e.target.style.setProperty('--heat', e.isIntersecting ? '.85' : '0')), {threshold:.5});
    $$('.final-cta').forEach(c=>io.observe(c));
    const hs = $('#heroSym'); if(hs) hs.style.setProperty('--heat', '.35');
  }

  /* ---------- início: cards inclinam e refletem a luz ---------- */
  if(fine && !R) $$('#view-inicio .bench').forEach(b=>{
    b.addEventListener('pointermove', e=>{
      const r = b.getBoundingClientRect(), x = (e.clientX - r.left)/r.width, y = (e.clientY - r.top)/r.height;
      b.classList.add('tilting');
      b.style.setProperty('--ry', ((x - .5)*7).toFixed(2) + 'deg'); b.style.setProperty('--rx', ((.5 - y)*6).toFixed(2) + 'deg');
      b.style.setProperty('--lx', (x*100).toFixed(1) + '%'); b.style.setProperty('--ly', (y*100).toFixed(1) + '%');
    });
    b.addEventListener('pointerleave', ()=>{ b.classList.remove('tilting'); b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); });
  });

  /* ---------- sites e sistemas ---------- */
  function compile(h){
    if(!h || R) return;
    const html = h.innerHTML, txt = h.textContent.replace(/\s+/g, ' ').trim(), code = '<h1>' + txt + '</h1>';
    h.style.minHeight = h.offsetHeight + 'px'; h.setAttribute('aria-label', txt);
    h.innerHTML = '<span class="code-type" aria-hidden="true"></span>';
    const sp = h.firstChild; let i = 0;
    const t = setInterval(()=>{
      i += 3; sp.textContent = code.slice(0, i);
      if(i < code.length) return;
      clearInterval(t);
      setTimeout(()=>{ h.innerHTML = html; h.removeAttribute('aria-label'); h.style.minHeight = ''; h.classList.add('just-compiled'); h.addEventListener('animationend', ()=>h.classList.remove('just-compiled'), {once:true}); C.sfx('tick'); }, 160);
    }, 16);
  }
  C.on('sb:color', hex=>{
    if(R) return; const vp = $('#sbViewport'); if(!vp) return;
    const ink = document.createElement('div'); ink.className = 'ink'; ink.style.setProperty('--ink', hex); vp.appendChild(ink);
    setTimeout(()=>ink.remove(), 900);
  });
  const touched = new Set(); let celebrated = false;
  C.on('sb:touch', k=>{
    touched.add(k);
    if(celebrated || !['name','seg','color','goal'].every(x=>touched.has(x))) return;
    celebrated = true;
    const vp = $('#sbViewport'), btn = $('#sbWa');
    if(vp){ const r = vp.getBoundingClientRect(); burst(r.left + r.width/2, r.top + Math.min(r.height, innerHeight)/3, 44, 200); }
    if(btn) btn.classList.add('ready');
    C.sfx('done'); C.toast('Sua prévia está pronta. Gostou? Me chama.');
  });
  const tabs = $('#pjTabs');
  if(tabs){
    const ind = document.createElement('span'); ind.className = 'pj-ind'; ind.setAttribute('aria-hidden', 'true'); tabs.appendChild(ind);
    const place = t=>{ t = (t && t.nodeType === 1) ? t : tabs.querySelector('[aria-selected="true"]'); if(!t || !t.offsetWidth) return; ind.style.left = (t.offsetLeft + 14) + 'px'; ind.style.width = (t.offsetWidth - 28) + 'px'; ind.style.top = (t.offsetTop + t.offsetHeight - 3) + 'px'; };
    C.on('pj:tab', place); C.on('view', n=>{ if(n === 'sistemas') requestAnimationFrame(()=>place()); });
    addEventListener('resize', ()=>place());
  }
  const BOT = '<svg viewBox="0 0 13 13" shape-rendering="crispEdges"><g fill="var(--accent)"><rect x="6" y="0" width="1" height="1"/><rect x="3" y="1" width="7" height="5"/><rect x="2" y="7" width="9" height="4"/><rect x="3" y="11" width="2" height="2"/><rect x="8" y="11" width="2" height="2"/><rect x="0" y="8" width="2" height="1"/><rect x="11" y="8" width="2" height="1"/></g><g fill="#02140A"><rect x="4" y="3" width="2" height="1"/><rect x="7" y="3" width="2" height="1"/><rect x="5" y="8" width="3" height="1"/></g></svg>';
  let bot = null;
  const botEl = ()=>{ if(bot) return bot; const sc = $('#view-sistemas .au-scroll'); if(!sc) return null; bot = document.createElement('span'); bot.className = 'au-bot'; bot.setAttribute('aria-hidden', 'true'); bot.innerHTML = BOT; sc.appendChild(bot); return bot; };
  const botY = row=>{ const sc = row.closest('.au-scroll'); return row.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop + row.offsetHeight/2 - 13; };
  C.on('au:start', ()=>{ const b = botEl(); if(b) b.classList.add('on'); });
  C.on('au:scan', row=>{ const b = botEl(); if(!b) return; b.classList.add('on'); b.style.transform = `translateY(${botY(row)}px)`; });
  C.on('au:late', row=>{ const b = botEl(); if(!b || R || !b.animate) return; const y = botY(row); b.animate([{transform:`translateY(${y}px)`},{transform:`translateY(${y - 9}px) rotate(-12deg)`},{transform:`translateY(${y}px)`}], {duration:320, easing:'ease-out'}); });
  C.on('au:done', ()=>{ const b = botEl(); if(!b) return; setTimeout(()=>b.classList.remove('on'), 1400); });
  const tl = $('#view-sistemas .stk-tools');
  if(tl){
    const m = tl.textContent.trim().match(/^(.*?:)\s*(.*?)\.?$/);
    if(m){
      const tools = m[2].split(/,\s*|\s+e\s+/).filter(Boolean);
      tl.textContent = m[1] + ' ';
      const box = document.createElement('span'); box.style.display = 'block';
      tools.forEach(t=>{ const c = document.createElement('span'); c.className = 'tool-chip'; c.textContent = t; box.appendChild(c); });
      tl.appendChild(box);
      const show = ()=>$$('.tool-chip', tl).forEach((c, i)=>setTimeout(()=>c.classList.add('in'), R ? 0 : i*110));
      if('IntersectionObserver' in window){ const io = new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ io.disconnect(); show(); } }, {threshold:.4}); io.observe(tl); } else show();
    }
  }

  /* ---------- impressão 3D ---------- */
  const p3s = $('#p3Status');
  if(p3s && 'MutationObserver' in window){
    let busy = false;
    new MutationObserver(()=>{
      if(/^Peça pronta/.test(p3s.textContent)){
        if(!busy) return; busy = false;
        const st = $('#p3Stage'); st.classList.remove('p3-done'); void st.offsetWidth; st.classList.add('p3-done');
        const r = st.getBoundingClientRect(); burst(r.left + r.width*.5, r.top + r.height*.55, 34, 170); C.sfx('done');
      } else busy = true;
    }).observe(p3s, {childList:true, characterData:true, subtree:true});
  }
  const VIZ = [
    '<div class="fv-cube"><i></i><i></i><i></i><i></i><i></i><i></i></div>',
    '<div class="fv-bars">' + ['#2BDC74','#ECEFF1','#E2BE62','#FF7A6B'].map((c, k)=>'<i style="--c:' + c + ';--k:' + k + '"></i>').join('') + '</div>',
    '<div class="fv-spools"><i style="--c:#2BDC74"></i><i style="--c:#9BA6A1"></i></div>',
    '<div class="fv-layers">' + Array.from({length:8}, (_, i)=>'<i' + (i === 5 ? ' class="hot"' : '') + '></i>').join('') + '</div>'
  ];
  $$('#view-impressao-3d .fact').forEach((f, i)=>{ if(!VIZ[i]) return; const d = document.createElement('div'); d.className = 'fviz'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = VIZ[i]; f.prepend(d); });

  /* ---------- treinamento ---------- */
  const side = $('#view-treinamento .t-hero-side');
  if(side){
    const ticks = Array.from({length:12}, (_, i)=>{ const a = i*Math.PI/6, x1 = 28 + Math.sin(a)*21, y1 = 28 - Math.cos(a)*21, x2 = 28 + Math.sin(a)*24, y2 = 28 - Math.cos(a)*24; return '<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="var(--muted)" stroke-width="1.6"/>'; }).join('');
    const d = document.createElement('div'); d.className = 't-clock';
    d.innerHTML = '<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" fill="none" stroke="var(--line-strong)" stroke-width="2"/>' + ticks + '<line class="hand2" x1="28" y1="28" x2="28" y2="15" stroke="var(--text)" stroke-width="2.6" stroke-linecap="round"/><line class="hand" x1="28" y1="28" x2="28" y2="8" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/><circle cx="28" cy="28" r="2.8" fill="var(--accent)"/></svg><span>O ponteiro anda para trás: são as horas que voltam para a equipe.</span>';
    side.prepend(d);
  }
  const big = $('#t-o-h');
  if(big && 'MutationObserver' in window){
    const num = ()=>+(big.textContent.replace(/\D/g, '')) || 0;
    let prev = num(), rt = 0;
    new MutationObserver(()=>{
      const v = num();
      big.classList.add('rolling'); clearTimeout(rt); rt = setTimeout(()=>big.classList.remove('rolling'), 140);
      big.classList.toggle('hot', v >= 100);
      if(prev < 100 && v >= 100 && C.current === 'treinamento'){ const r = big.getBoundingClientRect(); if(r.top < innerHeight && r.bottom > 0){ burst(r.left + r.width/2, r.top + r.height/2, 28, 150); C.sfx('plim'); } }
      prev = v;
    }).observe(big, {childList:true, characterData:true, subtree:true});
  }
  const EX = [
    ['Responda a cliente que pediu desconto: educado, firme, em 3 linhas.', 'Oi, Carla! Obrigado por voltar a falar com a gente. Neste pedido não consigo baixar o preço, mas consigo incluir o frete. Fechamos assim?'],
    ['Na exportação de vendas, quais 3 produtos mais caíram de outubro para novembro?', '1. Kit Escritório: −32%\n2. Cadeira Flex: −18%\n3. Mesa Duo: −11%\nQuer que eu monte o gráfico para o relatório?'],
    ['Roteiro de vídeo de 15 segundos para a promoção de Natal da loja.', 'Cena 1 (0 a 4 s): a vitrine acende.\nCena 2 (4 a 10 s): três produtos com o preço na tela.\nCena 3 (10 a 15 s): "Só até dia 24. Chama no WhatsApp."'],
    ['Toda segunda às 8h, pegue as vendas da planilha e mande um resumo para o gerente.', 'Fluxo pronto: planilha → resumo com os 5 números principais → mensagem para o gerente. Roda toda segunda às 8h.'],
    ['Pelo contrato anexado, qual é o prazo para cancelar sem multa?', '30 dias de aviso prévio, por escrito (cláusula 9.2, página 4).']
  ];
  function play(box, ex){
    const q = box.querySelector('.q'), a = box.querySelector('.a'), full = '› ' + ex[0];
    a.classList.remove('in'); a.textContent = ex[1];
    if(R){ q.textContent = full; a.classList.add('in'); return; }
    let i = 0; q.textContent = '';
    const t = setInterval(()=>{ i += 2; q.textContent = full.slice(0, i); if(i >= full.length){ clearInterval(t); setTimeout(()=>{ a.classList.add('in'); C.sfx('plim'); }, 350); } }, 18);
  }
  $$('#view-treinamento .lrow').forEach((row, i)=>{
    const ex = EX[i], mid = row.children[1]; if(!ex || !mid) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lx-btn'; b.textContent = 'Ver um exemplo'; b.setAttribute('aria-expanded', 'false');
    const box = document.createElement('div'); box.className = 'lx'; box.id = 'lx' + i; box.hidden = true;
    box.innerHTML = '<span class="tag-ex">Exemplo do tipo de pedido que a equipe aprende a fazer</span><p class="q"></p><p class="a"></p>';
    b.setAttribute('aria-controls', box.id);
    mid.appendChild(b); row.appendChild(box);
    b.addEventListener('click', ()=>{ const open = box.hidden; box.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = open ? 'Fechar exemplo' : 'Ver um exemplo'; if(open) play(box, ex); });
  });

  /* ---------- ao trocar de página ---------- */
  let compiled = false;
  C.on('view', name=>{
    if(name === 'sistemas' && !compiled){ compiled = true; compile($('#h-sistemas')); }
    if(name === 'treinamento'){ const h = $('#h-treinamento'); if(h && !h.classList.contains('go')) setTimeout(()=>h.classList.add('go'), R ? 0 : 450); }
    requestAnimationFrame(stepsTick);
  });
})();
