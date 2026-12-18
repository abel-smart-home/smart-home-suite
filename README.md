# Abel Smart Home Suite

Repositorio de distribución de **Smart Home Suite** para Home Assistant OS sin HACS.

## Smart Home Suite 1.15.0 — Modo cliente

**Release anterior:** 1.14.2 (pre-release) · **Último release estable previo:** 1.14.0.

Suite 1.15.0 añade una capa de **producto** sobre Home Assistant: el instalador conserva el control completo y el cliente final solo ve la interfaz de la Suite.

### Novedades

- **Modo cliente** (desactivado por defecto): oculta a los usuarios no administradores los paneles nativos de Home Assistant que elija el instalador y los lleva a Smart Home. Los administradores no cambian.
- **Soporte remoto autorizado por el cliente:** el cliente puede permitir, extender y finalizar el acceso temporal de una cuenta de soporte externa, sin poder iniciar sesión como esa cuenta ni cambiar su configuración. La cuenta de soporte no puede iniciar ni extender su propia ventana.
- **Navegación garantizada:** el cliente siempre tiene botones para pasar entre Smart Home, Iluminación, Energía avanzada, Automatizaciones y Soporte, aunque la configuración guardada tenga la barra apagada. Las rutas antiguas `/smart-energy-advanced` se corrigen.
- **Valores de fábrica** para instalaciones nuevas: navegación arriba en los 5 paneles y modo demo apagado.
- **Soporte:** los iconos de navegación usan el color de cada botón.
- **Add-on Manager:** la validación previa a instalar o restaurar nunca rechazaba nada; ahora sí rechaza payloads incompletos.

Documentación: [docs/CLIENT_MODE.md](docs/CLIENT_MODE.md) · Cambios: [CHANGELOG](smart-home-suite-manager/CHANGELOG.md) · Reversión: [ROLLBACK-1.15.1.md](ROLLBACK-1.15.1.md) (a 1.15.0) · [ROLLBACK-1.15.0.md](ROLLBACK-1.15.0.md).

### Compatibilidad

- No hay migración de `.storage`. Las configuraciones guardadas de cada panel se respetan tal cual; el administrador las modifica solo si guarda desde Personalización.
- El Modo cliente guarda su configuración en las opciones de la integración (`client_mode`).
- La ocultación de paneles es de interfaz, no una barrera de seguridad (ver la documentación).
- Requiere **Spook** para el soporte remoto, como en 1.14.x.

### Versiones

- Suite / Manager: **1.15.1**
- Smart Home: **1.6.0** · Panel V3.1.0
- Smart Lighting: **1.4.1**
- Smart Energy Advanced: **1.5.3**
- Smart Automations: **1.3.2**
- Alert Control: **1.1.0**
- Smart Support: **1.3.0**

Los módulos Smart Home, Lighting, Energy Advanced y Automations incluyen ajustes de navegación en sus paneles sin cambiar de número de versión de módulo.

Notas de versiones anteriores: `RELEASE_NOTES_*.md` y `ROLLBACK-*.md` en la raíz del repositorio.
