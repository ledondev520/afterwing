// Junie's nearest-prototype timing coach. A single table pairs each
// class with a short next action. Coordinates are authored, not fitted.
const profiles = [
  {id:'early', tip:'Wait until the wing covers the center dot.', x:-0.65, y:0},
  {id:'late', tip:'Press as the wing reaches the center dot.', x:0.65, y:0},
  {id:'steady', tip:'Hold that rhythm through the final sprint.', x:0, y:0},
  {id:'discipline', tip:'Track one blue wing. Let red crosses pass.', x:0, y:0.75}
];

export function coach({offsets=[], faults=0, misses=0}={}) {
  const sorted=offsets.filter(Number.isFinite).sort((a,b)=>a-b);
  const hits=sorted.length, mid=Math.floor(hits/2);
  const median=hits%2 ? sorted[mid] : hits ? (sorted[mid-1]+sorted[mid])/2 : 0;
  const bias=Math.round(median) || 0;
  if (hits<4) return {id:'warmup',tip:'Catch four wings to unlock a timing tip.',bias};
  const normBias=Math.max(-1,Math.min(1,bias/180));
  const errorRate=Math.min(1,(2*faults+misses)/(hits+misses+faults));
  let best, minDistance=Infinity;
  for(const p of profiles) {
    const dx=normBias-p.x, dy=errorRate-p.y;
    const dist=dx*dx+dy*dy;
    if(dist<minDistance) {
      minDistance=dist;
      best=p;
    }
  }
  return {id:best.id, tip:best.tip, bias};
}
