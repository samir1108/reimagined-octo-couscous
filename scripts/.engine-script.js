
(()=>{'use strict';

/* =========================================================================
   UTILITIES
   ========================================================================= */
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[(Math.random()*a.length)|0];
const smooth=t=>t*t*(3-2*t);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const _hc={};
function rgb(h){let c=_hc[h];if(!c){let s=h.slice(1);if(s.length===3)s=s.split('').map(x=>x+x).join('');c=_hc[h]=[parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16)]}return c}
const A=(h,a)=>{const c=rgb(h);return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'};
const mixc=(a,b,t)=>{const x=rgb(a),y=rgb(b);return[x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t]};
const RG=(c,a=1)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
const vg=(c,y0,y1,st)=>{const g=c.createLinearGradient(0,y0,0,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g};
function glowSprite(col,size=64){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');const g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);g.addColorStop(0,A(col,1));g.addColorStop(.25,A(col,.45));g.addColorStop(.6,A(col,.12));g.addColorStop(1,A(col,0));x.fillStyle=g;x.fillRect(0,0,size,size);return c}
function discSprite(col,size=128){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');const g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);g.addColorStop(0,A(col,.35));g.addColorStop(.7,A(col,.42));g.addColorStop(.9,A(col,.55));g.addColorStop(1,A(col,0));x.fillStyle=g;x.fillRect(0,0,size,size);return c}

const Noise=(()=>{
  const P=new Uint8Array(512);
  {const r=mulberry(1337),a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=(r()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]}
  const f=t=>t*t*t*(t*(t*6-15)+10);
  const g=(h,x,y)=>{switch(h&7){case 0:return x+y;case 1:return x-y;case 2:return -x+y;case 3:return -x-y;case 4:return x;case 5:return -x;case 6:return y;default:return -y}};
  function n2(x,y){
    const X=Math.floor(x),Y=Math.floor(y),xf=x-X,yf=y-Y,xi=X&255,yi=Y&255,u=f(xf),v=f(yf);
    const aa=P[P[xi]+yi],ab=P[P[xi]+yi+1],ba=P[P[xi+1]+yi],bb=P[P[xi+1]+yi+1];
    const g1=g(aa,xf,yf),g2=g(ab,xf,yf-1);
    const x1=g1+u*(g(ba,xf-1,yf)-g1),x2=g2+u*(g(bb,xf-1,yf-1)-g2);
    return x1+v*(x2-x1);
  }
  function fbm(x,y,o=4){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*n2(x,y);n+=a;x=x*2.03+17.3;y=y*2.03+9.1;a*=.5}return s/n}
  return{n2,fbm};
})();

const PENTA=[261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880,1046.5];

/* =========================================================================
   AUDIO ENGINE  — fully procedural, no samples
   ========================================================================= */
class Bus{
  constructor(AE){
    this.AE=AE;const c=this.ctx=AE.ctx;
    this.out=c.createGain();this.out.gain.value=0;
    this.send=c.createGain();this.send.gain.value=.3;
    this.out.connect(AE.master);this.out.connect(this.send);this.send.connect(AE.verb);
    this.srcs=[];this.timers=[];this.dead=false;this.on={};
  }
  noise(type){const s=this.ctx.createBufferSource();s.buffer=this.AE.buf[type];s.loop=true;s.start(0,Math.random()*4);this.srcs.push(s);return s}
  osc(type,f){const o=this.ctx.createOscillator();o.type=type;o.frequency.value=f;o.start();this.srcs.push(o);return o}
  lfo(f,depth,param){const o=this.osc('sine',f),g=this.ctx.createGain();g.gain.value=depth;o.connect(g);g.connect(param);return o}
  /** filtered noise bed: returns {s,f,g} */
  fn(type,ft,freq,q,gain,dest){
    const c=this.ctx,s=this.noise(type),f=c.createBiquadFilter(),g=c.createGain();
    f.type=ft;f.frequency.value=freq;f.Q.value=q;g.gain.value=gain;
    s.connect(f);f.connect(g);g.connect(dest||this.out);return{s,f,g};
  }
  filt(ft,freq,q=.7){const f=this.ctx.createBiquadFilter();f.type=ft;f.frequency.value=freq;f.Q.value=q;return f}
  gain(v){const g=this.ctx.createGain();g.gain.value=v;return g}
  _pan(node,pan,dest){const c=this.ctx;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-1,1);node.connect(p);p.connect(dest||this.out)}else node.connect(dest||this.out)}
  tone(f,{type='sine',v=.1,a=.01,d=1.5,pan=0,det=0,delay=0}={}){
    const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.value=f;if(det)o.detune.value=det;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);
    o.connect(g);this._pan(g,pan);o.start(t);o.stop(t+a+d+.1);
  }
  bell(f,{v=.06,d=5,pan=0,delay=0}={}){
    const P=[[1,1,1],[2.01,.45,.7],[2.76,.32,.45],[4.17,.16,.3],[5.43,.08,.2]];
    for(const[r,a,dd]of P)this.tone(f*r,{v:v*a,a:.004,d:d*dd,pan,delay});
  }
  bowl(f,{v=.07,pan=0}={}){
    const P=[[1,1,16],[2.756,.55,10],[5.404,.28,6],[8.93,.1,3]];
    for(const[r,a,dd]of P){this.tone(f*r,{v:v*a,a:.6,d:dd,pan});this.tone(f*r*1.004,{v:v*a*.7,a:.8,d:dd*.9,pan:-pan})}
  }
  chirp(f0,f1,dur,v=.04,pan=0,delay=0){
    const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
    o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);this._pan(g,pan);o.start(t);o.stop(t+dur+.05);
  }
  burst(type,{ft='bandpass',f=2000,fe=null,q=1,v=.2,a=.002,d=.05,delay=0,pan=0}={}){
    const c=this.ctx,t=c.currentTime+delay,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
    s.buffer=this.AE.buf[type];fl.type=ft;fl.frequency.setValueAtTime(f,t);
    if(fe)fl.frequency.exponentialRampToValueAtTime(fe,t+a+d);
    fl.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);
    s.connect(fl);fl.connect(g);this._pan(g,pan);s.start(t,Math.random()*4);s.stop(t+a+d+.1);
  }
  every(fn,a,b){
    const h={id:0};
    const loop=()=>{if(this.dead)return;try{fn()}catch(e){}h.id=setTimeout(loop,rand(a,b))};
    h.id=setTimeout(loop,rand(a*.25,b*.5));this.timers.push(h);
  }
  dispose(t=1.5){
    if(this.dead)return;this.dead=true;this.timers.forEach(h=>clearTimeout(h.id));
    const c=this.ctx,n=c.currentTime;
    try{this.out.gain.cancelScheduledValues(n);this.out.gain.setValueAtTime(this.out.gain.value,n);this.out.gain.linearRampToValueAtTime(0,n+t)}catch(e){}
    setTimeout(()=>{this.srcs.forEach(s=>{try{s.stop()}catch(e){}});try{this.out.disconnect();this.send.disconnect()}catch(e){}},t*1000+250);
  }
}

const AE={
  ctx:null,master:null,comp:null,an:null,verb:null,buf:{},ready:false,muted:true,vol:.6,cur:null,fd:null,
  init(){
    if(this.ready)return true;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    const c=this.ctx=new AC({latencyHint:'playback'});
    this.master=c.createGain();this.master.gain.value=0;
    this.comp=c.createDynamicsCompressor();
    this.comp.threshold.value=-20;this.comp.knee.value=24;this.comp.ratio.value=3.5;this.comp.attack.value=.02;this.comp.release.value=.35;
    this.an=c.createAnalyser();this.an.fftSize=256;this.an.smoothingTimeConstant=.86;this.fd=new Uint8Array(this.an.frequencyBinCount);
    this.master.connect(this.comp);this.comp.connect(this.an);this.comp.connect(c.destination);
    this.verb=c.createConvolver();this.verb.buffer=this.impulse(4.6,2.3);
    const vg=c.createGain();vg.gain.value=.85;this.verb.connect(vg);vg.connect(this.master);
    ['white','pink','brown'].forEach(t=>this.buf[t]=this.mkNoise(t));
    this.ready=true;return true;
  },
  impulse(sec,decay){
    const c=this.ctx,r=c.sampleRate,n=(r*sec)|0,b=c.createBuffer(2,n,r);
    for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay)}
    return b;
  },
  mkNoise(type){
    const c=this.ctx,sr=c.sampleRate,N=(sr*5)|0,F=(sr*.4)|0,raw=new Float32Array(N+F);
    if(type==='white'){for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1}
    else if(type==='pink'){let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<raw.length;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;raw[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}}
    else{let l=0;for(let i=0;i<raw.length;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;raw[i]=l*3.5}}
    const buf=c.createBuffer(1,N,sr),d=buf.getChannelData(0);
    for(let i=0;i<N;i++)d[i]=raw[i];
    for(let i=0;i<F;i++){const k=i/F;d[i]=raw[i]*k+raw[N+i]*(1-k)}
    return buf;
  },
  setVol(){if(!this.ready)return;this.master.gain.setTargetAtTime(this.muted?0:this.vol*this.vol*1.15,this.ctx.currentTime,.18)},
  play(fn){
    if(!this.ready)return;
    if(this.cur)this.cur.dispose(1.8);
    const b=new Bus(this);this.cur=b;
    try{fn(b,this)}catch(e){console.error(e)}
    const t=this.ctx.currentTime;b.out.gain.setValueAtTime(0,t);b.out.gain.linearRampToValueAtTime(1,t+2.6);
  },
  level(){
    if(!this.ready||this.ctx.state!=='running')return 0;
    this.an.getByteFrequencyData(this.fd);let s=0;for(let i=0;i<24;i++)s+=this.fd[i];
    return clamp(s/24/255*3.2,0,1);
  }
};
const App={fire(n,a){const b=AE.cur;if(b&&!AE.muted&&b.on[n])b.on[n](a)}};

/* =========================================================================
   SCENES  (each: palettes for dark+light, init, draw, audio)
   ========================================================================= */
const SCENES=[];

