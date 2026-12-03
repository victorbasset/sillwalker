"""Branche RELEASE_0118 dans un dossier donné (argv[1], « . » pour le dépôt) : clés, traductions, NEWS_RELEASES, version, tests de version (it. 3909, répété dans un git worktree : npm test, lang-overflow, autotest au vert). À lancer UNE fois, le soir de la sortie."""
import json, subprocess, sys, re
R = sys.argv[1].rstrip('/') + '/'
d = json.load(open(R + 'docs/release-0118.json', encoding='utf-8'))
fr = d['fr']
out = subprocess.run(['node', '--experimental-default-type=module', R + 'scripts/i18n-append.mjs', json.dumps(fr, ensure_ascii=False)], capture_output=True, text=True, cwd=R).stdout
idx = {}
for l in out.strip().splitlines():
    n, k = l.split(' ', 1); idx[k.strip()] = int(n)
# un texte déjà présent (même phrase qu'une édition « Quoi de neuf ») garde sa clé et sa traduction existantes
new = [k for k in fr if k in idx]
for lang in ['en', 'es', 'pt', 'de', 'pl', 'ru', 'zh', 'ja', 'ko']:
    p = R + f'src/renderer/i18n/lang/{lang}.js'; s = open(p, encoding='utf-8').read()
    i = s.rstrip().rfind('};'); body = s[:i].rstrip()
    if not body.endswith(','): body += ','
    lines = [f'  {idx[k]}: {json.dumps(v, ensure_ascii=False)}' for k, v in zip(fr, d[lang]) if k in idx]
    open(p, 'w', encoding='utf-8').write(body + '\n' + ',\n'.join(lines) + '\n};\n')
p = R + 'src/renderer/game/news.js'; s = open(p, encoding='utf-8').read()
a = 'export const NEWS_RELEASES = ['
assert s.count(a) == 1
s = s.replace(a, 'const RELEASE_0118 = [\n' + ''.join('  ' + json.dumps(x, ensure_ascii=False) + ',\n' for x in fr) + '];\n' + a)
m = re.search(r'\{ version: "0\.1\.17", after: 258, items: RELEASE_0117 \}', s); assert m
s = s.replace(m.group(0), m.group(0) + ', { version: "0.1.18", after: 279, items: RELEASE_0118 }')
open(p, 'w', encoding='utf-8').write(s)
p = R + 'package.json'; s = open(p, encoding='utf-8').read()
assert '"version": "0.1.17"' in s
open(p, 'w', encoding='utf-8').write(s.replace('"version": "0.1.17"', '"version": "0.1.18"', 1))
print("branché ; clés nouvelles", sorted(idx.values()), "; reprises", len(fr) - len(idx))
p = R + 'scripts/test-logic.js'; s = open(p, encoding='utf-8').read()
old = '''  assert.equal(releaseFor(258)?.version, "0.1.17", "dernière édition lue = 258 (0.1.16)");
  assert.equal(releaseFor(227)?.version, "0.1.17", "0.1.15 : la version la plus récente");
  assert.equal(releaseFor(32)?.version, "0.1.17", "plus ancien encore (0.1.2) : la version la plus récente");
  assert.equal(releaseFor(259), null, "a déjà lu des éditions de la 0.1.17 : éditions normales");'''
new = '''  // (it. 3909) la plus récente est la 0.1.18 (distribuée avec l'édition 287) ; un joueur de la 0.1.17 (édition 279) la voit
  assert.equal(releaseFor(279)?.version, "0.1.18", "dernière édition lue = 279 (0.1.17)");
  assert.equal(releaseFor(258)?.version, "0.1.18", "0.1.16 : la version la plus récente");
  assert.equal(releaseFor(32)?.version, "0.1.18", "plus ancien encore (0.1.2) : la version la plus récente");
  assert.equal(releaseFor(280), null, "a déjà lu des éditions de la 0.1.18 : éditions normales");'''
assert s.count(old) == 1
s = s.replace(old, new).replace('for (const v of [32, 58, 101, 114, 132, 152, 176, 183, 189, 195, 202, 212, 220, 227, 258])', 'for (const v of [32, 58, 101, 114, 132, 152, 176, 183, 189, 195, 202, 212, 220, 227, 258, 279])', 1)
open(p, 'w', encoding='utf-8').write(s)
print("tests de version : 0.1.18")
p = R + 'scripts/test-logic.js'; s = open(p, encoding='utf-8').read()
old = '''?.version, "0.1.17", "fenêtre de la version la plus récente (0.1.17 depuis l’it. 3793)");'''
assert s.count(old) == 1
open(p, 'w', encoding='utf-8').write(s.replace(old, '''?.version, "0.1.18", "fenêtre de la version la plus récente (0.1.18 depuis l’it. 3909)");'''))
print("test de la vieille sauvegarde : 0.1.18")
