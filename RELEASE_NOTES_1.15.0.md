# Smart Home Suite 1.15.0 — Modo cliente

## Resumen

Primera versión con una capa de producto para instalaciones de clientes: el administrador ve todo Home Assistant y el cliente solo la interfaz de la Suite.

## Modo cliente

- Opciones en *Configurar*: activar, paneles ocultos al cliente, panel de inicio del cliente (Smart Home, Iluminación o Energía avanzada) y «El cliente puede autorizar soporte remoto».
- Desactivado por defecto. Por defecto oculta Home, Resumen, Historial, Bitácora, Mapa, Energía (HA), Multimedia, Tareas y Calendario; deja visibles los 5 paneles de la Suite.
- Redirige al cliente a su panel de inicio al entrar a `/`, `/home/overview`, `/history` o cualquier panel oculto. Los administradores no se tocan.
- Reparación automática si el modo está activo y no existe ningún usuario cliente.
- Nuevo comando de solo lectura `smart_home_suite/client_mode/status`, sección `client_mode` en el diagnóstico y atributo en el sensor de versión.

## Soporte remoto (Smart Support 1.3.0)

- El cliente puede *Permitir*, *Extender* y *Finalizar* la ventana de la cuenta de soporte; la cuenta de soporte solo puede finalizarla.
- Siguen siendo solo de administrador: guardar o restablecer la configuración y verificar la cuenta de soporte.
- Los servicios bloquean la autorización de la propia cuenta de soporte.
- Reiniciar Home Assistant con la ventana abierta desactiva la cuenta (`close_on_restart`).

## Navegación y valores de fábrica

- Los 5 paneles garantizan al cliente una barra de navegación con los otros 4 destinos; el administrador conserva lo guardado.
- Instalaciones nuevas: navegación arriba y modo demo apagado en Smart Home y Energía avanzada.
- Corregida la ruta antigua `/smart-energy-advanced` (ahora `/energy-advanced`).
- Soporte: los iconos de navegación usan el color de cada botón; corregido el desajuste de índices de los botones.

## Add-on Manager

- `run.sh`: la validación `validate_component` era un no-op porque `set -e` se ignora dentro de funciones llamadas desde `if`, `!`, `&&` o `||`; ahora se ejecuta en un shell nuevo y rechaza payloads incompletos.
- `validate_release.py` comprueba el perfil de fábrica, el Modo cliente y las protecciones del soporte.

## Limitaciones conocidas

- La ocultación de paneles es de interfaz: un usuario no administrador puede seguir llamando APIs de HA.
- Durante la ventana autorizada, la cuenta de soporte es administrador completa.
- Puede verse un parpadeo breve antes de la redirección; el paso recomendado es fijar Smart Home como panel predeterminado del sistema.
- Ocultar un panel al cliente no oculta su botón en la navegación de los demás paneles.
- Sin licencias ni aprovisionamiento por casa.

## Publicación

Publicar como **release** (no pre-release) solo después de probar la actualización desde 1.14.2 en una casa y de confirmar que la construcción del add-on termina en verde.