/* ---------- 1 · AURORA VEIL ---------- */
SCENES.push({
  id:'aurora',name:'Aurora Veil',tag:'Slow curtains of light drifting over a silent horizon.',
  pal:{
    dark:{t:'#02030c',b:'#0a1c33',r:['#35f0a8','#3fa7ff','#a66bff','#ff5fcf'],star:'#ffffff',g1:'#06131d',g2:'#01040a',add:true,ra:.62},
    light:{t:'#fbefff',b:'#bfe3ff',r:['#5fd6b8','#82b2ff','#c2a0ff','#ff9fd6'],star:'#6d79c4',g1:'#8fa0c8',g2:'#5f6fa0',add:false,ra:.5}
  },
  init(S){
    const p=S.pal,st=this.st={};
    st.tex=p.r.map(col=>{const c=document.createElement('canvas');c.width=2;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,A(col,0));g.addColorStop(.55,A(col,.34));g.addColorStop(.93,A(col,1));g.addColorStop(1,A(col,0));x.fillStyle=g;x.fillRect(0,0,2,256);return c});
    st.stars=Array.from({length:Math.floor(S.w*S.h/5200)+40},()=>({x:Math.random(),y:Math.random()*.78,r:rand(.4,1.5),p:rand(TAU),s:rand(.5,2.2)}));
    st.r1=[];st.r2=[];
    for(let x=0;x<=S.w+16;x+=8){st.r1.push(S.h*.84-(Noise.fbm(x*.003+2,.7,4)*.5+.5)*S.h*.13);st.r2.push(S.h*.93-(Noise.fbm(x*.005+9,3.1,3)*.5+.5)*S.h*.08)}
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    c.fillStyle=p.star;
    for(const s of st.stars){const tw=.5+.5*Math.sin(t*s.s+s.p);c.globalAlpha=(.2+.8*tw)*(S.dark?1:.45);c.beginPath();c.arc(s.x*w-(S.sx-.5)*8,s.y*h,s.r,0,TAU);c.fill()}
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    for(let i=0;i<p.r.length;i++){
      const base=h*(.3+i*.058)+(S.sy-.5)*-10*(i+1),tex=st.tex[i],sp=t*(.12+i*.03),px=(S.sx-.5)*-22*(i+1)*.25;
      for(let x=-12;x<w+12;x+=5){
        const wave=Math.sin(x*.0038+sp+i*1.9)*h*.06+Math.sin(x*.0091-sp*1.3+i)*h*.025+Noise.n2(x*.0022+i*10,t*.05)*h*.08;
        const y=base+wave;
        const ht=h*(.14+.16*(.5+.5*Math.sin(x*.005+t*.21+i*2.3)))*(.7+.3*Math.sin(t*.4+i));
        const a=p.ra*(.3+.7*(.5+.5*Math.sin(x*.003-t*.17+i*1.3)))*(1+S.lv*.7);
        c.globalAlpha=Math.min(1,a);c.drawImage(tex,0,0,2,256,x+px,y-ht,6,ht);
      }
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=vg(c,h*.7,h,[[0,p.g1],[1,p.g2]]);
    c.beginPath();c.moveTo(-40,h);c.lineTo(-40,st.r1[0]);for(let i=0;i<st.r1.length;i++)c.lineTo(i*8-(S.sx-.5)*10,st.r1[i]);c.lineTo(w+40,h);c.fill();
    c.fillStyle=p.g2;c.beginPath();c.moveTo(-40,h);c.lineTo(-40,st.r2[0]);for(let i=0;i<st.r2.length;i++)c.lineTo(i*8-(S.sx-.5)*22,st.r2[i]);c.lineTo(w+40,h);c.fill();
  },
  audio(b){
    b.send.gain.value=.6;
    const chord=[146.83,220,293.66,369.99,440,554.37];
    const lp=b.filt('lowpass',900,.7);lp.connect(b.out);
    chord.forEach((f,i)=>{for(const det of[-8,8]){const o=b.osc('sawtooth',f);o.detune.value=det;const g=b.gain(.016);o.connect(g);g.connect(lp);b.lfo(.025+i*.012,.012,g.gain)}});
    b.lfo(.045,380,lp.frequency);
    const sub=b.osc('sine',73.42),sg=b.gain(.13);sub.connect(sg);sg.connect(b.out);b.lfo(.03,.05,sg.gain);
    const sh=b.fn('pink','highpass',5200,.5,.014);b.lfo(.07,.009,sh.g.gain);
    b.every(()=>b.bell(pick([587.33,659.25,739.99,880,987.77,1108.7]),{v:.05,d:5,pan:rand(-.7,.7)}),6000,15000);
  }
});

/* ---------- 2 · RAIN ON GLASS ---------- */
SCENES.push({
  id:'rain',name:'Rain on Glass',tag:'A blurred city, a window, and a storm that never hurries.',
  pal:{
    dark:{t:'#070b14',b:'#111b2e',bk:['#ffb347','#ff6b8a','#6bb8ff','#ffe29a','#9a7bff'],fog:'#8fb2d8',fa:.05,streak:'#aac8ff',drop:'#cfe3ff',hi:'#ffffff',edge:'#0a1220',flash:'#cfe0ff',add:true,ba:1},
    light:{t:'#c3cfdd',b:'#e9eef4',bk:['#ffc57a','#ff9fb4','#8cc4ff','#fff0b8','#c3afff'],fog:'#ffffff',fa:.2,streak:'#5f7390',drop:'#4a617f',hi:'#ffffff',edge:'#34445e',flash:'#ffffff',add:false,ba:.55}
  },
  init(S){
    const p=S.pal;
    const st=this.st={fl:0,next:rand(6,12),bokeh:[],drops:[],tiny:[],streaks:[],spr:p.bk.map(c=>discSprite(c,128))};
    const n=Math.floor(S.w*S.h/20000)+14;
    for(let i=0;i<n;i++)st.bokeh.push({x:rand(S.w),y:S.h*rand(.3,1),r:rand(18,72),c:(Math.random()*p.bk.length)|0,a:rand(.22,.6),ph:rand(TAU),sp:rand(.2,.8)});
    for(let i=0;i<Math.floor(S.w*S.h/2800);i++)st.tiny.push({x:rand(S.w),y:rand(S.h),r:rand(.6,2.1)});
    for(let i=0;i<90;i++)st.streaks.push({x:rand(S.w),y:rand(S.h),l:rand(30,110),v:rand(900,1500)});
    for(let i=0;i<24;i++)this.spawn(S,true);
  },
  spawn(S,init){this.st.drops.push({x:rand(S.w),y:init?rand(S.h*.9):rand(-20,S.h*.5),r:rand(2.5,8),vy:0,stick:rand(.2,2.5),tr:[],ox:0})},
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    for(const b of st.bokeh){const a=b.a*(.72+.28*Math.sin(t*b.sp+b.ph))*p.ba*(1+st.fl*.6);c.globalAlpha=Math.min(1,a);const r=b.r;c.drawImage(st.spr[b.c],b.x-r+(S.sx-.5)*-14,b.y-r+(S.sy-.5)*-8,r*2,r*2)}
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=A(p.fog,p.fa);c.fillRect(0,0,w,h);
    c.strokeStyle=A(p.streak,.1);c.lineWidth=1;c.beginPath();
    for(const s of st.streaks){s.y+=s.v*dt;if(s.y>h+s.l){s.y=-s.l;s.x=rand(w)}c.moveTo(s.x,s.y);c.lineTo(s.x-s.l*.06,s.y-s.l)}
    c.stroke();
    c.fillStyle=A(p.drop,.16);for(const d of st.tiny){c.beginPath();c.arc(d.x,d.y,d.r,0,TAU);c.fill()}
    const maxD=w<700?34:76;
    if(st.drops.length<maxD&&Math.random()<dt*10)this.spawn(S,false);
    for(let i=st.drops.length-1;i>=0;i--){
      const d=st.drops[i];
      if(d.stick>0){d.stick-=dt}else{
        d.vy=Math.min(d.vy+d.r*dt*22,50+d.r*20);d.y+=d.vy*dt;d.x+=Math.sin(d.y*.05+i)*dt*4;d.r*=1-dt*.01;
        const L=d.tr[d.tr.length-1];if(!L||Math.hypot(L.x-d.x,L.y-d.y)>4){d.tr.push({x:d.x,y:d.y});if(d.tr.length>18)d.tr.shift()}
        if(Math.random()<dt*.9){d.stick=rand(.3,2);d.vy=0}
      }
      if(d.y>h+30||d.r<1.7){st.drops.splice(i,1);continue}
      if(d.tr.length>1){c.strokeStyle=A(p.drop,.09);c.lineWidth=d.r*.5;c.lineCap='round';c.beginPath();c.moveTo(d.tr[0].x,d.tr[0].y);for(let k=1;k<d.tr.length;k++)c.lineTo(d.tr[k].x,d.tr[k].y);c.stroke()}
      const r=d.r,g=c.createRadialGradient(d.x-r*.3,d.y-r*.4,r*.1,d.x,d.y,r*1.25);
      g.addColorStop(0,A(p.hi,.65));g.addColorStop(.5,A(p.drop,.12));g.addColorStop(1,A(p.edge,.4));
      c.fillStyle=g;c.beginPath();c.ellipse(d.x,d.y,r*.82,r*1.1,0,0,TAU);c.fill();
      c.fillStyle=A(p.hi,.8);c.beginPath();c.arc(d.x-r*.25,d.y-r*.4,r*.18,0,TAU);c.fill();
    }
    st.next-=dt;
    if(st.next<=0){st.next=rand(14,32);if(!S.reduced){st.fl=1;App.fire('thunder',rand(.25,1.8))}}
    if(st.fl>.01){const f=st.fl*(.55+.45*Math.sin(t*46));c.fillStyle=A(p.flash,clamp(f*(S.dark?.34:.5),0,1));c.fillRect(0,0,w,h);st.fl=Math.max(0,st.fl-dt*1.9)}
  },
  audio(b){
    b.send.gain.value=.25;
    const bed=b.fn('pink','bandpass',1800,.4,.5);b.lfo(.2,.06,bed.g.gain);b.lfo(.05,260,bed.f.frequency);
    b.fn('white','highpass',6500,.7,.07);
    const low=b.fn('brown','lowpass',420,.5,.22);b.lfo(.08,.05,low.g.gain);
    b.every(()=>b.tone(rand(1700,3600),{v:.028,a:.002,d:.07,pan:rand(-.9,.9)}),110,520);
    b.every(()=>b.burst('white',{ft:'highpass',f:4200,v:.08,d:.02,pan:rand(-1,1)}),60,260);
    b.on.thunder=(delay=.5)=>{
      b.burst('brown',{ft:'lowpass',f:520,fe:70,q:.7,v:.9,a:.18,d:6.5,delay});
      b.burst('brown',{ft:'lowpass',f:300,fe:60,q:.5,v:.6,a:.4,d:5,delay:delay+.5});
      b.burst('pink',{ft:'bandpass',f:240,fe:90,q:.6,v:.35,a:.05,d:3,delay:delay+.05});
    };
  }
});

