# Rollback · Smart Home Suite 1.15.1

## Volver a 1.15.0

1. Smart Home Suite Manager → `restore_latest`.
2. Ejecutar y confirmar `RESTORE_OK`.
3. Reiniciar Home Assistant.
4. Recarga completa del navegador (Ctrl+F5).

## `.storage` y configuración

- 1.15.1 **no migra** `.storage`: solo cambia lo guardado si el administrador pulsa *Normalizar navegación* y luego *Guardar*.
- Una configuración guardada tras normalizar contiene `navigation.buttons` con la lista de fábrica y `navigation.normalized` (`schema`, `at`, `previous_buttons`). 1.15.0 ignora `normalized`: los botones normalizados siguen funcionando, solo se pierde el *Deshacer*.
- Para volver a los botones anteriores **antes** de hacer rollback: en cada panel, Personalización → Navegación → *Deshacer normalización* → Guardar.
- Los botones normalizados llevan `id` en todos los paneles; los paneles de 1.15.0 lo ignoran (Soporte ya lo usaba).

## En GitHub

- Los respaldos no se tocan al publicar: la rama `backup/main-1.14.2` y los tags `v1.14.2` y `v1.15.0` siguen intactos.
- Para volver a 1.15.0 en GitHub: crear una rama desde el tag `v1.15.0` y abrir un PR a `main` (no reescribir historial ni borrar tags). El CI volverá a publicar `latest` con 1.15.0.
- Si ya se instaló 1.15.1 en una casa: usar `restore_latest` (arriba); no hace falta tocar GitHub.
