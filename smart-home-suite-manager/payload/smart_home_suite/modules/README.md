# Smart Home Suite modules · 1.15.1

| Módulo | Versión | Ruta |
|---|---:|---|
| Smart Home | 1.6.0 · Panel V3.1.0 | `/smart-home` |
| Smart Lighting | 1.4.1 | `/lighting` |
| Smart Energy Advanced | 1.5.3 | `/energy-advanced` |
| Smart Automations | 1.3.2 · Alert Control 1.1.0 | `/smart-automations` |
| Smart Support | 1.3.0 | `/support` |

La navegación entre paneles se define una sola vez en `frontend/smart-home-navigation.js`; cada panel la importa y omite su propio destino.

Los módulos no cambian de número de versión en 1.15.1 (sí lo hacen sus paneles de navegación). No existe migración de `.storage`.
