'use strict';
/* ============ ESTADO: o que a pessoa escolhe atravessa a caverna inteira ============ */
const ZAP='5547996370326';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t, suave=(a,b,v)=>{const t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const parado=matchMedia('(prefers-reduced-motion:reduce)').matches;
const E={nome:'',cor:'#2bdc74',modo:'site',ramo:'Alimentação',peca:'Chaveiro',base:'',rel:'',qtd:50,rab:null,gente:10,custo:45,tar:[4,3,3,0,3,0,0,1],fmt:'',itens:{site:false,peca:false,treino:false},msg:null};
const guarda=()=>{try{localStorage.setItem('caverna-da-tech',JSON.stringify(E))}catch(e){}};
const nome=()=>E.nome.trim()||'Sua Marca', temNome=()=>!!E.nome.trim();
const MARCA=[['Verde','#2bdc74'],['Azul','#3f8cff'],['Laranja','#ff8130'],['Rosa','#ff5a9e'],['Amarelo','#ffcb2e'],['Vermelho','#ff5546']];
const FILA=[['Verde','#2bdc74'],['Azul','#3f8cff'],['Laranja','#ff8130'],['Rosa','#ff5a9e'],['Amarelo','#ffcb2e'],['Vermelho','#ff5546'],['Branco','#f3f5f4'],['Preto','#1b201e']];
const nomeCor=h=>(FILA.find(c=>c[1]===h)||['da marca'])[0].toLowerCase();
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mistura=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(mix(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
const lum=h=>{const[r,g,b]=hex(h);return(r*299+g*587+b*114)/1000},claro=h=>lum(h)>125;
const RAMOS={
 'Alimentação':{a:'A',des:'pao',tit:['Pão quente','às seis da manhã'],sub:'Encomende pelo WhatsApp e retire sem fila.',bt:'Fazer meu pedido',menu:['Cardápio','Encomendas','Onde fica'],it:[['Pão italiano','R$ 18','pao'],['Bolo da semana','R$ 42','bolo'],['Café coado','R$ 7','cafe']],chat:'Oi! Vi no site o bolo da semana. Dá para guardar um para sábado?'},
 'Loja e varejo':{a:'A',des:'sacola',tit:['A coleção nova','chegou na loja'],sub:'Escolha pelo site, prove aqui, leve hoje.',bt:'Ver a coleção',menu:['Novidades','Tamanhos','Trocas'],it:[['Camiseta','R$ 79','camisa'],['Bolsa','R$ 149','sacola'],['Boné','R$ 59','bone']],chat:'Oi! Tem a camiseta do site no tamanho M?'},
 'Automóveis':{a:'B',des:'carro',tit:['O carro certo','na parcela certa'],sub:'Diga quanto quer pagar por mês e veja só o que cabe.',bt:'Ver os carros',menu:['Estoque','Simular','Meu usado'],it:[['Entrada de 30%'],['48 parcelas'],['Seu usado na troca']],chat:'Oi! Simulei no site o sedã prata. Posso ver hoje à tarde?'},
 'Indústria':{a:'B',des:'fabrica',tit:['Peça sob medida','no prazo combinado'],sub:'Mande o desenho e receba a proposta técnica.',bt:'Enviar desenho',menu:['Processos','Materiais','Qualidade'],it:[['Envio de desenho'],['Proposta técnica'],['Acompanhar pedido']],chat:'Bom dia! Enviei o desenho pelo site. Conseguem fazer 200 peças?'},
 'Clínica e saúde':{a:'C',des:'folha',tit:['Sua consulta','em um minuto'],sub:'Escolha o horário livre. A confirmação chega no celular.',bt:'Confirmar horário',menu:['Especialidades','Equipe','Convênios'],chat:'Olá! Marquei quinta às 14h30 pelo site. Preciso levar algum exame?'},
 'Serviços':{a:'C',des:'casa',tit:['Orçamento hoje','visita marcada'],sub:'Conte o que precisa e escolha o melhor dia.',bt:'Marcar a visita',menu:['O que fazemos','Trabalhos','Contato'],chat:'Oi! Marquei a visita pelo site. É para trocar o telhado da varanda.'}};
const TAR=['E-mails','Relatórios','Planilhas','Propostas','Atendimento','Pesquisa','Conteúdo','Atas'],TH=[4,3,3,2,3,2,2,1];
const PECAS=['Chaveiro','Placa de mesa','Medalha','Meu rabisco'],FORMATOS=['Workshop na empresa','Programa semanal','Mentoria VIP 1:1'];
/* o que estava salvo no navegador só entra depois de conferido campo a campo */
function confere(o){if(!o||typeof o!=='object')return;const um=(k,l)=>{if(l.includes(o[k]))E[k]=o[k]},num=(k,a,b)=>{const n=Math.round(Number(o[k]));if(Number.isFinite(n))E[k]=lim(n,a,b)},cores=FILA.map(c=>c[1]);
 if(typeof o.nome==='string')E.nome=o.nome.slice(0,22);um('cor',MARCA.map(c=>c[1]));um('modo',['site','robo']);um('ramo',Object.keys(RAMOS));um('peca',PECAS);um('base',['',...cores]);um('rel',['',...cores]);um('fmt',['',...FORMATOS]);num('qtd',1,300);num('gente',1,60);num('custo',15,150);
 if(Array.isArray(o.tar))E.tar=TH.map((h,i)=>o.tar[i]?h:0);if(o.itens&&typeof o.itens==='object')for(const k in E.itens)E.itens[k]=o.itens[k]===true;if(typeof o.msg==='string')E.msg=o.msg.slice(0,900);
 if(Array.isArray(o.rab))E.rab=o.rab.slice(0,60).map(t=>Array.isArray(t)?t.slice(0,600).filter(p=>Array.isArray(p)&&p.every(Number.isFinite)).map(p=>[lim(p[0],0,1),lim(p[1],0,1)]):[]).filter(t=>t.length)}
try{confere(JSON.parse(localStorage.getItem('caverna-da-tech')||'null'))}catch(e){}

const reais=n=>'R$ '+Math.round(n).toLocaleString('pt-BR');
const conta=()=>{const h=E.tar.reduce((a,b)=>a+b,0),m=h*.4*4.33*E.gente;return{h,m,rs:m*E.custo}};
const corBase=()=>E.base||E.cor, corRel=()=>E.rel||(lum(corBase())>190?'#1b201e':'#f3f5f4');

/* ============ TELAS desenhadas em canvas: o site da pessoa nasce aqui ============ */
const TIT=(p,w='expanded')=>`${w} 800 ${p}px Anybody, "Arial Black", sans-serif`, TX=(p,w=500)=>`${w} ${p}px Geologica, sans-serif`;
const nova=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function cabe(g,t,x,y,tam,max,f=TIT){let s=tam;g.font=f(s);while(g.measureText(t).width>max&&s>12){s-=2;g.font=f(s)}g.fillText(t,x,y);return s}
function facet(g,x,y,w,h,c=14){g.beginPath();g.moveTo(x+c,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h-c);g.lineTo(x+w-c,y+h);g.lineTo(x,y+h);g.lineTo(x,y+c);g.closePath()}
const DES={
 pao(g,a,b){g.fillStyle=a;g.beginPath();g.ellipse(0,8,96,58,0,0,7);g.fill();g.fillStyle=b;g.save();g.beginPath();g.ellipse(0,8,96,58,0,0,7);g.clip();g.fillRect(-100,36,200,40);g.restore();g.strokeStyle=b;g.lineWidth=9;g.lineCap='round';for(const x of[-46,-6,34]){g.beginPath();g.moveTo(x,-26);g.quadraticCurveTo(x+22,-8,x+14,18);g.stroke()}},
 bolo(g,a,b){g.fillStyle=a;g.fillRect(-80,-6,160,66);g.fillStyle=b;g.beginPath();g.moveTo(-86,-10);g.lineTo(86,-10);g.lineTo(86,14);for(let i=0;i<6;i++)g.quadraticCurveTo(72-i*29,40,57-i*29,14);g.lineTo(-86,14);g.fill();g.fillStyle=a;g.fillRect(-4,-48,8,36);g.beginPath();g.ellipse(0,-56,7,12,0,0,7);g.fill()},
 cafe(g,a,b){g.fillStyle=a;g.beginPath();g.moveTo(-62,-26);g.lineTo(50,-26);g.lineTo(38,56);g.lineTo(-50,56);g.fill();g.strokeStyle=a;g.lineWidth=13;g.beginPath();g.arc(52,10,24,-1.5,1.7);g.stroke();g.fillStyle=b;g.beginPath();g.ellipse(-6,-26,56,11,0,0,7);g.fill();g.strokeStyle=b;g.lineWidth=6;for(const x of[-28,4]){g.beginPath();g.moveTo(x,-46);g.bezierCurveTo(x+16,-58,x-14,-68,x+4,-82);g.stroke()}},
 sacola(g,a,b){g.strokeStyle=b;g.lineWidth=11;g.beginPath();g.arc(0,-32,34,3.14,0);g.stroke();g.fillStyle=a;g.beginPath();g.moveTo(-66,-34);g.lineTo(66,-34);g.lineTo(82,78);g.lineTo(-82,78);g.fill();g.fillStyle=b;g.beginPath();g.moveTo(26,-34);g.lineTo(66,-34);g.lineTo(82,78);g.lineTo(46,78);g.fill()},
 camisa(g,a,b){g.fillStyle=a;g.beginPath();g.moveTo(-34,-60);g.lineTo(-90,-28);g.lineTo(-68,14);g.lineTo(-46,2);g.lineTo(-46,70);g.lineTo(46,70);g.lineTo(46,2);g.lineTo(68,14);g.lineTo(90,-28);g.lineTo(34,-60);g.quadraticCurveTo(0,-30,-34,-60);g.fill();g.fillStyle=b;g.fillRect(-46,20,92,16)},
 bone(g,a,b){g.fillStyle=a;g.beginPath();g.arc(-8,22,64,3.14,0);g.fill();g.fillStyle=b;g.beginPath();g.moveTo(-72,22);g.lineTo(56,22);g.quadraticCurveTo(112,28,104,46);g.quadraticCurveTo(40,34,-72,40);g.fill()},
 carro(g,a,b){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,66,190,13,0,0,7);g.fill();g.fillStyle=a;g.beginPath();g.moveTo(-182,34);g.quadraticCurveTo(-186,-8,-138,-14);g.lineTo(-96,-20);g.quadraticCurveTo(-52,-72,2,-72);g.quadraticCurveTo(62,-72,96,-22);g.quadraticCurveTo(168,-14,180,10);g.lineTo(182,42);g.quadraticCurveTo(178,54,160,54);g.lineTo(-166,54);g.quadraticCurveTo(-182,52,-182,34);g.fill();g.fillStyle='#0c1512';g.beginPath();g.moveTo(-74,-20);g.quadraticCurveTo(-42,-58,-6,-58);g.lineTo(-6,-20);g.fill();g.beginPath();g.moveTo(6,-20);g.lineTo(6,-58);g.quadraticCurveTo(48,-56,74,-20);g.fill();g.fillStyle=b;g.fillRect(-176,2,360,5);g.fillStyle='#fff6cf';g.beginPath();g.ellipse(166,14,13,8,.2,0,7);g.fill();for(const x of[-108,106]){g.fillStyle='#0a100e';g.beginPath();g.arc(x,50,33,0,7);g.fill();g.fillStyle='#c9d2ce';g.beginPath();g.arc(x,50,18,0,7);g.fill();g.fillStyle='#0a100e';g.beginPath();g.arc(x,50,6,0,7);g.fill()}},
 fabrica(g,a,b){g.fillStyle=b;g.fillRect(74,-104,30,120);g.fillRect(122,-78,26,90);g.fillStyle=a;g.beginPath();g.moveTo(-170,70);g.lineTo(-170,-20);g.lineTo(-110,-62);g.lineTo(-110,-20);g.lineTo(-50,-62);g.lineTo(-50,-20);g.lineTo(10,-62);g.lineTo(10,-20);g.lineTo(170,-20);g.lineTo(170,70);g.fill();g.fillStyle='#0c1512';for(let i=0;i<6;i++)g.fillRect(-150+i*52,8,30,24);g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(90,-122);g.bezierCurveTo(100,-150,130,-140,140,-166);g.stroke()},
 folha(g,a,b){g.fillStyle=a;g.beginPath();g.moveTo(0,72);g.bezierCurveTo(-110,20,-84,-70,-30,-70);g.bezierCurveTo(-8,-70,0,-52,0,-44);g.bezierCurveTo(0,-52,8,-70,30,-70);g.bezierCurveTo(84,-70,110,20,0,72);g.fill();g.strokeStyle=b;g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(-78,2);g.lineTo(-30,2);g.lineTo(-14,-26);g.lineTo(10,30);g.lineTo(26,2);g.lineTo(78,2);g.stroke()},
 casa(g,a,b){g.fillStyle=a;g.fillRect(-70,-14,140,88);g.fillStyle=b;g.beginPath();g.moveTo(-96,-8);g.lineTo(0,-82);g.lineTo(96,-8);g.lineTo(80,8);g.lineTo(0,-54);g.lineTo(-80,8);g.fill();g.fillRect(-18,20,36,54)}};
function des(g,n,x,y,s,a,b){g.save();g.translate(x,y);g.scale(s,s);DES[n](g,a,b);g.restore()}
const telaSite=nova(1280,800), telaZap=nova(420,840);
/* p vai de 0 a 1: cada bloco entra no seu tempo, como se a página estivesse sendo montada */
function pintaSite(p){
 const g=telaSite.getContext('2d'),R=RAMOS[E.ramo],c=E.cor,esc=mistura(c,'#06100c',.82),cl=mistura(c,'#ffffff',.86),n=nome();
 const k=i=>{const t=lim(p*1.9-i*.13,0,1);return 1-Math.pow(1-t,3)};
 const bloco=(i,f)=>{const t=k(i);if(t<=0)return;g.save();g.globalAlpha=t;g.translate(0,(1-t)*70);f();g.restore()};
 g.textBaseline='alphabetic';g.textAlign='left';
 const botao=(t,x,y,bg,fg)=>{g.font=TX(25,600);const w=g.measureText(t).width+64;g.fillStyle=bg;facet(g,x,y,w,66,14);g.fill();g.fillStyle=fg;g.fillText(t,x+32,y+42);return w};
 const topo=(fg,bg,tg)=>bloco(0,()=>{g.fillStyle=fg;cabe(g,n,56,74,34,440);g.font=TX(21);let mx=1050;[...R.menu].reverse().forEach(m=>{mx-=g.measureText(m).width;g.fillText(m,mx,72);mx-=44});g.fillStyle=bg;facet(g,1090,40,136,50,12);g.fill();g.fillStyle=tg;g.font=TX(21,600);g.fillText('Chamar',1120,72)});
 const titulo=(x,y,fg,max)=>bloco(1,()=>{g.fillStyle=fg;let s=84;for(;s>30;s-=2){g.font=TIT(s);if(Math.max(...R.tit.map(q=>g.measureText(q).width))<=max)break}g.fillText(R.tit[0],x,y);g.fillText(R.tit[1],x,y+s*1.06)});
 if(R.a==='A'){
  g.fillStyle=c;g.fillRect(0,0,1280,800);const t=claro(c)?'#07130d':'#fff';
  g.fillStyle=mistura(c,'#000000',.1);g.beginPath();g.moveTo(760,0);g.lineTo(1280,0);g.lineTo(1280,800);g.lineTo(560,800);g.fill();
  topo(t,t,claro(c)?'#fff':'#07130d');titulo(56,230,t,650);
  bloco(2,()=>{g.fillStyle=t;g.font=TX(25);g.fillText(R.sub,56,380);botao(R.bt,56,416,t,claro(c)?'#fff':'#07130d')});
  bloco(2,()=>{g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(990,452,210,22,0,0,7);g.fill();des(g,R.des,990,300,2.1,'#fff',mistura(c,'#06100c',.55))});
  R.it.forEach((it,i)=>bloco(3+i*.8,()=>{const x=56+i*396;g.fillStyle='#fff';facet(g,x,548,376,212,24);g.fill();g.fillStyle=cl;facet(g,x+18,566,150,176,16);g.fill();des(g,it[2],x+93,654,.66,c,esc);g.fillStyle='#0b1511';cabe(g,it[0],x+188,640,29,176,z=>TX(z,600));g.font=TX(26);g.fillStyle='#4a5a52';g.fillText(it[1],x+188,680)}));
 }else if(R.a==='B'){
  g.fillStyle=esc;g.fillRect(0,0,1280,800);g.fillStyle=mistura(c,'#06100c',.68);g.beginPath();g.moveTo(0,560);g.lineTo(1280,430);g.lineTo(1280,800);g.lineTo(0,800);g.fill();
  topo('#fff',c,claro(c)?'#07130d':'#fff');titulo(56,226,'#fff',760);
  bloco(2,()=>{g.fillStyle='#d5dfda';g.font=TX(25);g.fillText(R.sub,56,372);botao(R.bt,56,408,c,claro(c)?'#07130d':'#fff')});
  bloco(2.4,()=>des(g,R.des,900,508,1.75,c,mistura(c,'#ffffff',.6)));
  R.it.forEach((it,i)=>bloco(3.6+i*.6,()=>{const x=56+i*396;g.fillStyle='rgba(255,255,255,.1)';facet(g,x,674,376,86,18);g.fill();g.fillStyle='#fff';g.font=TX(25,600);g.fillText(it[0],x+28,726)}));
 }else{
  g.fillStyle='#f4f8f6';g.fillRect(0,0,1280,800);g.fillStyle=cl;g.beginPath();g.moveTo(700,0);g.lineTo(1280,0);g.lineTo(1280,800);g.lineTo(620,800);g.fill();
  topo('#0b1511',c,claro(c)?'#07130d':'#fff');titulo(56,250,'#0b1511',590);
  bloco(2,()=>{g.fillStyle='#3c4d45';g.font=TX(23);g.fillText(R.sub.split('. ')[0].replace(/\.$/,'')+'.',56,396);g.fillText(R.sub.split('. ')[1]||'',56,430);botao(R.bt,56,470,c,claro(c)?'#07130d':'#fff')});
  bloco(2.4,()=>des(g,R.des,170,676,.95,c,esc));
  bloco(3,()=>{g.fillStyle='#fff';facet(g,760,150,464,600,30);g.fill();g.fillStyle='#0b1511';g.font=TIT(32);g.fillText('Horários livres',796,214)});
  ['Quarta','Quinta','Sexta'].forEach((d,i)=>bloco(3.4+i*.5,()=>{const y=270+i*158;g.fillStyle='#3c4d45';g.font=TX(23,600);g.fillText(d,796,y);[['9h00','10h30','16h00'],['8h30','14h30','17h00'],['9h30','11h00','15h00']][i].forEach((h,j)=>{const s=i===1&&j===1,x=796+j*132;g.fillStyle=s?c:'#e6eeea';facet(g,x,y+20,120,66,14);g.fill();g.fillStyle=s?(claro(c)?'#07130d':'#fff'):'#0b1511';g.font=TX(24,s?600:500);g.textAlign='center';g.fillText(h,x+60,y+62);g.textAlign='left'})}));
 }
}
function linhas(g,t,max){const o=[];let l='';for(const w of t.split(' ')){if(g.measureText(l+' '+w).width>max&&l){o.push(l);l=w}else l=l?l+' '+w:w}o.push(l);return o}
function pintaZap(p){
 const g=telaZap.getContext('2d'),c=E.cor,R=RAMOS[E.ramo];g.fillStyle='#e9efec';g.fillRect(0,0,420,840);
 g.fillStyle=mistura(c,'#06100c',.8);g.fillRect(0,0,420,128);g.fillStyle=c;g.beginPath();g.arc(62,76,30,0,7);g.fill();g.fillStyle=claro(c)?'#07130d':'#fff';g.font=TIT(30);g.textAlign='center';g.fillText(nome()[0].toUpperCase(),62,87);g.textAlign='left';g.fillStyle='#fff';cabe(g,nome(),108,74,27,290,s=>TX(s,600));g.font=TX(19);g.fillStyle='#b9c8c1';g.fillText('conversa vinda do site',108,102);
 const bal=(t,y,meu,a)=>{if(a<=0)return y;g.save();g.globalAlpha=a;g.font=TX(24);const L=linhas(g,t,268),h=L.length*32+34,x=meu?96:24;g.fillStyle=meu?mistura(c,'#ffffff',.55):'#fff';facet(g,x,y,300,h,16);g.fill();g.fillStyle='#0b1511';L.forEach((l,i)=>g.fillText(l,x+18,y+42+i*32));g.restore();return y+h+18};
 let y=bal(R.chat,164,false,lim(p*3-1,0,1));y=bal('Oi! '+nome()+' aqui. Já vou te responder.',y,true,lim(p*3-2,0,1));
}
/* Robô de cobrança: dados fictícios, em ciclo de 9 segundos */
const NOTAS=[['Mercado Avenida','R$ 1.280','vence em 6 dias',0],['Oficina do Beto','R$ 640','venceu há 4 dias',1],['Studio Lírio','R$ 2.150','vence em 12 dias',0],['Pousada da Serra','R$ 980','venceu há 11 dias',1],['Ferragens Itoupava','R$ 430','paga ontem',0]];
function pintaRobo(t){
 const g=telaSite.getContext('2d'),c=E.cor,f=parado?9:t%10,i=Math.floor(f/1.1);g.textAlign='left';g.fillStyle='#f4f8f6';g.fillRect(0,0,1280,800);g.fillStyle=mistura(c,'#06100c',.82);g.fillRect(0,0,1280,112);g.fillStyle='#fff';cabe(g,'Cobranças: '+nome(),56,72,36,760);
 g.fillStyle=c;facet(g,956,30,268,52,12);g.fill();g.fillStyle=claro(c)?'#07130d':'#fff';g.font=TX(22,600);g.fillText(i<5?'Conferindo notas':'Mensagens prontas',982,64);
 NOTAS.forEach((n,j)=>{const y=146+j*122,v=j<i,at=n[3]&&v;g.fillStyle=j===i?mistura(c,'#ffffff',.72):at?'#ffe6df':'#fff';facet(g,40,y,700,106,18);g.fill();g.fillStyle='#0b1511';g.font=TX(27,600);g.fillText(n[0],72,y+47);g.font=TX(22);g.fillStyle='#4a5a52';g.fillText(n[2],72,y+80);g.fillStyle='#0b1511';g.font=TX(26,500);g.fillText(n[1],420,y+62);if(v){g.fillStyle=at?'#c2391f':'#17603a';g.font=TX(23,600);g.fillText(at?'Atrasada':'Em dia',602,y+62)}});
 const M=[[1,'Oi, Beto! Tudo certo? A nota de R$ 640 venceu há 4 dias. Quer que eu mande um novo Pix?'],[3,'Oi, pessoal da Pousada! A nota de R$ 980 venceu há 11 dias. Prefere pagar em duas vezes?']];let y=146;
 M.forEach(([j,m])=>{const a=lim((f-(j+1)*1.1)/2,0,1);if(a<=0)return;g.fillStyle='#fff';facet(g,770,y,470,250,22);g.fill();g.fillStyle=mistura(c,'#06100c',.55);g.font=TX(20,600);g.fillText('Para '+NOTAS[j][0],800,y+44);g.fillStyle='#0b1511';g.font=TX(25);linhas(g,m.slice(0,Math.ceil(m.length*a)),410).forEach((l,q)=>g.fillText(l,800,y+88+q*35));y+=270});
}
/* Máscara da peça: vermelho é a base, verde é o relevo. A impressora empilha isso em camadas. */
const masc=nova(1024,512);
const RAB0=[[[.14,.78],[.34,.3],[.46,.52],[.6,.2],[.86,.78],[.14,.78]],[[.43,.78],[.43,.64],[.5,.57],[.57,.64],[.57,.78]]];
function ajusta(g,t,x,y,W,H,cor){const p=t.split(/\s+/);let m=null;for(let n=1;n<=Math.min(3,p.length);n++){const cor2=[];const alvo=t.length/n;let l='';for(const w of p){if(l&&cor2.length<n-1&&(l+' '+w).length>alvo+1){cor2.push(l);l=w}else l=l?l+' '+w:w}cor2.push(l);let s=260;for(;s>14;s-=4){g.font=TIT(s,cor2.length>1||t.length>9?'normal':'expanded');if(Math.max(...cor2.map(q=>g.measureText(q).width))<=W&&s*.98*cor2.length<=H)break}if(!m||s>m.s)m={s,l:cor2}}
 g.font=TIT(m.s,m.l.length>1||t.length>9?'normal':'expanded');g.textAlign='center';g.textBaseline='middle';g.fillStyle=cor;m.l.forEach((l,i)=>g.fillText(l,x,y+m.s*.05+(i-(m.l.length-1)/2)*m.s*.96));g.textBaseline='alphabetic';g.textAlign='left'}
function pintaMasc(){
 const g=masc.getContext('2d'),t=nome(),rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,1024,512);g.fillStyle='#f00';g.strokeStyle='#0f0';
 const furo=(x,y,r)=>{g.globalCompositeOperation='source-over';g.fillStyle='#000';g.beginPath();g.arc(x,y,r,0,7);g.fill()},rel=()=>{g.globalCompositeOperation='lighter'};
 if(E.peca==='Chaveiro'){rr(130,112,870,288,64);g.fill();g.beginPath();g.arc(118,256,94,0,7);g.fill();furo(104,256,42);rel();ajusta(g,t,574,256,720,216,'#0f0')}
 else if(E.peca==='Placa de mesa'){facet(g,24,66,976,380,54);g.fill();rel();g.lineWidth=13;facet(g,50,92,924,328,44);g.stroke();ajusta(g,t,512,256,800,240,'#0f0')}
 else if(E.peca==='Medalha'){g.beginPath();g.arc(512,54,48,0,7);g.fill();g.beginPath();g.arc(512,288,216,0,7);g.fill();furo(512,46,22);rel();g.lineWidth=14;g.beginPath();g.arc(512,288,190,0,7);g.stroke();ajusta(g,t,512,288,290,220,'#0f0')}
 else{rr(270,14,484,484,70);g.fill();furo(320,64,22);rel();g.lineWidth=26;g.lineCap=g.lineJoin='round';for(const r of(E.rab||RAB0)){g.beginPath();r.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](282+x*460,26+y*460));if(r.length===1)g.lineTo(283+r[0][0]*460,26+r[0][1]*460);g.stroke()}}
 g.globalCompositeOperation='source-over';
}

