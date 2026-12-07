// worker/index.js
// Cloudflare Worker entrypoint for Dazzle (mydazzle.in).
// Static site files in ./dist are served directly by Cloudflare Static Assets (zero Worker cost).
// Dynamic API endpoints handled here:
//   - POST /api/inquiry       -> Consultation & custom jewellery inquiry delivery (Resend / Webhook + WhatsApp fallback)
//   - GET  /api/auth          -> Decap CMS GitHub OAuth start
//   - GET  /api/auth/callback -> Decap CMS GitHub OAuth callback

const DEFAULT_INQUIRY_TO = 'hello@mydazzle.in';
const DEFAULT_INQUIRY_FROM = 'Dazzle Concierge <concierge@mydazzle.in>';
const DEFAULT_WHATSAPP_NUMBER = '919471499233';
const OAUTH_STATE_COOKIE = 'dazzle_oauth_state';

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(value, maxLength = 500) {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    if (key) cookies[key] = decodeURIComponent(value);
  }
  return cookies;
}

function generateReferenceId() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `DZL-${y}${m}${d}-${suffix}`;
}

function buildWhatsAppUrl(inquiry, env) {
  const number = cleanText(env?.WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER, 20).replace(/\D/g, '') || DEFAULT_WHATSAPP_NUMBER;
  const lines = [
    `Hello Dazzle desk, I just submitted a consultation brief (Ref: ${inquiry.referenceId}).`,
    `Name: ${inquiry.name}`,
    inquiry.phone ? `Phone: ${inquiry.phone}` : '',
    inquiry.email ? `Email: ${inquiry.email}` : '',
    inquiry.productName ? `Design: ${inquiry.productName}` : '',
    inquiry.productPath ? `Catalogue link: https://mydazzle.in${inquiry.productPath}` : '',
    inquiry.subject ? `Subject: ${inquiry.subject}` : '',
    '',
    inquiry.message,
  ].filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));

  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

async function parseInquiryBody(request) {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('application/json')) {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return null;
    return body;
  }

  if (
    contentType.includes('application/x-www-form-urlencoded') ||
    contentType.includes('multipart/form-data')
  ) {
    const formData = await request.formData();
    const obj = {};
    for (const [key, value] of formData.entries()) {
      if (typeof value === 'string') obj[key] = value;
    }
    return obj;
  }

  return null;
}

