/* SELAH — gentle synth audio (no samples): soft plucks, bells, pentatonic sparkles, a warm night-garden ambience. Everything is consonant and quiet by design. */
window.AFX=(function(){
  let ac=null,master=null,nbuf=null,muted=false,pad=null,rev=null,ambOn=false,ambT=0;
  const P=[261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5,1567.98]; // C major pentatonic
  function ctx(){
    if(!ac){
      try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
      master=ac.createGain();master.gain.value=.8;
      const comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
      master.connect(comp);comp.connect(ac.destination);
      // soft room: filtered feedback delay
      rev=ac.createGain();rev.gain.value=.5;const dl=ac.createDelay(1.2);dl.delayTime.value=.19;const fb=ac.createGain();fb.gain.value=.36;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1900;
      rev.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(master);
      const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;nbuf=b;
    }
    if(ac.state==='suspended')ac.resume();
    return ac;
  }
  function env(g,t0,a,d,peak){g.gain.cancelScheduledValues(t0);g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(peak,t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+a+d)}
  function osc(type,f0,f1,t0,dur,vol,wet,a){
    const c=ctx();if(!c||muted)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,c.currentTime+t0);
    if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,c.currentTime+t0+dur);
    env(g,c.currentTime+t0,a||.008,dur,vol);o.connect(g);g.connect(master);if(wet){const w=c.createGain();w.gain.value=wet;g.connect(w);w.connect(rev)}
    o.start(c.currentTime+t0);o.stop(c.currentTime+t0+dur+.1);
  }
  function noise(t0,dur,f0,f1,vol,q,type){
    const c=ctx();if(!c||muted)return;const s=c.createBufferSource();s.buffer=nbuf;s.loop=true;const f=c.createBiquadFilter();f.type=type||'bandpass';f.Q.value=q||.8;
    f.frequency.setValueAtTime(f0,c.currentTime+t0);f.frequency.exponentialRampToValueAtTime(Math.max(60,f1),c.currentTime+t0+dur);
    const g=c.createGain();env(g,c.currentTime+t0,Math.min(.06,dur*.4),dur,vol);s.connect(f);f.connect(g);g.connect(master);s.start(c.currentTime+t0);s.stop(c.currentTime+t0+dur+.1);
  }
  // a soft pluck / music-box note
  function pluck(f,t0,vol,wet,dur){dur=dur||.9;osc('sine',f,f,t0,dur,vol,wet==null?.6:wet,.005);osc('triangle',f*2,f*2,t0,dur*.45,vol*.28,wet==null?.6:wet,.004)}
  const api={
    ctx,
    mute(v){muted=!!v;if(master)master.gain.value=muted?0:.8;if(muted){api.droneStop()}},
    tone(f,d,type,vol,when){osc('sine',f,f,when||0,Math.min(d,.5)+.15,Math.min(vol||.07,.07),.4)},
    ui(){pluck(784,0,.05,.25,.22)},
    miss(){osc('sine',392,330,0,.28,.05,.3);osc('sine',294,262,.12,.34,.04,.3)},
    tick(){osc('sine',1400,1100,0,.035,.02)},
    ping(){pluck(1318.5,0,.08,.8,1.2);pluck(1975.5,.04,.03,.8,.8)},
    whoosh(power){const p=Math.min(1.4,power||1);noise(0,.7+.3*p,500+300*p,200,.022*p,.35,'bandpass')},
    thud(power){const p=Math.min(1.4,power||1);osc('sine',150,86,0,.28,.09*p,.2)},
    chord(fs,dur,vol){fs.forEach((f,i)=>{osc('sine',f,f,i*.05,Math.min(dur,1.8),(vol||.05)*.9,.8,.18);osc('triangle',f*2,f*2,i*.05,Math.min(dur,1.8)*.5,(vol||.05)*.18,.8,.2)})},
    hit(tier){ // gentle ascending sparkles: the rarer, the more notes and the higher they reach
      const arp=(idx,gap,vol,tail)=>idx.forEach((k,i)=>pluck(P[k],i*gap,vol,.7,tail||1.1));
      if(tier===1){pluck(P[2],0,.06,.4,.5)}
      else if(tier===3){arp([2,4,5],.09,.06,.9)}
      else if(tier===6){arp([2,4,5,7,8],.085,.06,1.2);api.whoosh(.6)}
      else{arp([2,4,5,7,8,10,12],.085,.06,1.6);pluck(P[13],.75,.05,.9,2.2);api.whoosh(.8)}
    },
    heart(){osc('sine',110,80,0,.14,.04,.1)},
    splash(){noise(0,.5,2600,500,.06,.4,'bandpass')},
    win(){[0,2,4,5,7].forEach((k,i)=>pluck(P[k],i*.1,.06,.8,1.6));pluck(P[9],.55,.05,1,2)},
    step(){noise(0,.07,900+Math.random()*300,300,.018,.7,'lowpass')},
    // climbing music: a slow, fixed-key progression (C - Am - F - G) of soft pads with a sparse pentatonic melody. No pitch bends, no detune.
    droneStart(){
      const c=ctx();if(!c||muted||pad)return;
      const g=c.createGain();g.gain.value=.0001;g.gain.linearRampToValueAtTime(1,c.currentTime+3);
      const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=800;lp.Q.value=.3;lp.connect(g);g.connect(master);
      const w=c.createGain();w.gain.value=.5;lp.connect(w);w.connect(rev);
      const CH=[[130.81,196,261.63,329.63],[110,164.81,220,329.63],[87.31,174.61,261.63,349.23],[98,196,246.94,392]],MEL=[[4,5,7],[2,4,5],[4,5,9],[2,4,7]];
      const st={g,lp,alive:true,bar:0,tm:0,bright:0};pad=st;
      const bar=()=>{if(!st.alive||!ac)return;const k=st.bar++%4,t=c.currentTime,L=7.5;
        CH[k].forEach((f,i)=>{[1,2].forEach((m,mi)=>{const o=c.createOscillator(),og=c.createGain();o.type=mi?'sine':'triangle';o.frequency.value=f*m;
          const pk=(mi?.007:.016)*(i?1:1.3);og.gain.setValueAtTime(.0001,t);og.gain.linearRampToValueAtTime(pk,t+2.2);og.gain.setValueAtTime(pk,t+L-2.6);og.gain.linearRampToValueAtTime(.0001,t+L+1.2);
          o.connect(og);og.connect(lp);o.start(t);o.stop(t+L+1.4)})});
        // gentle melody, a few unhurried notes per bar; brighter (one more note) the higher you climb
        const notes=MEL[k].slice(0,2+(st.bright>.55?1:0));notes.forEach((n,i)=>{const when=1.1+i*2.1+Math.random()*.25;setTimeout(()=>{if(st.alive&&!muted)pluck(P[n]*(st.bright>.8?2:1),0,.028,.85,2.2)},when*1000)});
        st.tm=setTimeout(bar,L*1000)};
      bar();
    },
    droneSet(f){if(!pad||!ac)return;pad.bright=f;pad.lp.frequency.setTargetAtTime(800+1500*f,ac.currentTime,1.5)},
    droneStop(){if(!pad||!ac)return;const d=pad;pad=null;d.alive=false;clearTimeout(d.tm);d.g.gain.setTargetAtTime(.0001,ac.currentTime,.5);setTimeout(()=>{try{d.lp.disconnect()}catch(e){}},2500)},
    // a soft chime when you pass a new altitude band (consonant: pentatonic only)
    layer(L){const k=[[2,4,5],[4,5,7],[5,7,8],[7,8,10],[8,10,12]][Math.min(4,Math.max(0,L-1))];k.forEach((n,i)=>pluck(P[n],i*.14,.035,.9,1.6))},
    // sparse music-box notes for the open world
    amb(on){
      if(on===ambOn)return;ambOn=on;clearTimeout(ambT);if(!on)return;
      const seq=[4,2,5,4,7,5,4,2,0,2,4,2,5,7,9,7];let i=0;
      (function next(){if(!ambOn)return;if(!muted&&ac){const k=seq[i++%seq.length];pluck(P[k],0,.03,.9,1.8);if(Math.random()<.3)pluck(P[Math.max(0,k-5)],.02,.018,.9,2.2)}
        ambT=setTimeout(next,1900+Math.random()*2200)})();
    }
  };
  return api;
})();
