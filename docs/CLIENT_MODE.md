# Modo cliente · Smart Home Suite (desde 1.15.0; vigente en 1.15.1)

El **Modo cliente** separa lo que ve el instalador de lo que ve el cliente final:

- **Administrador (instalador):** ve todo Home Assistant, como siempre.
- **Cliente (usuario no administrador):** solo ve los paneles que el instalador deje visibles y aterriza en el panel de la Suite (Smart Home por defecto).

Viene **desactivado por defecto**. El instalador lo activa al terminar la instalación.

## Qué hace

- Oculta de la barra lateral los paneles elegidos a los usuarios **no administradores**. Paneles configurables: Home, Resumen, Bitácora, Historial, Mapa, Energía (HA), Multimedia, Tareas, Calendario, Iluminación, Energía avanzada, Automatizaciones y Soporte.
- Por defecto oculta los paneles **nativos** de HA (Home, Resumen, Historial, Bitácora, Mapa, Energía, Multimedia, Tareas, Calendario) y deja visibles Smart Home, Iluminación, Energía avanzada, Automatizaciones y Soporte.
- **Aterrizaje del cliente:** el cliente abre en Smart Home (configurable: Smart Home, Iluminación o Energía avanzada). Si entra a `/history`, `/home/overview`, `/` o a cualquier panel oculto, se le redirige ahí. Los administradores no se tocan.
- **Navegación garantizada:** si la barra de navegación de un panel de la Suite está apagada o sin botones hacia otros paneles, el cliente ve la de fábrica (el administrador ve lo que guardó). Las rutas antiguas `/smart-energy-advanced` se corrigen a `/energy-advanced` al mostrarlas.
- **Soporte remoto autorizado por el cliente:** el cliente puede *Permitir*, *Extender* y *Finalizar* el acceso temporal de una cuenta de soporte externa. No puede iniciar sesión como esa cuenta, ni cambiar su ID, límites o verificación. La cuenta de soporte puede finalizar su ventana, pero no iniciarla ni extenderla. Se puede desactivar en las opciones («El cliente puede autorizar soporte remoto»).
- Si el modo está activo y no existe ningún usuario cliente (activo y no administrador), crea una reparación que avisa al instalador.

## Valores de fábrica de una instalación nueva

Solo aplican a paneles **sin configuración guardada** (nunca pisan lo ya guardado):

- Navegación **arriba**, 4 columnas, en los 5 paneles; cada panel muestra los otros 4 destinos (Inicio, Luces, Energía, Automatiza, Soporte, en ese orden y sin el propio). Los destinos, iconos, rutas y colores se definen **una sola vez** en `frontend/smart-home-navigation.js` (1.15.1); los 5 paneles y la red de seguridad del cliente leen de ahí.
- Modo demo **apagado** en Smart Home y Energía avanzada.

## Qué NO hace

- **No es una barrera de seguridad.** Un usuario no administrador sigue pudiendo llamar APIs de HA desde el navegador. Lo que protege es que no sea administrador (no abre Ajustes ni Herramientas de desarrollo ni guarda la configuración de la Suite). El ocultado de paneles es de interfaz.
- Durante la ventana que el cliente autoriza, la cuenta de soporte es **administrador completa**. La protección es el límite de horas y que el cliente pueda cerrarla. Si Home Assistant se reinicia con la ventana abierta, la cuenta de soporte se desactiva (`close_on_restart`).
- Depende de **Spook** (`homeassistant.enable_user` / `disable_user`) para activar y desactivar la cuenta de soporte, como en 1.14.x.
- No cambia el panel predeterminado de HA (ajuste del sistema desde HA 2025.12): la redirección es en el navegador y puede verse un parpadeo breve.
- Si ocultas un panel al cliente, su botón sigue en la navegación de los demás paneles y lo devuelve a Smart Home. Oculta también ese botón en *Personalización → Navegación* de cada panel.
- No hay licencias ni aprovisionamiento por casa.

## Navegación de fábrica y «Normalizar navegación» (1.15.1)

Una configuración guardada **reemplaza** la lista de botones completa, así que los cambios de fábrica nunca llegan solos a una casa ya configurada (y la red de seguridad del cliente solo actúa si la barra está apagada o sin botones usables). Para alinear una casa existente con la navegación de fábrica, el administrador usa **Normalizar navegación**:

1. Personalización de cualquier panel → pestaña **Navegación** → *Normalizar navegación…* (si la barra difiere de la de fábrica verás «Navegación desactualizada»).
2. La **vista previa** muestra, por destino, el botón actual y cómo quedará. Por cada destino:
   - visible → queda visible con texto, icono y color de fábrica;
   - **oculto** (a propósito) → sigue oculto, salvo que marques *Mostrar*;
   - faltante → se agrega; desmárcalo para no agregarlo;
   - botones repetidos del mismo destino → se descartan los sobrantes;
   - se quita el botón hacia el propio panel y se corrigen rutas antiguas (`/smart-energy-advanced` → `/energy-advanced`);
   - los botones con otras rutas (p. ej. `/lovelace/...`) se **conservan** al final.
