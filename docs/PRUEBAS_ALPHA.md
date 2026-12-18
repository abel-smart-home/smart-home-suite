# Cómo probar una alpha de Smart Home Suite

## Por qué el add-on muestra la versión de `main` y la integración «vuelve» a ella

Son dos piezas distintas:

- **El add-on «Smart Home Suite Manager»** es solo el instalador. Lleva una copia de la integración dentro de su imagen y, al ejecutarse con la acción `install_repair`, la copia a `/config/custom_components/smart_home_suite` (reemplazando lo que haya).
- **La integración `smart_home_suite`** es lo que realmente corre. Su versión es la de `manifest.json`, no la que muestra el add-on.

El add-on usa `image: ghcr.io/…/smart-home-suite-manager` en `config.yaml`: Home Assistant **no lo construye, lo descarga** con la etiqueta igual a su versión. Esa imagen solo se publica desde `main` (CI). Por eso, mientras la alpha viva en una rama:

1. La tienda de add-ons sigue mostrando la versión de `main` (lee su `config.yaml`), no la de la rama.
2. Si apuntas la tienda a la rama, intentará bajar la imagen de la versión de la rama (p. ej. `1.15.1-alpha.1`), que no existe.
3. Si copiaste la integración alpha a mano y luego **ejecutas el add-on publicado** (aunque sea «Iniciar» con `install_repair`), este **sobrescribe tu alpha con la copia que lleva dentro**. Es lo más probable de lo que viste.

Regla: **durante una prueba alpha, no inicies el add-on oficial** (o ponle `validate_only`).

## Método A (recomendado para alphas): copiar solo la integración

1. Haz un respaldo de HA (o copia la carpeta actual: `cp -a /config/custom_components/smart_home_suite /config/smart_home_suite.bak`).
2. Con el add-on oficial **detenido**, borra la carpeta vieja y copia la nueva completa (no mezcles archivos):
   ```
   rm -rf /config/custom_components/smart_home_suite
   unzip smart_home_suite-<versión>-custom_component.zip -d /config/custom_components/
   ```
   (el zip ya trae la carpeta `smart_home_suite/` en su raíz; sirve igual con Samba, copiando la carpeta entera a `config/custom_components/`).
3. Verifica **antes de reiniciar**: `bash check_installed.sh` (está en `smart-home-suite-manager/scripts/`). Debe terminar en `INSTALACION_COHERENTE version=<versión>`.
4. **Reinicia Home Assistant** (Ajustes → Sistema → Reiniciar → *Reiniciar Home Assistant*). Recargar la integración no basta: cambian archivos Python y rutas estáticas.
5. Limpia la caché del navegador (Ctrl+Shift+R / Ctrl+F5). En la app móvil: Ajustes de la app → Solución de problemas → *Restablecer caché del frontend*.
6. Comprueba que corre la alpha: Ajustes → Sistema → Registros, filtro `smart_home_suite`; o Herramientas para desarrolladores → Estados, entidad **Versión** de Smart Home Suite: su estado es la versión instalada y sus atributos traen `modules` y `client_mode`.

Para volver: detén el add-on oficial, `rm -rf` la carpeta, restaura `smart_home_suite.bak` (o ejecuta el add-on con `restore_latest`), reinicia HA.

## Método B: probar también el add-on (add-on local)

Sirve para validar `run.sh` y la instalación por add-on con la versión alpha, sin publicar imágenes.

1. Desde la raíz del repo: `bash smart-home-suite-manager/scripts/make_local_addon.sh` (o usa el zip `smart_home_suite_manager_local-<versión>.zip`).
2. Copia la carpeta `smart_home_suite_manager_local/` a la carpeta **`addons`** de HA (Samba: `\\<ip>\addons`; SSH: `/addons`).
3. Ajustes → Add-ons → Tienda → menú ⋮ → *Buscar actualizaciones* (o recarga la página). Aparece **«Smart Home Suite Manager (LOCAL PRUEBA)»** en *Add-ons locales*. Instálalo (HA lo construye; tarda unos minutos).
4. Antes de instalar, ejecútalo con la acción **`validate_only`**: el registro muestra `Bundled payload version` (la del add-on) y `Installed Suite version` (la que hay en HA). No modifica nada.
5. Con `install_repair` instala la alpha; reinicia HA y sigue los pasos 3–6 del método A.

El add-on local tiene otro `slug`, así que **no pisa ni actualiza** el oficial. No ejecutes los dos. Este método no se pudo probar en un HA real desde aquí: si la construcción falla, copia el registro del Supervisor.

## Si «da errores»: qué enviar

- Registro de HA filtrado por `smart_home_suite` (Ajustes → Sistema → Registros → *Descargar registro completo*).
- Registro del add-on (pestaña Registro) si lo ejecutaste, y qué acción tenía.
- Salida de `check_installed.sh`.
- Consola del navegador (F12 → Consola) con la página de un panel abierta: errores 404 o de importación.
- Versión de Home Assistant (Ajustes → Acerca de).

Errores típicos: `manifest.json` y `module.json` con versiones distintas (copia mezclada: el script lo detecta), falta `frontend/smart-home-navigation.js` (aviso `shared navigation is missing`), HA no reiniciado.

## «Paneles ocultos al cliente» no se ven ocultos

El modo cliente **solo oculta paneles a usuarios que no son administradores** (los administradores conservan toda la barra lateral, por diseño; la captura del diálogo lo dice). Como instalador, tú siempre verás Mapa, Calendario, etc.

Para comprobarlo de verdad:

1. Crea un usuario **sin** «Administrador» (Ajustes → Personas → Usuarios) y entra con él en una ventana privada (o con otro navegador).
2. Con el modo activo y tras *Enviar* (la integración se recarga sola), ese usuario no debe ver Mapa, Calendario, etc. y al abrir `/map` cae en el panel de inicio del cliente.
3. Verificación sin iniciar sesión como cliente: Herramientas para desarrolladores → Estados → entidad **Versión** de Smart Home Suite → atributo `client_mode.restricted_panels` (debe listar `map`, `calendar`, …). También el registro: `Client Mode: panel /map is now administrator-only`. Los paneles de `configured_hidden_panels` que no aparezcan en `restricted_panels` no existen o ya eran solo-administrador.
4. Si el usuario cliente los sigue viendo: recarga forzada del navegador, y envía el registro y esos dos atributos.
