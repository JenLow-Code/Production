const EMPTY={requests:[],projects:[],agenda:[],inbox:[],registrations:[],profile:{name:'',billing:'',crossBranch:false},admin:[],cart:[]};
const billingFields=['first_name','last_name','address_line1','address_line2','postal_code','city','country','company','vat_number'];
const emptyBilling=()=>Object.fromEntries(billingFields.map(k=>[k,'']));
function validState(s){
 if(!s||typeof s!=='object'||Array.isArray(s))return false;
 const keys=['requests','projects','agenda','inbox','registrations','admin','cart'];
 if(!keys.every(k=>Array.isArray(s[k])&&s[k].length<=500&&s[k].every(v=>v&&typeof v==='object'&&!Array.isArray(v))))return false;
 return s.profile&&typeof s.profile==='object'&&typeof s.profile.crossBranch==='boolean'&&Object.keys(s).every(k=>keys.includes(k)||k==='profile');
}
async function readJson(request){
 const raw=await request.text();if(new TextEncoder().encode(raw).length>256000)throw new Error('size');
 return JSON.parse(raw);
}
async function workspace(request,env,user,path,json,error){
 const db=env.DB;if(!db)return error('database_unavailable',503);
 const profile=user.profile_id;
 if(path==='/profile/billing'){
  if(request.method==='GET'){
   const row=await db.prepare('SELECT first_name,last_name,address_line1,address_line2,postal_code,city,country,company,vat_number FROM prod_billing_profiles WHERE profile_id=?').bind(profile).first();
   return json({data:row||emptyBilling()});
  }
  let body;try{body=await readJson(request);}catch{return error('invalid_input',400);}
  if(!body||Object.keys(body).some(k=>!billingFields.includes(k))||!billingFields.every(k=>typeof body[k]==='string'&&body[k].length<=(k==='address_line1'||k==='address_line2'?250:120)))return error('invalid_input',400);
  const vals=billingFields.map(k=>body[k].trim());
  await db.prepare('INSERT INTO prod_billing_profiles (profile_id,first_name,last_name,address_line1,address_line2,postal_code,city,country,company,vat_number) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(profile_id) DO UPDATE SET first_name=excluded.first_name,last_name=excluded.last_name,address_line1=excluded.address_line1,address_line2=excluded.address_line2,postal_code=excluded.postal_code,city=excluded.city,country=excluded.country,company=excluded.company,vat_number=excluded.vat_number,updated_at=CURRENT_TIMESTAMP').bind(profile,...vals).run();
  return json({data:Object.fromEntries(billingFields.map((k,i)=>[k,vals[i]]))});
 }
 if(path==='/workspace'){
  let body;try{body=await readJson(request);}catch{return error('invalid_input',400);}
  if(!body||!Number.isSafeInteger(body.revision)||body.revision<0||!validState(body.state)||Object.keys(body).some(k=>!['revision','state'].includes(k)))return error('invalid_workspace',400);
  const result=await db.prepare('UPDATE prod_preview_workspaces SET payload=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE profile_id=? AND revision=?').bind(JSON.stringify(body.state),profile,body.revision).run();
  if(result.meta?.changes!==1)return error('workspace_conflict',409);
  return json({revision:body.revision+1});
 }
 const [services,contracts,events,seed]=await Promise.all([
  db.prepare('SELECT payload FROM prod_catalog ORDER BY sort_order').all(),
  db.prepare('SELECT payload FROM prod_contract_refs ORDER BY sort_order').all(),
  db.prepare('SELECT payload FROM prod_preview_events ORDER BY sort_order').all(),
  db.prepare("SELECT payload FROM prod_preview_seed WHERE id='initial'").first()
 ]);
 const initial=seed?JSON.parse(seed.payload):EMPTY;
 await db.prepare('INSERT OR IGNORE INTO prod_preview_workspaces (profile_id,payload) VALUES (?,?)').bind(profile,JSON.stringify(initial)).run();
 const row=await db.prepare('SELECT revision,payload FROM prod_preview_workspaces WHERE profile_id=?').bind(profile).first();
 if(!row)return error('workspace_unavailable',503);
 return json({data:{mode:'demo',version:2,services:services.results.map(r=>JSON.parse(r.payload)),contracts:contracts.results.map(r=>JSON.parse(r.payload)),events:events.results.map(r=>JSON.parse(r.payload)),seed:initial,state:JSON.parse(row.payload),revision:row.revision}});
}
// Public allowlist; product scope is fixed by the private ProductionSecurity binding.
const routes=new Map([
 ['/core/auth/supabase/exchange',['POST','/v1/auth/supabase/exchange']],
 ['/core/identity',['GET','/v1/auth/me']],
 ['/core/session/activity',['POST','/v1/auth/session/activity']],
 ['/core/session/revoke',['POST','/v1/auth/session/revoke']],
]);
export async function handle(request,env){
 const url=new URL(request.url),origin=request.headers.get('Origin');
 const allowed=!!origin&&(env.ALLOWED_ORIGIN||'').split(',').map(s=>s.trim()).includes(origin);
 const requestId=crypto.randomUUID();
 const finish=(response)=>{const h=new Headers(response.headers);
  for(const key of [...h.keys()])if(key.toLowerCase().startsWith('access-control-'))h.delete(key);
  if(allowed){h.set('Access-Control-Allow-Origin',origin);h.set('Vary','Origin');h.set('Access-Control-Allow-Methods','GET,POST,OPTIONS');h.set('Access-Control-Allow-Headers','Authorization,Content-Type');h.set('Access-Control-Expose-Headers','X-Request-Id');}
  h.set('Cache-Control','no-store');h.set('X-Content-Type-Options','nosniff');h.set('X-Request-Id',requestId);return new Response(response.body,{status:response.status,headers:h});};
 const json=(data,status=200)=>finish(Response.json(data,{status}));
 const error=(code,status)=>json({error:{code,requestId}},status);
 if(origin&&!allowed)return error('origin_not_allowed',403);
 const path=url.pathname;
 const isWorkspace=['/demo/overview','/workspace','/profile/billing'].includes(path);
 const methodAllowed=path==='/profile/billing'?['GET','POST']:path==='/workspace'?['POST']:['GET'];
 const route=isWorkspace?[request.method,'/v1/auth/me']:routes.get(path);
 if(request.method==='OPTIONS')return route?finish(new Response(null,{status:204})):error('route_not_found',404);
 if(url.pathname==='/health'&&request.method==='GET')return json({status:env.SECURITY?'ok':'unavailable',product:'production',security:env.SECURITY?'bound':'not_configured'},env.SECURITY?200:503);
 if(!route)return error('route_not_found',404);
 if(isWorkspace?!methodAllowed.includes(request.method):request.method!==route[0])return error('method_not_allowed',405);
 if(!request.headers.get('Authorization')?.match(/^Bearer [^\s]+$/i))return error('authentication_required',401);
 if(!env.SECURITY)return error('security_service_unavailable',503);
 const headers=new Headers();
 for(const key of ['authorization','accept','content-type']){const value=request.headers.get(key);if(value)headers.set(key,value);}
 const ip=request.headers.get('CF-Connecting-IP');if(ip)headers.set('X-JenLow-Client-IP',ip);
 try{const result=await env.SECURITY.fetch(new Request('https://middleware.internal'+route[1],{method:isWorkspace?'GET':route[0],headers}));if(!isWorkspace)return finish(result);if(!result.ok)return finish(result);const body=await result.json();if(body?.user?.product!=='production'||body?.user?.account_status!=='active'||!body?.user?.profile_id)return error('not_authenticated',401);return await workspace(request,env,body.user,path,json,error);}catch{return error('security_service_unavailable',503);}
}
export default {fetch:handle};
