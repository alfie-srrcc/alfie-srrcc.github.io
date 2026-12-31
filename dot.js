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
    theme(night);
    try { localStorage.setItem('av-theme', night ? 'night' : 'day'); } catch {}
  });

  // Keep the full original heading available to readers and search engines.
  function typeset() {
    const narrow = home && title.clientWidth < 650;
    const rows = (narrow ? title.dataset.narrow : title.dataset.lines).split('|');
    const width = home ? (narrow ? 1060 : 2110) : 1120;
    ctx.font = 'bold 200px Arial, sans-serif';
    const size = Math.floor(Math.min(252, (width-48)*200 /
      Math.max(...rows.map(row => ctx.measureText(row).width))));
    const step = Math.max(5, Math.round(size/16));
    canvas.width = width;
    canvas.height = Math.ceil(size * (rows.length*1.03 + .24));
    ctx.font = 'bold '+size+'px Arial, sans-serif';
    ctx.textAlign = home ? 'center' : 'left';
    rows.forEach((row,i) => ctx.fillText(row,home ? width/2 : 12,size*(.88+i*1.03)));
    const bitmap = ctx.getImageData(0,0,width,canvas.height).data;
    dots = [];
    for (let y=0;y<canvas.height;y+=step) {
      for (let x=0;x<width;x+=step) {
        if (bitmap[(y*width+x)*4+3]>120) dots.push({x,y,a:x,b:y,r:step*.403});
      }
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
function run(btn){
 cancelAnimationFrame(anim);for(let b of lab.querySelectorAll('button'))b.setAttribute('aria-pressed',b===btn);
 let {seen,path}=search(btn.textContent),g=lab.querySelector('canvas').getContext('2d'),tick=reduced.matches?path.length:0;
 lab.querySelector('.av-result').textContent=(path.length-1)+' steps / '+seen.size+' cells explored';
 function paint(){g.clearRect(0,0,1200,720);let red=new Set(path.slice(0,tick));
 for(let n=0;n<N;n++){let hit=red.has(n),mark=n===start||n===end;g.shadowBlur=hit?18:0;g.shadowColor='red';g.fillStyle=mark?'white':hit?'#ff4533':wall.has(n)?'#222225':seen.has(n)?'#96969a':'#525256';g.beginPath();g.arc(30+n%W*30,30+Math.floor(n/W)*30,mark?13:hit?11:wall.has(n)?3:7,0,7);g.fill()}
 if(tick<path.length){tick+=2;anim=requestAnimationFrame(paint)}}paint()}
for(let b of lab.querySelectorAll('button'))b.onclick=()=>run(b);run(lab.querySelector('button'))
})();
