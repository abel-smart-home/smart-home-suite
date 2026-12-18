#!/usr/bin/env bash
# Verifica qué versión de Smart Home Suite hay REALMENTE instalada en Home Assistant.
# Úsalo en el Terminal de HA (add-on "Terminal & SSH"):
#   bash check_installed.sh                       # revisa /config/custom_components/smart_home_suite
#   bash check_installed.sh /ruta/a/smart_home_suite   # revisa otra carpeta
# Solo lee; no modifica nada.
set -u
DIR="${1:-/config/custom_components/smart_home_suite}"
ok=0; bad=0
say() { printf '%-34s %s\n' "$1" "$2"; }
[ -d "$DIR" ] || { echo "No existe: $DIR"; exit 2; }
ver() { sed -n 's/^[[:space:]]*"\(suite_version\|version\)":[[:space:]]*"\([^"]*\)".*/\2/p' "$1" | head -n1; }
mv_="$(ver "$DIR/manifest.json")"
cv="$(sed -n 's/^VERSION[^"]*"\([^"]*\)".*/\1/p' "$DIR/const.py" | head -n1)"
say "manifest.json" "${mv_:-?}"
say "const.py VERSION" "${cv:-?}"
[ -n "$mv_" ] && [ "$mv_" = "$cv" ] && ok=$((ok+1)) || { echo "  !! manifest.json y const.py no coinciden (copia mezclada)"; bad=$((bad+1)); }
for m in "$DIR"/modules/*/module.json; do
  [ -f "$m" ] || continue
  sv="$(sed -n 's/^[[:space:]]*"suite_version":[[:space:]]*"\([^"]*\)".*/\1/p' "$m" | head -n1)"
  say "$(basename "$(dirname "$m")") suite_version" "${sv:-?}"
  [ "$sv" = "$mv_" ] && ok=$((ok+1)) || { echo "  !! no coincide con $mv_"; bad=$((bad+1)); }
done
nav="$DIR/frontend/smart-home-navigation.js"
case "$mv_" in
  0.*|1.[0-9].*|1.1[0-4].*|1.15.0|1.15.0-*) say "smart-home-navigation.js" "no aplica (< 1.15.1)";;
  *) if [ -f "$nav" ]; then say "smart-home-navigation.js" "presente"; ok=$((ok+1)); else say "smart-home-navigation.js" "FALTA"; bad=$((bad+1)); fi;;
esac
echo
[ "$bad" -eq 0 ] && echo "INSTALACION_COHERENTE version=$mv_" || { echo "INSTALACION_INCOHERENTE ($bad problemas)"; exit 1; }
