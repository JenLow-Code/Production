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
 const route=routes.get(url.pathname);
 if(request.method==='OPTIONS')return route?finish(new Response(null,{status:204})):error('route_not_found',404);
 if(url.pathname==='/health'&&request.method==='GET')return json({status:env.SECURITY?'ok':'unavailable',product:'production',security:env.SECURITY?'bound':'not_configured'},env.SECURITY?200:503);
 if(!route)return error('route_not_found',404);
 if(request.method!==route[0])return error('method_not_allowed',405);
 if(!request.headers.get('Authorization')?.match(/^Bearer [^\s]+$/i))return error('authentication_required',401);
 if(!env.SECURITY)return error('security_service_unavailable',503);
 const headers=new Headers();
 for(const key of ['authorization','accept','content-type']){const value=request.headers.get(key);if(value)headers.set(key,value);}
 const ip=request.headers.get('CF-Connecting-IP');if(ip)headers.set('X-JenLow-Client-IP',ip);
 try{return finish(await env.SECURITY.fetch(new Request('https://middleware.internal'+route[1],{method:route[0],headers})));}catch{return error('security_service_unavailable',503);}
}
export default {fetch:handle};
