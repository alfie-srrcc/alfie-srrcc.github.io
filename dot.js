(() => {
  'use strict';
  const root = document.documentElement;
  const toggle = document.querySelector('.av-mode');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const title = document.querySelector('h1');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const home = document.body.classList.contains('av-home');
  let dots = [], frame, ink, previousWidth;

  function theme(night) {
    root.toggleAttribute('data-night', night);
    toggle.textContent = night ? 'Light' : 'Dark';
    toggle.setAttribute('aria-label', night ? 'Use light theme' : 'Use dark theme');
    ink = getComputedStyle(document.body).color;
    if (dots.length) draw();
  }
  let saved;
  try { saved = localStorage.getItem('av-theme'); } catch {}
  theme(saved === 'night');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const night = !root.hasAttribute('data-night');
    const apply = () => theme(night);
    if (document.startViewTransition && !reduced.matches) {
      const rect = toggle.getBoundingClientRect();
      root.style.setProperty('--av-origin', (rect.left+rect.width/2)+'px '+(rect.top+rect.height/2)+'px');
      root.classList.add('av-switch');
      document.startViewTransition(apply).finished.finally(()=>root.classList.remove('av-switch'));
    } else apply();
    try { localStorage.setItem('av-theme', night ? 'night' : 'day'); } catch {}
  });

  // Keep the full original heading available to readers and search engines.
  function typeset(label) {
    const old=dots;
    const narrow = home && title.clientWidth < 650;
    const rows = (narrow ? title.dataset.narrow : title.dataset.lines).split('|');
    const width = home ? (narrow ? 1060 : 2110) : 1120;
    ctx.font = 'bold 200px Arial, sans-serif';
    let size = Math.floor(Math.min(252, (width-48)*200 /
      Math.max(...rows.map(row => ctx.measureText(row).width))));
    const step = Math.max(5, Math.round(size/16));
    canvas.width = width;
    canvas.height = Math.ceil(size * (rows.length*1.03 + .24));
    if (label) {
      rows.splice(0,rows.length,label);
      ctx.font='bold 200px Arial';
      size=Math.min(canvas.height*.76,(width-50)*200/ctx.measureText(label).width);
    }
    ctx.font = 'bold '+size+'px Arial, sans-serif';
    ctx.textAlign = home ? 'center' : 'left';
    rows.forEach((row,i) => ctx.fillText(row,home ? width/2 : 12,label ? canvas.height/2+size*.34 : size*(.88+i*1.03)));
    const bitmap = ctx.getImageData(0,0,width,canvas.height).data;
    dots = [];
    for (let y=0;y<canvas.height;y+=step) {
      for (let x=0;x<width;x+=step) {
        if (bitmap[(y*width+x)*4+3]>120) dots.push({x,y,a:x,b:y,r:step*.403});
      }
    }
    if (!reduced.matches) {
      const lock=location.pathname.endsWith('cyber-security.html') && !old.length;
      dots.forEach((p,i)=>{
        const seed=old[Math.floor(i*old.length/dots.length)];
        if(lock){
          const a=i*2.39996;
          p.a=width/2+(i%3 ? 130*Math.sin(a) : (i%241)-120);
          p.b=i%3 ? 230-165*Math.abs(Math.cos(a)) : 230+(i*47%190);
        } else {
          p.a=(seed?.a ?? p.x)+Math.sin(i*4)*70;
          p.b=(seed?.b ?? p.y)+Math.cos(i*3)*95;
        }
      });
    }
    draw();
  }
  function draw() {
    cancelAnimationFrame(frame);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let active = false;
    for (const p of dots) {
      const dx=p.a-p.x, dy=p.b-p.y, distance=Math.hypot(dx,dy);
      ctx.fillStyle = distance>9 ? '#fa3928' : ink;
      ctx.beginPath();
      ctx.arc(p.a,p.b,p.r,0,Math.PI*2);
      ctx.fill();
      if (distance>.3) {
        active=true;
        p.a-=dx*.095;
        p.b-=dy*.095;
      }
    }
    if (active) frame=requestAnimationFrame(draw);
  }
  if (ctx && title.dataset.lines) {
    typeset();
    const source = document.createElement('span');
    source.append(...title.childNodes);
    canvas.setAttribute('aria-hidden','true');
    title.append(source,canvas);
    title.classList.add('av-title');
    previousWidth = title.clientWidth;
    window.addEventListener('resize', () => {
      if (previousWidth!==title.clientWidth) {
        previousWidth=title.clientWidth;
        typeset();
      }
    });
    canvas.addEventListener('pointermove', e => {
      if (reduced.matches || e.pointerType==='touch') return;
      const rect=canvas.getBoundingClientRect(), scale=canvas.width/rect.width;
      for (const p of dots) {
        const dx=p.x-(e.clientX-rect.left)*scale, dy=p.y-(e.clientY-rect.top)*scale;
        const dist=Math.hypot(dx,dy);
        const radius=canvas.width*.085;
        if (dist>=radius) continue;
        const factor=(radius-dist)*(.25+Math.random())/(dist||1);
        p.a=p.x+dx*factor; p.b=p.y+dy*factor;
      }
      draw();
    });
  }
  if (home && ctx && !reduced.matches) {
    const names={'computer-science.html':'Chased','mathematics.html':'Power towers','electrical-engineering.html':'Office lighting','cyber-security.html':'Cyber Security'};
    const nav=document.querySelector('.site-navigation');
    let preview;
    function show(label){
      if (preview===label || reduced.matches) return;
      preview=label;
      typeset(label);
    }
    nav.querySelectorAll('a').forEach(a=>{
      a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(names[a.getAttribute('href')])});
      a.addEventListener('focus',()=>show(names[a.getAttribute('href')]));
    });
    nav.addEventListener('pointerleave',()=>show());
    nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))show()});
  }
  const lab=document.querySelector('.av-demo');
  if (!lab) return;
