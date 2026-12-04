/* ================= INÍCIO ================= */
(function(){
  const C = window.Caverna;
  let raf = null, printerRaf = null, codeTimer = null;

  /* ---- nome impresso em camadas ---- */
  function NamePrinter(stage, canvas){
    const ctx = canvas.getContext('2d');
    let baselines=[], lastBase=0;
    let W=0,H=0,dpr=1, mask=null, layers=[], total=0, printed=0, startT=0, mouse={x:-999,y:-999,active:false}, done=false;
    let LAYER = 6; // altura de cada camada, ajustada ao tamanho do nome
    function measure(){
      const r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio||1, 2);
      W = Math.max(280, r.width); H = Math.max(180, r.height);
      canvas.width = W*dpr; canvas.height = H*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      buildMask();
    }
    function buildMask(){
      const m = document.createElement('canvas'); m.width = Math.ceil(W); m.height = Math.ceil(H);
      const mc = m.getContext('2d');
      mc.fillStyle = '#000'; mc.textBaseline = 'alphabetic';
      const lines = (W/H > 2.4) ? ['CAVERNA DA TECH'] : ['CAVERNA','DA TECH'];
      let size = H*(lines.length===1 ? 0.78 : 0.56);
      mc.font = `900 ${size}px "Big Shoulders Display", Impact, sans-serif`;
      const wMax = Math.max(...lines.map(l=>mc.measureText(l).width));
      size = Math.min(size, size * (W*0.985)/wMax);
      mc.font = `900 ${size}px "Big Shoulders Display", Impact, sans-serif`;
      const cap = size*0.74;              // altura das maiúsculas
      LAYER = Math.max(4, Math.min(7, Math.round(cap/22)));
      const lh = cap + LAYER*3;           // entrelinha justa, múltipla de camada
      const blockH = cap + lh*(lines.length-1);
      let base0 = Math.round(((H - blockH)/2 + cap)/LAYER)*LAYER;
      baselines = [];
      lines.forEach((l,i)=>{
        const bl = base0 + i*lh; baselines.push(bl);
        mc.save(); mc.beginPath(); mc.rect(0, bl - cap - LAYER, m.width, cap + LAYER); mc.clip();
        mc.fillText(l, 0, bl); mc.restore();
      });
      lastBase = baselines[baselines.length-1];
      const data = mc.getImageData(0,0,m.width,m.height).data;
      // para cada camada (linha horizontal), guarda segmentos preenchidos
      layers = [];
      for(let y = lastBase - LAYER; y >= 0; y -= LAYER){
        const sy = Math.min(m.height-1, Math.round(y + LAYER/2));
        const segs = []; let inSeg = false, sx = 0;
        for(let x=0;x<m.width;x++){
          const a = data[(sy*m.width + x)*4 + 3] > 120;
          if(a && !inSeg){ inSeg=true; sx=x; }
          if(!a && inSeg){ inSeg=false; if(x-sx>1) segs.push([sx,x]); }
        }
        if(inSeg) segs.push([sx,m.width]);
        if(segs.length) layers.push({y, segs});
      }
      total = layers.length;
      document.getElementById('pmTotal').textContent = total;
      mask = m;
    }
    function colors(){ return {acc:C.cssVar('--accent'), strong:C.cssVar('--accent-strong'), line:C.cssVar('--line'), muted:C.cssVar('--muted'), text:C.cssVar('--text')}; }
    let col = colors();
    function draw(t){
      ctx.clearRect(0,0,W,H);
      // grade de mesa
      ctx.strokeStyle = col.line; ctx.globalAlpha = .45; ctx.lineWidth = 1;
      ctx.beginPath(); for(let x=0;x<W;x+=24){ ctx.moveTo(x+.5, H-1); ctx.lineTo(x+.5,H-6);} ctx.stroke(); ctx.globalAlpha = 1;
      const n = Math.floor(printed);
      for(let i=0;i<n && i<layers.length;i++){
        const L = layers[i];
        const shade = i%2 ? col.acc : col.strong;
        ctx.fillStyle = shade;
        for(const [a,b] of L.segs){
          let dy = 0, dx = 0;
          if(mouse.active){
            const cx=(a+b)/2, d = Math.hypot((mouse.x - cx)*0.25, mouse.y - L.y);
            if(d < 90){ const f = (1 - d/90); dy = Math.sin(t/120 + i*.7)*f*5; dx = (mouse.x - cx) * f * 0.05; }
          }
          roundRect(a+dx, L.y+dy+.6, b-a, LAYER-1.4, 2.4);
        }
      }
      // camada atual sendo depositada + bico
      if(n < layers.length){
        const L = layers[n]; const frac = printed - n;
        const minX = L.segs[0][0], maxX = L.segs[L.segs.length-1][1];
        const hx = minX + (maxX-minX)*frac;
        ctx.fillStyle = col.acc;
        for(const [a,b] of L.segs){ if(a < hx){ roundRect(a, L.y+.6, Math.min(b,hx)-a, LAYER-1.4, 2.4); } }
        nozzle(hx, L.y);
      } else if(!done){ done = true; }
      document.getElementById('pmLayer').textContent = Math.min(n, total);
    }
    function roundRect(x,y,w,h,r){ if(w<=0) return; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x,y,w,h,Math.min(r,w/2)); else ctx.rect(x,y,w,h); ctx.fill(); }
    function nozzle(x,y){
      ctx.save();
      ctx.fillStyle = col.text;
      ctx.beginPath(); ctx.moveTo(x-7,y-16); ctx.lineTo(x+7,y-16); ctx.lineTo(x+2,y-3); ctx.lineTo(x-2,y-3); ctx.closePath(); ctx.fill();
      ctx.fillRect(x-16,y-40,32,24);
      ctx.fillStyle = col.acc; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(x, y+2, 3.2, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = .25; ctx.beginPath(); ctx.arc(x, y+2, 10, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    function loop(t){
      if(!startT) startT = t;
      if(printed < total){
        const speed = total / 2600; // ~2.6s para imprimir o nome todo
        printed = Math.min(total, (t - startT) * speed);
      }
      draw(t);
      if(printed >= total && !mouse.active){ raf = null; return; }
      raf = requestAnimationFrame(loop);
    }
    function start(){
      measure();
      if(C.reduced){ printed = total; draw(0); return; }
      printed = 0; startT = 0; done=false;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }
    stage.addEventListener('pointermove', e=>{ const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true; if(C.reduced) draw(performance.now()); else if(!raf && C.current==='inicio'){ raf = requestAnimationFrame(loop); } });
    stage.addEventListener('pointerleave', ()=>{ mouse.active = false; if(C.reduced) draw(0); else if(!raf && C.current==='inicio'){ raf = requestAnimationFrame(loop); } });
    stage.addEventListener('click', ()=>{ printed = 0; startT = 0; done=false; if(C.reduced){ printed = total; draw(0);} else if(!raf){ raf = requestAnimationFrame(loop); } });
    let rt; window.addEventListener('resize', ()=>{ clearTimeout(rt); rt = setTimeout(()=>{ const was = printed>=total; measure(); if(was) printed = total; draw(0); }, 150); });
    C.onSkin.push(()=>{ col = colors(); draw(performance.now()); });
    return {start, stop(){ cancelAnimationFrame(raf); raf = null; }};
  }

  /* ---- mini impressora (bancada 3D) ---- */
  function miniPrinter(canvas){
    const ctx = canvas.getContext('2d'); let W,H,dpr; let t0=0;
    function size(){ const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio||1,2); W=r.width; H=r.height; canvas.width=W*dpr; canvas.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
    function frame(t){
      if(!t0) t0=t; const cyc = ((t-t0)/5200)%1;
      const acc=C.cssVar('--accent'), line=C.cssVar('--line'), txt=C.cssVar('--muted');
      ctx.clearRect(0,0,W,H);
      const bedY = H-34, cx = W/2;
      // estrutura
      ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx-110,bedY+16); ctx.lineTo(cx+110,bedY+16); ctx.moveTo(cx+100,bedY+16); ctx.lineTo(cx+100,18); ctx.stroke();
      ctx.fillStyle = line; ctx.fillRect(cx-90,bedY,180,6);
      // peça: chaveiro (retângulo arredondado com furo) crescendo
      const layers = 22, h = 70, w = 120, lh = h/layers;
      const p = Math.min(1, cyc/0.82); const n = Math.floor(p*layers);
      for(let i=0;i<n;i++){
        const y = bedY - (i+1)*lh; const inset = i>layers-6 ? (i-(layers-6))*2.4 : 0;
        ctx.fillStyle = acc; ctx.globalAlpha = .55 + .45*(i%2);
        ctx.fillRect(cx-w/2+inset, y, w-inset*2, lh-0.8);
      }
      ctx.globalAlpha = 1;
      const headY = bedY - (n+1)*lh - 4; const hx = cx - w/2 + ((t/7)% w);
      ctx.strokeStyle = line; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-100,headY-18); ctx.lineTo(cx+100,headY-18); ctx.stroke();
      ctx.fillStyle = C.cssVar('--text'); ctx.fillRect(hx-12, headY-30, 24, 20); ctx.beginPath(); ctx.moveTo(hx-5,headY-10); ctx.lineTo(hx+5,headY-10); ctx.lineTo(hx,headY-2); ctx.fill();
      ctx.fillStyle = txt; ctx.font = '500 11px "JetBrains Mono", monospace'; ctx.fillText(Math.round(p*100)+'%', 12, 20);
      printerRaf = requestAnimationFrame(frame);
    }
    size();
    return { start(){ if(C.reduced){ t0=1; frame(1+5200*0.9); cancelAnimationFrame(printerRaf); return;} cancelAnimationFrame(printerRaf); printerRaf = requestAnimationFrame(frame); }, stop(){ cancelAnimationFrame(printerRaf); }, size };
  }

  /* ---- mini código ---- */
  const CODE = [
    ['<span class="k">prompt</span> "site de seminovos,'],
    ['  filtro por parcela"'],
    [''],
    ['<span class="k">→</span> layout gerado'],
    ['<span class="k">→</span> estoque conectado'],
    ['<span class="k">→</span> botão WhatsApp'],
    ['<span class="k">→</span> no ar ✓']
  ];
  function miniCode(el){
    let i = CODE.length;
    function tick(){ i = (i+1) % (CODE.length+4); el.innerHTML = CODE.slice(0, Math.min(i, CODE.length)).map(l=>l[0]).join('\n'); }
    if(C.reduced){ el.innerHTML = CODE.map(l=>l[0]).join('\n'); return; }
    clearInterval(codeTimer); codeTimer = setInterval(tick, 650); tick();
  }

  let np, mp;
  C.onView('inicio', {
    init(el){
      const stage = el.querySelector('#nameStage'), cv = el.querySelector('#nameCanvas');
      if(!cv.getContext){ stage.classList.add('no-canvas'); }
      np = NamePrinter(stage, cv);
      mp = miniPrinter(el.querySelector('#miniPrinter'));
      window.addEventListener('resize', ()=>{ if(!mp) return; mp.size(); if(C.reduced && C.current==='inicio') mp.start(); });
      C.onSkin.push(()=>{ if(mp && C.reduced && C.current==='inicio') mp.start(); });
      el.querySelectorAll('[data-go]').forEach(b=> b.addEventListener('click', ()=>{
        C.go(b.dataset.go, {intent:b.dataset.intent});
      }));
      C.bindWa(el);
    },
    enter(el){
      const go = ()=>{ np.start(); mp.size(); mp.start(); miniCode(el.querySelector('#miniCode')); };
      if(document.fonts && document.fonts.load){
        Promise.race([document.fonts.load('900 100px "Big Shoulders Display"'), new Promise(r=>setTimeout(r,1500))]).then(go);
      } else go();
    },
    leave(){ np && np.stop(); mp && mp.stop(); clearInterval(codeTimer); }
  });
})();
