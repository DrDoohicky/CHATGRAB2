import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPublicPortal } from '../src/portal-route';

test('public entry leaves every old page link and explicit app route in the workspace', () => {
  assert.equal(isPublicPortal({pathname:'/',search:''}),true);
  assert.equal(isPublicPortal({pathname:'/',search:'?utm_source=atlas'}),true);
  for(const page of ['capture','analyze','export','library','guide','settings','']) {
    assert.equal(isPublicPortal({pathname:'/',search:'?page='+page}),false);
  }
  for(const pathname of ['/app','/app/']) assert.equal(isPublicPortal({pathname,search:''}),false);
});