const W=39,H=23,N=W*H,start=40,end=N-41,wall=new Set();
for(let x=4;x<W-1;x+=5)for(let y=0;y<H;y++)if(![2+x*7%19,3+x*3%17].includes(y))wall.add(y*W+x);
function search(type){
 let q=[start],cost={[start]:0},prev={},seen=new Set(),h=n=>Math.abs(n%W-end%W)+Math.abs(Math.floor(n/W)-21);
 while(q.length){if(type==='A*')q.sort((a,b)=>cost[b]+h(b)-cost[a]-h(a));let n=type==='BFS'?q.shift():q.pop();if(seen.has(n))continue;seen.add(n);if(n===end)break;
 for(let v of [n+W,n-1,n-W,n+1]){if(v<0||v>=N||Math.abs(v%W-n%W)>1||wall.has(v)||seen.has(v)||cost[v]!=null&&cost[v]<=cost[n]+1)continue;prev[v]=n;cost[v]=cost[n]+1;q.push(v)}}
 let path=[];for(let n=end;n!=null;n=prev[n])path.unshift(n);return {seen,path}}

  let anim;
  function run(btn,play=true){
    cancelAnimationFrame(anim);
    for (const b of lab.querySelectorAll('button')) b.setAttribute('aria-pressed',b===btn);
    const {seen,path}=search(btn.textContent);
    const g=lab.querySelector('canvas').getContext('2d');
    const result=lab.querySelector('.av-result');
    const startTime=performance.now();
    let last=-1;
    function paint(now){
      const tick=!play||reduced.matches ? path.length : Math.min(path.length,1+Math.floor((now-startTime)/22));
      if(tick<path.length)anim=requestAnimationFrame(paint);
      if(tick===last)return;
      last=tick;
      if(tick===path.length){
        result.textContent=(tick-1)+' steps / '+seen.size+' cells explored';
        result.removeAttribute('aria-busy');
      }else{
        result.setAttribute('aria-busy','true');
        result.textContent=(tick-1)+' / '+(path.length-1)+' steps';
      }
      g.clearRect(0,0,1200,720);
      const red=new Set(path.slice(0,tick));
      for(let n=0;n<N;n++){
        const hit=red.has(n),mark=n===start||n===end;
        g.shadowBlur=hit?18:0;
        g.shadowColor='red';
        g.fillStyle=mark?'white':hit?'#ff4533':wall.has(n)?'#222225':seen.has(n)?'#96969a':'#525256';
        g.beginPath();
        g.arc(30+n%W*30,30+Math.floor(n/W)*30,mark?13:hit?11:wall.has(n)?3:7,0,7);
        g.fill();
      }
    }
    paint(startTime);
  }
  let manual=false;
  for(const b of lab.querySelectorAll('button'))b.onclick=()=>{manual=true;run(b)};
  run(lab.querySelector('button'),false);
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        observer.disconnect();
        if(!manual)run(lab.querySelector('button'));
      }
    },{threshold:.25});
    observer.observe(lab);
  }
})();

