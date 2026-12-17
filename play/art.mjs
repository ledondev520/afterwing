import {random} from './race.mjs';

export const ink='#041536', white='#f5fcff', cyan='#5bfaff', lime='#deff51', pink='#ff5362', blue='#0f58ed';
export function paint(c) {
  function path(a) {
    c.beginPath();
    for(let i=0;i<a.length;i+=2) c.lineTo(a[i],a[i+1]);
  }
  function poly(color,...a) { path(a); c.closePath(); c.fillStyle=color; c.fill(); }
  function line(color,width,...a) { path(a); c.strokeStyle=color; c.lineWidth=width; c.stroke(); }
  function rectangle(color,x,y,w,h) { c.fillStyle=color; c.fillRect(x,y,w,h); }
  function panel(fill,x,y,w,h,edge='',snip=16) {
    path([x+snip,y,x+w,y,x+w,y+h-snip,x+w-snip,y+h,x,y+h,x,y+snip]);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=2;c.strokeStyle=edge;c.stroke();}
  }
  function disk(color,x,y,r) { c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill(); }
  function arc(color,width,x,y,r,a=0,b=Math.PI*2) {
    c.beginPath(); c.arc(x,y,r,a,b); c.lineWidth=width; c.strokeStyle=color; c.stroke();
  }
  function grad(x,y,xx,yy,...colors) {
    const g=c.createLinearGradient(x,y,xx,yy);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function group(x,y,scale,fn,angle=0) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore();
  }
  function label(s,x,y,size,color=white,align='left',weight=800,limit=1800) {
    c.font=(weight===900?'italic ':'')+weight+' '+size+'px Arial, Helvetica, sans-serif';
    c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y,limit);
  }
  function eyebrow(s,x,y,size=18,color=cyan,align='left',limit=1800) {
    c.save();
    if ('letterSpacing' in c) c.letterSpacing=Math.round(size*.105)+'px';
    label(s.toUpperCase(),x,y,size,color,align,700,limit);c.restore();
  }
  function emblem(x,y,size,color=cyan) {
    group(x,y,size/100,()=>{
      poly(color,-50,-28,-12,-14,0,2,12,-14,50,-28,28,2,0,26,-28,2);
      poly(color,-27,11,0,33,27,11,0,44);
    });
  }
  // Hand-cut glyphs in a 72 x 100 grid. Counters use even-odd paths.
  const glyphs={
    A:['M0 100L18 14L31 0H72V100H47V77H29L25 100Z M34 56H47V22H41Z',78],
    F:['M0 100V0H68V22H26V41H60V63H26V100Z',72],
    T:['M0 0H76V23H51V100H25V23H0Z',81],
    E:['M0 0H68V22H26V39H60V60H26V78H68V100H0Z',74],
    R:['M0 100V0H57L72 14V50L58 63L74 100H45L32 66H26V100Z M26 22V45H43L46 42V25L43 22Z',81],
    W:['M0 0H26L31 62L44 0H66L77 62L84 0H110L92 100H62L55 55L44 100H14Z',115],
    I:['M0 0H26V100H0Z',33],
    N:['M0 100V0H25L50 53V0H74V100H49L24 48V100Z',81],
    G:['M16 0H74V23H31L26 28V73L31 78H48V64H37V44H74V100H16L0 83V17Z',79]
  };
  const letters={};
  function logo(s,x,y,w,h,color) {
    c.save();c.translate(x,y);
    const span=Array.from(s).reduce((n,k)=>n+glyphs[k][1],-5);
    c.transform(w/span,0,-h*.0023,h/100,h*.23,0);
    c.fillStyle=color;
    for(const k of s) {
      if(!letters[k]) letters[k]=new Path2D(glyphs[k][0]);
      c.fill(letters[k],'evenodd');c.translate(glyphs[k][1],0);
    }
    c.restore();
  }
  return {poly,line,rectangle,panel,disk,arc,grad,group,label,eyebrow,emblem,logo};
}

