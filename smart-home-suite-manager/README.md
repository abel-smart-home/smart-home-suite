# Smart Home Suite Manager 1.15.1

Instala, repara, diagnostica y restaura **Smart Home Suite** en Home Assistant OS sin HACS. El add-on lleva dentro una copia de la integración `smart_home_suite` y la copia a `/config/custom_components/`.

## Estado

- Versión actual: **1.15.1** (estable)
- Release anterior: **1.15.0** (Modo cliente) · respaldo previo: rama `backup/main-1.14.2`
- Smart Home 1.6.0 · Panel V3.1.0
- Smart Lighting 1.4.1
- Smart Energy Advanced 1.5.3
- Smart Automations 1.3.2 · Alert Control 1.1.0
- Smart Support 1.3.0

## Novedades de 1.15.1

- Navegación de fábrica única para los 5 paneles (`frontend/smart-home-navigation.js`).
- **Normalizar navegación** (administrador, por panel): alinea casas ya configuradas, con vista previa y *Deshacer*.
- La validación de `run.sh` exige el archivo de navegación compartida desde 1.15.1 y sigue aceptando respaldos 1.15.0 y anteriores.

Detalle en [CHANGELOG.md](CHANGELOG.md).

## Acciones del Manager

- `validate_only`: valida el payload del add-on y la instalación actual; muestra ambas versiones y no modifica nada.
- `install_repair`: instala o repara la Suite (con respaldo si `create_backup` está activo).
- `restore_latest`: restaura el respaldo más reciente.

Tras instalar o restaurar hay que **reiniciar Home Assistant** y recargar el navegador sin caché.

## Notas importantes

- La versión que corre es la de la integración (`manifest.json`), no la del add-on. Ejecutar el add-on **sobrescribe** la integración con la copia que lleva dentro.
- Probar versiones de rama (alpha): ver [docs/PRUEBAS_ALPHA.md](../docs/PRUEBAS_ALPHA.md).
