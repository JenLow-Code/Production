import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ActivityIndicator,AppState,KeyboardAvoidingView,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,View,useWindowDimensions} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {Ionicons} from '@expo/vector-icons';
import {useFonts} from 'expo-font';
declare const require: (path:string)=>number;
import type {Session} from '@supabase/supabase-js';
import {activity,callbackUrl,finishCallback,google,revoke,supabase,verify,type Identity} from './src/auth';
import {isAuthCallback} from './src/callback';
import {Hero} from './src/Hero';
const palette={bg:'#faf7f3',paper:'#fffdf9',ink:'#28232c',muted:'#726a75',purple:'#70418b',deep:'#432353',gold:'#b68950',border:'#e8e0e6'};
const pages=[
 {key:'accueil',title:'Accueil',icon:'home-outline',subtitle:'Votre espace de travail personnel.',heading:'Bienvenue dans votre espace',detail:'Vos prochaines actions et vos rendez-vous apparaîtront ici.'},
 {key:'prestations',title:'Prestations',icon:'headset-outline',subtitle:'Donner vie à vos projets musicaux.',heading:'Nos prestations',detail:'Studio, production musicale, prestations événementielles et événements.'},
 {key:'projets',title:'Projets',icon:'folder-open-outline',subtitle:'Un espace pour chaque projet.',heading:'Vos projets',detail:'Retrouvez ici les projets auxquels vous participez.'},
 {key:'agenda',title:'Agenda',icon:'calendar-outline',subtitle:'Vos rendez-vous et échéances.',heading:'Votre agenda',detail:'Les réservations et dates confirmées apparaîtront ici.'},
 {key:'inbox',title:'Inbox',icon:'mail-outline',subtitle:'Vos échanges, au même endroit.',heading:'Votre boîte de réception',detail:'Messages et demandes nécessitant votre attention.'},
 {key:'profil',title:'Mon profil',icon:'person-outline',subtitle:'Votre identité JenLow.',heading:'Votre compte',detail:'Vos informations personnelles et préférences.'},
 {key:'a-propos',title:'À propos',icon:'information-circle-outline',subtitle:'Engagé à vos côtés.',heading:'JenLow Production',detail:'Accompagnement musical et événementiel, avec une approche humaine, professionnelle et transparente.'},
] as const;
type Page=typeof pages[number]['key'];
const route=():Page=>{if(Platform.OS!=='web')return 'accueil';const p=window.location.hash.slice(2);return pages.some(x=>x.key===p)?p as Page:'accueil';};
function Brand(){return <View accessibilityLabel="JenLow Production" style={s.brand}><Text style={s.brandMain}>JenLow</Text><Text style={s.brandScript}>Production</Text></View>;}
function Button({label,onPress,disabled=false,secondary=false}:{label:string;onPress:()=>void;disabled?:boolean;secondary?:boolean}){return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.button,secondary&&s.secondary,disabled&&{opacity:.55}]}><Text style={[s.buttonText,secondary&&{color:palette.deep}]}>{label}</Text></Pressable>;}
function Login({busy,error,onRetry,onLogout}:{busy:boolean;error:string;onRetry:()=>void;onLogout:()=>void}){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[confirm,setConfirm]=useState(''),[register,setRegister]=useState(false),[pending,setPending]=useState(false),[message,setMessage]=useState('');
 const submit=async()=>{if(pending||busy)return;setMessage('');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())||!password){setMessage('Veuillez vérifier votre adresse e-mail et votre mot de passe.');return;}if(register&&(!name.trim()||password.length<8||password!==confirm)){setMessage('Indiquez votre nom et confirmez un mot de passe d’au moins 8 caractères.');return;}setPending(true);try{const result=register?await supabase.auth.signUp({email:email.trim().toLowerCase(),password,options:{data:{display_name:name.trim()},emailRedirectTo:callbackUrl()}}):await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});if(result.error)throw result.error;if(register&&!result.data.session)setMessage('Compte créé. Confirmez votre adresse e-mail pour vous connecter.');}catch{setMessage(register?'Création du compte impossible. Vérifiez vos informations.':'Connexion impossible. Vérifiez vos identifiants.');}finally{setPending(false);}};
 return <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.loginOuter}><View style={s.login}><Brand/><Text style={s.welcome}>{register?'Bienvenue sur JenLow':'Bienvenue !'}</Text><Text style={s.lead}>{register?'Créer mon compte':'Se connecter à JenLow Production'}</Text>{register&&<TextInput accessibilityLabel="Nom" placeholder="Nom" value={name} onChangeText={setName} style={s.input} autoComplete="name"/>}<TextInput accessibilityLabel="Adresse e-mail" placeholder="Adresse e-mail" value={email} onChangeText={setEmail} style={s.input} keyboardType="email-address" autoCapitalize="none" autoComplete="email"/><TextInput accessibilityLabel="Mot de passe" placeholder="Mot de passe" secureTextEntry value={password} onChangeText={setPassword} style={s.input} autoCapitalize="none" autoComplete={register?'new-password':'current-password'} onSubmitEditing={()=>{if(!register)void submit();}}/>{register&&<TextInput accessibilityLabel="Confirmer le mot de passe" placeholder="Confirmer le mot de passe" secureTextEntry value={confirm} onChangeText={setConfirm} style={s.input} onSubmitEditing={()=>void submit()}/>}
 {message||error?<Text accessibilityLiveRegion="polite" style={s.error}>{message||error}</Text>:null}
 <Button label={pending||busy?'Connexion…':register?'Créer mon compte':'Se connecter'} disabled={pending||busy} onPress={()=>void submit()}/>
 {error&&<><Button label="Réessayer la vérification" secondary disabled={busy} onPress={onRetry}/><Button label="Changer de compte" secondary disabled={busy} onPress={onLogout}/></>}
 <Pressable onPress={()=>{setRegister(x=>!x);setMessage('');}}><Text style={s.link}>{register?'Déjà un compte ? Se connecter':'Première fois ? Créer un compte'}</Text></Pressable>
 <View style={s.separator}><View style={s.line}/><Text style={s.muted}>ou</Text><View style={s.line}/></View>
 <Button secondary label="Continuer avec Google" disabled={pending||busy} onPress={()=>{setPending(true);setMessage('');void google().catch(()=>setMessage('Connexion Google non terminée.')).finally(()=>setPending(false));}}/>
 </View></ScrollView></KeyboardAvoidingView>;
}
function Root(){
 const [loaded,fontError]=useFonts({BiroScript:require('./assets/fonts/Biro_Script_reduced.ttf')});
 const [identity,setIdentity]=useState<Identity|null>(null),[checking,setChecking]=useState(true),[error,setError]=useState(''),[page,setPage]=useState<Page>(route);
 const acceptedBearer=useRef<string|null>(null),pendingBearer=useRef<string|null>(null),token=useRef<string|null>(null),revision=useRef(0),lastActivity=useRef(0),lastVerified=useRef(0),uid=useRef<string|null>(null),logout=useRef(false);
 const {width}=useWindowDimensions();const compact=width<720;
 const validate=useCallback(async(session:Session|null)=>{
   if(logout.current)return;
   if(session&&(pendingBearer.current===session.access_token||(acceptedBearer.current===session.access_token&&token.current&&Date.now()-lastVerified.current<720000)))return;
   const gen=++revision.current;
   if(!session){acceptedBearer.current=null;pendingBearer.current=null;token.current=null;uid.current=null;setIdentity(null);setChecking(false);return;}
   pendingBearer.current=session.access_token;
   setChecking(true);setError('');setIdentity(null);token.current=null;
   try{const verified=await verify(session);if(gen!==revision.current||logout.current)return;token.current=verified.token;acceptedBearer.current=session.access_token;uid.current=verified.identity.id;lastVerified.current=Date.now();setIdentity(verified.identity);}
   catch(e){if(gen!==revision.current)return;acceptedBearer.current=null;uid.current=null;setError(e instanceof Error?e.message:'Vérification impossible.');}
   finally{if(gen===revision.current){pendingBearer.current=null;setChecking(false);}}
 },[]);
 const retry=useCallback(async()=>{const gen=revision.current;try{const {data,error}=await supabase.auth.getSession();if(gen!==revision.current||logout.current)return;if(error)throw error;await validate(data.session);}catch{if(gen===revision.current){setError('Session indisponible. Réessayez.');setChecking(false);}}},[validate]);
 useEffect(()=>{let live=true;let started=false;const timers=new Set<ReturnType<typeof setTimeout>>();const subscription=supabase.auth.onAuthStateChange((event,session)=>{if(!started||!live||logout.current||event==='INITIAL_SESSION')return;const t=setTimeout(()=>{timers.delete(t);if(live&&!logout.current)void validate(session);},0);timers.add(t);});
 const boot=async()=>{
   try{
     if(Platform.OS==='web'&&isAuthCallback(window.location.href)){
       try{const exchanged=await finishCallback(window.location.href);if(!exchanged)throw new Error('Code de connexion absent. Relancez Google.');}
       finally{window.history.replaceState(null,'','/');}
     }
     if(live){started=true;await retry();}
   }catch(e){if(live){started=true;setIdentity(null);setChecking(false);setError(e instanceof Error?e.message:'Connexion non confirmée. Relancez Google.');}}
 };
 void boot();const state=AppState.addEventListener('change',v=>{if(v==='active'&&Date.now()-lastVerified.current>=720000)void retry();});const tick=setInterval(()=>{if(uid.current&&Date.now()-lastVerified.current>=720000)void retry();},60000);
 return()=>{live=false;++revision.current;subscription.data.subscription.unsubscribe();state.remove();clearInterval(tick);timers.forEach(clearTimeout);};
 },[retry,validate]);
 useEffect(()=>{if(Platform.OS!=='web')return;const onHash=()=>setPage(route());window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash);},[]);
 const note=useCallback(()=>{const t=token.current;const now=Date.now();if(t&&now-lastActivity.current>30000){lastActivity.current=now;void activity(t).catch(()=>{if(token.current===t){acceptedBearer.current=null;void retry();}});}},[retry]);
 useEffect(()=>{if(Platform.OS!=='web')return;window.addEventListener('pointerdown',note);window.addEventListener('keydown',note);return()=>{window.removeEventListener('pointerdown',note);window.removeEventListener('keydown',note);};},[note]);
 const navigate=(p:Page)=>{note();setPage(p);if(Platform.OS==='web')window.location.hash='/'+p;};
 const signOut=async()=>{logout.current=true;++revision.current;acceptedBearer.current=null;pendingBearer.current=null;const current=token.current;token.current=null;uid.current=null;setIdentity(null);setChecking(true);setError('');let failed=false;try{if(current){const result=await revoke(current);if(result.ok!==true)failed=true;}}catch{failed=true;}try{const {error}=await supabase.auth.signOut({scope:'local'});if(error)failed=true;}catch{failed=true;}finally{logout.current=false;setChecking(false);if(failed)setError('Déconnexion locale ; révocation serveur non confirmée.');navigate('accueil');}};
 const current=pages.find(x=>x.key===page)??pages[0];
 return <SafeAreaView style={s.safe}><StatusBar style="dark"/>{!loaded&&!fontError||checking&&!identity?<View style={s.loading}><ActivityIndicator color={palette.purple}/><Text style={s.muted}>Vérification de la session…</Text></View>:!identity?<Login busy={checking} error={error} onRetry={()=>void retry()} onLogout={()=>void signOut()}/>:<ScrollView contentContainerStyle={s.shell}><View style={s.header}><Brand/><Text style={s.muted}>Engagé</Text></View><View style={[s.nav,compact&&s.navCompact]}>{pages.slice(0,6).map(item=><Pressable key={item.key} accessibilityRole="button" accessibilityState={{selected:page===item.key}} onPress={()=>navigate(item.key)} style={[s.navItem,compact&&s.navItemCompact,page===item.key&&s.active]}><Ionicons name={item.icon} size={19} color={page===item.key?'#fff':palette.deep}/><Text style={[s.navText,page===item.key&&{color:'#fff'}]}>{item.title}</Text></Pressable>)}</View><Hero title={current.title} subtitle={current.subtitle} home={page==='accueil'}/><View style={s.panel}><Text style={s.panelTitle}>{current.heading}</Text><Text style={s.muted}>{current.detail}</Text>{page==='profil'&&<><Text style={s.identity}>{identity.email}</Text><Button label="Se déconnecter" secondary onPress={()=>void signOut()}/></>}</View><Pressable accessibilityRole="button" onPress={()=>navigate('a-propos')}><Text style={s.footer}>À propos · JenLow Production</Text></Pressable></ScrollView>}</SafeAreaView>;
}
export default function App(){return <SafeAreaProvider><Root/></SafeAreaProvider>;}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:palette.bg},loading:{flex:1,justifyContent:'center',alignItems:'center',gap:12},loginOuter:{flexGrow:1,alignItems:'center',justifyContent:'center',padding:24},login:{width:'100%',maxWidth:420,alignItems:'center',gap:12,paddingVertical:32},brand:{height:74,alignItems:'center',justifyContent:'center',minWidth:148},brandMain:{color:palette.ink,fontSize:23,fontWeight:'700',lineHeight:30},brandScript:{fontFamily:'BiroScript',fontSize:38,lineHeight:40,marginTop:-13,transform:[{rotate:'-4deg'}],color:palette.purple},welcome:{fontSize:25,fontWeight:'700',color:palette.ink,marginTop:16},lead:{fontSize:14,color:palette.muted,marginBottom:15},input:{width:'100%',minHeight:50,borderWidth:1,borderColor:palette.border,backgroundColor:palette.paper,borderRadius:8,paddingHorizontal:14,fontSize:16,color:palette.ink},button:{minHeight:48,width:'100%',backgroundColor:palette.deep,borderRadius:8,alignItems:'center',justifyContent:'center',paddingHorizontal:12},buttonText:{color:'#fff',fontSize:14,fontWeight:'600'},secondary:{backgroundColor:palette.paper,borderColor:palette.border,borderWidth:1},link:{color:palette.purple,fontSize:13,paddingVertical:8},error:{color:'#a23b55',fontSize:13,lineHeight:20,alignSelf:'flex-start'},separator:{flexDirection:'row',alignItems:'center',gap:12,width:'100%',marginVertical:6},line:{height:1,backgroundColor:palette.border,flex:1},muted:{color:palette.muted,fontSize:14,lineHeight:22},shell:{width:'100%',maxWidth:1160,alignSelf:'center',paddingHorizontal:20,paddingBottom:24,gap:20},header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},avatar:{width:42,height:42,borderRadius:22,backgroundColor:'#eee3ef',alignItems:'center',justifyContent:'center'},nav:{flexDirection:'row',gap:8},navCompact:{flexWrap:'wrap'},navItem:{flex:1,minHeight:52,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,backgroundColor:palette.paper,borderRadius:10,borderWidth:1,borderColor:palette.border,paddingHorizontal:8},navItemCompact:{flexBasis:'30%'},active:{backgroundColor:palette.deep,borderColor:palette.deep},navText:{color:palette.deep,fontSize:13,fontWeight:'600'},panel:{backgroundColor:palette.paper,borderWidth:1,borderColor:palette.border,borderRadius:14,padding:24,gap:13,minHeight:145},panelTitle:{fontSize:21,fontWeight:'600',color:palette.ink},identity:{fontSize:15,color:palette.ink},footer:{textAlign:'center',color:palette.muted,fontSize:12,padding:12}});
