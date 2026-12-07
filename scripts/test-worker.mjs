#!/usr/bin/env node
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const originalFetch = globalThis.fetch;

async function runTests() {
  let passed = 0;

  // 1. Static asset passthrough
  {
    let assetFetched = false;
    const env = {
      ASSETS: {
        async fetch() {
          assetFetched = true;
          return new Response('<html>ok</html>', { status: 200 });
        },
      },
    };
    const res = await worker.fetch(new Request('https://mydazzle.in/collections/'), env);
    assert.equal(res.status, 200);
    assert.equal(assetFetched, true);
    passed += 1;
  }

  // 2. Inquiry validation: missing required fields
  {
    const req = new Request('https://mydazzle.in/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: '', message: '' }),
    });
    const res = await worker.fetch(req, {});
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.ok, false);
    passed += 1;
  }

  // 3. Inquiry validation: missing both email and phone
  {
    const req = new Request('https://mydazzle.in/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: 'Priya', message: 'Interested in oval solitaire.' }),
    });
    const res = await worker.fetch(req, {});
    assert.equal(res.status, 400);
    passed += 1;
  }

  // 4. Inquiry honeypot traps spam without invoking outbound delivery
  {
    let outboundCalls = 0;
    globalThis.fetch = async () => {
      outboundCalls += 1;
      return new Response('{}', { status: 200 });
    };
    const req = new Request('https://mydazzle.in/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@example.com',
        message: 'spam',
        'bot-field': 'http://spam.example',
      }),
    });
    const res = await worker.fetch(req, { RESEND_API_KEY: 're_test', INQUIRY_WEBHOOK_URL: 'https://hook.example' });
    assert.equal(res.status, 200);
    assert.equal(outboundCalls, 0);
    globalThis.fetch = originalFetch;
    passed += 1;
  }

  // 5. Inquiry JSON submission delivers via Resend + Webhook and returns reference + WhatsApp URL
  {
    const outboundUrls = [];
    globalThis.fetch = async (url) => {
      outboundUrls.push(String(url));
      return new Response(JSON.stringify({ id: 'msg_123' }), { status: 200 });
    };
    const req = new Request('https://mydazzle.in/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: 'Ananya Sharma',
        email: 'ananya@example.com',
        phone: '+91 9876543210',
        productId: 'oval-solitaire-laboratory-grown-diamond-ring',
        productName: 'Oval Solitaire Laboratory-Grown Diamond Ring',
        productPath: '/collections/rings/oval-solitaire-laboratory-grown-diamond-ring/',
        subject: 'Consultation Request: Oval Solitaire Ring',
        message: 'Looking for 1.25ct in 18K Yellow Gold, size 12, delivery to Patna.',
      }),
    });
    const res = await worker.fetch(req, {
      RESEND_API_KEY: 're_test',
      INQUIRY_WEBHOOK_URL: 'https://hooks.example.com/dazzle',
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.match(body.referenceId, /^DZL-\d{8}-[0-9A-F]{4}$/);
    assert.equal(body.delivered, true);
    assert.deepEqual(body.channels, ['resend', 'webhook']);
    assert.ok(body.whatsappUrl.startsWith('https://wa.me/919471499233?text='));
    assert.equal(outboundUrls.length, 2);
    globalThis.fetch = originalFetch;
    passed += 1;
  }

  // 6. Inquiry plain HTML form POST redirects 303 to /thank-you/?ref=...
  {
    const params = new URLSearchParams({
      name: 'Rohan',
      phone: '+91 9811111111',
      productTitle: 'Custom Engagement Ring',
      message: 'Need 1.5ct emerald cut solitaire.',
    });
    const req = new Request('https://mydazzle.in/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'text/html' },
      body: params.toString(),
    });
    const res = await worker.fetch(req, {});
    assert.equal(res.status, 303);
    const location = res.headers.get('location') || '';
    assert.match(location, /^https:\/\/mydazzle\.in\/thank-you\/\?ref=DZL-/);
    passed += 1;
  }

  // 7. /api/auth without secrets returns 503 setup guidance
  {
    const res = await worker.fetch(new Request('https://mydazzle.in/api/auth'), {});
    assert.equal(res.status, 503);
    const html = await res.text();
    assert.ok(html.includes('GITHUB_CLIENT_ID'));
    passed += 1;
  }

  // 8. /api/auth redirects to GitHub with state cookie, and /api/auth/callback enforces CSRF state + exchanges token
  {
    const env = { GITHUB_CLIENT_ID: 'cid_123', GITHUB_CLIENT_SECRET: 'csec_456' };
    const startRes = await worker.fetch(new Request('https://mydazzle.in/api/auth?scope=repo'), env);
    assert.equal(startRes.status, 302);
    const redirectLocation = new URL(startRes.headers.get('location'));
    assert.equal(redirectLocation.origin, 'https://github.com');
    assert.equal(redirectLocation.searchParams.get('client_id'), 'cid_123');
    const state = redirectLocation.searchParams.get('state');
    assert.ok(state && state.length > 10);
    const setCookie = startRes.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes(`dazzle_oauth_state=${encodeURIComponent(state)}`));

    // Bad state rejected
    const badCb = await worker.fetch(
      new Request(`https://mydazzle.in/api/auth/callback?code=abc&state=wrong`, {
        headers: { Cookie: `dazzle_oauth_state=${encodeURIComponent(state)}` },
      }),
      env
    );
    assert.equal(badCb.status, 400);

    // Valid state exchanges token and emits Decap CMS postMessage handshake
    globalThis.fetch = async (url) => {
      assert.equal(String(url), 'https://github.com/login/oauth/access_token');
      return new Response(JSON.stringify({ access_token: 'gho_test_token_123' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };
    const okCb = await worker.fetch(
      new Request(`https://mydazzle.in/api/auth/callback?code=goodcode&state=${encodeURIComponent(state)}`, {
        headers: { Cookie: `dazzle_oauth_state=${encodeURIComponent(state)}` },
      }),
      env
    );
    assert.equal(okCb.status, 200);
    const okHtml = await okCb.text();
    assert.ok(okHtml.includes('authorizing:github'));
    assert.ok(okHtml.includes('authorization:github:success'));
    assert.ok(okHtml.includes('gho_test_token_123'));
    globalThis.fetch = originalFetch;
    passed += 1;
  }

  console.log(`✓ All ${passed} Cloudflare Worker tests passed.`);
}

runTests().catch((error) => {
  globalThis.fetch = originalFetch;
  console.error('Worker test failed:', error);
  process.exit(1);
});
