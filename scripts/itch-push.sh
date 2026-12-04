#!/usr/bin/env bash
# (it. 1164, demande de Victor) Mise à jour du jeu sur itch.io avec butler, depuis le serveur.
# Usage : [REF=v0.1.3] scripts/itch-push.sh <compte/jeu> [--dry-run]     (ex. scripts/itch-push.sh victor/sillwalker)
#   1. construit les trois versions de la version de package.json dans dist-itch/ (Mac : signature ad hoc,
#      scripts/mac-from-linux.sh ; sans elle, le binaire arm64 est tué au lancement) ;
#   2. les envoie sur trois canaux : windows (dossier win-unpacked), linux (dossier avec l'AppImage), mac (zip de
#      l'app signée, liens symboliques gardés), avec --userversion = la version de package.json.
# butler n'envoie que les différences ; l'application itch met le jeu à jour d'elle-même. Connexion : une fois,
# `butler login` (ou la clé d'API dans ~/.config/itch/butler_creds). Les envois apparaissent dans « Edit game » →
# Uploads ; masquer les anciens fichiers envoyés à la main.
# Avant : npm test, autotest, notes de version (NEWS_RELEASES) à jour (le test des notes de version le vérifie).
# Après l'envoi (it. 3194) : dépôt dans Médias/dist-itch avec empreintes, puis publication du devlog (scripts/itch-devlog.cjs)
# si docs/devlog-<version>.md, steam/itch/devlog-<version>.html et steam/itch/cover-<version>.png existent.
set -euo pipefail
TARGET="${1:?usage : scripts/itch-push.sh <compte/jeu> [--dry-run]}"; DRY="${2:-}"
cd "$(dirname "$0")/.."
# (it. 1165) REF=v0.1.3 : construit une version figée (étiquette git) dans un dossier de travail à part, même si le
# code a avancé depuis ; les fichiers construits sont recopiés dans dist-itch/ du dépôt (le dossier de travail est effacé)
if [ -n "${REF:-}" ]; then
  WT=$(mktemp -d); git worktree add -f "$WT" "$REF" >/dev/null 2>&1; ln -s "$PWD/node_modules" "$WT/node_modules"
  cp scripts/mac-from-linux.sh "$WT/scripts/" 2>/dev/null || true
  trap 'git worktree remove --force "$WT" >/dev/null 2>&1 || true' EXIT
  ROOT="$PWD"; cd "$WT"
