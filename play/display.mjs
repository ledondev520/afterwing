import {lengthLabel, statsLabel} from './format.mjs';
import {paint, sky, falcon, ink, white, cyan, lime, pink, blue} from './art.mjs';
import {phase, phases, clamp, travel, accuracy, LENGTH, WINDOW} from './race.mjs';

export function display(canvas) {
  const c=canvas.getContext('2d',{alpha:false});
  const {poly,line,rectangle,grad,group,disk,arc,panel,emblem,label,eyebrow,logo}=paint(c);
  let w,h,small,bg,t,buttons,unit;
  const shade='#041635eb',dim='#aecdf3',border='#a8e6ff73';
  const mid=()=>w/2;
  let xOrigin=0,yOrigin=0;
  function resize(width,height) {
    small=width/height<1.03;
    w=small?780:1600;
    h=small?Math.round(clamp(height/width*w,1280,1720)):900;
    const dpr=Math.min(devicePixelRatio||1,2,2260/Math.max(width,height));
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    unit=Math.min(canvas.width/w,canvas.height/h);
    xOrigin=(canvas.width-unit*w)/2;
    yOrigin=(canvas.height-unit*h)/2;
    c.setTransform(unit,0,0,unit,xOrigin,yOrigin);
    rectangle('#031334',-w,-h,w*3,h*3);
    bg=document.createElement('canvas');
    bg.width=Math.ceil(unit*w); bg.height=Math.ceil(unit*h);
    const b=bg.getContext('2d');
    b.scale(unit,unit);sky(b,w,h);
  }

  function action(id,name,x,y,width,height) {
    buttons.push({id,name,x:(xOrigin+x*unit)*100/canvas.width,y:(yOrigin+y*unit)*100/canvas.height,
      w:width*unit*100/canvas.width,h:height*unit*100/canvas.height});
  }
  function button(id,name,x,y,width,height,accent=false,caption='') {
    const fg=accent?ink:white;
    panel(accent?lime:shade,x,y,width,height,accent?'':border,18);
    if(accent) {
      const my=y+height/2;
      poly(ink,x+35,my-15,x+57,my,x+35,my+15);
      label(name,x+78,my+1,small?37:32,fg,'left',900,width-(caption?198:107));
      if(caption) {
        panel('#1526331c',x+width-111,my-21,89,42,'',8);
        eyebrow(caption,x+width-66,my,15,ink,'center',75);
      }
    } else label(name,x+width/2,y+height/2+1,small?28:23,fg,'center',700,width-28);
    action(id,name,x,y,width,height);
  }
  function icon(id,name,x,y,state) {
    const size=small?90:62;
    panel('#031d4ace',x,y,size,size,border,12);
    group(x+size/2,y+size/2,small?1.22:1,()=>{
      const a=state?cyan:white;
      if(id==='sound') {
        poly(a,-15,-5,-8,-5,1,-14,1,14,-8,5,-15,5);
        if(state){arc(a,3,0,0,9,-1,1);arc(a,3,0,0,16,-1,1);}
        else {line(white,3,6,-6,17,6);line(white,3,6,6,17,-6);}
      } else if(id==='full') {
        for(const i of [-1,1]) for(const j of [-1,1]) line(a,3,5*i,13*j,13*i,13*j,13*i,5*j);
      } else if(id==='motion') {
        line(a,3,-15,3,-8,3,-3,-9,4,10,9,-3,16,-3);
        if(state) line(pink,3,-14,15,14,-15);
      } else if (id==='pause') {
        rectangle(a,-10,-12,7,24);rectangle(a,3,-12,7,24);
      } else if(id==='info') {
        arc(a,2.6,0,0,15);disk(a,0,-7,2);line(a,3,0,-2,0,9);
      } else {line(a,3,-10,-10,10,10);line(a,3,-10,10,10,-10);}
    });
    action(id,name,x,y,size,size);
  }
  function mast(v) {
    const x=small?32:72, y=small?79:64;
    emblem(x+32,y-4,70);
    logo('AFTERWING',x+83,y-13,small?178:190,28,white);
    if(!small){
      line(border,2,x+303,y-13,x+303,y+13);
      eyebrow(v.screen==='board'?'SPECTATOR DISPLAY':'BOOTH ARCADE',x+332,y,16,dim);
    }
    let right=w-(small?125:132);
    const add=(...a)=>{ icon(a[0],a[1],right,small?34:33,a[2]);right-=small?105:77; };
    if (v.screen!=='home') add('close',v.spectating?'Play here':'Back to start');
    if (document.fullscreenEnabled) add('full','Full screen',document.fullscreenElement);
    add('motion',v.reduced?'Enable motion':'Reduce motion',v.reduced);
    if(!v.spectating) add('sound',v.sound?'Mute sound':'Enable sound',v.sound);
    if(v.screen==='home') add('info','How to play and build notes');
  }

  function skyFrame(v) {
    c.drawImage(bg,0,0,w,h);
    for(let i=0;i<12;i++) {
      const x=((i*431+t*(130+i*8))%(w+700))-550, y=80+(i*107)%Math.round(h*.89);
      poly(i%4?'#f3ffff5c':'#d8ffffc9',x,y,x+342,y-100,x+52,y-12);
    }
    if(v.screen==='home') {
      rectangle(grad(0,0,0,h,'#02173bc9','#02173b00','#02173b00','#0313349f'),0,0,w,h);
      if(!small) rectangle(grad(0,0,960,0,'#02113bfa','#032361b0','#09297800'),0,0,w,h);
      else rectangle(grad(0,h*.27,0,h,'#02173b00','#031954a1','#011234'),0,h*.27,w,h*.73);
    } else if (v.screen!=='play') {
      if(!small && (v.screen==='info'||v.screen==='results')) {
        const q=t*.67;
        falcon(c,700+Math.cos(q)*332,368+Math.sin(q*1.24)*198,.97,Math.sin(q*.89)*.15);
      }
      rectangle('#021740ae',0,0,w,h);
    }
    else rectangle(grad(0,0,0,h,'#010b30e0','#0843a057','#091b6180','#041b4e82'),0,0,w,h);
  }
  function shortcut(x,y,symbol,color,txt) {
    panel('#051632cd',x,y-25,53,50,color,10);
    if(symbol==='wing') emblem(x+26,y-2,40,color);
    else {line(color,6,x+16,y-10,x+36,y+10);line(color,6,x+16,y+10,x+36,y-10);}
    label(txt,x+71,y+1,small?30:26,white,'left',700);
  }
  function home(v) {
    const x=small?57:93, y=small?Math.min(h*.356,h-980):185;
    const drift=Math.sin(t*1.9)*9;
    if(small) {
      const k=Math.min(.78,(y-171)/426);
      falcon(c,(w-k*880)/2,141+drift*.55,k,-.07);
    }
    else {
      for (let i=0;i<3;i++) {
        const xx=1046+i*189, yy=700-i*46+drift*.27;
        line('#b5ecffad',2,xx,yy,xx+400,yy-90);
        falcon(c,xx-60,yy-44,.115-i*.017,.11);
      }
      falcon(c,678,162+drift,.954+Math.sin(t)*.008,-.064+Math.sin(t*.7)*.015);
    }
    if(small) rectangle(grad(0,y-106,0,y+276,'#03124200','#041341bd','#04134100'),0,y-106,w,382);
    rectangle(lime,x,y-3,46,6);
    eyebrow('60 SECOND REACTION SPRINT',x+64,y,small?23:20,white);
    const size=small?Math.min(137,(h-960)*.36):125;
    for (const [s,dx,dy,span,col] of [['AFTER',24,39,small?size*4.22:512,white],['WING',0,51+size,small?size*3.75:455,cyan]]) {
      logo(s,x+dx+5,y+dy+9,span,size,'#052774');
      logo(s,x+dx,y+dy,span,size,col);
    }
    const bottom=small?h-584:550;
    shortcut(x,bottom+12,'wing',cyan,'Catch blue');
    shortcut(x+(small?344:277),bottom+12,'x','#ff7684','Skip red');
    label(small?'Tap the lane as a wing meets the pad.':'Tap a lane or press A  S  D as the wing meets the pad.',x,bottom+74,small?31:23,white,'left',500,small?670:614);
    const by=small?h-414:675;
    button('play','PLAY NOW',x,by,small?665:378,small?115:90,true,small?'60 SEC':'ENTER');
    button('board','Leaderboard',small?x:x+402,small?by+141:by,small?665:206,small?100:90);
    const b=h-(small?94:64), record=v.rows[0];
    line(border,1,x,b-(small?46:39),w-x,b-(small?46:39));
    disk(lime,x+7,b,6);
    eyebrow(v.saved?'LOCAL ARCADE':'SESSION ONLY',x+27,b,small?20:17,dim);
    if (!small) eyebrow('COURSE  /  '+v.day.slice(4,6)+' • '+v.day.slice(6),w/2,b,17,dim,'center');
    eyebrow(record?'TODAY’S BEST   '+lengthLabel(record.score):'SET THE FIRST SCORE',w-x,b,small?20:18,record?lime:white,'right',small?350:500);
    mast(v);
  }

  function glyph(x,y,k,bad,live) {
    group(x,y,k,()=>{
      const fg=bad?'#ff6370':cyan, bg=bad?'#9c1139':'#0055bd';
      if (live) {
        disk(bad?'#ff3e5c50':'#09fbff48',0,0,104);
        arc(white,3,0,0,94);
      }
      if(bad) {
        poly('#570e34',0,-75,76,0,0,75,-76,0);
        poly(fg,0,-69,69,0,0,69,-69,0);
        poly(bg,0,-58,58,0,0,58,-58,0);
        line(white,13,-23,-23,23,23);line(white,13,23,-23,-23,23);
      } else {
        poly(ink,-94,-36,-46,41,0,64,46,41,94,-36,51,-51,-51,-51);
        poly(fg,-89,-35,-41,36,0,59,41,36,89,-35,51,-46,-51,-46);
        poly(bg,-79,-31,-28,32,0,50,28,32,79,-31,41,-40,-41,-40);
        emblem(0,-6,121,white);
      }
    });
  }

  function field(v) {
    const r=v.run, boost=r.chain>=9, p=phase(r.ms);
    const accent=boost?lime:cyan;
    const center=mid(), top=small?329:214, bottom=small?h-328:662;
    const pitch=small?244:338, factor=small?.82:1;
    const yAt=u=>top+(bottom-top)*(.36*u+.64*u*u);
    const widthAt=u=>pitch*(.22+.78*u);
    const end=1.42;
    const view=(i,u)=>[center+i*widthAt(u),yAt(u)];
    for(let j=0;j<3;j++) {
      const i=j-1;
      poly(grad(0,top,0,h,'#233faf9c','#063287f5','#021439'),
        ...view(i-.48,0),...view(i+.48,0),...view(i+.48,end),...view(i-.48,end));
      for(const side of [-.5,.5]) line('#6befff76',2,...view(i+side,0),...view(i+side,end));
      for(let n=0;n<9;n++) {
        const u=((n/9+t*.39)%1)*1.32;
        line('#8ad9ff3f',1+u,...view(i-.43,u),...view(i+.43,u));
      }
      for(let q=0;q<5;q++) {
        const u=((q/5+t*.78)%1)*1.15;
        if (j!==1) line(accent,5*u+1,...view(i*1.57,u),...view(i*1.57,u+.07));
      }
    }
    // A moving vanishing gate anchors the flight path against the horizon.
    for(const i of [-1,1]) {
      line(white,4,center+i*129,top+24,center+i*101,top-28,center+i*56,top-28);
      line(accent,4,center+i*147,top+32,center+i*133,top+6);
    }
    for(let j=0;j<3;j++) {
      const x=center+(j-1)*pitch;
      const hot=r.ms-r.strikes[j]<112;
      const ready=r.notes.some(n=>n.lane===j&&!n.played&&Math.abs(n.at-r.ms)<=WINDOW);
      const color=hot?white:ready?accent:'#89beff';
      group(x,bottom,factor,()=>{
        disk(hot?'#2d92fe':ready?'#0753b8':'#07265f',0,0,95);
        arc(color,hot?11:4,0,0,95);
        arc('#82deff95',2,0,0,79);
        for(const side of [-1,1]){
          line(color,5,side*99,-35,side*115,-16,side*115,16,side*99,35);
          line(white,3,side*96,0,side*135,0);
        }
        disk(white,0,0,5);
      });
      const keyY=bottom+(small?148:132);
      panel(hot?white:'#072357',x-52,keyY-34,104,68,color,11);
      label('ASD'[j],x,keyY,39,hot?ink:white,'center',900);
      action('lane'+j,'Lane '+(j+1)+' • '+'ASD'[j],(w-3*pitch)/2+j*pitch,top+32,pitch,h-top-32);
    }
    for(let j=r.notes.length-1;j>=0;j--) {
      const n=r.notes[j],u=travel(n,r.ms);
      if(n.played||u<0||u>1.15) continue;
      // Brake after crossing so late notes never mask the key caps.
      const visual=u>1?1+(u-1)*.11:u;
      const x=center+(n.lane-1)*widthAt(visual),y=yAt(visual),k=factor*(.33+.67*Math.min(u,1));
      const color=n.trap?'#ff475927':'#23f7ff4f';
      const [px,py]=view(n.lane-1,clamp(u-.265));
      poly(grad(px,py,x,y,'#128dd900',color),px-13,py,px+13,py,x+61*k,y,x-61*k,y);
      glyph(x,y,k,n.trap,Math.abs(n.at-r.ms)<=WINDOW);
    }
    for(const e of r.feedback) {
      const age=(r.ms-e.ms)/520, x=center+(e.lane-1)*pitch;
      c.save();c.globalAlpha=clamp(1.5-1.6*age);
      const fail=e.kind==='fault'||e.kind==='miss';
      const col=fail?'#ff8b93':e.kind==='perfect'?lime:cyan;
      if(!v.reduced) {
        arc(col,4,x,bottom,(96+age*84)*factor);
        for(let j=0;j<14;j++) {
          const a=j*2.4, d=(110+(j%5)*15*age+age*98)*factor;
          const u=Math.cos(a),y=Math.sin(a);
          line(col,4,x+u*d,bottom+y*d,x+u*(d+16),bottom+y*(d+16));
        }
      }
      const tx=small?x:e.lane===2?w-191:191;
      const ty=small?bottom+78:bottom-150-(v.reduced?0:age*65);
      panel(ink,tx-pitch*.45,ty-24,pitch*.9,48,'',12);
      label(e.label,tx,ty,small?24:28,col,'center',900,pitch*.84); c.restore();
    }

    const head=small?218:135;
    panel('#041637ee',small?18:43,small?20:25,w-(small?36:86),head,border,23);
    const margin=small?42:84;
    eyebrow('SCORE',margin,small?61:65,small?23:17,dim);
    label(lengthLabel(r.score),margin,small?122:111,small?61:58,white,'left',900);
    const bx=small?357:428;
    eyebrow(boost?'TAILWIND  ×2':'CHAIN  /  ×2 AT 9',bx,small?61:65,small?20:17,accent);
    label(r.chain+'',bx,small?118:110,52,accent,'left',900);
    for(let n=0;n<9;n++) rectangle(n<r.chain?accent:'#26476e',bx+83+n*(small?18:22),small?110:100,small?13:16,20);
    const clockX=small?119:1237, clockY=small?194:93;
    label((Math.ceil((LENGTH-r.ms)/1000)+'').padStart(2,'0')+'s',clockX,clockY,small?40:55,
      r.ms>50000?lime:white,'center',900);
    const phaseX=small?434:905;
    eyebrow('0'+(p+1)+'   /   '+phases[p],phaseX,small?193:76,small?23:22,white,'center');
    if(!small) for(let i=0;i<3;i++) rectangle(i<=p?accent:'#3f659b',phaseX-126+i*86,111,80,6);
    icon('pause','Pause',small?w-131:w-149,small?48:62);
    rectangle('#284677',margin,head+(small?17:22),w-2*margin,5);
    rectangle(accent,margin,head+(small?17:22),(w-2*margin)*(1-r.ms/LENGTH),5);
    const target=v.rows[0]?.trace[Math.floor(r.ms/1000)];
    const delta=target===undefined?null:r.score-target;
    const footer=r.ms<4600?'CATCH BLUE WINGS  /  SKIP RED X':delta===null?
      'PERFECT  '+r.perfect+'   /   BEST CHAIN  '+r.best:
      (delta>=0?'+':'')+delta+'   VS   '+v.rows[0].tag+'   /   TODAY’S BEST';
    eyebrow(footer,center,h-(small?74:33),small?24:17,white,'center',w-60);
    if (r.ms<1050) {
      const y=(top+bottom)/2;
      label('GO!',center+4,y+6,120,ink,'center',900);
      label('GO!',center,y,120,lime,'center',900);
    }
  }
  // The recap scrolls actual signed hit offsets. The brief uses a worked example.
  function flightTape(values,x,y,width,demo=false) {
    const offsets=values.slice(-9);
    if(!offsets.length)return;
    panel('#031639ed',x,y,width,97,border,16);
    c.save();
    c.beginPath();c.rect(x+18,y+4,width-36,89);c.clip();
    const spacing=146, target=x+width*.39;
    const tick=t*1.44, index=Math.floor(tick), frac=tick-index;
    for(let m=-2;m<4;m++){
      const n=(m+index+offsets.length*3)%offsets.length;
      const bias=offsets[n];
      const px=target+(m-frac)*spacing;
      const gx=px+bias*.21;
      const on=Math.abs(px-target)<52;
      arc(on?lime:'#78baff',on?5:2,px,y+49,34);
      if(demo) {
        glyph(gx,y+49,.33,n===2,false);
      } else {
        disk(Math.abs(bias)<=72?lime:cyan,gx,y+49,11);
        label((bias>0?'+':'')+bias,gx,y+21,15,white,'center');
      }
    }
    line(white,3,target,y+4,target,y+93);
    c.restore();
    const note=demo?'EXAMPLE':'LAST '+offsets.length+' HITS';
    panel('#032862',x+width-203,y+6,198,85,'',15);
    eyebrow(note,x+width-105,y+31,16,cyan,'center');
    const i=Math.round(tick)%offsets.length;
    label(demo?(i===2?'SKIP':'CATCH'):statsLabel(offsets[i]),x+width-105,y+62,26,white,'center',900);
  }
  function results(v) {
    const r=v.run, a=v.advice, x=small?45:100, y=small?215:183;
    const cw=small?690:686;
    mast(v);
    eyebrow('FINISH   /   '+v.tag,x,y,small?26:21,lime);
    label(lengthLabel(r.score),x-4,y+110,small?167:161,white,'left',900);
    const place=v.place;
    const result=place===1?'NEW DAILY LEADER':place>0?'DAILY RANK   #'+place:'FLIGHT COMPLETE';
    eyebrow(result,x,y+215,25,cyan);
    const metrics=[['ACCURACY',accuracy(r)+'%'],['PERFECT',r.perfect],['BEST CHAIN',r.best]];
    metrics.forEach(([name,val],i)=>{
      const sx=x+i*226;
      line(border,2,sx,y+259,sx+200,y+259);
      eyebrow(name,sx,y+303,small?21:18,dim);
      label(val,sx,y+359,57,white,'left',900);
    });
    const u=small?45:827, b=small?668:198;
    panel(shade,u,b,cw,small?371:400,border,26);
    eyebrow('PIT COACH   /   ON DEVICE',u+36,b+53,20,cyan);
    label(a.id.toUpperCase(),u+36,b+118,53,white,'left',900,381);
    label(statsLabel(a.bias),u+cw-37,b+118,38,lime,'right',900);
    const left=u+45, span=cw-90, cy=b+210;
    rectangle('#193a72',left,cy-24,span,48);
    rectangle('#197b95',left+span*.34,cy-24,span*.32,48);
    for(let i=0;i<r.offsets.length;i++) {
      const offset=r.offsets[i], mark=left+(offset+225)/450*span;
      disk(Math.abs(offset)<=72?lime:white,mark,cy+(i%5-2)*7,4.5);
    }
    line(white,2,u+cw/2,cy-31,u+cw/2,cy+31);
    eyebrow('EARLY',left,cy+54,17,dim);
    eyebrow('HIT TIMING',u+cw/2,cy+54,17,dim,'center');
    eyebrow('LATE',left+span,cy+54,17,dim,'right');
    label(a.tip,u+36,b+327,small?30:27,white,'left',600,cw-73);
    const by=small?h-237:665;
    button('play','PLAY AGAIN',x,by,small?690:390,small?99:90,true,small?'':'ENTER');
    button('share',v.shared?'Card saved':'Share card',small?x:x+417,small?by+121:by,small?335:240,small?91:90);
    button('board','Leaderboard',small?400:x+682,small?by+121:by,small?335:242,small?91:90);
    const leftSec=Math.max(0,Math.ceil(v.remaining/1000));
    if (!small) {
      flightTape(r.offsets,774,781,742);
      eyebrow('RESET IN  '+leftSec+'s',w-106,by+45,19,dim,'right');
      eyebrow('CATCHES  '+r.offsets.length+'     /     MISSES  '+r.misses+'     /     FAULTS  '+r.faults,x,826,18,dim);
    } else if (by>1135) eyebrow('RESET IN  '+leftSec+'s',mid(),by-58,21,dim,'center');
  }
  function list(v) {
    mast(v);
    const x=small?45:88,y=small?209:189;
    eyebrow('TODAY   /   '+v.day.slice(4,6)+' • '+v.day.slice(6),x,y,22,cyan);
    label('LEADERBOARD',x-3,y+69,small?79:73,white,'left',900,small?687:610);
    const u=small?45:780,b=small?367:176,width=small?690:736;
    const rows=v.rows, live=v.live;
    if(!small) {
      falcon(c,x+23,305+Math.sin(t*2)*8,.584,-.05);
      if(live) {
        eyebrow('FLYING NOW   /   '+live.tag,x,615,21,lime);
        label(lengthLabel(live.score),x,679,80,white,'left',900);
        eyebrow(live.chain+' CHAIN   /   '+live.left+'s',x+310,680,21,cyan);
      } else {
        eyebrow(v.saved?'BEST ON THIS DEVICE':'TEMPORARY SCORES',x,615,20,dim);
        label(rows[0]?rows[0].tag+'     '+lengthLabel(rows[0].score):'TAKE THE LEAD',x,685,60,lime,'left',900,626);
      }
    }
    panel(shade,u,b,width,697,border,26);
    const row=(rank,tag,chain,score,yy,heading=false)=>{
      const accent=rank==='01'?lime:heading?dim:white;
      if(!heading && rank==='01') panel('#c4ef321e',u+10,yy-27,width-20,54,'',10);
      const size=heading?18:31;
      label(rank,u+39,yy,size,accent);
      label(tag,u+135,yy,size,accent);
      label(chain,u+width-271,yy,size,accent,'center');
      label(score,u+width-46,yy,size,accent,'right',heading?700:900);
    };
    row('#','PILOT','CHAIN','SCORE',b+48,true);
    line(border,1,u+34,b+82,u+width-34,b+82);
    if(!rows.length) {
      emblem(u+width/2,b+270,125);
      label('NO SCORES YET',u+width/2,b+389,44,white,'center',900);
      label('Complete a run to set the pace.',u+width/2,b+453,27,dim,'center',500);
    }
    rows.forEach((item,i)=>row(String(i+1).padStart(2,'0'),item.tag,item.best,lengthLabel(item.score),b+120+i*60));
    if (small && live) eyebrow(live.tag+'    '+lengthLabel(live.score)+'     '+live.left+'s',mid(),1116,30,lime,'center');
    const by=small?h-126:769;
    if(!v.spectating) {
      button('play','PLAY NOW',x,by,small?330:294,90,true);
      button('monitor','Second screen ↗',small?397:410,by,small?338:285,90);
    } else eyebrow(v.saved?'LIVE  •  LOCAL DISPLAY':'TEMPORARY SCORES',x,by+39,24,lime);
  }
  function info(v) {
    mast(v);
    const x=small?47:101,y=small?206:193, b=small?687:196, u=small?44:807;
    eyebrow('PILOT BRIEF',x,y,23,cyan);
    label('FLY A CLEAN LINE',x,y+80,64,white,'left',900,649);
    const lines=['Tap a lane or press A, S or D.','Catch a wing right over the circle.','Blue pays 100. Perfect pays 150.','Skip red Xs. A fault costs 75.','Chain nine catches for double points.'];
    lines.forEach((s,i)=>label(s,x,y+168+i*54,small?32:30,i===4?lime:white,'left',600,657));
    panel(shade,u,b,693,small?437:481,border,24);
    eyebrow('BUILD NOTES   /   JETBRAINS',u+37,b+49,20,cyan);
    label('JUNIE CLI',u+37,b+113,56,white,'left',900);
    label('play/coach.mjs',u+37,b+180,32,lime);
    label('Median timing + error rate',u+37,b+235,29,white);
    label('Nearest prototype → one practice tip',u+37,b+280,29,white,'left',600,603);
    line(border,1,u+36,b+322,u+648,b+322);
    label('6 coach tests passed',u+37,b+363,28,white);
    eyebrow('AIR LIMIT    0.24  →  0.25     /    SEE AI_SHOWCASE.MD',u+37,b+403,16,dim,'left',610);
    if(!small) {
      flightTape([0,0,0,0],x,615,653,true);
      eyebrow('M   SOUND    ESC   PAUSE    ← ↓ →   LANES',x,860,17,dim);
      eyebrow('COACH   /   JUNIE DRAFT   SHA256 941DD6125B7D',u,746,18,dim);
    }
    button('play','PLAY NOW',x,small?h-128:730,small?684:359,92,true,small?'60 SEC':'ENTER');
  }
  function pause(v) {
    rectangle('#020d33cc',0,0,w,h);
    const x=mid()-320,y=h/2-188;
    panel(shade,x-34,y-58,708,512,border,28);
    label('PAUSED',mid(),y+14,79,white,'center',900);
    eyebrow('AUTO RESET IN  '+Math.ceil(v.remaining/1000)+'s',mid(),y+101,22,dim,'center');
    button('resume','RESUME',x,y+171,640,100,true,'ESC');
    button('close','End run',x,y+293,640,94);
  }
  function draw(v,now) {
    buttons=[]; t=v.reduced?0:now/1000;
    c.save();
    c.beginPath();c.rect(0,0,w,h);c.clip();
    skyFrame(v);
    if(v.screen==='home')home(v);
    if(v.screen==='play'||v.screen==='pause') { field(v); if(v.screen==='pause'){buttons=[];pause(v);} }
    if(v.screen==='results')results(v);
    if(v.screen==='board')list(v);
    if(v.screen==='info')info(v);
    c.restore();return buttons;
  }
  return {draw,resize};
}

export function shareImage(v) {
  const canvas=document.createElement('canvas');
  canvas.width=1440;canvas.height=900;
  const c=canvas.getContext('2d'),{rectangle,grad,logo,label,eyebrow,line,emblem}=paint(c);
  sky(c,1440,900);
  rectangle(grad(0,0,0,840,'#031849d8','#03185260','#041339'),0,0,1440,900);
  falcon(c,613,138,.87,-.095);
  emblem(130,118,91);logo('AFTERWING',197,94,357,52,white);
  eyebrow('60 SECOND REACTION SPRINT',92,241,24,cyan);
  label(lengthLabel(v.run.score),78,378,183,white,'left',900);
  label(v.tag,96,518,66,lime,'left',900);
  line('#b1edff82',2,94,640,1343,640);
  [accuracy(v.run)+'%   ACCURACY',v.run.perfect+'   PERFECT',v.run.best+'   BEST CHAIN'].forEach((s,i)=>eyebrow(s,96+i*450,724,28,white));
  eyebrow('DAILY COURSE   /   '+v.day,96,817,23,'#bbd8ff');
  return canvas;
}
