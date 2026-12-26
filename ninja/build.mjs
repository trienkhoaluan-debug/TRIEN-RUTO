// Gói game Ninja Vọng Âm thành một file HTML: docs/ninja/index.html (web + APK)
import.meta.dirname && process.chdir(import.meta.dirname + "/..");
import { build } from 'esbuild'; import { readFileSync as rd, writeFileSync as wr, mkdirSync } from 'node:fs';
const font = (pkg, file, fam, w) => ['vietnamese', 'latin'].map(s => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${rd(`node_modules/@fontsource/${pkg}/files/${file.replace('*', s)}`).toString('base64')}) format("woff2");unicode-range:${s === 'latin' ? 'U+0000-00FF,U+2013-2026' : 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0309,U+0323,U+1EA0-1EF9'}}`).join('');
const css = font('bungee', 'bungee-*-400-normal.woff2', 'Bungee', 400) + [500, 700, 800].map(w => font('be-vietnam-pro', `be-vietnam-pro-*-${w}-normal.woff2`, 'Be Vietnam Pro', w)).join('');
const r = await build({ absWorkingDir: process.cwd(), entryPoints: ['./ninja/src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script'), html = rd('ninja/src/index.html', 'utf8').replace('/*FONTS*/', () => css);
const page = html.replace('/*GAME*/', () => js); mkdirSync('docs/ninja', { recursive: true }); mkdirSync('dist', { recursive: true }); wr('docs/ninja/index.html', page);
wr('dist/ninja-preview.html', html.replace('/*GAME*/', () => 'globalThis.NVA_OFFLINE=1;' + js)); console.log('docs/ninja/index.html', (page.length / 1024 | 0) + ' KB');

