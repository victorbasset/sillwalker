"""Branche RELEASE_0120 dans un dossier donné (argv[1]) : clés, traductions, NEWS_RELEASES, version, tests de version.
Préparé dans la nuit du 4 au 5 décembre (it. 4277) ; à rejouer dans un git worktree le matin de la sortie (répétition, it. 3909), puis sur le dépôt le soir.
Compléter d'abord docs/release-0120.json avec les nouveautés (6 à 12 au total, 10 langues)."""
import json, subprocess, sys, re
R = sys.argv[1].rstrip('/') + '/'
d = json.load(open(R + 'docs/release-0120.json', encoding='utf-8'))
fr = d['fr']
out = subprocess.run(['node', '--experimental-default-type=module', R + 'scripts/i18n-append.mjs', json.dumps(fr, ensure_ascii=False)], capture_output=True, text=True, cwd=R).stdout
idx = {}
for l in out.strip().splitlines():
    n, _, k = l.partition(' ')
    if n.isdigit(): idx[k.strip()] = int(n)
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
s = s.replace(a, 'const RELEASE_0120 = [\n' + ''.join('  ' + json.dumps(x, ensure_ascii=False) + ',\n' for x in fr) + '];\n' + a)
m = re.search(r'\{ version: "0\.1\.19", after: 298, items: RELEASE_0119 \}', s); assert m
s = s.replace(m.group(0), m.group(0) + ', { version: "0.1.20", after: 313, items: RELEASE_0120 }')
open(p, 'w', encoding='utf-8').write(s)
p = R + 'package.json'; s = open(p, encoding='utf-8').read()
assert '"version": "0.1.19"' in s
open(p, 'w', encoding='utf-8').write(s.replace('"version": "0.1.19"', '"version": "0.1.20"', 1))
print("branché ; clés nouvelles", sorted(idx.values()), "; reprises", len(fr) - len(idx))
p = R + 'scripts/test-logic.js'; s = open(p, encoding='utf-8').read()
old = '''  // (it. 4055) la plus récente est la 0.1.19 (distribuée avec l'édition 299) ; un joueur de la 0.1.18 (édition 298) la voit
  assert.equal(releaseFor(298)?.version, "0.1.19", "dernière édition lue = 298 (0.1.18)");
  assert.equal(releaseFor(279)?.version, "0.1.19", "0.1.17 : la version la plus récente");
  assert.equal(releaseFor(32)?.version, "0.1.19", "plus ancien encore (0.1.2) : la version la plus récente");
  assert.equal(releaseFor(299), null, "a déjà lu des éditions de la 0.1.19 : éditions normales");'''
new = '''  // (it. 4277) la plus récente est la 0.1.20 (distribuée avec l'édition 314) ; un joueur de la 0.1.19 (édition 313) la voit
  assert.equal(releaseFor(313)?.version, "0.1.20", "dernière édition lue = 313 (0.1.19)");
  assert.equal(releaseFor(298)?.version, "0.1.20", "0.1.18 : la version la plus récente");
  assert.equal(releaseFor(32)?.version, "0.1.20", "plus ancien encore (0.1.2) : la version la plus récente");
  assert.equal(releaseFor(314), null, "a déjà lu des éditions de la 0.1.20 : éditions normales");'''
assert s.count(old) == 1
s = s.replace(old, new).replace('227, 258, 279, 298])', '227, 258, 279, 298, 313])', 1)
old = '''?.version, "0.1.19", "fenêtre de la version la plus récente (0.1.19 depuis l’it. 4055)");'''
assert s.count(old) == 1
s = s.replace(old, '''?.version, "0.1.20", "fenêtre de la version la plus récente (0.1.20 depuis l’it. 4277)");''')
open(p, 'w', encoding='utf-8').write(s)
print("tests de version : 0.1.20")
