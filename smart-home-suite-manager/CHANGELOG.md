# Changelog

## 1.15.1 - 2026-12-18

- **Navegación de fábrica única.** Nuevo `frontend/smart-home-navigation.js`: define una sola vez los 5 destinos (Inicio, Luces, Energía, Automatiza, Soporte), con iconos, rutas y colores. Los 5 paneles y la constante de la red de seguridad de Smart Home (Panel V3) toman sus botones de ahí; cada panel omite su propio destino. Antes había 6 listas duplicadas que se desincronizaban.
- **Valores de fábrica unificados** (según el diseño del instalador): Inicio, Luces (`lightbulb-on`, `#dadd36`), Energía (con tilde), Automatiza (`robot-excited`) y Soporte (`face-agent`), en ese orden en todos los paneles.
- **Normalizar navegación** (solo administrador, en Personalización → Navegación de cada panel): vista previa por destino, respeta los botones ocultos a propósito, conserva botones personalizados, corrige rutas antiguas y botones repetidos, no escribe hasta Guardar y se puede deshacer (`navigation.normalized`).
- La red de seguridad del cliente **no cambia**.
- `validate_release.py` valida la navegación compartida (reemplaza la lectura por regex de las listas literales). `run.sh` (`validate_component`) y la integración comprueban que exista el archivo nuevo.
- Prueba nueva `scripts/nav_test/` (202 comprobaciones, más `validate_component_test.sh`) sobre la cadena real de los 5 paneles.
- `run.sh` exige el archivo de navegación compartida solo en versiones ≥ 1.15.1: los respaldos 1.15.0 y anteriores siguen pudiendo restaurarse.
- Normalizar dos veces conserva la lista original para *Deshacer*; entradas no válidas se limpian y los botones personalizados no repiten ids de destinos.
- Limitación conocida: un botón sin el campo `show` se considera visible al normalizar (algunos paneles lo ocultan al dibujar).
- Ayuda del editor de Iluminación y de Smart Home: ejemplos de ruta corregidos (`/energy-advanced`).
- Caché renovada (`suite1151a1`; archivo compartido `?v=1151-nav1`). El recurso del puente de Lovelace no cambia.
- Versiones de los módulos sin cambio.
- Herramientas de prueba: `docs/PRUEBAS_ALPHA.md` (cómo probar una versión de rama sin que el add-on la sobrescriba), `scripts/check_installed.sh` (comprueba la versión realmente instalada) y `scripts/make_local_addon.sh` (add-on local de prueba, sin publicar imágenes).
- Consolida 1.15.1-alpha.1 sin cambios funcionales: solo se quitan las marcas alpha.
- Documentación al día para 1.15.1: README raíz y del Manager, `DOCS.md` (pestaña Documentación del add-on), README de módulos, `docs/CLIENT_MODE.md` (el administrador siempre ve la barra completa; cómo verificar el ocultado) y `docs/PRUEBAS_ALPHA.md`.

## 1.15.0 - 2026-12-16

Versión final del Modo cliente. Consolida las pre-releases 1.15.0-alpha.1 a alpha.9 (más abajo, con el detalle de cada una) sin cambios funcionales respecto a alpha.9: solo se quitan las marcas alpha (versión y textos), se cierra la documentación y se añaden las notas de versión.

- **Modo cliente** (desactivado por defecto): oculta paneles a usuarios no administradores y los aterriza en Smart Home. Opciones en *Configurar*.
- **Soporte remoto autorizado por el cliente** (Smart Support 1.3.0): permitir, extender y finalizar; la cuenta de soporte no puede iniciar ni extender su ventana.
- **Navegación garantizada** para el cliente en los 5 paneles, corrección de la ruta antigua `/smart-energy-advanced` y de los índices de los botones de Soporte, y color de los iconos de navegación en Soporte.
- **Valores de fábrica**: navegación arriba en los 5 paneles, modo demo apagado, Automatizaciones visible al cliente.
- **Add-on Manager**: `validate_component` ahora rechaza payloads incompletos (antes siempre pasaba).
- Documentación permanente en `docs/CLIENT_MODE.md` (reemplaza a `ALPHA.md`); notas en `RELEASE_NOTES_1.15.0.md` y `ROLLBACK-1.15.0.md`.

## 1.15.0-alpha.9 - 2026-11-24 · ALPHA

- **Iconos de la navegación de Soporte con su color.** En Soporte el color de cada botón solo se aplicaba al botón activo; si el botón «Soporte» estaba oculto (como en una casa real), ningún icono tomaba color y todos salían en gris, y cambiar el color en Personalización no tenía efecto visible. Ahora el color del botón se aplica siempre, igual que en Smart Home, Iluminación, Energía avanzada y Automatizaciones; solo si un botón no tiene color propio se usa el del texto (inactivo) o el activo.
- Los colores de fábrica de Soporte ya coinciden con los de los demás paneles (Inicio y Energía y Soporte en turquesa, Luces amarillo, Automatiza morado); no hizo falta cambiarlos.
- Prueba: la comprobación de colores falla contra alpha.8 (iconos en `#aeb7be`) y pasa en alpha.9. El resto de pruebas y el validador siguen pasando.
- Caché de Soporte renovada (`suite1150a9`).

