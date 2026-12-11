// Bundle budget gate (CI: `npm run build` then this check via `node scripts/check-bundle-size.mjs`).
// Fails the build when the total gzipped JavaScript in dist/assets exceeds the budget.
// Budget: 500 KB gzip total JS — generous for the initial scaffold; the performance
// agent (rule 09) owns tightening it per route.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const MAX_TOTAL_JS_GZIP_KB = 500;
const assetsDir = join(process.cwd(), 'dist', 'assets');

const jsFiles = readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
let totalGzip = 0;
for (const file of jsFiles) {
  const buf = readFileSync(join(assetsDir, file));
  const gz = gzipSync(buf).length;
  totalGzip += gz;
  console.info(
    `  ${file}: ${(buf.length / 1024).toFixed(1)} KB (${(gz / 1024).toFixed(1)} KB gzip)`,
  );
}
const totalKb = totalGzip / 1024;
console.info(`Total JS gzip: ${totalKb.toFixed(1)} KB (budget ${MAX_TOTAL_JS_GZIP_KB} KB)`);
if (totalKb > MAX_TOTAL_JS_GZIP_KB) {
  console.error(`BUNDLE BUDGET EXCEEDED: ${totalKb.toFixed(1)} KB > ${MAX_TOTAL_JS_GZIP_KB} KB`);
  process.exit(1);
}
console.info('Bundle budget OK.');
