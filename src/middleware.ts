// Maintenance mode (Astro middleware).
//
// While MAINTENANCE_MODE in src/consts.ts is true, the build writes the "Coming Soon" page below
// in place of every page on the site (homepage, services, About, Book a Call, landing pages,
// and the 404 page). robots.txt and the sitemap files are left alone.
//
// It only applies to the built site, which is what Hostinger serves. `astro dev` still shows the
// normal site, so you can keep working on it while it's down. To see this page locally, run
// `npx astro build` and then `npx astro preview`.
//
// Hostinger serves the site as plain static files, so this page goes out with status 200, not
// 503. Its noindex tag keeps search engines from listing it. To bring the site back, set
// MAINTENANCE_MODE to false, then commit and push.

import { defineMiddleware } from 'astro:middleware';
import { MAINTENANCE_MODE } from './consts';

// Launch moment for the countdown: midnight Eastern time (UTC-5) on launch day.
// It's only used by the script below; the date never appears as text on the page.
const LAUNCH_UTC = '2027-02-08T05:00:00Z';

// One line per service. They hint at what's coming without naming the services.
const TEASERS = [
  'Be the answer when your customers ask ChatGPT who to call.',
  'A website that finally makes your phone ring.',
  'Ads that stop paying for clicks that never call.',
  'Stop posting into the void with nothing to show for it.',
  'Stop guessing which marketing is worth the money.',
  'Every missed call answered, even with your hands full on a job.',
];

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="only light">
<meta name="robots" content="noindex">
<title>Coming Soon | Doc's Digital Consulting</title>
<meta name="description" content="Something new is coming to Nature Coast businesses from Doc's Digital Consulting.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  /* Always light: white and neutral grays, with teal as the only accent color. */
  :root {
    color-scheme: light;
    --bg: #f6f7f9; --surface: #ffffff; --line: #e5e7eb;
    --heading: #1f2328; --text: #374151; --muted: #6b7280; --primary: #0e6b66;
    --badge-bg: #f3f4f6; --badge-text: #4b5563;
    --raise: 0 1px 2px rgb(16 24 40 / 0.1), 0 4px 10px rgb(16 24 40 / 0.1);
    --raise-card: 0 1px 2px rgb(16 24 40 / 0.08), 0 6px 14px rgb(16 24 40 / 0.1), 0 14px 28px rgb(16 24 40 / 0.08);
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 1.5rem 0.75rem;
    background: var(--bg); color: var(--text);
    font: 1.125rem/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  main {
    width: 100%; max-width: 56rem; padding: 2.5rem clamp(1rem, 4vw, 1.5rem); text-align: center;
    background: var(--surface); border-radius: 1rem; border-top: 6px solid var(--primary);
    box-shadow: 0 1px 2px rgb(16 24 40 / 0.04), 0 12px 32px rgb(16 24 40 / 0.08);
  }
  .badge {
    display: inline-block; margin: 0 0 1.25rem; padding: 0.25rem 0.875rem; border-radius: 999px;
    background: var(--badge-bg); color: var(--badge-text); font-size: 0.875rem; font-weight: 600;
  }
  h1 {
    margin: 0 auto 1.75rem; max-width: 20ch; color: var(--heading);
    font-size: clamp(1.875rem, 5.5vw, 2.75rem); line-height: 1.15;
  }
  h2 { margin: 0 0 1rem; color: var(--heading); font-size: 1.125rem; }
  .waves { display: block; width: 7rem; height: auto; margin: 0 auto 1.5rem; color: var(--primary); }

  .countdown {
    display: flex; justify-content: center; gap: clamp(0.5rem, 2vw, 1rem);
    margin: 0 0 2.5rem; padding: 0; list-style: none;
  }
  .countdown li {
    min-width: clamp(3.75rem, 19vw, 4.75rem); padding: 0.75rem 0.375rem; border-radius: 0.75rem;
    background: var(--surface); border: 1px solid var(--line); box-shadow: var(--raise);
  }
  .countdown strong {
    display: block; color: var(--primary); font-size: clamp(1.75rem, 6vw, 2.5rem);
    font-variant-numeric: tabular-nums; line-height: 1.1;
  }
  .countdown span { color: var(--muted); font-size: clamp(0.625rem, 2.6vw, 0.8125rem); text-transform: uppercase; letter-spacing: 0.04em; }
  .soon { margin: 0 0 2.5rem; color: var(--primary); font-weight: 600; }

  .teasers {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(14.5rem, 1fr)); gap: 0.875rem;
    margin: 0; padding: 0; list-style: none; text-align: left;
  }
  .teasers li {
    position: relative; overflow: hidden; padding: 1rem 1.125rem 1.125rem; border-radius: 0.75rem;
    background: var(--surface); border: 1px solid var(--line); box-shadow: var(--raise-card);
    animation: rise 0.6s ease-out both;
  }
  .teasers li::after {
    content: ""; position: absolute; inset: 0;
    background: linear-gradient(110deg, transparent 35%, color-mix(in srgb, var(--primary) 6%, transparent) 50%, transparent 65%);
    transform: translateX(-100%); animation: shimmer 4s ease-in-out infinite;
  }
  .num {
    display: flex; align-items: center; gap: 0.5rem; margin: 0 0 0.375rem;
    color: var(--primary); font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.08em;
  }
  .num svg { width: 0.875rem; height: 0.875rem; }
  .teasers p { margin: 0; color: var(--text); font-size: 1rem; line-height: 1.45; }
  @keyframes rise { from { opacity: 0; transform: translateY(0.5rem); } to { opacity: 1; transform: none; } }
  @keyframes shimmer { 0%, 60% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
  @media (prefers-reduced-motion: reduce) {
    .teasers li, .teasers li::after { animation: none; }
  }
  .visually-hidden {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
  }
</style>
</head>
<body>
<main>
  <svg class="waves" viewBox="0 0 112 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
    <path d="M4 14c9-8 17-8 26 0s17 8 26 0 17-8 26 0 17 8 26 0"/>
    <path d="M4 30c9-8 17-8 26 0s17 8 26 0 17-8 26 0 17 8 26 0" opacity="0.55"/>
  </svg>
  <p class="badge">Doc's Digital Consulting</p>
  <h1>Something New Is Coming to Nature Coast Businesses</h1>

  <ul class="countdown" role="timer" aria-label="Time until launch" data-countdown hidden>
    <li><strong data-unit="days">00</strong><span>Days</span></li>
    <li><strong data-unit="hours">00</strong><span>Hours</span></li>
    <li><strong data-unit="minutes">00</strong><span>Minutes</span></li>
    <li><strong data-unit="seconds">00</strong><span>Seconds</span></li>
  </ul>
  <p class="soon" data-soon>Launching soon.</p>

  <section aria-labelledby="teasers-title">
    <h2 id="teasers-title">What's coming</h2>
    <ul class="teasers">
${TEASERS.map(
  (line, i) => `      <li style="animation-delay: ${i * 90}ms">
        <p class="num"><svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 7V5a4 4 0 1 1 8 0v2h.5A1.5 1.5 0 0 1 14 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.5 7H4Zm2 0h4V5a2 2 0 1 0-4 0v2Z"/></svg><span class="visually-hidden">Coming soon: </span>0${i + 1}</p>
        <p>${line}</p>
      </li>`,
).join('\n')}
    </ul>
  </section>
</main>
<script>
  (function () {
    var launch = new Date('${LAUNCH_UTC}').getTime();
    var box = document.querySelector('[data-countdown]');
    var soon = document.querySelector('[data-soon]');
    var units = {};
    box.querySelectorAll('[data-unit]').forEach(function (el) { units[el.dataset.unit] = el; });
    function pad(n) { return String(n).padStart(2, '0'); }
    function tick() {
      var left = launch - Date.now();
      if (left <= 0) {
        box.hidden = true;
        soon.hidden = false;
        soon.textContent = 'We are launching now. Refresh in a moment.';
        return;
      }
      var s = Math.floor(left / 1000);
      units.days.textContent = pad(Math.floor(s / 86400));
      units.hours.textContent = pad(Math.floor((s % 86400) / 3600));
      units.minutes.textContent = pad(Math.floor((s % 3600) / 60));
      units.seconds.textContent = pad(s % 60);
      setTimeout(tick, 1000 - (Date.now() % 1000));
    }
    box.hidden = false;
    soon.hidden = true;
    tick();
  })();
</script>
</body>
</html>`;

export const onRequest = defineMiddleware((context, next) => {
  if (!MAINTENANCE_MODE || import.meta.env.DEV) return next();
  // Leave files like robots.txt and rss.xml alone; only replace pages.
  if (/\.[a-z0-9]+$/i.test(context.url.pathname)) return next();
  return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
});
