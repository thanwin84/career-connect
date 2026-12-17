import { Buffer } from 'buffer';

export const ensurePdfPolyfills = (): void => {
  const g = globalThis as Record<string, unknown>;

  if (typeof g.global === 'undefined') {
    g.global = globalThis;
  }

  if (typeof g.Buffer === 'undefined') {
    g.Buffer = Buffer;
  }

  if (typeof g.process === 'undefined') {
    g.process = {
      env: {},
      browser: true,
      version: '',
      versions: {},
      nextTick: (cb: (...args: unknown[]) => void, ...args: unknown[]) => {
        Promise.resolve().then(() => cb(...args));
      },
    };
  } else {
    const proc = g.process as Record<string, unknown>;
    if (!proc.env) proc.env = {};
    if (typeof proc.nextTick !== 'function') {
      proc.nextTick = (
        cb: (...args: unknown[]) => void,
        ...args: unknown[]
      ) => {
        Promise.resolve().then(() => cb(...args));
      };
    }
  }
};

ensurePdfPolyfills();