## 1.15.0-alpha.8 - 2026-11-24 · ALPHA

Incluye lo de alpha.7 (ruta antigua `/smart-energy-advanced`), que no llegó a publicarse.

- **En todas las páginas hay navegación para el cliente.** La red de seguridad de alpha.6 (solo Soporte) ahora cubre **Smart Home, Iluminación, Energía avanzada y Automatizaciones**. Causa: los valores de fábrica nuevos (alpha.5) no pisan una configuración guardada, y las configuraciones guardadas con versiones anteriores traen la navegación apagada (antes era el valor de fábrica). Para un usuario **no administrador**, si la navegación guardada está apagada o no tiene ningún botón hacia otro panel, se usa la de fábrica. No modifica lo guardado y el administrador sigue pudiendo apagarla.
- Probado con la cadena real de cada panel (archivos base + capas de diseño/ejecución): 4 paneles × 7 casos. La misma prueba **falla 9 comprobaciones contra alpha.7** y pasa en alpha.8.
- Comprobado que en una instalación limpia los 4 paneles ya traían la barra encendida con los otros 4 destinos (alpha.5); lo que faltaba eran las instalaciones con configuración guardada antigua.
- Cache renovada (`suite1150a8`) en toda la cadena de Smart Home (tarjeta del dashboard), Iluminación, Energía avanzada y Automatizaciones.
- `validate_release.py` exige la red de seguridad en los cuatro paneles.
- Regla de trabajo anotada en `ALPHA.md`: no quitar funcionalidades existentes salvo mejora justificada.

## 1.15.0-alpha.7 - 2026-11-24 · ALPHA

- **Ruta antigua guardada en la navegación de Soporte.** Una configuración de Soporte real de una casa tenía el botón Energía apuntando a `/smart-energy-advanced` (valor de fábrica de versiones anteriores, nunca existió como panel). Los valores de fábrica corregidos en alpha.5 no pisan lo guardado, así que el botón seguía roto. Ahora el panel de Soporte migra esa ruta a `/energy-advanced` al cargar la configuración (y queda corregida al guardar).
- El script de aterrizaje del cliente también reconoce esa ruta antigua: si un cliente llega a `/smart-energy-advanced` (enlace guardado en otro panel) va a `/energy-advanced`, siempre que ese panel no esté oculto; si lo está, a Smart Home.
- Con la configuración real de Soporte de la casa, cliente y administrador ven Inicio, Luces y Energía, y Energía abre el panel correcto.
- El panel de **Iluminación** corrige la misma ruta antigua al mostrar su navegación (su configuración guardada también la traía, aunque ese botón estaba oculto).
- Caché renovada: Soporte e Iluminación (`suite1150a7`) y script de aterrizaje (`102-suite1150a7`).
- Pruebas: el caso nuevo del aterrizaje falla con el script de alpha.6 y pasa con alpha.7.

## 1.15.0-alpha.6 - 2026-11-23 · ALPHA

- **El cliente ya no queda atrapado en `/support`.** Prueba en HA real: la configuración de Soporte guardada de una casa tenía la navegación apagada (el valor de fábrica de alpha.5 no pisa lo guardado) y el cliente no podía salir. Ahora, para usuarios **no administradores**, si la navegación está apagada o no tiene ningún botón hacia otro panel, se usa la navegación de fábrica. Es una red de seguridad en pantalla: no modifica lo guardado y el administrador ve exactamente lo que configuró.
- **Corregido un desajuste de índices en la navegación de Soporte.** Los botones se numeraban solo entre los visibles pero el clic buscaba el número en la lista completa; con botones ocultos antes de uno visible, el clic podía llevar a otro destino (con la configuración antigua de Soporte, «Soporte» abría Iluminación).
- Los otros cuatro paneles abren por ruta directa y no tienen este desajuste.
- Cache de Soporte renovada (`suite1150a6`).
- Probado con el código real del panel: la prueba reproduce el fallo en alpha.5 (4 comprobaciones fallan) y pasa en alpha.6.
- Pendiente: la misma red de seguridad en los demás paneles, por si alguno tiene guardada la navegación apagada.

## 1.15.0-alpha.5 - 2026-11-23 · ALPHA

Perfil de fábrica: lo que ve el cliente en una instalación limpia. Solo cambia valores por defecto; **no modifica ninguna configuración ya guardada** (las matrices de botones guardadas reemplazan a las de fábrica).

