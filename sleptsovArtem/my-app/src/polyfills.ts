import { TransformStream, ReadableStream, WritableStream } from 'web-streams-polyfill';

for (const [key, value] of Object.entries({ TransformStream, ReadableStream, WritableStream })) {
  if (!(key in globalThis)) Object.assign(globalThis, { [key]: value });
}

const encoding = require('@stardazed/streams-text-encoding');
for (const key of ['TextDecoderStream', 'TextEncoderStream']) {
  if (!(key in globalThis)) Object.assign(globalThis, { [key]: encoding[key] });
}
