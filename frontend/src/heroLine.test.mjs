import test from 'node:test';
import assert from 'node:assert/strict';
import {figurePath,linePoints,LOOP_MS} from './heroLine.ts';
test('one continuous finite stroke from outside left to outside right at all phases',()=>{for(const [w,h,c] of [[1440,210,false],[390,166,true],[768,210,false]])for(let ms=0;ms<LOOP_MS;ms+=250){const d=figurePath(w,h,ms,c),p=linePoints(w,h,ms,c);assert.equal((d.match(/\bM\b/g)||[]).length,1);assert.ok(!/NaN|Infinity/.test(d));assert.equal(p[0][0],-8);assert.equal(p.at(-1)[0],w+8);assert.equal(p.length,138);}});
test('five distinct figures; all five full-width keyframes differ',()=>{const p=Array.from({length:5},(_,i)=>figurePath(1440,210,i*7000,false));assert.equal(new Set(p).size,5);});
test('left side moves while the figure is held and throughout transitions',()=>{for(let i=0;i<5;i++){const a=linePoints(1440,210,i*7000,false);const b=linePoints(1440,210,i*7000+1800,false);assert.ok(a.slice(1,10).some((p,j)=>Math.abs(p[1]-b[j+1][1])>.1));const c=linePoints(1440,210,i*7000+5800,false);assert.ok(a.slice(1,10).some((p,j)=>Math.abs(p[1]-c[j+1][1])>.1));}});
test('seamless repeat including left and right curves',()=>{assert.equal(figurePath(1440,210,0,false),figurePath(1440,210,LOOP_MS,false));const a=linePoints(1440,210,LOOP_MS-1,false),b=linePoints(1440,210,0,false);assert.ok(a.every((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])<.1));});
