/**
 * Native Node.js HTTP proxy configuration.
 *
 * Used exclusively by the local CLI collector.
 * Cloudflare Workers use their own network runtime.
 */

import * as http from 'node:http';

type ProxyHttpModule = typeof http & {
  setGlobalProxyFromEnv?: (
    proxyEnv?: NodeJS.ProcessEnv,
  ) => () => void;
};

export function validateProxyUrl(value: string): string {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error('FSA_PROXY_URL must be a valid proxy URL.');
  }

  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new Error(
      'FSA_PROXY_URL must use HTTP or HTTPS and contain a hostname.',
    );
  }

  if (url.pathname !== '/' || url.search || url.hash) {
    throw new Error(
      'FSA_PROXY_URL must not contain a path, query or fragment.',
    );
  }

  return url.toString();
}

export function configureNodeProxy(
  proxyUrl: string | undefined,
  options: {
    env?: Partial<NodeJS.ProcessEnv>;
    applyProxy?: () => void;
  } = {},
): boolean {
  if (!proxyUrl || !proxyUrl.trim()) {
    return false;
  }

  const normalized = validateProxyUrl(proxyUrl);
  const env = options.env ?? process.env;

  const httpModule = http as ProxyHttpModule;

  const applyProxy =
    options.applyProxy ??
    (typeof httpModule.setGlobalProxyFromEnv === 'function'
      ? () => {
          httpModule.setGlobalProxyFromEnv!();
        }
      : undefined);

  if (!applyProxy) {
    throw new Error(
      'Native runtime proxy configuration requires Node.js 24.14.0+. ' +
      'Upgrade Node.js before using FSA_PROXY_URL.',
    );
  }

  // Set both conventional environment variable spellings.
  // NO_PROXY is intentionally preserved.
  env.HTTP_PROXY = normalized;
  env.HTTPS_PROXY = normalized;
  env.http_proxy = normalized;
  env.https_proxy = normalized;

  // Apply proxy support to Node global fetch.
  applyProxy();

  return true;
}
