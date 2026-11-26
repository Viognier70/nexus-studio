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
    if (url.pathname.startsWith('/api/')) {
      return json({ ok: false }, 404);
    }
    return env.ASSETS.fetch(request);
  },
};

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
