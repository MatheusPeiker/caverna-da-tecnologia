(function(){
function boot(){
  const C = window.Caverna;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  function scrollToEl(t){
    const head = document.querySelector('.top');
    const y = t.getBoundingClientRect().top + window.scrollY - (head ? head.offsetHeight : 0) - 12;
    window.scrollTo({top: Math.max(0, y), behavior: C.reduced ? 'auto' : 'smooth'});
  }
  let lastTouched = null; /* 'builder' | 'auto' | null */
  const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>';

  /* =================== BUILDER =================== */
  const COLORS = [
    {id:'terracota', name:'Terracota', hex:'#C2562F', ink:'#FFFFFF'},
    {id:'mostarda', name:'Mostarda', hex:'#D9A21B', ink:'#21170A'},
    {id:'mata', name:'Verde-mata', hex:'#2F8F57', ink:'#FFFFFF'},
    {id:'petroleo', name:'Azul-petróleo', hex:'#1F6F8B', ink:'#FFFFFF'},
    {id:'vinho', name:'Vinho', hex:'#93304D', ink:'#FFFFFF'},
    {id:'grafite', name:'Grafite', hex:'#4A5262', ink:'#FFFFFF'}
  ];
  const GOALS = {
    whats:{label:'Vender pelo WhatsApp', cta:'Chamar no WhatsApp'},
    agenda:{label:'Agendar horários', cta:'Agendar horário'},
    catalogo:{label:'Mostrar catálogo', cta:'Ver catálogo'}
  };
  const ART = {
    bag:'<svg class="ms-art" viewBox="0 0 220 170"><rect x="40" y="58" width="120" height="100" rx="12" class="f-b"/><path d="M72 62V48a28 28 0 0 1 56 0v14" class="s-t" stroke-width="7" stroke-linecap="round"/><rect x="128" y="96" width="70" height="44" rx="8" class="f-s" transform="rotate(-12 163 118)"/><circle cx="146" cy="112" r="5" class="f-p"/><rect x="62" y="94" width="56" height="9" rx="4" class="f-p" opacity=".55"/><rect x="62" y="112" width="34" height="9" rx="4" class="f-p" opacity=".55"/></svg>',
    serv:'<svg class="ms-art" viewBox="0 0 220 170"><rect x="34" y="52" width="130" height="96" rx="14" class="f-b"/><path d="M78 52V40a8 8 0 0 1 8-8h26a8 8 0 0 1 8 8v12" class="s-t" stroke-width="7"/><rect x="34" y="88" width="130" height="10" class="f-l"/><circle cx="168" cy="54" r="30" class="f-s"/><path d="m154 54 10 10 18-20" class="s-t" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bread:'<svg class="ms-art" viewBox="0 0 220 170"><ellipse cx="110" cy="146" rx="92" ry="12" class="f-s"/><path d="M28 120c0-46 38-74 82-74s82 28 82 74c0 14-10 22-24 22H52c-14 0-24-8-24-22z" class="f-b"/><path d="M70 74l16 26M104 66l14 28M140 74l14 24" class="s-p" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M84 30c6-8-4-12 2-20M110 28c6-8-4-12 2-20M136 30c6-8-4-12 2-20" class="s-t" stroke-width="4" stroke-linecap="round" opacity=".35"/></svg>',
    pizza:'<svg class="ms-art" viewBox="0 0 220 170"><circle cx="110" cy="92" r="70" class="f-b"/><circle cx="110" cy="92" r="56" class="f-s"/><circle cx="88" cy="74" r="9" class="f-b"/><circle cx="132" cy="80" r="9" class="f-b"/><circle cx="104" cy="114" r="9" class="f-b"/><circle cx="140" cy="112" r="6" class="f-b"/><path d="M110 92 172 74M110 92 64 140" class="s-p" stroke-width="5"/></svg>',
    bowl:'<svg class="ms-art" viewBox="0 0 220 170"><ellipse cx="110" cy="150" rx="88" ry="10" class="f-s"/><path d="M30 86h160c0 38-34 62-80 62s-80-24-80-62z" class="f-b"/><rect x="24" y="78" width="172" height="12" rx="6" class="f-l"/><path d="M84 60c8-10-4-16 4-26M112 58c8-10-4-16 4-26M140 60c8-10-4-16 4-26" class="s-t" stroke-width="4" stroke-linecap="round" opacity=".35"/></svg>',
    health:'<svg class="ms-art" viewBox="0 0 220 170"><path d="M110 150S34 104 34 62a38 38 0 0 1 76-8 38 38 0 0 1 76 8c0 42-76 88-76 88z" class="f-b"/><path d="M44 88h40l12-22 18 44 14-30h48" class="s-p" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="150" y="18" width="44" height="44" rx="10" class="f-s"/><path d="M172 28v24M160 40h24" class="s-t" stroke-width="7" stroke-linecap="round"/></svg>',
    car:'', // preenchido com carSvg
    gear:'<svg class="ms-art" viewBox="0 0 220 170"><path d="M20 150V90l40 22V90l40 22V90l40 22V40h30v110z" class="f-s"/><g transform="translate(150 70)"><path d="M-8-44h16l3 12 11 5 11-7 11 11-7 11 5 11 12 3v16l-12 3-5 11 7 11-11 11-11-7-11 5-3 12h-16l-3-12-11-5-11 7-11-11 7-11-5-11-12-3V-8l12-3 5-11-7-11 11-11 11 7 11-5z" class="f-b"/><circle r="15" class="f-p"/></g></svg>'
  };
  function carSvg(color, extraClass){
    return '<svg viewBox="0 0 120 50" class="' + (extraClass||'') + '" aria-hidden="true">' +
      '<path class="car-body" style="fill:' + color + '" d="M6 35 8 27q2-5 9-6l17-2 12-10q4-3 10-3h22q6 0 10 4l10 9 11 2q6 1 7 7l1 6q0 4-4 4H9q-4 0-3-3z"/>' +
      '<path class="car-win" d="M38 19 48 11q2-1.5 5-1.5h11V19z"/><path class="car-win" d="M68 9.5h10q4 0 7 3l6.5 6.5H68z"/>' +
      '<circle class="car-tire" cx="31" cy="38" r="8.5"/><circle class="car-rim" cx="31" cy="38" r="3.6"/>' +
      '<circle class="car-tire" cx="92" cy="38" r="8.5"/><circle class="car-rim" cx="92" cy="38" r="3.6"/></svg>';
  }
  const thumbs = {
    circle:'<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="22" class="f-b"/><circle cx="30" cy="30" r="9" class="f-s"/></svg>',
    mug:'<svg viewBox="0 0 60 60"><rect x="12" y="14" width="30" height="36" rx="5" class="f-b"/><path d="M42 22h4a7 7 0 0 1 0 14h-4" class="s-b" stroke-width="5"/></svg>',
    candle:'<svg viewBox="0 0 60 60"><rect x="16" y="24" width="28" height="30" rx="6" class="f-b"/><path d="M30 8c6 6 4 12 0 12s-6-6 0-12z" class="f-l"/></svg>',
    lamp:'<svg viewBox="0 0 60 60"><path d="M18 30 24 8h12l6 22z" class="f-b"/><rect x="28" y="30" width="4" height="18" class="f-l"/><rect x="18" y="48" width="24" height="5" rx="2" class="f-b"/></svg>',
    gear:'<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="18" class="f-b"/><circle cx="30" cy="30" r="7" class="f-p"/><path d="M30 6v10M30 44v10M6 30h10M44 30h10M13 13l7 7M40 40l7 7M47 13l-7 7M20 40l-7 7" class="s-b" stroke-width="6"/></svg>',
    beam:'<svg viewBox="0 0 60 60"><path d="M8 18h44v8H34v16h18v8H8v-8h18V26H8z" class="f-b"/></svg>',
    box:'<svg viewBox="0 0 60 60"><path d="M30 8 52 19v24L30 54 8 43V19z" class="f-b"/><path d="m8 19 22 11 22-11M30 30v24" class="s-p" stroke-width="3"/></svg>'
  };

  const SEGS = {
    loja:{label:'Loja e varejo', links:['Produtos','Ofertas','Contato'], art:()=>ART.bag,
      head:()=>'Tudo o que você procura, pertinho de você.',
      sub:n=>n+' tem novidades toda semana, retirada na loja e entrega na região.',
      secName:'vitrine de mais vendidos', cats:['Presentes','Casa','Decoração','Ofertas'],
      sec:()=>'<div class="ms-sec"><p class="ms-h2">Mais vendidos</p><div class="ms-grid">' +
        [['Kit presente','circle','Novo'],['Caneca da casa','mug',''],['Vela aromática','candle',''],['Luminária','lamp','Oferta']].map(p=>
          '<div class="ms-card"><div class="ms-thumb">' + (p[2]?'<span class="ms-badge">'+p[2]+'</span>':'') + thumbs[p[1]] + '</div><b>' + p[0] + '</b><span class="sk" style="width:46%"></span></div>').join('') + '</div></div>'},
    servicos:{label:'Serviços', links:['Serviços','Como funciona','Contato'], art:()=>ART.serv,
      head:()=>'Seu problema resolvido por quem entende.',
      sub:n=>n+' atende com hora marcada, orçamento sem compromisso e garantia no serviço.',
      secName:'como funciona e lista de serviços', cats:['Manutenção','Instalação','Consultoria','Emergência'],
      sec:()=>'<div class="ms-sec"><p class="ms-h2">Como funciona</p><div class="ms-steps">' +
        [['Você chama','Conta o que precisa pelo site ou WhatsApp.'],['A gente orça','Visita ou chamada rápida, preço fechado.'],['Serviço feito','No dia combinado, com garantia.']].map((s,i)=>
          '<div><em>' + (i+1) + '</em><b>' + s[0] + '</b>' + s[1] + '</div>').join('') +
        '</div><div class="ms-pills"><span>Manutenção</span><span>Instalação</span><span>Consultoria</span><span>Atendimento de urgência</span></div></div>'},
    restaurante:{label:'Alimentação', links:['Cardápio','Encomendas','Contato'], art:v=>ART[v==='padaria'?'bread':v==='pizza'?'pizza':'bowl'],
      head:v=>v==='padaria'?'Pão quentinho o dia inteiro.':v==='pizza'?'Pizza de forno a lenha na sua casa.':'Comida caseira, feita na hora.',
      sub:(n,v)=>v==='padaria'?n+' tem fornadas o dia todo e aceita encomendas para festas.':v==='pizza'?n+' entrega em toda a região, com massa de fermentação natural.':n+' serve almoço caseiro todos os dias, no salão ou para levar.',
      secName:'cardápio', cats:['Pratos','Bebidas','Sobremesas','Combos'],
      sec:v=>{
        const M = {
          padaria:{tabs:['Pães','Doces','Salgados'], it:[['Pão francês','Fornada a cada duas horas'],['Pão de queijo','Receita mineira, assado na hora'],['Cuca de banana','A clássica de Blumenau'],['Sonho de creme','Recheio de confeiteiro']]},
          pizza:{tabs:['Salgadas','Doces','Bebidas'], it:[['Margherita','Tomate, muçarela e manjericão'],['Calabresa','Calabresa fatiada e cebola roxa'],['Quatro queijos','Muçarela, provolone, parmesão e gorgonzola'],['Portuguesa','Presunto, ovo, cebola e azeitona']]},
          almoco:{tabs:['Almoço','Marmitas','Sobremesas'], it:[['Prato do dia','Arroz, feijão, salada e mistura'],['Marmita executiva','Para levar, embalagem térmica'],['Salada da casa','Folhas, grãos e molho da casa'],['Pudim de leite','Receita de família']]}
        }[v];
        return '<div class="ms-sec"><p class="ms-h2">Cardápio</p><div class="ms-tabs">' + M.tabs.map((t,i)=>'<span class="'+(i?'':'on')+'">'+t+'</span>').join('') +
          '</div><div class="ms-menu">' + M.it.map(i=>'<div><b>'+i[0]+'</b><i></i><span class="sk" style="width:46px"></span><small>'+i[1]+'</small></div>').join('') + '</div></div>';
      }},
    clinica:{label:'Clínica e saúde', links:['Especialidades','Agenda','Convênios'], art:()=>ART.health,
      head:()=>'Cuidado de perto, com hora marcada.',
      sub:n=>n+' tem agenda online: escolha a especialidade e o horário em menos de um minuto.',
      secName:'agenda da semana', cats:['Clínico geral','Fisioterapia','Nutrição','Exames'],
      sec:()=>{
        const days = nextWeekdays(5), names = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
        const slots = ['08:00','09:30','11:00','14:00','15:30'];
        const taken = {'0-0':1,'0-2':1,'1-1':1,'2-0':1,'2-3':1,'3-4':1,'4-1':1,'4-2':1};
        let g = '<div class="ms-week">' + days.map((d,i)=>'<div class="d'+(i===1?' on':'')+'">'+names[d.getDay()]+'<b>'+d.getDate()+'</b></div>').join('');
        slots.forEach((s,r)=>{ days.forEach((d,c)=>{ const k=c+'-'+r; g += '<span class="ms-slot'+(taken[k]?' x':'')+(k==='1-3'?' on':'')+'">'+s+'</span>'; }); });
        g += '</div>';
        return '<div class="ms-sec"><p class="ms-h2">Agenda da semana</p><div class="ms-agenda">'+g+'<div class="ms-spec"><div><i></i>Clínico geral</div><div><i></i>Fisioterapia</div><div><i></i>Nutrição</div><div><i></i>Exames de rotina</div></div></div></div>';
      }},
    auto:{label:'Automóveis', links:['Estoque','Financiamento','Contato'], art:()=>carSvg('var(--b)','ms-art'),
      head:()=>'O seu próximo carro está aqui.',
      sub:n=>n+' tem seminovos revisados, troca facilitada e simulação de parcela na hora.',
      secName:'estoque de carros', cats:['Hatch','Sedã','SUV','Picape'],
      sec:()=>'<div class="ms-sec"><p class="ms-h2">Estoque</p><div class="ms-tabs"><span class="on">Todos</span><span>Hatch</span><span>Sedã</span><span>SUV</span></div><div class="ms-grid c3">' +
        [['Hatch completo','2019 · manual','#b9bcc0'],['Sedã automático','2021 · automático','#1c1c1c'],['SUV compacto','2022 · automático','#3e5670']].map(c=>
          '<div class="ms-card"><div class="ms-thumb">'+carSvg(c[2])+'</div><div style="display:grid;gap:5px"><b>'+c[0]+'</b><span style="color:var(--muted)">'+c[1]+'</span><span class="sk" style="width:58%"></span></div></div>').join('') + '</div></div>'},
    industria:{label:'Indústria', links:['Produtos','Estrutura','Orçamento'], art:()=>ART.gear,
      head:()=>'Produção sob medida, entregue no prazo.',
      sub:n=>n+' fabrica para a sua empresa, com atendimento técnico direto com a engenharia.',
      secName:'linha de produtos e orçamento técnico', cats:['Componentes','Estruturas','Embalagens','Sob medida'],
      sec:()=>'<div class="ms-sec ms-split"><div><p class="ms-h2">Linha de produtos</p><div class="ms-grid c3">' +
        [['Componentes','gear'],['Estruturas','beam'],['Embalagens','box']].map(p=>'<div class="ms-card"><div class="ms-thumb">'+thumbs[p[1]]+'</div><b>'+p[0]+'</b></div>').join('') +
        '</div></div><div><p class="ms-h2">Orçamento técnico</p><div class="ms-form"><label>Empresa</label><span class="in"><span class="sk" style="width:60%"></span></span><label>Quantidade</label><span class="in"><span class="sk" style="width:30%"></span></span><label>Desenho técnico</label><span class="in" style="color:var(--muted);font-size:12px">Anexar PDF ou DWG</span></div></div></div>'}
  };
  function nextWeekdays(n){ const out=[]; const d=new Date(); d.setHours(12,0,0,0); while(out.length<n){ d.setDate(d.getDate()+1); if(d.getDay()!==0 && d.getDay()!==6) out.push(new Date(d)); } return out; }

  const S = {name:'Padaria Bom Grão', seg:'restaurante', goal:'whats', color:'terracota', variant:'padaria'};
  const site = $('#sbSite'), vp = $('#sbViewport');
  const blk = k => site.querySelector('[data-blk="'+k+'"]');
  const cleanName = () => (S.name.trim() || 'Seu Negócio');
  function variantOf(name){ const n = name.toLowerCase(); if(/padaria|panific|confeit|caf[eé]|doceria|bolos|cuca/.test(n)) return 'padaria'; if(/pizz/.test(n)) return 'pizza'; return 'almoco'; }
  function slug(n){ const s = n.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,''); return (s || 'seunegocio').slice(0,30) + '.com.br'; }
  function initials(n){ const w = n.split(/\s+/).filter(x=>x && !/^(d[aeo]s?|e|&)$/i.test(x)); return ((w[0]||'S')[0] + (w[1]?w[1][0]:'')).toUpperCase(); }
  const color = () => COLORS.find(c=>c.id===S.color);
  const ctaLabel = () => S.goal==='whats' && S.seg==='restaurante' ? 'Pedir pelo WhatsApp' : GOALS[S.goal].cta;

  const R = {
    nav(){ const sg = SEGS[S.seg]; return '<div class="ms-nav"><span class="ms-logo"><i data-bind="ini">'+esc(initials(cleanName()))+'</i><b data-bind="name">'+esc(cleanName())+'</b></span><span class="ms-links">'+sg.links.map(l=>'<span>'+l+'</span>').join('')+'</span><span class="ms-btn sm">'+(S.goal==='whats'?WA_SVG:'')+({whats:'Chamar',agenda:'Agendar',catalogo:'Catálogo'})[S.goal]+'</span><span class="ms-burger"></span></div>'; },
    hero(){ const sg = SEGS[S.seg]; const sec = S.seg==='restaurante'?'Ver cardápio':S.seg==='auto'?'Ver estoque':S.seg==='clinica'?'Especialidades':S.seg==='industria'?'Nossos produtos':S.seg==='loja'?'Ver produtos':'Nossos serviços';
      return '<div class="ms-hero"><div><h3>'+esc(sg.head(S.variant))+'</h3><p data-bind="sub">'+esc(sg.sub(cleanName(), S.variant))+'</p><div class="acts"><span class="ms-btn">'+(S.goal==='whats'?WA_SVG:'')+esc(ctaLabel())+'</span>'+(S.goal==='catalogo'?'':'<span class="ms-btn gh">'+sec+'</span>')+'</div></div>'+sg.art(S.variant)+'</div>'; },
    seg(){ return SEGS[S.seg].sec(S.variant); },
    goal(){
      if(S.goal==='whats') return '<div class="ms-goal"><span class="ic">'+WA_SVG+'</span><div><b>Peça pelo WhatsApp</b><p>Resposta rápida, sem baixar aplicativo e sem cadastro.</p><span class="ms-bubble">Oi! Quero fazer um pedido.</span></div><span class="ms-btn">'+WA_SVG+'Chamar agora</span></div>';
      if(S.goal==='agenda'){
        if(S.seg==='clinica') return '<div class="ms-goal"><span class="ic"><svg viewBox="0 0 24 24"><use href="#i-check"/></svg></span><div><b>Confirmação e lembrete automáticos</b><p>O paciente recebe a confirmação na hora e um lembrete no dia anterior.</p><span class="ms-bubble">Lembrete: sua consulta é amanhã às 14:00.</span></div></div>';
        return '<div class="ms-goal"><span class="ic"><svg viewBox="0 0 24 24"><use href="#i-check"/></svg></span><div><b>Escolha um horário</b><p>Agenda sempre atualizada, confirmação na hora.</p><div class="slots"><span>09:00</span><span>10:30</span><span class="on">14:00</span><span>15:30</span><span>17:00</span></div></div><span class="ms-btn">Confirmar</span></div>';
      }
      const cats = SEGS[S.seg].cats;
      return '<div class="ms-goal"><span class="ic"><svg viewBox="0 0 24 24"><use href="#i-cube"/></svg></span><div><b>Catálogo completo</b><p>Filtre por categoria e mande a lista pronta.</p><div class="slots">'+cats.map((c,i)=>'<span class="'+(i?'':'on')+'">'+c+'</span>').join('')+'</div></div><span class="ms-btn gh">Baixar em PDF</span></div>';
    },
    foot(){ return '<div class="ms-foot"><span>© 2026 <b data-bind="name">'+esc(cleanName())+'</b></span><span class="sk" style="width:120px"></span><span class="soc"><i></i><i></i><i></i></span></div>'; }
  };
  function render(keys, animate){
    keys.forEach((k,i)=>{
      const el = blk(k); el.innerHTML = R[k]();
      if(animate && !C.reduced){ el.classList.remove('is-new'); void el.offsetWidth; el.style.setProperty('--i', i); el.classList.add('is-new'); }
    });
    const fab = blk('fab'); fab.innerHTML = WA_SVG; fab.classList.toggle('on', S.goal==='whats');
  }
  function paint(){ const c = color(); site.style.setProperty('--b', c.hex); site.style.setProperty('--b-ink', c.ink); $('#sbColName').textContent = c.name; }
  function bindText(){
    const n = cleanName();
    $$('[data-bind="name"]', site).forEach(e=>e.textContent = n);
    $$('[data-bind="ini"]', site).forEach(e=>e.textContent = initials(n));
    const sub = $('[data-bind="sub"]', site); if(sub) sub.textContent = SEGS[S.seg].sub(n, S.variant);
    $('#sbSlug').textContent = slug(S.name);
  }
  function waMsg(){
    return 'Oi, Matheus!\nMontei uma prévia de site no seu portfólio e quero um assim.\nNegócio: ' + cleanName() + '\nSegmento: ' + SEGS[S.seg].label + '\nObjetivo: ' + GOALS[S.goal].label + '\nCor da marca: ' + color().name;
  }
  function syncCta(setFloat){
    $('#sbSummary').textContent = cleanName() + ' · ' + SEGS[S.seg].label + ' · ' + GOALS[S.goal].label + ' · ' + color().name;
    const m = waMsg(); $('#sbWa').href = C.wa(m);
    if(setFloat){ lastTouched = 'builder'; C.setWaMessage(m, 'Quero um site assim'); }
  }

  /* log que "escreve" */
  const logEl = $('#sbLog'); let typing = null;
  function log(html, plain){
    const p = document.createElement('p'); logEl.appendChild(p);
    while(logEl.children.length > 3) logEl.removeChild(logEl.firstChild);
    if(typing){ clearInterval(typing.t); typing.p.innerHTML = typing.html; }
    if(C.reduced){ p.innerHTML = html; return; }
    let i = 0; const txt = plain;
    p.textContent = '';
    const t = setInterval(()=>{ i += 2; if(i >= txt.length){ clearInterval(t); p.innerHTML = html; typing = null; } else p.textContent = txt.slice(0,i); }, 14);
    typing = {t, p, html};
  }
  function say(label, detail){ log('<b>'+esc(label)+'</b> · '+esc(detail), label+' · '+detail); }

  let forceNarrow = false;
  function fit(){
    const w = vp.clientWidth; if(!w) return;
    const narrow = forceNarrow || w < 560;
    const W = narrow ? 400 : Math.max(760, w), H = narrow ? 700 : 600;
    const k = Math.min(1, w / W);
    site.style.width = W + 'px'; site.style.height = H + 'px';
    site.style.transform = k < 1 ? 'scale(' + k + ')' : 'none';
    vp.style.height = Math.round(H * k) + 'px';
    site.classList.toggle('is-narrow', narrow);
    site.style.left = (narrow && w > W*k + 1) ? Math.round((w - W*k)/2) + 'px' : '0px';
  }

  function initBuilder(el){
    const sw = $('#sbCol');
    sw.innerHTML = COLORS.map(c=>'<button type="button" class="sw" id="sbCol-'+c.id+'" data-v="'+c.id+'" aria-pressed="'+(c.id===S.color)+'" aria-label="'+c.name+'" title="'+c.name+'" style="--sw:'+c.hex+';--sw-ink:'+c.ink+'"><svg aria-hidden="true"><use href="#i-check"/></svg></button>').join('');
    function single(group, key, after){
      group.addEventListener('click', e=>{
        const b = e.target.closest('button[data-v]'); if(!b || S[key]===b.dataset.v) return;
        $$('button[data-v]', group).forEach(x=>x.setAttribute('aria-pressed', x===b ? 'true' : 'false'));
        S[key] = b.dataset.v; after(); syncCta(true); C.sfx('tick'); C.emit('sb:touch', key);
      });
    }
    single($('#sbSeg'), 'seg', ()=>{ S.variant = variantOf(S.name); render(['nav','hero','seg','goal'], true); say('segmento: '+SEGS[S.seg].label, SEGS[S.seg].secName+' montado'); site.scrollTo({top:0, behavior:C.reduced?'auto':'smooth'}); });
    single($('#sbGoal'), 'goal', ()=>{ render(['nav','hero','goal'], true); say('objetivo: '+GOALS[S.goal].label, 'botão principal virou "'+ctaLabel()+'"'); });
    single(sw, 'color', ()=>{ C.emit('sb:color', color().hex); paint(); say('cor: '+color().name, 'botões, logo e destaques repintados'); });
    const inp = $('#sbName'); let deb;
    inp.addEventListener('input', ()=>{
      S.name = inp.value; bindText(); syncCta(true); C.emit('sb:touch', 'name');
      const v = variantOf(S.name);
      if(S.seg==='restaurante' && v!==S.variant){ S.variant = v; render(['hero','seg'], true); say('nome parece '+(v==='padaria'?'padaria':v==='pizza'?'pizzaria':'restaurante'), 'cardápio trocado'); }
      else S.variant = v;
      clearTimeout(deb); deb = setTimeout(()=>say('nome: "'+cleanName()+'"', 'menu, título e endereço atualizados'), 650);
    });
    paint(); render(['nav','hero','seg','goal','foot'], false); bindText(); syncCta(false);
    say('modelo '+SEGS[S.seg].label+' carregado', 'menu, cardápio e botão de WhatsApp');
    fit();
    if(window.ResizeObserver){ new ResizeObserver(fit).observe(vp); } else window.addEventListener('resize', fit);
    const dev = $('#sbDev');
    if(dev){
      dev.addEventListener('click', ()=>{
        forceNarrow = !forceNarrow;
        dev.setAttribute('aria-pressed', forceNarrow ? 'true' : 'false');
        dev.querySelector('span').textContent = forceNarrow ? 'Ver no computador' : 'Ver no celular';
        C.sfx('tick');
        const br = dev.closest('.sb-browser');
        if(C.reduced || !br.animate){ fit(); return; }
        br.animate([{transform:'perspective(1400px) rotateY(0deg)'},{transform:'perspective(1400px) rotateY(80deg)', opacity:.3}], {duration:200, easing:'ease-in'}).finished.then(()=>{
          fit();
          br.animate([{transform:'perspective(1400px) rotateY(-80deg)', opacity:.3},{transform:'perspective(1400px) rotateY(0deg)', opacity:1}], {duration:320, easing:'cubic-bezier(.2,.8,.3,1.2)'});
        });
        say(forceNarrow ? 'tela de celular' : 'tela de computador', forceNarrow ? 'menu vira botão, tudo em uma coluna' : 'menu completo no topo');
      });
    }
  }

  /* =================== PASSOS =================== */
  const CARS = [
    ['Fiat','Pulse','Audace 1.0 Turbo',2022,45000,'Automático',94900,'#3e5670'],
    ['VW','Gol','Trend 1.0 G6',2014,152000,'Manual',38900,'#b9bcc0'],
    ['Ford','Ecosport','Titanium 2.0',2013,113000,'Automático',54900,'#1c1c1c'],
    ['Mitsubishi','ASX','2.0 4x2',2017,121000,'Automático',76900,'#b9bcc0'],
    ['Chevrolet','Prisma','LT 1.4',2012,265000,'Manual',32900,'#b9bcc0'],
    ['Chevrolet','Meriva','1.4',2009,122000,'Manual',29900,'#b9bcc0'],
    ['Fiat','Siena','1.0 Fire',2012,156000,'Manual',33900,'#1c1c1c'],
    ['Jeep','Renegade','Sport 1.8',2016,105000,'Automático',70900,'#6e6a64'],
    ['Chevrolet','Celta','Spirit 1.0',2008,240000,'Manual',26900,'#f2f2f2'],
    ['Fiat','Palio','1.0 Fire',2015,164000,'Manual',35900,'#f2f2f2']
  ].map(c=>({marca:c[0],modelo:c[1],versao:c[2],ano:c[3],km:c[4],cambio:c[5],preco:c[6],cor:c[7]}));
  function parcela(preco){ const P = preco*0.7, i = 0.0169, n = 48; return P*i/(1-Math.pow(1+i,-n)); }
  CARS.forEach(c=>c.pmt = parcela(c.preco));
  CARS.sort((a,b)=>b.preco-a.preco);
  function initPassos(){
    const list = $('#psList'), rng = $('#psRange');
    list.innerHTML = CARS.map((c,i)=>'<li class="ps-item" data-i="'+i+'"><div><div class="ps-row">'+carSvg(c.cor)+'<div><b>'+c.marca+' '+c.modelo+' '+c.versao+'</b><span class="meta">'+c.ano+' · '+C.num(c.km)+' km · '+c.cambio+'</span></div><div class="pr"><b>'+C.brl(c.pmt)+'/mês</b><span>à vista '+C.brl(c.preco)+'</span></div></div></div></li>').join('');
    let last = -1;
    function upd(){
      const v = +rng.value; rng.style.setProperty('--p', ((v-800)/(4500-800)*100)+'%'); rng.setAttribute('aria-valuetext', C.brl(v)+' por mês');
      $('#psOut').textContent = C.brl(v);
      let n = 0;
      $$('.ps-item', list).forEach(li=>{ const c = CARS[+li.dataset.i]; const ok = c.pmt <= v; if(ok) n++; li.classList.toggle('is-out', !ok); li.setAttribute('aria-hidden', ok ? 'false' : 'true'); });
      const nb = $('#psN'); nb.textContent = n;
      $('#psNtxt').textContent = n===1 ? 'carro cabe no seu bolso' : 'carros cabem no seu bolso';
      if(n!==last && last!==-1 && !C.reduced){ nb.classList.remove('bump'); void nb.offsetWidth; nb.classList.add('bump'); }
      last = n;
    }
    rng.addEventListener('input', upd); upd();
  }

  /* =================== RPG =================== */
  function pixel(rows){
    const w = Math.max(...rows.map(r=>r.length)); let s = '';
    rows.forEach((r,y)=>{ let x=0; while(x<r.length){ const c=r[x]; if(c==='.'){x++;continue;} let e=x; while(e<r.length && r[e]===c) e++; s += '<rect x="'+x+'" y="'+y+'" width="'+(e-x)+'" height="1" class="p-'+c+'"/>'; x=e; } });
    return '<svg viewBox="0 0 '+w+' '+rows.length+'" shape-rendering="crispEdges" aria-hidden="true">'+s+'</svg>';
  }
  const HERO = [
    ".....gggggg.......t.",
    "....gggggggg......t.",
    "....gsssssssg.....t.",
    "....ssdssdsss.....t.",
    "....sssssssss.....t.",
    ".....ssmmsss......t.",
    "......sssss......gtg",
    "...aaaaaaaaaa.....s.",
    "..aaaaacaaaaaa...ss.",
    ".aaaaaccaaaaaasssss.",
    ".ss.aaacaaaaaa......",
    ".ss.aaaaaaaaaa......",
    "....ggggggggg.......",
    "....aaaaaaaaa.......",
    "....aaaa.aaaa.......",
    "....aaa...aaa.......",
    "....ddd...ddd.......",
    "...dddd...dddd......"
  ];
  const BOSS = [
    "......rrrrrrrr........",
    "...rrrrrrrrrrrrrr.....",
    "..rrrrrrrrrrrrrrrr..xx",
    ".rrrwwwwrrrrrwwwwrr...",
    ".rrrwwddrrrrrwwddrr...",
    ".rrrwwddrrrrrwwddrr...",
    "xx..rrrrrrrrrrrrrrrr..",
    ".rrrrrrrrrrrrrrrrrr...",
    ".rrrkkrrkkrrkkrrkkr...",
    ".rrrrkkkkkkkkkkkkrr...",
    "...rrrrrrrrrrrrrrrrr.x",
    ".qqrrrrrrrrrrrrrrrqq..",
    ".qq.rrrrrrrrrrrrr.qq..",
    "x....qqrrrrrrrrqq.....",
    "......qq..qq..qq...xx.",
    ".......q...q...q......"
  ];
  const HEART = ['.mm.mm.','mmmmmmm','mmmmmmm','.mmmmm.','..mmm..','...m...'];
  const QS = [
    {q:'No Excel, qual fórmula soma os valores das células A1 até A5?', o:['=SOMA(A1:A5)','=SOMAR(A1-A5)','=TOTAL(A1;A5)','=MAIS(A1:A5)'], a:0},
    {q:'O que mais ajuda a IA a dar uma resposta boa?', o:['Escrever tudo em letras maiúsculas','Dar contexto e dizer o formato que você quer','Usar o mínimo de palavras possível','Repetir a mesma pergunta várias vezes'], a:1},
    {q:'Qual peça é a memória de curto prazo do computador, que se apaga quando ele desliga?', o:['HD','Processador','Memória RAM','Placa de vídeo'], a:2}
  ];
  const TIME = 35000;
  const G = {queue:[], hp:3, lives:3, cur:null, started:false, over:false, lock:false, t0:0, remain:TIME, raf:0, running:false};
  function rpgInit(){
    $('#rpgHero').innerHTML = pixel(HERO);
    $('#rpgBoss').innerHTML = pixel(BOSS);
    $('#rpgOpts').addEventListener('click', e=>{ const b = e.target.closest('.rpg-opt'); if(b) answer(+b.dataset.i); });
    $('#rpgRestart').addEventListener('click', ()=>{ rpgReset(); $('#rpgOpts .rpg-opt') && $('#rpgOpts .rpg-opt').focus(); });
    document.addEventListener('keydown', e=>{
      if(C.current!=='sistemas' || $('#pjPanel-rpg').hidden || G.over || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target; if(t && (t.tagName==='INPUT' || t.tagName==='TEXTAREA' || t.isContentEditable)) return;
      const k = 'abcd'.indexOf((e.key||'').toLowerCase()); if(k<0) return;
      const r = $('#rpg').getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight) return;
      e.preventDefault(); answer(k);
    });
    rpgReset();
  }
  function rpgReset(){
    G.queue = QS.map((q,i)=>i); G.hp = 3; G.lives = 3; G.started = false; G.over = false; G.lock = false; G.remain = TIME;
    stopTimer(); $('#rpgEnd').hidden = true;
    const boss = $('#rpgBoss'); boss.classList.remove('dead','hit');
    $('#rpgStatus').textContent = 'Responda para começar. São 35 segundos por pergunta.';
    drawHud(); ask();
  }
  function drawHud(){
    $('#rpgLives').innerHTML = [0,1,2].map(i=>pixel(HEART).replace('<svg', '<svg class="'+(i<G.lives?'':'lost')+'"')).join('');
    $('#rpgLives').parentElement.setAttribute('aria-label', 'Vidas: ' + G.lives + ' de 3');
    $('#rpgHp').style.width = (G.hp/3*100) + '%';
    $('#rpgHpBar').setAttribute('aria-valuenow', G.hp);
  }
  function ask(){
    G.cur = G.queue[0]; const q = QS[G.cur];
    $('#rpgQ').textContent = q.q;
    $('#rpgOpts').innerHTML = q.o.map((o,i)=>'<button type="button" class="rpg-opt" id="rpgOpt'+i+'" data-i="'+i+'"><kbd>'+'ABCD'[i]+'</kbd><span>'+esc(o)+'</span></button>').join('');
    G.remain = TIME; setTime(1); G.lock = false;
    if(G.started) startTimer();
  }
  function setTime(f){ const bar = $('#rpgTime'); bar.style.setProperty('--t', f); const w = bar.parentElement; w.classList.toggle('warn', f<0.3 && f>=0.15); w.classList.toggle('crit', f<0.15); }
  function startTimer(){
    if(G.running || G.over || !G.started) return;
    G.running = true; G.t0 = performance.now() - (TIME - G.remain);
    const tick = now=>{ if(!G.running) return; G.remain = Math.max(0, TIME - (now - G.t0)); setTime(G.remain/TIME); if(G.remain<=0){ G.running=false; answer(-1); return; } G.raf = requestAnimationFrame(tick); };
    G.raf = requestAnimationFrame(tick);
  }
  function stopTimer(){ G.running = false; cancelAnimationFrame(G.raf); }
  function fx(cls, txt){ const s = document.createElement('span'); s.className = cls; s.textContent = txt; $('#rpgFx').appendChild(s); setTimeout(()=>s.remove(), 1000); }
  function retrig(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function answer(i){
    if(G.over || G.lock) return;
    if(!G.started){ G.started = true; }
    G.lock = true; stopTimer();
    const q = QS[G.cur]; const btns = $$('.rpg-opt', $('#rpgOpts'));
    btns.forEach(b=>b.disabled = true);
    const ok = i === q.a;
    if(btns[q.a]) btns[q.a].classList.add('ok');
    if(!ok && i>=0 && btns[i]) btns[i].classList.add('bad');
    if(ok){
      G.queue.shift(); G.hp--;
      if(!C.reduced){ retrig($('#rpgHero'),'lunge'); setTimeout(()=>retrig($('#rpgBoss'),'hit'), 180); }
      setTimeout(()=>fx('dmg','-100'), C.reduced?0:200);
      $('#rpgStatus').textContent = 'Acertou! O Glitch perdeu 100 de vida.';
    } else {
      G.queue.push(G.queue.shift()); G.lives--;
      if(!C.reduced) retrig($('#rpgArena'),'shake');
      fx('ouch','-1 vida');
      $('#rpgStatus').textContent = (i<0 ? 'O tempo acabou. ' : 'Errou. ') + 'A certa era a letra ' + 'ABCD'[q.a] + '. Essa pergunta volta no fim.';
    }
    setTimeout(drawHud, C.reduced?0:250);
    later(()=>{
      if(G.hp<=0) return end(true);
      if(G.lives<=0) return end(false);
      ask(); const f = $('#rpgOpts .rpg-opt'); if(document.activeElement && document.activeElement.classList.contains('rpg-opt') && f) f.focus();
    }, C.reduced ? 700 : 1300);
  }
  function end(win){
    G.over = true; stopTimer();
    if(win) $('#rpgBoss').classList.add('dead');
    $('#rpgEndTitle').textContent = win ? 'Vitória!' : 'O Glitch escapou';
    $('#rpgEndTxt').textContent = win ? 'O Glitch foi derrotado e os reinos estão salvos.' : 'Suas vidas acabaram. Bora tentar de novo?';
    $('#rpgEndTitle').style.color = win ? '' : 'var(--danger)';
    $('#rpgEnd').hidden = false;
    $('#rpgStatus').textContent = win ? 'Vitória! Você venceu a batalha.' : 'Fim de jogo.';
    $('#rpgRestart').focus({preventScroll:true});
  }

  /* =================== ITALIANO =================== */
  const FA = [
    ['mai','mais','nunca','"Mais" em italiano é <em>più</em>.'],
    ['burro','burro','manteiga','O animal burro é <em>asino</em>.'],
    ['palestra','palestra','academia','Palestra em italiano é <em>conferenza</em>.'],
    ['squisito','esquisito','delicioso','Esquisito em italiano é <em>strano</em>.'],
    ['salire','sair','subir','Sair em italiano é <em>uscire</em>.'],
    ['negozio','negócio','loja','Negócio em italiano é <em>affare</em>.']
  ];
  function initIta(){
    const canSpeak = (()=>{ try{ return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; }catch(e){ return false; } })();
    $('#ita').innerHTML = FA.map((f,i)=>'<div class="fa" id="fa'+i+'">' +
      '<button type="button" class="fa-flip" id="faFlip'+i+'" aria-pressed="false" aria-label="'+f[0]+': parece '+f[1]+'. Toque para ver o significado.">' +
        '<span class="fa-in"><span class="fa-face fa-front"><span class="fa-word" lang="it">'+f[0]+'</span><span><span class="fa-lbl">parece</span><br><span class="fa-looks"><s>'+f[1]+'</s></span></span><span class="fa-hint"><svg aria-hidden="true"><use href="#sis-flip"/></svg>toque para virar</span></span>' +
        '<span class="fa-face fa-back"><span class="fa-word" lang="it" style="font-size:1.3rem">'+f[0]+'</span><span><span class="fa-lbl">significa</span><br><span class="fa-mean">'+f[2]+'</span></span><span class="fa-tip">'+f[3]+'</span></span></span>' +
      '</button>' +
      (canSpeak ? '<button type="button" class="fa-say" id="faSay'+i+'" data-w="'+f[0]+'" aria-label="Ouvir '+f[0]+' em italiano"><svg aria-hidden="true"><use href="#sis-speak"/></svg></button>' : '') +
    '</div>').join('');
    $('#ita').addEventListener('click', e=>{
      const flip = e.target.closest('.fa-flip');
      if(flip){ const card = flip.parentElement; const on = !card.classList.contains('on'); card.classList.toggle('on', on); flip.setAttribute('aria-pressed', on); const f = FA[+card.id.slice(2)];
        flip.setAttribute('aria-label', on ? f[0]+' significa '+f[2]+'. '+f[3].replace(/<[^>]+>/g,'') : f[0]+': parece '+f[1]+'. Toque para ver o significado.'); return; }
      const say = e.target.closest('.fa-say');
      if(say){
        try{
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(say.dataset.w); u.lang = 'it-IT'; u.rate = .9;
          const v = speechSynthesis.getVoices().find(v=>/^it/i.test(v.lang)); if(v) u.voice = v;
          $$('.fa-say').forEach(b=>b.classList.remove('speaking')); say.classList.add('speaking');
          u.onend = u.onerror = ()=>say.classList.remove('speaking');
          speechSynthesis.speak(u);
          setTimeout(()=>say.classList.remove('speaking'), 2500);
        }catch(err){ say.hidden = true; C.toast('O seu navegador não tem voz em italiano.'); }
      }
    });
  }

  /* =================== ARKENN =================== */
  const ARK = [
    {n:'Sightmark Presidio 1-10x26', d:'Luneta de ampliação variável', q:1},
    {n:'Sightmark Wolverine FSR 1x28', d:'Red dot', q:1},
    {n:'Inforce ARC 650', d:'Lanterna', q:1},
    {n:'Caixa empilhável 9mm', d:'Acessório impresso em 3D', q:2, f:1}
  ];
  function initArk(){
    const list = $('#arkList');
    function draw(){
      list.innerHTML = ARK.map((it,i)=>'<li class="'+(it.q?'':'zero')+'"><div class="ark-name"><b>'+it.n+'</b><span>'+it.d+'</span></div><div class="qty" role="group" aria-label="Quantidade de '+it.n+'"><button type="button" id="arkMinus'+i+'" data-i="'+i+'" data-d="-1" aria-label="Tirar '+(it.f?'uma ':'um ')+it.n+'"'+(it.q?'':' disabled')+'>−</button><output class="tnum" id="arkQ'+i+'" aria-live="polite">'+it.q+'</output><button type="button" id="arkPlus'+i+'" data-i="'+i+'" data-d="1" aria-label="Adicionar '+(it.f?'uma ':'um ')+it.n+'"'+(it.q>=20?' disabled':'')+'>+</button></div></li>').join('');
      msg();
    }
    function msg(){
      const sel = ARK.filter(i=>i.q>0); const units = sel.reduce((a,b)=>a+b.q,0);
      $('#arkCount').textContent = sel.length ? (units + (units===1?' unidade':' unidades') + ' em ' + sel.length + (sel.length===1?' item':' itens')) : 'nenhum item';
      $('#arkMsg').textContent = sel.length ? 'Olá! Vim pelo site da ARKENN e quero um orçamento:\n' + sel.map(i=>'• '+i.q+'x '+i.n).join('\n') + '\nPode me passar valores e prazo de entrega?' : 'Adicione um item para montar a mensagem.';
    }
    list.addEventListener('click', e=>{
      const b = e.target.closest('button[data-i]'); if(!b) return;
      const it = ARK[+b.dataset.i]; it.q = Math.max(0, Math.min(20, it.q + (+b.dataset.d)));
      const id = b.id; draw(); const nb = document.getElementById(id);
      if(nb && !nb.disabled) nb.focus(); else { const other = document.getElementById(id.includes('Minus') ? id.replace('Minus','Plus') : id.replace('Plus','Minus')); other && other.focus(); }
    });
    draw();
  }

  /* =================== ABAS =================== */
  const PJ_CTA = {
    'pjTab-passos':{t:'Quer um site que leve o cliente direto para o seu WhatsApp, como o da Passos?', l:'Quero um site assim para o meu negócio', m:'Oi, Matheus!\nVi o site da Passos no seu portfólio.\nQuero algo parecido para o meu negócio.'},
    'pjTab-rpg':{t:'Tem uma escola, curso ou treinamento que ficaria melhor em forma de jogo?', l:'Quero um app educativo assim', m:'Oi, Matheus!\nVi o RPG Explorer no seu portfólio.\nQuero um jogo ou app educativo para a minha escola ou curso.'},
    'pjTab-ita':{t:'Tem uma necessidade que nenhum app pronto resolve do seu jeito?', l:'Quero um app sob medida', m:'Oi, Matheus!\nVi o Caderno de Italiano no seu portfólio.\nQuero um app sob medida para uma necessidade minha ou da minha empresa.'},
    'pjTab-ark':{t:'Vende pelo WhatsApp e quer um catálogo que já mande o orçamento pronto?', l:'Quero um catálogo assim', m:'Oi, Matheus!\nVi o site da ARKENN no seu portfólio.\nQuero um catálogo com orçamento direto no WhatsApp para o meu negócio.'}
  };
  function pjCta(id){ const c = PJ_CTA[id]; if(!c) return; $('#pjCtaTxt').textContent = c.t; $('#pjWaLbl').textContent = c.l; $('#pjWa').href = C.wa(c.m); }
  let selectTab = ()=>{};
  function initTabs(){
    const tabs = $$('.pj-tab'), tl = $('#pjTabs');
    function select(t, focus){
      tabs.forEach(x=>{ const on = x===t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if(on && p.hidden){ p.hidden = false; if(!C.reduced){ p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in'); } } else if(!on) p.hidden = true; });
      if(focus) t.focus();
      t.scrollIntoView({block:'nearest', inline:'nearest', behavior:C.reduced?'auto':'smooth'});
      pjCta(t.id);
      C.emit('pj:tab', t);
      if(t.id==='pjTab-rpg') startTimer(); else stopTimer();
      if(t.id!=='pjTab-ita'){ try{ window.speechSynthesis && speechSynthesis.cancel(); }catch(e){} }
    }
    selectTab = select;
    pjCta('pjTab-passos');
    tl.addEventListener('click', e=>{ const t = e.target.closest('.pj-tab'); if(t) select(t, false); });
    tl.addEventListener('keydown', e=>{
      const i = tabs.indexOf(document.activeElement); if(i<0) return;
      let n = null;
      if(e.key==='ArrowRight') n = (i+1)%tabs.length; else if(e.key==='ArrowLeft') n = (i-1+tabs.length)%tabs.length; else if(e.key==='Home') n = 0; else if(e.key==='End') n = tabs.length-1;
      if(n!==null){ e.preventDefault(); select(tabs[n], true); }
    });
  }

  /* =================== AUTOMAÇÃO =================== */
  const INV = [
    {cli:'Mercado Vale Verde', nf:1038, v:1250, d:12},
    {cli:'Oficina Dois Irmãos', nf:1039, v:2380, d:-5},
    {cli:'Studio Lume Fotografia', nf:1040, v:890, d:0},
    {cli:'Construtora Morro Alto', nf:1041, v:7400, d:7},
    {cli:'Papelaria Ponto Azul', nf:1042, v:465, d:-18},
    {cli:'Academia Movimento Livre', nf:1043, v:1980, d:25},
    {cli:'Transportes Rota Sul', nf:1044, v:3150, d:-2},
    {cli:'Floricultura Jardim Bom', nf:1045, v:720, d:4}
  ];
  const fmtD = d => String(d.getDate()).padStart(2,'0') + '/' + String(d.getMonth()+1).padStart(2,'0');
  const dueOf = off => { const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+off); return d; };
  const rel = off => off===0 ? 'hoje' : off>0 ? 'em ' + off + (off===1?' dia':' dias') : 'há ' + (-off) + ((-off)===1?' dia':' dias');
  const AU = {running:false, done:false};
  let auSync = ()=>{};
  function auSideIdle(){
    $('#auSide').innerHTML = '<p class="au-q tnum">8<span>notas na fila</span></p><ul class="au-steps">' +
      ['Lê o vencimento de cada nota','Separa em dia, vence hoje e vencida','Escreve a cobrança das vencidas','Monta o relatório para você'].map(s=>'<li><svg aria-hidden="true"><use href="#i-check"/></svg>'+s+'</li>').join('') +
      '</ul><p class="small muted">Na versão para a sua empresa, a planilha ou o sistema de notas é lido sozinho todo dia e as mensagens saem pelo WhatsApp ou e-mail depois da sua aprovação.</p>';
  }
  function auTable(){
    $('#auBody').innerHTML = INV.map((r,i)=>{ const d = dueOf(r.d); return '<tr id="auRow'+i+'"><td><b>'+r.cli+'</b><span class="sub">NF '+r.nf+' · '+C.brl(r.v,2)+'</span></td><td>'+fmtD(d)+'<br><span class="sub">'+rel(r.d)+'</span></td><td><span class="st" id="auSt'+i+'">a verificar</span></td></tr>'; }).join('');
  }
  function draft(r){
    const days = -r.d;
    return 'Olá, pessoal da ' + r.cli + '! Tudo bem? A nota ' + r.nf + ', de ' + C.brl(r.v,2) + ', venceu em ' + fmtD(dueOf(r.d)) + ' (há ' + days + (days===1?' dia':' dias') + ') e ainda consta em aberto aqui. Se o pagamento já foi feito, pode desconsiderar. Se precisar da segunda via do boleto, é só responder esta mensagem. Obrigado!';
  }
  function auRun(){
    if(AU.running) return;
    AU.running = true; AU.done = false;
    const btn = $('#auRun'); btn.disabled = true; btn.querySelector('span').textContent = 'Rodando...';
    auTable(); C.emit('au:start');
    $('#auSide').innerHTML = '<p class="au-q tnum" id="auProg">0/8<span>notas analisadas</span></p><div class="au-msg" id="auMsg"><span class="au-to">Mensagem redigida</span><div class="au-bubble"><span class="muted">Nenhuma nota vencida até agora.</span></div></div>';
    const step = C.reduced ? 0 : 350; let drafts = 0, cnt = {ok:0,hoje:0,late:0}, lateSum = 0;
    function run(i){
      if(i >= INV.length) return finish();
      const row = $('#auRow'+i), st = $('#auSt'+i), r = INV[i];
      row.classList.add('scan'); st.textContent = 'verificando'; st.className = 'st busy'; C.emit('au:scan', row);
      const doIt = ()=>{
        row.classList.remove('scan');
        let cls, txt;
        if(r.d > 0){ cls='ok'; txt='em dia'; cnt.ok++; } else if(r.d===0){ cls='hoje'; txt='vence hoje'; cnt.hoje++; } else { cls='late'; txt='vencida'; cnt.late++; lateSum += r.v; }
        st.className = 'st ' + cls + (C.reduced?'':' pop'); st.textContent = txt;
        $('#auProg').firstChild.nodeValue = (i+1) + '/8';
        if(cls==='late'){
          drafts++;
          $('#auMsg').innerHTML = '<span class="au-to">Mensagem redigida '+drafts+' de 3 · para '+esc(r.cli)+'</span><div class="au-bubble'+(C.reduced?'':' fresh')+'">'+esc(draft(r))+'</div>';
          C.sfx('plim'); C.emit('au:late', row);
        }
        if(step) later(()=>run(i+1), 90); else run(i+1);
      };
      if(step) later(doIt, step); else doIt();
    }
    function finish(){
      AU.running = false; AU.done = true; C.emit('au:done'); C.sfx('done');
      btn.disabled = false; btn.querySelector('span').textContent = 'Rodar de novo';
      const max = 8;
      const sum = document.createElement('div'); sum.className = 'au-sum';
      sum.innerHTML = '<p class="done"><svg aria-hidden="true"><use href="#i-check"/></svg><span>8 notas analisadas, 3 cobranças redigidas, relatório pronto</span></p>' +
        '<div class="au-bars"><div>Em dia<i style="--w:'+(cnt.ok/max*100)+'%;--c:var(--accent)"></i><b class="tnum">'+cnt.ok+'</b></div><div>Vence hoje<i style="--w:'+(cnt.hoje/max*100)+'%;--c:var(--gold)"></i><b class="tnum">'+cnt.hoje+'</b></div><div>Vencidas<i style="--w:'+(cnt.late/max*100)+'%;--c:var(--danger)"></i><b class="tnum">'+cnt.late+'</b></div></div>' +
        '<p class="small muted">Total vencido no exemplo: <b style="color:var(--text)">'+C.brl(lateSum,2)+'</b>. As 3 mensagens ficam esperando a sua aprovação antes de sair.</p>';
      $('#auSide').appendChild(sum);
    }
    run(0);
  }
  function initAuto(){
    auTable(); auSideIdle();
    $('#auRun').addEventListener('click', auRun);
    const tasks = $('#auTasks'), other = $('#auOther'), wrap = $('#auOtherWrap');
    let task = 'Cobrança';
    function msg(){ const t = task==='Outra' ? (other.value.trim() || 'uma tarefa da minha empresa (te conto os detalhes)') : task; return 'Oi, Matheus!\nVi o robô de cobrança no seu portfólio.\nQuero automatizar: ' + t + '\nPode me mostrar como funcionaria na minha empresa?'; }
    function sync(setFloat){ const m = msg(); $('#auWa').href = C.wa(m); if(setFloat){ lastTouched = 'auto'; C.setWaMessage(m, 'Automatizar minha tarefa'); } }
    auSync = ()=>{ const m = msg(); C.setWaMessage(m, 'Automatizar minha tarefa'); };
    tasks.addEventListener('click', e=>{
      const b = e.target.closest('button[data-v]'); if(!b) return;
      $$('button[data-v]', tasks).forEach(x=>x.setAttribute('aria-pressed', x===b ? 'true':'false'));
      task = b.dataset.v; wrap.hidden = task!=='Outra'; if(task==='Outra') other.focus();
      sync(true);
    });
    other.addEventListener('input', ()=>sync(true));
    sync(false);
  }

  /* =================== VIEW =================== */
  C.onView('sistemas', {
    init(el){
      C.bindWa(el);
      initBuilder(el); initPassos(); rpgInit(); initIta(); initArk(); initTabs(); initAuto();
      const goB = ()=>{ scrollToEl($('#sisBuilder')); setTimeout(()=>$('#sbName').focus({preventScroll:true}), C.reduced?0:500); };
      $('#sisGoBuilder').addEventListener('click', goB);
      $$('.case-jump', el).forEach(b=>b.addEventListener('click', ()=>{ const t = document.getElementById(b.dataset.tab); selectTab(t, false); scrollToEl($('#pjTabs')); setTimeout(()=>t.focus({preventScroll:true}), C.reduced?0:500); }));
    },
    enter(el, data){
      fit();
      const intent = data && data.intent;
      if(intent==='auto') auSync();
      else if(lastTouched==='builder') syncCta(true);
      else if(lastTouched==='auto') auSync();
      if(!$('#pjPanel-rpg').hidden) startTimer();
      if(intent==='site'){
        setTimeout(()=>{ scrollToEl($('#sisBuilder')); setTimeout(()=>{ const i = $('#sbName'); i.focus({preventScroll:true}); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} }, C.reduced?0:550); }, 60);
      } else if(intent==='auto'){
        setTimeout(()=>scrollToEl($('#sisAuto')), 60);
      }
    },
    leave(){
      stopTimer();
      timers.forEach(t=>clearTimeout(t)); timers.clear();
      if(AU.running){ AU.running = false; const b = $('#auRun'); b.disabled = false; b.querySelector('span').textContent = 'Rodar automação'; auTable(); auSideIdle(); }
      if(!G.over && G.lock){ drawHud(); if(G.hp<=0) end(true); else if(G.lives<=0) end(false); else ask(); }
      try{ window.speechSynthesis && speechSynthesis.cancel(); }catch(e){}
    }
  });
}
/* A shell injeta as views antes do script do núcleo: espere o window.Caverna existir. */
if(window.Caverna) boot(); else document.addEventListener('DOMContentLoaded', boot, {once:true});
})();
