(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {PI,cos,sin,pow,abs,sqrt,min,max,round}=Math, tau=PI*2;
  const clamp=n=>min(1,max(0,n)), smooth=n=>clamp(n)**2*(3-2*clamp(n));
  const c=$('frost').getContext('2d'), b=$('air').getContext('2d');
  const tree=makeTree($('lights')), hit=$('tree');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let seed=12512;
  const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const rows=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const snow=rows(245,()=>[rand(),rand(),rand(),rand()*tau]);
  const stars=rows(61,()=>[rand(),rand()*.78,rand(),rand()*tau]);
  const flecks=rows(1480,()=>[rand(),rand(),rand(),rand()*tau]);
  const sparks=rows(320,()=>[rand()*tau,rand(),rand(),rand()]);
  const rgb=['255,108,189','79,170,255','255,221,157','167,143,255','255,241,254'];
  const tints=['#ffafd8','#a7e6ff','#fff1cc','#e0d9ff','#ffffff'];
  const rgba=(n,alpha)=>'rgba('+rgb[n]+','+clamp(alpha)+')';
  const paintDot=(ctx,x,y,r,color)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();
  };
  function glow(ctx,x,y,rx,ry,n,intensity){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,rgba(n,intensity));
    gradient.addColorStop(.3,rgba(n,intensity*.43));
    gradient.addColorStop(.65,rgba(n,intensity*.12));
    gradient.addColorStop(1,rgba(n,0));
    ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function shine(ctx,x,y,length,n,opacity,slant=0){
    ctx.save();ctx.globalAlpha*=clamp(opacity);ctx.translate(x,y);ctx.rotate(slant);
    glow(ctx,0,0,length*1.2,length*1.2,n,.52);
    ctx.fillStyle=tints[n];
    ctx.beginPath();
    for(let i=0;i<4;i++){
      const w=length*.11;
      ctx.moveTo(0,-length);
      ctx.quadraticCurveTo(w*.32,-w*.32,length,0);ctx.lineTo(0,0);
      ctx.rotate(PI/2);
    }
    ctx.fill();paintDot(ctx,0,0,length*.107+.4,'#fff');ctx.restore();
  }
  // Glass baubles with rim light, a shaded interior, and two window reflections.
  function bauble(type){
    const tile=document.createElement('canvas');tile.width=tile.height=144;
    const g=tile.getContext('2d',{willReadFrequently:true});g.translate(72,72);
    const colors=[['#ffefff','#ff90c3','#df266e','#872760','#ffb3de'],
                  ['#e4ffff','#74d9ff','#1b82da','#264782','#91e4ff'],
                  ['#fffde5','#fff1bd','#ecae61','#974e45','#ffdc9c']][type];
    const sphere=g.createRadialGradient(-24,-30,1,1,2,53);
    colors.forEach((v,i)=>sphere.addColorStop([0,.22,.65,.88,1][i],v));
    g.fillStyle=colors[4];g.fillRect(-10,-60,20,12);
    paintDot(g,0,0,51,sphere);
    g.lineWidth=2;g.strokeStyle='#fff9';g.stroke();
    g.save();g.beginPath();g.arc(0,0,50,0,tau);g.clip();
    glow(g,-5,48,52,20,type,1);
    g.beginPath();g.ellipse(-15,-26,21,10,-.55,0,tau);g.fillStyle='#ffffff80';g.fill();
    g.beginPath();g.arc(0,0,44,-1.36,-.25);g.strokeStyle='#ffffff9e';g.lineWidth=3;g.stroke();
    paintDot(g,-24,-27,6,'#fff');paintDot(g,23,-13,3.5,'#fffc');g.restore();
    return tile;
  }
  let jewels=[0,1,2].map(bauble);
  window.addEventListener('treechange',()=>{jewels=[0,1,2].map(bauble);draw()});
  function trim(a,t,h){
    if(h>.96)return;
    c.save();
    for(const {r,a:u,y,radius,type} of tree.ornaments){
      const z=cos(a+u);
      if(z<.02)continue;
      const x=r*sin(a+u), v=y+.108*r*z;
      const side=radius*2.83*(.83+z*.17);
      c.globalAlpha=smooth(z*2.35)*(1-h)**3;
      c.drawImage(jewels[type],x-side*.5,v-side*.5,side,side);
    }
    for(const {r,a:u,y,size,phase,type} of tree.dots){
      const z=cos(a+u);
      if(z<.15)continue;
      const pulse=.35+.65*pow(.5+.5*sin(phase+1.85*t),4);
      c.globalAlpha=smooth(z*3)*(1-h)**2;
      shine(c,r*sin(a+u),y+.108*r*z,size*3.2*pulse,type,pulse,.14);
    }
    c.restore();
  }
  function crown(t,h){
    c.save();c.translate(0,-27);c.globalAlpha=1-h;
    const r=66+sin(t*2.1)*1.5;
    c.globalCompositeOperation='lighter';
    glow(c,0,0,200,200,2,.53);
    glow(c,0,0,113,113,0,.66);
    glow(c,0,0,102,102,2,1);
    glow(c,0,0,237,6,2,.68);
    glow(c,0,0,5,167,2,.79);
    c.save();c.rotate(.35);
    for(let i=0;i<12;i++){
      c.rotate(.524);
      glow(c,0,0,95+30*sin(3*i+t),1.6,2,.41);
    }
    c.restore();c.globalCompositeOperation='source-over';
    const shape=rows(10,i=>{
      const a=i*PI/5,R=(i%2?.45:1)*r;
      return [R*sin(a),-R*cos(a)];
    });
    c.lineWidth=2.25;c.lineJoin='round';
    const shades=['#fffef1','#ffd791','#fff9dc','#ffbe73','#fff2b8',
        '#fff7d1','#ffa568','#fff9da','#ffe193','#fff'];
    for(let i=0;i<10;i++){
      c.beginPath();c.moveTo(0,0);c.lineTo(...shape[i]);c.lineTo(...shape[(i+1)%10]);c.closePath();
      c.fillStyle=shades[i];c.fill();
      c.strokeStyle='#fff9dc';c.lineWidth=1.3;c.stroke();
    }
    c.beginPath();for(const [x,y] of shape)c.lineTo(x,y);c.closePath();
    c.lineWidth=2.3;c.strokeStyle='#fffde8';c.stroke();
    glow(c,-2,-5,45,45,4,.85);
    shine(c,0,-r,25+10*sin(t*2),2,.76);
    shine(c,shape[2][0],shape[2][1],19+10*cos(t*2),2,.86,.12);
    c.restore();
  }
  let width,height,dpr,small,size,x0,y0;
  const media=matchMedia('(max-aspect-ratio: 11/10)');
  function layout(){
    const bounds=$('scene').getBoundingClientRect();
    width=bounds.width;height=bounds.height;small=media.matches;
    dpr=min(devicePixelRatio||1,2.4,2350/max(width,height));
    for(const canvas of document.querySelectorAll('canvas')){
      canvas.width=round(width*dpr);canvas.height=round(height*dpr);
    }
    x0=width*(small?.5:.697);
    const span=small?min(height*.445,width*.92):min(height*.662,width*.535);
    size=span/1000;y0=height*(small?.805:.839)-span;
    if(!small)y0-=max(0,(height*.662-span)*.45);
    Object.assign(hit.style,{left:x0-span*.52+'px',top:y0-span*.125+'px',width:span*1.04+'px',height:span*1.24+'px'});
    draw();
  }
  function sky(t){
    b.setTransform(dpr,0,0,dpr,0,0);
    b.clearRect(0,0,width,height);
    for(const [x,y,k,p] of stars){
      const intensity=.51+.43*cos(t*(1.5+k)+p);
      if(small && y<.26 && x>.09 && x<.9)continue;
      const n=k<.57?1:k>.85?0:4;
      if(k>.62)shine(b,x*width,y*height,(small?6:10)*k,n,intensity,.09);
      else paintDot(b,x*width,y*height,k*1.6+.38,rgba(n,intensity));
    }
    for(let j=0;j<3;j++){
      const f=((t+2+j*6.9)%18)/2.95;
      if(f>=1)continue;
      const x=(.57+j*.19-f*.36)*width,y=(.018+.17*f+j*.045)*height;
      b.save();b.translate(x,y);b.rotate(-.44);b.globalAlpha=sin(f*PI);
      const len=min(200,width*.18),g=b.createLinearGradient(0,0,len,0);
      g.addColorStop(0,'#e6f9ff');g.addColorStop(.14,'#cfe3ff88');g.addColorStop(1,'#93bbff00');
      b.fillStyle=g;b.beginPath();b.moveTo(0,-1);b.lineTo(len,0);b.lineTo(0,1);b.fill();
      shine(b,0,0,6,1,.94,.4);b.restore();
    }
  }
  function ice(t,a,h){
    b.save();b.translate(x0,y0);b.scale(size,size);
    b.globalCompositeOperation='source-over';
    b.save();b.globalAlpha=(1-h)*.79;
    const shade=b.createLinearGradient(0,0,0,1070);
    shade.addColorStop(0,'#07103310');shade.addColorStop(.2,'#04092c88');
    shade.addColorStop(.7,'#040622');shade.addColorStop(1,'#040523c0');
    b.fillStyle=shade;b.beginPath();
    b.moveTo(0,7);b.lineTo(369,988);b.quadraticCurveTo(0,1080,-369,988);b.fill();b.restore();
    b.globalCompositeOperation='lighter';
    glow(b,-100,680,538,736,1,.185);
    glow(b,136,492,455,643,0,.175);
    glow(b,0,1043,587,74,3,.63);
    glow(b,0,1050,606,39,1,.35);
    for(let i=0;i<11;i++){
      const phase=a+i*2.4;
      const x=350*sin(phase)*(.3+i*.065),n=i%2;
      glow(b,x,1050,78,162,n,.22);
      glow(b,x,1132,53,256,n,.12);
    }
    for(const [u,v,q,p] of flecks){
      const y=1047+v*v*310;
      const x=(u-.5)*(930-398*v)+13*sin(16*p+t);
      const strength=(.18+.68*pow(1-v,3))*q*(.67+.32*sin(p*66+t*1.4));
      const tint=sin(x/74+a*2+y*.005)<0?0:1;
      b.fillStyle=rgba(q>.87?4:tint,strength);
      b.fillRect(x,y,3+q*q*v*41,1+q*1.6);
    }
    for(let i=0;i<3;i++){
      b.beginPath();
      b.ellipse(0,1033+i*2,446+i*51,39+i*13,0,tau*(.08+i*.31)+t*.07,tau*(.78+i*.31)+t*.07);
      b.strokeStyle=rgba(i===1?0:1,.42-i*.065);b.lineWidth=1.9-i*.3;b.stroke();
    }
    b.restore();
  }
  function flurry(t){
    for(let i=0;i<(small?117:225);i++){
      const [u,v,q,p]=snow[i];
      const y=((v*height+t*(8+q*q*33))%(height+32))-16;
      const x=u*width+sin(t*(.24+q*.35)+p)*21+9*cos(t*.4+q*t);
      const depth=pow(q,4);
      if(q>.947)glow(c,x,y,3+depth*6,3+depth*6,4,.3);
      paintDot(c,x,y,(.56+depth*1.87)*(small?.8:1),rgba(4,.17+.48*q+.11*cos(t*1.3+p)));
    }
  }
  function fire(t){
    if(t>4.8||t<0||reduced.matches)return;
    c.save();c.globalCompositeOperation='lighter';
    for(const [a,u,v,p] of sparks){
      const age=(t-p*.9)/3;
      if(age<0||age>1)continue;
      const r=95+sqrt(age)*(395+510*v);
      const x=cos(a)*r, y=490+sin(a)*r+age*age*500;
      const n=u<.4?0:u<.72?1:2;
      paintDot(c,x,y,1.7+4*p,rgba(n,(1-age)*1.5));
      if(u>.83)shine(c,x,y,24*sqrt(1-age),n,1-age,a+t);
    }
    c.restore();
  }
  let turn=.06,spin=0,elapsed=0,wishTime=-100,previous=0,drag=null,parallax=0;
  function draw(){
    const active=elapsed-wishTime;
    const t=reduced.matches?2:elapsed;
    const h=reduced.matches?0:smooth(active/1.5)*(1-smooth((active-3.8)/1.5));
    const a=turn+parallax;
    sky(t);ice(t,a,h);
    tree.paint(x0*dpr,y0*dpr,size*dpr,t,a,h);
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,height);
    c.save();c.translate(x0,y0);c.scale(size,size);
    trim(a,t,h);crown(t,h);fire(active);
    c.restore();flurry(t);
  }
  function animate(now){
    requestAnimationFrame(animate);
    if(document.hidden || (reduced.matches&&!drag)) {previous=now;return}
    if(now-previous<(tree.gpu?1000/65:1000/28))return;
    const dt=min(.08,(now-previous)*.001);previous=now;elapsed+=dt;
    if(!drag&&!reduced.matches){
      turn+=dt*(.084+spin);spin*=Math.exp(-dt*2.25);
    }
    draw();
  }
  window.addEventListener('resize',layout);
  reduced.addEventListener('change',()=>{spin=0;draw()});
  layout();requestAnimationFrame(animate);


  const messages=['Nicole，愿你的心愿悄悄成真','愿你眼里有星光，身边有温暖','愿你每一天都有小小的惊喜'];
  let count=0,resetWish;
  function wish(){
    if($('scene').classList.contains('wishing'))return;
    wishTime=elapsed;
    document.querySelector('.wish').textContent=messages[count++%messages.length];
    $('scene').classList.add('wishing');
    clearTimeout(resetWish);
    resetWish=setTimeout(()=>{$('scene').classList.remove('wishing')},reduced.matches?3200:5400);
  }
  hit.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    hit.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:e.timeStamp,moved:false};spin=0;
  };
  hit.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
    if(!drag.moved)return;
    const d=(e.clientX-drag.lastX)/max(94,size*340);
    turn+=d;
    spin=max(-4,min(4,550*d/max(10,e.timeStamp-drag.lastT)));
    drag.lastX=e.clientX;drag.lastT=e.timeStamp;
    if(reduced.matches)draw();
  };
  hit.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved)wish();
    if(e.timeStamp-drag.lastT>90)spin=0;
    drag=null;
  };
  hit.onlostpointercapture=hit.onpointercancel=()=>{drag=null};
  hit.onclick=e=>{if(!e.detail)wish()};
  hit.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();turn+=e.key==='ArrowRight'?.17:-.17;draw();
    }
  };
  const letter=$('letter');
  $('open').onclick=()=>letter.showModal();
  $('close').onclick=()=>letter.close();
  letter.onclick=e=>{
    const r=letter.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)letter.close();
  };
  $('make').onclick=()=>{letter.close();wish()};
  const full=$('full'),root=document.documentElement;
  const isFull=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement);
  const toggleLabel=(button,on,label)=>{
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',label);button.title=label;
  };
  if(!(document.fullscreenEnabled||document.webkitFullscreenEnabled))full.hidden=true;
  full.onclick=async()=>{
    try{
      if(isFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
    }catch{full.hidden=true}
  };
  for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{
    toggleLabel(full,isFull(),isFull()?'退出全屏':'全屏欣赏');
  });
  // The streaming-service link stays on the music provider's own site.
  // An audio file explicitly picked here never leaves the device.
  const music=$('music'),box=$('musicBox'),file=$('file'),audio=$('track');
  let objectURL='';
  function musicBox(open){
    music.setAttribute('aria-expanded',String(open));
    box.hidden=!open;
  }
  const showError=()=>{
    $('notice').hidden=false;$('notice').textContent='无法播放这个文件，请重新选择。';
    musicBox(true);
  };
  music.onclick=()=>{
    if(audio.getAttribute('src')&&!audio.error){
      if(audio.paused)audio.play().catch(showError);
      else audio.pause();
    }else musicBox(box.hidden);
  };
  $('local').onclick=()=>file.click();
  file.onchange=()=>{
    const picked=file.files[0];if(!picked)return;
    if(objectURL) URL.revokeObjectURL(objectURL);
    audio.src=objectURL=URL.createObjectURL(picked);
    file.value='';$('notice').hidden=true;
    musicBox(false);music.focus();audio.play().catch(showError);
  };
  audio.onplay=()=>toggleLabel(music,true,'暂停音乐');
  audio.onpause=()=>toggleLabel(music,false,'继续播放');
  audio.onerror=showError;
  document.addEventListener('pointerdown',e=>{
    if(!box.hidden&&!box.contains(e.target)&&!music.contains(e.target))musicBox(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!box.hidden){musicBox(false);music.focus()}
  });
})();

