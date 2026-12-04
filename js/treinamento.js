(function boot(){
  /* a shell insere as views antes do núcleo: espera window.Caverna existir */
  if(!window.Caverna){ document.addEventListener('DOMContentLoaded', boot, {once:true}); return; }
  const C = window.Caverna;
  const SAVE = 0.4, WEEKS = 4.33, FTE_H = 160, H_MAX = 16;
  const TASKS = [
    {n:'E-mails e mensagens', h:4, on:true},
    {n:'Relatórios', h:3, on:true},
    {n:'Planilhas', h:3, on:true},
    {n:'Propostas e documentos', h:2, on:false},
    {n:'Atendimento ao cliente', h:3, on:true},
    {n:'Pesquisa', h:2, on:false},
    {n:'Conteúdo e posts', h:2, on:false},
    {n:'Atas e reuniões', h:1, on:true}
  ];
  const st = {team:10, cost:45, calcTouched:false, diag:null};
  let root, timers = [], twRaf = null, flipT = null, waT = null, adTw = null;
  const $ = s => root.querySelector(s);
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const dec1 = n => n.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  const approx = n => {
    if(n < 1000) return C.brl(Math.round(n/10)*10);
    if(n < 1e6) return 'R$ ' + C.num(n/1000) + ' mil';
    const m = n/1e6;
    return 'R$ ' + m.toLocaleString('pt-BR',{maximumFractionDigits:1}) + (m < 2 ? ' milhão' : ' milhões');
  };
  const hrs = n => (Number.isInteger(n) ? n : dec1(n)) + ' h';
  function later(fn, ms){ const t = setTimeout(fn, ms); timers.push(t); return t; }
  function setRange(el){ el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%'); }

  /* =============== CALCULADORA =============== */
  function calc(){
    const sel = TASKS.filter(t=>t.on);
    const raw = sel.reduce((a,t)=>a+t.h, 0);
    const H = Math.min(40, raw);
    const month = H * SAVE * WEEKS * st.team;
    const fte = month / FTE_H;
    const vm = month * st.cost;
    return {sel, raw, H, month, fte, vm, vy: vm*12};
  }

  function buildTasks(){
    const list = $('#t-tasks');
    list.innerHTML = TASKS.map((t,i)=>`
      <div class="task${t.on?' on':''}" data-i="${i}">
        <button type="button" class="task-tog" id="t-task-${i}" aria-pressed="${t.on}">
          <span class="box" aria-hidden="true"><svg><use href="#i-check"/></svg></span><span>${t.n}</span>
        </button>
        <div class="stepper" role="group" aria-label="Horas por semana em ${t.n}">
          <button type="button" data-d="-1" id="t-task-${i}-m" aria-label="Menos uma hora em ${t.n}">−</button>
          <output class="tnum" id="t-task-${i}-h" for="t-task-${i}-m t-task-${i}-p">${t.h} h</output>
          <button type="button" data-d="1" id="t-task-${i}-p" aria-label="Mais uma hora em ${t.n}">+</button>
        </div>
      </div>`).join('');
    list.addEventListener('click', e=>{
      const row = e.target.closest('.task'); if(!row) return;
      const i = +row.dataset.i, t = TASKS[i];
      if(e.target.closest('.task-tog')){
        t.on = !t.on;
      } else {
        const b = e.target.closest('button[data-d]'); if(!b) return;
        t.h = Math.max(1, Math.min(H_MAX, t.h + (+b.dataset.d)));
      }
      syncTasks(); update(true);
    });
    syncTasks();
  }
  function syncTasks(){
    root.querySelectorAll('#t-tasks .task').forEach(row=>{
      const t = TASKS[+row.dataset.i];
      row.classList.toggle('on', t.on);
      row.querySelector('.task-tog').setAttribute('aria-pressed', t.on);
      row.querySelector('output').textContent = t.h + ' h';
      const [m,p] = row.querySelectorAll('button[data-d]');
      m.disabled = !t.on || t.h<=1; p.disabled = !t.on || t.h>=H_MAX;
    });
  }

  /* semana: 5 dias x 8 horas */
  let cells = [];
  function buildWeek(){
    const days = ['Seg','Ter','Qua','Qui','Sex'];
    const w = $('#t-week');
    w.innerHTML = days.map((d,di)=>`<div class="day"><div class="cells">${
      Array.from({length:8},(_,i)=>`<i class="cell" style="--dl:${di*55 + i*38}ms"><b class="w"></b><b class="f"></b></i>`).join('')
    }</div><span>${d}</span></div>`).join('');
    cells = [...w.querySelectorAll('.cell')];
  }
  function paintWeek(H, animate){
    const w = $('#t-week');
    const before = Math.min(H, 40) / 5, after = before * (1 - SAVE);
    clearTimeout(flipT);
    if(animate && !C.reduced){ w.classList.remove('flip'); void w.offsetWidth; }
    cells.forEach((c, idx)=>{
      const i = idx % 8;
      c.style.setProperty('--w', clamp01(after - i).toFixed(3));
      c.style.setProperty('--t', clamp01(before - i).toFixed(3));
    });
    if(animate && !C.reduced) flipT = later(()=>w.classList.add('flip'), 470);
    else w.classList.add('flip');
    const saved = H * SAVE;
    $('#t-week-cap').textContent = H ? `${hrs(H)} nessas tarefas, ${hrs(+saved.toFixed(1))} voltam livres` : 'Marque pelo menos uma tarefa';
    w.setAttribute('aria-label', `Semana de 40 horas de uma pessoa: ${hrs(H)} nas tarefas marcadas, das quais ${hrs(+saved.toFixed(1))} viram tempo livre com IA.`);
  }

  /* equipe: um ponto por pessoa + pessoas equivalentes */
  let prevExtra = -1;
  function paintTeam(team, fte, animate){
    const box = $('#t-dots');
    const full = Math.floor(fte), frac = fte - full;
    const extras = full + (frac >= .05 ? 1 : 0);
    const N = team + extras;
    const s = N <= 20 ? 22 : N <= 40 ? 16 : N <= 90 ? 11 : N <= 200 ? 8 : 6;
    box.style.setProperty('--s', s + 'px'); box.style.setProperty('--g', Math.max(3, Math.round(s/3)) + 'px');
    let html = '<i></i>'.repeat(team);
    for(let k=0;k<extras;k++){
      const isFrac = k===full;
      const isNew = animate && !C.reduced && k >= prevExtra && prevExtra >= 0;
      html += `<i class="x${isNew?' n':''}" style="${isFrac?`--f:${Math.round(frac*100)}%;`:''}--k:${k - Math.max(0,prevExtra)}"></i>`;
    }
    box.innerHTML = html;
    prevExtra = extras;
    $('#t-team-cap').innerHTML = `<span class="team-cap">${team} ${team===1?'pessoa':'pessoas'} <b>+ o tempo de ${dec1(fte)}</b> ${fte<2?'pessoa':'pessoas'}</span>`;
    $('#t-team-note').innerHTML = fte >= .05 ? `É como ganhar mais <b>${dec1(fte)}</b> ${fte<2?'pessoa':'pessoas'} em tempo integral, sem contratar ninguém.` : 'Marque tarefas para ver o ganho da equipe.';
    box.setAttribute('aria-label', `${team} ${team===1?'pessoa':'pessoas'} na equipe; o tempo recuperado equivale a mais ${dec1(fte)} ${fte<2?'pessoa':'pessoas'} em tempo integral.`);
  }

  /* números com contagem suave */
  const shown = {month:0, fte:0, vm:0, vy:0};
  function paintNums(){
    $('#t-o-h').textContent = C.num(shown.month);
    $('#t-o-fte').textContent = dec1(shown.fte);
    $('#t-o-vm').textContent = C.brl(shown.vm);
    $('#t-o-vy').textContent = approx(shown.vy);
    $('#t-peek-h').textContent = C.num(shown.month);
    $('#t-peek-v').textContent = C.brl(shown.vm) + '/mês';
  }
  function tweenTo(target, animate){
    cancelAnimationFrame(twRaf);
    if(!animate || C.reduced){ Object.assign(shown, target); paintNums(); return; }
    const from = Object.assign({}, shown), t0 = performance.now(), D = 700;
    const step = now=>{
      const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
      for(const k in target) shown[k] = from[k] + (target[k] - from[k]) * e;
      paintNums();
      if(p < 1) twRaf = requestAnimationFrame(step);
    };
    twRaf = requestAnimationFrame(step);
  }

  function calcMsg(r){
    const tasks = r.sel.map(t=>`${t.n} (${t.h} h/sem)`).join(', ') || 'nenhuma marcada';
    return [
      'Oi, Matheus!',
      'Fiz a conta do tempo que minha equipe pode ganhar com IA no seu site.',
      `Equipe: ${st.team} ${st.team===1?'pessoa':'pessoas'}`,
      `Tarefas: ${tasks}`,
      `Estimativa: ${C.num(r.month)} horas por mês, cerca de ${dec1(r.fte)} ${r.fte<2?'pessoa':'pessoas'} em tempo integral`,
      `Valor estimado: ${C.brl(r.vm)} por mês (cerca de ${approx(r.vy)} por ano)`,
      'Quero ver isso na minha equipe.'
    ].join('\n');
  }

  function update(animate){
    const r = calc();
    $('#t-team-v').textContent = st.team;
    $('#t-cost-v').textContent = C.brl(st.cost);
    const sum = $('#t-task-sum');
    sum.innerHTML = r.raw > 40
      ? `<span class="warn">Passou de 40 h por semana (${r.raw} h). A conta usa no máximo 40 h por pessoa.</span>`
      : `Total: <b>${r.H} h por semana</b> por pessoa nessas tarefas.`;
    $('#t-o-fte-l').textContent = (r.fte < 2 ? 'pessoa' : 'pessoas') + ' em tempo integral';
    $('.kpis').classList.toggle('long', C.brl(r.vm).length > 11);
    tweenTo({month:r.month, fte:r.fte, vm:r.vm, vy:r.vy}, animate);
    paintWeek(r.H, animate);
    paintTeam(st.team, r.fte, animate);
    const msg = calcMsg(r);
    $('#t-calc-wa').href = C.wa(msg);
    if(animate){
      st.calcTouched = true;
      clearTimeout(waT);
      waT = later(()=>{
        C.setWaMessage(msg, 'Treinar minha equipe');
        $('#t-calc-live').textContent = `${C.num(r.month)} horas recuperadas por mês, cerca de ${dec1(r.fte)} em tempo integral, ${C.brl(r.vm)} por mês.`;
        syncFinal();
      }, 300);
    }
  }

  /* =============== ANTES E DEPOIS =============== */
  const AD = {
    proposta:{n:'Proposta comercial', unit:'por proposta',
      sem:[['Juntar as informações do cliente',20,0],['Escrever a proposta do zero',45,0],['Montar valores, prazos e condições',20,0],['Revisar texto e formatação',15,0]],
      com:[['Colar as anotações da reunião no prompt modelo da empresa',5,0],['A IA monta o rascunho no padrão da casa',5,1],['Você ajusta valores, prazos e o tom',20,0],['Revisão final com checklist',10,0]]},
    relatorio:{n:'Relatório mensal', unit:'por relatório',
      sem:[['Exportar e juntar as planilhas',30,0],['Montar tabelas e gráficos',50,0],['Escrever a análise do mês',40,0],['Formatar e enviar',20,0]],
      com:[['Exportar as planilhas',15,0],['A IA cruza os dados e sugere tabelas e gráficos',10,1],['Você confere os números e escreve as conclusões',25,0],['A IA formata, você revisa e envia',10,1]]},
    msgs:{n:'Responder 40 mensagens', unit:'a cada 40 mensagens',
      sem:[['Ler e entender cada pedido',40,0],['Procurar preço, prazo ou status',35,0],['Escrever as respostas uma a uma',60,0],['Conferir se ninguém ficou sem resposta',10,0]],
      com:[['Ler e separar os pedidos por tipo',20,0],['A IA rascunha as respostas com a base da empresa',10,1],['Você revisa, personaliza e envia',35,0],['Conferir pendências na lista',5,0]]}
  };
  const ad = {k:'proposta', m:'sem', shown:0};
  const fmtMin = m => { m = Math.round(m); if(m < 60) return m + ' min'; const h = Math.floor(m/60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); };
  const sumMin = arr => arr.reduce((a,s)=>a+s[1],0);

  function buildTrack(){
    $('#t-ad-track').innerHTML = '<div class="tseg"></div>'.repeat(4) + '<div class="tseg free"></div>';
  }
  function paintAd(animate){
    const T = AD[ad.k], steps = T[ad.m], base = sumMin(T.sem), tot = sumMin(steps);
    const segs = $('#t-ad-track').children, TW = $('#t-ad-track').getBoundingClientRect().width || 600;
    steps.forEach((s,i)=>{
      const w = s[1] / base * 100, el = segs[i];
      el.style.setProperty('--w', w + '%');
      el.classList.toggle('ia', !!s[2]);
      el.textContent = w/100*TW >= 58 ? s[1] + ' min' : '';
      el.title = s[0] + ': ' + s[1] + ' min';
    });
    const freeW = (base - tot) / base * 100, fe = segs[4];
    fe.style.setProperty('--w', freeW + '%');
    fe.classList.toggle('zero', freeW < 1);
    fe.textContent = freeW/100*TW >= 120 ? fmtMin(base - tot) + ' livres' : '';
    // régua
    const stepR = base > 120 ? 30 : 20, ticks = [];
    for(let v=0; v<=base; v+=stepR) ticks.push(v);
    $('#t-ad-ruler').innerHTML = ticks.map(v=>`<span style="left:${v/base*100}%">${v}${v===0?' min':''}</span>`).join('');
    // passos
    const ol = $('#t-ad-steps');
    ol.classList.remove('anim'); if(animate && !C.reduced){ void ol.offsetWidth; ol.classList.add('anim'); }
    ol.innerHTML = steps.map((s,i)=>`<li class="${s[2]?'ia':''}" style="--k:${i}"><span class="n">${i+1}</span><span class="t"><span>${s[0]}</span><span class="who">${s[2]?'A IA faz':(ad.m==='sem'?'Manual':'Você, com o fluxo pronto')}</span></span><span class="m">${s[1]} min</span></li>`).join('');
    // total
    const save = base - tot;
    $('#t-ad-save').textContent = ad.m === 'com' ? `Sobram ${fmtMin(save)} ${T.unit} (${Math.round(save/base*100)}% menos)` : 'Troque para "Com IA" e compare.';
    cancelAnimationFrame(adTw);
    const out = $('#t-ad-total');
    if(!animate || C.reduced){ ad.shown = tot; out.textContent = fmtMin(tot); return; }
    const from = ad.shown, t0 = performance.now();
    const step = now=>{ const p = Math.min(1,(now-t0)/600), e = 1-Math.pow(1-p,3); ad.shown = from + (tot-from)*e; out.textContent = fmtMin(ad.shown); if(p<1) adTw = requestAnimationFrame(step); };
    adTw = requestAnimationFrame(step);
  }
  function bindAd(){
    root.querySelectorAll('#t-ad-tasks .chip').forEach(b=>b.addEventListener('click', ()=>{
      ad.k = b.dataset.k;
      root.querySelectorAll('#t-ad-tasks .chip').forEach(x=>x.setAttribute('aria-pressed', x===b));
      paintAd(true);
    }));
    const seg = $('.seg');
    seg.querySelectorAll('button').forEach(b=>b.addEventListener('click', ()=>{
      ad.m = b.dataset.m;
      seg.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed', x===b));
      seg.classList.toggle('is-com', ad.m === 'com');
      paintAd(true);
    }));
  }

  /* =============== DIAGNÓSTICO =============== */
  const Q = [
    {k:'team', l:'Equipe', q:'Quantas pessoas vão participar?', o:['1 ou 2 pessoas','De 3 a 10 pessoas','De 11 a 30 pessoas','Mais de 30 pessoas']},
    {k:'nivel', l:'Uso de IA hoje', q:'Como a equipe usa IA hoje?', o:['Nunca usam','Usam o ChatGPT de vez em quando','Já usam, mas sem processo']},
    {k:'obj', l:'Objetivo', q:'Qual é o objetivo principal?', o:['Produtividade geral','Atendimento e vendas','Conteúdo e marketing','Automações']},
    {k:'fmt', l:'Preferência', q:'Qual formato você prefere?', o:['Presencial em Blumenau e região','Online','Tanto faz']}
  ];
  const FOCO = [
    'Claude, ChatGPT e Gemini para escrever, resumir e analisar no dia a dia',
    'Respostas, propostas e acompanhamento de clientes com IA',
    'Texto, imagem e vídeo com IA, incluindo Higgsfield',
    'Automações com n8n e conectores ligando as ferramentas da empresa'
  ];
  const FMT = {
    workshop:{n:'Workshop na empresa', inc:['1 dia intenso, dentro da sua empresa','Prático do início ao fim, com as tarefas reais da equipe','Cada pessoa sai com prompts e modelos prontos para usar no dia seguinte']},
    programa:{n:'Programa para equipes', inc:['Encontros semanais com a equipe','Cada encontro vira um fluxo de trabalho pronto','Evolução por etapas, do uso diário até as automações']},
    vip:{n:'Mentoria VIP 1:1', inc:['Encontros de 4 horas, só você e eu','Para gestor ou profissional que quer ir fundo','Do uso diário até automações e vibecoding','Conteúdo montado em cima do seu trabalho']}
  };
  const FMT_LINE = ['Formato escolhido: presencial em Blumenau e região.','Formato escolhido: online.','Presencial ou online, como for melhor para vocês.'];
  const dg = {i:0, a:{}, rec:null, show:null};
  function recommend(a){
    if(a.team === 0) return {f:'vip', why:'Para uma ou duas pessoas, o encontro individual rende mais e vai até onde você quiser.'};
    if(a.nivel === 2) return {f:'programa', why:'A equipe já usa IA. O que falta é processo, e processo se constrói encontro a encontro, com um fluxo novo por semana.'};
    if(a.obj === 3) return {f:'programa', why:'Automação pede etapas: primeiro o fluxo manual bem feito, depois a automação rodando. Encontros semanais dão esse ritmo.'};
    if(a.fmt === 1) return {f:'programa', why:'Online, encontros semanais mais curtos funcionam melhor do que um dia inteiro de tela.'};
    return {f:'workshop', why:'Para uma equipe que está começando, um dia intenso com as tarefas reais de vocês já muda a rotina.'};
  }
  function diagMsg(f){
    const a = dg.a;
    return ['Oi, Matheus!','Fiz o diagnóstico de treinamento em IA no seu site.']
      .concat(Q.map(q=>`${q.l}: ${q.o[a[q.k]]}`))
      .concat([`${dg.rec && f !== dg.rec.f ? 'Formato escolhido' : 'Recomendação'}: ${FMT[f].n}`, 'Podemos conversar sobre isso?']).join('\n');
  }
  function paintDots(){
    const ds = root.querySelectorAll('#t-dg-dots i');
    ds.forEach((d,i)=>{ d.className = i < dg.i ? 'done' : (i === dg.i ? 'cur' : ''); });
    $('#t-dg-count').textContent = dg.i < Q.length ? `Pergunta ${dg.i+1} de ${Q.length}` : 'Resultado';
    $('#t-dg-back').disabled = dg.i === 0;
  }
  function anim(body){ body.classList.remove('in'); if(!C.reduced){ void body.offsetWidth; body.classList.add('in'); } }
  function renderQ(focus){
    const body = $('#t-dg-body'), q = Q[dg.i];
    body.innerHTML = `<h3 class="dq" id="t-dq" tabindex="-1">${q.q}</h3>
      <div class="opts" role="group" aria-labelledby="t-dq">${q.o.map((o,j)=>
        `<button type="button" class="opt" id="t-dq-${q.k}-${j}" data-j="${j}" aria-pressed="${dg.a[q.k]===j}"><span class="r" aria-hidden="true"></span>${o}</button>`).join('')}</div>`;
    anim(body); paintDots(); markFormats(null);
    if(focus){ $('#t-dq').focus({preventScroll:true}); keepInView(); }
  }
  function renderRes(f, focus){
    dg.show = f;
    const body = $('#t-dg-body'), F = FMT[f], a = dg.a, isRec = f === dg.rec.f;
    const others = Object.keys(FMT).filter(x=>x!==f);
    const ctaTxt = f === 'vip' ? 'Quero a mentoria VIP' : (f === 'workshop' ? 'Quero o workshop' : 'Quero o programa');
    const msg = diagMsg(f);
    body.innerHTML = `<div class="res">
      <p class="res-k">${isRec ? 'Pelas suas respostas, eu recomendaria' : 'Outra opção para a sua equipe'}</p>
      <h3 class="display" id="t-dq" tabindex="-1">${F.n}</h3>
      ${isRec ? `<p class="res-why">${dg.rec.why}</p>` : ''}
      <ul>${F.inc.concat(['Foco no seu objetivo: ' + FOCO[a.obj].charAt(0).toLowerCase() + FOCO[a.obj].slice(1)]).map(x=>`<li><svg aria-hidden="true"><use href="#i-check"/></svg><span>${x}</span></li>`).join('')}</ul>
      <p class="small muted">${FMT_LINE[a.fmt]} Os detalhes a gente acerta na conversa.</p>
      <div class="res-acts">
        <a class="btn btn-primary btn-wa" id="t-dg-wa" href="${C.wa(msg)}" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true"><use href="#i-wa"/></svg>${ctaTxt}</a>
        <button type="button" class="btn btn-ghost btn-sm" id="t-dg-redo">Refazer</button>
      </div>
      <div class="res-alt"><span>Ver também:</span>${others.map(o=>`<button type="button" id="t-alt-${o}" data-f="${o}">${FMT[o].n}</button>`).join('')}</div>
      <div class="res-ans">${Q.map(q=>`<span>${q.l}: ${q.o[a[q.k]]}</span>`).join('')}</div>
    </div>`;
    anim(body); paintDots(); markFormats(f);
    st.diag = {f, msg};
    C.setWaMessage(msg, 'Treinar minha equipe');
    syncFinal();
    if(focus){ $('#t-dq').focus({preventScroll:true}); keepInView(); }
  }
  function keepInView(){
    const box = $('#t-diag-box');
    if(box.getBoundingClientRect().top < 70) box.scrollIntoView({behavior: C.reduced ? 'auto' : 'smooth', block:'start'});
  }
  function markFormats(f){ root.querySelectorAll('#t-formats li').forEach(li=>li.classList.toggle('is-rec', li.dataset.f === f)); }
  function bindDiag(){
    const body = $('#t-dg-body');
    body.addEventListener('click', e=>{
      const opt = e.target.closest('.opt');
      if(opt && dg.i < Q.length){
        const q = Q[dg.i]; dg.a[q.k] = +opt.dataset.j;
        body.querySelectorAll('.opt').forEach(o=>o.setAttribute('aria-pressed', o===opt));
        body.style.pointerEvents = 'none';
        later(()=>{
          body.style.pointerEvents = '';
          dg.i++;
          if(dg.i < Q.length) renderQ(true);
          else { dg.rec = recommend(dg.a); renderRes(dg.rec.f, true); }
        }, C.reduced ? 0 : 260);
        return;
      }
      if(e.target.closest('#t-dg-redo')){ dg.i = 0; dg.a = {}; dg.rec = null; st.diag = null; renderQ(true); syncFinal(); resetWa(); return; }
      const alt = e.target.closest('.res-alt button[data-f]');
      if(alt) renderRes(alt.dataset.f, true);
    });
    $('#t-dg-back').addEventListener('click', ()=>{
      if(dg.i === 0) return;
      dg.i = Math.min(dg.i, Q.length) - 1;
      renderQ(true);
    });
  }

  /* =============== CTA final =============== */
  const FINAL_DEFAULT = 'Oi, Matheus! Quero montar um treinamento em IA.\nSomos __ pessoas.\nOnde mais perdemos tempo: __';
  function syncFinal(){
    let msg = FINAL_DEFAULT;
    if(st.diag) msg = st.diag.msg;
    else if(st.calcTouched) msg = calcMsg(calc());
    $('#t-final-wa').href = C.wa(msg);
  }

  function resetWa(){
    C.setWaMessage(st.calcTouched ? calcMsg(calc()) : 'Oi, Matheus! Quero saber do treinamento em IA para a minha equipe.', 'Treinar minha equipe');
  }
  function jump(id){
    const el = document.getElementById(id); if(!el) return;
    el.scrollIntoView({behavior: C.reduced ? 'auto' : 'smooth', block:'start'});
  }

  C.onView('treinamento', {
    init(el){
      root = el;
      buildTasks(); buildWeek(); buildTrack();
      const team = $('#t-team'), cost = $('#t-cost');
      [team, cost].forEach(setRange);
      team.addEventListener('input', ()=>{ st.team = +team.value; setRange(team); update(true); });
      cost.addEventListener('input', ()=>{ st.cost = +cost.value; setRange(cost); update(true); });
      const why = $('#t-why'), box = $('#t-why-box');
      why.addEventListener('click', ()=>{ const o = why.getAttribute('aria-expanded') !== 'true'; why.setAttribute('aria-expanded', o); box.hidden = !o; });
      el.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click', ()=>jump(b.dataset.jump)));
      bindAd(); bindDiag();
      let rz; window.addEventListener('resize', ()=>{ clearTimeout(rz); rz = setTimeout(()=>{ if(C.current==='treinamento') paintAd(false); }, 200); });
      update(false); paintAd(false); renderQ(false); syncFinal();
      C.bindWa(el);
    },
    enter(el, data){
      if(st.diag) C.setWaMessage(st.diag.msg, 'Treinar minha equipe');
      else if(st.calcTouched) C.setWaMessage(calcMsg(calc()), 'Treinar minha equipe');
      if(data && data.intent === 'equipe'){
        later(()=>jump('t-calc'), 120);
      }
    },
    leave(){
      cancelAnimationFrame(twRaf); cancelAnimationFrame(adTw);
      timers.forEach(clearTimeout); timers = [];
      // garante estado final visível ao voltar
      const w = root && root.querySelector('#t-week'); if(w) w.classList.add('flip');
      if(root){ const r = calc(); Object.assign(shown, {month:r.month, fte:r.fte, vm:r.vm, vy:r.vy}); paintNums(); }
      const b = root && root.querySelector('#t-dg-body'); if(b) b.style.pointerEvents = '';
    }
  });
})();
