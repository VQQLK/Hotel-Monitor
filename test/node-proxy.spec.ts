import { describe, expect, it, vi } from 'vitest';
import {
  validateProxyUrl,
  configureNodeProxy,
} from '../src/services/node-proxy';

describe('validateProxyUrl', () => {
  it('accepts HTTP proxy', () => {
    expect(validateProxyUrl('http://127.0.0.1:8080'))
      .toBe('http://127.0.0.1:8080/');
  });

  it('accepts HTTPS proxy', () => {
    expect(validateProxyUrl('https://proxy.example.com:8443'))
      .toBe('https://proxy.example.com:8443/');
  });

  it('supports encoded credentials without exposing them', () => {
    const result = validateProxyUrl(
      'http://user:secret%40value@proxy.example.com:8080',
    );

    expect(result).toContain('user:secret%40value@');
  });

  it('rejects unsupported protocols', () => {
    expect(() => validateProxyUrl('ftp://proxy.example.com'))
      .toThrow(/HTTP or HTTPS/);
  });

  it('rejects paths and query strings', () => {
    expect(() => validateProxyUrl('http://proxy.example.com/path'))
      .toThrow(/path/);

    expect(() => validateProxyUrl('http://proxy.example.com/?token=x'))
      .toThrow(/path/);
  });

  it('rejects malformed URLs', () => {
    expect(() => validateProxyUrl('not-a-url'))
      .toThrow(/valid proxy URL/);
  });
});

describe('configureNodeProxy', () => {
  it('does nothing when proxy is not configured', () => {
    const applyProxy = vi.fn();

    expect(configureNodeProxy(undefined, { applyProxy })).toBe(false);
    expect(applyProxy).not.toHaveBeenCalled();
  });

  it('configures HTTP and HTTPS proxy variables', () => {
    const env: Partial<NodeJS.ProcessEnv> = {
      NO_PROXY: 'localhost,127.0.0.1',
    };

    const applyProxy = vi.fn();

    const result = configureNodeProxy(
      'http://127.0.0.1:8080',
      { env, applyProxy },
    );

    expect(result).toBe(true);
    expect(env.HTTP_PROXY).toBe('http://127.0.0.1:8080/');
    expect(env.HTTPS_PROXY).toBe('http://127.0.0.1:8080/');
    expect(env.http_proxy).toBe('http://127.0.0.1:8080/');
    expect(env.https_proxy).toBe('http://127.0.0.1:8080/');
    expect(env.NO_PROXY).toBe('localhost,127.0.0.1');
    expect(applyProxy).toHaveBeenCalledTimes(1);
  });

  it('does not modify the environment when the URL is invalid', () => {
    const env: Partial<NodeJS.ProcessEnv> = {};
    const applyProxy = vi.fn();

    expect(() =>
      configureNodeProxy('ftp://invalid.example', { env, applyProxy }),
    ).toThrow();

    expect(env.HTTP_PROXY).toBeUndefined();
    expect(applyProxy).not.toHaveBeenCalled();
  });
});
