// grythyttan.online — Workerns kod (ORDER W1).
//
// Statiska filer serveras av Cloudflare direkt; hit kommer bara de sökvägar
// som står i run_worker_first i wrangler.jsonc:
//   /film/*.mp4  — Workers statiska filer svarar inte på Range, så video
//                  går inte att spola och spelar inte i Safari/iOS. Här
//                  besvaras Range med 206 genom att filen skivas i strömmen.
//   /api/*       — formulären (W1-C, W1-D).

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/film/') && url.pathname.endsWith('.mp4')) {
      return serveVideo(request, env);
    }
    if (url.pathname === '/api/notify') {
      return notify(request, env, url);
    }
    if (url.pathname.startsWith('/api/')) {
      return json({ ok: false }, 404);
    }
    return env.ASSETS.fetch(request);
  },
};

// --- W1-C: anmälan via Brevo, dubbel bekräftelse -----------------------------
//
// Konfiguration (wrangler.jsonc "vars", ändras utan kodändring):
//   BREVO_LIST_ID          list-id för "Nexus – lanseringsnotis" (47)
//   BREVO_TEMPLATE_ID_SV   mall för dubbel bekräftelse, svenska (44)
//   BREVO_TEMPLATE_ID_EN   mall, engelska (45); väljs efter språket
// Hemlighet (wrangler secret put BREVO_API_KEY): API-nyckeln. Den loggas
// aldrig och skickas aldrig tillbaka.
// Bindning RATE_LIMIT (KV): räknare per IP och timme. IP-adressen lagras
// bara som hash, och nyckeln försvinner efter en timme.

const ROLES = ['Student', 'Lärare', 'Alumn', 'Branschen', 'Forskare', 'Annan'];
// Formulärets värden, i fast ordning; skickas kommaseparerade till Brevos
// textattribut NEXUS_INTRESSE (Anders 2026-11-26).
const INTERESTS = ['notis', 'bidra', 'forskning'];
const LIMIT_PER_HOUR = 5;

async function notify(request, env, url) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  // Svar: JSON till skriptet, annars tillbaka till sidan (utan JavaScript).
  const reply = (status, code, lang) => {
    if (wantsJson) return json(code === 'ok' ? { ok: true } : { ok: false, error: code }, status);
    const back = new URL('/', url);
    back.searchParams.set('anmalan', code);
    if (lang === 'en') back.searchParams.set('lang', 'en');
    back.hash = 'notis';
    return new Response(null, { status: 303, headers: { Location: back.toString(), 'Cache-Control': 'no-store' } });
  };

  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });

  // Bara formulär från den egna sajten.
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return json({ ok: false, error: 'origin' }, 403);

  let form;
  try { form = await request.formData(); } catch { return reply(400, 'ogiltig'); }
  const lang = form.get('sprak') === 'en' ? 'en' : 'sv';

  // Honungsfältet: en robot får samma besked som en människa, men inget skickas.
  if ((form.get('website') || '').toString().trim() !== '') return reply(200, 'ok', lang);

  const email = (form.get('email') || '').toString().trim().toLowerCase();
  const roleRaw = (form.get('roll') || '').toString();
  const role = ROLES.includes(roleRaw) ? roleRaw : '';
  const chosen = new Set(form.getAll('intresse').map(String));
  const interests = INTERESTS.filter((v) => chosen.has(v));
  const consent = form.get('samtycke') === 'ja';

  if (!isEmail(email) || !consent) return reply(400, 'ogiltig', lang);
  if (interests.length === 0) return reply(400, 'intresse', lang);

  if (!(await withinLimit(request, env))) return reply(429, 'grans', lang);

  const listId = Number(env.BREVO_LIST_ID);
  const templateId = Number((lang === 'en' && env.BREVO_TEMPLATE_ID_EN) || env.BREVO_TEMPLATE_ID_SV);
  if (!env.BREVO_API_KEY || !listId || !templateId) {
    console.error('notify: Brevo är inte konfigurerat (nyckel, list-id eller mall-id saknas)');
    return reply(503, 'fel', lang);
  }

  // Textattribut i Brevo (Anders 2026-11-26): NEXUS_ROLL, NEXUS_SPRAK,
  // NEXUS_INTRESSE ("notis, bidra, forskning").
  const attributes = { NEXUS_SPRAK: lang, NEXUS_INTRESSE: interests.join(', ') };
  if (role) attributes.NEXUS_ROLL = role;

  let res;
  try {
    res = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email,
        attributes,
        includeListIds: [listId],
        templateId,
        redirectionUrl: new URL(lang === 'en' ? '/tack?lang=en' : '/tack', url).toString(),
      }),
    });
  } catch {
    console.error('notify: Brevo gick inte att nå');
    return reply(502, 'fel', lang);
  }

  if (res.ok) return reply(200, 'ok', lang);

  // Samma neutrala besked om adressen redan finns.
  const detail = await res.json().catch(() => ({}));
  const message = String(detail.message || '');
  if (res.status === 400 && /already exist|duplicate/i.test(message)) return reply(200, 'ok', lang);

  // Bara status och Brevos felkod loggas — aldrig adressen eller nyckeln.
  console.error(`notify: Brevo svarade ${res.status} ${String(detail.code || '')}`);
  return reply(502, 'fel', lang);
}

