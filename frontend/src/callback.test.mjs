import test from 'node:test';
import assert from 'node:assert/strict';
import {isAuthCallback} from './callback.ts';
const origin='https://production.jenlow.net';
test('canonical root preserves the OAuth authorization code',()=>assert.equal(isAuthCallback(origin+'/?code=fixture'),true));
test('exact and trailing slash callback',()=>{assert.equal(isAuthCallback(origin+'/auth/callback?code=fixture'),true);assert.equal(isAuthCallback(origin+'/auth/callback/?code=fixture'),true);});
test('provider errors are surfaced even after canonicalization',()=>{assert.equal(isAuthCallback(origin+'/?error=access_denied'),true);assert.equal(isAuthCallback(origin+'/#error=access_denied'),true);});
test('normal root and private navigation are not callbacks',()=>{assert.equal(isAuthCallback(origin+'/'),false);assert.equal(isAuthCallback(origin+'/#/projets'),false);assert.equal(isAuthCallback(origin+'/other?code=fixture'),false);});
