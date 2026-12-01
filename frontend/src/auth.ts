import 'react-native-url-polyfill/auto';
import {AppState,Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createClient, type Session} from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

declare const process: {env: Record<string,string|undefined>};
const url=process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://ldliraxelqftisjofwgv.supabase.co';
const key=process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_cpxxQyXcEYEy3mwWAaTG9w_QNFg9tC9';
const api=(process.env.EXPO_PUBLIC_API_URL || 'https://api-production.jenlow.net').replace(/\/$/,'');
export const supabase=createClient(url,key,{auth:{
  storageKey:'jenlow.production.auth.v1',
  ...(Platform.OS==='web'?{}:{storage:AsyncStorage}),
  persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce',
}});
if(Platform.OS!=='web')AppState.addEventListener('change',s=>{
  if(s==='active')supabase.auth.startAutoRefresh();else supabase.auth.stopAutoRefresh();
});
WebBrowser.maybeCompleteAuthSession();
export type Identity={id:string;email:string;profile_id:string;product:'production';account_status:'active'};
async function request(path:string,token:string,method='GET'){
  const ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),12000);
  try{
    const response=await fetch(api+path,{method,signal:ctrl.signal,headers:{Authorization:'Bearer '+token,Accept:'application/json'}});
    if(!response.ok){const body=await response.json().catch(()=>null);const raw=typeof body?.error==='string'?body.error:body?.error?.code;const code=typeof raw==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(raw)?raw:'http_'+response.status;throw new Error('Vérification JenLow ('+(path.includes('exchange')?'échange':'identité')+' : '+code+').');}
    return await response.json();
  }finally{clearTimeout(timeout);}
}
export async function verify(session:Session){
  const {data,error}=await supabase.auth.getUser(session.access_token);
  if(error||!data.user||data.user.is_anonymous||data.user.id!==session.user.id||!data.user.email)throw new Error('Identité non vérifiée.');
  const result=await request('/core/auth/supabase/exchange',session.access_token,'POST');
  if(typeof result.accessToken!=='string'||!result.accessToken)throw new Error('Session JenLow non confirmée.');
  const {user}=await request('/core/identity',result.accessToken);
  if(!user?.id||!user.profile_id||user.product!=='production'||user.account_status!=='active'||user.email?.toLowerCase()!==data.user.email.toLowerCase())throw new Error('Identité Production non confirmée.');
  return {identity:user as Identity,token:result.accessToken as string};
}
export const revoke=(token:string)=>request('/core/session/revoke',token,'POST');
export const activity=(token:string)=>request('/core/session/activity',token,'POST');
export function callbackUrl(){
  return Platform.OS==='web'?window.location.origin+'/auth/callback':Linking.createURL('auth/callback',{scheme:'jenlowproduction'});
}
export async function finishCallback(url:string){
  const parsed=new URL(url);const code=parsed.searchParams.get('code');
  if(parsed.searchParams.has('error')||parsed.searchParams.has('error_code')||new URLSearchParams(parsed.hash.slice(1)).has('error'))throw new Error('Google a refusé la connexion. Relancez une nouvelle tentative.');
  if(!code)return false;
  const {error}=await supabase.auth.exchangeCodeForSession(code);
  if(error)throw new Error(/verifier|pkce/i.test(error.message)?'Session Google expirée ou navigateur différent. Relancez Google dans cet onglet.':'Échange Google non confirmé. Relancez la connexion.');
  return true;
}
export async function google(){
  const callback=callbackUrl();
  const {data,error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:callback,skipBrowserRedirect:Platform.OS!=='web'}});
  if(error)throw error;
  if(Platform.OS==='web')return;
  if(!data.url)throw new Error('Connexion Google indisponible.');
  const result=await WebBrowser.openAuthSessionAsync(data.url,callback);
  if(result.type==='success')await finishCallback(result.url);
}