function isEmail(s) {
  return s.length <= 254 && /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/.test(s);
}

async function withinLimit(request, env) {
  if (!env.RATE_LIMIT) return true;
  const ip = request.headers.get('CF-Connecting-IP') || 'okand';
  const hour = Math.floor(Date.now() / 3_600_000);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${hour}:${ip}`));
  const key = `notify:${hour}:${[...new Uint8Array(digest)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('')}`;
  const count = Number((await env.RATE_LIMIT.get(key)) || 0);
  if (count >= LIMIT_PER_HOUR) return false;
  await env.RATE_LIMIT.put(key, String(count + 1), { expirationTtl: 3700 });
  return true;
}

async function serveVideo(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const range = request.headers.get('Range');
  // Hela filen från de statiska filerna, utan Range och utan komprimering.
  const assetReq = new Request(request.url, { method: 'GET', headers: { 'Accept-Encoding': 'identity' } });
  const asset = await env.ASSETS.fetch(assetReq);
  if (!asset.ok || !asset.body) return asset;

  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.delete('Content-Encoding');

  // De statiska filerna skickar inte alltid Content-Length. Då läses filen
  // (18 MB) in och skivas i minnet i stället för i strömmen.
  const declared = asset.headers.get('Content-Length');
  if (declared === null) {
    const buf = new Uint8Array(await asset.arrayBuffer());
    return respondFromBuffer(request, buf, range, headers);
  }
  const size = Number(declared);

  const parsed = range && Number.isFinite(size) && size > 0 ? parseRange(range, size) : null;
  if (parsed === 'invalid') {
    asset.body.cancel();
    headers.set('Content-Range', `bytes */${size}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  if (!parsed) {
    if (request.method === 'HEAD') { asset.body.cancel(); return new Response(null, { status: 200, headers }); }
    return new Response(asset.body, { status: 200, headers });
  }

  const { start, end } = parsed;
  const length = end - start + 1;
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(length));
  if (request.method === 'HEAD') { asset.body.cancel(); return new Response(null, { status: 206, headers }); }

  const { readable, writable } = new FixedLengthStream(length);
  asset.body.pipeThrough(sliceStream(start, end)).pipeTo(writable).catch(() => {});
  return new Response(readable, { status: 206, headers });
}

function respondFromBuffer(request, buf, range, headers) {
  const size = buf.byteLength;
  const parsed = range ? parseRange(range, size) : null;
  const head = request.method === 'HEAD';
  if (parsed === 'invalid') {
    headers.set('Content-Range', `bytes */${size}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  if (!parsed) {
    headers.set('Content-Length', String(size));
    return new Response(head ? null : buf, { status: 200, headers });
  }
  const { start, end } = parsed;
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(head ? null : buf.subarray(start, end + 1), { status: 206, headers });
}

// "bytes=a-b", "bytes=a-", "bytes=-n". Flera intervall stöds inte → hela filen.
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m) return null;
  let start, end;
  if (m[1] === '' && m[2] === '') return 'invalid';
  if (m[1] === '') {
    const suffix = Number(m[2]);
    if (suffix === 0) return 'invalid';
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) return 'invalid';
  return { start, end };
}

function sliceStream(start, end) {
  let pos = 0;
  return new TransformStream({
    transform(chunk, controller) {
      const chunkStart = pos;
      const chunkEnd = pos + chunk.byteLength; // exklusivt
      pos = chunkEnd;
      if (chunkEnd <= start) return;
      if (chunkStart > end) { controller.terminate(); return; }
      const from = Math.max(0, start - chunkStart);
      const to = Math.min(chunk.byteLength, end - chunkStart + 1);
      controller.enqueue(chunk.subarray(from, to));
      if (chunkEnd > end) controller.terminate();
    },
  });
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
}