/* ---------- 3 · TIDAL HORIZON ---------- */
SCENES.push({
  id:'ocean',name:'Tidal Horizon',tag:'Long swells under a quiet sky. Breathe with the waves.',
  pal:{
    dark:{t:'#040712',b:'#16294d',orb:'#dbe6ff',og:'#7fa2ff',sea:['#1c4d82','#17426f','#12365c','#0e2b4a','#0a2139','#07182b','#050f1e'],foam:'#bcd4ff',refl:'#cfe0ff',add:true,star:'#fff'},
    light:{t:'#86c8ff',b:'#ffe8c8',orb:'#fffbe8',og:'#ffd27a',sea:['#86cfdf','#62b8d0','#47a2bd','#338ba7','#247492','#195d7b','#124a66'],foam:'#ffffff',refl:'#fff3cc',add:false,star:'#fff'}
  },
  init(S){const st=this.st={stars:Array.from({length:90},()=>({x:Math.random(),y:Math.random()*.4,r:rand(.4,1.3),p:rand(TAU)}))};st.og=glowSprite(S.pal.og,128)},
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st,hor=h*.45;
    c.fillStyle=vg(c,0,hor,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,hor+2);
    if(S.dark){c.fillStyle=p.star;for(const s of st.stars){c.globalAlpha=.25+.55*(.5+.5*Math.sin(t*1.2+s.p));c.beginPath();c.arc(s.x*w,s.y*h,s.r,0,TAU);c.fill()}c.globalAlpha=1}
    const ox=w*.68+(S.sx-.5)*-24,oy=hor-h*.2,R=Math.min(w,h)*.045;
    c.globalCompositeOperation=S.dark?'lighter':'source-over';
    const gs=h*.9;c.globalAlpha=S.dark?.55:.8;c.drawImage(st.og,ox-gs/2,oy-gs/2,gs,gs);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=p.orb;c.beginPath();c.arc(ox,oy,R,0,TAU);c.fill();
    if(S.dark){c.fillStyle='rgba(120,140,190,.22)';c.beginPath();c.arc(ox-R*.3,oy-R*.15,R*.28,0,TAU);c.arc(ox+R*.35,oy+R*.3,R*.18,0,TAU);c.fill()}
    c.fillStyle=vg(c,hor,h,[[0,p.sea[0]],[1,p.sea[6]]]);c.fillRect(0,hor,w,h-hor);
    const K=7;
    for(let k=0;k<K;k++){
      const kk=k/(K-1),y0=hor+Math.pow(kk,1.5)*(h-hor)*.92+6,amp=3+kk*kk*46,f1=.006/(.5+kk),f2=.013/(.5+kk),sp=.35+kk*.5;
      const sw=.72+.28*Math.sin(t*TAU*.11+k*.5);
      const ys=[];
      for(let x=0;x<=w+10;x+=10)ys.push(y0+(Math.sin(x*f1+t*sp+k*1.7)*amp+Math.sin(x*f2-t*sp*1.4+k)*amp*.45+Noise.n2(x*.004+k*7,t*.1)*amp*.7)*sw);
      c.fillStyle=p.sea[k];c.beginPath();c.moveTo(0,h);for(let i=0;i<ys.length;i++)c.lineTo(i*10,ys[i]);c.lineTo(w+10,h);c.closePath();c.fill();
      c.strokeStyle=A(p.foam,.05+.14*kk);c.lineWidth=1+kk*1.6;c.beginPath();for(let i=0;i<ys.length;i++){if(i)c.lineTo(i*10,ys[i]);else c.moveTo(0,ys[0])}c.stroke();
    }
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    for(let y=hor+2;y<h;y+=3){
      const k=(y-hor)/(h-hor),wd=(16+k*130)*(.55+.45*Math.abs(Noise.n2(y*.05,t*.4))*1.6),jx=Math.sin(y*.08+t*1.4)*(3+k*34);
      c.globalAlpha=(1-k*.9)*(S.dark?.95:.7)*(.3+.7*(.5+.5*Math.sin(y*.21-t*2.2)));
      c.fillStyle=p.refl;c.fillRect(ox+jx-wd/2,y,wd,2);
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
  },
  audio(b){
    b.send.gain.value=.3;
    const sw=b.fn('brown','lowpass',520,.6,.5);b.lfo(.11,.34,sw.g.gain);b.lfo(.11,280,sw.f.frequency);
    const s2=b.fn('pink','bandpass',950,.5,.14);b.lfo(.08,.08,s2.g.gain);b.lfo(.13,320,s2.f.frequency);
    const foam=b.fn('white','highpass',3600,.4,.05);b.lfo(.11,.04,foam.g.gain);
    const dr=b.osc('sine',55),dg=b.gain(.05);dr.connect(dg);dg.connect(b.out);
    const dr2=b.osc('sine',82.4),dg2=b.gain(.025);dr2.connect(dg2);dg2.connect(b.out);b.lfo(.04,.02,dg2.gain);
  }
});

