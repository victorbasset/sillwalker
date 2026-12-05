// (it. 4307) Clés en double dans un objet littéral : la seconde écrase la première SANS erreur (it. 4306 : la réplique du héros
// « perfectFirst » reprise pour la victoire parfaite remplaçait celle du premier objet parfait). Analyse de chaque fichier du jeu
// (src) par l'acorn embarqué dans Node (lancé avec --expose-internals) ; sans lui, un avertissement et rien de bloqué.
// Usage : node --expose-internals scripts/check-dupkeys.cjs (lancé par npm test)
const fs = require("fs"), path = require("path");
let acorn, walk;
try { acorn = require("internal/deps/acorn/acorn/dist/acorn"); walk = require("internal/deps/acorn/acorn-walk/dist/walk"); }
catch (e) { console.log("check-dupkeys : acorn interne de Node introuvable, contrôle sauté"); process.exit(0); }
const root = path.join(__dirname, "..", "src");
const files = [];
(function scan(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) scan(p); else if (/\.(c|m)?js$/.test(e.name)) files.push(p); } })(root);
let dups = 0, objs = 0;
for (const f of files) {
  const src = fs.readFileSync(f, "utf8"); let ast;
  for (const sourceType of ["module", "script"]) {
    try { ast = acorn.parse(src, { ecmaVersion: "latest", sourceType, locations: true, allowHashBang: true, allowReturnOutsideFunction: sourceType === "script" }); break; } catch (e) { ast = null; }
  }
  if (!ast) { console.log("check-dupkeys : illisible " + path.relative(root, f)); dups++; continue; }
  walk.full(ast, (node) => {
    if (node.type !== "ObjectExpression") return;
    objs++;
    const seen = new Map();
    for (const p of node.properties) {
      if (p.type !== "Property" || p.computed || p.kind !== "init") continue;
      const k = p.key.type === "Identifier" ? p.key.name : p.key.type === "Literal" ? String(p.key.value) : null;
      if (k == null) continue;
      if (seen.has(k)) { dups++; console.log(`check-dupkeys : ${path.relative(path.join(root, ".."), f)}:${p.loc.start.line} clé « ${k} » déjà à la ligne ${seen.get(k)}`); }
      else seen.set(k, p.loc.start.line);
    }
  });
}
console.log(`check-dupkeys : ${files.length} fichiers, ${objs} objets, ${dups} clé(s) en double`);
process.exit(dups ? 1 : 0);
