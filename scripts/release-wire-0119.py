"""Branche RELEASE_0119 dans un dossier donné (argv[1]) : clés, traductions, NEWS_RELEASES, version, tests de version.
Préparé la veille (it. 4055) ; à rejouer dans un git worktree le matin de la sortie (répétition, it. 3909), puis sur le dépôt le soir.
Compléter d'abord docs/release-0119.json avec les nouveautés du 4 décembre (6 à 12 au total, 10 langues)."""
import json, subprocess, sys, re
R = sys.argv[1].rstrip('/') + '/'
d = json.load(open(R + 'docs/release-0119.json', encoding='utf-8'))
fr = d['fr']
out = subprocess.run(['node', '--experimental-default-type=module', R + 'scripts/i18n-append.mjs', json.dumps(fr, ensure_ascii=False)], capture_output=True, text=True, cwd=R).stdout
idx = {}
for l in out.strip().splitlines():
    n, _, k = l.partition(' ')
    if n.isdigit(): idx[k.strip()] = int(n)  # « rien … » : toutes les phrases existent déjà
# un texte déjà présent (même phrase qu'une édition « Quoi de neuf ») garde sa clé et sa traduction existantes
for lang in ['en', 'es', 'pt', 'de', 'pl', 'ru', 'zh', 'ja', 'ko']:
    lines = [f'  {idx[k]}: {json.dumps(v, ensure_ascii=False)}' for k, v in zip(fr, d[lang]) if k in idx]
    if not lines:
        continue
    p = R + f'src/renderer/i18n/lang/{lang}.js'; s = open(p, encoding='utf-8').read()
    i = s.rstrip().rfind('};'); body = s[:i].rstrip()
    if not body.endswith(','): body += ','
    open(p, 'w', encoding='utf-8').write(body + '\n' + ',\n'.join(lines) + '\n};\n')
p = R + 'src/renderer/game/news.js'; s = open(p, encoding='utf-8').read()
a = 'export const NEWS_RELEASES = ['
assert s.count(a) == 1
s = s.replace(a, 'const RELEASE_0119 = [\n' + ''.join('  ' + json.dumps(x, ensure_ascii=False) + ',\n' for x in fr) + '];\n' + a)
m = re.search(r'\{ version: "0\.1\.18", after: 279, items: RELEASE_0118 \}', s); assert m
s = s.replace(m.group(0), m.group(0) + ', { version: "0.1.19", after: 298, items: RELEASE_0119 }')
open(p, 'w', encoding='utf-8').write(s)
p = R + 'package.json'; s = open(p, encoding='utf-8').read()
assert '"version": "0.1.18"' in s
open(p, 'w', encoding='utf-8').write(s.replace('"version": "0.1.18"', '"version": "0.1.19"', 1))
print("branché ; clés nouvelles", sorted(idx.values()), "; reprises", len(fr) - len(idx))
p = R + 'scripts/test-logic.js'; s = open(p, encoding='utf-8').read()
old = '''  assert.equal(releaseFor(279)?.version, "0.1.18", "dernière édition lue = 279 (0.1.17)");
  assert.equal(releaseFor(258)?.version, "0.1.18", "0.1.16 : la version la plus récente");
  assert.equal(releaseFor(32)?.version, "0.1.18", "plus ancien encore (0.1.2) : la version la plus récente");
  assert.equal(releaseFor(280), null, "a déjà lu des éditions de la 0.1.18 : éditions normales");'''
new = '''  // (it. 4055) la plus récente est la 0.1.19 (distribuée avec l'édition 299) ; un joueur de la 0.1.18 (édition 298) la voit
  assert.equal(releaseFor(298)?.version, "0.1.19", "dernière édition lue = 298 (0.1.18)");
  assert.equal(releaseFor(279)?.version, "0.1.19", "0.1.17 : la version la plus récente");
  assert.equal(releaseFor(32)?.version, "0.1.19", "plus ancien encore (0.1.2) : la version la plus récente");
  assert.equal(releaseFor(299), null, "a déjà lu des éditions de la 0.1.19 : éditions normales");'''
assert s.count(old) == 1
s = s.replace(old, new).replace('227, 258, 279])', '227, 258, 279, 298])', 1)
old = '''?.version, "0.1.18", "fenêtre de la version la plus récente (0.1.18 depuis l’it. 3909)");'''
assert s.count(old) == 1
s = s.replace(old, '''?.version, "0.1.19", "fenêtre de la version la plus récente (0.1.19 depuis l’it. 4055)");''')
open(p, 'w', encoding='utf-8').write(s)
print("tests de version : 0.1.19")
