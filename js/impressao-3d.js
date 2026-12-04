(function(){
  const C = window.Caverna;
  const TAU = Math.PI*2;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const easeOut=t=>1-Math.pow(1-t,3);
  const DPR=()=>Math.min(window.devicePixelRatio||1,2);

  /* ---------- cor ---------- */
  function rgbOf(c){
    c=(c||'').trim();
    if(c[0]==='#'){ if(c.length===4) c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]; const n=parseInt(c.slice(1,7),16); return [n>>16&255,n>>8&255,n&255]; }
    const m=c.match(/[\d.]+/g); return m?m.slice(0,3).map(Number):[128,128,128];
  }
  const rgbStr=a=>'rgb('+a.map(v=>Math.round(clamp(v,0,255))).join(',')+')';
  function mix(a,b,t){ const A=rgbOf(a),B=rgbOf(b); return rgbStr(A.map((v,i)=>v+(B[i]-v)*t)); }
  function rgba(c,al){ const a=rgbOf(c); return 'rgba('+a.join(',')+','+al+')'; }
  function lum(c){ const [r,g,b]=rgbOf(c).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);}); return .2126*r+.7152*g+.0722*b; }

  /* filamentos (dados) */
  const FIL=[
    {id:'verde',name:'Verde',hex:'#16A456'},
    {id:'preto',name:'Preto',hex:'#1C1E1D'},
    {id:'branco',name:'Branco',hex:'#F1F1EA'},
    {id:'cinza',name:'Cinza',hex:'#8D928F'},
    {id:'vermelho',name:'Vermelho',hex:'#D0382A'},
    {id:'azul',name:'Azul',hex:'#2457C5'},
    {id:'amarelo',name:'Amarelo',hex:'#F2C21E'},
    {id:'laranja',name:'Laranja',hex:'#F07222'}
  ];
  const fil=id=>FIL.find(f=>f.id===id)||FIL[0];

  /* ---------- tipos de peça (medidas reais em mm) ---------- */
  function rr(g,x,y,w,h,r){ r=Math.min(r,w/2,h/2); g.moveTo(x+r,y); g.lineTo(x+w-r,y); g.arcTo(x+w,y,x+w,y+r,r); g.lineTo(x+w,y+h-r); g.arcTo(x+w,y+h,x+w-r,y+h,r); g.lineTo(x+r,y+h); g.arcTo(x,y+h,x,y+h-r,r); g.lineTo(x,y+r); g.arcTo(x,y,x+r,y,r); g.closePath(); }
  function ring(g,cx,cy,r1,r2){ g.beginPath(); g.arc(cx,cy,r1,0,TAU); g.moveTo(cx+r2,cy); g.arc(cx,cy,r2,0,TAU,true); g.fill('evenodd'); }
  const TYPES={
    chaveiro:{label:'Chaveiro',plural:'chaveiros',art:'um',build:()=>({W:64,D:26,parts:[
      {color:'base',z0:0,z1:3,box:[-32,-13,32,13],draw:g=>{g.beginPath();rr(g,-32,-13,64,26,7);g.moveTo(-24+3.2,0);g.arc(-24,0,3.2,0,TAU,true);g.fill('evenodd');}},
      {color:'ink',z0:3,z1:4,box:[-29.8,-5.8,-18.2,5.8],draw:g=>ring(g,-24,0,5.6,3.2)},
      {color:'ink',z0:3,z1:4,text:{x0:-16.5,y0:-9.6,x1:29.6,y1:9.6}}
    ]})},
    placa:{label:'Placa de mesa',plural:'placas de mesa',build:()=>({W:150,D:48,parts:[
      {color:'base',z0:0,z1:4,box:[-75,-24,75,24],draw:g=>{g.beginPath();rr(g,-75,-24,150,48,5);g.fill();}},
      {color:'ink',z0:4,z1:5.2,box:[-71.5,-20.5,71.5,20.5],draw:g=>{g.beginPath();rr(g,-71.5,-20.5,143,41,3.2);rr(g,-69.6,-18.6,139.2,37.2,2.2);g.fill('evenodd');}},
      {color:'ink',z0:4,z1:5.2,text:{x0:-65,y0:-15.5,x1:65,y1:15.5}}
    ]})},
    celular:{label:'Porta-celular',plural:'porta-celulares',build:()=>({W:78,D:84,parts:[
      {color:'base',z0:0,z1:4,box:[-39,-42,39,42],draw:g=>{g.beginPath();rr(g,-39,-42,78,84,8);g.fill();}},
      {color:'base',z0:4,z1:13,box:[-37,-31,37,-25],draw:g=>{g.beginPath();rr(g,-37,-31,28,6,2);rr(g,9,-31,28,6,2);g.fill();}},
      {color:'base',z0:4,z1:60,shear:.42,box:[-36,-15,36,-8],draw:g=>{g.beginPath();rr(g,-36,-15,72,7,2.5);g.fill();}},
      {color:'ink',z0:4,z1:5,text:{x0:-35,y0:-40.6,x1:35,y1:-32.4}}
    ]})},
    cartoes:{label:'Porta-cartões',plural:'porta-cartões',build:()=>({W:100,D:50,parts:[
      {color:'base',z0:0,z1:6,box:[-50,-25,50,25],draw:g=>{g.beginPath();rr(g,-50,-25,100,50,5);g.fill();}},
      {color:'base',z0:6,z1:15,box:[-50,-25,50,-4],draw:g=>{g.beginPath();rr(g,-50,-25,100,21,4);g.fill();}},
      {color:'base',z0:6,z1:24,shear:.17,box:[-50,1,50,20],draw:g=>{g.beginPath();rr(g,-50,1,100,19,4);g.fill();}},
      {color:'ink',z0:15,z1:16,text:{x0:-45,y0:-22.6,x1:45,y1:-6.4}}
    ]})},
    medalha:{label:'Medalha',plural:'medalhas',build:()=>({W:64,D:75,parts:[
      {color:'base',z0:0,z1:3,box:[-32,-37,32,38],draw:g=>{g.beginPath();g.arc(0,-5,32,0,TAU);g.fill();g.beginPath();rr(g,-9,20,18,18,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,30,3.6,0,TAU);g.fill();g.globalCompositeOperation='source-over';}},
      {color:'ink',z0:3,z1:4,box:[-30,-35,30,25],draw:g=>ring(g,0,-5,29.6,27.4)},
      {color:'ink',z0:3,z1:4,text:{x0:-21.5,y0:-20,x1:21.5,y1:10}}
    ]})}
  };

  /* ---------- texto ---------- */
  const FONT=s=>'900 '+s+'px "Big Shoulders Display", Impact, "Arial Narrow", sans-serif';
  const mctx=document.createElement('canvas').getContext('2d');
  function met(g,t,ref){ const m=g.measureText(t); return {t,l:m.actualBoundingBoxLeft||0,r:m.actualBoundingBoxRight||m.width,a:m.actualBoundingBoxAscent||ref*.72,d:m.actualBoundingBoxDescent||0}; }
  function layoutText(text,w,h){
    const ref=100; mctx.font=FONT(ref);
    const one=met(mctx,text,ref);
    const s1=ref*Math.min(w*.94/Math.max(1,one.l+one.r), h*.76/Math.max(1,one.a+one.d));
    let best={size:s1,lines:[text]};
    const words=text.trim().split(/\s+/);
    if(words.length>1){
      let sp=null;
      for(let i=1;i<words.length;i++){ const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '); const ma=met(mctx,a,ref),mb=met(mctx,b,ref); const ww=Math.max(ma.l+ma.r,mb.l+mb.r); if(!sp||ww<sp.ww) sp={a,b,ww,hh:ma.a+ma.d+mb.a+mb.d}; }
      const s2=ref*Math.min(w*.94/sp.ww, h*.84/(sp.hh+.2*ref));
      if(s2>s1*1.12) best={size:s2,lines:[sp.a,sp.b]};
    }
    return best;
  }

  /* ---------- máscaras e texturas ---------- */
  function makeMask(box,res,draw,text){
    const pad=3, w=Math.max(4,Math.ceil((box[2]-box[0])*res)+pad*2), h=Math.max(4,Math.ceil((box[3]-box[1])*res)+pad*2);
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const g=c.getContext('2d'); g.fillStyle='#000';
    if(text){
      const a=text.area, L=layoutText(text.str,a.x1-a.x0,a.y1-a.y0), size=L.size*res;
      g.font=FONT(size); g.textBaseline='alphabetic'; g.textAlign='left';
      const ms=L.lines.map(t=>met(g,t,size)); const gap=size*.2;
      const total=ms.reduce((s,m)=>s+m.a+m.d,0)+gap*(ms.length-1);
      const cx=pad+((a.x0+a.x1)/2-box[0])*res, cy=pad+(box[3]-(a.y0+a.y1)/2)*res;
      let y=cy-total/2;
      ms.forEach(m=>{ y+=m.a; g.fillText(m.t,cx-(m.r-m.l)/2,y); y+=m.d+gap; });
    } else {
      g.setTransform(res,0,0,-res,pad-box[0]*res,pad+box[3]*res); draw(g);
    }
    return {c,mx0:box[0]-pad/res,my1:box[3]+pad/res,res};
  }
  function tintSet(m,hex,detail){
    const w=m.c.width,h=m.c.height, L=lum(hex), dark=L<.05;
    const mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
    const fill=(c,col)=>{const x=c.getContext('2d');x.drawImage(m.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';return x;};
    const top=mk(),s1=mk(),s2=mk();
    const x=fill(top,dark?mix(hex,'#ffffff',.08):hex);
    if(detail){
      x.globalCompositeOperation='source-atop';
      x.strokeStyle=L>.45?'rgba(0,0,0,.07)':'rgba(255,255,255,.06)'; x.lineWidth=Math.max(1,m.res*.14);
      x.beginPath(); const st=Math.max(2.5,m.res*.5); for(let i=-h;i<w;i+=st){x.moveTo(i,0);x.lineTo(i+h,h);} x.stroke();
      x.globalCompositeOperation='source-over';
    }
    const rim=mk(), r=rim.getContext('2d'), o=Math.max(1,m.res*.28);
    r.drawImage(m.c,0,0); r.globalCompositeOperation='destination-out'; r.drawImage(m.c,o*.5,o);
    r.globalCompositeOperation='source-in'; r.fillStyle=mix(hex,'#ffffff',dark?.3:L>.6?.0:.34); r.fillRect(0,0,w,h);
    if(L>.6){ r.fillStyle='rgba(255,255,255,.9)'; r.fillRect(0,0,w,h); }
    x.drawImage(rim,0,0);
    fill(s1,dark?mix(hex,'#000000',.1):mix(hex,'#000000',L>.6?.19:.29));
    fill(s2,dark?mix(hex,'#000000',.22):mix(hex,'#000000',L>.6?.23:.34));
    return {top,s1,s2};
  }
  function maskArea(m){
    const d=m.c.getContext('2d').getImageData(0,0,m.c.width,m.c.height).data; let n=0;
    for(let i=3;i<d.length;i+=4) n+=d[i];
    return n/255/(m.res*m.res);
  }

  /* ---------- desenho do sólido em fatias ---------- */
  function planeM(v,lz){ const ct=Math.cos(v.th),st=Math.sin(v.th),cp=Math.cos(v.ph),sp=Math.sin(v.ph),S=v.S; return [S*ct,-S*sp*st,-S*st,-S*sp*ct,v.ax,v.ay-S*cp*(lz-v.za)]; }
  function drawTex(g,v,p,lvl,img,lz){
    const M=planeM(v,lz), r=lvl.res, ly0=lvl.my1+(p.shear||0)*(lz-p.z0);
    g.setTransform(M[0]/r,M[1]/r,-M[2]/r,-M[3]/r,M[0]*lvl.mx0+M[2]*ly0+M[4],M[1]*lvl.mx0+M[3]*ly0+M[5]);
    g.drawImage(img,0,0);
  }
  function drawSolid(g,parts,v,done,partial){
    const pick=p=>(v.S>p.lo.res*1.7?p.hi:p.lo);
    let H=0; parts.forEach((p,i)=>{const t=Math.min(p.z1,done[i]); if(t>p.z0&&t>H) H=t;});
    if(partial) H=Math.max(H,partial.z1);
    const px=v.S*Math.cos(v.ph); let dz=Math.max(.04,1.05/px); if(H/dz>460) dz=H/460;
    const tops=parts.map(()=>false);
    const zEnd=partial?partial.z0:H;
    for(let z=0;z<zEnd-1e-6;z+=dz){
      const zt=Math.min(z+dz,zEnd);
      for(let i=0;i<parts.length;i++){ const p=parts[i], t=Math.min(p.z1,done[i]); if(!tops[i]&&t>p.z0&&t<=z+1e-6){ const L=pick(p); drawTex(g,v,p,L,L.tex.top,t); tops[i]=true; } }
      const key=(Math.floor((z+1e-6)/.2)%2)?'s1':'s2';
      for(let i=0;i<parts.length;i++){ const p=parts[i], t=Math.min(p.z1,done[i]); if(z>=p.z0-1e-6&&z<t){ const L=pick(p); drawTex(g,v,p,L,L.tex[key],Math.min(zt,t)); } }
    }
    for(let i=0;i<parts.length;i++){ const p=parts[i], t=Math.min(p.z1,done[i]); if(!tops[i]&&t>p.z0){ const L=pick(p); drawTex(g,v,p,L,L.tex.top,t); } }
    if(partial){
      g.save();
      const M=planeM(v,partial.z1); g.setTransform(M[0],M[1],M[2],M[3],M[4],M[5]);
      g.beginPath(); partial.clips.forEach(c=>{ if(c[2]>0&&c[3]>0) g.rect(c[0],c[1],c[2],c[3]); }); g.clip();
      partial.parts.forEach(i=>{ const p=parts[i], L=pick(p); drawTex(g,v,p,L,L.tex.s1,partial.z1); drawTex(g,v,p,L,L.tex.top,partial.z1); });
      g.restore();
    }
    g.setTransform(1,0,0,1,0,0);
  }

  /* =================== DEMO PRINCIPAL =================== */
  const st={text:'SUA MARCA',type:'chaveiro',base:'verde',ink:'branco',qty:50,rotY:-24*Math.PI/180,rotX:.98};
  let el, stage, cv, ctx, W=0, H=0, pal={}, cam={}, piece=null, plan=null;
  let mode='product', tPrint=0, popU=1, raf=null, lastT=0, spin=[0,0,0,0], lastHud='', lastStatus='';
  const BED_TOP=58, YN=-6, PARK={x:118,bedY:-64,nz:BED_TOP+72}, AMS={x:-305,y:112};

  function readPal(){
    const v=n=>C.cssVar(n), dark=document.documentElement.dataset.skin!=='light';
    const bg=v('--bg'),s1=v('--surface'),s2=v('--surface-2'),line=v('--line'),text=v('--text'),muted=v('--muted'),acc=v('--accent'),gold=v('--gold');
    pal={dark,bg,s1,s2,line,text,muted,acc,gold};
    if(dark){
      pal.body={t:mix(s2,text,.08),f:mix(s1,bg,.1),s:mix(s1,bg,.55),e:mix(line,text,.08)};
      pal.frame={t:mix(s2,text,.24),f:mix(s2,text,.12),s:mix(s1,bg,.15),e:mix(line,text,.1)};
      pal.head={t:mix(s2,text,.34),f:mix(s2,text,.22),s:mix(s2,bg,.15),e:mix(line,text,.15)};
      pal.bed=mix(bg,gold,.2); pal.bedEdge=mix(bg,gold,.1); pal.bedLine=mix(bg,gold,.3);
      pal.carriage=mix(bg,text,.05); pal.screen=mix(bg,'#000000',.3); pal.shadow=.5; pal.dim=.84;
      pal.spoolBack=mix(s1,bg,.3); pal.flange=mix(s2,text,.18); pal.tube=rgba(text,.4);
    } else {
      pal.body={t:s1,f:mix(s1,bg,.75),s:mix(bg,line,.6),e:line};
      pal.frame={t:mix(text,bg,.58),f:mix(text,bg,.4),s:mix(text,bg,.24),e:mix(text,bg,.3)};
      pal.head={t:s1,f:mix(s1,bg,.55),s:mix(bg,line,.7),e:mix(line,text,.15)};
      pal.bed=mix(text,gold,.3); pal.bedEdge=mix(text,gold,.15); pal.bedLine=mix(text,gold,.42);
      pal.carriage=mix(text,bg,.55); pal.screen=mix(text,bg,.1); pal.shadow=.2; pal.dim=.78;
      pal.spoolBack=mix(bg,line,.8); pal.flange=mix(text,bg,.72); pal.tube=rgba(text,.3);
    }
  }

  /* ---- montagem da peça ---- */
  function buildPiece(){
    const T=TYPES[st.type], def=T.build();
    const txt=st.text.trim();
    const res=clamp(980/Math.max(def.W,def.D),6,17), lo=Math.max(2,res/3);
    const parts=[];
    def.parts.forEach(p=>{
      if(p.text){
        if(!txt) return;
        const a=p.text, box=[a.x0-1,a.y0-1,a.x1+1,a.y1+1];
        const q={color:p.color,z0:p.z0,z1:p.z1,shear:0,box:[a.x0,a.y0,a.x1,a.y1]};
        q.hi=makeMask(box,res,null,{area:a,str:txt}); q.lo=makeMask(box,lo,null,{area:a,str:txt});
        parts.push(q);
      } else {
        const q={color:p.color,z0:p.z0,z1:p.z1,shear:p.shear||0,box:p.box};
        q.hi=makeMask(p.box,res,p.draw); q.lo=makeMask(p.box,lo,p.draw);
        parts.push(q);
      }
    });
    let Ht=0,vol=0; parts.forEach(p=>{ Ht=Math.max(Ht,p.z1); p.area=maskArea(p.lo); vol+=p.area*(p.z1-p.z0); });
    // tamanho de exibição na mesa (estilizado, para o texto aparecer)
    const k=Math.min(2.25,196/def.W,190/def.D);
    piece={type:st.type,W:def.W,D:def.D,H:Ht,parts,k,vol,R:Math.sqrt(def.W*def.W/4+def.D*def.D/4+Ht*Ht/4)};
    tint();
    plan=buildPlan(piece);
    piece.swapsReal=countSwaps(parts);
  }
  function tint(){
    if(!piece) return;
    piece.parts.forEach(p=>{ const hex=fil(p.color==='base'?st.base:st.ink).hex; p.hi.tex=tintSet(p.hi,hex,true); p.lo.tex=tintSet(p.lo,hex,false); });
  }
  function shBox(p,z){ const s=(p.shear||0)*(z-p.z0); return [p.box[0],p.box[1]+s,p.box[2],p.box[3]+s]; }
  function buildPlan(pc){
    const parts=pc.parts;
    const zs=[...new Set(parts.flatMap(p=>[p.z0,p.z1]))].sort((a,b)=>a-b);
    const Ht=zs[zs.length-1], vlh=Math.max(.2,Ht/22), maxA=pc.W*pc.D;
    const steps=[{kind:'start',dur:1.25,color:'base'}]; let cur='base',orient=0;
    for(let i=0;i<zs.length-1;i++){
      const za=zs[i],zb=zs[i+1];
      const act=parts.map((p,j)=>j).filter(j=>parts[j].z0<=za+1e-6&&parts[j].z1>=zb-1e-6);
      if(!act.length) continue;
      let n=Math.max(1,Math.round((zb-za)/vlh)); if(zb-za>=2) n=Math.max(n,3);
      for(let j=0;j<n;j++){
        const z0=za+(zb-za)*j/n, z1=za+(zb-za)*(j+1)/n;
        const cols=[...new Set(act.map(q=>parts[q].color))].sort((a,b)=>(a===cur?0:1)-(b===cur?0:1));
        for(const c of cols){
          if(c!==cur){ steps.push({kind:'swap',from:cur,to:c,dur:2,color:c}); cur=c; }
          const ps=act.filter(q=>parts[q].color===c);
          const bs=ps.map(q=>shBox(parts[q],z0));
          const box=[Math.min(...bs.map(b=>b[0])),Math.min(...bs.map(b=>b[1])),Math.max(...bs.map(b=>b[2])),Math.max(...bs.map(b=>b[3]))];
          const o=orient++%2, ext=o===0?box[3]-box[1]:box[2]-box[0];
          const a=(box[2]-box[0])*(box[3]-box[1]);
          steps.push({kind:'print',z0,z1,color:c,parts:ps,box,orient:o,rows:clamp(Math.round(ext/4),3,8),dur:clamp(.2+.3*Math.sqrt(a/maxA),.2,.48)});
        }
      }
    }
    steps.push({kind:'end',dur:1,color:cur});
    let t=0; const done=parts.map(()=>0);
    steps.forEach(s=>{ s.t0=t; t+=s.dur; s.t1=t; s.done=done.slice(); if(s.kind==='print') s.parts.forEach(q=>done[q]=s.z1); });
    return {steps,total:t,last:cur,final:done.slice()};
  }
  function countSwaps(parts){
    let cur='base',n=0; const Ht=Math.max(...parts.map(p=>p.z1));
    for(let z=0;z<Ht-1e-6;z+=.2){ const zc=z+.1; const cols=[...new Set(parts.filter(p=>p.z0<=zc&&p.z1>zc).map(p=>p.color))]; if(!cols.length) continue; if(cols.length===1){ if(cols[0]!==cur){n++;cur=cols[0];} } else { n++; cur=cols.find(c=>c!==cur)||cur; } }
    return n;
  }

  /* ---- estimativas (cálculo aproximado, sem preço) ---- */
  function estimate(){
    const p=piece, g=6, per=Math.max(1,Math.floor((256+g)/(p.W+g))*Math.floor((256+g)/(p.D+g)));
    const plate=Math.min(st.qty,per), layers=Math.round(p.H/.2);
    const tPiece=p.vol*.36/6;
    const tPlate=plate*tPiece+layers*(2+plate*.6)+p.swapsReal*65+180;
    const perPiece=tPlate/plate;
    const plates=Math.ceil(st.qty/per);
    return {per,plates,perPieceMin:perPiece/60,totalH:perPiece*st.qty/3600,layers};
  }
  const fmtMin=m=>m<60?Math.max(1,Math.round(m))+' min':Math.floor(m/60)+' h '+String(Math.round(m%60)).padStart(2,'0');
  const fmtH=h=>h<1?Math.max(1,Math.round(h*60))+' min':h<10?(Math.round(h*2)/2).toLocaleString('pt-BR')+' h':Math.round(h)+' h';

  /* ---- câmera da impressora ---- */
  function W2S(x,y,z){ return [cam.cx+cam.s*(cam.c*x-cam.sn*y), cam.cy-cam.s*(cam.cp*z+cam.sp*(cam.sn*x+cam.c*y))]; }
  function lin(v){ return [cam.s*(cam.c*v[0]-cam.sn*v[1]), -cam.s*(cam.cp*v[2]+cam.sp*(cam.sn*v[0]+cam.c*v[1]))]; }
  function plane(o,u,v){ const O=W2S(o[0],o[1],o[2]),a=lin(u),b=lin(v); ctx.setTransform(a[0],a[1],b[0],b[1],O[0],O[1]); }
  function fitCam(){
    cam.th=-.42; cam.ph=.56; cam.c=Math.cos(cam.th); cam.sn=Math.sin(cam.th); cam.cp=Math.cos(cam.ph); cam.sp=Math.sin(cam.ph); cam.s=1; cam.cx=0; cam.cy=0;
    const pts=[];
    const bx=(x0,y0,z0,x1,y1,z1)=>{ for(const x of [x0,x1]) for(const y of [y0,y1]) for(const z of [z0,z1]) pts.push(W2S(x,y,z)); };
    bx(-175,-196,0,175,240,46); bx(-175,YN+12,440,175,YN+46,462); bx(AMS.x-92,AMS.y-60,0,AMS.x+92,AMS.y+40,280);
    const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
    const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
    const d=DPR(), hud=el.querySelector('#p3HudWrap'), hudB=(hud?hud.offsetTop+hud.offsetHeight:60);
    const padX=W*.035, padT=(hudB+14)*d, padB=(W/d<560?54:62)*d;
    const s=Math.min((W-padX*2)/(maxx-minx),(H-padT-padB)/(maxy-miny));
    cam.s=s; cam.cx=padX+(W-padX*2-(maxx-minx)*s)/2-minx*s; cam.cy=padT+(H-padT-padB-(maxy-miny)*s)/2-miny*s;
  }
  function poly(pts,fill,stroke){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=DPR();ctx.lineJoin='round';ctx.stroke();} }
  function box(x0,y0,z0,x1,y1,z1,col){
    const P=W2S, xs=cam.sn<0?x1:x0;
    poly([P(x0,y0,z0),P(x1,y0,z0),P(x1,y0,z1),P(x0,y0,z1)],col.f,col.e);
    poly([P(xs,y0,z0),P(xs,y1,z0),P(xs,y1,z1),P(xs,y0,z1)],col.s,col.e);
    poly([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],col.t,col.e);
  }
  function slotColors(){
    const used=[st.base,st.ink]; const pref=['preto','branco','cinza','azul','vermelho','amarelo','laranja','verde'];
    const extra=pref.filter(id=>!used.includes(id)).slice(0,2);
    return [st.base,st.ink,extra[0],extra[1]].map(id=>fil(id).hex);
  }

  /* ---- linha do tempo ---- */
  function raster(s,f){
    const [x0,y0,x1,y1]=s.box, n=s.rows;
    const r=Math.min(n-1e-6,f*n), k=Math.floor(r); let fr=r-k; fr=fr<.5?2*fr*fr:1-2*(1-fr)*(1-fr);
    const fwd=k%2===0;
    if(s.orient===0){ const rh=(y1-y0)/n, hy=y0+(k+.5)*rh, hx=fwd?x0+fr*(x1-x0):x1-fr*(x1-x0);
      return {hx,hy,clips:[[x0,y0,x1-x0,k*rh],fwd?[x0,y0+k*rh,hx-x0,rh]:[hx,y0+k*rh,x1-hx,rh]]}; }
    const rw=(x1-x0)/n, hx=x0+(k+.5)*rw, hy=fwd?y0+fr*(y1-y0):y1-fr*(y1-y0);
    return {hx,hy,clips:[[x0,y0,k*rw,y1-y0],fwd?[x0+k*rw,y0,rw,hy-y0]:[x0+k*rw,hy,rw,y1-hy]]};
  }
  const headAt=(lx,ly,z)=>({x:piece.k*lx,bedY:YN-piece.k*ly,nz:BED_TOP+piece.k*z+.6});
  const lerpHead=(a,b,t)=>({x:lerp(a.x,b.x,t),bedY:lerp(a.bedY,b.bedY,t),nz:lerp(a.nz,b.nz,t)});
  function stepHead(s,f){ const r=raster(s,f); return headAt(r.hx,r.hy,s.z1); }
  function nearPrint(i,dir){ const S=plan.steps; for(let j=i+dir;j>=0&&j<S.length;j+=dir) if(S[j].kind==='print') return S[j]; return null; }
  const PURGE0={x:-100,bedY:YN+118,nz:BED_TOP+.6};

  function sample(t){
    const S=plan.steps; let i=S.findIndex(s=>t<s.t1); if(i<0) i=S.length-1;
    const s=S[i], u=clamp((t-s.t0)/s.dur,0,1);
    const o={kind:s.kind,u,done:s.done,partial:null,extr:false,colorKey:s.color,purgeX:-20,slot:s.color==='ink'?1:0,tube:[[0,1,s.color]],blob:null,layer:0};
    const lastZ=(()=>{ for(let j=i-1;j>=0;j--) if(S[j].kind==='print') return S[j].z1; return 0; })();
    o.layer=Math.round(lastZ/.2);
    if(s.kind==='print'){
      const r=raster(s,u); o.partial={parts:s.parts,z0:s.z0,z1:s.z1,clips:r.clips}; o.head=headAt(r.hx,r.hy,s.z1); o.extr=true; o.layer=Math.max(1,Math.round(s.z1/.2));
    } else if(s.kind==='start'){
      const first=nearPrint(i,1), F=first?stepHead(first,0):PARK;
      if(u<.34){ o.head=lerpHead(PARK,PURGE0,ease(u/.34)); o.purgeX=null; }
      else if(u<.74){ const e=(u-.34)/.4; o.head={x:lerp(-100,-20,e),bedY:PURGE0.bedY,nz:PURGE0.nz}; o.purgeX=lerp(-100,-20,e); o.extr=true; }
      else { o.head=lerpHead({x:-20,bedY:PURGE0.bedY,nz:PURGE0.nz},F,ease((u-.74)/.26)); }
    } else if(s.kind==='swap'){
      const prev=nearPrint(i,-1), next=nearPrint(i,1);
      const A=prev?stepHead(prev,1):PARK, B=next?stepHead(next,0):PARK, Pp={x:-142,bedY:A.bedY,nz:A.nz+2};
      if(u<.2) o.head=lerpHead(A,Pp,ease(u/.2)); else if(u<.86) o.head=Pp; else o.head=lerpHead(Pp,B,ease((u-.86)/.14));
      const fromK=s.from, toK=s.to, l1=1-clamp((u-.12)/.3,0,1), l2=clamp((u-.5)/.28,0,1);
      o.tube=[]; if(l1>0) o.tube.push([0,l1,fromK]); if(l2>0) o.tube.push([0,l2,toK]);
      o.slot=(u<.46?(fromK==='ink'?1:0):(toK==='ink'?1:0));
      o.spinDir=u>.12&&u<.42?{slot:fromK==='ink'?1:0,v:-5}:(u>.5&&u<.78?{slot:toK==='ink'?1:0,v:6}:null);
      if(u>.76&&u<.9){ const e=(u-.76)/.14; o.blob={x:Pp.x,y:YN,z:Pp.nz-1-e*2.5,r:1+e*3.2,c:mix(fil(fromK==='ink'?st.ink:st.base).hex,fil(toK==='ink'?st.ink:st.base).hex,e)}; }
      else if(u>=.9){ const e=(u-.9)/.1; o.blob={x:Pp.x,y:YN,z:lerp(Pp.nz-3.5,4,e*e),r:4.2,c:fil(toK==='ink'?st.ink:st.base).hex,a:1-e*.6}; }
      o.colorKey=toK; o.swapping=true;
    } else {
      const prev=nearPrint(i,1-2), A=prev?stepHead(prev,1):PARK;
      o.head=lerpHead(A,PARK,ease(u)); o.layer=Math.round(piece.H/.2);
    }
    return o;
  }
  function restState(){
    const lastKey=plan.last;
    return {kind:'rest',done:plan.final,partial:null,extr:false,colorKey:lastKey,purgeX:-20,slot:lastKey==='ink'?1:0,tube:[[0,1,lastKey]],blob:null,head:PARK,layer:Math.round(piece.H/.2)};
  }

  /* ---- impressora ---- */
  function drawSpool(x,y,z,R,hex,active,ang){
    const pl=dy=>plane([x,y+dy,z],[1,0,0],[0,0,1]);
    pl(30); ctx.fillStyle=pal.spoolBack; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.fill();
    const side=mix(hex,'#000000',.35);
    for(let d=26;d>=5;d-=4){ pl(d); ctx.fillStyle=side; ctx.beginPath(); ctx.arc(0,0,R*.84,0,TAU); ctx.fill(); }
    pl(3); ctx.fillStyle=hex; ctx.beginPath(); ctx.arc(0,0,R*.84,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.12)'; ctx.lineWidth=.9; for(let rr2=R*.4;rr2<R*.84;rr2+=R*.09){ ctx.beginPath(); ctx.arc(0,0,rr2,0,TAU); ctx.stroke(); }
    pl(0);
    ctx.fillStyle=pal.flange; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.arc(0,0,R*.9,0,TAU,true); ctx.fill();
    ctx.strokeStyle=pal.flange; ctx.lineWidth=R*.1; ctx.lineCap='round';
    ctx.beginPath(); for(let k=0;k<3;k++){ const a=ang+k*TAU/3; ctx.moveTo(Math.cos(a)*R*.3,Math.sin(a)*R*.3); ctx.lineTo(Math.cos(a)*R*.88,Math.sin(a)*R*.88);} ctx.stroke();
    ctx.fillStyle=pal.flange; ctx.beginPath(); ctx.arc(0,0,R*.32,0,TAU); ctx.fill();
    ctx.fillStyle=pal.bg; ctx.beginPath(); ctx.arc(0,0,R*.13,0,TAU); ctx.fill();
    if(active){ ctx.strokeStyle=pal.acc; ctx.lineWidth=3/ (cam.s||1) * DPR(); ctx.beginPath(); ctx.arc(0,0,R+5,0,TAU); ctx.stroke(); }
    ctx.setTransform(1,0,0,1,0,0);
  }
  function drawAMS(o){
    const ax=AMS.x, ay=AMS.y, cols=slotColors();
    box(ax-88,ay-40,0,ax+88,ay+36,20,pal.body);
    box(ax-7,ay-2,20,ax+7,ay+12,262,pal.frame);
    const sp=[[-46,196],[46,196],[-46,92],[46,92]];
    const hub=W2S(ax,ay+2,268);
    // alimentadores
    sp.forEach((p,i)=>{ const a=W2S(ax+p[0]*.55,ay-8,p[1]+30); ctx.strokeStyle=i===o.slot?rgba(cols[i],.9):pal.tube; ctx.lineWidth=(i===o.slot?2.2:1.6)*DPR(); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.quadraticCurveTo(a[0],hub[1]+ (a[1]-hub[1])*.2,hub[0],hub[1]); ctx.stroke(); });
    sp.forEach((p,i)=>drawSpool(ax+p[0],ay-26,p[1],42,cols[i],i===o.slot,spin[i]));
    box(ax-20,ay-10,256,ax+20,ay+14,280,pal.body);
    const L=W2S(ax,ay-40,0); ctx.fillStyle=pal.muted; ctx.font='500 '+(12*DPR())+'px "JetBrains Mono", monospace'; ctx.textAlign='center'; ctx.fillText('AMS lite',L[0],L[1]+18*DPR()); ctx.textAlign='left';
  }
  function drawHead(o){
    const h=o.head, x=h.x, y=YN, z=h.nz;
    box(x-7,y-7,z+6,x+7,y+7,z+14,{t:mix(pal.gold,pal.bg,.3),f:mix(pal.gold,pal.bg,.45),s:mix(pal.gold,pal.bg,.6),e:null});
    const P=W2S; poly([P(x-4,y-1,z+6),P(x+4,y-1,z+6),P(x+1,y-1,z+.3),P(x-1,y-1,z+.3)],pal.gold,null);
    box(x-25,y-24,z+14,x+25,y+16,z+86,pal.head);
    plane([x,y-24.2,z],[1,0,0],[0,0,1]);
    ctx.fillStyle=pal.dark?mix(pal.s2,pal.text,.3):mix(pal.s1,pal.bg,.2); ctx.beginPath(); rr(ctx,-21,20,42,62,6); ctx.fill();
    ctx.strokeStyle=pal.line; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(0,56,13,0,TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0,56,4,0,TAU); ctx.stroke();
    ctx.fillStyle=pal.acc; ctx.fillRect(-14,25,28,3.2);
    ctx.setTransform(1,0,0,1,0,0);
    if(o.extr){ const n=P(x,y,z); const col=fil(o.colorKey==='ink'?st.ink:st.base).hex; const g=ctx.createRadialGradient(n[0],n[1],0,n[0],n[1],12*DPR()); g.addColorStop(0,rgba(col,.85)); g.addColorStop(1,rgba(col,0)); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(n[0],n[1],12*DPR(),0,TAU); ctx.fill(); }
  }
  function bez(p0,p1,p2,p3,t){ const u=1-t; return [u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0], u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]; }
  function drawTube(o){
    const h=o.head, p0=W2S(AMS.x,AMS.y+2,280), p1=W2S(AMS.x,AMS.y-20,470), p2=W2S(h.x,YN-4,h.nz+86+170), p3=W2S(h.x,YN-4,h.nz+86);
    const N=48, pts=[]; for(let i=0;i<=N;i++) pts.push(bez(p0,p1,p2,p3,i/N));
    const line=(a,b,col,w)=>{ ctx.strokeStyle=col; ctx.lineWidth=w; ctx.lineCap='round'; ctx.beginPath(); const i0=Math.round(a*N),i1=Math.round(b*N); for(let i=i0;i<=i1;i++){ i===i0?ctx.moveTo(pts[i][0],pts[i][1]):ctx.lineTo(pts[i][0],pts[i][1]); } ctx.stroke(); };
    line(0,1,pal.tube,5*DPR());
    o.tube.forEach(seg=>{ if(seg[1]-seg[0]>.01) line(seg[0],seg[1],fil(seg[2]==='ink'?st.ink:st.base).hex,2.2*DPR()); });
  }
  function drawPrinter(o,pieceCb){
    const P=W2S, h=o.head;
    // sombra no chão
    plane([-60,40,0],[1,0,0],[0,1,0]);
    let g=ctx.createRadialGradient(0,0,0,0,0,360); g.addColorStop(0,'rgba(0,0,0,'+pal.shadow+')'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,360,0,TAU); ctx.fill(); ctx.setTransform(1,0,0,1,0,0);
    drawAMS(o);
    box(-175,-175,0,175,195,46,pal.body);
    poly([P(-40,-170,46),P(40,-170,46),P(40,190,46),P(-40,190,46)],mix(pal.body.t,pal.bg,.35),null);
    poly([P(92,-175.5,12),P(158,-175.5,12),P(158,-175.5,36),P(92,-175.5,36)],pal.screen,null);
    const pr=o.prog==null?1:o.prog; poly([P(98,-176,21),P(98+54*pr,-176,21),P(98+54*pr,-176,26),P(98,-176,26)],pal.acc,null);
    box(-175,YN+12,46,-151,YN+46,440,pal.frame);
    const by=h.bedY;
    box(-56,by-110,46,56,by+110,52,{t:pal.carriage,f:pal.carriage,s:pal.carriage,e:null});
    box(-128,by-128,52,128,by+128,BED_TOP,{t:pal.bed,f:pal.bedEdge,s:pal.bedEdge,e:mix(pal.bedLine,pal.bg,.3)});
    plane([0,by,BED_TOP],[1,0,0],[0,1,0]);
    ctx.strokeStyle=pal.bedLine; ctx.lineWidth=.7; ctx.beginPath();
    for(let v=-96;v<=96;v+=32){ ctx.moveTo(v,-124); ctx.lineTo(v,124); ctx.moveTo(-124,v); ctx.lineTo(124,v); } ctx.stroke();
    if(o.purgeX!=null){ ctx.strokeStyle=fil(st.base).hex; ctx.lineWidth=3; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-100,-118); ctx.lineTo(o.purgeX,-118); ctx.stroke(); }
    ctx.setTransform(1,0,0,1,0,0);
    if(pieceCb) pieceCb();
    if(o.blob){ const b=o.blob, q=W2S(b.x,b.y,b.z); ctx.globalAlpha=b.a==null?1:b.a; ctx.fillStyle=b.c; ctx.beginPath(); ctx.arc(q[0],q[1],b.r*cam.s,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
    box(-151,YN+14,h.nz+46,151,YN+40,h.nz+72,pal.frame);
    drawHead(o);
    box(151,YN+12,46,175,YN+46,440,pal.frame);
    box(-175,YN+12,440,175,YN+46,462,pal.frame);
    drawTube(o);
  }

  /* ---- vistas da peça ---- */
  function bedView(o){ const a=W2S(0,o.head.bedY,BED_TOP); return {ax:a[0],ay:a[1],za:0,S:cam.s*piece.k,th:cam.th,ph:cam.ph}; }
  function productView(){ const S=Math.min(W*.33,H*.31)/piece.R; return {ax:W*.5,ay:H*.5,za:piece.H/2,S,th:st.rotY,ph:st.rotX}; }
  function lerpView(a,b,t){ let th=b.th; return {ax:lerp(a.ax,b.ax,t),ay:lerp(a.ay,b.ay,t),za:lerp(a.za,b.za,t),S:lerp(a.S,b.S,t),th:lerp(a.th,th,t),ph:lerp(a.ph,b.ph,t)}; }
  function drawFloor(v,alpha){
    const R=piece.R*1.12, M=planeM(v,-1.2);
    ctx.globalAlpha=alpha;
    ctx.setTransform(M[0],M[1],M[2],M[3],M[4],M[5]);
    let g=ctx.createRadialGradient(0,0,0,0,0,R); g.addColorStop(0,rgba(pal.acc,pal.dark?.16:.12)); g.addColorStop(1,rgba(pal.acc,0));
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.fill();
    ctx.strokeStyle=pal.line; ctx.lineWidth=1.4/v.S*DPR(); ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.stroke();
    ctx.beginPath(); for(let a=0;a<TAU;a+=TAU/48){ const r2=R*(a%(TAU/4)<.01?.94:.97); ctx.moveTo(Math.cos(a)*R,Math.sin(a)*R); ctx.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);} ctx.stroke();
    g=ctx.createRadialGradient(0,0,0,0,0,piece.R*.75); g.addColorStop(0,'rgba(0,0,0,'+(pal.dark?.5:.22)+')'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,piece.R*.75,0,TAU); ctx.fill();
    ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1;
  }

  function render(){
    if(!ctx||!W||!piece) return;
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W,H);
    let o;
    if(mode==='print') o=sample(tPrint); else o=restState();
    o.prog=mode==='print'?tPrint/plan.total:1;
    if(o.spinDir){ spin[o.spinDir.slot]+=o.spinDir.v*.016; }
    const onBed=mode==='print';
    drawPrinter(o,onBed?()=>drawSolid(ctx,piece.parts,bedView(o),o.done,o.partial):null);
    if(mode!=='print'){
      const e=mode==='pop'?ease(clamp((popU-.22)/.78,0,1)):1;
      ctx.fillStyle=rgba(pal.bg,pal.dim*e); ctx.fillRect(0,0,W,H);
      const v1=productView();
      let v=v1;
      if(mode==='pop'){
        const v0=bedView(o), lift=Math.sin(clamp(popU/.3,0,1)*Math.PI/2)*14;
        v0.za-=lift; v=lerpView(v0,v1,e);
      }
      drawFloor(v,e);
      drawSolid(ctx,piece.parts,v,plan.final,null);
    }
    hud(o);
  }

  /* ---- HUD ---- */
  function hud(o){
    const est=estimate(), total=est.layers;
    const key=o.colorKey==='ink'?st.ink:st.base, f=fil(key);
    const pct=mode==='print'?Math.min(99,Math.floor(100*tPrint/plan.total)):100;
    const layer=mode==='print'?Math.min(total,o.layer):total;
    const sig=[layer,pct,key,Math.round(est.perPieceMin)].join('|');
    if(sig!==lastHud){
      lastHud=sig;
      el.querySelector('#p3Layer').textContent=layer+'/'+total;
      el.querySelector('#p3Pct').textContent=pct+'%';
      el.querySelector('#p3Col').textContent=f.name;
      el.querySelector('#p3ColDot').style.setProperty('--c',f.hex);
      el.querySelector('#p3Time').textContent=fmtMin(est.perPieceMin);
      el.querySelector('#p3Prog').style.width=(mode==='print'?pct:0)+'%';
    }
    let msg;
    if(mode==='print'){
      if(o.kind==='start') msg='Limpando o bico';
      else if(o.kind==='swap') msg='Troca de filamento: '+fil(o.colorKey==='ink'?st.base:st.ink).name.toLowerCase()+' para '+f.name.toLowerCase();
      else if(o.kind==='end') msg='Terminando';
      else msg=o.colorKey==='ink'?'Imprimindo o texto':'Imprimindo a base';
    } else msg=mode==='pop'?'Soltando a peça da placa':'Peça pronta. Arraste para girar.';
    if(msg!==lastStatus){ lastStatus=msg; el.querySelector('#p3Status').textContent=msg; }
  }

  /* ---- loop ---- */
  function frame(now){
    const dt=Math.min(.05,(now-lastT)/1000||0); lastT=now;
    if(mode==='print'){
      tPrint+=dt;
      const o=plan.steps.find(s=>tPrint<s.t1);
      if(o&&o.kind==='print'){ const a=o.color==='ink'?1:0; spin[a]+=dt*1.4; }
      if(tPrint>=plan.total){ mode='pop'; popU=0; }
    } else if(mode==='pop'){
      popU+=dt/1.5; if(popU>=1){ popU=1; finish(true); return; }
    }
    render();
    raf=requestAnimationFrame(frame);
  }
  function setUiPrinting(on){
    const b=el.querySelector('#p3PrintLbl'); b.textContent=on?'Recomeçar':(plan&&lastPrinted?'Imprimir de novo':'Imprimir');
    el.querySelector('#p3Skip').hidden=!on;
    el.querySelector('#p3RotWrap').hidden=on;
    stage.classList.toggle('can-drag',!on);
  }
  let lastPrinted=false, waTouched=false;
  const touch=()=>{ waTouched=true; };
  function play(){
    lastPrinted=true;
    if(C.reduced){ finish(false); C.toast('Peça pronta'); return; }
    mode='print'; tPrint=0; popU=0; setUiPrinting(true);
    const r=stage.getBoundingClientRect(); if(r.top<60||r.bottom>window.innerHeight) stage.scrollIntoView({behavior:'smooth',block:r.height>window.innerHeight-90?'start':'center'});
    cancelAnimationFrame(raf); lastT=performance.now(); raf=requestAnimationFrame(frame);
  }
  function finish(fromAnim){
    cancelAnimationFrame(raf); raf=null; mode='product'; popU=1; setUiPrinting(false); render();
  }

  /* ---- tamanho ---- */
  function resize(){
    const r=stage.getBoundingClientRect(); if(r.width<10) return;
    const d=DPR(); W=Math.round(r.width*d); H=Math.round(r.height*d);
    cv.width=W; cv.height=H; fitCam(); render();
  }

  /* ---- controles ---- */
  const qtyFromV=v=>{ let q=Math.round(1+499*Math.pow(v/1000,2)); if(q>100) q=Math.round(q/10)*10; else if(q>20) q=Math.round(q/5)*5; return clamp(q,1,500); };
  const vFromQty=q=>Math.round(1000*Math.sqrt((q-1)/499));
  function typeName(n){ const T=TYPES[st.type]; return n===1?T.label.toLowerCase():T.plural; }
  function waMsg(){
    const T=TYPES[st.type];
    return 'Oi, Matheus! Quero orçar uma peça em impressão 3D.\nPeça: '+T.label+'\nTexto: '+((!st.text.trim()||st.text.trim()==='SUA MARCA')?'vou te mandar a logo':st.text.trim())+'\nCor da base: '+fil(st.base).name+'\nCor do texto: '+fil(st.ink).name+'\nQuantidade: '+st.qty;
  }
  function syncCopy(){
    const n=st.qty, tn=typeName(n), txt=st.text.trim();
    el.querySelector('#p3QtyOut').textContent=n+(n===1?' peça':' peças');
    const q=el.querySelector('#p3Qty'); q.setAttribute('aria-valuetext',n+(n===1?' peça':' peças')); q.style.setProperty('--p',(q.value/10)+'%');
    const e=estimate();
    el.querySelector('#p3Batch').textContent='Cabem '+e.per+' por rodada. '+(n===1?'1 peça':n+' peças')+(e.plates>1?' em '+e.plates+' rodadas':' em 1 rodada')+', cerca de '+fmtH(e.totalH)+' de máquina (estimativa).';
    el.querySelector('#p3SumMain').textContent=n+' '+tn+(txt?' com “'+txt+'”':' sem texto ainda');
    el.querySelector('#p3SumSub').textContent='Base '+fil(st.base).name.toLowerCase()+', texto '+fil(st.ink).name.toLowerCase()+'. A mensagem já vai com tudo isso.';
    const lbl='Orçar '+n+' '+tn+' com essa arte';
    el.querySelector('#p3WaLbl').textContent=lbl;
    const msg=waMsg(); el.querySelector('#p3Wa').href=C.wa(msg);
    if(C.current==='impressao-3d'&&waTouched) C.setWaMessage(msg,'Orçar minha peça');
    el.querySelector('#p3Count').textContent=st.text.length+'/16';
    el.querySelector('#p3BaseName').textContent=fil(st.base).name;
    el.querySelector('#p3InkName').textContent=fil(st.ink).name;
    cv.setAttribute('aria-label','Prévia de '+(TYPES[st.type].label==='Medalha'?'uma medalha':TYPES[st.type].label==='Placa de mesa'?'uma placa de mesa':'um '+TYPES[st.type].label.toLowerCase())+' '+fil(st.base).name.toLowerCase()+(txt?' com o texto '+txt+' em '+fil(st.ink).name.toLowerCase():''));
  }
  function buildSwatches(){
    const mk=(wrap,name,sel)=>{ wrap.innerHTML=FIL.map(f=>'<input type="radio" name="'+name+'" id="'+name+'-'+f.id+'" value="'+f.id+'"'+(f.id===sel?' checked':'')+'><label for="'+name+'-'+f.id+'" title="'+f.name+'"><i style="--c:'+f.hex+'"></i><span class="sr-only">'+f.name+'</span></label>').join(''); };
    mk(el.querySelector('#p3Base'),'p3base',st.base); mk(el.querySelector('#p3Ink'),'p3ink',st.ink);
    syncInkDisabled();
  }
  function syncInkDisabled(){
    el.querySelectorAll('input[name=p3ink]').forEach(i=>{ i.disabled=i.value===st.base; i.checked=i.value===st.ink; });
    el.querySelectorAll('input[name=p3base]').forEach(i=>{ i.checked=i.value===st.base; });
  }
  function bestInk(base){ const Lb=lum(fil(base).hex); let best=null,bd=-1; FIL.forEach(f=>{ if(f.id===base) return; const L=lum(f.hex), c=(Math.max(L,Lb)+.05)/(Math.min(L,Lb)+.05); if(c>bd){bd=c;best=f.id;} }); return best; }
  function onGeometry(){
    const frac=mode==='print'?tPrint/plan.total:0;
    buildPiece();
    if(mode==='print') tPrint=frac*plan.total;
    syncCopy(); if(mode!=='print'&&mode!=='pop') render();
  }
  function setType(t){
    st.type=t; el.querySelectorAll('#p3Types .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===t)));
    onGeometry();
  }
  function scrollToDemo(focus){
    const d=el.querySelector('#p3Demo');
    d.scrollIntoView({behavior:C.reduced?'auto':'smooth',block:'start'});
    if(focus){ const i=el.querySelector('#p3Text'); setTimeout(()=>{ i.focus({preventScroll:true}); i.select(); },C.reduced?0:450); }
  }

  /* ---- arrastar para girar ---- */
  function bindRotate(target,get,set,canDrag,onMove){
    let drag=null;
    target.addEventListener('pointerdown',e=>{ if(!canDrag()) return; drag={x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType!=='mouse'}; try{target.setPointerCapture(e.pointerId);}catch(_){} target.classList.add('dragging'); });
    target.addEventListener('pointermove',e=>{ if(!drag||e.pointerId!==drag.id) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY; const r=get(); r.y+=dx*.012; if(!drag.touch) r.x=clamp(r.x-dy*.006,.32,1.38); set(r); onMove(); });
    const end=()=>{ drag=null; target.classList.remove('dragging'); };
    target.addEventListener('pointerup',end); target.addEventListener('pointercancel',end); target.addEventListener('lostpointercapture',end);
  }
  const wrapDeg=a=>{ let d=Math.round(a*180/Math.PI); d=((d+180)%360+360)%360-180; return d; };
  function syncRotSlider(inp,rad){ const d=wrapDeg(rad); inp.value=d; inp.setAttribute('aria-valuetext',d+' graus'); inp.style.setProperty('--p',((d+180)/3.6)+'%'); }

  /* =================== RABISCO =================== */
  const Dd={strokes:[],cur:null,rot:-14*Math.PI/180,tilt:.86,grow:1,raf:null,piece:null};
  let pad,pctx,PW=0,PH=0,res,rctx,RW=0,RH=0;
  function exampleDoodle(){
    let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647-.5; };
    const path=(pts,step)=>{ const out=[]; for(let i=0;i<pts.length-1;i++){ const a=pts[i],b=pts[i+1],n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step)); for(let k=0;k<n;k++){ const t=k/n; out.push([a[0]+(b[0]-a[0])*t+rnd()*.006,a[1]+(b[1]-a[1])*t+rnd()*.008]); } } out.push(pts[pts.length-1]); return out; };
    const sun=[]; for(let a=0;a<=TAU+.3;a+=.22) sun.push([.775+Math.cos(a)*.085+rnd()*.005,.25+Math.sin(a)*.11+rnd()*.006]);
    return [
      path([[.12,.80],[.33,.38],[.45,.58],[.58,.30],[.88,.80],[.12,.80]],.03),
      path([[.51,.42],[.56,.48],[.6,.42],[.645,.47]],.02),
      sun
    ];
  }
  function padSize(){ const r=pad.getBoundingClientRect(); if(r.width<10) return; const d=DPR(); PW=Math.round(r.width*d); PH=Math.round(r.height*d); pad.width=PW; pad.height=PH; padDraw(); }
  function padDraw(){
    if(!pctx||!PW) return; pctx.setTransform(1,0,0,1,0,0); pctx.clearRect(0,0,PW,PH);
    pctx.strokeStyle=C.cssVar('--text'); pctx.lineWidth=PW*.026; pctx.lineCap='round'; pctx.lineJoin='round';
    Dd.strokes.forEach(s=>{ if(!s.length) return; pctx.beginPath(); pctx.moveTo(s[0][0]*PW,s[0][1]*PH); if(s.length===1) pctx.lineTo(s[0][0]*PW+.1,s[0][1]*PH); for(let i=1;i<s.length;i++) pctx.lineTo(s[i][0]*PW,s[i][1]*PH); pctx.stroke(); });
  }
  function padHint(){ const n=Dd.strokes.length; el.querySelector('#p3Make').disabled=!n; el.querySelector('#p3Undo').disabled=!n; el.querySelector('#p3Clear').disabled=!n; }
  function buildDoodle(){
    if(!Dd.strokes.length) return false;
    const AW=120, AH=90, lw=AW*.046;
    let x0=1,y0=1,x1=0,y1=0; Dd.strokes.forEach(s=>s.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}));
    const cx=(x0+x1)/2, cy=(y0+y1)/2;
    const toL=p=>[(p[0]-cx)*AW,(cy-p[1])*AH];
    const hw=(x1-x0)*AW/2+lw, hh=(y1-y0)*AH/2+lw, bx=[-hw,-hh,hw,hh];
    const draw=g=>{ g.strokeStyle='#000'; g.lineWidth=lw; g.lineCap='round'; g.lineJoin='round'; Dd.strokes.forEach(s=>{ g.beginPath(); const a=toL(s[0]); g.moveTo(a[0],a[1]); if(s.length===1) g.lineTo(a[0]+.05,a[1]); for(let i=1;i<s.length;i++){ const b=toL(s[i]); g.lineTo(b[0],b[1]); } g.stroke(); }); };
    const r=clamp(900/Math.max(hw*2,hh*2),5,14);
    const p={color:'acc',z0:0,z1:8,shear:0,box:bx};
    p.hi=makeMask(bx,r,draw); p.lo=makeMask(bx,r/3,draw);
    Dd.piece={parts:[p],R:Math.sqrt(hw*hw+hh*hh+16),H:8};
    tintDoodle(); return true;
  }
  function tintDoodle(){ if(!Dd.piece) return; const p=Dd.piece.parts[0], a=C.cssVar('--accent'); p.hi.tex=tintSet(p.hi,a,true); p.lo.tex=tintSet(p.lo,a,false); }
  function resSize(){ const r=res.getBoundingClientRect(); if(r.width<10) return; const d=DPR(); RW=Math.round(r.width*d); RH=Math.round(r.height*d); res.width=RW; res.height=RH; resDraw(); }
  function resDraw(){
    if(!rctx||!RW||!Dd.piece) return;
    rctx.setTransform(1,0,0,1,0,0); rctx.clearRect(0,0,RW,RH);
    const pc=Dd.piece, g=easeOut(Dd.grow);
    const v={ax:RW*.5,ay:RH*.56,za:pc.H/2,S:Math.min(RW*.5,RH*.47)/pc.R*(.92+.08*g),th:Dd.rot,ph:Dd.tilt};
    const M=planeM(v,-1); rctx.setTransform(M[0],M[1],M[2],M[3],M[4],M[5]);
    const sg=rctx.createRadialGradient(0,0,0,0,0,pc.R*.9); sg.addColorStop(0,'rgba(0,0,0,'+(document.documentElement.dataset.skin==='light'?.18:.45)+')'); sg.addColorStop(1,'rgba(0,0,0,0)');
    rctx.fillStyle=sg; rctx.beginPath(); rctx.arc(0,0,pc.R*.9,0,TAU); rctx.fill(); rctx.setTransform(1,0,0,1,0,0);
    drawSolid(rctx,pc.parts,v,[pc.H*Math.max(.02,g)],null);
  }
  function makeDoodle(){
    if(!buildDoodle()) return;
    cancelAnimationFrame(Dd.raf);
    if(C.reduced){ Dd.grow=1; resDraw(); return; }
    Dd.grow=0; let t0=performance.now();
    const tag=document.querySelector('#p3ResWrap .res-tag'), N=40;
    const step=now=>{ Dd.grow=Math.min(1,(now-t0)/1600); resDraw();
      if(tag){ if(Dd.grow<1){ tag.textContent='imprimindo · camada '+Math.max(1,Math.round(Dd.grow*N))+'/'+N; tag.classList.add('printing'); } else { tag.textContent='Arraste para girar'; tag.classList.remove('printing'); C.sfx('done'); } }
      if(Dd.grow<1) Dd.raf=requestAnimationFrame(step); };
    Dd.raf=requestAnimationFrame(step);
  }

  /* =================== registro =================== */
  let ro=null;
  C.onView('impressao-3d',{
    init(root){
      el=root; stage=el.querySelector('#p3Stage'); cv=el.querySelector('#p3Canvas'); ctx=cv.getContext('2d');
      pad=el.querySelector('#p3Pad'); pctx=pad.getContext('2d'); res=el.querySelector('#p3Res'); rctx=res.getContext('2d');
      readPal(); buildSwatches();
      el.querySelector('#p3Qty').value=vFromQty(st.qty);
      buildPiece();

      const txt=el.querySelector('#p3Text');
      txt.addEventListener('input',()=>{ touch(); st.text=txt.value.slice(0,16); onGeometry(); });
      el.querySelectorAll('#p3Types .chip').forEach(b=>b.addEventListener('click',()=>{ touch(); setType(b.dataset.type); }));
      el.querySelector('#p3Base').addEventListener('change',e=>{ touch();
        st.base=e.target.value; let note='A cor do texto precisa ser diferente da base.';
        if(st.ink===st.base){ st.ink=bestInk(st.base); note='O texto mudou para '+fil(st.ink).name.toLowerCase()+' para aparecer na base.'; }
        el.querySelector('#p3InkNote').textContent=note;
        syncInkDisabled(); tint(); syncCopy(); if(mode==='product') render();
      });
      el.querySelector('#p3Ink').addEventListener('change',e=>{ touch(); if(e.target.value===st.base) return; st.ink=e.target.value; el.querySelector('#p3InkNote').textContent='A cor do texto precisa ser diferente da base.'; syncInkDisabled(); tint(); syncCopy(); if(mode==='product') render(); });
      const q=el.querySelector('#p3Qty');
      q.addEventListener('input',()=>{ touch(); st.qty=qtyFromV(+q.value); syncCopy(); if(mode==='product') render(); });
      el.querySelector('#p3Print').addEventListener('click',()=>{ touch(); syncCopy(); play(); });
      el.querySelector('#p3Skip').addEventListener('click',()=>finish(false));

      const rot=el.querySelector('#p3Rot');
      rot.addEventListener('input',()=>{ st.rotY=+rot.value*Math.PI/180; rot.setAttribute('aria-valuetext',rot.value+' graus'); rot.style.setProperty('--p',((+rot.value+180)/3.6)+'%'); if(mode==='product') render(); });
      syncRotSlider(rot,st.rotY);
      bindRotate(stage,()=>({x:st.rotX,y:st.rotY}),r=>{ st.rotX=r.x; st.rotY=r.y; },()=>mode==='product',()=>{ syncRotSlider(rot,st.rotY); render(); });

      el.querySelectorAll('[data-p3type]').forEach(b=>b.addEventListener('click',()=>{ touch(); setType(b.dataset.p3type); scrollToDemo(true); }));
      el.querySelectorAll('[data-p3go=rabisco]').forEach(b=>b.addEventListener('click',()=>{ el.querySelector('#p3Rabisco').scrollIntoView({behavior:C.reduced?'auto':'smooth',block:'start'}); }));

      /* rabisco */
      Dd.strokes=exampleDoodle(); buildDoodle(); padHint();
      const ptN=e=>{ const r=pad.getBoundingClientRect(); return [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)]; };
      pad.addEventListener('pointerdown',e=>{ e.preventDefault(); try{pad.setPointerCapture(e.pointerId);}catch(_){} Dd.cur=[ptN(e)]; Dd.strokes.push(Dd.cur); el.querySelector('#p3PadHint').textContent='Quando terminar, aperte Transformar em peça.'; padDraw(); padHint(); });
      pad.addEventListener('pointermove',e=>{ if(!Dd.cur) return; const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e]; (evs.length?evs:[e]).forEach(ev=>Dd.cur.push(ptN(ev))); padDraw(); });
      const endS=()=>{ Dd.cur=null; };
      pad.addEventListener('pointerup',endS); pad.addEventListener('pointercancel',endS);
      el.querySelector('#p3Undo').addEventListener('click',()=>{ Dd.strokes.pop(); padDraw(); padHint(); });
      el.querySelector('#p3Clear').addEventListener('click',()=>{ Dd.strokes=[]; padDraw(); padHint(); el.querySelector('#p3PadHint').textContent='Desenhe qualquer formato aqui.'; });
      el.querySelector('#p3Make').addEventListener('click',makeDoodle);
      const dr=el.querySelector('#p3DRot'); syncRotSlider(dr,Dd.rot);
      dr.addEventListener('input',()=>{ Dd.rot=+dr.value*Math.PI/180; dr.setAttribute('aria-valuetext',dr.value+' graus'); dr.style.setProperty('--p',((+dr.value+180)/3.6)+'%'); resDraw(); });
      const rw=el.querySelector('#p3ResWrap');
      bindRotate(rw,()=>({x:Dd.tilt,y:Dd.rot}),r=>{ Dd.tilt=r.x; Dd.rot=r.y; },()=>true,()=>{ syncRotSlider(dr,Dd.rot); resDraw(); });

      if(window.ResizeObserver){ ro=new ResizeObserver(ents=>{ ents.forEach(en=>{ if(en.target===stage) resize(); else if(en.target===el.querySelector('#p3PadWrap')) padSize(); else resSize(); }); }); ro.observe(stage); ro.observe(el.querySelector('#p3PadWrap')); ro.observe(rw); }
      else window.addEventListener('resize',()=>{ resize(); padSize(); resSize(); });

      C.onSkin.push(()=>{ readPal(); tintDoodle(); padDraw(); resDraw(); lastHud=''; render(); });
      if(document.fonts&&document.fonts.load){
        Promise.race([Promise.all([document.fonts.load('900 60px "Big Shoulders Display"'),document.fonts.load('500 12px "JetBrains Mono"')]),new Promise(r=>setTimeout(r,1800))]).then(()=>{ buildPiece(); render(); }).catch(()=>{});
      }
      C.bindWa(el); syncCopy();
    },
    enter(root,data){
      requestAnimationFrame(()=>{ resize(); padSize(); resSize(); syncCopy(); });
      if(data&&data.intent==='brinde'){ touch(); syncCopy(); setTimeout(()=>scrollToDemo(true),60); }
    },
    leave(){
      cancelAnimationFrame(raf); raf=null; cancelAnimationFrame(Dd.raf);
      if(mode!=='product'){ mode='product'; popU=1; setUiPrinting(false); }
      if(Dd.grow<1){ Dd.grow=1; }
    }
  });
})();
