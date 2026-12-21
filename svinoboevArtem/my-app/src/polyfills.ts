// В Hermes нет стримов и structuredClone, а AI SDK без них не работает.
// Файл импортируется первым в index.ts.
import '@azure/core-asynciterator-polyfill';
import structuredClone from '@ungap/structured-clone';
import { ReadableStream, TransformStream, WritableStream } from 'web-streams-polyfill';

if (!('structuredClone' in globalThis)) {
  globalThis.structuredClone = structuredClone as typeof globalThis.structuredClone;
}

globalThis.DOMException = Error as unknown as typeof DOMException;
globalThis.ReadableStream = ReadableStream as unknown as typeof globalThis.ReadableStream;
globalThis.TransformStream = TransformStream as unknown as typeof globalThis.TransformStream;
globalThis.WritableStream = WritableStream as unknown as typeof globalThis.WritableStream;
