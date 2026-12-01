import React,{useEffect,useId,useState} from 'react';
import {AccessibilityInfo,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import Svg,{Defs,LinearGradient,RadialGradient,Stop,Path,Rect} from 'react-native-svg';
import {figurePath,LOOP_MS} from './heroLine';

export function NavGradient({selected}:{selected:boolean}){
 const id='nav'+useId().replace(/[^a-zA-Z0-9]/g,'');
 return <View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" viewBox="0 0 200 60" preserveAspectRatio="none"><Defs><LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0%" stopColor={selected?'#73207e':'#350d49'}/><Stop offset="100%" stopColor={selected?'#963a8a':'#60176b'}/></LinearGradient></Defs><Rect width="200" height="60" fill={`url(#${id})`}/></Svg></View>;
}
export function Hero({title,subtitle,home,extra,contact=false}:{title:string;subtitle:string;home:boolean;extra?:React.ReactNode;contact?:boolean}){
 const {width}=useWindowDimensions();const compact=width<720;
 const h=home?(compact?190:210):(compact?174:168);
 const [heroWidth,setHeroWidth]=useState(width),[actionWidth,setActionWidth]=useState(0);
 const contentWidth=Math.min(heroWidth,1500),inset=(heroWidth-contentWidth)/2+(compact?20:40),right=heroWidth-inset,left=Math.max(inset,right-actionWidth),base=h-10;
 // A single stroke from edge to edge, rising into the CTA's underline.
 // Its straight section follows the measured handwritten action width.
 const contactLine=`M -8 ${base} C ${left*.27} ${base-15} ${left*.48} ${base+7} ${left*.72} ${base-5} Q ${left*.88} ${base-13} ${left} ${base-8} L ${right} ${base-8} Q ${right+inset*.65} ${base-8} ${heroWidth+8} ${base-1}`;
 const [frame,setFrame]=useState(0);const [reduced,setReduced]=useState(true);
 useEffect(()=>{let mounted=true;void AccessibilityInfo.isReduceMotionEnabled().then(x=>{if(mounted)setReduced(x);}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{mounted=false;sub.remove();};},[]);
 useEffect(()=>{if(!home||reduced){setFrame(0);return;}let handle:number;let start:number|undefined;let last=-Infinity;const tick=(now:number)=>{if(start===undefined)start=now;if(now-last>=1000/30){last=now;setFrame((now-start)%LOOP_MS);}handle=requestAnimationFrame(tick);};handle=requestAnimationFrame(tick);return()=>cancelAnimationFrame(handle);},[home,reduced]);
 return <View onLayout={e=>setHeroWidth(e.nativeEvent.layout.width)} style={[s.hero,{height:h}]}>
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
   <Svg width="100%" height="100%" viewBox="0 0 1200 220" preserveAspectRatio="none"><Defs>
    <LinearGradient id="base" x1="0%" y1="20%" x2="100%" y2="90%"><Stop offset="0%" stopColor="#2b0b42"/><Stop offset="47%" stopColor="#55136e"/><Stop offset="76%" stopColor={home?'#8a326f':'#66266d'}/><Stop offset="100%" stopColor={home?'#be6762':'#793477'}/></LinearGradient>
    <RadialGradient id="sunset" cx="98%" cy="112%" rx="62%" ry="115%"><Stop offset="0%" stopColor="#ffc17a"/><Stop offset="30%" stopColor="#ee975e"/><Stop offset="65%" stopColor="#c25970" stopOpacity=".78"/><Stop offset="100%" stopColor="#8d367c" stopOpacity="0"/></RadialGradient>
   </Defs><Rect width="1200" height="220" fill="url(#base)"/>{home&&<Rect width="1200" height="220" fill="url(#sunset)"/>}</Svg>
  </View>
  {home&&<View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" viewBox={`0 0 ${Math.max(width,320)} ${h}`} preserveAspectRatio="none"><Defs><LinearGradient id="lineGold" x1="0%" y1="0%" x2="100%" y2="0%"><Stop offset="0%" stopColor="#c39051" stopOpacity=".64"/><Stop offset="46%" stopColor="#e9b86b"/><Stop offset="76%" stopColor="#ffe1a3"/><Stop offset="100%" stopColor="#f7d49b"/></LinearGradient></Defs><Path d={figurePath(Math.max(width,320),h,frame,compact)} fill="none" stroke="url(#lineGold)" strokeWidth={compact?1.35:1.55} strokeLinecap="round" strokeLinejoin="round"/></Svg></View>}
  {!home&&<View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" viewBox={contact?`0 0 ${Math.max(heroWidth,1)} ${h}`:"0 0 1000 160"} preserveAspectRatio="none"><Path d={contact?contactLine:"M -10 150 C 125 142 175 163 305 151 S 490 142 580 145 S 760 130 840 144 S 940 158 1010 139"} fill="none" stroke="#e9b86b" strokeWidth={contact?1.5:1.2} strokeOpacity={contact?.95:.65} strokeLinecap="round"/></Svg></View>}
  <View style={[s.words,compact&&s.wordsCompact]}><Text style={[s.title,home&&s.homeTitle,compact&&s.titleCompact]}>{title}</Text><Text style={s.subtitle}>{subtitle}</Text>{extra&&<View onLayout={e=>setActionWidth(e.nativeEvent.layout.width)} style={{marginTop:'auto',alignSelf:'flex-end',maxWidth:'100%',zIndex:3,paddingBottom:contact?17:15}}>{extra}</View>}</View>
 </View>;
}
const s=StyleSheet.create({hero:{width:'100%',backgroundColor:'#39104f',overflow:'hidden',justifyContent:'flex-start'},words:{flex:1,paddingHorizontal:40,paddingTop:24,gap:4,width:'100%',maxWidth:1500,alignSelf:'center'},wordsCompact:{paddingHorizontal:20,paddingTop:20},title:{color:'#fff8ef',fontSize:32,fontWeight:'600',lineHeight:39},homeTitle:{fontSize:40,lineHeight:48},titleCompact:{fontSize:31,lineHeight:38},subtitle:{color:'#f5e1cc',fontSize:15,lineHeight:22}});
