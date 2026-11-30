/* ================= AUDIO: procedural, no files ================= */
const MIDI=n=>440*Math.pow(2,(n-69)/12);
const AU={ctx:null,master:null,mus:null,fx:null,amb:null,last:{},
 init(){if(this.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(c.destination);
  this.master=c.createGain();this.master.connect(comp);this.mus=c.createGain();this.mus.connect(this.master);this.fx=c.createGain();this.fx.connect(this.master);
  const len=c.sampleRate*2,nb=c.createBuffer(1,len,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noiseBuf=nb;
  // a hall for the big moments
  const rv=this.rev=c.createConvolver(),rl=Math.floor(c.sampleRate*2.6),ir=c.createBuffer(2,rl,c.sampleRate);
  for(let ch=0;ch<2;ch++){const x=ir.getChannelData(ch);for(let i=0;i<rl;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/rl,3.2)}
  rv.buffer=ir;const wet=c.createGain();wet.gain.value=0.9;rv.connect(wet);wet.connect(this.fx);
  this.vol();this.ambient()},
 // layered voices for the big moments; bus(k) sets the loudness of the sound being built
 bus(k){const g=this.ctx.createGain();g.gain.value=k;g.connect(this.fx);this.b={g,k}},
 out(node,rev){const c=this.ctx;node.connect(this.b.g);if(rev){const s=c.createGain();s.gain.value=rev*this.b.k;node.connect(s);s.connect(this.rev)}},
 voice({f,to,gl,type='sawtooth',dur=1,at=0,a=0.02,g=0.05,det=[-7,7],lp=[600,3000],lpT,q=0.7,rev=0.4}){const c=this.ctx;
  const t=c.currentTime+at,flt=c.createBiquadFilter();flt.type='lowpass';flt.Q.value=q;flt.frequency.setValueAtTime(lp[0],t);flt.frequency.exponentialRampToValueAtTime(lp[1],t+(lpT||Math.max(0.05,dur*0.6)));
  const gg=c.createGain();gg.gain.setValueAtTime(0.0001,t);gg.gain.linearRampToValueAtTime(g,t+a);gg.gain.exponentialRampToValueAtTime(0.0001,t+dur);flt.connect(gg);this.out(gg,rev);
  for(const d of det){const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+(gl||dur*0.8));o.detune.value=d;o.connect(flt);o.start(t);o.stop(t+dur+0.1)}},
 bell(f,dur=1.6,at=0,g=0.05,rev=0.6,ratio=3.5){const c=this.ctx,t=c.currentTime+at;const car=c.createOscillator(),mod=c.createOscillator(),mg=c.createGain(),gg=c.createGain();
  car.frequency.value=f;mod.frequency.value=f*ratio;mg.gain.setValueAtTime(f*2.2,t);mg.gain.exponentialRampToValueAtTime(f*0.05,t+dur*0.7);mod.connect(mg);mg.connect(car.frequency);
  gg.gain.setValueAtTime(0.0001,t);gg.gain.exponentialRampToValueAtTime(g,t+0.006);gg.gain.exponentialRampToValueAtTime(0.0001,t+dur);car.connect(gg);this.out(gg,rev);
  car.start(t);mod.start(t);car.stop(t+dur+0.1);mod.stop(t+dur+0.1)},
 boom(at=0,g=0.4,f0=90,f1=34,dur=1.2,rev=0.3){const c=this.ctx,t=c.currentTime+at;const o=c.createOscillator(),gg=c.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*0.7);
  gg.gain.setValueAtTime(0.0001,t);gg.gain.exponentialRampToValueAtTime(g,t+0.01);gg.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(gg);this.out(gg,rev);o.start(t);o.stop(t+dur+0.1);
  this.whoosh(at,0.35,g*0.35,400,90,'lowpass',0.7,rev)},
 whoosh(at,dur,g,f0,f1,type='bandpass',q=1.2,rev=0.5){const c=this.ctx,t=c.currentTime+at;const n=c.createBufferSource();n.buffer=this.noiseBuf;const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  const gg=c.createGain();gg.gain.setValueAtTime(0.0001,t);gg.gain.linearRampToValueAtTime(g,t+dur*0.4);gg.gain.exponentialRampToValueAtTime(0.0001,t+dur);n.connect(f);f.connect(gg);this.out(gg,rev);n.start(t,Math.random());n.stop(t+dur+0.1)},
 horn(n,at,dur){for(const[m,g]of[[0,0.07],[12,0.028]])this.voice({f:MIDI(n+m)*0.92,to:MIDI(n+m),gl:0.18,dur,at,a:0.22,g,det:[-9,0,9],lp:[260,1300],lpT:0.35,q:2.2,rev:0.5})},
 resume(){this.init();if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
 vol(){if(!this.ctx)return;const t=this.ctx.currentTime;this.master.gain.setTargetAtTime(SET.master,t,0.05);this.mus.gain.setTargetAtTime(SET.music*0.55,t,0.3);this.fx.gain.setTargetAtTime(SET.sfx*0.7,t,0.05)},
 ambient(){const c=this.ctx,out=c.createGain();out.gain.value=0;out.connect(this.mus);out.gain.setTargetAtTime(1,c.currentTime,3);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.Q.value=0.7;lp.connect(out);
  const lfo=c.createOscillator();lfo.frequency.value=0.05;const lg=c.createGain();lg.gain.value=160;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
  for(const[f,ty,g,det]of[[55,'sawtooth',0.05,-6],[55,'sawtooth',0.05,7],[82.4,'triangle',0.06,0],[110,'sine',0.035,3],[164.8,'sine',0.018,-4]]){const o=c.createOscillator();o.type=ty;o.frequency.value=f;o.detune.value=det;const gg=c.createGain();gg.gain.value=g;o.connect(gg);gg.connect(lp);o.start()}
  const n=c.createBufferSource();n.buffer=this.noiseBuf;n.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=2.5;const ng=c.createGain();ng.gain.value=0.012;n.connect(bp);bp.connect(ng);ng.connect(out);n.start();
  const l2=c.createOscillator();l2.frequency.value=0.07;const l2g=c.createGain();l2g.gain.value=500;l2.connect(l2g);l2g.connect(bp.frequency);l2.start();
  this.amb=out;
  // sparse data chirps, like a war room computer
  const chirp=()=>{if(SET.music>0&&document.visibilityState==='visible'){const f=1200+Math.random()*1800;this.tone(f,0.05,'sine',0.012,f*(Math.random()<.5?1.2:0.85),0,this.mus);if(Math.random()<0.5)this.tone(f*1.5,0.04,'sine',0.009,null,0.09,this.mus)}setTimeout(chirp,2500+Math.random()*6000)};setTimeout(chirp,4000)},
 tone(f,dur,type,g,to,delay,dest){const c=this.ctx;if(!c)return;const t=c.currentTime+(delay||0);const o=c.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);const gg=c.createGain();gg.gain.setValueAtTime(0.0001,t);gg.gain.exponentialRampToValueAtTime(g,t+0.008);gg.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(gg);gg.connect(dest||this.fx);o.start(t);o.stop(t+dur+0.05)},
 noise(dur,g,freq,type,delay,q){const c=this.ctx;if(!c)return;const t=c.currentTime+(delay||0);const n=c.createBufferSource();n.buffer=this.noiseBuf;const f=c.createBiquadFilter();f.type=type||'lowpass';f.frequency.setValueAtTime(freq||800,t);f.Q.value=q||0.8;const gg=c.createGain();gg.gain.setValueAtTime(0.0001,t);gg.gain.exponentialRampToValueAtTime(g,t+0.01);gg.gain.exponentialRampToValueAtTime(0.0001,t+dur);n.connect(f);f.connect(gg);gg.connect(this.fx);n.start(t,Math.random());n.stop(t+dur+0.05);return f},
 play(k){if(!this.ctx||SET.sfx<=0)return;const now=performance.now();if(this.last[k]&&now-this.last[k]<(k==='hover'?45:90))return;this.last[k]=now;
  switch(k){
   case'hover':this.tone(2400,0.025,'sine',0.018);break;
   case'click':this.tone(1100,0.05,'triangle',0.07);this.tone(1650,0.04,'sine',0.035,null,0.025);break;
   case'select':this.tone(700,0.07,'triangle',0.07,1050);this.tone(1400,0.05,'sine',0.03,null,0.05);break;
   case'target':this.tone(900,0.06,'square',0.025,1300);break;
   case'confirm':this.tone(660,0.09,'triangle',0.08);this.tone(990,0.12,'triangle',0.08,null,0.07);this.tone(1320,0.16,'sine',0.05,null,0.14);break;
   case'error':this.tone(180,0.16,'square',0.04,120);break;
   case'open':{const f=this.noise(0.22,0.05,400,'bandpass',0,3);if(f)f.frequency.exponentialRampToValueAtTime(3200,this.ctx.currentTime+0.2);this.tone(500,0.12,'sine',0.03,900);break}
   case'close':{const f=this.noise(0.18,0.04,2600,'bandpass',0,3);if(f)f.frequency.exponentialRampToValueAtTime(400,this.ctx.currentTime+0.16);break}
   case'build':this.tone(880,0.18,'sine',0.06);this.tone(1108,0.2,'sine',0.05,null,0.08);this.tone(1318,0.3,'sine',0.05,null,0.16);break;
   case'good':this.tone(784,0.14,'triangle',0.06);this.tone(1175,0.22,'triangle',0.06,null,0.1);break;
   case'card':this.tone(880,0.12,'square',0.035);this.tone(660,0.16,'square',0.035,null,0.16);break;
   case'alert':// war horn: two low brass calls over war drums
    this.bus(0.33);this.boom(0,0.5,75,36,1.1,0.4);this.boom(0.5,0.4,75,36,0.9,0.4);this.horn(38,0.05,1.5);this.boom(1.35,0.55,75,32,1.4,0.5);this.horn(45,1.35,2.3);break;
   case'bad':this.tone(392,0.2,'sawtooth',0.04,330);this.tone(294,0.3,'sawtooth',0.04,247,0.16);break;
   case'battle':this.noise(0.5,0.12,160,'lowpass');this.tone(70,0.45,'sine',0.14,40);this.noise(0.25,0.04,2400,'bandpass',0.05,1.5);break;
   case'capture':[523,659,784,1047].forEach((f,i)=>this.tone(f,0.22,'triangle',0.055,null,i*0.07));break;
   case'phase':// dark swell
    this.bus(0.4);this.boom(0,0.4,70,30,2,0.5);for(const n of[43,50,58])this.voice({f:MIDI(n),dur:3,a:0.8,g:0.035,lp:[160,1600],lpT:2,rev:0.6});this.whoosh(0.2,1.6,0.04,200,1800,'bandpass',1,0.6);break;
   case'throne':this.noise(1.2,0.16,120,'lowpass');this.tone(55,1.6,'sine',0.18,32);[392,330,262,196].forEach((f,i)=>this.tone(f,1.4,'sawtooth',0.035,f*0.94,0.25+i*0.22));break;
   case'victory':[392,494,587,784,988].forEach((f,i)=>this.tone(f,1.2,'triangle',0.06,null,i*0.12));break;
   case'defeat':// lament: a falling horn line over a darkening minor chord, ending on a low held note
    this.bus(0.35);for(const n of[50,53,57])this.voice({f:MIDI(n),type:'triangle',dur:4.2,a:0.8,g:0.03,lp:[900,200],lpT:4,rev:0.6});
    [62,60,58,57].forEach((n,i)=>this.voice({f:MIDI(n),dur:i<3?0.75:2.2,at:0.3+i*0.6,a:0.08,g:0.035,det:[-5,5],lp:[500,1300],lpT:0.3,q:1,rev:0.55}));
    this.boom(2.1,0.3,60,30,2,0.5);this.voice({f:MIDI(38),dur:2.8,at:2.1,a:0.4,g:0.05,lp:[400,120],lpT:2.6,rev:0.6});break;
   case'start':// signal: low fifth, rising air, three bells
    this.bus(0.75);for(const n of[50,57])this.voice({f:MIDI(n),type:'triangle',dur:2.8,a:0.5,g:0.05,lp:[300,1400],rev:0.6});this.whoosh(0,1.2,0.05,300,2400,'bandpass',1.5,0.6);[74,81,86].forEach((n,i)=>this.bell(MIDI(n),2,0.15+i*0.2,0.035,0.75));break}}};