/* ============ A CAVERNA ============ */
const Z1=-66,Z2=-132,Z3=-202,ZF=-254; // sites, impressora, cristais, saída
let cena3d=null;
function abreCaverna(){
 const T=window.THREE;if(!T)return null;T.ColorManagement.enabled=false;
 const cv=$('#cena');let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){return null}
 R.outputColorSpace=T.LinearSRGBColorSpace;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.1,500);R.setClearColor('#050d0a');
 const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
 const ru=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=a=>a*a*(3-2*a),u=f(x-i),v=f(y-j),w=f(z-k),l=mix;return l(l(l(h3(i,j,k),h3(i+1,j,k),u),l(h3(i,j+1,k),h3(i+1,j+1,k),u),v),l(l(h3(i,j,k+1),h3(i+1,j,k+1),u),l(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)};
 let sem=7;const ac=()=>(sem=(sem*16807)%2147483647)/2147483647;
 const gs=(z,c,l)=>Math.exp(-(((z-c)/l)**2));
 const cx=z=>(3.2*Math.sin(z*.05)+1.3*Math.sin(z*.13+1.7))*suave(-14,-36,z), cy=z=>1.2*Math.sin(z*.07)*suave(-14,-36,z);
 const raio=z=>4.7+.5*Math.sin(z*.21)+2.2*gs(z,-6,7)+5.6*gs(z,Z1,15)+5*gs(z,Z2,13)+8.5*gs(z,Z3,17);
 const chao=z=>cy(z)-Math.min(raio(z),9.4)*.5;

 /* --- material único: lanterna, luzes das câmaras, eco e veios de circuito na pedra --- */
 const U={uT:{value:0},uDir:{value:new T.Vector3(0,0,-1)},uLan:{value:1},uLuz:{value:new T.Color(E.cor)},uEco:{value:new T.Vector4(0,0,-4,999)},uEcoF:{value:0},uNev:{value:new T.Color('#050d0a')},uNevF:{value:.024},
  uLP:{value:[new T.Vector3(0,0,-3),new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()]},uLC:{value:[0,1,2,3,4].map(()=>new T.Color(0,0,0))}};
 const VS=`attribute vec2 aV;attribute float aOn;varying vec3 vP,vR;varying vec2 vV;varying vec3 vN;varying float vOn;varying float vH;
 void main(){vec4 p=vec4(position,1.);vec3 n=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
 #endif
 vH=position.y;p=modelMatrix*p;vP=p.xyz;vR=vP-cameraPosition;vV=aV;vOn=aOn;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*p;}`;
 const FS=`uniform float uT,uLan,uEcoF,uNevF,uVeia,uEsp,uEmi;uniform vec3 uDir,uLuz,uNev,uBase;uniform vec4 uEco;uniform vec3 uLP[5];uniform vec3 uLC[5];
 varying vec3 vP,vR;varying vec2 vV;varying vec3 vN;varying float vOn;varying float vH;
 float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float circ(vec2 u){float bl=floor(u.x/6.),j=floor(u.y),f=fract(u.y);float a=floor(h1(vec2(j,bl))*3.),b=floor(h1(vec2(j+1.,bl))*3.);
  float x=u.x+mix(a,b,clamp(f*2.-.5,0.,1.)),la=floor(x),fx=abs(fract(x)-.5),q=u.y/3.+h1(vec2(la,7.))*3.,on=step(.5,h1(vec2(la,floor(q)))),w=fwidth(x)*1.2+.001;
  float l=smoothstep(.055+w,.055,fx)*on;float d=length(vec2(fx,(fract(q)-.12)*3.)),w2=w*1.5;
  float no=smoothstep(.26+w2,.26,d)*on;float vz=smoothstep(.13,.13+w2,d);return max(l*step(.12,fract(q)),no*vz)*smoothstep(.5,.12,w);}
 void main(){vec3 ca=cameraPosition,V=ca-vP;float dc=length(V);V/=dc;
 #ifdef LISO
 vec3 n=normalize(vN);
 #else
 vec3 n=normalize(cross(dFdx(vR),dFdy(vR)));
 #endif
 
 #ifdef LISO
 float fc=.5;
 #else
 float fc=.5+.5*sin(dot(n,vec3(17.3,23.9,31.1)));
 #endif
 vec3 cor=uBase*(.72+.56*fc);
 vec3 a=vec3(.03,.04,.037);vec3 L=ca+vec3(.5,-.4,0.)-vP;float d=length(L);L/=d;float cone=smoothstep(.84,.992,dot(-L,uDir)),df=max(dot(n,L),0.);
 a+=vec3(1.,.93,.8)*df*(.05+cone*1.15)*uLan*1.8/(1.+d*d*.013);
 float es=pow(max(dot(reflect(-L,n),V),0.),22.)*cone;
 for(int i=0;i<5;i++){vec3 l=uLP[i]-vP;float q=dot(l,l);l/=sqrt(q);float t=(max(dot(n,l),0.)*.92+.08)/(1.+q*.036);a+=uLC[i]*t;es+=pow(max(dot(reflect(-l,n),V),0.),18.)*t*length(uLC[i])*.35;}
 cor=cor*a+es*uEsp*(.5+.5*uLuz);
 float de=distance(vP,uEco.xyz),an=exp(-pow((de-uEco.w)*.62,2.))*uEcoF,ras=exp(-max(uEco.w-de,0.)*.16)*step(de,uEco.w)*uEcoF;
 if(uVeia>0.){float m=smoothstep(.42,.75,.5+.5*sin(vP.z*.31+sin(vV.x*.35)*2.));float pu=pow(.5+.5*sin(vP.z*.35+uT*1.5+vV.x*.2),10.);cor+=uLuz*circ(vV)*uVeia*(m*(.16+pu*.85)+an*2.2+ras*.7);}
 cor+=uLuz*an*(.05+.3*df);cor+=uLuz*uEmi;
 #ifdef CRISTAL
 float fr=pow(1.-abs(dot(n,V)),2.2);cor=mix(cor*.8+vec3(.03,.05,.045),uLuz*(.1+.62*vH*vH)*(.35+1.25*fc)+vec3(.5)*pow(vH,6.)*fc,vOn)+(vec3(.16,.2,.19)+uLuz*vOn*.5)*fr;
 #endif
 #ifdef CHEIO
 float ni=vOn*1.02+.012*sin(uT*2.6+vP.x*7.+vP.z*5.)*step(.02,vOn)*step(vOn,.97),lq=smoothstep(ni+.012,ni-.012,vH)*step(.02,vOn),me=exp(-pow((vH-ni)*34.,2.))*step(.02,vOn);
 float fq=pow(1.-abs(dot(n,V)),2.2);vec3 seco=cor*.75+vec3(.02,.035,.03)+vec3(.15,.19,.18)*fq;float nu=max(dot(n,V),0.);vec3 luzL=uLuz*(.1+.62*fc*fc+.22*nu*nu+.5*exp(-max(ni-vH,0.)*5.))*(.92+.08*sin(uT*2.+vP.y*3.))+(uLuz*.4+vec3(.42))*fq*(.4+.6*fc);
 cor=mix(seco,luzL,lq)+(uLuz*.7+vec3(.45))*me;
 #endif
 #ifdef VIDRO
 float fv=pow(1.-abs(dot(n,V)),2.6);cor=cor*.6+uLuz*fv*1.25;
 #endif
 cor=mix(cor,uNev,1.-exp(-pow(dc*uNevF,1.7)));gl_FragColor=vec4(cor,1.);}`;
 const mat=(base,o={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,defines:o.def||{},uniforms:{...U,uBase:{value:new T.Color(base)},uVeia:{value:o.veia||0},uEsp:{value:o.esp||0},uEmi:{value:o.emi||0}}});
 const PEDRA='#5d6b66',mRocha=mat(PEDRA,{veia:1,esp:.25}),mPedra=mat(PEDRA,{esp:.3}),mMetal=mat('#59645f',{esp:.6});
 const mLuz=new T.MeshBasicMaterial({color:E.cor}),luzes=[mLuz];

 /* --- túnel e morro da entrada, na mesma malha --- */
 {const N=44,zs=[],pos=[],av=[],idx=[],mor=9;for(let i=-mor;i<0;i++)zs.push(i);for(let z=1;z>ZF-4;z-=1.12)zs.push({z});
  zs.forEach((q,r)=>{const fora=typeof q==='number',s=fora?-q/mor:0,z=fora?1-7*s*s:q.z,ra=fora?5+Math.pow(s,.8)*9:raio(z);
   for(let i=0;i<=N;i++){const a=(i%N)/N*6.28318,ca=Math.cos(a),sa=Math.sin(a),px=ca*4,py=sa*4;let k=1+(ru(px*.5+9,py*.5+3,z*.34)-.5)*.62+(ru(px*1.3,py*1.3,z*.9+40)-.5)*.3;
    if(fora)k*=1+(ru(px*.7,py*.7,s*5+20)-.5)*.5*s;const pico=fora?1+.35*s*Math.max(sa,0)*(1-Math.abs(ca)*.6):1;
    let x=cx(z)+ca*ra*k*1.06,y=cy(z)+sa*ra*k*.92*pico,zz=z+(ru(px+5,py+8,z)-.5)*(fora?2*s+.4:.7);const f=chao(Math.min(z,0));y=Math.max(y,f+(ru(x*.6,1,zz*.6)-.5)*.5);
    pos.push(x,y,zz);av.push(i,z*.62)}
   if(r)for(let i=0;i<N;i++){const p=(r-1)*(N+1)+i,b=r*(N+1)+i;idx.push(p,b,p+1,b,b+1,p+1)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aV',new T.Float32BufferAttribute(av,2));g.setIndex(idx);g.computeVertexNormals();S.add(Object.assign(new T.Mesh(g,mRocha),{name:'rocha'}));
  const c=new T.PlaneGeometry(90,34,34,16);c.rotateX(-Math.PI/2);const p=c.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+(ac()-.5)*1.6,chao(0)-.12+(ac()-.5)*.42,p.getZ(i)+13+(ac()-.5)*1.4);S.add(new T.Mesh(c,mPedra))}
 /* instâncias: estalactites, lascas da boca e cristais */
 const inst=(geo,m,n)=>{const o=new T.InstancedMesh(geo,m,n);o.frustumCulled=false;S.add(o);return o},q0=new T.Quaternion(),v0=new T.Vector3(),v1=new T.Vector3(),m0=new T.Matrix4(),UP=new T.Vector3(0,1,0);
 {const g=new T.ConeGeometry(1,1,5,1);g.translate(0,.5,0);const o=inst(g,mPedra,170);for(let i=0;i<170;i++){const z=-16-ac()*(-16-ZF),teto=i%3,a=teto?Math.PI*(.24+ac()*.52):-Math.PI*(ac()<.5?.12+ac()*.1:.78+ac()*.1),r=raio(z),x=cx(z)+Math.cos(a)*r*1.02,y=teto?cy(z)+Math.sin(a)*r*.98:chao(z)-.2,l=(teto?.5+ac()*.34*r:.3+ac()*.16*r),w=.16+l*.17;q0.setFromUnitVectors(UP,v0.set((ac()-.5)*.3,teto?-1:1,(ac()-.5)*.3).normalize());m0.compose(v1.set(x,y,z),q0,v0.set(w,l,w));o.setMatrixAt(i,m0)}}
 {const o=inst(new T.OctahedronGeometry(1,0),mPedra,64);for(let i=0;i<64;i++){const a=-.18+ac()*3.5,r=5.7+ac()*4.6,x=Math.cos(a)*r*1.06,y=Math.max(Math.sin(a)*r*(1+.25*Math.max(Math.sin(a),0)),chao(0)),z=.9-(r-5.4)*.42+ac()*.8;q0.setFromUnitVectors(UP,v0.set(Math.cos(a)*.6-Math.sin(a)*(ac()-.2),Math.sin(a)+.5,.25+ac()*.3).normalize());m0.compose(v1.set(x,y,z),q0,v0.set(.42+ac()*.6,1+ac()*1.7,.42+ac()*.6));o.setMatrixAt(i,m0)}}
 const gCr=()=>{const g=new T.LatheGeometry([[0,0],[.2,0],[.24,.68],[0,1]].map(p=>new T.Vector2(...p)),6);return g};
 const mCr=mat('#2b3a34',{esp:1.1,def:{CRISTAL:1}});
 function cristais(l){const g=gCr(),on=new T.InstancedBufferAttribute(new Float32Array(l.length),1);g.setAttribute('aOn',on);const o=inst(g,mCr,l.length);l.forEach((c,i)=>{q0.setFromUnitVectors(UP,v0.set(...c.d).normalize());m0.compose(v1.set(...c.p),q0,v0.set(c.e*c.g,c.e,c.e*c.g));o.setMatrixAt(i,m0);on.array[i]=c.on||0});return on}
 {const l=[];for(let i=0;i<46;i++){const s=i%2?1:-1,x=s*(2.5+ac()*2.6);l.push({p:[x,chao(0)-.1,-.6+ac()*3.4],d:[s*(.15+ac()*.7),1,ac()*.4],e:.5+ac()*1.9,g:.8+ac()*.5,on:.35+ac()*.5})}
  for(let i=0;i<70;i++){const z=-22+ac()*(ZF+30),a=ac()*6.28,r=raio(z)*1.02,s=Math.sin(a);if(Math.abs(z-Z3)<20)continue;l.push({p:[cx(z)+Math.cos(a)*r,Math.max(cy(z)+s*r*.9,chao(z)-.1),z],d:[-Math.cos(a),-s+.2,(ac()-.5)],e:.5+ac()*1.1,g:.8+ac()*.5,on:.3+ac()*.6})}cristais(l)}
 /* câmara 3: um cristal por pessoa. As tarefas marcadas dizem até onde cada um enche. Os de trás fecham a passagem. */
 const NC=110,NP=60,NG=32,NQ=NP+NG,NL=20,NF=10,TQ=3.4;let onIA;
 {const l=[],y=chao(Z3);while(l.length<NC){const z=Z3-15+ac()*25,a=ac()*6.28,r=raio(z)*.99,s=Math.sin(a),p=[cx(z)+Math.cos(a)*r,Math.max(cy(z)+s*r*.88,chao(z)-.1),z];l.push({p,d:[-Math.cos(a)+(ac()-.5)*.6,p[1]<y+.3?1:-s,(ac()-.5)*.8],e:.9+ac()*2,g:.8+ac()*.5,k:Math.hypot(p[0]-cx(Z3),p[1]-y,z-Z3)})}l.sort((a,b)=>a.k-b.k);onIA=cristais(l)}
 const quartzos=[];
 for(let i=0;i<NP;i++){const a=i*2.39996,r=.64*Math.sqrt(i+.3),x=Math.cos(a)*r*1.18,zz=Math.sin(a)*r*.62;quartzos.push({p:new T.Vector3(cx(Z3)+x,chao(Z3)-.2,Z3+zz),d:new T.Vector3(x*.13+(ac()-.5)*.2,1,zz*.14+(ac()-.5)*.2).normalize(),e:(5.3-r*.64)*(.6+ac()*.52),g:.52+ac()*.3})}
 for(let i=0;i<NG;i++){const z=Z3-9.5-ac()*3.4,a=i/NG*6.283+ac()*.2,R1=raio(z)*.97,s=Math.sin(a),p=new T.Vector3(cx(z)+Math.cos(a)*R1,Math.max(cy(z)+s*R1*.88,chao(z)-.2),z),al=new T.Vector3(cx(z)+(ac()-.5)*2.4,cy(z)+.2+(ac()-.5)*2,z+(ac()-.3)*1.6);quartzos.push({p,d:al.clone().sub(p).normalize(),e:al.distanceTo(p)*(.82+ac()*.3),g:.19+ac()*.15,porta:true})}
 quartzos.forEach(q=>{q.n=0;q.c=.4;q.v=0;q.t=0;q.toca=-9;q.lim=4.4+ac()*1.6;q.q=new T.Quaternion().setFromUnitVectors(UP,q.d)});
 const mCh=mat('#2f3f39',{esp:1.1,def:{CHEIO:1}}),gQ=gCr(),onQ=new T.InstancedBufferAttribute(new Float32Array(NQ),1);gQ.setAttribute('aOn',onQ);const iQ=inst(gQ,mCh,NQ);iQ.instanceMatrix.setUsage(T.DynamicDrawUsage);
 /* estilhaços: cada cristal guarda 20 lascas e 10 faíscas, e tudo volta para o lugar se a pessoa voltar */
 const NE=NQ*NL,gE=new T.InstancedBufferGeometry(),oE=new T.OctahedronGeometry(1,0);gE.setAttribute('position',oE.attributes.position);gE.instanceCount=NE;
 const at=(g,n,t,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(t*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a},eP=at(gE,'iP',NE,3),eV=at(gE,'iV',NE,3),eA=at(gE,'iA',NE,4),eS=at(gE,'iS',NE,3),eT=at(gE,'iT',NE,2);
 const mE=mat('#2f3f39',{esp:1.1,def:{CRISTAL:1}});mE.uniforms.uChao={value:chao(Z3)};
 mE.vertexShader=`attribute vec3 iP,iV,iS;attribute vec4 iA;attribute vec2 iT;uniform float uChao;varying vec3 vP,vR;varying vec2 vV;varying vec3 vN;varying float vOn;varying float vH;
 vec3 gira(vec3 p,vec3 k,float a){float c=cos(a),s=sin(a);return p*c+cross(k,p)*s+k*dot(k,p)*(1.-c);}
 void main(){float t=iT.x,q=(1.-exp(-1.5*t))/1.5;vec3 p=gira(position*iS,iA.xyz,iA.w*q*2.2)*step(.0001,t)*(1.-smoothstep(${(TQ-1).toFixed(1)},${TQ.toFixed(1)},t));
 vec3 c=iP+iV*q*2.1+vec3(0.,-1.5*t*t,0.);c.y=max(c.y,uChao+.1+iS.x*.5);p*=smoothstep(.7,3.4,distance(c,cameraPosition));p+=c;vP=p;vR=p-cameraPosition;vV=vec2(0.);vN=vec3(0.,1.,0.);vOn=iT.y;vH=.55+.35*position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
 const lascas=new T.Mesh(gE,mE);lascas.frustumCulled=false;S.add(lascas);
 const NZ=NQ*NF,gZ=new T.BufferGeometry(),zA=(n,k)=>{const a=new T.BufferAttribute(new Float32Array(NZ*k),k);a.setUsage(T.DynamicDrawUsage);gZ.setAttribute(n,a);return a},zP=zA('position',3),zV=zA('iV',3),zT=zA('iT',2);
 const uFa={uLuz:U.uLuz,uPx:{value:1}},faiscas=new T.Points(gZ,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:uFa,vertexShader:`attribute vec3 iV;attribute vec2 iT;uniform float uPx;varying float vA;void main(){float t=iT.x,q=(1.-exp(-2.*t))*.5;vec3 p=position+iV*q*2.4+vec3(sin(t*2.6+iV.x*9.)*.35,.55*t,-1.25*t*t);vec4 v=viewMatrix*vec4(p,1.);vA=smoothstep(0.,.12,t)*(1.-smoothstep(1.8,${TQ.toFixed(1)},t))*iT.y*smoothstep(.3,1.6,-v.z);gl_PointSize=min(uPx*46./-v.z,26.*uPx)*step(.0001,t);gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform vec3 uLuz;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4((uLuz+vec3(.35)*smoothstep(.2,0.,d))*pow(smoothstep(.5,0.,d),1.6)*vA,1.);}`}));faiscas.frustumCulled=false;S.add(faiscas);
 const X1=new T.Vector3(),X2=new T.Vector3(),X3=new T.Vector3();
 function estilhaca(q,i){ // sorteia as lascas no instante da quebra, no tamanho que o cristal tem agora
  const alt=q.e*q.c,lar=q.e*q.g*.2*mix(.6,1,q.c);X1.set(1,0,0).applyQuaternion(q.q);X2.set(0,0,1).applyQuaternion(q.q);
  for(let j=0;j<NL;j++){const k=i*NL+j,h=(j+.5)/NL,a=j*2.4+i,ra=lar*(h>.75?.35:.7),ca=Math.cos(a)*ra,sa=Math.sin(a)*ra,x=q.p.x+q.d.x*alt*h+X1.x*ca+X2.x*sa,y=q.p.y+q.d.y*alt*h+X1.y*ca+X2.y*sa,z=q.p.z+q.d.z*alt*h+X1.z*ca+X2.z*sa;eP.setXYZ(k,x,y,z);
   X3.set(x-cx(z)+(ac()-.5)*1.6,y-cy(z)+1+(ac()-.5)*1.8,(ac()-.62)*2.6).normalize().multiplyScalar(1.7+ac()*3.6);eV.setXYZ(k,X3.x,X3.y+.9,X3.z);X3.set(ac()-.5,ac()-.5,ac()-.5).normalize();eA.setXYZW(k,X3.x,X3.y,X3.z,2+ac()*6);const w=Math.min(lar*(.34+ac()*.5),.3);eS.setXYZ(k,w,w*(1.2+ac()*1.7),w*(.5+ac()*.5));eT.setXY(k,0,h<q.n?.55+.45*ac():.06)}
  for(let j=0;j<NF;j++){const k=i*NF+j,h=ac();zP.setXYZ(k,q.p.x+q.d.x*alt*h,q.p.y+q.d.y*alt*h,q.p.z+q.d.z*alt*h);zV.setXYZ(k,(ac()-.5)*4.5,ac()*2.6,(ac()-.6)*3.4);zT.setXY(k,0,q.n>.02?.5+ac()*.5:0)}
  for(const b of[eP,eV,eA,eS,zP,zV])b.needsUpdate=true}

 /* --- brilhos falsos no lugar de pós-processamento: leve no celular --- */
 const cg=nova(128,128);{const g=cg.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.42)');r.addColorStop(.6,'rgba(255,255,255,.09)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}
 const tHalo=new T.CanvasTexture(cg),halo=(s,o,pai=S)=>{const m=new T.SpriteMaterial({map:tHalo,color:E.cor,opacity:o,blending:T.AdditiveBlending,depthWrite:false,transparent:true});luzes.push(m);const h=new T.Sprite(m);h.scale.setScalar(s);pai.add(h);return h};

 /* --- cérebro: metade pedra viva, metade circuito --- */
 const cer=new T.Group(),esq=new T.Group(),dir=new T.Group();cer.position.set(0,.45,-3);cer.scale.setScalar(2.05);cer.add(esq,dir);S.add(cer);
 {const g=new T.SphereGeometry(1,190,130),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=3.1,wx=ru(x*2+5,y*2,z*2)*1.7,wy=ru(x*2,y*2+9,z*2)*1.7,n=ru(x*f+wx+20,y*f+wy+20,z*f+wx+20),s=suave(0,.17,Math.abs(n-.5)),k=.86+.15*Math.pow(s,.7)+.05*ru(x*3,y*3,z*3);x*=k*.94;y*=k*.9;z*=k*1.02;p.setXYZ(i,Math.min(x,-.035),y,z)}g.computeVertexNormals();esq.add(new T.Mesh(g,mat('#a9b5af',{esp:.8,def:{LISO:1}})));
  const v=new T.SphereGeometry(.93,60,44),q=v.attributes.position;for(let i=0;i<q.count;i++){const a=Math.atan2(q.getY(i),q.getX(i)),b=1+.035*Math.abs(Math.sin(a*6.5));q.setXYZ(i,Math.max(q.getX(i)*b*.96,.035),q.getY(i)*b*.94,q.getZ(i))}v.computeVertexNormals();dir.add(new T.Mesh(v,mat('#0d1a15',{esp:.5,def:{LISO:1,VIDRO:1}})));
  const sup=(x,y,s)=>new T.Vector3(x,y,s*Math.sqrt(Math.max(.02,.86-x*x*1.02-y*y*1.06))+s*.05),tr=[[[.1,.72],[.1,.36],[.1,-.1]],[[.1,.36],[.24,.36],[.42,.6]],[[.1,.22],[.36,.22],[.5,.36],[.68,.36]],[[.1,.06],[.52,.06]],[[.1,-.06],[.4,-.06],[.5,-.14],[.8,-.14]],[[.1,-.18],[.3,-.18],[.46,-.36],[.66,-.36]],[[.1,-.3],[.2,-.3],[.36,-.52],[.36,-.66]],[[.1,-.14],[.1,-.76]],[[.24,.36],[.3,.36],[.58,.12],[.74,.12]]];
  for(const s of[1,-1])for(const t of tr){const P=[];t.forEach((a,i)=>{if(i){const b=t[i-1];for(let j=1;j<=6;j++)P.push(sup(mix(b[0],a[0],j/6),mix(b[1],a[1],j/6),s))}else P.push(sup(a[0],a[1],s))});dir.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),P.length*2,.013,6),mLuz));const f=P[P.length-1],an=new T.Mesh(new T.TorusGeometry(.052,.015,8,22),mLuz);an.position.copy(f);an.lookAt(f.clone().multiplyScalar(2));dir.add(an)}
  const corte=new T.Mesh(new T.RingGeometry(.86,.885,70),mLuz);corte.rotation.y=Math.PI/2;corte.position.x=.03;corte.scale.set(1.02,.95,1);dir.add(corte)}
 const haCer=halo(9.5,.42);haCer.position.set(0,.3,-4.4);
 const pod=new T.Group();pod.position.set(0,chao(0),-3);S.add(pod);for(const[r,h,y]of[[2.3,.3,.1],[1.9,.28,.38]]){const c=new T.Mesh(new T.CylinderGeometry(r,r*1.04,h,48),mPedra);c.position.y=y;pod.add(c);const a=new T.Mesh(new T.TorusGeometry(r*.98,.022,6,70),mLuz);a.rotation.x=Math.PI/2;a.position.y=y+h/2;pod.add(a)}
 const haPod=halo(4.6,.6);haPod.position.set(0,chao(0)+.6,-3);

 /* --- câmara 1: a pedra que vira tela --- */
 const laje=new T.Group();laje.position.set(cx(Z1),cy(Z1)+.35,Z1);S.add(laje);
 const tx=c=>{const t=new T.CanvasTexture(c);t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t},tSite=tx(telaSite),tZap=tx(telaZap);
 {const g=new T.BoxGeometry(8,9.6,1,9,11,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),b=Math.max(Math.abs(x)/4,Math.abs(y)/4.8)>.98?1:0;p.setXYZ(i,x+(ru(x*2,y*2,z)-.5)*.9*b,y-2.05+(ru(x*2+7,y*2,z)-.5)*.9*b,z+(ru(x*2,y*2+7,z)-.5)*(z>0?b*.5-.06:.8))}laje.add(new T.Mesh(g,mPedra));
  const t=new T.Mesh(new T.PlaneGeometry(6.9,4.3125),new T.MeshBasicMaterial({map:tSite}));t.position.z=.66;laje.add(t);
  const b=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-3.5,-2.2],[3.5,-2.2],[3.5,2.2],[-3.5,2.2]].map(a=>new T.Vector3(...a,.67))),new T.LineBasicMaterial({color:E.cor}));luzes.push(b.material);laje.add(b)}
 const fone=new T.Group();laje.add(fone);{const c=new T.Mesh(new T.BoxGeometry(1.38,2.66,.12),new T.MeshBasicMaterial({color:'#0a100d'})),t=new T.Mesh(new T.PlaneGeometry(1.26,2.52),new T.MeshBasicMaterial({map:tZap}));t.position.z=.07;fone.add(c,t)}
 const haLaje=halo(13,.2,laje);haLaje.position.z=-1.2;

 /* --- câmara 2: impressora e peça em camadas de verdade --- */
 const imp=new T.Group();imp.position.set(cx(Z2),cy(Z2)-1.5,Z2);S.add(imp);
 const cx3=(w,h,d,m,x,y,z,pai=imp)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);pai.add(o);return o};
 {const g=new T.CylinderGeometry(3.9,4.9,4.4,9,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*(1+(ru(p.getX(i),p.getY(i),p.getZ(i))-.5)*.2),p.getY(i)-2.62,p.getZ(i)*(1+(ru(p.getX(i)+4,p.getY(i),p.getZ(i))-.5)*.2));imp.add(new T.Mesh(g,mPedra));
  const c=nova(512,512),q=c.getContext('2d');q.fillStyle='#141c19';q.fillRect(0,0,512,512);q.strokeStyle='#2c3b35';q.lineWidth=2;for(let i=0;i<=16;i++){q.beginPath();q.moveTo(i*32,0);q.lineTo(i*32,512);q.moveTo(0,i*32);q.lineTo(512,i*32);q.stroke()}const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}),b=new T.Mesh(new T.PlaneGeometry(5,4.2),m);b.rotation.x=-Math.PI/2;b.position.y=.02;imp.add(b);cx3(5.1,.16,4.3,mMetal,0,-.07,0);cx3(6.9,.34,1.1,mMetal,0,-.28,0);for(const x of[-3.2,3.2])cx3(.34,4.7,.42,mMetal,x,2.1,-.1)}
 const viga=new T.Group();imp.add(viga);cx3(6.7,.32,.3,mMetal,0,.95,-.1,viga);const cab=new T.Group();viga.add(cab);cx3(.86,.92,.62,mMetal,0,.93,.22,cab);{const b=new T.Mesh(new T.ConeGeometry(.15,.34,8),mMetal);b.rotation.x=Math.PI;b.position.set(0,.3,.22);cab.add(b);const l=new T.Mesh(new T.PlaneGeometry(.5,.12),mLuz);l.position.set(0,1.05,.54);cab.add(l)}
 const haBico=halo(1.1,.9,cab);haBico.position.set(0,.12,.22);
 const NB=15,NR=9,NT=NB+NR,ALT=.028,tM=new T.CanvasTexture(masc);tM.anisotropy=8;
 const uPc={tM:{value:tM},uN:{value:0},uCB:{value:new T.Color()},uCR:{value:new T.Color()},uL:{value:1}};
 const gP=new T.PlaneGeometry(4.5,2.25);gP.setAttribute('aI',new T.InstancedBufferAttribute(new Float32Array(NT).map((_,i)=>i),1));
 const pc=new T.InstancedMesh(gP,new T.ShaderMaterial({side:T.DoubleSide,uniforms:uPc,vertexShader:`attribute float aI;varying float vI;varying vec2 vU;varying vec3 vN2,vW;void main(){vI=aI;vU=uv;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vN2=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D tM;uniform float uN,uL;uniform vec3 uCB,uCR;varying float vI;varying vec2 vU;varying vec3 vN2,vW;void main(){if(vI>uN)discard;if(vI>uN-1.&&vU.x>fract(uN)&&uN<${NT}.)discard;vec4 m=texture2D(tM,vU);bool r=vI>${NB}.-.5;if((r?m.g:m.r)<.5)discard;vec3 c=r?uCR:uCB;
  float s=1.;if(abs(vI-${NB-1}.)<.1&&uN>${NB}.)s-=.42*smoothstep(.0,.9,texture2D(tM,vU+vec2(-.007,.016)).g)*(1.-m.g);bool topo=abs(vI-${NB-1}.)<.1||abs(vI-${NT-1}.)<.1||vI>uN-1.01;float bor=smoothstep(.98,.5,r?m.g:m.r);
  vec3 L=normalize(vec3(.35,.9,.55)),V=normalize(cameraPosition-vW);float d=max(dot(vN2,L),0.),e=pow(max(dot(reflect(-L,vN2),V),0.),26.);
  c*=(topo?.52+.44*d:(mod(vI+.1,2.)<1.?.46:.64));c*=s;c+=bor*.12*c;if(topo)c+=e*.2+.02*sin((vU.x+vU.y)*620.)*(.3+c);gl_FragColor=vec4(c*uL,1.);}`}),NT);
 pc.frustumCulled=false;for(let i=0;i<NT;i++)pc.setMatrixAt(i,m0.makeTranslation(0,0,i*ALT));const suporte=new T.Group();suporte.add(pc);imp.add(suporte);
 let ini=-1,giro=0,giroV=0,tFim=0;

 /* --- saída: o vale ao amanhecer --- */
 {const c=nova(2048,1024),g=c.getContext('2d');let r=g.createLinearGradient(0,0,0,1024);r.addColorStop(0,'#5d9fb0');r.addColorStop(.36,'#a9d3cf');r.addColorStop(.56,'#f6e3bd');r.addColorStop(.68,'#f9c98d');g.fillStyle=r;g.fillRect(0,0,2048,1024);r=g.createRadialGradient(1100,600,20,1100,600,620);r.addColorStop(0,'rgba(255,250,226,1)');r.addColorStop(.1,'rgba(255,240,196,.85)');r.addColorStop(1,'rgba(255,226,170,0)');g.fillStyle=r;g.fillRect(0,0,2048,1024);
  g.fillStyle='rgba(255,252,240,.55)';for(const[x,y,w]of[[260,240,330],[1500,180,420],[1750,330,240],[720,330,260]]){g.beginPath();g.ellipse(x,y,w,13,0,0,7);g.ellipse(x+w*.3,y-14,w*.5,12,0,0,7);g.fill()}
  const serra=(g,y,amp,f,s,W=2048,H=1024)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,y-amp*(ru(x*f,s,0)*.7+ru(x*f*3.1,s+5,0)*.25+ru(x*f*9,s+9,0)*.06));g.lineTo(W,H);g.fill()};
  [['#dcc9a4',690,150,.0032,1],['#b5bd9b',730,150,.004,4],['#86a68d',776,140,.005,7]].forEach(([k,y,a,f,s])=>{g.fillStyle=k;serra(g,y,a,f,s);const n=g.createLinearGradient(0,y-60,0,y+50);n.addColorStop(0,'rgba(255,240,208,0)');n.addColorStop(1,'rgba(255,240,208,.6)');g.fillStyle=n;g.fillRect(0,y-60,2048,110)});
  const ceu=new T.Mesh(new T.PlaneGeometry(230,115),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));ceu.position.set(cx(ZF),7,ZF-84);S.add(ceu);
  const d=nova(2048,760),h=d.getContext('2d');h.fillStyle='#4f8371';serra(h,300,170,.004,12,2048,760);r=h.createLinearGradient(0,230,0,430);r.addColorStop(0,'rgba(250,232,196,0)');r.addColorStop(1,'rgba(250,232,196,.75)');h.globalCompositeOperation='source-atop';h.fillStyle=r;h.fillRect(0,0,2048,760);h.globalCompositeOperation='source-over';
  h.fillStyle='#2f6352';serra(h,470,120,.0034,17,2048,760);h.fillStyle='#285747';h.fillRect(0,420,2048,340);h.fillStyle='#f7dcae';h.beginPath();h.moveTo(1190,392);h.bezierCurveTo(1090,424,1330,440,1170,482);h.bezierCurveTo(1030,520,1240,560,1130,760);h.lineTo(1290,760);h.bezierCurveTo(1330,590,1130,540,1236,490);h.bezierCurveTo(1390,436,1150,420,1206,392);h.fill();
  h.fillStyle='#1d4638';h.beginPath();h.moveTo(0,760);h.lineTo(0,400);h.quadraticCurveTo(620,410,1010,520);h.quadraticCurveTo(1110,560,1090,760);h.fill();h.beginPath();h.moveTo(2048,760);h.lineTo(2048,400);h.quadraticCurveTo(1560,410,1330,520);h.quadraticCurveTo(1290,600,1300,760);h.fill();
  const casa=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);h.fillStyle='#f3e6cf';h.fillRect(-34,-40,68,42);h.beginPath();h.moveTo(-34,-40);h.lineTo(0,-84);h.lineTo(34,-40);h.fill();h.strokeStyle='#5b3322';h.lineWidth=4;h.lineCap='butt';h.beginPath();for(const k of[-32,-11,11,32]){h.moveTo(k,2);h.lineTo(k,-40)}h.moveTo(-34,-40);h.lineTo(34,-40);h.moveTo(-34,-19);h.lineTo(34,-19);h.moveTo(-32,-19);h.lineTo(-11,-40);h.moveTo(32,-19);h.lineTo(11,-40);h.moveTo(0,-40);h.lineTo(0,-80);h.stroke();h.strokeStyle='#8c3a24';h.lineWidth=10;h.lineJoin='miter';h.beginPath();h.moveTo(-46,-30);h.lineTo(0,-90);h.lineTo(46,-30);h.stroke();h.fillStyle='#ffd27a';h.fillRect(-7,-15,14,17);h.restore()};
  casa(770,452,1.05);casa(870,486,1.35);casa(972,520,1.1);casa(1400,500,1.2);casa(1500,470,1);
  const arau=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);h.fillStyle='#14352a';h.fillRect(-4,-130,8,132);for(let i=0;i<4;i++){const w=58-i*7,yy=-112-i*13;h.beginPath();h.moveTo(-w,yy-14);h.quadraticCurveTo(0,yy+18,w,yy-14);h.quadraticCurveTo(0,yy-2,-w,yy-14);h.fill()}h.restore()};
  arau(620,428,1.2);arau(690,436,.9);arau(1340,524,1.5);arau(1580,446,1.1);arau(1690,432,1.3);arau(420,410,1.2);
  const vale=new T.Mesh(new T.PlaneGeometry(112,41.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(d),transparent:true}));vale.position.set(cx(ZF)+2,-4.6,ZF-56);S.add(vale)}

 /* --- poeira no feixe da lanterna --- */
 const uPo={uT:U.uT,uLuz:U.uLuz,uPx:{value:1}};{const n=1100,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const z=16-ac()*(16-ZF),a=ac()*6.28,r=z>0?ac()*14:Math.sqrt(ac())*raio(z)*.86;p.set([(z>0?0:cx(z))+Math.cos(a)*r,Math.max((z>0?0:cy(z))+Math.sin(a)*r*.85,chao(Math.min(z,0))+.3),z],i*3);s[i]=ac()}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aS',new T.BufferAttribute(s,1));
  const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:uPo,vertexShader:`attribute float aS;uniform float uT,uPx;varying float vA,vS;void main(){vS=aS;vec3 p=position+vec3(sin(uT*.3+aS*40.),cos(uT*.23+aS*70.),0.)*.35;vec4 v=viewMatrix*vec4(p,1.);vA=smoothstep(34.,6.,-v.z)*smoothstep(.4,2.,-v.z)*(.35+.65*pow(.5+.5*sin(uT*.9+aS*90.),2.));gl_PointSize=min((1.2+aS*aS*4.2)*uPx*7./-v.z,14.*uPx);gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform vec3 uLuz;varying float vA,vS;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.95,.92,.82),uLuz,step(.45,vS))*smoothstep(.5,.05,d)*vA*.8,1.);}`}));o.frustumCulled=false;S.add(o)}

 /* ============ caminho: a rolagem é o passo ============ */
 const palcos=['inicio','sites','impressao','ia','saida'].map(i=>$('#'+i));let W,H,ret,par,marcos=[],dpr;
 let ant='';function mede(){W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;ret=W<=820;dpr=Math.min(devicePixelRatio||1,ret?1.7:1.6)*qual;const novo=[W,H,dpr].join();uPo.uPx.value=dpr*(ret?.9:1.1);uFa.uPx.value=dpr*(ret?.8:1);const as=W/H;cam.aspect=as;
  const retr=as<.8;cam.fov=retr?62:46;const k=retr?1:lim(1.5/as,.92,1.35);
  par=[{z:retr?16.5:14*k,dy:.35,o:[0,.3,-3],s:retr?[0,.235]:[.19,.02]},{z:Z1+(retr?14.6:12.9*k),dy:.5,o:[cx(Z1),cy(Z1)+(retr?.1:.25),Z1],s:retr?[0,.25]:[.19,0]},{z:Z2+(retr?12.4:9.8*k),dy:retr?3.1:3,o:[cx(Z2),cy(Z2)-(retr?.7:.35),Z2],s:retr?[0,.235]:[.2,0]},{z:Z3+(retr?14.5:12*k),dy:.9,o:[cx(Z3),cy(Z3)-1.6,Z3],s:retr?[0,.325]:[.2,0]},{z:ZF+(retr?6.4:6.8),dy:.1,o:[cx(ZF),cy(ZF)+.6,ZF-40],s:retr?[0,.335]:[.2,0]}];
  $$('.fixo').forEach(f=>{f.style.setProperty('--topo',Math.min(0,innerHeight-f.offsetHeight)+'px')});
  marcos=[];palcos.forEach((p,i)=>{const t=p.getBoundingClientRect().top+scrollY,f=$('.fixo',p),a=t+Math.max(0,f.offsetHeight-innerHeight),b=t+p.offsetHeight-innerHeight;marcos.push([i?a:0,par[i].z],[Math.max(b,a+1),par[i].z-(i&&i<4?.5:0)]);
   if(i===3){const v=$('#travessia'),y=v.getBoundingClientRect().top+scrollY;marcos.push([y,par[3].z-1.6],[y+v.offsetHeight-innerHeight,Z3-24])}});cam.updateProjectionMatrix();if(novo!==ant){ant=novo;R.setPixelRatio(dpr);R.setSize(W,H,false);if(z!==null)R.render(S,cam)}}
 let qual=1;
 const alvoZ=y=>{for(let i=1;i<marcos.length;i++)if(y<=marcos[i][0]){const[a,za]=marcos[i-1],[b,zb]=marcos[i],t=lim((y-a)/(b-a||1),0,1);return mix(za,zb,mix(t,t*t*(3-2*t),.6))}return marcos[marcos.length-1][1]};
 const pt=new T.Vector2(0,0),pA=new T.Vector2(0,0);let ultPt=-99,z=null,ecoT=-99,arr=null,ativo=-1,t0=performance.now(),tAnt=t0,lento=0,qdr=0,tSit=-99,roboU=0,fr=0,sj=[0,0];
 const ray=new T.Raycaster(),dirL=new T.Vector3(0,0,-1),olho=new T.Vector3(),olha=new T.Vector3(),rocha=S.getObjectByName('rocha');
 const agora=()=>(performance.now()-t0)/1000;
 function eco(p){U.uEco.value.set(p.x,p.y,p.z,0);ecoT=agora();som.ping()}
 addEventListener('pointermove',e=>{pt.set(e.clientX/W*2-1,1-e.clientY/H*2);ultPt=agora();if(arr){giroV=(e.clientX-arr.x)*.012;giro+=giroV;arr.x=e.clientX;arr.m+=Math.abs(giroV)}},{passive:true});
 addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input,label,textarea,.painel.facet,#entrada,.obra,.miolo,.topo,.fim'))return;pt.set(e.clientX/W*2-1,1-e.clientY/H*2);ultPt=agora();if(ativo===2)arr={x:e.clientX,m:0}},{passive:true});
 const solta=e=>{const g=arr&&arr.m>.05;arr=null;return g};addEventListener('pointercancel',solta);
 addEventListener('pointerup',solta,{passive:true});
 addEventListener('click',e=>{if(e.target.closest('a,button,input,label,textarea,.painel.facet,#entrada,.obra,.miolo,.topo,.fim'))return;const p=new T.Vector2(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(p,cam);if(Math.abs(z-Z3)<24){iQ.boundingSphere=null;const c=ray.intersectObject(iQ,false)[0];if(c&&quartzos[c.instanceId].t<=0){quartzos[c.instanceId].toca=agora();return}}const h=ray.intersectObject(rocha,false)[0];eco(h?h.point:ray.ray.at(9,new T.Vector3()))});
 const LC=U.uLC.value,LP=U.uLP.value,cT=new T.Color(),cL=U.uLuz.value,alvoCor=new T.Color(E.cor),noite=new T.Color('#050d0a'),dia=new T.Color('#c9b48d');
 LP[0].set(.6,.9,1.3);LP[1].set(cx(Z1),cy(Z1)+1,Z1+5);LP[2].set(cx(Z2),cy(Z2)+3,Z2+3.4);LP[3].set(cx(Z3),cy(Z3)-1.5,Z3);LP[4].set(cx(ZF),cy(ZF)+2.5,ZF-5);
 let acesos=0,abre=0,frente=0,tremor=0,clarao=0;
 function quadro(){
  if(document.hidden){requestAnimationFrame(quadro);return}
  const n=performance.now(),dt=Math.min((n-tAnt)/1000,.1),t=(n-t0)/1000,al=k=>parado?1:1-Math.exp(-dt*k);tAnt=n;U.uT.value=parado?2:t;
  if(!cena3d.fixa){qdr++;lento+=dt;if(qdr===50){if(lento/50>.038&&qual>.55){qual*=.8;mede()}qdr=0;lento=0}}
  const zt=alvoZ(scrollY);z=z===null?zt:mix(z,zt,al(5.5));
  /* pose: corredor + olhar para o objeto quando chega perto */
  let ws=[0,0],yo=0;olho.set(cx(z)*suave(3,-8,z),cy(z)*suave(3,-8,z)+.35,z);const zl=z-9;olha.set(cx(zl)*suave(3,-8,zl),cy(zl)+.2,zl);let na=-1;
  par.forEach((p,i)=>{const d=z-p.z,w=d>0?suave(13,0,d):suave(-6,0,d);if(w>.5)na=i;olho.y+=(p.dy-.35)*w;olha.lerp(cT2.set(...p.o),w);ws[0]+=p.s[0]*w;ws[1]+=p.s[1]*w});
  olho.y-=1.5*gs(z,Z3-1,5.5);olha.y-=.9*gs(z,Z3+1,6);
  if(t-ultPt>5&&!parado)pt.set(Math.sin(t*.42)*.5*(ret?.8:1)+(ret?0:.25),Math.sin(t*.31+1)*.3+(ret?.3:0));pA.lerp(pt,al(6));
  cam.position.copy(olho);cam.position.x+=pA.x*.28;cam.position.y+=pA.y*.16+(parado?0:Math.sin(t*.8)*.03);cam.lookAt(olha);if(tremor>.002&&!parado){cam.position.x+=Math.sin(t*61)*tremor*.16;cam.position.y+=Math.sin(t*47+2)*tremor*.13;cam.rotation.z+=Math.sin(t*53)*tremor*.02}tremor*=Math.exp(-dt*4.2);
  sj[0]=mix(sj[0],ws[0],al(9));sj[1]=mix(sj[1],ws[1],al(9));cam.setViewOffset(W,H,-sj[0]*W,sj[1]*H,W,H);cam.updateMatrixWorld();
  dirL.lerp(cT3.set(pA.x,pA.y,.5).unproject(cam).sub(cam.position).normalize(),al(10)).normalize();U.uDir.value.copy(dirL);
  if(na!==ativo&&na>=0){ativo=na;$$('.topo nav a').forEach((a,i)=>i===na?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(na===1&&tSit<0)tSit=t;if(na===2)imprime()}
  /* cor da marca ilumina tudo */
  alvoCor.set(E.cor);cL.lerp(alvoCor,al(4));luzes.forEach(m=>m.color.copy(cL));
  const e=t-ecoT;U.uEco.value.w=e*15;U.uEcoF.value=e<4?Math.exp(-e*.95)*(parado?0:1):0;
  const am=suave(ZF+52,ZF+8,z);U.uNev.value.copy(noite).lerp(dia,am*.55);U.uLan.value=1-am*.6;R.setClearColor(U.uNev.value);
  const pulsa=parado?1:1+.09*Math.sin(t*2.1);LC[0].copy(cL).multiplyScalar(2.6*pulsa*suave(-24,-2,z));LC[1].copy(cL).lerp(cT.set('#ffffff'),.35).multiplyScalar(1.5*suave(26,10,Math.abs(z-Z1)));LC[2].set(corBase()==='#1b201e'?'#aab5b0':corBase()).lerp(cT.set('#ffffff'),.4).multiplyScalar(1.7*suave(26,10,Math.abs(z-Z2)));LC[4].set('#ffd9a0').multiplyScalar(4.4);
  /* cérebro abre para a pessoa passar pelo meio */
  abre=suave(9.5,1,z);esq.position.x=-abre*1.75;dir.position.x=abre*1.75;esq.rotation.y=-abre*.8+(parado?0:Math.sin(t*.5)*.05);dir.rotation.y=abre*.8+(parado?0:Math.sin(t*.5)*.05);cer.position.y=.5+(parado?0:Math.sin(t*1.1)*.06);haCer.material.opacity=.42*pulsa*(1-abre*.75);cer.visible=pod.visible=z>-16;haCer.visible=haPod.visible=z>0;
  /* câmara 1 */
  {const p=par[1].z,k=z>p?suave(p+22,p+4,z):suave(p-6.5,p-1.5,z),y0=cy(Z1)+.35;laje.visible=k>.004;laje.position.y=y0-(1-k)*9.4;laje.rotation.y=pA.x*.07;fone.visible=E.modo!=='robo';fone.position.set(ret?2.55:3.35,ret?-1.75:-1.15,1.5);fone.rotation.y=(ret?-.12:-.3)+pA.x*.12;haLaje.visible=laje.visible;
   if(laje.visible&&k>.2){if(E.modo==='robo'){if(++roboU%3===0){pintaRobo(t-tSit);tSite.needsUpdate=true}}else{const q=parado?1:lim((t-tSit)/1.5,0,1.2);if(tSit>0&&(q<1.2||sujaTela)){pintaSite(Math.min(q,1));tSite.needsUpdate=true}}const q=parado?1:lim((t-tSit)/3,0,1.1);if(tSit>0&&(q<1.1||sujaTela)){pintaZap(Math.min(q,1));tZap.needsUpdate=true}sujaTela=false}}
  /* câmara 2 */
  {const p=par[2].z,k=z>p?1:suave(p-5,p-1,z);imp.visible=Math.abs(z-Z2)<44;if(imp.visible){const f=ini<0?0:parado?99:(t-ini),dur=6.2,nn=lim(f/dur,0,1)*NT;uPc.uN.value=ini<0?0:nn>=NT?NT+1:nn;const fim=suave(dur+.15,dur+1.6,f),lay=Math.min(nn,NT-1),fx=nn%1;
    if(nn>=NT&&!tFim){tFim=t;camada(NT)}else if(nn<NT&&ini>=0)camada(Math.floor(nn)+1);
    viga.position.y=lay*ALT-.08+fim*3.9;cab.position.x=mix((fx-.5)*4.4,0,fim);cab.position.z=mix(Math.sin(nn*37)*.3,0,fim);haBico.visible=nn<NT&&ini>=0;
    if(!arr){giroV*=.94;giro+=giroV;giro=mix(giro,parado?-.25:Math.sin(t*.55)*.42,al(1.1))}giro=lim(giro,-1.05,1.05);const g=fim*k,es=E.peca==='Medalha'||E.peca==='Meu rabisco'?1.32:1;
    suporte.position.set(0,.05+g*(ret?1.55:1.5),g*1.5);suporte.rotation.set(mix(-Math.PI/2,-.38,g),0,0);pc.rotation.set(0,giro*g,0);suporte.scale.setScalar(mix(1,es*(ret?1.12:1.02),g)*(z<p-5?Math.max(.001,1-suave(p-5,p-7,z)):1));uPc.uCB.value.set(corBase());uPc.uCR.value.set(corRel())}}
  /* câmara 3: gente enche cristal; quem caminha quebra */
  {const c=conta(),chegou=z<par[3].z+7,alvo=c.m<=0||!chegou?0:.06+.94*(1-Math.exp(-c.m/420));acesos=mix(acesos,alvo,al(2.4));let livre=0;const perto=Math.abs(z-Z3)<50;lascas.visible=faiscas.visible=iQ.visible=perto;
   if(perto){for(let i=0;i<NC;i++)onIA.array[i]=lim(acesos*NC-i,0,1)*(parado?1:.86+.14*Math.sin(t*2+i*1.7));onIA.needsUpdate=true;
    const gf=chegou&&c.h?E.gente:0,df=gf-frente;frente=parado?gf:Math.abs(df)<.02?gf:frente+Math.sign(df)*Math.min(Math.abs(df),dt*Math.max(9,Math.abs(df)*2.6));
    const nv=c.h?.2+.8*c.h/20:0,d2=Math.min(dt,.034);
    quartzos.forEach((q,i)=>{const on=q.porta?acesos>.02:i<frente,quebra=z<q.p.z+q.lim||t-q.toca<1.9;
     if(quebra){if(q.t<=0){estilhaca(q,i);tremor=Math.min(tremor+.05,.3);if(q.porta)clarao=Math.min(clarao+.12,1);som.vidro()}q.t=parado?TQ:Math.min(q.t+dt,TQ)}else if(q.t>0)q.t=parado?0:Math.max(0,q.t-dt*2.6);
     const alvoC=on?1:.4;if(parado){q.c=alvoC;q.n=on?(q.porta?.25+.7*acesos:nv):0}else{q.v+=((alvoC-q.c)*95-q.v*11)*d2;q.c+=q.v*d2;q.n=mix(q.n,on?(q.porta?.25+.7*acesos:nv):0,1-Math.exp(-dt*(on?3.4:6)))}
     onQ.array[i]=q.n;const v=q.t>0?0:1,lg=q.e*q.g*mix(.6,1,q.c)*v;m0.compose(q.p,q.q,v1.set(lg,q.e*q.c*v,lg));iQ.setMatrixAt(i,m0);
     if(q.t>0)livre+=1-q.t/TQ;if(q.t>0||q.ant){for(let j=0;j<NL;j++)eT.array[(i*NL+j)*2]=q.t;for(let j=0;j<NF;j++)zT.array[(i*NF+j)*2]=q.t}q.ant=q.t>0});
    onQ.needsUpdate=iQ.instanceMatrix.needsUpdate=eT.needsUpdate=zT.needsUpdate=true}
   LC[3].copy(cL).multiplyScalar(.15+acesos*3.6+Math.min(livre*.16,2.6));clarao*=Math.exp(-dt*.9);LC[4].multiplyScalar(1+clarao*1.6)}
  R.render(S,cam);requestAnimationFrame(quadro);
 }
 const cT2=new T.Vector3(),cT3=new T.Vector3();let sujaTela=true;
 function imprime(){if(ini>=0&&!tFim&&!refaz)return;refaz=false;pintaMasc();tM.needsUpdate=true;ini=agora();tFim=0;giro=0}let refaz=true;
 let cAnt=-1;const camada=n=>{if(n!==cAnt){cAnt=n;$('#camada').textContent=n>=NT?'Peça pronta. Arraste para girar.':'Imprimindo a camada '+n+' de '+NT+'.'}};
 mede();addEventListener('resize',mede);new ResizeObserver(mede).observe($('main'));
 pintaMasc();
 return{comeca(){requestAnimationFrame(quadro);setTimeout(()=>eco(new T.Vector3(0,.3,-3)),900)},site(anima){if(anima)tSit=Math.max(agora(),.01);sujaTela=true},peca(){refaz=true;imprime()},eco,pula(){z=null},mede,get z(){return z},ver:()=>[R.info.render.calls,R.info.render.triangles,qual]};
}

/* ============ SOM: gota e eco, só se a pessoa ligar ============ */
const som={on:false,ac:null,ping(f=620,v=.22){if(!this.on)return;const a=this.ac,o=a.createOscillator(),g=a.createGain(),d=a.createDelay(1),r=a.createGain(),l=a.createBiquadFilter();const t=a.currentTime;o.type='sine';o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+.5);d.delayTime.value=.29;r.gain.value=.56;l.type='lowpass';l.frequency.value=1500;o.connect(g);g.connect(a.destination);g.connect(d);d.connect(l);l.connect(r);r.connect(d);r.connect(a.destination);o.start(t);o.stop(t+.6);setTimeout(()=>r.disconnect(),5200)},ult:0,vidro(){if(!this.on)return;const n=performance.now();if(n-this.ult<70)return;this.ult=n;for(let i=0;i<3;i++)setTimeout(()=>this.ping(1900+Math.random()*2600,.05),i*38)},gota(){if(this.on){this.ping(900+Math.random()*900,.05);setTimeout(()=>this.gota(),2200+Math.random()*5200)}}};
$('#som').onclick=e=>{const b=e.currentTarget;som.on=!som.on;if(som.on){try{som.ac=som.ac||new(window.AudioContext||window.webkitAudioContext)();som.ac.resume();som.ping();setTimeout(()=>som.gota(),1800)}catch(x){som.on=false}}b.setAttribute('aria-pressed',som.on);b.title=som.on?'Desligar som':'Ligar som'};

/* ============ CONTROLES ============ */
const aperta=(r,v)=>$$('button',r).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
const paleta=(el,l,f)=>{el.innerHTML=l.map(([n,h])=>`<button type="button" data-v="${h}" aria-label="${n}" title="${n}" aria-pressed="false"><i></i></button>`).join('');$$('button',el).forEach(b=>{b.style.setProperty('--k',b.dataset.v);if(b.dataset.v==='#1b201e')b.style.filter='drop-shadow(0 0 1px #c5d2cc)'});el.onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)}};
const lista=(el,l,f)=>{el.innerHTML=l.map(n=>`<button type="button" data-v="${n}" aria-pressed="false">${n}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)}};
paleta($('#cores-marca'),MARCA,v=>{E.cor=v;pinta();cena3d?.site(false);cena3d?.peca()});
paleta($('#cor-base'),FILA,v=>{E.base=v;if(E.rel===v)E.rel='';pinta();cena3d?.peca()});
paleta($('#cor-rel'),FILA,v=>{if(v===corBase()){const b=corBase();E.base=corRel();E.rel=b}else E.rel=v;pinta();cena3d?.peca()});
lista($('#ramos'),Object.keys(RAMOS),v=>{E.ramo=v;pinta();cena3d?.site(true)});
lista($('#pecas'),PECAS,v=>{E.peca=v;pinta();cena3d?.mede();cena3d?.peca()});
$('#modo').onclick=e=>{const b=e.target.closest('button');if(b){E.modo=b.dataset.v;pinta();cena3d?.site(true)}};
$('#tarefas').innerHTML=TAR.map((t,i)=>`<button type="button" data-i="${i}" aria-pressed="false">${t}, ${TH[i]} h</button>`).join('');
$('#tarefas').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.i;E.tar[i]=E.tar[i]?0:TH[i];pinta();som.ping(700+i*90,.09)}};
for(const id of['qtd','gente','custo'])$('#'+id).oninput=e=>{E[id]=+e.target.value;pinta()};
$('#fmt').onclick=e=>{const b=e.target.closest('button');if(b){E.fmt=E.fmt===b.dataset.v?'':b.dataset.v;if(E.fmt)E.itens.treino=true;pinta()}};
$$('[data-item]').forEach(b=>b.onclick=()=>{const k=b.dataset.item;E.itens[k]=!E.itens[k];som.ping(E.itens[k]?880:520,.14);pinta()});
let tNome;$('#nome').oninput=e=>{E.nome=e.target.value;pinta();clearTimeout(tNome);tNome=setTimeout(()=>{cena3d?.site(false);cena3d?.peca()},250)};
$('#entrada').onsubmit=e=>{e.preventDefault();document.activeElement?.blur();$('#quem').scrollIntoView({behavior:parado?'auto':'smooth'})};
/* rabisco */
{const p=$('#pad'),g=p.getContext('2d');let tr=null;const des=()=>{g.clearRect(0,0,300,300);g.lineWidth=15;g.lineCap=g.lineJoin='round';g.strokeStyle='#0b1511';for(const r of(E.rab||RAB0)){g.beginPath();r.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*300,y*300));if(r.length===1)g.lineTo(r[0][0]*300+1,r[0][1]*300);g.stroke()}},xy=e=>{const b=p.getBoundingClientRect();return[+lim((e.clientX-b.left)/b.width,.03,.97).toFixed(3),+lim((e.clientY-b.top)/b.height,.03,.97).toFixed(3)]};
 p.onpointerdown=e=>{e.preventDefault();try{p.setPointerCapture(e.pointerId)}catch(x){}if(!E.rab)E.rab=[];if(E.rab.length>=60)return;tr=[xy(e)];E.rab.push(tr);des()};p.onpointermove=e=>{if(tr&&tr.length<600){tr.push(xy(e));des()}};p.onpointerup=p.onpointercancel=()=>{if(tr){tr=null;guarda();cena3d?.peca()}};$('#limpar').onclick=()=>{E.rab=[];des();cena3d?.peca()};des()}