- **Navegación de fábrica en los 5 paneles.** Antes la barra venía apagada en Smart Home, Iluminación, Automatizaciones y Soporte, y en Energía avanzada venía apagada y a 3 columnas. Ahora todos: visible, arriba, 4 columnas, y cada panel muestra los otros 4 destinos (Inicio/Resumen, Luces, Energía, Automatiza, Soporte, sin el propio). Sin botones ocultos de relleno.
- Corregida la ruta `/smart-energy-advanced` (Iluminación y Soporte) a `/energy-advanced`, y eliminados los botones de Smart Home hacia `/lovelace/energia|clima|seguridad`, que no existen.
- **Modo demo apagado por defecto** en Smart Home y Energía avanzada (`demo_when_missing: false`): una casa nueva ya no muestra cifras de ejemplo como si fueran reales.
- **Automatizaciones deja de ocultarse al cliente por defecto**: el panel está pensado para que el cliente cree recetas simples. Los paneles nativos de HA siguen ocultos. Las instalaciones que ya guardaron su lista de paneles ocultos no cambian.
- Modo cliente sigue **apagado por defecto**; lo activa el instalador al terminar.
- Nuevas versiones de caché (`suite1150a5`) en toda la cadena de importación de cada panel modificado.
- `validate_release.py` comprueba el perfil de fábrica (navegación, demo, paneles ocultos) y falla si se rompe; probado con tres regresiones simuladas.
- Probado en simulación con los DEFAULTS reales de cada panel: la configuración real de una casa (Smart Home, Iluminación, Energía) conserva su navegación y su modo demo al mezclarse con los nuevos valores.

## 1.15.0-alpha.4 - 2026-11-23 · ALPHA

alpha.3 no se publicó en GitHub; alpha.4 la incluye completa más esta corrección.

- **Corrección del aterrizaje del cliente.** Prueba en HA real: el cliente quedaba en `/notfound/0` ("Sin acceso") y no se le redirigía. Causa: cuando una ruta no existe para el usuario, el frontend cae en el panel predeterminado del sistema, luego en `home` y por último en `notfound`; `notfound` está registrado como panel para todos, así que el script lo trataba como destino permitido.
- `notfound` ya nunca cuenta como destino válido para el cliente.
- El comando `smart_home_suite/client_mode/status` devuelve además `blocked_panels` (los paneles ocultos configurados). El script no deja al cliente en ninguno, aunque HA todavía lo liste.
- Protección contra bucles: máximo 5 redirecciones por carga de página si HA insiste en devolver al usuario.
- Nueva versión del script (`101-suite1150a4`) para evitar la copia en caché del navegador.
- Probado: el script de alpha.3 falla en el caso de la captura; el de alpha.4 lo resuelve.
- Recomendado además (paso del instalador): fijar Smart Home como panel predeterminado del sistema (Ajustes → Paneles de control, HA 2025.12 o superior). Así HA aterriza ahí sin redirección ni parpadeo y el script queda como respaldo.


## 1.15.0-alpha.3 - 2026-11-23 · ALPHA

Corrección de la prueba en Home Assistant real: al abrir `/history`, el cliente caía en `/home/overview`, una vista nativa de HA que no pertenece a su interfaz.

- **Aterrizaje del cliente**: nuevo script global `smart-home-client-landing.js` (cargado con `frontend.add_extra_js_url`). Para usuarios **no administradores** con Modo cliente activo, cualquier ruta que HA no les liste (Home, Resumen, Historial, marcadores viejos, `/`) los lleva al panel de inicio del cliente (Smart Home por defecto).
- Nuevo comando WebSocket `smart_home_suite/client_mode/status` (abierto a todos los usuarios, solo lectura): devuelve `enabled` y `home_panel`. Es lo que decide si el script actúa.
- Nueva opción **Panel de inicio del cliente** (Smart Home, Iluminación o Energía avanzada).
- Los paneles nativos **Home** (`home`) y **Resumen** (`lovelace`) se agregan a la lista de ocultos por defecto del Modo cliente.
- Fail-safe: los administradores no se tocan nunca; si el comando falla o el Modo cliente está apagado, el script no hace nada. Con el modo apagado, el comportamiento es el de 1.14.2.
- Si guardaste opciones en alpha.1/alpha.2, **marca Home y Resumen** en la lista de paneles ocultos: tus opciones guardadas no los incluyen.
- Limitación: el panel de inicio de HA (ajuste del sistema desde 2025.12) no se modifica; el script redirige en el navegador. Puede verse un parpadeo breve antes del redireccionamiento.


## 1.15.0-alpha.2 - 2026-11-22 · ALPHA

