# Smart Home Suite 1.15.1 — Navegación de fábrica única

> Versión estable. Consolida 1.15.1 sin cambios funcionales. Verificado por el instalador en una instalación de prueba: navegación entre los 5 paneles (iconos y colores) y ocultado de paneles al cliente (un usuario no administrador no ve los paneles ocultos; el administrador conserva toda la barra lateral, por diseño).

## Qué cambia

- **Una sola definición de navegación** (`frontend/smart-home-navigation.js`) para los 5 paneles y para la red de seguridad del cliente. Antes eran 6 listas copiadas que se desincronizaban.
- **Navegación de fábrica** (orden en todos los paneles; cada panel omite el propio):

| Destino | Texto | Icono | Ruta | Color |
|---|---|---|---|---|
| Inicio | Inicio | `mdi:home` | `/smart-home` | `#35ddd5` |
| Luces | Luces | `mdi:lightbulb-on` | `/lighting` | `#dadd36` |
| Energía | Energía | `mdi:lightning-bolt-circle` | `/energy-advanced` | `#35ddd5` |
| Automatiza | Automatiza | `mdi:robot-excited` | `/smart-automations` | `#b59cff` |
| Soporte | Soporte | `mdi:face-agent` | `/support` | `#35ddd5` |

  Columnas, tamaño, posición y colores de texto/activo de la barra no cambian (ya coincidían con el diseño objetivo).
- **Normalizar navegación** (solo administrador, por panel): reconstruye `navigation.buttons` desde el perfil de fábrica en casas con configuración guardada. Vista previa por destino, respeta lo oculto a propósito (se puede reactivar con *Mostrar*), conserva botones con otras rutas, corrige rutas antiguas y repetidos, no escribe hasta *Guardar* y se puede deshacer (`navigation.normalized.previous_buttons`).
- **Sin cambios** en la red de seguridad del cliente, en el Modo cliente ni en el soporte remoto.

## No incluido (decisión)

- No hay migración automática que reescriba `.storage`: lo guardado solo cambia cuando el administrador normaliza y guarda.
- Diseño fuera de la navegación (cabecera de Smart Home, ancho máximo de Iluminación, columnas de Automatizaciones, fondo de la gráfica de Energía): sin cambios.
- Solo Iluminación corrige `/smart-energy-advanced` al mostrar; en los demás paneles la ruta vieja se corrige al normalizar (comportamiento previo, no se modificó la red de seguridad).

## Archivos

Nuevos: `frontend/smart-home-navigation.js`, `scripts/nav_test/`. Modificados: los 5 `smart-*-panel.js`, `smart-home-panel-v3.js`, la cadena de importación de cada panel (solo el `?v=`), `__init__.py` (aviso si falta el archivo compartido), `run.sh` (`validate_component`), `validate_release.py`, versiones (`manifest.json`, `const.py`, `config.yaml`, 5 `module.json`) y documentación.

## Pruebas ejecutadas

`validate_release.py` · `compileall` · `bash -n run.sh` · `node --check` (25 archivos) · `scripts/nav_test/validate_component_test.sh` (el validador de `run.sh` acepta respaldos 1.15.0 y rechaza payloads sin el archivo compartido) · `scripts/nav_test` (202 comprobaciones: instalación limpia, configuración antigua, configuración normalizada, ocultos a propósito, menús parciales, deshacer y red de seguridad, en los 5 paneles). No se probó dentro de una instancia real de Home Assistant: ver la lista de pruebas manuales.

## Pruebas manuales (≈15 min, en una instalación de prueba)

1. **Instalación limpia** (sin configuración guardada en los paneles): abrir los 5 paneles; cada uno muestra 4 botones, en el orden Inicio · Luces · Energía · Automatiza · Soporte (sin el propio), con los colores de la tabla. Pulsar cada botón abre el panel correcto.
2. **Casa con configuración antigua** (tu casa): abrir Personalización → Navegación en un panel; debe decir «Navegación desactualizada». Los botones visibles no cambian hasta normalizar.
3. **Normalizar**: *Normalizar navegación…* → revisar la vista previa → *Aplicar a la copia de trabajo* → comprobar que aún nada cambió fuera del editor → *Guardar*. Recargar (Ctrl+F5): el menú coincide con la tabla. Repetir en los otros 4 paneles.
4. **Oculto a propósito**: ocultar «Soporte» en un panel, normalizar: sigue oculto; repetir marcando *Mostrar*: aparece.
5. **Deshacer**: *Deshacer normalización* → Guardar → vuelve la lista anterior (y el aviso «desactualizada»). Si normalizaste varias veces seguidas, vuelve a la lista original.
6. **Cliente** (usuario no administrador): los 5 paneles muestran la navegación completa tras normalizar; con la barra apagada o vacía (probar en un panel) sigue apareciendo la de fábrica. Un menú parcial sin normalizar se ve parcial.
7. **Móvil**: la barra de arriba cabe en 4 columnas y los iconos tienen su color.
8. **Registro de HA**: sin errores `Smart Home Suite shared navigation is missing` ni 404 de `smart-home-navigation.js` en la consola del navegador.

## Publicación en GitHub

- **Tag:** `v1.15.1` (sobre `main`, después de fusionar)
- **Título:** `Smart Home Suite 1.15.1 — Navegación de fábrica única`
- **Target:** `main`
- **Descripción:** las secciones «Qué cambia» y «No incluido» de este archivo.
- **Marcar** *Set as the latest release*; **no** marcar *pre-release*.
