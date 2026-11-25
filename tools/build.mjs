// Builds the game. No dependencies.
//   dist/GalacticCrisis.html          the whole game in one file (single player offline; joins online games)
//   dist/galactic-crisis-server.cjs   the host app: serves the game, hosts multiplayer (node dist/galactic-crisis-server.cjs)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = f => readFileSync(join(root, 'src', f), 'utf8');
const font = readFileSync(join(root, 'src', 'roboto.woff')).toString('base64');
const parts = ['sim.js', 'i18n.js', 'zh.js', 'zh2.js', 'zh3.js', 'client.js', 'audio.js', 'render.js', 'hud.js', 'screens.js', 'mp.js', 'main.js'];
const head = src('head.html').replace('__FONT__', font);
const html = head + parts.map(src).join('\n') + '\n}\n</script>\n</body>\n</html>\n';
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'GalacticCrisis.html'), html);
const server = readFileSync(join(root, 'server', 'server.js'), 'utf8');
const bundle = "'use strict';\nglobalThis.__GC_EMBED = { html: " + JSON.stringify(html) + ", sim: " + JSON.stringify(src('sim.js')) + " };\n" + server.replace(/^'use strict';\n/, '');
writeFileSync(join(root, 'dist', 'galactic-crisis-server.cjs'), bundle);
console.log('built dist/GalacticCrisis.html', html.length, 'bytes; dist/galactic-crisis-server.cjs', bundle.length, 'bytes');