- **El cliente puede autorizar el acceso remoto de soporte** (Smart Support 1.3.0), sin poder iniciar sesión como soporte ni cambiar su configuración.
- Con Modo cliente activo y la opción *El cliente puede autorizar soporte remoto* (activada por defecto), un usuario activo que no es administrador puede **iniciar, extender y finalizar** la ventana de acceso temporal de la cuenta de soporte.
- Siguen siendo solo administrador: guardar o restablecer la configuración de Soporte, verificar la cuenta y los servicios `start/extend/stop/verify_support`.
- La cuenta de soporte **no puede iniciar ni extender su propia ventana** (sí puede finalizarla). Aplica a comandos del panel y a servicios.
- Cada inicio, extensión o cierre queda en el registro con el nombre y el ID del usuario que lo pidió.
- El panel Soporte ya no está en la lista de paneles ocultos por defecto del Modo cliente.
- El panel muestra los botones Permitir/Extender/Finalizar a no administradores solo si el backend lo permite (`client_can_authorize`); el resto de botones de administrador siguen ocultos.
- Con el Modo cliente desactivado, o con la opción apagada, el comportamiento es idéntico a 1.14.2 y alpha.1.
- Nueva versión del archivo JS del panel (cache-buster) para que los navegadores no usen el anterior.
- Límite: durante la ventana autorizada la cuenta de soporte es **administrador completa** de Home Assistant. El control es el tiempo (máximo configurable) y el cierre por el cliente, no un permiso reducido.

## 1.15.0-alpha.1 - 2026-11-21 · ALPHA

Rama `alpha`. No se publica en `main` ni se construye con el CI de producción.

- Nuevo **Modo cliente** (`client_mode.py`): oculta paneles de la barra lateral a usuarios que no son administradores.
- Los administradores conservan la interfaz completa de Home Assistant.
- Se configura en Ajustes → Dispositivos y servicios → Smart Home Suite → Configurar.
- Desactivado por defecto: una instalación existente no cambia al actualizar.
- Panel por panel, la restricción se aplica con la API pública de paneles (`require_admin`) y se revierte al desactivar o descargar la Suite.
- Reparación (Repairs) si el modo está activo pero no existe ningún usuario activo que no sea administrador.
- Sin migración de `.storage`; opciones en la config entry, con valores por defecto.
- Módulos Smart Home, Lighting, Energy Advanced, Automations y Support sin cambios funcionales.
- `run.sh` y `validate_release.py` exigen `client_mode.py` desde 1.15; los respaldos 1.14.x siguen siendo restaurables.
- **Corrección en `run.sh`**: `validate_component` no validaba nada (bash ignora `set -e` dentro de funciones llamadas desde `if`/`!`), por lo que un directorio vacío se aceptaba como instalación válida y el rollback automático nunca se activaba. Ahora las comprobaciones corren en un shell nuevo con errexit activo. Verificado: acepta el payload 1.14.2 de `main` y el 1.15 alpha, y rechaza directorios vacíos y payloads incompletos.
- Límite conocido: es ocultamiento de interfaz, no una frontera de seguridad. La protección real es que el cliente sea usuario no administrador.

## 1.14.2 - 2026-09-02 · TEST

- Actualiza **Smart Automations a 1.3.2**.
- Actualiza Alert Control a **V1.1.0**.
- Añade `schedule_outside_behavior`.
- Default `discard`: conserva exactamente el comportamiento de 1.14.1.
- Nuevo `pending`: un evento fuera del horario puede esperar al siguiente inicio.
- La espera compite entre `schedule_start` y el rearme mediante `wait_for_trigger`.
- Si rearma antes del horario, cancela el aviso pendiente.
- Si llega el horario y sigue arriba del límite, envía el primer aviso.
- Si al llegar el horario ya está debajo del límite principal pero aún no alcanzó el rearme, no avisa y conserva el bloqueo hasta el rearme.
- Mantiene 1/2 avisos, segundo aviso, horario y histéresis.
- Mantiene `mode: single` + `max_exceeded: silent` de 1.14.1.
- No crea helpers.
- No migra `.storage`.
- Automatizaciones existentes no se reescriben automáticamente.
- Smart Home V3, Lighting, Energy Advanced y Support sin cambios.
- Publicar como PRE-RELEASE.

## 1.14.1 - 2026-09-02 · TEST

- Smart Automations 1.3.1.
- Alert Control V1.0.1.
- Añade `max_exceeded: silent` a las dos alertas energéticas.
- Mantiene `mode: single` y elimina el warning esperado `Already running`.
- Sin migración de `.storage`.

## 1.14.0 - 2026-08-19 · STABLE

- Smart Home module 1.6.0.
- Smart Home Panel V3.1.0.
- Smart Lighting 1.4.1.
- Smart Energy Advanced 1.5.3.
- Smart Automations 1.3.0.
- Smart Support 1.2.0.
- Payload estable validado.

Historial anterior disponible en releases previos.
