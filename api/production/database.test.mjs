import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {handle} from './worker.mjs';
function setup(){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec("PRAGMA foreign_keys=ON; CREATE TABLE product_profiles(id TEXT PRIMARY KEY,product TEXT NOT NULL); INSERT INTO product_profiles VALUES ('profile-a','production'),('profile-b','production'),('network-a','network');");
 sqlite.exec(readFileSync(new URL('./migrations/0001_production_workspace.sql',import.meta.url),'utf8'));
 sqlite.exec(readFileSync(new URL('./migrations/seed_preview.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){const stmt=sqlite.prepare(sql);const wrap=(args=[])=>({first:async()=>stmt.get(...args)||null,all:async()=>({results:stmt.all(...args)}),run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}})});return {...wrap(),bind:(...args)=>wrap(args)};}};
 const env={DB,ALLOWED_ORIGIN:'https://production.jenlow.net',SECURITY:{fetch:async r=>{const token=r.headers.get('authorization');const ids={'Bearer a':'profile-a','Bearer b':'profile-b','Bearer network':'network-a'};if(!ids[token])return Response.json({error:'not_authenticated'},{status:401});return Response.json({user:{profile_id:ids[token],product:token==='Bearer network'?'network':'production',account_status:'active'}});}}};
 const call=async(path,token='a',body)=>{const response=await handle(new Request('https://api-production.jenlow.net'+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})}),env);return {status:response.status,body:await response.json()};};
 return {sqlite,call};
}
test('real SQLite schema: seeds, isolated profile billing, cart and request transactions, stale writes',async()=>{const {sqlite,call}=setup();try{
 const a=await call('/demo/overview');assert.equal(a.status,200);assert.equal(a.body.data.services.length,11);assert.equal(a.body.data.contracts.length,13);assert.equal(a.body.data.events.length,2);
 const b=await call('/demo/overview','b');assert.equal(b.status,200);
 const state=a.body.data.state,sv=a.body.data.services.find(x=>x.id==='JL-01');
 state.cart.push({id:'local',serviceId:sv.id,amount:1,title:'untrusted',answers:{'Nombre de personnes':'2'},slot:'2026-12-05 11:00'});
 assert.equal((await call('/workspace','a',{revision:0,state})).status,200);
 assert.equal((await call('/workspace','a',{revision:0,state})).status,409);
 const submit=await call('/cart/submit','a',{revision:1});assert.equal(submit.status,200);
 const request=submit.body.state.requests[0];assert.equal(request.amount,66);assert.equal(request.caution,66);
 const signature=submit.body.state.inbox.find(m=>m.ref===request.id);
 const signed=await call('/requests/advance','a',{revision:2,messageId:signature.id});assert.equal(signed.status,200);
 const pay=signed.body.state.inbox.find(m=>m.ref===request.id&&m.kind==='payment');
 const confirmed=await call('/requests/advance','a',{revision:3,messageId:pay.id});assert.equal(confirmed.status,200);assert.equal(confirmed.body.state.requests[0].status,'confirmed');
 assert.equal((await call('/requests/advance','a',{revision:4,messageId:pay.id})).status,400);
 assert.equal((await call('/demo/overview','b')).body.data.state.requests.length,b.body.data.state.requests.length);
 const fields={first_name:'Test',last_name:'Client',address_line1:'Rue de test',address_line2:'',postal_code:'00000',city:'Ville test',country:'FR',company:'',vat_number:''};
 assert.equal((await call('/profile/billing','a',fields)).status,200);
 assert.deepEqual((await call('/profile/billing','a')).body.data,fields);
 assert.equal((await call('/profile/billing','b')).body.data.first_name,'');
 assert.equal((await call('/profile/billing','network')).status,401);
 assert.equal((await call('/workspace','network',{revision:0,state})).status,401);
 sqlite.exec('DELETE FROM prod_preview_workspaces; DELETE FROM prod_preview_events; DELETE FROM prod_preview_seed;');
 assert.equal((await call('/profile/billing','a')).body.data.first_name,'Test');
 const clean=await call('/demo/overview','a');assert.equal(clean.body.data.state.requests.length,0);assert.equal(clean.body.data.events.length,0);assert.equal(clean.body.data.services.length,11);
 }finally{sqlite.close();}});

test('date-specific availability uses D1 catalogue and the authenticated workspace',async()=>{const {sqlite,call}=setup();try{
 sqlite.exec(readFileSync(new URL('./migrations/0003_autonomous_questionnaire.sql',import.meta.url),'utf8'));
 const a=await call('/demo/overview');assert.equal(a.body.data.services.find(v=>v.id==='JL-01').fields.length,1);
 const d=new Date();d.setUTCDate(d.getUTCDate()+14);while(d.getUTCDay()!==6)d.setUTCDate(d.getUTCDate()+1);const date=d.toISOString().slice(0,10);
 const path='/availability?service=JL-01&date='+date;
 const avail=await call(path);assert.equal(avail.status,200);assert.ok(avail.body.data.includes(date+' 08:00'));
 const state=a.body.data.state;state.requests.push({id:'local-confirmed',serviceId:'JL-02',status:'confirmed',slot:date+' 08:00'});
 assert.equal((await call('/workspace','a',{revision:0,state})).status,200);
 assert.ok(!(await call(path)).body.data.includes(date+' 08:00'));
 assert.ok((await call(path,'b')).body.data.includes(date+' 08:00'));
 assert.equal((await call(path,'network')).status,401);
 assert.equal((await call('/availability?service=JL-01&date=2026-02-31')).status,400);
 const billing={first_name:'Test',last_name:'Client',address_line1:'Rue de test',address_line2:'',postal_code:'75001',city:'Paris',country:'Atlantis',company:'',vat_number:''};
 assert.equal((await call('/profile/billing','a',billing)).status,400);
 assert.equal((await call('/profile/billing','a',{...billing,country:'FR',vat_number:'FRABC'})).status,400);
 assert.equal((await call('/profile/billing','a',{...billing,country:'FR',vat_number:'FR 12 123456789'})).status,200);
 assert.equal((await call('/profile/billing','a')).body.data.vat_number,'FR12123456789');
 }finally{sqlite.close();}});
