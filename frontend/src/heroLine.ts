// A continuous vector stroke, not a reveal animation. Resampling gives each
// handcrafted figure matching point counts so both ends morph together.
// All coordinates are normalized, and the musical figure sits on the right.
type Point=readonly [number,number];
const guitar:Point[]=[[0,0.82],[.10,.78],[.22,.84],[.34,.67],[.42,.37],[.49,.33],[.53,.61],[.59,.73],[.64,.62],[.68,.64],
[.02,.68],[.07,.62],[.10,.45],[.15,.42],[.20,.47],[.23,.54],[.28,.53],[.30,.42],[.35,.36],[.40,.41],[.43,.49],[.50,.50],[.78,.10],[.86,.13],[.90,.21],[.83,.26],[.55,.59],[.51,.64],[.48,.76],[.41,.84],[.32,.82],[.28,.72],[.30,.61],[.37,.59],[.43,.64],[.43,.72],[.38,.75],[.33,.71],[.31,.66],[.22,.73],[.18,.87],[.29,.94],[.43,.95],[.56,.84],[.61,.72],[.71,.68],[.82,.70],[1,.74]];
const headphones:Point[]=[[0,.74],[.07,.72],[.12,.65],[.14,.45],[.20,.23],[.30,.10],[.46,.06],[.63,.09],[.77,.22],[.84,.42],[.85,.58],[.82,.68],[.76,.70],[.72,.62],[.72,.46],[.76,.38],[.84,.42],[.90,.52],[.90,.71],[.86,.80],[.79,.81],[.75,.73],[.72,.62],[.75,.42],[.72,.28],[.62,.18],[.48,.15],[.34,.18],[.24,.30],[.22,.44],[.26,.59],[.23,.74],[.18,.82],[.10,.78],[.07,.68],[.08,.51],[.13,.43],[.19,.47],[.22,.61],[.24,.76],[.36,.86],[.57,.92],[.78,.90],[1,.74]];
const microphone:Point[]=[[0,.74],[.13,.74],[.25,.78],[.38,.80],[.45,.77],[.45,.63],[.38,.58],[.32,.47],[.31,.34],[.32,.22],[.38,.13],[.48,.10],[.58,.13],[.64,.22],[.65,.42],[.61,.51],[.54,.56],[.46,.56],[.38,.51],[.33,.43],[.33,.36],[.63,.36],[.63,.29],[.33,.29],[.35,.22],[.60,.22],[.65,.34],[.65,.45],[.61,.55],[.52,.62],[.44,.62],[.34,.59],[.26,.50],[.25,.41],[.24,.57],[.31,.67],[.45,.72],[.54,.72],[.66,.66],[.73,.54],[.73,.42],[.75,.57],[.68,.70],[.54,.76],[.54,.91],[.41,.91],[.29,.94],[.72,.94],[.54,.91],[.61,.82],[.80,.76],[1,.74]];
const notes:Point[]=[[0,.74],[.15,.72],[.25,.74],[.29,.83],[.24,.91],[.14,.92],[.10,.86],[.14,.78],[.23,.76],[.29,.80],[.29,.21],[.65,.10],[.65,.22],[.29,.33],[.29,.21],[.65,.10],[.65,.67],[.61,.77],[.50,.80],[.45,.74],[.49,.66],[.59,.63],[.65,.67],[.65,.22],[.74,.35],[.82,.42],[.82,.52],[.76,.62],[.80,.71],[.90,.75],[1,.74]];
// Remove the decorative approach points from the guitar; the common flowing
// left-hand wave is generated separately and connects into each figure.
const motifs=[guitar.slice(10),headphones,microphone,notes];
function sample(points:Point[],count:number):Point[]{
 const lens=[0];for(let i=1;i<points.length;i++)lens.push(lens[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const total=lens[lens.length-1];let j=1;return Array.from({length:count},(_,i)=>{const d=total*i/(count-1);while(j<lens.length-1&&lens[j]<d)j++;const t=(d-lens[j-1])/(lens[j]-lens[j-1]||1);const a=points[j-1],b=points[j];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t] as Point;});
}
const shapes=motifs.map(m=>sample(m,150));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const fmt=(n:number)=>n.toFixed(2);
export function figurePath(width:number,height:number,time:number,compact:boolean):string{
 const segment=6000,phase=((time%24000)+24000)%24000,idx=Math.floor(phase/segment),raw=Math.max(0,Math.min(1,(phase%segment-3200)/2800)),t=raw*raw*(3-2*raw);
 const figureW=compact?Math.min(width*.48,168):Math.min(width*.32,370),figureH=compact?height*.62:height*.80;
 const x=compact?width*.50:width*.62,y=compact?height*.32:height*.05,base=height*.83;
 const points=shapes[idx].map((a,i)=>[x+mix(a[0],shapes[(idx+1)%4][i][0],t)*figureW,y+mix(a[1],shapes[(idx+1)%4][i][1],t)*figureH] as Point);
 const first=points[0],last=points[points.length-1];
 const wave=compact?height*.08:height*.22;
 let d=`M -8 ${fmt(base)} C ${fmt(width*.10)} ${fmt(base+wave*.5)} ${fmt(width*.20)} ${fmt(base-wave*.18)} ${fmt(width*.30)} ${fmt(base-wave*.10)} S ${fmt(width*.43)} ${fmt(base+wave*.44)} ${fmt(width*.49)} ${fmt(base-wave*.48)} S ${fmt(x-figureW*.17)} ${fmt(first[1]+wave*.22)} ${fmt(first[0])} ${fmt(first[1])}`;
 for(let i=0;i<points.length-1;i++){const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];d+=` C ${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(p2[0])} ${fmt(p2[1])}`;}
 d+=` C ${fmt(last[0]+figureW*.06)} ${fmt(last[1]-wave*.25)} ${fmt(width*.97)} ${fmt(base-wave*.30)} ${fmt(width+8)} ${fmt(base+wave*.10)}`;return d;
}
