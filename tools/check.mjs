// Vérifications rapides, sans navigateur : syntaxe JS, cohérence de l'itération et du carnet de bord.
import fs from 'node:fs';
import vm from 'node:vm';
import { readMeta } from './meta.mjs';

const html = fs.readFileSync('site/index.html', 'utf8');
const errors = [];
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!scripts.length && !/<script[^>]*\bsrc=/.test(html)) errors.push('aucun script trouvé');
scripts.forEach((code, i) => { try { new vm.Script(code, { filename: `inline-${i}.js` }); } catch (e) { errors.push(`script ${i} : ${e.message}`); } });
let allCode = scripts.join('\n');
const declared = new Map();   // nom de premier niveau → fichier qui le déclare
for (const m of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) {
  const src = m[1];
  if (/^https?:/.test(src)) continue;
  if (!fs.existsSync('site/' + src)) { errors.push(`${src} : fichier introuvable`); continue; }
  const code = fs.readFileSync('site/' + src, 'utf8'); allCode += '\n' + code;
  try { new vm.Script(code, { filename: src }); } catch (e) { errors.push(`${src} : ${e.message}`); }
  // les scripts partagent leurs déclarations de premier niveau : une fonction déclarée deux fois écrase l'autre sans prévenir
  for (const d of code.matchAll(/^(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)) {
    if (declared.has(d[1])) errors.push(`${d[1]} est déclaré deux fois (${declared.get(d[1])} et ${src}) : la seconde déclaration écrase la première`);
    else declared.set(d[1], src);
  }
}

// l'état du jeu G est rempli par de grands littéraux (`Object.assign(G, { … })`) : une clé répétée écrase la première sans prévenir
function dupKeys(code, file) {
  for (const m of code.matchAll(/Object\.assign\(G, \{/g)) {
    const seen = new Set(), line = code.slice(0, m.index).split('\n').length;
    let depth = 1, i = m.index + m[0].length, expectKey = true;
    while (i < code.length && depth > 0) {
      const ch = code[i];
      if (ch === '/' && code[i + 1] === '/') { i = code.indexOf('\n', i); if (i < 0) break; continue; }
      if (ch === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i) + 2; continue; }
      if (ch === "'" || ch === '"' || ch === '`') { let j = i + 1; while (j < code.length && code[j] !== ch) j += code[j] === '\\' ? 2 : 1; i = j + 1; expectKey = false; continue; }
      if ('{[('.includes(ch)) depth++;
      else if ('}])'.includes(ch)) depth--;
      else if (ch === ',' && depth === 1) expectKey = true;
      else if (depth === 1 && expectKey && /[A-Za-z_$]/.test(ch)) {
        const k = /^[A-Za-z_$][\w$]*/.exec(code.slice(i))[0], rest = code.slice(i + k.length).trimStart();
        if (rest[0] === ':' || rest[0] === ',' || rest[0] === '}') {
          if (seen.has(k)) errors.push(`${file} (ligne ${line}) : la clé « ${k} » de G est écrite deux fois, la seconde écrase la première`);
          seen.add(k);
        }
        expectKey = false; i += k.length; continue;
      } else if (!/\s/.test(ch)) expectKey = false;
      i++;
    }
  }
}
for (const m of html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)) if (!/^https?:/.test(m[1]) && fs.existsSync('site/' + m[1])) dupKeys(fs.readFileSync('site/' + m[1], 'utf8'), m[1]);

let meta;
try { meta = readMeta(); } catch (e) { errors.push(e.message); }
if (meta) {
  const { GAME_META: M, JOURNAL: J } = meta;
  if (!Number.isInteger(M.iteration) || M.iteration < 1) errors.push('GAME_META.iteration doit être un entier >= 1');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(M.date)) errors.push('GAME_META.date doit être au format AAAA-MM-JJ');
  if (!M.title) errors.push('GAME_META.title manquant');
  J.forEach((j, i) => {
    if (j.iteration !== i + 1) errors.push(`JOURNAL[${i}] devrait être l'itération ${i + 1} (trouvé ${j.iteration}) : ne jamais supprimer d'entrée`);
    if (!j.title || !Array.isArray(j.notes) || !j.notes.length) errors.push(`JOURNAL[${i}] : titre ou notes manquants`);
  });
  if (J.length && J[J.length - 1].iteration !== M.iteration) errors.push(`la dernière entrée du JOURNAL (${J[J.length - 1].iteration}) ne correspond pas à GAME_META.iteration (${M.iteration})`);
  if (!allCode.includes('window.__cap')) errors.push("l'API de capture window.__cap a disparu : tools/record.mjs ne pourra plus filmer");
  if (errors.length === 0) console.log(`OK : itération ${M.iteration} « ${M.title} », ${J.length} entrée(s) au carnet.`);
}
if (errors.length) { console.error('Problèmes :\n- ' + errors.join('\n- ')); process.exit(1); }
