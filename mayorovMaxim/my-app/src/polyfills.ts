import '@azure/core-asynciterator-polyfill';
import structuredClone from '@ungap/structured-clone';
import { ReadableStream, WritableStream, TransformStream } from 'web-streams-polyfill';

if (typeof globalThis.structuredClone !== 'function') {
  // @ts-ignore
  globalThis.structuredClone = structuredClone;
}

if (typeof globalThis.ReadableStream === 'undefined') {
  // @ts-ignore
  globalThis.ReadableStream = ReadableStream;
}

if (typeof globalThis.WritableStream === 'undefined') {
  // @ts-ignore
  globalThis.WritableStream = WritableStream;
}

if (typeof globalThis.TransformStream === 'undefined') {
  // @ts-ignore
  globalThis.TransformStream = TransformStream;
}