/* ---------- 4 · FIREFLY GROVE ---------- */
SCENES.push({
  id:'forest',name:'Firefly Grove',tag:'Pines, mist and a thousand small lanterns.',
  pal:{
    dark:{t:'#050a14',b:'#10231f',L:['#12302f','#0e2625','#0a1d1d','#071515','#040d0d'],ff:'#c8ff7a',fog:'#5a8f9a',fa:.16,moon:'#e6f1ff',add:true},
    light:{t:'#d9ecd8',b:'#fff4cf',L:['#b4d6ad','#8cc095','#66a57b','#43835f','#2b6249'],ff:'#f2b53a',fog:'#ffffff',fa:.4,moon:'#fff2b8',add:false}
  },
  init(S){
    const p=S.pal,R=mulberry(7),dpr=S.dpr,st=this.st={layers:[],ff:[],fog:glowSprite(p.fog,128),spr:glowSprite(p.ff,64),moon:glowSprite(p.moon,128)};
    for(let l=0;l<5;l++){
      const cw=Math.ceil(S.w*1.2),cv=document.createElement('canvas');cv.width=cw*dpr;cv.height=S.h*dpr;
      const x=cv.getContext('2d');x.scale(dpr,dpr);x.fillStyle=p.L[l];
      const base=S.h*(.58+l*.085),count=Math.ceil(cw/(40+l*7));
      for(let i=0;i<count;i++){
        const cx=R()*cw,th=S.h*(.12+l*.055)*(.7+R()*.7),tw=th*.34,tiers=5+((R()*3)|0);
        for(let k=0;k<tiers;k++){const top=base-th+k*(th/tiers)*.78,bot=top+th/tiers*1.5,half=tw*(.3+.7*(k+1)/tiers)/2;x.beginPath();x.moveTo(cx,top);x.lineTo(cx-half,bot);x.lineTo(cx+half,bot);x.fill()}
      }
      x.fillRect(0,base,cw,S.h-base);
      st.layers.push({cv,cw,par:.25+l*.6,base});
    }
    const n=S.w<700?36:70;
    for(let i=0;i<n;i++)st.ff.push({x:rand(S.w),y:rand(S.h*.35,S.h*.95),a:rand(TAU),sp:rand(10,30),ph:rand(TAU),f:rand(.5,1.4),z:rand(.5,1.2)});
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    if(S.dark){c.globalCompositeOperation='lighter';c.globalAlpha=.7;const m=h*.8;c.drawImage(st.moon,w*.78-m/2,h*.17-m/2,m,m);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=p.moon;c.beginPath();c.arc(w*.78,h*.17,Math.min(w,h)*.03,0,TAU);c.fill()}
    else{ // god rays
      c.globalCompositeOperation='source-over';
      for(let i=0;i<5;i++){const x0=w*(.1+i*.2)+Math.sin(t*.1+i)*30,g=c.createLinearGradient(x0,0,x0+h*.35,h);g.addColorStop(0,A('#fffbe0',.28));g.addColorStop(1,A('#fffbe0',0));c.fillStyle=g;c.beginPath();c.moveTo(x0,0);c.lineTo(x0+w*.06,0);c.lineTo(x0+h*.4+w*.08,h);c.lineTo(x0+h*.4-w*.04,h);c.fill()}
    }
    for(let l=0;l<5;l++){
      const L=st.layers[l],ox=-w*.1+(S.sx-.5)*-L.par*38+Math.sin(t*.25+l)*(1+l*.6);
      c.drawImage(L.cv,ox,0,L.cw,h);
      if(l<4){const fa=p.fa*(S.dark?1:1);c.globalAlpha=fa;for(let k=0;k<2;k++){const fx=((t*(5+l*3)+l*400+k*700)%(w+800))-600;c.drawImage(st.fog,fx,L.base-h*.12,800,h*.26)}c.globalAlpha=1}
    }
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    for(const f of st.ff){
      f.a+=rand(-1,1)*dt*2.4;const v=f.sp*(S.dark?1:.45);f.x+=Math.cos(f.a)*v*dt;f.y+=Math.sin(f.a)*v*dt*.6;
      if(f.x<-20)f.x=w+20;if(f.x>w+20)f.x=-20;if(f.y<h*.3)f.y=h*.3,f.a=Math.abs(f.a);if(f.y>h*.98)f.y=h*.98,f.a=-Math.abs(f.a);
      const g=Math.pow(.5+.5*Math.sin(t*f.f*1.3+f.ph),2),sz=(S.dark?16+34*g:10+14*g)*f.z;
      c.globalAlpha=S.dark?.15+.85*g:.25+.45*g;c.drawImage(st.spr,f.x-sz/2+(S.sx-.5)*-20*f.z,f.y-sz/2,sz,sz);
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
  },
  audio(b){
    b.send.gain.value=.35;
    const wd=b.fn('pink','lowpass',620,.4,.2);b.lfo(.07,.1,wd.g.gain);b.lfo(.05,220,wd.f.frequency);
    const lf=b.fn('brown','lowpass',180,.6,.18);
    for(const f of[98,146.83]){const o=b.osc('sine',f),g=b.gain(.022);o.connect(g);g.connect(b.out);b.lfo(.04+f*.0001,.014,g.gain)}
    b.every(()=>{const f=rand(4000,4700),pan=rand(-.9,.9),n=3+((Math.random()*4)|0);for(let i=0;i<n;i++)b.tone(f,{v:.011,a:.004,d:.03,pan,delay:i*.045})},500,1700);
    b.every(()=>b.chirp(rand(2200,3400),rand(1800,3800),rand(.1,.22),.025,rand(-.8,.8)),6000,17000);
    b.every(()=>b.tone(rand(380,520),{v:.02,a:.4,d:2.5,pan:rand(-.6,.6)}),9000,20000);
  }
});

/* ---------- 5 · DEEP COSMOS ---------- */
SCENES.push({
  id:'cosmos',name:'Deep Cosmos',tag:'Drift through starlight and the slow turning of a galaxy.',
  pal:{
    dark:{t:'#010208',b:'#0a0a22',star:'#ffffff',gal:['#9bb4ff','#ffd2a8','#ff8fd6'],dust:['#3a2a8a','#8a2a6e','#1f5a9a'],core:'#ffe9c4',add:true},
    light:{t:'#f6f2ff',b:'#dfe6ff',star:'#2f3470',gal:['#6a5cf0','#ff7fb5','#4fb0f5'],dust:['#c8b8ff','#ffc6e0','#b5d8ff'],core:'#ffd48a',add:false}
  },
  init(S){
    const p=S.pal,R=mulberry(11),st=this.st={stars:[],gal:[[],[],[]],dust:[],shoot:null,nextS:rand(5,9)};
    for(let i=0;i<520;i++)st.stars.push({x:rand(-1,1),y:rand(-1,1),z:rand(.05,1),ph:rand(TAU)});
    for(let i=0;i<2800;i++){const arm=i%3,r=Math.pow(R(),.7),ci=r<.2?1:(arm===1?2:0);st.gal[ci].push({r,a:arm*TAU/3+r*5.2+(R()-.5)*(.2+r*.7),s:R()*1.8+.5,al:.25+R()*.6})}
    for(let i=0;i<6;i++)st.dust.push({x:rand(.1,.9),y:rand(.1,.9),r:rand(.25,.55),spr:glowSprite(p.dust[i%3],128),ph:rand(TAU)});
    st.core=glowSprite(p.core,128);
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    for(const d of st.dust){const r=Math.min(w,h)*d.r*2.2;c.globalAlpha=(p.add?.28:.35)*(.8+.2*Math.sin(t*.1+d.ph));c.drawImage(d.spr,d.x*w+Math.sin(t*.03+d.ph)*30-r/2+(S.sx-.5)*-18,d.y*h+Math.cos(t*.025+d.ph)*20-r/2,r,r)}
    const gx=w*.62+(S.sx-.5)*-26,gy=h*.4+(S.sy-.5)*-14,GR=Math.min(w,h)*.5,tl=-.5,ct=Math.cos(tl),sn=Math.sin(tl);
    for(let ci=0;ci<3;ci++){
      c.fillStyle=p.gal[ci];
      for(const q of st.gal[ci]){
        const a=q.a+t*.04/(.3+q.r),x=Math.cos(a)*q.r*GR,y=Math.sin(a)*q.r*GR*.42;
        c.globalAlpha=q.al*(p.add?.85:.6)*(1+S.lv*.4);c.fillRect(gx+x*ct-y*sn,gy+x*sn+y*ct,q.s,q.s);
      }
    }
    const cs=GR*.9;c.globalAlpha=(p.add?.55:.5)*(1+S.lv*.5);c.drawImage(st.core,gx-cs/2,gy-cs/2,cs,cs);
    c.fillStyle=p.star;
    for(const s of st.stars){
      s.z-=dt*.014;if(s.z<.04){s.z=1;s.x=rand(-1,1);s.y=rand(-1,1)}
      const f=.12/s.z,sx=w/2+s.x*w*.5*f+(S.sx-.5)*-30*(1-s.z),sy=h/2+s.y*h*.5*f+(S.sy-.5)*-20*(1-s.z);
      if(sx<-5||sx>w+5||sy<-5||sy>h+5){if(s.z<.6){s.z=1;s.x=rand(-1,1);s.y=rand(-1,1)}continue}
      const sz=(1-s.z)*2.1+.35,tw=.6+.4*Math.sin(t*2+s.ph);
      c.globalAlpha=clamp((1-s.z)*1.3+.1,0,1)*tw*(p.add?1:.7);c.fillRect(sx,sy,sz,sz);
    }
    st.nextS-=dt;if(st.nextS<=0&&!st.shoot){st.nextS=rand(6,13);const a=rand(.3,.8);st.shoot={x:rand(w*.1,w*.8),y:rand(0,h*.35),vx:Math.cos(a)*rand(500,800),vy:Math.sin(a)*rand(500,800),life:1}}
    if(st.shoot){const s=st.shoot;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt*1.1;if(s.life<=0)st.shoot=null;else{c.globalAlpha=s.life;c.strokeStyle=p.star;c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-s.vx*.14,s.y-s.vy*.14);c.stroke()}}
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
  },
  audio(b){
    b.send.gain.value=.7;
    for(const[f,v]of[[55,.1],[82.41,.07],[110,.06],[164.81,.035]]){for(const det of[-4,4]){const o=b.osc('sine',f);o.detune.value=det;const g=b.gain(v*.6);o.connect(g);g.connect(b.out);b.lfo(.02+Math.random()*.03,v*.3,g.gain)}}
    const tri=b.osc('triangle',220),tl=b.filt('lowpass',420),tg=b.gain(.02);tri.connect(tl);tl.connect(tg);tg.connect(b.out);b.lfo(.03,.012,tg.gain);
    const nz=b.fn('brown','lowpass',300,.7,.2);b.lfo(.03,.1,nz.g.gain);b.lfo(.04,160,nz.f.frequency);
    b.every(()=>b.bell(pick([1174.7,1318.5,1480,1760,1975.5,2217.5]),{v:.035,d:8,pan:rand(-.8,.8)}),5000,12000);
  }
});

