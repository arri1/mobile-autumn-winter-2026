import '@azure/core-asynciterator-polyfill';
import clone from '@ungap/structured-clone';
import { ReadableStream, TransformStream, WritableStream } from 'web-streams-polyfill';

if (typeof globalThis.structuredClone !== 'function') {
  Object.assign(globalThis, { structuredClone: clone });
}

// Keep all three constructors from the same implementation for pipeThrough().
if (typeof globalThis.ReadableStream !== 'function' ||
    typeof globalThis.TransformStream !== 'function' ||
    typeof globalThis.WritableStream !== 'function' ||
    !globalThis.ReadableStream.prototype[Symbol.asyncIterator]) {
  Object.assign(globalThis, { ReadableStream, TransformStream, WritableStream });
}

// React Native's abort-controller lacks this method used by AI SDK and Llama.
if (typeof AbortSignal.prototype.throwIfAborted !== 'function') {
  Object.defineProperty(AbortSignal.prototype, 'throwIfAborted', {
    configurable: true,
    value(this: AbortSignal) {
      if (this.aborted) {
        throw this.reason ?? Object.assign(new Error('Aborted'), { name: 'AbortError' });
      }
    },
  });
}

if (typeof AbortSignal.any !== 'function') {
  Object.defineProperty(AbortSignal, 'any', {
    configurable: true,
    value(signals: AbortSignal[]) {
      const controller = new AbortController();
      function cancel() {
        for (const signal of signals) signal.removeEventListener('abort', cancel);
        controller.abort();
      }
      if (signals.some(signal => signal.aborted)) cancel();
      else for (const signal of signals) signal.addEventListener('abort', cancel);
      return controller.signal;
    },
  });
}