(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const make=(tag,cls)=>{
    const el=document.createElement(tag);
    el.className=cls;
    el.setAttribute('aria-hidden','true');
    return el;
  };
  const meter=make('div','av-progress');
  document.body.append(meter);
  function scrollProgress(){
    const range=document.documentElement.scrollHeight-innerHeight;
    meter.style.setProperty('--filled',(range?scrollY/range*100:0)+'%');
  }
  addEventListener('scroll',scrollProgress,{passive:true});
  addEventListener('resize',scrollProgress);
  addEventListener('load',scrollProgress);
  scrollProgress();
  const nav=$('.site-navigation'),marker=make('span','av-current');
  nav.append(marker);
  function indicate(link){
    const a=link||nav.querySelector('[aria-current]');
    const rect=a.getBoundingClientRect(), origin=nav.getBoundingClientRect();
    marker.style.width=rect.width+'px';
    marker.style.transform='translate('+(rect.left-origin.left)+'px,'+(rect.bottom-origin.top-2)+'px)';
  }
  nav.querySelectorAll('a').forEach(a=>{
    a.addEventListener('pointerenter',()=>indicate(a));
    a.addEventListener('focus',()=>indicate(a));
  });
  nav.addEventListener('pointerleave',()=>indicate());
  nav.addEventListener('focusout',()=>indicate());
  addEventListener('resize',()=>indicate());
  indicate();
  if (reduced.matches) return;
  function onView(el,callback){
    if(!el||!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(events=>{
      if(events.some(e=>e.isIntersecting)){
        observer.disconnect();
        if(!reduced.matches)callback(el);
      }
    },{threshold:.12});
    observer.observe(el);
  }
  for(const el of all('.subject-card, .mechanic, .crypto-card, .contributions>div, .drawing-grid figure, .formula, .result-hero math')){
    onView(el,node=>{
      const equation=node.matches('.formula, math');
      node.animate(equation ? [{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}] :
        [{opacity:.45,translate:'0 20px'},{opacity:1,translate:'0 0'}],
        {duration:equation?900:480,easing:'ease-out'});
    });
  }
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    for(const el of all('.subject-card,.button,.text-link,.arrow-link,.av-tabs button,.demo-controls button,.mini')){
      el.addEventListener('pointermove',e=>{
        if(reduced.matches)return;
        const rect=el.getBoundingClientRect();
        const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;
        const card=el.querySelector('.project-image');
        if(card)card.style.transform='perspective(850px) rotateX('+(-y*9)+'deg) rotateY('+(x*10)+'deg)';
        else el.style.translate=x*9+'px '+y*7+'px';
      });
      el.addEventListener('pointerleave',()=>{
        const card=el.querySelector('.project-image');
        if(card)card.style.transform='';
        el.style.translate='';
      });
    }
  }
  const launch=$('#run');
  if(launch){
    let requested=false;
    launch.addEventListener('click',()=>requested=true);
    onView($('#grid'),()=>{if(!requested&&!launch.disabled)launch.click()});
  }
  const graph=$('#plot');
  if(graph){
    const trace=()=>{
      const curve=graph.querySelector('path:last-child');
      if(!curve||reduced.matches)return;
      const len=curve.getTotalLength();
      if(len>0)curve.animate([{strokeDasharray:String(len),strokeDashoffset:len},{strokeDasharray:String(len),strokeDashoffset:0}],{duration:750,easing:'ease-out'});
    };
    onView(graph,trace);
    new MutationObserver(trace).observe(graph,{childList:true});
  }
  const cipher=$('#crypto-cipher');
  if(cipher){
    const track=make('div','av-wire');
    track.innerHTML='<span>A</span><i><b>HELLO</b></i><span>B</span>';
    $('.crypto-participants').before(track);
    const packet=track.querySelector('b');
    let timer;
    function clearPacket(){
      clearTimeout(timer);
      packet.getAnimations().forEach(a=>a.cancel());
      packet.textContent='HELLO';
    }
    $('#crypto-reset').addEventListener('click',clearPacket);
    $('#crypto-mode').addEventListener('change',clearPacket);
    new MutationObserver(()=>{
      clearPacket();
      if(reduced.matches||$('#crypto-decrypt').disabled)return;
      packet.animate([{left:'0%',transform:'translateX(0)'},{left:'100%',transform:'translateX(-100%)'}],
        {duration:1450,easing:'ease-in-out',fill:'forwards'});
      timer=setTimeout(()=>packet.textContent='• 7F A2 •',370);
    }).observe(cipher,{childList:true});
  }
  const study=$('#project .contributions');
  if(!study)return;
  const panel=make('div','av-light-study');
  let lights='';
  for(let i=0;i<9;i++){
    const x=80+(i%3)*90,y=40+Math.floor(i/3)*90;
    lights+='<g style="--delay:'+(i*110+420)+'ms"><rect class="av-pool" x="'+x+'" y="'+y+'" width="90" height="90"/><path d="M'+x+' '+y+'h90v90h-90Z"/><circle class="av-lamp" cx="'+(x+45)+'" cy="'+(y+45)+'" r="8"/></g>';
  }
  panel.innerHTML='<svg viewBox="0 0 540 380"><g transform="matrix(.87 .4 -.87 .4 235 86)">'+lights+'<path class="av-circuit" pathLength="1" d="M125 85h180v90H125v90h180"/></g></svg><span>Lighting sequence / illustrative layout</span>';
  study.before(panel);
  onView(panel,el=>el.classList.add('av-lit'));
  onView($('.results-panel'),el=>{
    for(const cell of el.querySelectorAll('td:last-child')){
      const node=cell.firstChild;
      if(node.nodeType!==3)continue;
      const text=node.nodeValue;
      cell.setAttribute('aria-label',cell.textContent);
      const started=performance.now();
      function count(now){
        const f=Math.min(1,(now-started)/850);
        if(f>=1||reduced.matches){node.nodeValue=text;return}
        node.nodeValue=text.replace(/\d+/g,n=>Math.round(+n*(1-(1-f)**3)));
        requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    }
  });
})();
