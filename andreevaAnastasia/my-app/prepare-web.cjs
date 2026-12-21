const fs = require('node:fs');

fs.mkdirSync('public', { recursive: true });
fs.copyFileSync(require.resolve('@wllama/wllama/esm/single-thread/wllama.wasm'), 'public/wllama.wasm');
