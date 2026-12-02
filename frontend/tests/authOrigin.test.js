import assert from 'node:assert/strict';
import test from 'node:test';
import { getLocalAuthUrl, usePopupForHost } from '../src/utils/authOrigin.js';

test('the local preview moves the loopback IP to the Firebase-authorized host', () => {
    assert.equal(
        getLocalAuthUrl('http://127.0.0.1:5175/login?next=timer#form'),
        'http://localhost:5175/login?next=timer#form',
    );
});

test('the canonical local hostname and Vercel URLs need no rewrite', () => {
    assert.equal(getLocalAuthUrl('http://localhost:5175/signup'), null);
    assert.equal(getLocalAuthUrl('https://study-buddy-pro-ai-coach.vercel.app/login'), null);
});

test('local sign-in uses a popup and Vercel sign-in uses a redirect', () => {
    assert.equal(usePopupForHost('localhost'), true);
    assert.equal(usePopupForHost('study-buddy-pro-ai-coach.vercel.app'), false);
});
