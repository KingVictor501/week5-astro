/**
 * The page's public path, e.g. "/about/" or "/blog/2/".
 * build.format is 'directory' and trailingSlash is 'always', so every page path ends in "/".
 * Strips a stray "index.html" just in case, so canonical URLs never include it.
 */
export function pagePath(url: URL): string {
  const path = url.pathname.replace(/index\.html$/, '');
  return path.endsWith('/') ? path : `${path}/`;
}
