// mobile-check.js — drop-in mobile-UX check for ANY project.
// Copy this single file into a repo; no dependencies, Node >= 18.
// It calls the mobile-lab API over HTTP — Playwright stays in the
// service, nothing to install here.
//
// Usage:
//   node mobile-check.js <url> [--devices iphone-se,iphone-14,pixel-7]
//                          [--imgs] [--json] [--strict]
//
//   --strict: exit 1 on WARN too (default: FAIL only — clipped content,
//   missing viewport meta, zoom-lock warn without failing)
//
// Config (env, or auto-found):
//   MOBILE_LAB_URL      default http://127.0.0.1:4646
//   MOBILE_LAB_API_KEY  else read from MOBILE_LAB_DIR/.env, then
//                     C:\SaaS-projects\mobile-lab\.env, ../mobile-lab/.env
//
// Exit code: 0 = all devices pass, 1 = any FAIL or unreachable API.
// NOTE: WSL→Windows interop drops exit codes (always reports 0) —
// under WSL, read the printed PASS/FAIL verdict or use --json's `fail`.
// Optional package.json wiring: "mobile-check": "node mobile-check.js"
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2).filter(a => a !== '--imgs' && a !== '--json' && a !== '--strict');
// flag values aren't positional — e.g. `--devices iphone-se` marks the
// next arg consumed, so `node x --out dir url slug` still parses right
const consumed = new Set();
args.forEach((a, i) => {
  if (a.startsWith('--') && args[i + 1] && !args[i + 1].startsWith('--')) consumed.add(i + 1);
});
const positional = args.filter((a, i) => !a.startsWith('--') && !consumed.has(i));
const flag = (n, d) => {
  const i = args.indexOf('--' + n);
  const v = i >= 0 ? args[i + 1] : undefined;
  return (v && !v.startsWith('--')) ? v : d;
};
const wantImgs = process.argv.includes('--imgs');
const wantJson = process.argv.includes('--json');
const strict = process.argv.includes('--strict');

const url = positional[0];
const devices = flag('devices', 'iphone-se,iphone-14,pixel-7').split(',');
const BASE = (process.env.MOBILE_LAB_URL || 'http://127.0.0.1:4646').replace(/\/$/, '');

function findKey() {
  if (process.env.MOBILE_LAB_API_KEY) return process.env.MOBILE_LAB_API_KEY;
  const candidates = [
    process.env.MOBILE_LAB_DIR && path.join(process.env.MOBILE_LAB_DIR, '.env'),
    'C:\\SaaS-projects\\mobile-lab\\.env',
    path.join(process.cwd(), '..', 'mobile-lab', '.env'),
  ].filter(Boolean);
  for (const f of candidates) {
    try {
      const line = fs.readFileSync(f, 'utf8').split('\n')
        .find(l => l.trim().startsWith('MOBILE_LAB_API_KEY='));
      if (line) return line.split('=')[1].trim();
    } catch {}
  }
  return '';
}
const KEY = findKey();

async function api(route) {
  // /check can take ~35s server-side (30s page timeout + settle) — 120s
  // covers it without hanging forever on a dead socket. Explicit
  // controller + clearTimeout: AbortSignal.timeout's internal timer
  // triggers a libuv assertion on Windows when the process exits.
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 120000);
  const res = await fetch(BASE + route, {
    headers: { 'x-api-key': KEY }, signal: c.signal,
  }).finally(() => clearTimeout(t));
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${body.error || res.statusText}`);
  return body;
}

(async () => {
  if (!url) {
    console.error('usage: node mobile-check.js <url> [--devices a,b,c] [--imgs] [--json]');
    process.exit(1);
  }
  const rows = [];
  let fail = false, warn = false;
  for (const dev of devices) {
    const r = await api(`/check?url=${encodeURIComponent(url)}&device=${dev}`);
    // defensive reads — a lagging server (pre-0.2) only sends items/pass
    const bleed = r.bleed || r.items || [];
    const maskd = r.masked || [];
    const edgeClip = r.edgeClip || [];
    const textClip = r.textClip || [];
    const scrollable = r.scrollable || [];
    const verdict = r.verdict || (r.pass === false ? 'fail' : 'pass');
    rows.push({
      device: r.device || dev, viewport: r.viewport, docWidth: r.docWidth,
      verdict, bleed, maskd, edgeClip, textClip, scrollable,
      tapSmall: (r.tapTargets && r.tapTargets.small) || 0,
      metaViewport: r.metaViewport !== false, zoomLocked: !!r.zoomLocked,
    });
    if (verdict === 'fail') fail = true;
    else if (verdict === 'warn') warn = true;
  }
  if (wantImgs) {
    const r = await api(`/imgs?url=${encodeURIComponent(url)}&device=iphone-se`);
    rows.push({ device: 'images', verdict: r.pass ? 'pass' : 'fail',
                imgs: `${r.broken}/${r.total} broken`, items: r.imgs.filter(i => !i.ok) });
    if (!r.pass) fail = true;
  }

  const sel = it => it.tag + (it.id ? '#' + it.id : '') +
    (it.cls ? '.' + String(it.cls).trim().split(/\s+/).slice(0, 2).join('.') : '');
  if (wantJson) { console.log(JSON.stringify({ url, rows, fail, warn }, null, 1)); }
  else {
    console.log(`\nmobile-check  ${url}`);
    console.log('─'.repeat(64));
    for (const r of rows) {
      if (r.device === 'images') {
        console.log(`  ${r.verdict === 'pass' ? 'PASS' : 'FAIL'}  images     ${r.imgs}`);
        for (const it of (r.items || []).slice(0, 8))
          console.log(`        → ${(it.src || '').slice(0, 70)}`);
        continue;
      }
      const mark = r.verdict === 'fail' ? 'FAIL' : r.verdict === 'warn' ? 'WARN' : 'PASS';
      const counts = `bleed ${r.bleed.length} masked ${r.maskd.length} clip ${r.edgeClip.length + r.textClip.length} scroll ${r.scrollable.length} tap<44 ${r.tapSmall}`;
      console.log(`  ${mark}  ${r.device.padEnd(10)} vp ${String(r.viewport).padEnd(4)} doc ${String(r.docWidth).padEnd(4)} ${counts}`);
      for (const [list, icon] of [[r.bleed, '✗'], [r.maskd, '✗'], [r.edgeClip, '~'], [r.textClip, '~'], [r.scrollable, '·']]) {
        for (const it of list.slice(0, 6)) {
          console.log(`        ${icon} ${sel(it)}  right=${it.right ?? ''} w=${it.w ?? ''}${it.clipper ? '  in ' + it.clipper : ''}${it.cause === 'decorative' ? '  (decorative)' : ''}`);
        }
      }
      if (!r.metaViewport) console.log('        ~ no <meta name="viewport"> — legacy 980px layout');
      if (r.zoomLocked) console.log('        ~ pinch-zoom disabled (user-scalable=no / maximum-scale<2)');
    }
    console.log('─'.repeat(64));
    console.log(fail ? 'FAIL — document overflow or masked content'
      : warn ? 'WARN — clipped content / a11y flags (use --strict to gate)'
      : 'PASS — clean on all devices');
  }
  process.exit(fail || (strict && warn) ? 1 : 0);
})().catch(e => { console.error('mobile-check error:', e.message); process.exit(1); });