/* ---------- 6 · EMBER HEARTH ---------- */
SCENES.push({
  id:'embers',name:'Ember Hearth',tag:'Warm coals, rising sparks, and the hush between crackles.',
  pal:{
    dark:{t:'#050201',b:'#1a0a05',f0:'#ff4a12',f1:'#ff9a2e',f2:'#ffe28a',core:'#ff7a28',em:'#ffb057',add:true,fa:.9},
    light:{t:'#fff3e6',b:'#ffd8b4',f0:'#ff6a24',f1:'#ffa04a',f2:'#ffe3a0',core:'#ff9a52',em:'#e8501a',add:false,fa:.4}
  },
  init(S){
    const st=this.st={emb:[],glow:glowSprite(S.pal.core,128),spr:glowSprite(S.pal.em,32),fl:[]};
    for(let i=0;i<9;i++)st.fl.push({ox:(i-4)/4+rand(-.08,.08),w:rand(.7,1.3),hs:rand(.7,1.15),ph:rand(100),sp:rand(.6,1.2)});
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    const fl=.85+.15*Noise.n2(t*3,1.7)+.08*Math.sin(t*9);
    const gs=h*1.9;c.globalAlpha=(p.add?.55:.5)*fl;c.drawImage(st.glow,w/2-gs/2,h*1.02-gs/2,gs,gs);
    const baseY=h*1.02,cx0=w/2,sp=Math.min(w,h*1.4)*.22;
    c.filter='blur('+Math.round(Math.max(4,h*.008))+'px)';
    for(const f of st.fl){
      const n=Noise.n2(t*f.sp*.8+f.ph,f.ph),n2=Noise.n2(t*f.sp*1.3+f.ph*2,3.3),cx=cx0+f.ox*sp*2+n*28;
      const ht=h*(.22+.14*(.5+.5*n2))*f.hs*(1-Math.abs(f.ox)*.35),bw=sp*.32*f.w,tipX=cx+Noise.n2(t*1.7+f.ph,5)*bw*1.4,mid=baseY-ht*.55;
      const g=c.createLinearGradient(0,baseY-ht,0,baseY);g.addColorStop(0,A(p.f2,0));g.addColorStop(.35,A(p.f1,.5*p.fa));g.addColorStop(.75,A(p.f0,.8*p.fa));g.addColorStop(1,A(p.f0,.95*p.fa));
      c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.moveTo(cx-bw,baseY);
      c.quadraticCurveTo(cx-bw*.9+n*10,mid,tipX,baseY-ht);c.quadraticCurveTo(cx+bw*.9+n2*10,mid,cx+bw,baseY);c.closePath();c.fill();
      const g2=c.createLinearGradient(0,baseY-ht*.6,0,baseY);g2.addColorStop(0,A(p.f2,0));g2.addColorStop(1,A(p.f2,.75*p.fa));
      c.fillStyle=g2;c.beginPath();c.moveTo(cx-bw*.45,baseY);c.quadraticCurveTo(cx-bw*.35,baseY-ht*.3,cx+n*6,baseY-ht*.6);c.quadraticCurveTo(cx+bw*.35,baseY-ht*.3,cx+bw*.45,baseY);c.fill();
    }
    c.filter='none';
    const rate=S.w<700?24:42;
    if(st.emb.length<240&&Math.random()<dt*rate)st.emb.push({x:cx0+rand(-sp*1.6,sp*1.6),y:baseY-rand(0,h*.06),vx:rand(-14,14),vy:-rand(40,150),life:1,dec:rand(.12,.4),sz:rand(5,15),ph:rand(TAU)});
    for(let i=st.emb.length-1;i>=0;i--){
      const e=st.emb[i];e.life-=dt*e.dec;if(e.life<=0||e.y<-20){st.emb.splice(i,1);continue}
      e.x+=(e.vx+Math.sin(t*2.2+e.ph)*20)*dt;e.y+=e.vy*dt;e.vy*=1-dt*.04;
      c.globalAlpha=clamp(e.life*1.4,0,1)*(.6+.4*Math.sin(t*14+e.ph))*(p.add?1:.85);const s=e.sz*(.5+e.life*.6);c.drawImage(st.spr,e.x-s/2,e.y-s/2,s,s);
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=vg(c,h*.94,h,[[0,A('#000',0)],[1,A(S.dark?'#000':'#6a2a10',S.dark?.55:.25)]]);c.fillRect(0,h*.94,w,h*.06);
  },
  audio(b){
    b.send.gain.value=.12;
    const rm=b.fn('brown','lowpass',190,.7,.5);b.lfo(.6,.08,rm.g.gain);b.lfo(3.1,.05,rm.g.gain);
    b.fn('white','bandpass',2200,.5,.012);
    b.every(()=>{const n=1+((Math.random()*4)|0);for(let i=0;i<n;i++)b.burst('white',{f:rand(1200,5200),q:rand(.8,3),v:rand(.06,.28),a:.001,d:rand(.01,.05),delay:i*rand(.01,.07),pan:rand(-.6,.6)})},80,650);
    b.every(()=>{b.burst('brown',{ft:'lowpass',f:520,fe:160,q:.8,v:.55,a:.002,d:.12,pan:rand(-.4,.4)});b.burst('white',{f:3000,q:1.2,v:.15,a:.001,d:.03})},2200,7000);
  }
});

/* ---------- 7 · NEBULA DRIFT ---------- */
SCENES.push({
  id:'nebula',name:'Nebula Drift',tag:'Colour as weather — slow gas clouds folding into themselves.',
  pal:{
    dark:{stops:['#050314','#150a3d','#3a1470','#8a2a86','#d9627e','#f3a77f'],star:'#ffffff'},
    light:{stops:['#fff9fd','#efe0ff','#ffd0e6','#ffe6c2','#c9ecff','#fff9fd'],star:'#4a4f94'}
  },
  init(S){
    const p=S.pal,cw=Math.min(S.w<700?120:210,Math.ceil(S.w/4)),ch=Math.max(40,Math.ceil(cw*S.h/S.w));
    const off=document.createElement('canvas');off.width=cw;off.height=ch;
    const st=this.st={off,ox:off.getContext('2d'),cw,ch,img:null,lut:new Uint8Array(256*3),stars:Array.from({length:130},()=>({x:Math.random(),y:Math.random(),r:rand(.4,1.4),p:rand(TAU)})),fr:0};
    st.img=st.ox.createImageData(cw,ch);
    const sc=p.stops.map(rgb),n=sc.length-1;
    for(let i=0;i<256;i++){const f=i/255*n,k=Math.min(n-1,f|0),u=smooth(f-k);for(let j=0;j<3;j++)st.lut[i*3+j]=sc[k][j]+(sc[k+1][j]-sc[k][j])*u}
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,st=this.st,cw=st.cw,ch=st.ch,d=st.img.data,asp=cw/ch,tt=t*.05;
    st.fr++;
    if(st.fr%2===1||st.fr<3){
      let i=0;
      for(let y=0;y<ch;y++){
        const v=y/ch*2.2;
        for(let x=0;x<cw;x++){
          const u=x/cw*2.2*asp*.75;
          const qx=Noise.fbm(u+tt*.7,v-tt*.5,2),qy=Noise.fbm(u+5.2-tt*.4,v+1.3+tt*.6,2);
          const rx=Noise.fbm(u+2.6*qx+1.7,v+2.6*qy+9.2+tt*.5,2);
          let val=Noise.fbm(u+2.8*rx+tt*.3,v+2.8*qx,3);
          val=clamp(val*.95+.5,0,1);val=val*val*(3-2*val);
          const k=(val*255)|0*1,idx=(val*255|0)*3;
          d[i]=st.lut[idx];d[i+1]=st.lut[idx+1];d[i+2]=st.lut[idx+2];d[i+3]=255;i+=4;
        }
      }
      st.ox.putImageData(st.img,0,0);
    }
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const pad=40;c.filter='blur(5px)';c.drawImage(st.off,-pad+(S.sx-.5)*-16,-pad+(S.sy-.5)*-10,w+pad*2,h+pad*2);c.filter='none';
    c.fillStyle=S.pal.star;
    for(const s of st.stars){c.globalAlpha=(.15+.7*(.5+.5*Math.sin(t*1.4+s.p)))*(S.dark?1:.5);c.beginPath();c.arc(s.x*w,s.y*h,s.r,0,TAU);c.fill()}
    c.globalAlpha=1;
  },
  audio(b){
    b.send.gain.value=.65;
    for(const f of[110,164.81,220,277.18,329.63]){
      const car=b.osc('sine',f),mod=b.osc('sine',f*2),mg=b.gain(f*.5),g=b.gain(.04);
      mod.connect(mg);mg.connect(car.frequency);car.connect(g);g.connect(b.out);
      b.lfo(.03+Math.random()*.04,f*.45,mg.gain);b.lfo(.02+Math.random()*.03,.025,g.gain);
    }
    const sub=b.osc('sine',55),sg=b.gain(.09);sub.connect(sg);sg.connect(b.out);
    const air=b.fn('pink','bandpass',700,2.5,.07);b.lfo(.04,520,air.f.frequency);b.lfo(.06,.04,air.g.gain);
    b.every(()=>b.bell(pick([440,523.25,659.25,783.99,987.77]),{v:.04,d:7,pan:rand(-.8,.8)}),7000,16000);
  }
});

/* ---------- 8 · STILL WATER ---------- */
SCENES.push({
  id:'zen',name:'Still Water',tag:'A moonlit pond. Tap the surface to play it.',
  pal:{
    dark:{t:'#050b12',b:'#0b2330',ring:'#a8e6ff',moon:'#eaf6ff',petal:'#ffb7d0',star:'#ffffff',add:true},
    light:{t:'#d5ede6',b:'#f6f1de',ring:'#3d7f86',moon:'#fffbe6',petal:'#ff8fb3',star:'#3d7f86',add:false}
  },
  init(S){
    const st=this.st={rip:[],nd:1.2,petals:[],glow:glowSprite(S.pal.moon,128),stars:Array.from({length:70},()=>({x:Math.random(),y:Math.random()*.3,r:rand(.4,1.2),p:rand(TAU)}))};
    for(let i=0;i<16;i++)st.petals.push({x:rand(S.w),y:rand(S.h*.4,S.h),a:rand(TAU),va:rand(-.3,.3),vx:rand(-6,6),vy:rand(-2,3),s:rand(5,10)});
  },
  drop(S,x,y){this.st.rip.push({x,y,age:0,sp:rand(90,140),dur:rand(4,6.5),gap:rand(16,26)});App.fire('drop',{nx:x/S.w,ny:y/S.h})},
  click(S,x,y){if(y>S.h*.3)this.drop(S,x,y)},
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    c.fillStyle=p.star;for(const s of st.stars){c.globalAlpha=(.2+.7*(.5+.5*Math.sin(t*1.1+s.p)))*(S.dark?1:.5);c.beginPath();c.arc(s.x*w,s.y*h,s.r,0,TAU);c.fill()}c.globalAlpha=1;
    const mx=w*.5+(S.sx-.5)*-30,my=h*.3;
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    const gs=h*.95;c.globalAlpha=p.add?.5:.65;c.drawImage(st.glow,mx-gs/2,my-gs/2,gs,gs);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=p.moon;c.beginPath();c.arc(mx,my,Math.min(w,h)*.05,0,TAU);c.fill();
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    for(let y=my+Math.min(w,h)*.06;y<h;y+=4){const k=(y-my)/(h-my),wd=(30+k*70)*(.5+.5*Math.abs(Math.sin(y*.1+t*.8))),jx=Math.sin(y*.12+t*.9)*(2+k*14);c.globalAlpha=(1-k*.85)*(p.add?.2:.3)*(.4+.6*Math.abs(Math.sin(y*.3-t*1.6)));c.fillStyle=p.moon;c.fillRect(mx+jx-wd/2,y,wd,2)}
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    st.nd-=dt;if(st.nd<=0){st.nd=rand(1.7,4.4);this.drop(S,rand(w*.12,w*.88),rand(h*.45,h*.92))}
    c.lineWidth=1.3;
    for(let i=st.rip.length-1;i>=0;i--){
      const r=st.rip[i];r.age+=dt;if(r.age>r.dur){st.rip.splice(i,1);continue}
      const rad=r.age*r.sp,life=1-r.age/r.dur;
      for(let k=0;k<3;k++){const rr=rad-k*r.gap;if(rr<=0)continue;c.strokeStyle=A(p.ring,life*life*(.8-k*.22));c.beginPath();c.ellipse(r.x,r.y,rr,rr*.36,0,0,TAU);c.stroke()}
    }
    for(const q of st.petals){
      q.x+=q.vx*dt+Math.sin(t*.4+q.s)*3*dt;q.y+=q.vy*dt;q.a+=q.va*dt;
      if(q.x<-20)q.x=w+20;if(q.x>w+20)q.x=-20;if(q.y<h*.4)q.vy=Math.abs(q.vy);if(q.y>h)q.vy=-Math.abs(q.vy);
      c.save();c.translate(q.x,q.y);c.rotate(q.a);c.scale(1,.42);c.fillStyle=A(p.petal,.75);c.beginPath();c.ellipse(0,0,q.s,q.s*.55,0,0,TAU);c.fill();c.restore();
    }
    c.fillStyle=vg(c,0,h*.38,[[0,A(S.dark?'#000':'#fff',0)],[1,A(S.dark?'#000':'#fff',0)]]);
  },
  audio(b){
    b.send.gain.value=.8;
    const bed=b.fn('pink','lowpass',700,.4,.05);b.lfo(.07,.03,bed.g.gain);
    const dr=b.osc('sine',65.41),dg=b.gain(.04);dr.connect(dg);dg.connect(b.out);b.lfo(.03,.02,dg.gain);
    b.every(()=>b.bowl(pick([174.61,196,220,261.63]),{v:.06,pan:rand(-.4,.4)}),16000,30000);
    b.on.drop=({nx=.5,ny=.5}={})=>{
      const f=PENTA[clamp(Math.floor(nx*10),0,10)]*(ny>.7?.5:1);
      b.tone(f,{v:.14,a:.003,d:2,pan:(nx*2-1)*.8});b.tone(f*2,{v:.035,a:.003,d:1,pan:(nx*2-1)*.8});
      b.burst('white',{f:3500,fe:900,q:1.2,v:.05,d:.08,pan:(nx*2-1)*.8});
    };
    setTimeout(()=>{if(!b.dead)b.bowl(220,{v:.05})},1800);
  }
});