/* falsos amigos */
{const F=[['burro','manteiga'],['salire','subir'],['guardare','olhar'],['caldo','quente'],['prego','de nada'],['pigro','preguiçoso']];let i=0,v=false;$('#carta').onclick=e=>{if(v)i=(i+1)%F.length;v=!v;$('strong',e.currentTarget).textContent=F[i][v?1:0];$('span',e.currentTarget).textContent=v?`É isso que "${F[i][0]}" quer dizer. Toque para a próxima`:'Toque para ver o que quer dizer em italiano'}}
/* cena do RPG em pixels */
{const g=$('#rpg').getContext('2d'),q=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const spr=(l,k,x,y)=>l.forEach((r,j)=>[...r].forEach((c,i)=>k[c]&&q(k[c],x+i,y+j,1,1)));
 const H=['...aaaa...','..aaaaaa..','..apppp...','..pkppk...','..pppppp..','...pppp...','..bbbbbb..','.bbybbybb.','.pbbbbbbp.','..bbbbbb..','..cccccc..','..cc..cc..','..kk..kk..'],G=['..r......r..','..rr....rr..','.rrrrrrrrrr.','rrwwrrrrwwrr','rrwkrrrrwkrr','rrrrrrrrrrrr','rrkkkkkkkkrr','rrkwkwkwkkrr','.rrrrrrrrrr.','..rrmmmmrr..','.mm.mmmm.mm.','m..m....m..m'];
 const cena=t=>{q('#1b2350',0,0,160,80);q('#2b3576',0,18,160,16);q('#46509c',0,30,160,10);for(let i=0;i<26;i++)q(i%4===(t>>2)%4?'#fff':'#8f9be0',(i*37)%160,(i*13)%26,1,1);q('#2a2f55',96,14,44,36);for(let i=0;i<6;i++)q('#2a2f55',94+i*9,9,5,6);q('#ffd15c',112,26,4,6);q('#ffd15c',124,26,4,6);q('#141833',114,40,10,10);q('#223a2c',0,50,160,30);q('#2f5a3d',0,50,160,3);for(let i=0;i<20;i++)q('#2f5a3d',(i*29)%160,56+(i*7)%22,3,1);
  const b=(t>>2)%2,ty=t%24;spr(H,{a:'#7a4a21',p:'#f0c096',k:'#1a1a1a',b:'#2bdc74',y:'#e6fff0',c:'#33508f'},34,46-b);spr(G,{r:'#d93c6a',w:'#fff',k:'#22101a',m:'#8c2449'},104+(ty>17?1:0),47+(1-b));if(ty>6&&ty<18)q('#b9ffd6',48+(ty-6)*5,53,5,2);if(ty>=17&&ty<20){q('#fff',102,50,2,8);q('#fff',99,53,8,2)}q('#0a0f24',6,5,52,6);q('#2bdc74',7,6,44,4);q('#0a0f24',102,5,52,6);q('#d93c6a',103,6,34-(t%96>>2),4)};let n=0;cena(20);if(!parado)new IntersectionObserver(([e])=>{clearInterval(n);if(e.isIntersecting){let t=0;n=setInterval(()=>cena(t++),110)}}).observe($('#rpg'))}

