// Maintenance mode (Astro middleware).
//
// While MAINTENANCE_MODE in src/consts.ts is true, the build writes the "Back Soon" page below
// in place of every page on the site (homepage, services, About, Book a Call, landing pages,
// and the 404 page). robots.txt and the sitemap files are left alone.
//
// It only applies to the built site, which is what Hostinger serves. `astro dev` still shows the
// normal site, so you can keep working on it while it's down.
//
// Hostinger serves the site as plain static files, so this page goes out with status 200, not
// 503. Its noindex tag keeps search engines from listing it. To bring the site back, set
// MAINTENANCE_MODE to false, then commit and push.

import { defineMiddleware } from 'astro:middleware';
import { MAINTENANCE_MODE } from './consts';

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Back Soon | Doc's Digital Consulting</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root {
    color-scheme: light dark;
    --bg: #fbfbf7; --surface: #edf3ef; --text: #24302f; --muted: #4f5e5b;
    --heading: #1c2826; --primary: #0e6b66; --accent: #7a5713; --accent-soft: #f2e6c9;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #11201f; --surface: #162927; --text: #e3efed; --muted: #a9bfbb;
      --heading: #f2f8f7; --primary: #56cdbf; --accent: #e9c27a; --accent-soft: #33291a;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 1.5rem 1rem;
    background: var(--bg); color: var(--text);
    font: 1.125rem/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  main {
    width: 100%; max-width: 34rem; padding: 2.5rem 2rem; text-align: center;
    background: var(--surface); border-radius: 1rem; border-top: 6px solid var(--primary);
  }
  .badge {
    display: inline-block; margin: 0 0 1.25rem; padding: 0.25rem 0.875rem; border-radius: 999px;
    background: var(--accent-soft); color: var(--accent); font-size: 0.875rem; font-weight: 600;
  }
  h1 { margin: 0 0 0.75rem; color: var(--heading); font-size: clamp(1.75rem, 5vw, 2.25rem); line-height: 1.2; }
  p { margin: 0 0 1rem; }
  .muted { color: var(--muted); font-size: 1rem; margin: 0; }
  .waves { display: block; width: 7rem; height: auto; margin: 0 auto 1.5rem; color: var(--primary); }
</style>
</head>
<body>
<main>
  <svg class="waves" viewBox="0 0 112 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
    <path d="M4 14c9-8 17-8 26 0s17 8 26 0 17-8 26 0 17 8 26 0"/>
    <path d="M4 30c9-8 17-8 26 0s17 8 26 0 17-8 26 0 17 8 26 0" opacity="0.55"/>
  </svg>
  <p class="badge">Doc's Digital Consulting</p>
  <h1>We'll Be Right Back</h1>
  <p>The site is down for a quick tune-up while we make a few improvements.</p>
  <p class="muted">Please check back soon. Thanks for your patience.</p>
</main>
</body>
</html>`;

export const onRequest = defineMiddleware((context, next) => {
  if (!MAINTENANCE_MODE || import.meta.env.DEV) return next();
  // Leave files like robots.txt and rss.xml alone; only replace pages.
  if (/\.[a-z0-9]+$/i.test(context.url.pathname)) return next();
  return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
});
