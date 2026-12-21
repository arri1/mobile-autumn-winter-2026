import '@azure/core-asynciterator-polyfill';
import 'web-streams-polyfill/polyfill';
import structuredClone from '@ungap/structured-clone';

if (typeof globalThis.structuredClone !== 'function') {
    globalThis.structuredClone = structuredClone;
}