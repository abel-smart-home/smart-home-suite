#!/usr/bin/env bash
# Regresión: validate_component de run.sh (shell limpio, errexit activo) debe aceptar respaldos 1.15.0 y
# anteriores (restore_latest), exigir el archivo de navegación compartida desde 1.15.1 y rechazar vacíos.
# Uso: bash scripts/nav_test/validate_component_test.sh  (desde smart-home-suite-manager/, con git y la rama base `main`)
set -Eeuo pipefail
cd "$(dirname "$0")/../.."
BASE_REF="${BASE_REF:-main}"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/old" "$tmp/new" "$tmp/missing" "$tmp/empty"
git archive "$BASE_REF" payload/smart_home_suite | tar -x -C "$tmp/old" --strip-components=2
cp -r payload/smart_home_suite/. "$tmp/new/"
cp -r payload/smart_home_suite/. "$tmp/missing/"
rm "$tmp/missing/frontend/smart-home-navigation.js"
find "$tmp" -name __pycache__ -prune -exec rm -rf {} +
{ awk '/^component_version\(\) \{/,/^}/' run.sh; awk '/^_validate_component\(\) \{/,/^}/' run.sh; } > "$tmp/funcs.sh"
vc() { bash -Eeuo pipefail -c "$(cat "$tmp/funcs.sh"); _validate_component \"\$1\"" _ "$1" >/dev/null 2>&1; }
fail=0
vc "$tmp/old"     && echo "OK   respaldo ${BASE_REF} se valida (restore_latest posible)" || { echo "FALLA respaldo ${BASE_REF} rechazado"; fail=1; }
vc "$tmp/new"     && echo "OK   payload actual completo se valida" || { echo "FALLA payload actual rechazado"; fail=1; }
vc "$tmp/missing" && { echo "FALLA payload sin navegación compartida se aceptó"; fail=1; } || echo "OK   sin smart-home-navigation.js se rechaza"
vc "$tmp/empty"   && { echo "FALLA directorio vacío se aceptó"; fail=1; } || echo "OK   directorio vacío se rechaza"
[ "$fail" -eq 0 ] && echo "VALIDATE_COMPONENT_OK" || { echo "VALIDATE_COMPONENT_FAILED"; exit 1; }
