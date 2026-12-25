/* Each light is placed in 3D, in a 1,000-unit-tall fir. Projection, twinkle,
   depth and the transformation into a heart are evaluated together. */
function makeTree(canvas) {
  'use strict';
  let seed = 50925;
  const random = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
  const {sin,cos,PI,pow,sqrt,abs,min,max} = Math, tau = PI*2;
  const normal = () => random()+random()+random()-1.5;
  const blue=[.075,.41,1],ice=[.27,.83,1],pink=[1,.12,.48],blush=[1,.48,.74],
        lilac=[.45,.27,1],frost=[.76,.96,1],pearl=[1,.77,.52],white=[1,.94,.84];
  const blend=(a,b,k)=>a.map((v,i)=>v*(1-k)+k*b[i]);
  const density=[], ornaments=[], dots=[];
  // Attribute layout: world xyz, diameter, linear emission rgb, random phase,
  // alternate heart xy, and the particle profile (pinpoint, halo or glint).
  function point(x,y,z,size,tint,power=1,kind=0){
    const t=random()*tau;
    const d=random()<.42?1+normal()*.035:.16+.84*sqrt(random());
    const hx=435*pow(sin(t),3)*d;
    const hy=472-27*d*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t));
    density.push(x,y,z,size,tint[0]*power,tint[1]*power,tint[2]*power,random()*tau,hx,hy,kind);
  }
  function light(r,a,y,size,tint,k,kind=0){
    point(r*sin(a),y,r*cos(a),size,tint,k,kind);
  }
  function bulb(r,a,y,d,c,strength){
    light(r,a,y,d*5.4,c,strength*.32,1);
    light(r,a,y,d*1.6,c,strength*.86);
    light(r,a,y,d,blend(c,white,.59),strength*1.86);
  }
  const extent=t=>12+406*pow(t,.94);
  // Radiating, layered boughs. Short subsidiary shoots sweep away from the
  // stem, leaving little gaps between tiers through which the sky can show.
  for(let tier=0;tier<15;tier++){
    let step=pow((tier+1)/15,1.26);
    const count=10+Math.floor(step*22), offset=tier*2.4;
    for(let j=0;j<count;j++){
      const theta=(j+random()*.46)*tau/count+offset;
      const sway=normal()*.25;
      const end=step*985+7+normal()*29;
      const rad=extent(step)*(.96+normal()*.132);
      const tint=blend(blue,lilac,random()*.58);
      const snow=random()<.26?blush:random()<.68?ice:blue;
      const base=.45+random()*.23;
      for(let k=0;k<19;k++){
        const u=(k+random())/19;
        const angle=theta+sway*(1-u);
        const r=rad*(base+(1-base)*u);
        const y=end-(53+106*step)*(1-u)*(1-u*.32)+sin(u*PI)*25;
        const side=k%2===0?-1:1;
        const len=(.29+step*.71)*(1-.64*u)*(37+random()*50);
        for(let n=0;n<12;n++){
          let f=random(), b=side*f*len, d=angle+b/max(48,r)*.86;
          let radius=r+f*len*.42+normal()*(8+12*step);
          const shade=blend(tint,snow,pow(f,3)*.8);
          const p=.19+.59*u+.34*f;
          light(radius,d,y-f*len*.23+normal()*23,1.9+random()*4.3,shade,p*(.18+random()*.9));
        }
        if(k%3===0)light(r,angle,y,40+random()*55,tint,.056,1);
      }
      bulb(rad,theta,end,4+random()*6,random()<.5?snow:frost,1);
      if(random()<.32)light(rad,theta,end,32+random()*40,snow,.96,2);
    }
  }
  // Two winding trails made of fine luminous threads and drifting sparks.
  const turns=3.17;
  for(let band=0;band<2;band++){
    const hot=band?ice:pink, soft=band?frost:blush;
    function trail(f) {
      const t=.016+f*.977;
      const a=f*tau*turns+PI*band-1.52;
      return [extent(t)*(1.015+.07*sin(2*a-f*4))+7, a, t*977+8*sin(a*2+f*3)];
    }
    for(let i=0;i<10600;i++){
      const f=sqrt(random()), [r,a,y]=trail(f);
      const width=7+24*f;
      const t=normal();
      const color=abs(t)<.25?blend(hot,soft,random()*.46):hot;
      light(r+normal()*width*.67,a,y+t*width,1.8+random()*4.2,color,(.38+random()*.82)*(band?.88:1.06));
      if(i%14===0)light(r,a,y,48+random()*75,hot,.10,1);
      if(i%22===0)light(r+normal()*55,a,y+normal()*100,2+random()*5,soft,1.4);
    }
    for(let line=0;line<4;line++){
      for(let i=0;i<2100;i++){
        const f=i/2100, [r,a,y]=trail(f);
        const zoom=.24+.76*f;
        const delta=(line-1.5)*zoom;
        const w=sin(a*1.6+line*.5+band)*zoom*11;
        light(r+delta*7,a,y+delta*9+w,2.5+random()*1.7,line===1?soft:hot,.64+f*.42);
      }
    }
    for(let i=0;i<210;i++){
      const f=sqrt((i+random())/210), [r,a,y]=trail(f);
      const scale=.46+.54*f;
      bulb(r+9,a,y+normal()*37*scale,scale*(5+random()*8),random()<.25?pearl:soft,1.25);
      if(random()<.19)light(r+9,a,y,scale*(34+random()*68),soft,.98,2);
    }
  }
  // A very fine outer golden fairy-light wire.
  for(let i=0;i<6500;i++){
    const f=sqrt((i+.5)/6500), a=f*PI*4.85+2.4;
    const r=extent(f)*(1.12+.065*cos(3*a))+9;
    const y=3+945*f-35*sin(2*a)*f;
    light(r,a,y,1.85+random()*1.2,pearl,.86);
    if(i%29===0)bulb(r,a,y,4+random()*5,pearl,1.05);
    if(i%3===0)light(r+normal()*29,a,y+normal()*24,random()*3+1.7,white,.98);
  }
  // Pink, ice and champagne decorations are reflected individually on glass.
  for(let i=0;i<105;i++){
    const t=.086+.88*pow((i+.55)/105,.7), a=i*2.39996+normal()*.33;
    const r=extent(t)*(.91+random()*.16)+7;
    const radius=(9+random()*14)*(.63+t*.47);
    const type=(i%5===4?2:i%2);
    ornaments.push({r,a,y:t*993,radius,type});
    light(r,a,t*993,radius*5,[pink,ice,pearl][type],.38,1);
  }
  for(let i=0;i<690;i++){
    const t=.025+.96*sqrt(random()), a=random()*tau;
    const c=[pink,blue,pearl,blush,ice,frost][i%6];
    let r=extent(t)*(.64+random()*.43);
    const size=(5+random()*10)*(.62+.38*t);
    bulb(r,a,t*1000,size,c,1.2);
    if(i%9===0)light(r,a,t*1000,size*5,c,1.33,2);
    if(i%24===1)dots.push({r,a,y:t*1000,size,phase:random()*tau,type:i%3});
  }
  for(let i=0;i<4750;i++){
    const t=sqrt(random()), a=random()*tau;
    const r=extent(t)+abs(normal())*(56+t*109);
    const c=[frost,blue,pink,ice,blush,pearl][i%6];
    light(r,a,997*t+normal()*57,1.35+random()*4,c,.48+random()*.77);
    if(i%74===0)bulb(r+4,a,t*987,4+random()*5,c,.91);
  }
  const data=new Float32Array(density);
  const vertex=`
    attribute vec4 source;
    attribute vec4 tint;
    attribute vec3 target;
    uniform vec4 frame;
    uniform vec4 clock;
    uniform float scale;
    varying vec4 color;
    void main(){
      float t=clock.x, p=tint.w, h=clock.w;
      float x=source.x*clock.y+source.z*clock.z;
      float z=source.z*clock.y-source.x*clock.z;
      float y=source.y+.108*z;
      float phase=sin(t*(1.15+fract(p*3.23)*1.9)+p*11.);
      float front=smoothstep(-.3,.55,z/(source.y*.4+24.));
      float deep=.105+.895*front;
      float scatter=sin(h*3.1415926);
      vec2 goal=(target.xy-vec2(0.,490.))*(1.+.03*sin(5.*t))+vec2(0.,490.);
      vec2 xy=mix(vec2(x,y),goal,h)+scatter*vec2(245.*sin(p*29.+t*2.),290.*cos(p*12.+t*1.5));
      gl_Position=vec4(xy*frame.zw+frame.xy,0.,1.);
      float diameter=source.w*scale;
      float profile=target.z;
      gl_PointSize=max(1.25,diameter*(.93+.15*front+.08*phase));
      float fade=mix(deep,.43,h);
      float k=(.83+phase*.31)*fade*min(1.,diameter/1.2);
      if(profile>1.5)k*=pow(.5+.5*phase,3.)*2.7;
      vec3 heart=mix(vec3(1.,.09,.42),vec3(.1,.66,1.),smoothstep(150.,825.,goal.y+.3*goal.x));
      color=vec4(mix(tint.xyz,heart*length(tint.xyz),h*.85)*k,profile);
    }`;
  const fragment=`
    precision mediump float;
    varying vec4 color;
    void main(){
      vec2 d=abs(gl_PointCoord-vec2(.5))*2.;
      float rr=dot(d,d);
      if(rr>1.) discard;
      float a=1.-smoothstep(.075,1.,rr);
      if(color.a>.5)a=pow(1.-sqrt(rr),2.6);
      if(color.a>1.5)a+=pow(max(0.,1.-13.*min(d.x,d.y)),3.)*(1.-sqrt(rr))*1.8;
      gl_FragColor=vec4(color.rgb*a,1.);
    }`;
  let gl, draw;
  function init(){
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
    if(!gl){draw=makeFallback();return}
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(const [name,n,offset] of [['source',4,0],['tint',4,4],['target',3,8]]){
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,n,gl.FLOAT,false,44,offset*4);
    }
    const [frame,clock,scale]=['frame','clock','scale'].map(name=>gl.getUniformLocation(program,name));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.clearColor(0,0,0,1);
    draw=(x,y,s,t,a,h)=>{
      let w=canvas.width,H=canvas.height;
      gl.viewport(0,0,w,H);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(frame,x*2/w-1,1-y*2/H,s*2/w,-s*2/H);
      gl.uniform4f(clock,t,cos(a),sin(a),h);
      gl.uniform1f(scale,s);
      gl.drawArrays(gl.POINTS,0,data.length/11);
    };
  }
  // Canvas-only renderer for browsers with hardware graphics disabled.
  function makeFallback(target=canvas){
    const c=target.getContext('2d'),cache=new Map(),lights=[];
    for(let i=0;i<data.length;i+=11){
      const d=data[i+3];
      if(d<6.2 && random()>.19)continue;
      const color=data.slice(i+4,i+7),base=max(...color);
      const rgb=Array.from(color,k=>Math.round(k/base*8)*31).join(',');
      const key=rgb+'/'+data[i+10];
      if(!cache.has(key)){
        const sprite=document.createElement('canvas');
        sprite.width=sprite.height=48;
        const b=sprite.getContext('2d'),g=b.createRadialGradient(24,24,0,24,24,24);
        g.addColorStop(0,'rgba('+rgb+',1)');
        g.addColorStop(.45,'rgba('+rgb+','+(data[i+10]?.22:.85)+')');
        g.addColorStop(1,'rgba('+rgb+',0)');
        b.fillStyle=g;b.fillRect(0,0,48,48);
        cache.set(key,sprite);
      }
      lights.push({i,base,sprite:cache.get(key),size:d<6.2?d*1.85:d});
    }
    return (x,y,s,t,a,h)=>{
      c.fillStyle='#000';c.fillRect(0,0,canvas.width,canvas.height);
      c.save();c.translate(x,y);c.scale(s,s);c.globalCompositeOperation='lighter';
      const ca=cos(a),sa=sin(a),scatter=sin(h*PI);
      for(const {i,sprite,base,size} of lights){
        const z=data[i+2]*ca-data[i]*sa, p=data[i+7];
        if(z<-.3*data[i+1]&&!h)continue;
        c.globalAlpha=min(1,base*(.77+.28*sin(t*2.4+p))*(.2+.8*min(1,max(0,z/80+.3))));
        const px=(data[i]*ca+data[i+2]*sa)*(1-h)+data[i+8]*h+scatter*245*sin(p*29+t*2);
        const py=(data[i+1]+.108*z)*(1-h)+data[i+9]*h+scatter*290*cos(p*12+t*1.5);
        c.drawImage(sprite,px-size/2,py-size/2,size,size);
      }
      c.restore();
    };
  }
  let spare=null;
  function backup(){
    if(spare)return;
    spare=document.createElement('canvas');
    spare.width=canvas.width;spare.height=canvas.height;
    spare.style.mixBlendMode='screen';spare.setAttribute('aria-hidden','true');
    canvas.after(spare);canvas.style.visibility='hidden';
    draw=makeFallback(spare);
    window.dispatchEvent(new Event('treechange'));
  }
  function initialize(){
    try{init()}catch{backup();return}
    if(spare){spare.remove();spare=null;canvas.style.visibility='visible'}
    window.dispatchEvent(new Event('treechange'));
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();backup()});
  canvas.addEventListener('webglcontextrestored',initialize);
  initialize();
  return {paint:(...args)=>draw(...args),ornaments,dots,get gpu(){return !!gl&&!spare}};
}