// Static layers are cached once per resize. The skyline is procedural and seeded.
export function sky(c,w,h) {
  const {rectangle,poly,line,grad,disk,arc,group}=paint(c);
  const rng=random(809);
  const sunX=w*.784, sunY=h*.344, r=Math.min(h*.235,w*.26);
  rectangle(grad(0,0,0,h,'#061e63','#1259e4','#40c9ff','#4377e9','#071b4f'),0,0,w,h);
  for(let i=0;i<145;i++) {
    const x=rng()*w,y=rng()*h*.5;
    disk('#ddffffa3',x,y,rng()*1.7);
    if (i%13===0) {line('#b7edff98',1,x-7,y,x+7,y);line('#defaffcc',1,x,y-7,x,y+7);}
  }
  const halo=c.createRadialGradient(sunX,sunY,0,sunX,sunY,r*2.2);
  halo.addColorStop(0,'#c4fbffca');halo.addColorStop(1,'#66dfff00');
  rectangle(halo,0,0,w,h);
  disk(grad(0,sunY-r,0,sunY+r,'#fffdea','#cefeff','#59dbff'),sunX,sunY,r);
  for (let i=0;i<4;i++) arc('#d0faff76',i===1?3:1,sunX,sunY,r+16+i*38,3.3+i*.22,6.9-i*.2);
  for(let i=1;i<=88;i++) {
    const a=i*Math.PI/44;
    const x=Math.sin(a), y=Math.cos(a);
    line('#ddffff90',2,sunX+x*(r+24),sunY+y*(r+24),sunX+x*(r+24+(i%4?4:14)),sunY+y*(r+24+(i%4?4:14)));
  }
  for(let i=0;i<42;i++){
    const x=rng()*w*1.3, y=rng()*h*.7, length=rng()*w*.5;
    poly(i%2?'#abf5ff26':'#f2ffff42', x,y,x-length,y+length*.37,x-length*.13,y+length*.045-3);
  }
  function clouds(y,shade,light,spread) {
    for(let i=0;i<21;i++) {
      const x=(i-1)*w/18;
      const k=spread*(.4+rng()*.6), yy=y+(rng()-.5)*100;
      group(x,yy,k,()=>{
        for(let j=0;j<11;j++){
          const px=rng()*220-110, py=Math.abs(px)*.28-rng()*14;
          const radius=rng()*33+14;
          disk(light,px,py-5,radius);
          disk(shade,px-4,py+4,radius+3);
        }
        poly(shade,-210,52,0,1,148,22,236,58,-127,72);
        poly(light,-125,37,90,23,51,33);
      });
    }
  }
  clouds(h*.504,'#80dcff','#e1fdff',1.5);
  clouds(h*.571,'#589ffc','#a4efff',1.8);
  for(let j=0;j<3;j++) {
    const floor=h*(.696+j*.086);
    const shade=['#2e77dc','#154db7','#092d79'][j];
    for(let x=-45;x<w+60;) {
      const width=12+rng()*(46+j*13), ht=(rng()**2*.21+.055)*h*(.35+Math.abs(x/w-.52)*1.65);
      const y=floor-ht;
      rectangle(shade,x,y,width,ht+100);
      poly('#67dcff6b',x,y,x+width*.25,y-10,x+width,y-10,x+width,y,x,y);
      rectangle('#0a266048',x,y,width*.22,ht+100);
      if (rng()>.65) line(shade,3,x+width*.7,y,x+width*.7,y-25-rng()*70);
      for(let u=10;u<ht;u+=10) if (rng()>.48) rectangle(rng()>.9?'#ceffff':'#78c6ff80',x+width*.34,y+u,rng()*width*.56,2);
      x+=width-1;
    }
  }
  for(const [x,y,k] of [[w*.07,h*.35,1],[w*.19,h*.47,.76],[w*.93,h*.32,1.25],[w*.82,h*.51,.74]]) {
    group(x,y,k,()=>{
      poly('#072a77',-39,520,-39,102,-14,66,-14,28,12,0,12,80,35,105,35,520);
      poly('#1158bd',-14,66,12,0,12,520,-14,520);
      poly('#3ae5ff',9,8,12,0,12,240,9,290);
      line('#1d7bd1',4,0,33,0,-45);disk(pink,0,-45,4);
      for(let i=0;i<11;i++) line('#65edff',2,-32,118+i*16,-20,108+i*16);
    });
  }
  clouds(h*.856,'#1c5bb8','#57c4ff',1.9);
  rectangle(grad(0,h*.6,0,h,'#03226500','#05183bfb'),0,h*.6,w,h*.4);
}

