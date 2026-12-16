# Rollback · Smart Home Suite 1.15.0

## Opción rápida: desactivar el Modo cliente

Ajustes → Dispositivos y servicios → Smart Home Suite → **Configurar** → desactivar *Modo cliente* → guardar. Los paneles vuelven a verse al instante; el cliente debe recargar el navegador. No hace falta volver de versión.

## Volver a 1.14.2

1. Smart Home Suite Manager → `restore_latest`.
2. Ejecutar.
3. Confirmar `RESTORE_OK`.
4. Reiniciar Home Assistant.
5. Recarga completa del navegador (Ctrl+F5).

## `.storage` y opciones

- No hay migración de `.storage`: las configuraciones de los paneles no se reescriben salvo que el administrador guarde desde Personalización.
- Una configuración de Soporte guardada con 1.15.0 puede conservar la ruta `/energy-advanced` en lugar de `/smart-energy-advanced` (la anterior no existía como panel).
- La opción `client_mode` de la integración puede permanecer guardada; 1.14.x no la utiliza.
- Los paneles ocultos se aplican en memoria y se restauran al descargar la integración o al reiniciar.

## Soporte remoto

Si había una ventana de soporte abierta, ciérrala antes de volver de versión (botón *Finalizar* o desactivando la cuenta de soporte).

## Si el add-on no inicia

Restaurar el respaldo de Home Assistant tomado antes de actualizar.
