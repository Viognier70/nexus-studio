// Bygger grythyttan.online till web/dist (ORDER W1).
//
// Ingen beroende utöver Node 18+. Steg:
//   1. kopierar web/static/ oförändrat till dist/
//   2. renderar varje sida i web/src/ (utom partials/): include-markörer,
//      {{PLATSHÅLLARE}}, och data-t / data-t-attr fylls med den svenska
//      texten ur content/landing.sv.json
//   3. lägger båda språken inline (<script type="application/json" id="i18n">)
//      så att site.js kan byta språk utan att hämta något
//   4. skriver dist/_headers med CSP, där hashen för det enda inline-skriptet
//      räknas fram här
//
// Kör: node web/build.mjs   (eller `npm run build` i web/)

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const LANGS = ['sv', 'en'];

const config = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const siteUrl = (process.env.SITE_URL || config.siteUrl).replace(/\/$/, '');
const contactEmail = (config.contactEmail || '').trim();

// --- texter ---------------------------------------------------------------
const strings = {};
for (const lang of LANGS) {
  const raw = JSON.parse(readFileSync(join(ROOT, 'content', `landing.${lang}.json`), 'utf8'));
  strings[lang] = Object.fromEntries(Object.entries(raw).filter(([k]) => !k.startsWith('_')));
}
const missing = [];
for (const a of LANGS) for (const b of LANGS) {
  for (const key of Object.keys(strings[a])) if (!(key in strings[b])) missing.push(`${key} finns i ${a} men inte i ${b}`);
}
if (missing.length) fail(`Texterna går inte ihop:\n  ${missing.join('\n  ')}`);

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sv = (key, file) => {
  if (!(key in strings.sv)) fail(`${file}: nyckeln "${key}" saknas i content/landing.sv.json`);
  return escapeHtml(strings.sv[key]);
};

// --- språkskriptet i <head> -------------------------------------------------
// Ordning: ?lang=sv|en i adressen (Brevos tacklänk, svar utan JavaScript),
// sedan eget val (växlaren, sparat i localStorage), sedan svenska om
// webbläsaren har svenska bland sina språk, annars engelska. Sidan är bakad på
// svenska; ska den visas på engelska döljs body tills site.js bytt texten
// (CSS-fallback i site.css visar den ändå efter 1,5 s om skriptet inte körs).
const LANG_SCRIPT =
  "(function(){var d=document.documentElement,l=null;try{l=new URLSearchParams(location.search).get('lang')}catch(e){}" +
  "if(l!=='sv'&&l!=='en'){try{l=localStorage.getItem('nexus-lang')}catch(e){}}" +
  "if(l!=='sv'&&l!=='en'){var a=navigator.languages||[navigator.language||''];l='en';" +
  "for(var i=0;i<a.length;i++){if(/^sv\\b/i.test(a[i]||'')){l='sv';break}}}" +
  "d.setAttribute('data-lang',l);if(l!=='sv'){d.lang=l;d.classList.add('i18n-pending')}})();";
const langScriptHash = createHash('sha256').update(LANG_SCRIPT).digest('base64');

const VERSION = createHash('sha256')
  .update(readFileSync(join(ROOT, 'static/assets/site.css')))
  .update(readFileSync(join(ROOT, 'static/assets/site.js')))
  .digest('hex').slice(0, 10);

// i18n-blocket: < escapas så att texten aldrig kan stänga script-taggen.
const I18N_JSON = JSON.stringify(strings).replace(/</g, '\\u003c');

// --- rendering ----------------------------------------------------------------
const partial = (name) => readFileSync(join(SRC, 'partials', `${name}.html`), 'utf8');

function render(html, file) {
  html = html.replace(/<!-- include:([a-z]+) -->/g, (_, name) => partial(name));
  html = html.replace(/<!-- if:email -->([\s\S]*?)<!-- \/if:email -->/g, (_, inner) => (contactEmail ? inner : ''));
  const vars = { LANG_SCRIPT, VERSION, SITE_URL: siteUrl, CONTACT_EMAIL: escapeHtml(contactEmail), I18N_JSON };
  html = html.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, name) => {
    if (!(name in vars)) fail(`${file}: okänd platshållare ${m}`);
    return vars[name];
  });
  // data-t-attr="attr:key,attr2:key2" → attributen sätts till svensk text
  html = html.replace(/<([a-z0-9]+)([^>]*?)\sdata-t-attr="([^"]+)"([^>]*)>/g, (m, tag, pre, spec, post) => {
    const attrs = spec.split(',').map((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      return ` ${attr}="${sv(key, file)}"`;
    }).join('');
    return `<${tag}${pre} data-t-attr="${spec}"${attrs}${post}>`;
  });
  // <tag data-t="key"></tag> → texten in i elementet
  html = html.replace(/<([a-z0-9]+)([^>]*\sdata-t="([^"]+)"[^>]*)><\/\1>/g,
    (_, tag, attrs, key) => `<${tag}${attrs}>${sv(key, file)}</${tag}>`);
  if (/\{\{[^}]*\}\}/.test(html)) fail(`${file}: platshållare kvar efter rendering`);
  const left = html.match(/data-t="[^"]+"[^>]*><\//g);
  if (left) fail(`${file}: data-t på element som inte är tomma i mallen`);
  return html;
}

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === 'partials' ? [] : pages(p);
    return name.endsWith('.html') ? [p] : [];
  });
}

// --- bygg -----------------------------------------------------------------------
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(join(ROOT, 'static'), DIST, { recursive: true });

const MAX_FILE = 25 * 1024 * 1024; // Cloudflare Pages: 25 MiB per fil
for (const file of walk(DIST)) {
  if (statSync(file).size > MAX_FILE) fail(`${relative(ROOT, file)} är större än 25 MiB`);
}

for (const file of pages(SRC)) {
  const rel = relative(SRC, file);
  const out = join(DIST, rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, render(readFileSync(file, 'utf8'), rel));
  console.log(`  ${rel}`);
}

const csp = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${langScriptHash}'`,
  "style-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

writeFileSync(join(DIST, '_headers'), `# Genererad av web/build.mjs — ändra där, inte här.
/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()

/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/film/*.mp4
  Cache-Control: public, max-age=604800

/film/*.webp
  Cache-Control: public, max-age=604800

/assets/*.css
  Cache-Control: public, max-age=31536000, immutable

/assets/*.js
  Cache-Control: public, max-age=31536000, immutable
`);

console.log(`Klart: ${relative(process.cwd(), DIST) || DIST}  (site ${siteUrl}, kontakt ${contactEmail || '— ingen, länkarna döljs'})`);

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function fail(msg) {
  console.error(`Bygget stoppade: ${msg}`);
  process.exit(1);
}

if (!existsSync(join(DIST, 'index.html'))) fail('dist/index.html skrevs inte');
