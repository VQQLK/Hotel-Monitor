import { describe, it, expect } from 'vitest';
import { parseCollectorProvider } from '../src/core/collector-args';

describe('parseCollectorProvider', () => {
  it('defaults to auto', () => {
    expect(parseCollectorProvider([])).toBe('auto');
  });

  it('supports --provider seed', () => {
    expect(parseCollectorProvider(['--provider', 'seed'])).toBe('seed');
  });

  it('supports --provider=fsa', () => {
    expect(parseCollectorProvider(['--provider=fsa'])).toBe('fsa');
  });

  it('supports explicit auto', () => {
    expect(parseCollectorProvider(['--provider', 'auto'])).toBe('auto');
  });

  it('supports legacy --seed', () => {
    expect(parseCollectorProvider(['--seed'])).toBe('seed');
  });

  it('supports legacy --fsa', () => {
    expect(parseCollectorProvider(['--fsa'])).toBe('fsa');
  });

  it('supports duplicate identical provider arguments', () => {
    expect(
      parseCollectorProvider(['--provider', 'seed', '--seed']),
    ).toBe('seed');
  });

  it('rejects unsupported provider', () => {
    expect(() =>
      parseCollectorProvider(['--provider', 'unknown']),
    ).toThrow(/Invalid provider/);
  });

  it('rejects missing provider value', () => {
    expect(() =>
      parseCollectorProvider(['--provider']),
    ).toThrow(/Missing value/);
  });

  it('rejects conflicting provider arguments', () => {
    expect(() =>
      parseCollectorProvider(['--provider', 'seed', '--fsa']),
    ).toThrow(/Conflicting providers/);
  });
});