3. *Aplicar a la copia de trabajo* cambia solo el editor; **no se escribe nada hasta pulsar Guardar**.
4. Tras guardar, la lista anterior queda en `navigation.normalized.previous_buttons`; *Deshacer normalización* la restaura (también en otra sesión) y quita la marca.

Se hace **panel por panel** (5 veces por casa). Los botones se identifican por su ruta, no por `id` ni etiqueta. No hay migración automática: nada se reescribe sin que el administrador guarde. La red de seguridad del cliente no cambia: un cliente con un menú parcial usable lo sigue viendo parcial hasta que se normalice.

## Pasos del instalador

1. Instala o actualiza la Suite y reinicia Home Assistant.
2. Crea el usuario del cliente: Ajustes → Personas → Usuarios → Añadir. **No** actives «Administrador».
3. Ajustes → Dispositivos y servicios → Smart Home Suite → **Configurar**. Activa **Modo cliente**, revisa los paneles ocultos y el panel de inicio del cliente, y guarda (la integración se recarga sola).
4. Recomendado: Ajustes → Paneles de control → Smart Home → ⋮ → **Establecer como predeterminado**. Así HA aterriza en Smart Home sin redirección ni parpadeo; el script de aterrizaje queda como respaldo.
5. Mapea los sensores de la casa en Smart Home y Energía avanzada (con el modo demo apagado, lo no mapeado sale como no disponible).
6. Configura la cuenta de soporte en el panel Soporte (administradora, no propietaria).

## Lista de comprobación por casa

- [ ] Administrador: ve la barra lateral completa (los paneles ocultos al cliente **siguen visibles para el administrador**, por diseño).
- [ ] Cliente: solo ve Smart Home y los paneles que dejaste visibles; `/history`, `/logbook`, `/config` y `/home/overview` lo llevan a Smart Home (no a «Sin acceso»).
- [ ] Cliente: desde cualquiera de los 5 paneles llega a los otros 4 con los botones (también en el móvil, sin menú lateral).
- [ ] Casa con configuración antigua: en cada panel, Personalización → Navegación → *Normalizar navegación…* → revisar la vista previa → Aplicar → Guardar; los botones ocultos a propósito siguen ocultos.
- [ ] Cliente: en `/support` los iconos de navegación tienen color y los botones abren el panel que dicen.
- [ ] Soporte remoto (requiere Spook): el cliente *Permite*, *Extiende* y *Finaliza*; la cuenta de soporte no puede extender ni iniciar; reiniciar HA con la ventana abierta la desactiva.
- [ ] Desactivar el modo y guardar: el cliente recupera los paneles (recarga el navegador).
- [ ] Diagnóstico de la integración: aparece la sección `client_mode`; el sensor «Versión» muestra la versión instalada (`1.15.1`).

## Cómo comprobar que un panel está oculto

Solo se oculta a usuarios **no administradores**: con una cuenta administradora los verás siempre. Comprueba con un usuario cliente (ventana privada) o, sin iniciar sesión como cliente, en Herramientas para desarrolladores → Estados → entidad «Versión» de Smart Home Suite → atributo `client_mode.restricted_panels`.

## Diagnóstico si el cliente no es redirigido

Recarga con Ctrl+F5 y, en la consola del navegador **del cliente**, ejecuta:

- `window.__smartHomeClientLanding` → debe ser `true` (el script cargó).
- `await document.querySelector("home-assistant").hass.callWS({type:"smart_home_suite/client_mode/status"})` → estado del modo y paneles bloqueados.
- `Object.keys(document.querySelector("home-assistant").hass.panels)` → paneles que HA entrega a ese usuario.

## Para desarrollo

- Validación local: `python3 smart-home-suite-manager/scripts/validate_release.py` (incluye el perfil de fábrica y la navegación compartida).
- Prueba de navegación (sin navegador, requiere Node 20+): `cd smart-home-suite-manager && node --import ./scripts/nav_test/register.mjs scripts/nav_test/run.mjs`. Carga la cadena real de cada panel y comprueba botones, rutas, textos y colores en instalación limpia, configuración antigua y configuración normalizada, además de la red de seguridad. Las fixtures (`scripts/nav_test/old_house_navigation.json`) contienen **solo** el bloque `navigation`; nunca agregues entidades, usuarios ni recetas de una casa real.
- La navegación de fábrica se cambia **solo** en `frontend/smart-home-navigation.js`; al hacerlo, sube el `?v=` de ese archivo en sus 6 importadores y en `validate_release.py`.
- **No quitar funcionalidades existentes** salvo mejora justificada. Los valores de fábrica no pisan configuraciones guardadas; lo que deba llegar a casas ya configuradas se resuelve al mostrar, sin reescribir lo guardado.
- La lógica de `client_mode.py` se probó contra un simulador de la API de paneles de HA y en instalaciones reales, no con la suite de pruebas oficial de HA.
- Hallazgo anterior a 1.15.0, sin tocar: varios módulos hacen `hass.data["frontend_panels"].get(path, {}).get("component_name")`, pero ese diccionario guarda objetos `Panel`. Solo falla si el panel ya existe al hacer setup.