async function sendViaResend(inquiry, env) {
  if (!env?.RESEND_API_KEY) return { sent: false, skipped: true };

  const toEmail = cleanText(env.INQUIRY_TO_EMAIL || DEFAULT_INQUIRY_TO, 200);
  const fromEmail = cleanText(env.INQUIRY_FROM_EMAIL || DEFAULT_INQUIRY_FROM, 200);
  const subjectLine = `[Dazzle ${inquiry.referenceId}] ${inquiry.subject || inquiry.productName || 'New Consultation Brief'}`;

  const textLines = [
    `Reference: ${inquiry.referenceId}`,
    `Form: ${inquiry.formType}`,
    `Submitted At (UTC): ${inquiry.submittedAt}`,
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email || 'Not provided'}`,
    `Phone / WhatsApp: ${inquiry.phone || 'Not provided'}`,
    inquiry.productName ? `Product: ${inquiry.productName} (${inquiry.productId || 'n/a'})` : '',
    inquiry.productPath ? `Product URL: https://mydazzle.in${inquiry.productPath}` : '',
    inquiry.sourcePage ? `Source Page: ${inquiry.sourcePage}` : '',
    `Subject: ${inquiry.subject || 'General Consultation'}`,
    '',
    'Message:',
    inquiry.message,
  ].filter(Boolean);

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;color:#2b2624;max-width:620px;line-height:1.6;">
      <p style="font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#8c7356;font-weight:700;margin:0 0 8px;">
        Dazzle India · Consultation Brief (${escapeHtml(inquiry.referenceId)})
      </p>
      <h2 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:500;">${escapeHtml(inquiry.subject || inquiry.productName || 'New Consultation Request')}</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">
        <tr><td style="padding:6px 0;color:#7b7169;width:140px;"><strong>Name</strong></td><td style="padding:6px 0;">${escapeHtml(inquiry.name)}</td></tr>
        <tr><td style="padding:6px 0;color:#7b7169;"><strong>Email</strong></td><td style="padding:6px 0;">${escapeHtml(inquiry.email || 'Not provided')}</td></tr>
        <tr><td style="padding:6px 0;color:#7b7169;"><strong>Phone / WhatsApp</strong></td><td style="padding:6px 0;">${escapeHtml(inquiry.phone || 'Not provided')}</td></tr>
        ${inquiry.productName ? `<tr><td style="padding:6px 0;color:#7b7169;"><strong>Design</strong></td><td style="padding:6px 0;">${escapeHtml(inquiry.productName)}</td></tr>` : ''}
        ${inquiry.productPath ? `<tr><td style="padding:6px 0;color:#7b7169;"><strong>Catalogue URL</strong></td><td style="padding:6px 0;"><a href="https://mydazzle.in${escapeHtml(inquiry.productPath)}">https://mydazzle.in${escapeHtml(inquiry.productPath)}</a></td></tr>` : ''}
        ${inquiry.sourcePage ? `<tr><td style="padding:6px 0;color:#7b7169;"><strong>Source Page</strong></td><td style="padding:6px 0;">${escapeHtml(inquiry.sourcePage)}</td></tr>` : ''}
      </table>
      <div style="background:#faf7f2;border:1px solid #e6ddd2;border-radius:10px;padding:14px 16px;white-space:pre-wrap;font-size:14px;">${escapeHtml(inquiry.message)}</div>
    </div>
  `;

  const payload = {
    from: fromEmail,
    to: [toEmail],
    subject: subjectLine,
    text: textLines.join('\n'),
    html,
  };
  if (inquiry.email) {
    payload.reply_to = inquiry.email;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Resend API ${response.status}: ${errText.slice(0, 200)}`);
  }

  return { sent: true, channel: 'resend' };
}

