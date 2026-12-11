import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TMP_DIR = path.join(ROOT, 'dist-portable-tmp');
const OUT_FILE = path.join(ROOT, 'nagawara-ward23-portable.html');

console.log('Building portable single-file bundle...');
execSync('npx vite build --config vite.portable.config.js', {
  cwd: ROOT,
  stdio: 'inherit',
});

const assetsDir = fs.existsSync(path.join(TMP_DIR, 'assets'))
  ? path.join(TMP_DIR, 'assets')
  : TMP_DIR;

const files = fs.readdirSync(assetsDir);
const jsFile = files.find((f) => f.endsWith('.js'));
const cssFile = files.find((f) => f.endsWith('.css'));

if (!jsFile) {
  throw new Error('Could not find compiled JS bundle in ' + assetsDir);
}

const jsCode = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8').replace(/<\/script>/gi, '<\\/script>');
const cssCode = cssFile ? fs.readFileSync(path.join(assetsDir, cssFile), 'utf8') : '';

const faviconSvgPath = path.join(ROOT, 'public', 'favicon.svg');
const faviconDataUri = fs.existsSync(faviconSvgPath)
  ? 'data:image/svg+xml;base64,' + fs.readFileSync(faviconSvgPath).toString('base64')
  : '';

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CivicPulse Bengaluru — Nagawara (Ward 23) Community Indicators Dashboard</title>
    ${faviconDataUri ? `<link rel="icon" type="image/svg+xml" href="${faviconDataUri}" />` : ''}
    <style>${cssCode}</style>
  </head>
  <body class="antialiased selection:bg-teal-500/20 selection:text-teal-800">
    <div id="root"></div>
    <script>${jsCode}</script>
  </body>
</html>
`;

fs.writeFileSync(OUT_FILE, html, 'utf8');
fs.rmSync(TMP_DIR, { recursive: true, force: true });

const sizeKb = Math.round(fs.statSync(OUT_FILE).size / 1024);
console.log(`\n  Portable standalone file generated: ${OUT_FILE} (${sizeKb} KB)`);
console.log('  Share this single .html file via WhatsApp/Drive/Email — double-click to open anywhere!\n');