/* ---------- 9 · QUIET SNOWFALL ---------- */
SCENES.push({
  id:'snow',name:'Quiet Snowfall',tag:'Soft flakes, muffled hills, and a faraway chime.',
  pal:{
    dark:{t:'#0a1024',b:'#2a3b66',h:['#3b4f82','#2b3c68','#1b2a4e'],snow:'#ffffff',moon:'#e9f1ff',add:true,fa:1},
    light:{t:'#cfe3f7',b:'#f6fbff',h:['#e3eef9','#d3e3f3','#bcd2e8'],snow:'#6f8fb3',moon:'#fff7d6',add:false,fa:.7}
  },
  init(S){
    const p=S.pal,n=clamp(Math.floor(S.w*S.h/4500),160,420),st=this.st={fl:[],spr:glowSprite(p.snow,32),moon:glowSprite(p.moon,128)};
    for(let i=0;i<n;i++){const z=Math.pow(Math.random(),1.5);st.fl.push({x:rand(S.w),y:rand(S.h),z,r:.8+z*3,vy:22+z*70,ph:rand(TAU),sw:rand(6,20)})}
    st.hills=[0,1,2].map(l=>{const a=[];for(let x=0;x<=S.w+20;x+=10)a.push(S.h*(.66+l*.09)-(Noise.fbm(x*.0028+l*8,l*2.3,4)*.5+.5)*S.h*(.1+l*.03));return a});
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h*.9,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    const ms=h*.9;c.globalAlpha=p.add?.45:.7;c.drawImage(st.moon,w*.25+(S.sx-.5)*-20-ms/2,h*.2-ms/2,ms,ms);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=p.moon;c.beginPath();c.arc(w*.25+(S.sx-.5)*-20,h*.2,Math.min(w,h)*.035,0,TAU);c.fill();
    for(let l=0;l<3;l++){
      c.fillStyle=vg(c,h*.5,h,[[0,p.h[l]],[1,A(p.h[l],.85)]]);c.beginPath();c.moveTo(-50,h);
      const a=st.hills[l];c.lineTo(-50,a[0]);for(let i=0;i<a.length;i++)c.lineTo(i*10-(S.sx-.5)*(8+l*14),a[i]);c.lineTo(w+50,h);c.fill();
    }
    const wind=Math.sin(t*.07)*28+Math.sin(t*.31)*8;
    for(const f of st.fl){
      f.y+=f.vy*dt;f.x+=(wind*(.35+f.z)+Math.sin(t*.8+f.ph)*f.sw)*dt;
      if(f.y>h+10){f.y=-10;f.x=rand(w)}if(f.x>w+10)f.x=-10;if(f.x<-10)f.x=w+10;
      const px=f.x+(S.sx-.5)*-30*f.z;
      if(f.z>.82){const s=f.r*4.5;c.globalAlpha=.3*p.fa;c.drawImage(st.spr,px-s/2,f.y-s/2,s,s)}
      else{c.globalAlpha=(.4+.6*f.z)*p.fa;c.fillStyle=p.snow;c.beginPath();c.arc(px,f.y,f.r,0,TAU);c.fill()}
    }
    c.globalAlpha=1;
  },
  audio(b){
    b.send.gain.value=.75;
    const wd=b.fn('pink','lowpass',520,.4,.16);b.lfo(.06,.08,wd.g.gain);b.lfo(.04,200,wd.f.frequency);
    b.fn('white','bandpass',3000,.3,.012);
    for(const f of[130.81,196,261.63]){const o=b.osc('sine',f),g=b.gain(.028);o.connect(g);g.connect(b.out);b.lfo(.03+f*.0001,.02,g.gain)}
    b.every(()=>{const f=pick(PENTA.slice(4)),pan=rand(-.7,.7);b.bell(f,{v:.05,d:4.5,pan});if(Math.random()<.4)b.bell(f*1.5,{v:.03,d:3.5,pan,delay:.35})},3500,9000);
  }
});

