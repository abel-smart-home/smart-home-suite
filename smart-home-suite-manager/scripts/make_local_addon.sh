#!/usr/bin/env bash
# Genera una copia del add-on para probarlo como add-on LOCAL de Home Assistant, sin publicar imágenes.
# - slug distinto (smart_home_suite_manager_local): convive con el add-on oficial sin pisarlo.
# - sin la línea `image:`: el Supervisor construye la imagen en tu HA con el Dockerfile (con `image:`
#   intentaría descargar ghcr.io/...:<versión>, que para una alpha no existe).
# Uso (desde la raíz del repo): bash smart-home-suite-manager/scripts/make_local_addon.sh [carpeta_salida]
# Resultado: <salida>/smart_home_suite_manager_local/  → cópiala a la carpeta «addons» de HA (Samba: \\<ip>\addons).
set -Eeuo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-./local_addon_out}"
DEST="${OUT}/smart_home_suite_manager_local"
rm -rf "${DEST}"; mkdir -p "${DEST}"
cp -r "${SRC}/run.sh" "${SRC}/Dockerfile" "${SRC}/config.yaml" "${SRC}/payload" "${DEST}/"
for f in icon.png logo.png DOCS.md README.md CHANGELOG.md; do [ -f "${SRC}/${f}" ] && cp "${SRC}/${f}" "${DEST}/"; done
[ -d "${SRC}/translations" ] && cp -r "${SRC}/translations" "${DEST}/"
find "${DEST}" -name __pycache__ -prune -exec rm -rf {} + ; find "${DEST}" -name '*.pyc' -delete
python3 - "${DEST}/config.yaml" <<'PY'
import re, sys
p = sys.argv[1]; t = open(p, encoding="utf-8").read()
n_image = len(re.findall(r"^image:.*\n", t, flags=re.M)); assert n_image == 1, f"image: x{n_image}"
t = re.sub(r"^image:.*\n", "", t, flags=re.M)
n_slug = len(re.findall(r"^slug: smart_home_suite_manager\s*$", t, flags=re.M)); assert n_slug == 1
t = re.sub(r"^slug: smart_home_suite_manager\s*$", "slug: smart_home_suite_manager_local", t, flags=re.M)
n_name = len(re.findall(r"^name: Smart Home Suite Manager\s*$", t, flags=re.M)); assert n_name == 1
t = re.sub(r"^name: Smart Home Suite Manager\s*$", "name: Smart Home Suite Manager (LOCAL PRUEBA)", t, flags=re.M)
open(p, "w", encoding="utf-8").write(t)
PY
echo "Add-on local generado en: ${DEST}"
grep -E '^(name|version|slug|image):' "${DEST}/config.yaml" || true
