// Office model in drawing coordinates. Kinds: horizontal, vertical, square and round.
(() => {
  'use strict';
  const line=(xs,ys,kind='h')=>ys.flatMap(y=>xs.map(x=>[x,y,kind]));
  const rooms=[];
  function addRoom(name,rect,points,record=''){
    rooms.push({name,rect,record,dim:100,lights:points.map(([x,y,kind='h'])=>({x,y,kind,on:true}))});
  }
  addRoom('Open office',[157,228,264,245],[
    ...line([205,289],[289],'v'),[378,316,'v'],...line([192,245,324,382],[368]),...line([205,289,376],[413],'v')
  ],'Open space · 684 lx');
  addRoom('Meeting room · west',[18,228,139,117],line([34,70,106,142],[242,329],'s'));
  addRoom('Meeting room · south-west',[18,345,139,128],[...line([34,69,104,140],[363,450],'s'),...line([41,86,129],[403])]);
  addRoom('Manager office · north',[421,228,88,75],line([447,491],[248,280],'s'));
  addRoom('Manager office · south',[421,303,88,72],line([447,491],[320,354],'s'));
  addRoom('HR office',[421,375,88,98],[...line([440,489],[394,453],'s'),[465,425,'v']],'HR office · 561 lx');
  addRoom('East corridor',[509,228,45,245],line([531],[246,285,325,365,397],'v'));
  addRoom('Electrical room',[554,228,166,78],[[637,252],[637,288]]);
  addRoom('Breakout area',[554,306,166,167],[[588,342,'o'],[688,342,'o'],[588,444,'o'],[688,444,'o'],[637,320,'o'],[637,461,'o'],[569,393,'o'],[703,393,'o']]);
  addRoom('Main corridor',[18,182,702,46],line(Array.from({length:18},(_,i)=>40+38.6*i),[205]));
  addRoom('Server room',[274,36,85,146],[[318,108]]);
  addRoom('West washroom',[359,36,83,146],line([380,421],[54,157]));
  addRoom('East washroom',[442,36,85,146],line([464,502],[69,117,165]));
  addRoom('Meeting room · north',[527,36,123,146],[...line([548,634],[54,163],'s'),...line([548,634],[92,127],'s'),...line([596],[63,146],'v')]);
  addRoom('Reception',[650,36,70,116],line([663,698],[67,114],'v'),'Reception · 301 lx');
  addRoom('Lobby',[650,152,32,30],[[661,164,'v']]);
  addRoom('Accessible WC',[682,152,38,30],[[701,168,'o']]);

  // Reference spread in plan pixels, not a physical mounting height.
  // Average a few points along each emitter, normalised to constant total output.
  const W=756,H=504,field=new Float32Array(W*H);
  function calc(R){
    const [x,y,w,h]=R.rect;
    for(let j=y;j<y+h;j++)field.fill(0,j*W+x,j*W+x+w);
    if(!R.dim)return;
    for(const l of R.lights){
      if(!l.on)continue;
      const offsets=l.kind==='h'||l.kind==='v'?[-8,0,8]:[0];
      for(const a of offsets){
        const u=l.x+(l.kind==='h'?a:0),v=l.y+(l.kind==='v'?a:0);
        for(let j=y;j<y+h;j++){
          const yTerm=1+((j-v)/46)**2;
          for(let i=x;i<x+w;i++){
            const f=yTerm+((i-u)/46)**2;
            field[j*W+i]+=R.dim/(100*offsets.length*f*f);
          }
        }
      }
    }
  }
  const colours=[[18,19,33],[54,59,179],[0,146,234],[34,215,181],[179,239,77],[255,221,71],[255,122,54],[255,241,186]];
  function ramp(v,palette){
    const n=Math.min(.99999,v/2.2)*(palette.length-1),i=Math.floor(n);
    return palette[i].map((a,k)=>Math.round(a+(palette[i+1][k]-a)*(n-i)));
  }
  const palettes=[colours,[[18,19,33],[123,111,91],[255,239,190]]].map(p=>Array.from({length:221},(_,i)=>ramp(i/100,p)));
  const shape=(x,y,w,h,r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
  function furniture(i){
    let s='';
    const table=(x,y,w,h,n=2,rotate=false)=>{
      s+=shape(x,y,w,h,2);
      for(let j=0;j<n;j++)for(const side of [-1,1]){
        const cx=rotate?x+(side<0?-8:w+2):x+(j+.5)*w/n-3;
        const cy=rotate?y+(j+.5)*h/n-3:y+(side<0?-8:h+2);
        s+=shape(cx,cy,6,6,2);
      }
    };
    if(i===0){
      for(const x of [233,321,365])for(const y of [239,276,313,385,422]){
        if(x===365&&y!==239)continue;
        table(x,y,26,26,2,true);s+='<path d="M'+(x+13)+' '+y+'v26"/>';
      }
      s+=shape(329,250,15,15)+shape(281,358,15,15);
    }
    if(i===1||i===2)table(39,i===1?273:397,90,19,6);
    if(i===3||i===4)table(467,i===3?263:328,17,14,1,true);
    if(i===5)table(455,403,18,40,2,true);
    if(i===7)for(let x of [572,617,662])s+=shape(x,235,36,9)+shape(x,289,36,9);
    if(i===8)for(let [x,y] of [[584,344],[651,344],[584,409],[651,409]])table(x,y,29,17);
    if(i===10)s+=shape(304,66,28,89);
    if(i===11||i===12)for(let y of [47,76,105,134])s+=shape(i===11?367:490,y,28,25);
    if(i===13)table(579,67,20,84,5,true);
    if(i===14)s+=shape(667,47,36,9)+shape(675,94,20,20,10);
    if(i===16)s+=shape(695,158,13,19,6);
    return s;
  }
  const desks=rooms.map((_,i)=>furniture(i));
  function vectors(selected,showFurniture,plan){
    const lightInk=plan?'#e5e6ec':'#11121a';
    const walls=rooms.map(R=>shape(...R.rect)).join('');
    const outline=shape(...rooms[selected].rect);
    let s='<g fill="none" stroke="#161821" stroke-width="4">'+walls+'</g><g fill="none" stroke="#f8f8f4" stroke-width="1.4">'+walls+'</g>';
    if(showFurniture)s+='<g stroke="white" stroke-opacity=".45" stroke-width="2" fill="#fff" fill-opacity=".13">'+desks.join('')+'</g><g stroke="'+lightInk+'" stroke-width=".85" fill="none">'+desks.join('')+'</g>';
    s+='<g fill="none" stroke="#111" stroke-width="3">'+outline+'</g><g fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 3">'+outline+'</g>';
    for(const R of rooms)for(const l of R.lights){
      const w=l.kind==='h'?20:l.kind==='v'?5:10,h=l.kind==='v'?20:l.kind==='h'?5:10;
      const on=l.on&&R.dim>0;
      s+='<g transform="translate('+l.x+' '+l.y+')" stroke="'+(on?'#0a0a0f':'#fff')+'" stroke-width="1.5" fill="'+(on?'white':'#26262c')+'">'+shape(-w/2,-h/2,w,h,l.kind==='o'?5:1)+(on?'':'<path stroke="#ff4936" stroke-width="2" d="M-5 5L5 -5"/>')+'</g>';
    }
    return s;
  }
  const root=document.querySelector('#office'), $=id=>root.querySelector('#ol-'+id);
  const canvas=root.querySelector('canvas'),g=canvas.getContext('2d'),svg=$('svg'),map=root.querySelector('.ol-map');
  const original=root.querySelector('.ol-original'),shell=root.querySelector('.ol-shell');
  const photo=()=>mode==='original'||mode==='plot';
  const record=root.querySelector('.ol-record'),tip=$('tip');
  let selected=0,mode='heat',zoom=false,view=[0,0,W,H];
  const room=()=>rooms[selected];
  rooms.forEach((R,i)=>{calc(R);$('room').add(new Option(R.name,i))});
  const baseline=field.slice();
  // Keep the colour scale fixed when lights change, including at zero.
  const peak=baseline.reduce((a,b)=>Math.max(a,b),0);
  const scale=2.2/Math.log1p(50*peak);
  const value=i=>mode==='heat' ? scale*Math.log1p(50*field[i]) : mode==='retained' ? (baseline[i] ? 2.2*field[i]/baseline[i] : 0) : field[i];
  function draw(){
    const [x,y,w,h]=room().rect;
    const factor=zoom?Math.max((w+18)/W,(h+18)/H):1;
    view=zoom?[x+w/2-W*factor/2,y+h/2-H*factor/2,W*factor,H*factor]:[0,0,W,H];
    svg.setAttribute('viewBox',view.join(' '));
    svg.innerHTML=vectors(selected,$('desk').checked,mode==='plan');
    canvas.width=W;canvas.height=H;
    const img=g.createImageData(W,H),data=img.data;
    const palette=palettes[mode==='light'||mode==='retained'?1:0],lines=$('lines').checked&&mode!=='plan';
    for(let j=0;j<H;j++){
      const py=Math.floor(view[1]+j*factor);
      if(py<0||py>=H)continue;
      for(let i=0;i<W;i++){
        const px=Math.floor(view[0]+i*factor);
        if(px<0||px>=W)continue;
        const idx=py*W+px,k=4*(j*W+i),v=value(idx);
        if(!v&&owners[idx]===0)continue;
        const colour=mode==='plan'?[37,39,46]:palette[Math.min(220,Math.round(v*100))];
        const border=lines&&(Math.floor(v*3)!==Math.floor(value(idx-1)*3)||Math.floor(v*3)!==Math.floor(value(idx-W)*3));
        for(let a=0;a<3;a++)data[k+a]=colour[a]*(border ? .57 : 1);
        data[k+3]=255;
      }
    }
    g.putImageData(img,0,0);
  }
  const owners=new Uint8Array(W*H);
  rooms.forEach(({rect:[x,y,w,h]},i)=>{for(let j=y;j<y+h;j++)owners.fill(i+1,j*W+x,j*W+x+w)});
  function controls(){
    const R=room();
    $('room').value=selected;
    $('dim').value=R.dim;
    $('level').textContent=R.dim+'%';
    $('on').textContent=(R.dim?R.lights.filter(l=>l.on).length:0)+' / '+R.lights.length;
    $('focus').textContent=zoom?'Full plan':'Zoom to room';
    $('lines').disabled=mode==='plan';
    $('fittings').innerHTML=R.lights.map((l,i)=>'<button data-light="'+i+'" aria-label="Fitting '+(i+1)+'" aria-pressed="'+l.on+'">'+String(i+1).padStart(2,'0')+'</button>').join('');
    record.textContent=R.record?'DIALux reference · '+R.record+' at the original settings.':'No room-specific lux reference assigned. Colours show relative brightness.';
    tip.textContent=R.name+' · Tap a room or switch a fitting.';
  }
  function update(){
    const R=room();calc(R);controls();draw();
  }
  function switchLight(i){
    const l=room().lights[i];
    l.on=!l.on;
    if(l.on&&!room().dim)room().dim=100;
    update();
    tip.textContent=room().name+' · Fitting '+(i+1)+(l.on?' on':' off');
  }
  $('fittings').onclick=e=>{
    if(!e.target.matches('button'))return;
    const n=+e.target.dataset.light;switchLight(n);$('fittings').children[n].focus({preventScroll:true});
  };
  function locate(e){
    const r=svg.getBoundingClientRect(),x=view[0]+view[2]*(e.clientX-r.left)/r.width,y=view[1]+view[3]*(e.clientY-r.top)/r.height;
    const i=rooms.findIndex(({rect:[a,b,w,h]})=>x>=a&&x<a+w&&y>=b&&y<b+h);
    if(i<0)return;
    let closest=-1,dist=Math.min(15,Math.max(8,view[2]*12/r.width));
    rooms[i].lights.forEach((l,n)=>{
      const d=Math.hypot(Math.max(0,Math.abs(l.x-x)-(l.kind==='h'?8:0)),Math.max(0,Math.abs(l.y-y)-(l.kind==='v'?8:0)));
      if(d<dist){dist=d;closest=n}
    });
    return {i,closest};
  }
  svg.onclick=e=>{
    const p=locate(e);if(!p)return;
    selected=p.i;
    if(p.closest>=0)switchLight(p.closest);
    else{controls();draw()}
  };
  svg.onpointermove=e=>{
    if(e.pointerType==='touch')return;
    const p=locate(e);
    svg.style.cursor=p?'pointer':'default';
    tip.textContent=p?rooms[p.i].name+(p.closest<0?' · Select room':' · Switch fitting '+(p.closest+1)):room().name;
  };
  $('room').onchange=e=>{selected=+e.target.value;controls();draw()};
  $('dim').oninput=e=>{room().dim=+e.target.value;update()};
  $('focus').onclick=()=>{zoom=!zoom;controls();draw()};
  for(const id of ['desk','lines'])$(id).onchange=draw;
  for(const id of ['off','all'])$(id).onclick=()=>{
    room().lights.forEach(l=>l.on=id==='all');
    if(id==='all')room().dim=100;
    update();
  };
  function changeView(next){
    mode=next;
    $('max').textContent=mode==='heat'?'Peak · relative log scale':mode==='retained'?'100% of original at each point':'Bright · relative';
    shell.dataset.mode=mode;
    root.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.view)));
    for(const sel of ['.ol-map','.ol-model','.ol-foot'])root.querySelector(sel).hidden=photo();
    root.querySelector('.ol-scale').hidden=photo()||mode==='plan';
    $("note").hidden=!photo();original.hidden=!photo();
    if(!photo()){controls();draw();return}

    original.src=mode==='plot'?'false.png':'lit.png';
    original.alt=mode==='plot'?'Original open office false-colour calculation':'Original DIALux plan';
    $('note').textContent=mode==='plot'?'Original DIALux false-colour plot for the open office. ':'My DIALux layout shows the fittings and calculated illuminance contours. Select “Test fittings” to dim rooms or switch individual lights off.';
    record.textContent='Reference only. Changes in the simulation do not alter this drawing.';
  }
  root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>changeView(b.dataset.view));
  $('reset').onclick=()=>{
    rooms.forEach(R=>{R.dim=100;R.lights.forEach(l=>l.on=true);calc(R)});
    zoom=false;selected=0;$('desk').checked=$('lines').checked=true;changeView('heat');
  };
  changeView('heat');
})();
