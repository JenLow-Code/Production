import React,{useEffect,useState} from 'react';
import {AccessibilityInfo,StyleSheet,Text,View} from 'react-native';
import Svg,{Defs,LinearGradient,Stop,Path} from 'react-native-svg';
// Original single-stroke line; all four motifs share eight cubic segments.
const motifs=[
[8,118,45,118,78,118,105,117,128,116,143,111,145,98,147,83,130,80,120,87,108,96,116,109,133,106,149,102,150,78,150,44,170,48,184,63,185,79,205,88,225,96,254,111,280,119,327,119,352,118],
[8,118,45,118,84,118,105,114,110,114,112,96,112,80,112,40,130,24,180,24,230,24,248,40,248,80,248,96,250,114,260,114,274,114,272,81,257,81,239,81,238,112,254,117,280,119,327,119,352,118],
[8,118,40,118,80,118,120,118,151,118,180,118,180,97,180,85,157,86,157,61,157,28,203,28,203,61,203,92,157,92,157,60,142,90,163,105,180,105,197,105,206,96,206,82,230,118,320,118,352,118],
[8,118,40,118,80,118,100,118,100,98,100,66,100,56,140,56,220,56,260,56,260,80,260,107,260,118,235,118,213,118,210,118,210,99,210,79,210,56,195,56,173,56,173,118,230,118,320,118,352,118],
];
const path=(a:number[])=>'M '+a.slice(0,2).join(' ')+' '+Array.from({length:8},(_,i)=>'C '+a.slice(2+6*i,8+6*i).join(' ')).join(' ');
export function Hero({title,subtitle,home}:{title:string;subtitle:string;home:boolean}){
 const [frame,setFrame]=useState(0);const [reduced,setReduced]=useState(true);
 useEffect(()=>{let mounted=true;void AccessibilityInfo.isReduceMotionEnabled().then(x=>{if(mounted)setReduced(x);}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{mounted=false;sub.remove();};},[]);
 useEffect(()=>{if(!home||reduced)return;const t=setInterval(()=>setFrame(x=>(x+1)%240),50);return()=>clearInterval(t);},[home,reduced]);
 const i=Math.floor(frame/60),f=Math.max(0,(frame%60-34)/26),k=f*f*(3-2*f);const a=motifs[i].map((v,j)=>v+(motifs[(i+1)%4][j]-v)*k);
 return <View style={[s.hero,home&&s.home]}><Text style={[s.title,home&&s.homeTitle]}>{title}</Text><Text style={s.subtitle}>{subtitle}</Text>{home&&<Svg width="100%" height={128} viewBox="0 0 360 128"><Defs><LinearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="0%"><Stop offset="0%" stopColor="#956234"/><Stop offset="45%" stopColor="#e9c78d"/><Stop offset="100%" stopColor="#b98144"/></LinearGradient></Defs><Path d={path(a)} fill="none" stroke="url(#gold)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"/></Svg>}</View>;
}
const s=StyleSheet.create({hero:{backgroundColor:'#432353',borderRadius:18,padding:24,overflow:'hidden',gap:8},home:{backgroundColor:'#32193f',paddingBottom:0},title:{color:'#fff8ef',fontSize:29,fontWeight:'700'},homeTitle:{fontSize:36},subtitle:{color:'#e4cba9',fontSize:14,lineHeight:22}});
