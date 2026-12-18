# Rollback · Smart Home Suite 1.15.1-alpha.1

## Volver a 1.15.0

1. Smart Home Suite Manager → `restore_latest`.
2. Ejecutar y confirmar `RESTORE_OK`.
3. Reiniciar Home Assistant.
4. Recarga completa del navegador (Ctrl+F5).

## `.storage` y configuración

- 1.15.1-alpha.1 **no migra** `.storage`: solo cambia lo guardado si el administrador pulsa *Normalizar navegación* y luego *Guardar*.
- Una configuración guardada tras normalizar contiene `navigation.buttons` con la lista de fábrica y `navigation.normalized` (`schema`, `at`, `previous_buttons`). 1.15.0 ignora `normalized`: los botones normalizados siguen funcionando, solo se pierde el *Deshacer*.
- Para volver a los botones anteriores **antes** de hacer rollback: en cada panel, Personalización → Navegación → *Deshacer normalización* → Guardar.
- Los botones normalizados llevan `id` en todos los paneles; los paneles de 1.15.0 lo ignoran (Soporte ya lo usaba).

## Pre-release en GitHub

- Borrar el tag/pre-release `v1.15.1-alpha.1` y la rama `smart_home_suite-1.15.1-alpha.1` no afecta a `main` (1.15.0).
- No se publicó ninguna imagen `latest` desde la rama alpha (no ejecutar «Run workflow»).
