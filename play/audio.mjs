// Every sound starts as an oscillator. No downloaded music or samples.
export class Synth {
  constructor() { this.enabled=true; this.step=-1; }
  wake() {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        this.ctx=new AudioContext();
        this.master=this.ctx.createGain();
        this.master.gain.value=0.36;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state==='suspended') this.ctx.resume().catch(()=>{});
    } catch { this.enabled=false; }
  }
  toggle() {
    this.enabled=!this.enabled;
    if (this.enabled) this.wake();
    if (this.master) this.master.gain.setTargetAtTime(this.enabled?0.36:0,this.ctx.currentTime,0.01);
  }
  note(hz,length,vol=0.2,type='sine',end=hz,delay=0) {
    if (!this.enabled || !this.master) return;
    const c=this.ctx, t=c.currentTime+delay, o=c.createOscillator(), g=c.createGain();
    o.type=type; o.frequency.setValueAtTime(hz,t);
    o.frequency.exponentialRampToValueAtTime(end,t+length);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(vol,t+0.008);
    g.gain.exponentialRampToValueAtTime(0.0001,t+length);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t+length+0.02);
  }
  chime(end=false) {
    [293.66,440,587.33,880].forEach((v,i)=>this.note(v,end?0.85:0.35,0.26,'triangle',v,i*(end?0.14:0.068)));
  }
  strike(hit,chain) {
    if (!hit) return;
    if (hit.kind==='fault') { this.note(168,0.22,0.27,'sawtooth',44);return; }
    const f=[440,554.37,659.26][hit.lane]*(chain>=9?1.5:1);
    this.note(f*0.7,0.09,0.22,'triangle',f);
    this.note(f,0.32,0.34,'sine',f,0.018);
    if (hit.kind==='perfect') this.note(f*2,0.26,0.15,'sine',f*2,0.05);
    if (chain===9) this.chime();
  }
  beat(ms,boost) {
    const tick=Math.floor(ms/125);
    if (tick===this.step) return;
    this.step=tick;
    const bass=[73.42,73.42,65.41,82.41,98,98,110,123.47][Math.floor(tick/8)%8];
    if (tick%4===0) this.note(158,0.24,0.5,'sine',40);
    if (tick%4===1) this.note(bass,0.34,0.27,'triangle',bass);
    if (tick%4===2) this.note(5000,0.052,0.028,'square',2700);
    if (boost && tick%2) this.note(bass*[4,6,8,12][(tick>>1)%4],0.13,0.08,'sine');
  }
}
