/**
 * CLI argument parser for Hotel Monitor collector.
 *
 * Supported:
 *   --provider auto|fsa|seed
 *   --provider=auto|fsa|seed
 *   --seed (legacy)
 *   --fsa (legacy)
 */

export type CollectorProvider = 'auto' | 'fsa' | 'seed';

const ALLOWED_PROVIDERS: readonly CollectorProvider[] = [
  'auto',
  'fsa',
  'seed',
];

export function parseCollectorProvider(
  args: readonly string[],
): CollectorProvider {
  let selected: CollectorProvider | undefined;

  function select(value: string): void {
    if (!ALLOWED_PROVIDERS.includes(value as CollectorProvider)) {
      throw new Error(
        `Invalid provider "${value}". Expected auto, fsa or seed.`,
      );
    }

    const provider = value as CollectorProvider;

    if (selected && selected !== provider) {
      throw new Error(
        `Conflicting providers: "${selected}" and "${provider}".`,
      );
    }

    selected = provider;
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--provider') {
      const value = args[i + 1];

      if (!value || value.startsWith('--')) {
        throw new Error(
          'Missing value after --provider. Expected auto, fsa or seed.',
        );
      }

      select(value);
      i++;
      continue;
    }

    if (arg.startsWith('--provider=')) {
      select(arg.slice('--provider='.length));
      continue;
    }

    if (arg === '--seed') {
      select('seed');
      continue;
    }

    if (arg === '--fsa') {
      select('fsa');
    }
  }

  return selected ?? 'auto';
}
