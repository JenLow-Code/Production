// Preview-only transition engine. No real payment, signature, booking or role grants.
const err=(code)=>{const e=new Error(code);e.code=code;throw e;};
const msg=(title,body,kind,ref)=>({id:crypto.randomUUID(),title,body,kind,ref,read:false,done:kind==='info'});
const money=n=>n===null?'Sur demande':n.toLocaleString('fr-FR')+' €';
const studio=[[8,11,14,17],[8,11,14],[8,11,14,17],[8,11,14,17,20],[8,11,14,17,20],[8,11,14,17,20],[14,17]];
const accompanied=[[17],[],[17],[17,20],[14,17,20],[8,11,14,17,20],[14,17]];
function validSlot(service,slot){
 if(!['studio','distribution','quote','eventquote'].includes(service.kind))return true;
 if(typeof slot!=='string'||!/^\d{4}-\d{2}-\d{2} \d{2}:00$/.test(slot))return false;
 const [date,time]=slot.split(' '),d=new Date(date+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)return false;
 const day=(d.getUTCDay()+6)%7,h=Number(time.slice(0,2));
 if(service.kind==='studio')return (service.id==='JL-01'?studio:accompanied)[day].includes(h);
 if(service.kind==='distribution')return [2,3].includes(day)&&[9,11,14,16].includes(h);
 let hours=[[19],[],[19],[19],[14,16],[14,16],[14,16]][day];
 if(service.kind==='eventquote'&&[2,3].includes(day))hours=[9,11,14,16,...hours];
 return hours.includes(h);
}
export function submitCart(state,services,contracts){
 if(!state.cart.length)err('cart_empty');
 if(state.cart.length>30)err('cart_limit');
 const requests=state.cart.map(item=>{
  let sv=services.find(v=>v.id===item.serviceId);
  if(!sv&&item.serviceId==='JL-12'){const c=contracts.find(v=>v.id==='JL-12');if(c)sv={...c,kind:'subscription',amount:null,caution:66,deposit:0};}
  if(!sv)err('service_unavailable');
  if(!item.answers||typeof item.answers!=='object'||Array.isArray(item.answers))err('invalid_answers');
  const answers={};
  for(const field of sv.fields){const value=item.answers[field];if(value!==undefined&&(typeof value!=='string'||value.length>4000))err('invalid_answers');if(!field.includes('facultatif')&&(!value||!value.trim()))err('missing_answers');if(value)answers[field]=value.trim();}
  if(sv.id==='JL-01'&&(!/^\d+$/.test(answers['Nombre de personnes']||'')||Number(answers['Nombre de personnes'])<1||Number(answers['Nombre de personnes'])>999))err('invalid_people');
  if(!validSlot(sv,item.slot))err('invalid_slot');
  if(sv.kind==='studio'&&state.requests.some(r=>r.status==='confirmed'&&r.slot===item.slot&&['JL-01','JL-02'].includes(r.serviceId)))err('slot_unavailable');
  return {id:crypto.randomUUID(),serviceId:sv.id,title:sv.title,status:['distribution','quote','eventquote'].includes(sv.kind)?'consultation':sv.kind==='subscription'?'offer':'signature',answers,slot:typeof item.slot==='string'?item.slot:'',amount:sv.amount,caution:sv.caution,deposit:sv.deposit};
 });
 return {...state,cart:[],requests:[...requests,...state.requests],inbox:[...requests.map(r=>msg(r.title,r.status==='consultation'?'Consultation à confirmer.':r.status==='offer'?'Votre demande est en cours d’étude.':'Votre récapitulatif contractuel est prêt.',r.status,r.id)),...state.inbox]};
}
function projectFor(r){return {id:crypto.randomUUID(),requestId:r.id,title:r.answers[Object.keys(r.answers)[0]]||r.title,serviceId:r.serviceId,status:'En cours',stage:'Préparation',corrections:0,directions:0,accepted:false,paid:false,documents:[],versions:[],participants:['Client','JenLow']};}
function agendaFor(r){const [date,time]=r.slot.split(' ');const end=['JL-01','JL-02'].includes(r.serviceId)?String(Number(time.slice(0,2))+3).padStart(2,'0')+':00':'À définir';return {id:crypto.randomUUID(),title:r.title,date,time:time+'–'+end,type:'Production',personal:false};}
export function advanceRequest(state,services,command){
 const m=state.inbox.find(x=>x.id===command.messageId&&!x.done);
 if(!m)err('action_unavailable');
 const r=state.requests.find(x=>x.id===m.ref);
 if(!r||r.status!==(m.kind==='translation-review'?'review':m.kind))err('invalid_transition');
 const sv=services.find(x=>x.id===r.serviceId);
 const serviceKind=sv?.kind||(r.serviceId==='JL-12'?'subscription':'');
 let next,kind,title,body,changed={...r},createProject=false,addAgenda=false;
 switch(m.kind){
 case 'signature':
  if(r.amount===null)err('quote_required');
  if(r.amount===0){next='confirmed';kind='info';title='Accord enregistré';body='Aucun paiement.';}
  else{next='payment';kind='payment';title='Règlement simulé — '+r.title;body=r.caution?'Prix + dépôt : '+money(r.amount+r.caution):r.deposit?'Acompte : '+money(r.deposit):money(r.amount);}break;
 case 'consultation':
  next=serviceKind==='distribution'?'signature':'offer';kind=next;title='Entretien — '+r.title;body=serviceKind==='distribution'?'Consultation confirmée ; signature puis acompte.':'Préparation de l’offre par JenLow.';createProject=serviceKind==='eventquote';break;
 case 'offer':
  if(r.amount===null){const amount=command.offerAmount;if(typeof amount!=='number'||!Number.isFinite(amount)||amount<=0||amount>1000000||Math.abs(amount*100-Math.round(amount*100))>1e-6)err('invalid_quote');changed.amount=amount;if(serviceKind==='quote'){const first=command.firstPayment;if(typeof first!=='number'||!Number.isFinite(first)||first<=0||first>amount||Math.abs(first*100-Math.round(first*100))>1e-6)err('invalid_first_payment');changed.deposit=first;}}
  next='signature';kind='signature';title='Récapitulatif — '+r.title;body='Consultez les conditions du scénario avant de simuler la signature.';break;
 case 'payment':
  if(serviceKind==='studio'&&r.slot&&state.requests.some(x=>x.id!==r.id&&x.status==='confirmed'&&x.slot===r.slot&&['JL-01','JL-02'].includes(x.serviceId)))err('slot_unavailable');
  next=serviceKind==='studio'||serviceKind==='subscription'?'confirmed':serviceKind==='translation'?'translation':'active';kind=next==='translation'?'translation':'info';title=next==='translation'?'Traduction en traitement':'Confirmation';body=next==='translation'?'Délai de référence : 48 h après validation du dossier.':'Règlement simulé, aucun débit réel.';createProject=['deposit','distribution','quote'].includes(serviceKind);addAgenda=['studio','distribution'].includes(serviceKind);break;
 case 'translation':next='review';kind='translation-review';title='Traduction livrée';body='Exemple de traduction à valider.';break;
 case 'translation-review':next='completed';kind='info';title='Traduction validée';body='Aucun projet créé.';break;
 default:err('invalid_transition');
 }
 let projects=state.projects,agenda=state.agenda;
 if(createProject&&!projects.some(p=>p.requestId===r.id))projects=[...projects,projectFor(changed)];
 if(addAgenda&&r.slot&&!agenda.some(a=>a.date+' '+a.time.split('–')[0]===r.slot))agenda=[...agenda,agendaFor(r)];
 return {...state,requests:state.requests.map(q=>q.id===r.id?{...changed,status:next}:q),projects,agenda,inbox:[msg(title,body,kind,r.id),...state.inbox.map(z=>z.id===m.id?{...z,read:true,done:true}:z)]};
}