/* ============ MENSAGEM ============ */
const resumo={site:()=>['Site ou automação',E.modo==='robo'?'Automação de tarefas, como a cobrança automática':`Site de ${E.ramo.toLowerCase()}, na cor ${nomeCor(E.cor)}`],
 peca:()=>['Peça em 3D',`${E.qtd} ${E.qtd>1?{Chaveiro:'chaveiros','Placa de mesa':'placas de mesa',Medalha:'medalhas','Meu rabisco':'peças do meu rabisco'}[E.peca]:E.peca.toLowerCase()}, base ${nomeCor(corBase())} e relevo ${nomeCor(corRel())}`],
 treino:()=>{const c=conta();return['Treinamento em IA',`${E.gente} ${E.gente>1?'pessoas':'pessoa'}${E.fmt?', '+E.fmt:''}${c.m?`, cerca de ${Math.round(c.m).toLocaleString('pt-BR')} h por mês de volta`:''}`]}};
const pedido={site:()=>E.modo==='robo'?'Automação de tarefas repetidas, como a cobrança':`Um site (ramo: ${E.ramo.toLowerCase()}, cor da marca: ${nomeCor(E.cor)})`,
 peca:()=>{const p={Chaveiro:['chaveiro','chaveiros'],'Placa de mesa':['placa de mesa','placas de mesa'],Medalha:['medalha','medalhas'],'Meu rabisco':['peça feita do meu desenho','peças feitas do meu desenho']}[E.peca][E.qtd>1?1:0];return`${E.qtd} ${p} em 3D${temNome()&&E.peca!=='Meu rabisco'?` com o nome "${nome()}"`:''}, base ${nomeCor(corBase())} e relevo ${nomeCor(corRel())}`},
 treino:()=>{const c=conta();return`Treinamento em IA para ${E.gente} ${E.gente>1?'pessoas':'pessoa'}${E.fmt?` (formato: ${E.fmt})`:''}${c.m?`. Na conta do site, cerca de ${Math.round(c.m).toLocaleString('pt-BR')} horas por mês de volta`:''}`}};
