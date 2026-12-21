import '@azure/core-asynciterator-polyfill';
import structuredClone from '@ungap/structured-clone';
import { ReadableStream, TransformStream, WritableStream } from 'web-streams-polyfill';

globalThis.structuredClone ??= value => structuredClone(value);
if (typeof globalThis.DOMException === 'undefined') {
  Object.assign(globalThis, { DOMException: Error });
}

// Hermes can have only part of the Streams API. Keep all three implementations compatible.
if (!globalThis.ReadableStream?.prototype[Symbol.asyncIterator] ||
    !globalThis.TransformStream || !globalThis.WritableStream) {
  Object.assign(globalThis, { ReadableStream, TransformStream, WritableStream });
}
