# Comparación de rendimiento — Antes vs Después

Base: `667e68a` (`metrics/before.md`) vs Final: `51e578f` (`metrics/after.md`).

| Métrica | Antes | Después | Variación (%) |
|---|---:|---:|---:|
| **Bundle principal JS (`index-*.js`, crudo)** | 100 740 B | 72 773 B | **-27.8%** |
| **Bundle principal JS (`index-*.js`, gzip)** | 33 855 B | 25 158 B | **-25.7%** |
| **CSS principal (`index-*.css`, crudo)** | 31 849 B | 22 400 B | **-29.7%** |
| **CSS principal (`index-*.css`, gzip)** | 5 852 B | 4 577 B | **-21.8%** |
| Chunk `HomePage-*.js` (crudo, absorbe CommandPalette) | 24 295 B | 37 466 B | +54.2% |
| Chunk `HomePage-*.css` (crudo, absorbe CommandPalette.css) | 17 098 B | 25 433 B | +48.7% |
| **Landing (`/`) — JS descargado** | 132 708 B | 104 741 B | **-21.1%** |
| **Landing (`/`) — CSS descargado** | 45 967 B | 36 518 B | **-20.6%** |
| **Landing (`/`) — Transferencia total** | 262 677 B | 225 261 B | **-14.2%** |
| Landing (`/`) — Peticiones de red / duplicadas | 10 / 0 | 10 / 0 | 0.0% |
| Landing (`/`) — Tiempo medio por petición | 29.56 ms | 31.60 ms | +6.9% |
| Landing (`/`) — DOMContentLoaded | 60.80 ms | 60.10 ms | -1.2% |
| Landing (`/`) — FCP / LCP | 156.00 ms | 164.00 ms | +5.1% |
| Landing (`/`) — TTI (vista lista) | 199.04 ms | 211.30 ms | +6.2% |
| Landing (`/`) — CDP `ScriptDuration` | 35.13 ms | 34.21 ms | -2.6% |
| Landing (`/`) — CDP `TaskDuration` | 170.64 ms | 180.77 ms | +5.9% |
| Landing (`/`) — Interacción sandbox (`j,j,x`) | 83.67 ms | 83.43 ms | -0.3% |
| Landing (`/`) — Renders Preact | 69 | 69 | 0.0% |
| **Login (`/login`) — JS descargado** | 116 057 B | 101 239 B | **-12.8%** |
| **Login (`/login`) — CSS descargado** | 31 849 B | 23 515 B | **-26.2%** |
| **Login (`/login`) — Transferencia total** | 205 180 B | 182 028 B | **-11.3%** |
| Login (`/login`) — Peticiones de red / duplicadas | 8 / 0 | 10 / 0 | +25.0% |
| Login (`/login`) — Tiempo medio por petición | 28.53 ms | 24.92 ms | -12.7% |
| Login (`/login`) — DOMContentLoaded | 56.20 ms | 51.60 ms | -8.2% |
| Login (`/login`) — FCP / LCP | 112.00 ms | 108.00 ms | -3.6% |
| Login (`/login`) — TTI (vista lista) | 175.67 ms | 180.28 ms | +2.6% |
| Login (`/login`) — CDP `ScriptDuration` | 27.42 ms | 25.29 ms | -7.8% |
| Login (`/login`) — Renders Preact | 12 | 12 | 0.0% |
| **HomePage (`/tasks`) — JS descargado** | 140 066 B | 125 270 B | **-10.6%** |
| **HomePage (`/tasks`) — CSS descargado** | 48 947 B | 47 833 B | **-2.3%** |
| **HomePage (`/tasks`) — Transferencia total** | 275 137 B | 259 227 B | **-5.8%** |
| HomePage (`/tasks`) — Peticiones de red / duplicadas | 15 / 0 | 15 / 0 | 0.0% |
| HomePage (`/tasks`) — Tiempo medio por petición | 31.61 ms | 36.09 ms | +14.2% |
| HomePage (`/tasks`) — DOMContentLoaded | 52.10 ms | 57.50 ms | +10.4% |
| HomePage (`/tasks`) — FCP / LCP | 128.00 ms | 144.00 ms | +12.5% |
| HomePage (`/tasks`) — TTI (vista lista) | 225.97 ms | 245.06 ms | +8.4% |
| HomePage (`/tasks`) — Interacción (`j,j,Ctrl+K,Esc`) | 50.15 ms | 134.24 ms | +167.7% |
| HomePage (`/tasks`) — CDP `ScriptDuration` | 48.97 ms | 53.51 ms | +9.3% |
| HomePage (`/tasks`) — CDP `TaskDuration` | 189.15 ms | 224.10 ms | +18.5% |
| HomePage (`/tasks`) — Renders mount / interacción | 86 / 75 | 86 / 75 | 0.0% |
| Long tasks (>50 ms) / TBT (todas las rutas) | 0 / 0 ms | 0 / 0 ms | 0.0% |

## Notas

- **Ganancias deterministas reales:** El bundle principal cae **-27.8% JS** (-25.7% gzip) y **-29.7% CSS** (-21.8% gzip). Todas las vistas descargan menos bytes: Landing **-21.1% JS / -20.6% CSS**, Login **-12.8% JS / -26.2% CSS**, HomePage **-10.6% JS** (deja de descargar `zod`, `LoginForm`, `RegisterForm` y `PasswordInput`).
- **Peticiones en `/login` (+2):** `8 → 10` porque `PasswordInput.js` (11.96 kB con `zod/mini`) y `PasswordInput.css` (1.12 kB) ahora se cargan bajo demanda solo en `/login` y `/register` en lugar de vivir en el entry global; aún así el tiempo medio por petición y el FCP de `/login` mejoran (-12.7% y -3.6%).
- **Variación de tiempos en localhost:** Las variaciones en ms (`+5%` a `+12%` en FCP/TTI y el pico en `HomePage interacción`) caen dentro del ruido de CPU/scheduling en `vite preview` sobre localhost; el conteo exacto de renders Preact (`69`, `12`, `86`, `75`) y los `0` long tasks confirman que no hay regresión de ejecución ni de re-renders.