/* ---------- 10 · MISTY RIDGES ---------- */
SCENES.push({
  id:'mist',name:'Misty Ridges',tag:'Layers of mountain dissolving into morning air.',
  pal:{
    dark:{t:'#050918',b:'#1c2a52',far:'#2a3a6e',near:'#060a16',mist:'#4a63a8',ma:.22,orb:'#dfe8ff',og:'#7f9bff',add:true},
    light:{t:'#9fd0ff',b:'#ffe2c6',far:'#e1ccea',near:'#4a6aa2',mist:'#ffffff',ma:.4,orb:'#fff7dc',og:'#ffd9a0',add:false}
  },
  init(S){
    const p=S.pal,st=this.st={fog:glowSprite(p.mist,128),og:glowSprite(p.og,128),birds:[],nb:rand(6,12)};
    st.col=[];for(let l=0;l<6;l++)st.col.push(mixc(p.far,p.near,Math.pow(l/5,.85)));
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st;
    c.fillStyle=vg(c,0,h*.75,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    const ox=w*.35+(S.sx-.5)*-30,oy=h*.3;
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    const gs=h*1.2;c.globalAlpha=p.add?.5:.75;c.drawImage(st.og,ox-gs/2,oy-gs/2,gs,gs);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle=p.orb;c.beginPath();c.arc(ox,oy,Math.min(w,h)*.04,0,TAU);c.fill();
    for(let l=0;l<6;l++){
      const base=h*(.46+l*.092),amp=h*(.17+l*.012),fq=.0016*(1+l*.35),off=t*(.004+.003*l)+l*13,col=st.col[l],px=(S.sx-.5)*-(6+l*10);
      c.fillStyle=vg(c,base-amp,h,[[0,RG(col)],[.7,RG(mixArr(col,rgb(p.mist),.45))],[1,RG(mixArr(col,rgb(p.mist),.7))]]);
      c.beginPath();c.moveTo(-60,h);
      for(let x=-48;x<=w+48;x+=8)c.lineTo(x+px,base-(Noise.fbm(x*fq+off,l*4.1,4)*.5+.5)*amp);
      c.lineTo(w+60,h);c.fill();
      if(l>=1&&l<5){c.globalAlpha=p.ma;for(let k=0;k<2;k++){const fx=((t*(5+l*4)+l*420+k*760)%(w+900))-700;c.drawImage(st.fog,fx,base-amp*.55,900,amp*.9)}c.globalAlpha=1}
      if(l===2)this.birds(S,t,dt);
    }
  },
  birds(S,t,dt){
    const c=S.ctx,st=this.st,p=S.pal;
    st.nb-=dt;if(st.nb<=0){st.nb=rand(14,30);const n=(Math.random()*5+5)|0,y=S.h*rand(.18,.38),sp=rand(40,70);for(let i=0;i<n;i++)st.birds.push({x:-30-i*rand(24,40),y:y+Math.abs(i-n/2)*8+rand(-6,6),v:sp,f:rand(TAU),s:rand(5,8)})}
    c.strokeStyle=S.dark?'rgba(10,14,30,.8)':'rgba(40,50,90,.7)';c.lineWidth=1.3;c.lineCap='round';
    for(let i=st.birds.length-1;i>=0;i--){
      const b=st.birds[i];b.x+=b.v*dt;b.f+=dt*7;b.y+=Math.sin(t*.5+i)*.1;
      if(b.x>S.w+40){st.birds.splice(i,1);continue}
      const wv=Math.sin(b.f)*b.s*.7;c.beginPath();c.moveTo(b.x-b.s,b.y-wv);c.quadraticCurveTo(b.x-b.s*.4,b.y-wv*.2-b.s*.3,b.x,b.y);c.quadraticCurveTo(b.x+b.s*.4,b.y-wv*.2-b.s*.3,b.x+b.s,b.y-wv);c.stroke();
    }
  },
  audio(b){
    b.send.gain.value=.55;
    const wd=b.fn('pink','bandpass',520,.5,.2);b.lfo(.05,.1,wd.g.gain);b.lfo(.04,240,wd.f.frequency);
    for(const f of[65.41,98,130.81,196]){const o=b.osc('sine',f),g=b.gain(.045);o.connect(g);g.connect(b.out);b.lfo(.02+f*.0002,.03,g.gain)}
    b.every(()=>{const n=2+((Math.random()*3)|0),f0=rand(2200,3800),pan=rand(-.8,.8);for(let i=0;i<n;i++)b.chirp(f0,f0*rand(.65,1.4),rand(.08,.16),.028,pan,i*rand(.14,.2))},4500,12000);
    b.every(()=>b.tone(rand(220,330),{v:.02,a:.8,d:4,pan:rand(-.5,.5)}),9000,20000);
  }
});
function mixArr(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function RGBHEX(c){return'#'+[0,1,2].map(i=>(c[i]|0).toString(16).padStart(2,'0')).join('')}

/* ---------- 11 · CONSCIOUS MESH ---------- */
SCENES.push({
  id:'mesh',name:'Conscious Mesh',tag:'A mind of light — signals finding their way through a living network.',
  pal:{
    dark:{t:'#04050f',b:'#0d1030',node:'#9fb4ff',edge:'#6f86ff',pulse:'#ffffff',core:'#8b7bff',ring:'#b6a8ff',add:true},
    light:{t:'#f4f5ff',b:'#e1e6ff',node:'#4650d8',edge:'#6a74e8',pulse:'#ff4fa0',core:'#a79bff',ring:'#5b64e6',add:false}
  },
  init(S){
    const p=S.pal,N=S.w<700?70:110,R=Math.min(S.w,S.h)*.36,st=this.st={nodes:[],edges:[],adj:[],pulses:[],R,next:.5,lastPing:0,proj:[],spr:glowSprite(p.pulse,32),node:glowSprite(p.node,32),core:glowSprite(p.core,128)};
    for(let i=0;i<N;i++){const u=rand(-1,1),a=rand(TAU),rr=Math.cbrt(rand(.08,1))*R,s=Math.sqrt(1-u*u);st.nodes.push({x:s*Math.cos(a)*rr,y:u*rr,z:s*Math.sin(a)*rr,e:0});st.adj.push([])}
    const seen=new Set();
    for(let i=0;i<N;i++){
      const d=[];for(let j=0;j<N;j++)if(j!==i){const a=st.nodes[i],b=st.nodes[j];d.push([j,(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2])}
      d.sort((x,y)=>x[1]-y[1]);
      for(let k=0;k<3;k++){const j=d[k][0],key=i<j?i+'_'+j:j+'_'+i;if(!seen.has(key)){seen.add(key);const e={a:i,b:j};st.edges.push(e);st.adj[i].push(e);st.adj[j].push(e)}}
    }
    for(let i=0;i<N;i++)st.proj.push({x:0,y:0,n:0,s:1});
  },
  fireNode(S,i,from){
    const st=this.st,n=st.nodes[i];n.e=1;
    const t=performance.now();
    if(t-st.lastPing>170){st.lastPing=t;const pr=st.proj[i];App.fire('ping',{nx:clamp(pr.x/S.w,0,1),near:pr.n})}
    if(st.pulses.length>70)return;
    for(const e of st.adj[i]){if(e===from)continue;if(Math.random()<.5)st.pulses.push({e,dir:e.a===i?1:-1,p:0,sp:rand(.7,1.3)})}
  },
  draw(S,t,dt){
    const c=S.ctx,w=S.w,h=S.h,p=S.pal,st=this.st,R=st.R,cx=w/2,cy=h/2;
    c.fillStyle=S.dark?vg(c,0,h,[[0,p.t],[1,p.b]]):vg(c,0,h,[[0,p.t],[1,p.b]]);c.fillRect(0,0,w,h);
    const ay=t*.07+(S.sx-.5)*1.3,ax=.28+(S.sy-.5)*.6+Math.sin(t*.05)*.1,cay=Math.cos(ay),say=Math.sin(ay),cax=Math.cos(ax),sax=Math.sin(ax),fov=R*3.2;
    for(let i=0;i<st.nodes.length;i++){
      const n=st.nodes[i],x1=n.x*cay+n.z*say,z1=-n.x*say+n.z*cay,y2=n.y*cax-z1*sax,z2=n.y*sax+z1*cax,ps=fov/(fov+z2),pr=st.proj[i];
      pr.x=cx+x1*ps;pr.y=cy+y2*ps;pr.n=clamp((R-z2)/(2*R),0,1);pr.s=ps;n.e*=Math.pow(.12,dt);
    }
    const core=R*.5*(1+.08*Math.sin(t*.8)+S.lv*.35);
    c.globalCompositeOperation=p.add?'lighter':'source-over';
    c.globalAlpha=p.add?.6:.55;c.drawImage(st.core,cx-core*1.6,cy-core*1.6,core*3.2,core*3.2);
    c.globalAlpha=1;
    c.lineWidth=1;
    for(const e of st.edges){
      const a=st.proj[e.a],b=st.proj[e.b],near=(a.n+b.n)/2,en=Math.max(st.nodes[e.a].e,st.nodes[e.b].e);
      c.strokeStyle=A(p.edge,(.06+.2*near+.45*en)*(p.add?1:.9));c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
    }
    c.strokeStyle=A(p.ring,p.add?.12:.18);c.lineWidth=1;
    for(let k=0;k<3;k++){c.beginPath();c.ellipse(cx,cy,R*(1.05+k*.12),R*(.34+k*.05),t*.08*(k%2?-1:1)+k*1.0,0,TAU);c.stroke()}
    const order=st.proj.map((q,i)=>i).sort((i,j)=>st.proj[j].n-st.proj[i].n);
    for(const i of order){
      const n=st.nodes[i],pr=st.proj[i],sz=(1.4+2.6*pr.n+n.e*5)*(pr.s);
      c.globalAlpha=.35+.65*pr.n;c.fillStyle=p.node;c.beginPath();c.arc(pr.x,pr.y,sz,0,TAU);c.fill();
      if(n.e>.05){const g=sz*7;c.globalAlpha=n.e*.9;c.drawImage(st.spr,pr.x-g/2,pr.y-g/2,g,g)}
    }
    c.globalAlpha=1;
    for(let i=st.pulses.length-1;i>=0;i--){
      const q=st.pulses[i];q.p+=dt*q.sp;
      if(q.p>=1){const to=q.dir===1?q.e.b:q.e.a;st.pulses.splice(i,1);this.fireNode(S,to,q.e);continue}
      const a=st.proj[q.dir===1?q.e.a:q.e.b],b=st.proj[q.dir===1?q.e.b:q.e.a],x=lerp(a.x,b.x,q.p),y=lerp(a.y,b.y,q.p),g=14+8*((a.n+b.n)/2);
      c.globalAlpha=.9;c.drawImage(st.spr,x-g/2,y-g/2,g,g);
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    st.next-=dt;if(st.next<=0){st.next=rand(.5,1.4);this.fireNode(S,(Math.random()*st.nodes.length)|0,null)}
  },
  audio(b){
    b.send.gain.value=.7;
    const lp=b.filt('lowpass',2400,.5);lp.connect(b.out);
    const f0=110;
    for(let k=1;k<=12;k++){const o=b.osc('sine',f0*k*(1+(Math.random()-.5)*.002)),g=b.gain(.0);g.gain.value=.045/k;o.connect(g);g.connect(lp);b.lfo(.02+Math.random()*.1,.04/k,g.gain)}
    const sub=b.osc('sine',55),sg=b.gain(.08);sub.connect(sg);sg.connect(b.out);b.lfo(.12,.04,sg.gain);
    const air=b.fn('pink','bandpass',1400,3,.03);b.lfo(.05,700,air.f.frequency);
    const sc=[220,261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880];
    b.on.ping=({nx=.5,near=.5}={})=>{
      const f=sc[clamp(Math.floor(nx*sc.length),0,sc.length-1)];
      b.tone(f,{v:.03+.04*near,a:.012,d:2.4,pan:(nx*2-1)*.75});b.tone(f*2.003,{v:.012,a:.012,d:1.2,pan:(nx*2-1)*.75});
    };
  }
});

/* =========================================================================
   APP — canvas loop, UI, theming, persistence, public API
   ========================================================================= */
const $=s=>document.querySelector(s);
const cv=$('#stage'),cx2=cv.getContext('2d',{alpha:false});
const mq=matchMedia('(prefers-color-scheme: dark)');
const S={ctx:cx2,w:0,h:0,dpr:1,t:0,dark:true,pal:null,mx:.5,my:.5,sx:.5,sy:.5,lv:0,speed:1,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
if(S.reduced)S.speed=.55;
let quality=Math.min(window.devicePixelRatio||1,2),cur=0,scene=SCENES[0],mode='auto',swT=0,journey=false,jT=0,sleepMin=0,sleepT=0,started=false,idleT=0;
const SKEY='cos-ambient-v1';
function load(){try{return JSON.parse(localStorage.getItem(SKEY)||'{}')}catch(e){return{}}}
function save(){try{localStorage.setItem(SKEY,JSON.stringify({scene:scene.id,mode,vol:AE.vol}))}catch(e){}}

const IC={
  sound:'<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>',
  mute:'<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  auto:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  loop:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';

/* ---- build UI ---- */
const ctrl=$('#ctrl'),dock=$('#dock');
ctrl.innerHTML=
 '<button class="btn" id="bSound" aria-label="Toggle sound"></button>'+
 '<div class="vol hide-sm"><input type="range" id="rVol" min="0" max="100" value="60" aria-label="Volume"></div>'+
 '<button class="btn" id="bTheme" aria-label="Theme"></button>'+
 '<button class="btn hide-sm" id="bJourney" aria-label="Journey mode">'+svg('loop')+'</button>'+
 '<button class="btn hide-sm" id="bSleep" aria-label="Sleep timer">'+svg('timer')+'</button>'+
 '<button class="btn hide-sm" id="bFull" aria-label="Fullscreen">'+svg('expand')+'</button>'+
 '<button class="btn" id="bHide" aria-label="Hide interface">'+svg('eye')+'</button>';
const KEYS=['1','2','3','4','5','6','7','8','9','0','−'];
SCENES.forEach((s,i)=>{const b=document.createElement('button');b.className='chip';b.dataset.i=i;b.setAttribute('aria-label',s.name);b.innerHTML='<span class="sw">'+KEYS[i]+'</span><span class="nm">'+s.name+'</span>';b.onclick=()=>go(i);dock.appendChild(b)});

let toastT=0;
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),1800)}

function syncUI(){
  $('#bSound').innerHTML=svg(AE.ready&&!AE.muted?'sound':'mute');$('#bSound').classList.toggle('on',AE.ready&&!AE.muted);
  $('#bTheme').innerHTML=svg(mode==='auto'?'auto':mode==='light'?'sun':'moon');
  $('#bJourney').classList.toggle('on',journey);
  const bs=$('#bSleep');bs.classList.toggle('on',sleepMin>0);bs.innerHTML=svg('timer')+(sleepMin?'<span class="badge">'+sleepMin+'</span>':'');
  const r=$('#rVol');r.value=Math.round(AE.vol*100);r.style.setProperty('--p',r.value+'%');
  dock.querySelectorAll('.chip').forEach((el,i)=>{el.classList.toggle('act',i===cur);const p=SCENES[i].pal[S.dark?'dark':'light'];el.querySelector('.sw').style.background='linear-gradient(135deg,'+(p.t||p.stops&&p.stops[1]||'#222')+','+(p.b||p.stops&&p.stops[3]||'#555')+')'});
  const ca=dock.querySelector('.chip.act');if(ca&&ca.scrollIntoView)try{ca.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}catch(e){}
  $('#nowK').textContent=String(cur+1).padStart(2,'0')+' / '+SCENES.length;$('#nowH').textContent=scene.name;$('#nowP').textContent=scene.tag;
}

/* ---- sizing & theme ---- */
function bind(){S.pal=scene.pal[S.dark?'dark':'light'];scene.init(S)}
function resize(){
  S.w=innerWidth;S.h=innerHeight;S.dpr=quality;
  cv.width=Math.round(S.w*quality);cv.height=Math.round(S.h*quality);cx2.setTransform(quality,0,0,quality,0,0);
  bind();
}
let rzT=0;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(resize,120)});
function applyTheme(init){
  const d=mode==='dark'||(mode==='auto'&&mq.matches);S.dark=d;
  document.documentElement.dataset.theme=d?'dark':'light';
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#05060d':'#f4f6ff';
  if(!init){bind();syncUI()}
}
mq.addEventListener&&mq.addEventListener('change',()=>{if(mode==='auto')applyTheme(false)});
function cycleTheme(){mode=mode==='auto'?'light':mode==='light'?'dark':'auto';applyTheme(false);toast('Theme: '+(mode==='auto'?'Auto ('+(S.dark?'dark':'light')+')':mode));save()}

/* ---- scenes ---- */
function go(i,force){
  i=((i%SCENES.length)+SCENES.length)%SCENES.length;
  if(i===cur&&!force)return;
  const veil=$('#veil');veil.style.opacity=1;clearTimeout(swT);
  swT=setTimeout(()=>{
    cur=i;scene=SCENES[i];bind();S.t=0;
    if(AE.ready)AE.play(scene.audio);
    syncUI();save();
    requestAnimationFrame(()=>{veil.style.opacity=0});
  },force?0:540);
}

/* ---- audio controls ---- */
function startAudio(){
  if(!AE.ready&&!AE.init()){toast('Audio is not supported in this browser');return false}
  AE.muted=false;AE.ctx.resume&&AE.ctx.resume();AE.setVol();
  if(!AE.cur)AE.play(scene.audio);
  return true;
}
function toggleSound(){
  if(!AE.ready){startAudio();syncUI();toast('Sound on');return}
  AE.muted=!AE.muted;AE.setVol();if(!AE.muted&&AE.ctx.state!=='running')AE.ctx.resume();
  syncUI();toast(AE.muted?'Sound off':'Sound on');
}
function setSleep(){
  const opts=[0,15,30,60];sleepMin=opts[(opts.indexOf(sleepMin)+1)%opts.length];
  clearTimeout(sleepT);
  if(sleepMin){
    if(!AE.ready||AE.muted)startAudio();
    sleepT=setTimeout(()=>{
      if(!AE.ready)return;const t=AE.ctx.currentTime;AE.master.gain.cancelScheduledValues(t);AE.master.gain.setValueAtTime(AE.master.gain.value,t);AE.master.gain.linearRampToValueAtTime(0,t+25);
      setTimeout(()=>{AE.muted=true;sleepMin=0;syncUI()},26000);
    },sleepMin*60000);
    toast('Sleep timer: fades out in '+sleepMin+' min');
  }else toast('Sleep timer off');
  syncUI();
}
function toggleJourney(){
  journey=!journey;clearInterval(jT);
  if(journey)jT=setInterval(()=>go(cur+1),80000);
  toast(journey?'Journey mode: scenes change every 80s':'Journey mode off');syncUI();
}
function toggleFull(){
  try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}catch(e){}
}
function toggleHide(){document.body.classList.toggle('hide');if(document.body.classList.contains('hide'))toast('Interface hidden — press H to show')}