async function sendViaWebhook(inquiry, env) {
  if (!env?.INQUIRY_WEBHOOK_URL) return { sent: false, skipped: true };

  const response = await fetch(env.INQUIRY_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'dazzle.inquiry.submitted',
      ...inquiry,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Webhook ${response.status}: ${errText.slice(0, 200)}`);
  }

  return { sent: true, channel: 'webhook' };
}

async function handleInquiry(request, env) {
  const acceptsJson = (request.headers.get('accept') || '').includes('application/json');

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { Allow: 'POST, OPTIONS' },
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, { Allow: 'POST, OPTIONS' });
  }

  const raw = await parseInquiryBody(request);
  if (!raw) {
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400);
  }

  // Honeypot spam trap: silently succeed without triggering notifications.
  const honeypot = cleanText(raw['bot-field'] || raw.companyWebsite || '', 120);
  if (honeypot) {
    const ref = generateReferenceId();
    if (acceptsJson) {
      return jsonResponse({ ok: true, referenceId: ref, delivered: true, channels: [] }, 200);
    }
    return Response.redirect(new URL(`/thank-you/?ref=${encodeURIComponent(ref)}`, request.url).toString(), 303);
  }

  const name = cleanText(raw.name, 120);
  const email = cleanText(raw.email, 160);
  const phone = cleanText(raw.phone, 40);
  const productId = cleanText(raw.productId, 120);
  const productName = cleanText(raw.productName || raw.productTitle, 180);
  const productPath = cleanText(raw.productPath, 240);
  const sourcePage = cleanText(raw.sourcePage, 240);
  const formType = cleanText(raw['form-name'] || raw.formType || 'contact', 40);
  const subject = cleanText(
    raw.subject || raw.consultationTopic || (productName ? `Consultation Request: ${productName}` : ''),
    200
  );
  const message = cleanText(raw.message, 4000);

  if (!name || !message) {
    const errorMessage = 'Please provide your name and consultation details.';
    if (acceptsJson) return jsonResponse({ ok: false, error: errorMessage }, 400);
    return htmlResponse(`<p>${escapeHtml(errorMessage)} <a href="/contact/">Return to form</a></p>`, 400);
  }

  if (!email && !phone) {
    const errorMessage = 'Please provide either an email address or a phone/WhatsApp number so we can reply.';
    if (acceptsJson) return jsonResponse({ ok: false, error: errorMessage }, 400);
    return htmlResponse(`<p>${escapeHtml(errorMessage)} <a href="/contact/">Return to form</a></p>`, 400);
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const errorMessage = 'Please enter a valid email address.';
    if (acceptsJson) return jsonResponse({ ok: false, error: errorMessage }, 400);
    return htmlResponse(`<p>${escapeHtml(errorMessage)} <a href="/contact/">Return to form</a></p>`, 400);
  }

  const referenceId = generateReferenceId();
  const inquiry = {
    referenceId,
    formType,
    submittedAt: new Date().toISOString(),
    name,
    email,
    phone,
    subject,
    message,
    productId,
    productName,
    productPath: productPath.startsWith('/') ? productPath : '',
    sourcePage,
  };

  // Always emit structured telemetry in Worker logs so leads are auditable in Cloudflare Logs.
  console.log(JSON.stringify({ type: 'dazzle_inquiry', ...inquiry }));

  const channels = [];
  const deliveryErrors = [];

  for (const runner of [sendViaResend, sendViaWebhook]) {
    try {
      const result = await runner(inquiry, env);
      if (result.sent && result.channel) channels.push(result.channel);
    } catch (error) {
      console.error('Inquiry delivery channel error:', error?.message || error);
      deliveryErrors.push(error?.message || 'Delivery failed');
    }
  }

  const delivered = channels.length > 0;
  const whatsappUrl = buildWhatsAppUrl(inquiry, env);

  if (acceptsJson) {
    return jsonResponse(
      {
        ok: true,
        referenceId,
        delivered,
        channels,
        whatsappUrl,
        ...(deliveryErrors.length > 0 && !delivered ? { deliveryWarning: 'Email notification pending; WhatsApp handoff ready.' } : {}),
      },
      200
    );
  }

  const thankYouUrl = new URL('/thank-you/', request.url);
  thankYouUrl.searchParams.set('ref', referenceId);
  if (productName) thankYouUrl.searchParams.set('item', productName);
  return Response.redirect(thankYouUrl.toString(), 303);
}

function renderOAuthPostMessageHtml(status, content, targetOrigin) {
  const payload = JSON.stringify(content);
  const safeOrigin = JSON.stringify(targetOrigin);
  const messageType = status === 'success' ? 'authorization:github:success' : 'authorization:github:error';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex" />
    <title>Dazzle Admin Authentication</title>
  </head>
  <body style="font-family:system-ui,sans-serif;padding:24px;color:#2b2624;">
    <p>${status === 'success' ? 'Signing you in to Dazzle Admin…' : 'Authentication could not be completed.'}</p>
    <script>
      (function () {
        var targetOrigin = ${safeOrigin};
        var message = ${JSON.stringify(messageType)} + ':' + JSON.stringify(${payload});
        function receiveMessage(event) {
          if (event.origin !== targetOrigin) return;
          window.opener.postMessage(message, event.origin);
          window.removeEventListener('message', receiveMessage, false);
          window.close();
        }
        if (window.opener) {
          window.addEventListener('message', receiveMessage, false);
          window.opener.postMessage('authorizing:github', targetOrigin);
        }
      })();
    </script>
  </body>
</html>`;
}

function handleAuthStart(request, env) {
  const url = new URL(request.url);
  if (!env?.GITHUB_CLIENT_ID || !env?.GITHUB_CLIENT_SECRET) {
    return htmlResponse(
      `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>Dazzle Admin OAuth Setup</title></head>
      <body style="font-family:system-ui,sans-serif;max-width:600px;margin:48px auto;padding:0 20px;line-height:1.6;color:#2b2624;">
        <h1>GitHub OAuth not configured yet</h1>
        <p>Add <code>GITHUB_CLIENT_ID</code> and <code>GITHUB_CLIENT_SECRET</code> to your Cloudflare Worker secrets (<code>dazzle</code>) and set the GitHub OAuth App callback URL to <code>${escapeHtml(url.origin)}/api/auth/callback</code>.</p>
        <p>See <code>docs/ADMIN_WORKFLOW.md</code> for the 3-minute setup steps.</p>
      </body></html>`,
      503
    );
  }

  const state = crypto.randomUUID();
  const scope = cleanText(url.searchParams.get('scope') || 'repo,user', 100);
  const redirectUri = `${url.origin}/api/auth/callback`;

  const githubAuthorizeUrl = new URL('https://github.com/login/oauth/authorize');
  githubAuthorizeUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  githubAuthorizeUrl.searchParams.set('redirect_uri', redirectUri);
  githubAuthorizeUrl.searchParams.set('scope', scope);
  githubAuthorizeUrl.searchParams.set('state', state);

  const isHttps = url.protocol === 'https:';
  const cookieAttrs = [
    `${OAUTH_STATE_COOKIE}=${encodeURIComponent(state)}`,
    'Path=/api/auth',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=600',
    ...(isHttps ? ['Secure'] : []),
  ].join('; ');

  return new Response(null, {
    status: 302,
    headers: {
      Location: githubAuthorizeUrl.toString(),
      'Set-Cookie': cookieAttrs,
      'Cache-Control': 'no-store',
    },
  });
}

async function handleAuthCallback(request, env) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const oauthError = url.searchParams.get('error_description') || url.searchParams.get('error');
  const cookies = parseCookies(request.headers.get('cookie') || '');
  const clearCookie = `${OAUTH_STATE_COOKIE}=; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=0`;

  if (oauthError) {
    return htmlResponse(
      renderOAuthPostMessageHtml('error', { error: oauthError }, url.origin),
      400,
      { 'Set-Cookie': clearCookie }
    );
  }

  if (!code || !state || !cookies[OAUTH_STATE_COOKIE] || cookies[OAUTH_STATE_COOKIE] !== state) {
    return htmlResponse(
      renderOAuthPostMessageHtml('error', { error: 'Invalid or expired OAuth state parameter.' }, url.origin),
      400,
      { 'Set-Cookie': clearCookie }
    );
  }

  if (!env?.GITHUB_CLIENT_ID || !env?.GITHUB_CLIENT_SECRET) {
    return htmlResponse(
      renderOAuthPostMessageHtml('error', { error: 'GitHub OAuth credentials are not configured on this Worker.' }, url.origin),
      503,
      { 'Set-Cookie': clearCookie }
    );
  }

  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'dazzle-admin-oauth',
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/auth/callback`,
    }),
  });

  const tokenPayload = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenPayload?.access_token) {
    const errMsg = tokenPayload?.error_description || tokenPayload?.error || 'GitHub token exchange failed.';
    return htmlResponse(
      renderOAuthPostMessageHtml('error', { error: errMsg }, url.origin),
      401,
      { 'Set-Cookie': clearCookie }
    );
  }

  return htmlResponse(
    renderOAuthPostMessageHtml(
      'success',
      { token: tokenPayload.access_token, provider: 'github' },
      url.origin
    ),
    200,
    { 'Set-Cookie': clearCookie }
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (pathname === '/api/inquiry') {
      return handleInquiry(request, env);
    }

    if (pathname === '/api/auth') {
      return handleAuthStart(request, env);
    }

    if (pathname === '/api/auth/callback') {
      return handleAuthCallback(request, env);
    }

    if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};
