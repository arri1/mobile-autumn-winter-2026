import '@azure/core-asynciterator-polyfill';
import { ReadableStream, TransformStream, WritableStream } from 'web-streams-polyfill';
import structuredClone from '@ungap/structured-clone';

if (!('structuredClone' in globalThis)) {
  globalThis.structuredClone = structuredClone as typeof globalThis.structuredClone;
}

globalThis.DOMException = Error as unknown as typeof DOMException;

// Hermes / React Native need Streams for AI SDK + @react-native-ai/apple
globalThis.ReadableStream = ReadableStream as unknown as typeof globalThis.ReadableStream;
globalThis.TransformStream = TransformStream as unknown as typeof globalThis.TransformStream;
globalThis.WritableStream = WritableStream as unknown as typeof globalThis.WritableStream;