const COUNTRY_CODES=new Set('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' '));
const countryNames=new Intl.DisplayNames(['fr'],{type:'region'});
const englishNames=new Intl.DisplayNames(['en'],{type:'region'});
export function countryCode(value){
 const normalized=value.trim().toUpperCase();
 if(COUNTRY_CODES.has(normalized))return normalized;
 for(const code of COUNTRY_CODES)if(countryNames.of(code)?.toUpperCase()===normalized||englishNames.of(code)?.toUpperCase()===normalized)return code;
 return '';
}
const vatPatterns={AT:/^ATU\d{8}$/,BE:/^BE[01]\d{9}$/,BG:/^BG\d{9,10}$/,CY:/^CY\d{8}[A-Z]$/,CZ:/^CZ\d{8,10}$/,DE:/^DE\d{9}$/,DK:/^DK\d{8}$/,EE:/^EE\d{9}$/,EL:/^EL\d{9}$/,ES:/^ES[A-Z0-9]\d{7}[A-Z0-9]$/,FI:/^FI\d{8}$/,FR:/^FR[0-9A-HJ-NP-Z]{2}\d{9}$/,HR:/^HR\d{11}$/,HU:/^HU\d{8}$/,IE:/^IE(?:\d{7}[A-Z]{1,2}|\d[A-Z0-9+]\d{5}[A-Z])$/,IT:/^IT\d{11}$/,LT:/^LT(?:\d{9}|\d{12})$/,LU:/^LU\d{8}$/,LV:/^LV\d{11}$/,MT:/^MT\d{8}$/,NL:/^NL\d{9}B\d{2}$/,PL:/^PL\d{10}$/,PT:/^PT\d{9}$/,RO:/^RO\d{2,10}$/,SE:/^SE\d{12}$/,SI:/^SI\d{8}$/,SK:/^SK\d{10}$/,GB:/^GB(?:\d{9}|\d{12}|(?:GD|HA)\d{3})$/,XI:/^XI(?:\d{9}|\d{12})$/,NO:/^NO\d{9}MVA$/};
export function normalizeVat(value){
 const v=value.toUpperCase().replace(/[\s.\-]/g,'');
 if(!v)return '';
 if(/^CHE\d{9}(TVA|IVA|MWST)$/.test(v))return v;
 return vatPatterns[v.slice(0,2)]?.test(v)?v:null;
}
export function normalizeBilling(body){
 const out={...body};for(const k of Object.keys(out))out[k]=out[k].trim();
 const country=countryCode(out.country);
 if(!country)err('invalid_country');out.country=country;
 const vat=normalizeVat(out.vat_number);if(vat===null)err('invalid_vat');out.vat_number=vat;
 if(!out.first_name||!out.last_name||!out.address_line1||!out.city||!out.postal_code)err('missing_billing');
 if(country==='FR'&&!/^\d{5}$/.test(out.postal_code)||country==='CH'&&!/^\d{4}$/.test(out.postal_code)||country==='DE'&&!/^\d{5}$/.test(out.postal_code))err('invalid_postal');
 return out;
}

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
   return json({data:row?{...row,country:countryCode(row.country)||''}:emptyBilling()});
  }
  let body;try{body=await readJson(request);}catch{return error('invalid_input',400);}
  if(!body||Object.keys(body).some(k=>!billingFields.includes(k))||!billingFields.every(k=>typeof body[k]==='string'&&body[k].length<=(k==='address_line1'||k==='address_line2'?250:120)))return error('invalid_input',400);
  let normalized;try{normalized=normalizeBilling(body);}catch(e){return error(e.code||'invalid_input',400);}const vals=billingFields.map(k=>normalized[k]);
  await db.prepare('INSERT INTO prod_billing_profiles (profile_id,first_name,last_name,address_line1,address_line2,postal_code,city,country,company,vat_number) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(profile_id) DO UPDATE SET first_name=excluded.first_name,last_name=excluded.last_name,address_line1=excluded.address_line1,address_line2=excluded.address_line2,postal_code=excluded.postal_code,city=excluded.city,country=excluded.country,company=excluded.company,vat_number=excluded.vat_number,updated_at=CURRENT_TIMESTAMP').bind(profile,...vals).run();
  return json({data:Object.fromEntries(billingFields.map((k,i)=>[k,vals[i]]))});
 }
 if(path==='/availability'){
  const q=new URL(request.url).searchParams,id=q.get('service'),date=q.get('date');
  if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date))return error('invalid_slot',400);
  const day=new Date(date+'T12:00:00Z');if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date)return error('invalid_slot',400);
  const catalog=await db.prepare('SELECT payload FROM prod_catalog WHERE id=?').bind(id).first();
  if(!catalog)return error('service_unavailable',404);
  const service=JSON.parse(catalog.payload);
  if(!['studio','distribution','quote','eventquote'].includes(service.kind))return error('invalid_slot',400);
  const row=await db.prepare('SELECT payload FROM prod_preview_workspaces WHERE profile_id=?').bind(profile).first();
  const state=row?JSON.parse(row.payload):EMPTY;
  const now=new Date();const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);const part=k=>parts.find(p=>p.type===k)?.value||'';
  const today=part('year')+'-'+part('month')+'-'+part('day'),nowTime=part('hour')+':'+part('minute');
  const slots=Array.from({length:24},(_,h)=>date+' '+String(h).padStart(2,'0')+':00').filter(slot=>validSlot(service,slot)&&(date>today||date===today&&slot.slice(11)>nowTime)&&!state.requests.some(r=>r.status==='confirmed'&&r.slot===slot&&(service.kind!=='studio'||['JL-01','JL-02'].includes(r.serviceId))));
  return json({data:slots});
 }
 if(path==='/cart/submit'||path==='/requests/advance'){
  let command;try{command=await readJson(request);}catch{return error('invalid_input',400);}
  if(!command||!Number.isSafeInteger(command.revision)||command.revision<0)return error('invalid_input',400);
  const row=await db.prepare('SELECT revision,payload FROM prod_preview_workspaces WHERE profile_id=?').bind(profile).first();
  if(!row||row.revision!==command.revision)return error('workspace_conflict',409);
  const [services,contracts]=await Promise.all([db.prepare('SELECT payload FROM prod_catalog ORDER BY sort_order').all(),db.prepare('SELECT payload FROM prod_contract_refs ORDER BY sort_order').all()]);
  let next;try{const current=JSON.parse(row.payload);next=path==='/cart/submit'?submitCart(current,services.results.map(r=>JSON.parse(r.payload)),contracts.results.map(r=>JSON.parse(r.payload))):advanceRequest(current,services.results.map(r=>JSON.parse(r.payload)),command);}catch(e){return error(typeof e.code==='string'?e.code:'invalid_transition',400);}
  if(!validState(next)||new TextEncoder().encode(JSON.stringify(next)).length>256000)return error('workspace_limit',400);
  const result=await db.prepare('UPDATE prod_preview_workspaces SET payload=?,revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE profile_id=? AND revision=?').bind(JSON.stringify(next),profile,command.revision).run();
  if(result.meta?.changes!==1)return error('workspace_conflict',409);
  return json({state:next,revision:command.revision+1});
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
 const isWorkspace=['/demo/overview','/workspace','/profile/billing','/cart/submit','/requests/advance','/availability'].includes(path);
 const methodAllowed=path==='/profile/billing'?['GET','POST']:['/workspace','/cart/submit','/requests/advance'].includes(path)?['POST']:['GET'];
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