$('#bSound').onclick=toggleSound;
$('#bTheme').onclick=cycleTheme;
$('#bJourney').onclick=toggleJourney;
$('#bSleep').onclick=setSleep;
$('#bFull').onclick=toggleFull;
$('#bHide').onclick=toggleHide;
$('#rVol').oninput=e=>{AE.vol=e.target.value/100;e.target.style.setProperty('--p',e.target.value+'%');AE.setVol();save()};

/* ---- input ---- */
function poke(){document.body.classList.remove('idle');clearTimeout(idleT);if(started)idleT=setTimeout(()=>document.body.classList.add('idle'),5500)}
addEventListener('pointermove',e=>{S.mx=e.clientX/innerWidth;S.my=e.clientY/innerHeight;poke()},{passive:true});
addEventListener('touchstart',poke,{passive:true});
cv.addEventListener('pointerdown',e=>{if(scene.click)scene.click(S,e.clientX,e.clientY);poke()});
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key;poke();
  if(k>='1'&&k<='9')go(+k-1);
  else if(k==='0')go(9);
  else if(k==='-'||k==='_'||k==='−')go(10);
  else if(k==='ArrowRight'||k==='ArrowDown'||k==='n')go(cur+1);
  else if(k==='ArrowLeft'||k==='ArrowUp'||k==='p')go(cur-1);
  else if(k==='m'||k==='M')toggleSound();
  else if(k==='t'||k==='T')cycleTheme();
  else if(k==='f'||k==='F')toggleFull();
  else if(k==='h'||k==='H')toggleHide();
  else if(k==='j'||k==='J')toggleJourney();
  else if(k==='s'||k==='S')setSleep();
  else if(k==='+'||k==='=')bumpVol(.08);
  else if(k==='[')bumpVol(-.08);
});
function bumpVol(d){AE.vol=clamp(AE.vol+d,0,1);AE.setVol();syncUI();save()}

/* ---- main loop ---- */
let last=performance.now(),slow=0,fcount=0;
function frame(now){
  requestAnimationFrame(frame);
  let dt=(now-last)/1000;last=now;if(dt>.1)dt=.1;if(dt<=0)return;
  S.t+=dt*S.speed;
  const k=1-Math.exp(-dt*3);S.sx+=(S.mx-S.sx)*k;S.sy+=(S.my-S.sy)*k;
  if(++fcount%3===0){S.lv+=(AE.level()-S.lv)*.25}
  try{scene.draw(S,S.t,dt*S.speed)}catch(e){console.error(e);if(!frame.warned){frame.warned=1;toast('Render error in '+scene.name)}}
  if(dt>.034){slow++;if(slow>150&&quality>1){quality=1;slow=0;resize()}}else slow=Math.max(0,slow-1);
}

/* ---- public API / embedding ---- */
const api={
  scenes:SCENES.map(s=>({id:s.id,name:s.name})),
  setScene(id){const i=typeof id==='number'?id:SCENES.findIndex(s=>s.id===id);if(i>=0)go(i)},
  setTheme(m){if(['auto','light','dark'].includes(m)){mode=m;applyTheme(false);save()}},
  setVolume(v){AE.vol=clamp(v,0,1);AE.setVol();syncUI();save()},
  mute(){if(AE.ready){AE.muted=true;AE.setVol();syncUI()}},
  unmute(){startAudio();syncUI()},
  get scene(){return scene.id}
};
window.ConsciousAmbient=api;
addEventListener('message',e=>{
  const d=e.data;if(!d||d.type!=='conscious-ambient')return;
  if(d.scene!=null)api.setScene(d.scene);if(d.theme)api.setTheme(d.theme);
  if(d.volume!=null)api.setVolume(d.volume);if(d.mute===true)api.mute();if(d.mute===false)api.unmute();
});

/* ---- boot ---- */
const saved=load();
if(typeof saved.vol==='number')AE.vol=clamp(saved.vol,0,1);
if(['auto','light','dark'].includes(saved.mode))mode=saved.mode;
const qp=new URLSearchParams(location.search);
if(['auto','light','dark'].includes(qp.get('theme')))mode=qp.get('theme');
let startIdx=SCENES.findIndex(s=>s.id===(location.hash.slice(1)||saved.scene));if(startIdx<0)startIdx=0;
cur=startIdx;scene=SCENES[cur];
applyTheme(true);resize();syncUI();
requestAnimationFrame(t=>{last=t;frame(t)});
if(qp.get('ui')==='0')document.body.classList.add('noui');

function enter(withSound){
  const i=$('#intro');i.classList.add('gone');started=true;poke();
  if(withSound)startAudio();
  syncUI();
  if(withSound)toast('Press H to hide the interface · T for theme');
}
$('#enterSound').onclick=()=>enter(true);
$('#enterSilent').onclick=()=>enter(false);
if(qp.get('autostart')==='1'){$('#intro').classList.add('gone');started=true}
})();

/* ---- session-shell bridge ---------------------------------------------- */
(function(){
  'use strict';
  var api = window.ConsciousAmbient;
  if(!api) return;
  // The engine already handles scene/theme/volume/mute messages itself.
  // This bridge adds the one thing a host shell needs: a readiness signal.
  function announce(){
    try{
      if(window.parent && window.parent !== window){
        window.parent.postMessage(
          { type:'conscious-ambient:ready', scene: api.scene },
          '*'
        );
      }
    }catch(e){}
  }
  setTimeout(announce, 300);
  setTimeout(announce, 1200);
})();