fi
BUTLER="${BUTLER:-$HOME/.local/bin/butler}"; RCS="${RCS:-$HOME/.local/bin/rcodesign}"
VER=$(node -p "require('./package.json').version")
echo "Sillwalker $VER → $TARGET"
# (it. 3649) la 0.1.16 est partie avec le titre du brouillon de la veille : un devlog encore marqué « BROUILLON » arrête tout
DL="${ROOT:-$PWD}/docs/devlog-$VER.md"
if [ -s "$DL" ] && grep -q "BROUILLON" "$DL"; then echo "docs/devlog-$VER.md porte encore « BROUILLON » : relire titre et tags, retirer la mention ; rien n'est construit ni envoyé"; exit 1; fi
# (it. 3900) le champ « Titre » est lu jusqu'à la puce suivante (itch-devlog.cjs) : une remarque mise sous le titre partirait avec lui (it. 3898-3899)
if [ -s "$DL" ]; then TL=$(node -e 'const p=require("fs").readFileSync(process.argv[1],"utf8");const m=p.match(/\*\*Titre :\*\*\s*([\s\S]*?)(?=\n- \*\*|\n\n|$)/);console.log(m?m[1].replace(/\s+/g," ").trim().length:0)' "$DL"); if [ "${TL:-0}" -gt 100 ]; then echo "docs/devlog-$VER.md : titre de $TL caractères (une remarque s'y est collée ?) ; rien n'est construit ni envoyé"; exit 1; fi; fi
# (it. 4192) session web d'itch.io encore valable ? Sinon le devlog échouerait APRÈS l'envoi des constructions
if [ -s "$DL" ] && ! xvfb-run -a "${ROOT:-$PWD}/node_modules/.bin/electron" --no-sandbox "${ROOT:-$PWD}/scripts/itch-devlog.cjs" --check 2>/dev/null | grep -q "DEVLOG-SESSION-OK"; then echo "session web d'itch.io expirée (~/.config/itch/web_session) : la redemander à Victor ; rien n'est construit ni envoyé"; exit 1; fi
rm -rf dist-itch
npm run -s dist:itch >/dev/null                     # Windows : win-unpacked + zip
npm run -s dist:itch:appimage >/dev/null             # Linux : AppImage
bash scripts/mac-from-linux.sh "$RCS" "$PWD/dist-itch" >/dev/null   # Mac : zip de l'app signée
LIN=$(mktemp -d); cp "dist-itch/Sillwalker-$VER-linux.AppImage" "$LIN/"; chmod +x "$LIN"/*.AppImage
if [ -n "${REF:-}" ]; then rm -rf "$ROOT/dist-itch"; mkdir -p "$ROOT/dist-itch"; cp -a dist-itch/Sillwalker-* dist-itch/win-unpacked "$ROOT/dist-itch/"; fi
for f in "dist-itch/win-unpacked/Sillwalker.exe" "dist-itch/Sillwalker-$VER-mac-arm64.zip" "$LIN/Sillwalker-$VER-linux.AppImage"; do
  [ -s "$f" ] || { echo "manque : $f"; exit 1; }
done
# (it. 3222) essai de la version construite avant tout envoi (sortie quotidienne sans personne pour regarder) : l'AppImage est lancée
# 30 s avec un dossier personnel temporaire (jamais la vraie sauvegarde) ; elle doit écrire une sauvegarde où un monstre est vaincu
# (it. 3892) TMPDIR aussi : l'AppImage s'y extrait (appimage_extracted_*, 288 Mo) ; avant, chaque essai en laissait une dans /tmp (23 en tout)
TRY=$(mktemp -d)
HOME="$TRY" TMPDIR="$TRY" APPIMAGE_EXTRACT_AND_RUN=1 timeout 30 xvfb-run -a -s "-screen 0 1920x1080x24" "$LIN/Sillwalker-$VER-linux.AppImage" --no-sandbox >/dev/null 2>&1 || true  # coupé au bout de 30 s : code 124 attendu
KILLS=$(node -e "try { const s = JSON.parse(require('fs').readFileSync('$TRY/.config/Sillwalker/save.json', 'utf8')); console.log((s.stats && s.stats.kills) || 0); } catch (e) { console.log(-1); }")
rm -rf "$TRY"
if [ "${KILLS:--1}" -le 0 ]; then echo "essai de la version construite : ÉCHEC (sauvegarde absente ou aucun monstre vaincu : $KILLS) ; rien n'est envoyé"; exit 1; fi
echo "essai de la version construite : ok ($KILLS monstres vaincus en 30 s)"
if [ "$DRY" = "--dry-run" ]; then
  echo "(essai : rien n'est envoyé)"
  for d in dist-itch/win-unpacked "$LIN" "dist-itch/Sillwalker-$VER-mac-arm64.zip"; do du -sh "$d"; done
  rm -rf "$LIN"  # (it. 3866) l'essai laissait l'AppImage (≈ 134 Mo) dans un dossier temporaire à chaque construction à blanc
  exit 0
fi
"$BUTLER" push dist-itch/win-unpacked "$TARGET:windows" --userversion "$VER"
"$BUTLER" push "$LIN" "$TARGET:linux" --userversion "$VER"
"$BUTLER" push "dist-itch/Sillwalker-$VER-mac-arm64.zip" "$TARGET:mac" --userversion "$VER"
rm -rf "$LIN"
"$BUTLER" status "$TARGET"
# (it. 3194, demande de Victor : tout automatique) fichiers et empreintes pour Victor, puis le devlog s'il est prêt
SRC="${ROOT:-$PWD}"
MEDIA="${MEDIA:-/home/victor/Médias/dist-itch}"
if [ -d "$MEDIA" ]; then
  cp dist-itch/Sillwalker-$VER-win.zip "dist-itch/Sillwalker-$VER-linux.AppImage" "dist-itch/Sillwalker-$VER-mac-arm64.zip" "$MEDIA/" && chmod 666 "$MEDIA"/Sillwalker-$VER-*
  (cd "$MEDIA" && sha256sum Sillwalker-$VER-* > "SHA256-$VER.txt" && chmod 666 "SHA256-$VER.txt")
  echo "déposé dans $MEDIA (SHA256-$VER.txt)"
fi
if [ -s "$SRC/docs/devlog-$VER.md" ] && [ -s "$SRC/steam/itch/devlog-$VER.html" ] && [ -s "$SRC/steam/itch/cover-$VER.png" ]; then
  xvfb-run -a "$SRC/node_modules/.bin/electron" --no-sandbox "$SRC/scripts/itch-devlog.cjs" "$VER" --publish 2>&1 | grep -E "^DEVLOG|couverture"
else
  echo "devlog non publié : docs/devlog-$VER.md, steam/itch/devlog-$VER.html ou steam/itch/cover-$VER.png manquant"
fi