// Original folded-wing interceptor, drawn from cut planes of painted metal.
export function falcon(c,x,y,k,rotation=0) {
  const {poly:p,line:l,grad:g,group,disk,arc,emblem}=paint(c);
  group(x,y,k,()=>{
    const navy='#031743',dark='#092e80',mid='#196bc6',ice='#bdefff',snow='#f8ffff',hot='#ff7743';
    for(const [x,y] of [[486,179],[592,247],[608,273]]) {
      p(g(x,y,x+760,y-270,'#f1ffff','#7ef8ff99','#81eaff00'),x-70,y+53,x+980,y-381,x+570,y-136,x+30,y+68);
      l('#d7ffff',4,x,y+38,x+900,y-273);
      l(cyan,2,x,y+74,x+1000,y-288);
    }
    // Port wing, rudders, engine housings.
    p(navy,192,231,78,59,144,65,433,183,494,102,548,99,485,259,278,312);
    p(snow,218,222,63,45,157,66,427,176,390,203);
    p(ice,102,69,342,181,254,208);
    p(mid,122,80,255,154,212,150);
    p(dark,160,104,289,168,244,172);
    p(lime,65,46,143,64,190,86,111,70);
    p(navy,334,181,497,25,560,9,487,200);
    p(snow,341,177,497,25,559,10,484,175);
    p(mid,404,127,529,37,480,141);
    p(lime,465,57,498,24,559,10,548,37);
    p(navy,222,203,520,113,588,152,548,198,296,263);
    p(mid,270,191,537,119,557,131,316,236);
    p(white,267,191,520,113,558,132,483,132);
    p(cyan,471,144,556,132,516,166,480,168);
    p(navy,404,206,655,58,710,45,576,242);
    p(ice,412,198,654,56,710,45,564,207);
    p(blue,514,180,670,77,581,176);
    p(lime,627,73,654,56,710,45,694,65);
    // Underbody and fuselage.
    p(navy,4,363,214,213,429,164,562,176,668,237,614,309,344,387,83,390);
    p(mid,24,369,249,319,495,243,525,280,159,381);
    p(dark,84,391,345,353,639,249,565,317,322,391);
    p(cyan,128,385,412,332,275,371);
    p(snow,0,361,164,237,277,196,459,160,559,178,319,294,94,370,24,374);
    p(ice,27,355,293,221,437,175,334,255,168,332);
    p('#80c9f0',22,372,313,279,544,178,396,285,176,352);
    p(snow,292,251,452,165,561,177,437,240,271,294);
    // Glass canopy and prow.
    p(navy,54,316,164,219,241,186,333,188,277,238,125,301);
    p(g(120,279,290,180,'#043779','#006ac2','#36f3ff'),102,282,170,222,244,190,315,190,258,219);
    p(snow,126,260,171,220,245,186,302,188,242,197);
    p('#55c9ff',173,222,242,196,189,222,152,249);
    p('#13356b',212,207,222,205,198,262,187,268);
    p(cyan,70,313,198,260,272,238,126,306);
    p(navy,29,341,157,296,88,335);
    p(lime,0,361,94,325,59,350,174,322,80,363,24,374);
    p(dark,192,294,349,235,305,275,209,312);
    p(cyan,205,294,322,249,292,263);
    for(let i=0;i<4;i++)p(navy,340+19*i,229-i*7,351+i*19,225-i*7,331+i*19,252-i*7,320+i*19,255-i*7);
    // Turbine core with stepped converging exhaust.
    p(navy,402,278,505,193,631,195,703,221,664,277,522,309);
    p(dark,452,265,535,207,650,206,681,226,578,249);
    p(ice,472,241,524,198,630,191,705,218,608,210);
    p(cyan,553,244,678,222,653,245,531,266);
    p(lime,589,240,699,216,659,232);
    // Starboard wing seen almost head-on.
    p(navy,310,282,551,252,892,460,791,486,353,383,224,345);
    p(snow,295,277,550,247,881,451,795,467,438,363,224,340);
    p(ice,306,301,534,257,734,387,353,348,223,340);
    p(mid,439,287,568,277,847,446,799,453,661,383,542,357);
    p(blue,475,295,560,285,738,392,606,347);
    p(navy,329,320,454,323,681,411,559,388);
    p(lime,674,346,720,361,891,456,803,472,772,456,842,448);
    p(cyan,797,466,889,459,796,481,494,407);
    p(navy,274,324,389,361,575,407,432,391,240,347);
    p(mid,289,330,496,386,360,365);
    group(581,319,1,()=>emblem(0,0,64,snow),.33);
    l('#4474a8',2,386,275,423,290,551,269);
    l('#5ea9da',2,507,306,456,313,358,298);
    for(let i=0;i<5;i++) l(snow,3,578+i*9,368+i*3,591+i*9,364+i*3);
    disk(hot,886,458,4);arc('#fff8d9',2,886,458,8);
    p(white,878,459,954,438,888,462,818,482);
  },rotation);
}
