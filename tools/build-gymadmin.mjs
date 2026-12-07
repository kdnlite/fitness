// Turns src/gymadmin.html (the gym website editor) into a JS module the Pages Function can serve.
import { readFileSync, writeFileSync } from 'node:fs';
const src = new URL('../src/gymadmin.html', import.meta.url), out = new URL('../functions/_lib/gymadmin.js', import.meta.url);
writeFileSync(out, '// Generated from src/gymadmin.html by tools/build-gymadmin.mjs. Do not edit by hand.\nexport default ' + JSON.stringify(readFileSync(src, 'utf8')) + ';\n');
console.log('built functions/_lib/gymadmin.js');
