# Smart Home Suite Manager 1.15.1

## Qué hace

Instala, repara, diagnostica y restaura Smart Home Suite en Home Assistant OS sin HACS. La integración `smart_home_suite` va dentro del add-on y se copia a `/config/custom_components/smart_home_suite`.

## Acciones

| Acción | Qué hace |
|---|---|
| `validate_only` | Valida el payload del add-on y la instalación actual. Muestra `Bundled payload version` e `Installed Suite version`. No modifica nada. |
| `install_repair` | Valida, crea respaldo (si `create_backup` está activo) y reemplaza la instalación. Termina con `INSTALLATION_OK`. |
| `restore_latest` | Restaura el respaldo más reciente (`keep_backups`: de 1 a 10). Termina con `RESTORE_OK`. |

## Instalación

1. `validate_only`
2. `install_repair` con respaldo
3. Reiniciar Home Assistant
4. Recarga completa del navegador (Ctrl+F5)

## Novedades de 1.15.1

- **Navegación de fábrica única** para los 5 paneles: Inicio, Luces, Energía, Automatiza y Soporte.
- **Normalizar navegación** (solo administrador): en cada panel, Personalización → Navegación → *Normalizar navegación…* → revisar la vista previa → aplicar → Guardar. Respeta lo oculto a propósito y se puede deshacer.
- Sin migración de `.storage`: lo guardado solo cambia si el administrador normaliza y guarda.
- El Modo cliente oculta paneles solo a usuarios **no administradores**. Un administrador siempre ve la barra lateral completa.

Documentación: `docs/CLIENT_MODE.md`, `docs/PRUEBAS_ALPHA.md`, `RELEASE_NOTES_1.15.1.md` y `ROLLBACK-1.15.1.md` en el repositorio.

## Importante

- La versión que corre es la de la integración, no la del add-on. Ejecutar el add-on sobrescribe la integración con la copia que lleva dentro.
- Para volver a 1.15.0: `restore_latest` y reiniciar Home Assistant.

---

## Smart Automations 1.3.2 · Alert Control 1.1.0

Alert Control V1.1.0 añade un selector bajo Horario de notificaciones:

### Si el límite se alcanza fuera del horario

**Descartar el aviso**

Conserva exactamente el comportamiento anterior a Alert Control 1.1.0.

**Dejar aviso pendiente**

La ejecución espera:

- el siguiente `schedule_start`; o
- el cruce del umbral de rearme.

Si ocurre el rearme primero, termina sin aviso.

Si ocurre el inicio del horario primero:

- si el sensor sigue arriba del límite → notifica;
- si ya está debajo del límite pero todavía no alcanzó el rearme → no notifica y sigue bloqueada hasta el rearme;
- si ya se rearmó → termina.

## Dos avisos

Después del primer aviso pendiente, el segundo conserva la lógica existente:

- espera configurable;
- exige seguir arriba del límite;
- vuelve a comprobar horario;
- se cancela por rearme;
- no existe tercer aviso.

## Warning fix preservado

```yaml
mode: single
max_exceeded: silent
```

## Automatizaciones existentes

Instalar la Suite no reescribe YAML nativo.

Para adoptar el nuevo modo:

1. abrir la tarjeta;
2. Editar;
3. activar horario;
4. elegir `Dejar aviso pendiente`;
5. Guardar.

Marker esperado:

`energy-alert-control-1.1.0`

## Persistencia

Sin migración.

`smart_automations.config`, Storage version 1.

## Limitación

`wait_for_trigger` no es persistente a un reinicio completo de Home Assistant. No se crean helpers ocultos.