function texto(){const k=Object.keys(pedido).filter(i=>E.itens[i]),q=temNome()?`Oi, Matheus! Meu negócio é ${nome()}.`:'Oi, Matheus!';return k.length?`${q} Passei pela Caverna da Tech e quero conversar sobre:\n${k.map(i=>'• '+pedido[i]()).join('\n')}`:`${q} Passei pela Caverna da Tech e quero conversar sobre um projeto.`}
$('#itens').innerHTML=Object.keys(resumo).map(k=>`<label><input type="checkbox" id="it-${k}" data-k="${k}"><span><b></b><span class="mini"></span></span></label>`).join('');
$('#itens').onchange=e=>{E.itens[e.target.dataset.k]=e.target.checked;pinta()};
$('#msg').oninput=e=>{E.msg=e.target.value;pinta()};$('#refaz').onclick=()=>{E.msg=null;pinta()};
const barra=i=>i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%');
function pinta(){
 const n=nome(),tn=temNome(),c=conta();document.documentElement.style.setProperty('--luz',E.cor);
 if($('#nome')!==document.activeElement)$('#nome').value=E.nome;
 aperta($('#cores-marca'),E.cor);aperta($('#cor-base'),corBase());aperta($('#cor-rel'),corRel());aperta($('#ramos'),E.ramo);aperta($('#pecas'),E.peca);aperta($('#modo'),E.modo);aperta($('#fmt'),E.fmt);$$('#fmt em').forEach(e=>e.textContent=e.parentNode.dataset.v===E.fmt?'Escolhido':'Escolher');
 const robo=E.modo==='robo';$('#t-sites').textContent=robo?(tn?`${n} cobra no automático`:'A cobrança anda sozinha'):tn?`${n} já está no ar`:'O seu site já está de pé';
 $('#sites-txt').textContent=robo?'O robô confere cada nota, separa o que atrasou e deixa a mensagem escrita. Você só aprova. O mesmo vale para notas fiscais, relatórios, planilhas e atendimento.':'Troque o ramo e veja outra página nascer. É assim que a conversa começa: com algo para olhar, não com um orçamento em branco.';
 $('#ramos').hidden=robo;$('#sites-nota').textContent=robo?'Exemplo com dados fictícios.':'Prévia de exemplo. Textos, fotos e preços entram com os do seu negócio.';
 $('#t-imp').textContent=tn?`${n} vira peça`:'A sua marca vira peça';$('#rabisco').hidden=E.peca!=='Meu rabisco';$('#impressao').classList.toggle('rab',E.peca==='Meu rabisco');
 for(const i of['qtd','gente','custo']){$('#'+i).value=E[i];barra($('#'+i))}$('#qtd-v').textContent=E.qtd+(E.qtd>1?' peças':' peça');$('#gente-v').textContent=E.gente;$('#custo-v').textContent='R$ '+E.custo;
 $('#tv-n').textContent=c.m?Math.round(c.m).toLocaleString('pt-BR'):'';$('#tv-t').textContent=c.m?`${Math.round(c.m)===1?'hora':'horas'} por mês saindo de tarefa repetida e voltando para ${tn?n:'a sua equipe'}.`:'Marque uma tarefa lá atrás e veja quanto tempo sai daqui.';
 $('#h-num').textContent=Math.round(c.m).toLocaleString('pt-BR');$('#h-un').textContent=c.m?'horas por mês':'marque uma tarefa';$('#h-rs').textContent=c.m?`${reais(c.rs)} por mês, em estimativa`:'para ver o tempo que volta';$('#t-ia').textContent=tn?`Tempo de volta para ${n}`:'Tempo de volta para a sua equipe';
 $$('#tarefas button').forEach((b,i)=>b.setAttribute('aria-pressed',!!E.tar[i]));
 const rot={site:robo?'Quero automatizar assim':'Quero um site assim',peca:'Quero orçar essa peça',treino:'Quero treinar minha equipe'};
 $$('[data-item]').forEach(b=>{const k=b.dataset.item,o=E.itens[k];b.setAttribute('aria-pressed',o);b.textContent=o?'No seu plano. Toque para tirar':rot[k]});
 for(const k in resumo){const i=$('#it-'+k),[a,b]=resumo[k]();i.checked=E.itens[k];$('b',i.nextSibling).textContent=a;$('.mini',i.nextSibling).textContent=b}
 const m=$('#msg');if(m!==document.activeElement||E.msg===null)m.value=E.msg??texto();$('#refaz').hidden=E.msg===null;
 const u=`https://wa.me/${ZAP}?text=${encodeURIComponent(m.value.trim()||texto())}`;$$('[data-wa]').forEach(a=>a.href=u);guarda();
}
{const f=()=>document.documentElement.classList.toggle('no-topo',scrollY<60);f();addEventListener('scroll',f,{passive:true})}/* em tela baixa o símbolo não cobre o botão Entrar */
pinta();
cena3d=abreCaverna();
if(cena3d){cena3d.comeca();const f=()=>{cena3d.site(false);cena3d.peca();cena3d.mede()};document.fonts?.load('800 40px Anybody').then(()=>document.fonts.load('500 20px Geologica')).then(f).catch(()=>{});document.fonts?.ready.then(f)}
else{/* sem WebGL: a prévia aparece direto no painel */
 const p=$('#sites .chips');telaSite.style.cssText='width:100%;display:block';p.after(telaSite);const f=()=>E.modo==='robo'?pintaRobo(9):pintaSite(1);f();$('#sites').addEventListener('click',()=>setTimeout(f));$('#nome').addEventListener('change',f);document.fonts?.ready.then(f);$('#camada').textContent='A prévia em 3D precisa de WebGL';$('#eco-dica').hidden=true}
{const V={sistemas:'sites','impressao-3d':'impressao',treinamento:'ia'},ir=()=>{const n=V[location.hash.slice(1)];if(n)$('#'+n).scrollIntoView()};ir();addEventListener('hashchange',ir)}
window.caverna=cena3d;
