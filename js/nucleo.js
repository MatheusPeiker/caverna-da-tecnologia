/* ================= núcleo compartilhado ================= */
(function(){
  const WA = '5547996370326';
  const views = {};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEFAULT_MSG = {
    inicio:'Oi, Matheus! Vim pelo seu portfólio.\nQuero falar sobre: site, impressão 3D ou treinamento em IA.',
    sistemas:'Oi, Matheus! Vi seus sites e sistemas e quero um projeto para o meu negócio.',
    'impressao-3d':'Oi, Matheus! Quero orçar uma peça em impressão 3D.',
    treinamento:'Oi, Matheus! Quero saber do treinamento em IA para a minha equipe.'
  };
  const FLOAT_LABEL = {
    inicio:'Falar com o Matheus',
    sistemas:'Quero um site assim',
    'impressao-3d':'Orçar minha peça',
    treinamento:'Treinar minha equipe'
  };
  const C = window.Caverna = {
    WA_NUMBER: WA,
    reduced,
    pending: {},
    current: null,
    wa(text){ return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text || DEFAULT_MSG.inicio); },
    setWaMessage(text, label){
      const a = document.getElementById('waFloat');
      a.href = C.wa(text);
      if(label){ document.getElementById('waFloatLabel').textContent = label; a.setAttribute('aria-label', label + ', no WhatsApp'); }
      document.getElementById('topWa').href = C.wa(text);
    },
    onView(name, hooks){ views[name] = Object.assign({inited:false}, views[name]||{}, hooks); if(C.current===name) enter(name); },
    go(name, data){ if(data) C.pending[name] = data; if(location.hash === '#'+name){ route(); } else { location.hash = name; } },
    take(name){ const d = C.pending[name]; delete C.pending[name]; return d; },
    toast(msg){ const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 2600); },
    brl(n, dec){ return n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:dec||0,minimumFractionDigits:dec||0}); },
    num(n){ return Math.round(n).toLocaleString('pt-BR'); },
    cssVar(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); },
    onSkin: [],
    bindWa(root){ (root||document).querySelectorAll('a[data-wa]').forEach(a=>{ a.href = C.wa(a.dataset.wa); }); },
    /* eventos entre os scripts (efeitos escutam o que as demos fazem) */
    _ev: {},
    on(name, fn){ (C._ev[name] = C._ev[name] || []).push(fn); },
    emit(name, data){ (C._ev[name] || []).forEach(fn=>{ try{ fn(data); }catch(e){ console.error(e); } }); },
    /* sons opcionais, gerados na hora (sem arquivo), desligados por padrão */
    sound: false,
    sfx(kind){
      if(!C.sound) return;
      try{
        const A = C._ac || (C._ac = new (window.AudioContext || window.webkitAudioContext)());
        if(A.state === 'suspended') A.resume();
        const t = A.currentTime, out = A.createGain(); out.gain.value = .9; out.connect(A.destination);
        const tone = (f, t0, d, type, vol)=>{ const o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t + t0); g.gain.setValueAtTime(0.0001, t + t0); g.gain.exponentialRampToValueAtTime(vol || .08, t + t0 + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + t0 + d); o.connect(g); g.connect(out); o.start(t + t0); o.stop(t + t0 + d + .02); };
        if(kind === 'tick') tone(1500, 0, .035, 'square', .025);
        else if(kind === 'plim'){ tone(988, 0, .16, 'sine', .09); tone(1480, .09, .22, 'sine', .07); }
        else if(kind === 'done'){ tone(660, 0, .12, 'triangle', .07); tone(880, .1, .12, 'triangle', .07); tone(1320, .2, .3, 'triangle', .07); }
        else if(kind === 'whoosh'){ const o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(900, t + .28); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.025, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g); g.connect(out); o.start(t); o.stop(t + .32); }
      }catch(e){}
    }
  };

  const ROUTES = ['inicio','sistemas','impressao-3d','treinamento'];
  function enter(name){
    const v = views[name]; const el = document.getElementById('view-'+name);
    if(!v || !el) return;
    if(!v.inited && v.init){ try{ v.init(el); }catch(e){ console.error(e); } v.inited = true; }
    if(v.enter){ try{ v.enter(el, C.take(name)); }catch(e){ console.error(e); } }
  }
  /* transição entre páginas: um círculo de luz abre a partir do ponto clicado */
  let lastClick = null;
  document.addEventListener('pointerdown', e=>{ lastClick = {x:e.clientX, y:e.clientY, t:Date.now()}; }, true);
  function route(){
    let name = (location.hash||'').slice(1);
    if(!ROUTES.includes(name)) name = 'inicio';
    const swap = C.current && C.current !== name;
    if(swap && document.startViewTransition && !reduced){
      const p = (lastClick && Date.now() - lastClick.t < 1200) ? lastClick : {x: innerWidth/2, y: 0};
      document.documentElement.style.setProperty('--vt-x', Math.round(p.x)+'px');
      document.documentElement.style.setProperty('--vt-y', Math.round(p.y)+'px');
      C.sfx('whoosh');
      try{ document.startViewTransition(()=>apply(name)); return; }catch(e){}
    }
    apply(name);
  }
  function apply(name){
    if(C.current && C.current !== name && views[C.current] && views[C.current].leave){ try{ views[C.current].leave(); }catch(e){} }
    document.querySelectorAll('.view').forEach(v=>v.classList.toggle('is-active', v.dataset.view===name));
    document.querySelectorAll('[data-nav]').forEach(a=>{ if(a.dataset.nav===name) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
    const changed = C.current !== name;
    C.current = name;
    C.setWaMessage(DEFAULT_MSG[name], FLOAT_LABEL[name]);
    if(changed) window.scrollTo({top:0, behavior:'auto'});
    const act = document.querySelector('.nav a[aria-current="page"]');
    if(act && act.parentElement.scrollWidth > act.parentElement.clientWidth){ const n = act.parentElement; n.scrollTo({left: act.offsetLeft - (n.clientWidth - act.offsetWidth)/2, behavior: C.reduced?'auto':'smooth'}); }
    watchInlineWa(name);
    enter(name);
    C.emit('view', name);
  }
  window.addEventListener('hashchange', route);
  document.getElementById('skipLink').addEventListener('click', e=>{
    e.preventDefault();
    const v = document.querySelector('.view.is-active'); const h = v && v.querySelector('h1');
    if(h){ h.setAttribute('tabindex','-1'); h.focus(); h.scrollIntoView({block:'center'}); }
  });
  /* esconde o botão flutuante quando um botão de WhatsApp da página já está na tela */
  let io = null, mo = null; const seen = new Set();
  function watchInlineWa(name){
    const fl = document.getElementById('waFloat');
    if(!('IntersectionObserver' in window)) return;
    if(io) io.disconnect(); seen.clear(); fl.classList.remove('is-hidden');
    io = new IntersectionObserver(es=>{
      es.forEach(e=>{ if(e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      fl.classList.toggle('is-hidden', seen.size>0);
    }, {threshold:0.6});
    const v = document.getElementById('view-'+name);
    const scan = ()=>{ if(v) v.querySelectorAll('a.btn-wa, a[href*="wa.me"].btn, .btn-wa').forEach(a=>io.observe(a)); };
    scan();
    if(mo) mo.disconnect();
    if(v && 'MutationObserver' in window){ mo = new MutationObserver(()=>{ clearTimeout(mo._t); mo._t = setTimeout(scan, 120); }); mo.observe(v, {childList:true, subtree:true}); }
  }

  /* tema */
  const root = document.documentElement;
  const toggle = document.getElementById('skinToggle');
  function applySkin(s){
    root.dataset.skin = s;
    toggle.setAttribute('aria-label', s==='dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
    C.onSkin.forEach(fn=>{ try{ fn(s); }catch(e){} });
  }
  let saved = null; try{ saved = localStorage.getItem('caverna-skin'); }catch(e){}
  applySkin(saved==='light' ? 'light' : 'dark');
  toggle.addEventListener('click', ()=>{
    const s = root.dataset.skin==='dark' ? 'light' : 'dark';
    applySkin(s); try{ localStorage.setItem('caverna-skin', s); }catch(e){}
  });

  C.bindWa();
  document.addEventListener('DOMContentLoaded', ()=>{ C.bindWa(); route(); });
  if(document.readyState !== 'loading') setTimeout(route, 0);
})();
