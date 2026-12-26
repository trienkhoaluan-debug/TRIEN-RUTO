import { createRequire } from 'node:module'; const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const out = process.argv[2]; const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); pg.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 300))); pg.on('pageerror', e => console.log('PAGEERR', e.message, e.stack?.slice(0, 300)));
await pg.addInitScript(() => { globalThis.__TEST = 1; }); await pg.goto('file://' + process.cwd() + '/dist/index.html'); await pg.waitForTimeout(3000); await pg.screenshot({ path: out + '/menu.png' });
await pg.click('#solo'); await pg.waitForTimeout(5000); await pg.screenshot({ path: out + '/go.png' });
await pg.waitForTimeout(9000); await pg.screenshot({ path: out + '/fight.png' }); console.log(await pg.evaluate(() => { const T = globalThis.__TEST; return { calls: T.view.r.info.render.calls, tris: T.view.r.info.render.triangles, left: T.G.sim.left, ft: T.view.ft, ratio: T.view.ratio }; }));
await b.close();
