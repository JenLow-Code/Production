/**
 * JenLow Production — five source-guided single-line figures.
 * Source: user-supplied "Design sans titre(1).zip", 27 Nov 2026,
 * sheet 1 (guitar, piano, drums, violin) and sheet 5 (camera).
 * Hand-adapted centerline landmarks, not a raster-to-vector outline.
 * Artwork remains subject to visual acceptance.
 */
type Point=readonly [number,number];
// Two alternating five-figure passes, each with a distinct composition.
// Keep the original trace data and the existing 30 FPS renderer.
export const HOLD_MS=4000;
export const MORPH_MS=6000;
export const SEGMENT_MS=HOLD_MS+MORPH_MS;
const DESKTOP_X=[.75,.61,.80,.52,.70,.46,.73,.56,.78,.43] as const;
const MOBILE_X=[.72,.60,.79,.53,.70,.44,.74,.57,.79,.42] as const;
export const LOOP_MS=SEGMENT_MS*DESKTOP_X.length;
const COUNT=120;
function trace(raw:number[],bounds:readonly [number,number,number,number]){
 const [x,y,w,h]=bounds;const points:Point[]=[];
 for(let i=0;i<raw.length;i+=2)points.push([(raw[i]-x)/w,(raw[i+1]-y)/h]);
 return {points,aspect:w/h};
}
// Sheet 1 / top left: seated guitarist, head, body, guitar, crossed legs.
const guitar=trace([
 260,315,330,315,375,320,392,332,403,360,411,405,411,450,409,466,420,492,432,516,438,504,438,470,431,456,417,454,411,458,423,464,437,460,441,413,442,370,433,331,415,304,390,285,366,280,341,290,316,307,298,301,282,285,269,258,264,228,269,211,283,203,305,203,332,213,354,225,368,225,376,216,381,232,374,242,358,246,351,235,354,224,370,219,371,209,362,201,340,194,305,186,272,175,261,177,251,190,255,198,270,203,295,197,326,189,350,179,357,164,357,151,350,145,326,150,293,163,286,167,307,165,338,154,360,146,381,146,397,150,416,139,432,119,440,99,434,83,418,74,402,76,388,91,382,111,386,130,397,144,416,156,434,164,448,184,454,210,446,218,432,216,421,199,407,187,390,184,375,191,368,198,378,218,383,225,430,223,541,215,552,211,555,201,557,209,568,214,575,206,575,213,586,213,589,207,587,218,587,232,574,229,567,235,558,230,546,229,503,230,490,232,486,228,492,222,504,222,514,229,515,240,507,251,491,262,472,268,453,264,441,252,440,243,449,239,460,244,471,249,481,246,485,239,469,235,426,236,383,236,414,237,421,244,421,258,414,269,396,270,380,270,377,274,387,277,405,275,424,271,434,277,457,303,481,332,499,362,503,377,491,397,473,426,457,456,447,485,444,503,451,515
],[250,70,340,450]);
// Sheet 1 / top right: pianist with long hair, bench and open grand piano.
const piano=trace([
 668,563,699,558,714,545,721,529,715,499,716,481,726,465,735,469,741,487,737,508,730,532,733,546,749,557,768,556,784,542,789,510,785,470,774,446,757,427,737,416,720,420,716,429,728,438,753,447,778,448,802,443,827,437,840,438,851,448,858,472,859,515,852,532,846,527,840,508,839,478,844,451,853,445,862,461,865,511,870,541,879,557,889,558,905,537,917,530,937,539,959,550,979,551,995,543,1001,531,993,520,979,510,968,494,960,465,949,443,931,429,896,414,851,401,828,388,823,368,822,343,813,326,802,312,799,300,807,285,821,270,808,262,793,276,782,295,768,326,760,354,759,381,767,406,774,414,778,404,775,382,778,354,790,326,805,300,819,280,820,265,811,250,810,237,818,224,834,219,845,222,839,212,826,207,809,206,795,212,788,224,789,249,781,274,766,303,755,333,748,363,750,386,760,406,772,418,782,418,792,410,803,419,807,414,801,400,787,382,780,362,784,342,793,321,801,309,807,299,819,279,827,286,836,298,852,322,868,343,884,356,900,360,914,355,920,347,912,340,888,338,863,339,847,334,831,324,822,312,821,302,828,292,849,286,883,285,930,285,978,286,1006,294,1020,309,1024,322,1020,332,1003,337,982,343,975,358,967,377,957,392,936,398,913,400,884,395,858,388,849,380,850,375,865,371,900,365,944,363,970,354,989,337,997,323,991,314,971,307,935,303,905,298,888,292,883,285,881,276,888,267,911,251,936,226,961,194,983,154,1001,118,1022,96,1053,82,1081,75,1111,74,1125,79,1125,88,1109,108,1098,127,1094,144,1101,160,1125,181,1137,198,1141,215,1134,233,1118,250,1093,270,1067,289,1047,293,1035,289,1040,283,1069,273,1095,264,1102,249,1102,229,1094,207,1081,183,1067,170,1058,168,1054,178,1056,198,1068,228,1085,257,1102,282,1118,290,1143,288,1157,287,1165,297,1170,316,1169,342,1161,356,1138,359,1133,376,1127,383,1100,383,1073,382,1046,388,1021,396,998,398,986,395,984,390,996,388,1016,391,1037,400,1047,419,1048,452,1047,481,1051,514,1058,535,1069,546,1082,544,1087,536,1080,531,1066,534,1057,543,1059,551,1076,560,1104,564,1140,562,1170,560
],[668,70,504,498]);
// Sheet 1 / bottom left: seated drummer, sticks and circular drum/cymbal forms.
const drums=trace([
 225,980,272,980,305,979,305,953,298,932,285,913,264,891,250,867,247,853,251,845,280,842,330,837,351,833,359,840,350,849,337,846,331,827,324,811,318,797,318,793,322,811,341,821,350,812,354,818,350,829,339,820,322,821,291,825,263,823,261,818,270,801,268,797,252,792,231,790,229,779,239,759,257,742,285,726,290,719,285,700,286,679,298,665,313,662,330,670,337,681,338,707,334,729,323,746,309,745,285,734,308,748,315,750,330,742,335,737,336,758,327,772,328,787,335,801,350,815,445,770,443,777,357,822,352,825,393,902,388,904,346,840,367,845,393,855,408,865,413,870,408,879,395,875,374,872,354,887,344,902,342,915,352,905,365,882,345,891,342,909,347,930,363,945,387,953,407,955,433,946,446,930,448,911,435,890,412,879,383,873,405,880,426,893,443,910,448,931,439,946,420,954,400,964,380,975,363,973,348,962,340,947,338,929,342,916,349,910,360,921,380,937,404,946,418,943,441,934,467,933,491,938,508,951,516,969,513,987,503,1002,483,1009,462,1009,436,1001,414,987,401,974,400,959,405,948,415,941,441,934,467,933,492,940,509,954,519,976,521,1007,518,1026,507,1038,482,1045,455,1045,430,1037,410,1024,398,1006,397,990,402,973,411,961,430,947,451,936,480,932,503,940,516,950,522,966,524,950,531,933,548,922,567,910,576,895,573,884,561,872,539,863,515,860,489,866,475,878,467,893,472,908,486,919,509,926,533,926,554,916,565,903,567,890,558,875,541,856,519,837,495,821,471,813,451,814,434,824,426,836,427,848,439,862,460,871,481,874,502,870,515,858,518,845,510,832,500,827,482,821,461,813,456,808,467,801,490,795,510,785,518,778,513,767,494,753,511,766,519,778,505,789,476,798,456,808,474,815,500,826,527,841,552,852,581,860,616,863,648,859,669,850,681,836,684,820,678,807,662,795,634,788,597,785,563,786,535,792,514,802,504,813,503,824,514,833,538,846,573,857,614,862,651,859,676,849,684,833
],[225,660,460,388]);
// Sheet 1 / bottom right: violinist, face, bow, hand and flowing clothing.
const violin=trace([
 715,1140,750,1129,790,1125,813,1117,825,1099,839,1080,850,1085,866,1091,881,1082,892,1055,906,1026,916,1048,930,1085,944,1094,959,1086,974,1068,975,1050,973,1010,974,950,974,900,980,879,993,861,1004,846,1014,830,1065,771,1101,720,1117,711,1117,720,1091,757,1058,795,1034,823,1020,825,1008,814,991,805,985,789,989,778,994,771,988,764,988,759,997,752,997,746,984,730,970,710,960,697,947,688,934,691,923,700,916,714,911,731,911,748,917,761,930,769,938,765,936,752,933,744,945,732,947,718,963,719,969,716,962,711,950,712,946,718,922,720,915,727,912,748,912,768,885,764,859,762,838,769,827,784,814,817,796,839,778,858,770,876,774,892,790,902,824,905,875,905,907,904,915,896,923,879,920,870,914,869,909,875,911,883,925,891,934,915,944,918,958,911,970,899,975,873,984,864,996,850,1005,844,1012,848,1004,858,990,864,977,855,968,843,954,833,946,842,945,852,937,854,928,840,919,814,912,790,912,768,922,787,937,805,953,814,968,817,979,812,985,803,989,791,1003,781,1016,784,1020,795,1032,800,1033,807,1026,816,1015,827,1012,833,1033,857,1060,883,1081,904,1104,924,1120,941,1121,936,1105,916,1090,899,1092,888,1083,881,1069,881,1052,894,1045,910,1041,924,1046,932,1063,935,1079,927,1088,912,1085,902,1077,899,1057,903,1048,920,1048,933,1078,950,1079,953,1030,977,1014,980,1005,974,1003,950,1000,950,1000,964,1008,989,1013,1030,1014,1071,1008,1085,1001,1086,996,1077,995,1061,987,1055,978,1064,966,1078,950,1086,934,1080,920,1059,909,1027,908,1004,916,975,926,949,928,933,916,954,901,988,880,1022,861,1045,842,1059,816,1060,798,1058,788,1049,788,1039,803,1003,819,955,828,934,835,927,841,932,838,950,824,990,807,1032,798,1063,804,1077,823,1093,850,1109,886,1117,923,1117,963,1114,989,1119,1030,1128,1055,1128,1085,1117,1101,1110
],[715,687,410,455]);
// Sheet 5 / bottom left: camera body, shutter, viewfinder and lens.
const camera=trace([
 70,1105,69,1070,69,1034,73,969,84,920,98,892,118,881,163,878,193,874,204,860,197,854,176,848,140,847,117,855,114,860,126,872,149,877,191,878,223,874,246,865,277,836,303,814,330,805,355,802,387,805,410,814,436,842,455,856,484,868,507,882,516,894,512,906,499,914,483,914,473,907,471,893,479,878,489,873,512,876,533,887,544,907,553,946,557,994,556,1050,553,1129,548,1149,529,1159,490,1165,433,1166,377,1164,329,1156,294,1143,267,1124,245,1099,233,1072,227,1043,228,1015,239,981,258,950,287,925,319,906,350,894,381,894,416,907,447,931,469,963,482,998,483,1027,474,1060,454,1090,433,1114,411,1140,402,1151,405,1163,424,1170
],[69,802,488,371]);
const motifs=[guitar,piano,drums,violin,camera];
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const fmt=(n:number)=>n.toFixed(2);
const sample=(points:Point[],count:number):Point[]=>{
 const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const total=lengths[lengths.length-1];let j=1;return Array.from({length:count},(_,i)=>{const d=total*i/(count-1);while(j<lengths.length-1&&lengths[j]<d)j++;const t=(d-lengths[j-1])/(lengths[j]-lengths[j-1]||1);return [mix(points[j-1][0],points[j][0],t),mix(points[j-1][1],points[j][1],t)] as Point;});
};
const smooth=(points:Point[]):Point[]=>{
 // Densify through the traced landmarks using a Catmull–Rom spline.
 const out:Point[]=[];
 for(let i=0;i<points.length-1;i++){
  const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
  for(let j=0;j<4;j++){const t=j/4,t2=t*t,t3=t2*t;const v=(k:0|1)=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);out.push([v(0),v(1)]);}
 }
 out.push(points[points.length-1]);return out;
};
// More detail per figure without adding an image, font, video or animation library.
const shapes=motifs.map(m=>({aspect:m.aspect,points:sample(smooth(m.points.map(p=>[p[0]*m.aspect,p[1]])),COUNT)}));
const leadCount=10,tailCount=8;
function fullState(slot:number,width:number,height:number,compact:boolean,theta:number):Point[]{
 const idx=slot%shapes.length;
 const shape=shapes[idx], maxH=height*(compact?.40:.80);
 const maxW=width*(compact?.46:.31), figH=Math.min(maxH,maxW/shape.aspect);
 const figW=figH*shape.aspect;
 const requested=width*(compact?MOBILE_X[slot]:DESKTOP_X[slot]);
 // Keep the text area clear on narrow desktop layouts and all artwork inside
 // the viewport. On mobile the figure is positioned below the title/subtitle.
 const minX=compact?12:Math.min(300,width*.40);
 const maxX=width-12-figW;
 const x=Math.min(maxX,Math.max(minX,requested-figW/2)),y=height*(compact?.94:.88)-figH;
 const fig=shape.points.map(p=>[x+p[0]*figH,y+p[1]*figH] as Point);
 const start=fig[0],end=fig[fig.length-1];
 const base=height*.82,amp=height*(compact?.065:.125);
 const phase=slot*2*Math.PI/DESKTOP_X.length+theta;
 // The lead and tail are also parts of each complete keyframe. All their
 // control coordinates vary continuously, even while the figure is held.
 const lead:Point[]=Array.from({length:leadCount},(_,i)=>{
  const t=i/leadCount;
  const w=Math.sin(Math.PI*t)*amp;
  const yy=mix(base,start[1],t)+w*(Math.sin(t*2*Math.PI+phase)*.72+Math.sin(t*4*Math.PI-phase)*.28);
  return [mix(-8,start[0],t),yy+Math.sin(theta+slot)*amp*.14*(1-t)];
 });
 const tail:Point[]=Array.from({length:tailCount},(_,i)=>{
  const t=(i+1)/tailCount;
  const yy=mix(end[1],base,t)+Math.sin(Math.PI*t)*amp*.7*Math.sin(t*2*Math.PI-phase);
  return [mix(end[0],width+8,t),yy+Math.sin(theta-slot)*amp*.14*t];
 });
 return [...lead,...fig,...tail];
}
export function linePoints(width:number,height:number,time:number,compact:boolean):Point[]{
 const phase=((time%LOOP_MS)+LOOP_MS)%LOOP_MS,slot=Math.floor(phase/SEGMENT_MS);
 const f=Math.max(0,Math.min(1,(phase%SEGMENT_MS-HOLD_MS)/MORPH_MS));
 // Quintic easing starts and ends with zero velocity and acceleration.
 const t=f*f*f*(f*(f*6-15)+10),theta=phase/LOOP_MS*Math.PI*4;
 const a=fullState(slot,width,height,compact,theta),b=fullState((slot+1)%DESKTOP_X.length,width,height,compact,theta);
 return a.map((p,i)=>[mix(p[0],b[i][0],t),mix(p[1],b[i][1],t)]);
}
export function figurePath(width:number,height:number,time:number,compact:boolean):string{
 const points=linePoints(width,height,time,compact);
 // Share one tangent direction at each vertex. Bound each control handle
 // to its own segment length: wide waves must not overshoot tiny details
 // at the figure junction. This is a geometric (G1) smooth single stroke.
 const direction=(a:Point,b:Point):Point=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return l>1e-8?[x/l,y/l]:[0,0];};
 const tangent=points.map((p,i):Point=>{
  if(i===0)return direction(p,points[1]);
  if(i===points.length-1)return direction(points[i-1],p);
  const a=direction(points[i-1],p),b=direction(p,points[i+1]),x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);
  return l>1e-6?[x/l,y/l]:b;
 });
 let d=`M ${fmt(points[0][0])} ${fmt(points[0][1])}`;
 for(let i=0;i<points.length-1;i++){
  const b=points[i],c=points[i+1],len=Math.hypot(c[0]-b[0],c[1]-b[1])/3;
  const c1=[b[0]+tangent[i][0]*len,b[1]+tangent[i][1]*len],c2=[c[0]-tangent[i+1][0]*len,c[1]-tangent[i+1][1]*len];
  d+=` C ${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(c[0])} ${fmt(c[1])}`;
 }
 return d;
}
