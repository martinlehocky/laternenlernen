// Baut js/icons.js aus dem npm-Paket "remixicon": node werkzeug/icons.mjs <Pfad zum Ordner icons>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const namen = `calendar-event-fill book-open-fill links-fill time-fill user-heart-fill team-fill ancient-gate-fill
emotion-happy-fill scissors-cut-fill community-fill book-2-fill hand-heart-fill repeat-fill shopping-bag-3-fill megaphone-fill
zzz-fill file-list-3-fill moon-fill chat-quote-fill sun-fill door-open-fill group-fill restaurant-fill restart-fill question-fill
eye-fill boxing-fill heart-3-fill footprint-fill cake-3-fill lightbulb-fill
home-5-line home-5-fill focus-3-line focus-3-fill quill-pen-line quill-pen-fill book-open-line
arrow-left-line arrow-right-s-line close-line check-line eye-line eye-off-line lightbulb-flash-line delete-bin-line refresh-line list-check-2 restart-line`.split(/\s+/);
const wurzel = process.argv[2], aus = {};
const alle = readdirSync(wurzel, { recursive: true });
for (const n of namen) {
  const p = alle.find(f => f.split('/').pop() === n + '.svg');
  if (!p) throw new Error('Icon fehlt: ' + n);
  aus[n] = [...readFileSync(join(wurzel, p), 'utf8').matchAll(/ d="([^"]+)"/g)].map(m => m[1]).join(' ');
}
writeFileSync(new URL('../js/icons.js', import.meta.url), '/* Remix Icon (remixicon.com), erzeugt mit werkzeug/icons.mjs */\nwindow.ICONS = ' + JSON.stringify(aus, null, 1) + ';\n');
console.log(Object.keys(aus).length, 'Icons');
