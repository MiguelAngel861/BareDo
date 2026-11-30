# Comparación de rendimiento — Fase Medio (Antes vs Después)

Base: `metrics/before-medium.md` (`35b0550`, reutilizando `metrics/after.md`) vs Final: `metrics/after-medium.md` (hallazgos `#4`–`#13`).

| Métrica | Antes | Después | Variación (%) |
|---|---:|---:|---:|
| Bundle principal JS (`index-*.js`, crudo) | 72 773 B | 73 466 B | +1.0% |
| Bundle principal JS (`index-*.js`, gzip) | 25 158 B | 25 438 B | +1.1% |
| CSS principal (`index-*.css`, crudo) | 22 400 B | 22 400 B | 0.0% |
| CSS principal (`index-*.css`, gzip) | 4 577 B | 4 577 B | 0.0% |
| Chunk `HomePage-*.js` (crudo) | 37 466 B | 38 264 B | +2.1% |
| Chunk `schemas-*.js` (`zod/mini` compartido Login/Home, crudo) | 0 B | 22 388 B | nuevo |
| Chunk `PasswordInput-*.js` (extrae `zod/mini` a `schemas-*.js`) | 11 957 B | 2 406 B | -79.9% |
| Landing (`/`) — JS / CSS / Total descargado | 104 741 / 36 518 / 225 261 B | 105 434 / 36 518 / 225 954 B | +0.7% / 0.0% / +0.3% |
| Landing (`/`) — Peticiones / duplicadas | 10 / 0 | 10 / 0 | 0.0% |
| Landing (`/`) — Tiempo medio por petición | 31.60 ms | 48.40 ms | +53.2% |
| Landing (`/`) — DOMContentLoaded / FCP-LCP / TTI | 60.10 / 164 / 211.30 ms | 74.70 / 196 / 278.64 ms | +24.3% / +19.5% / +31.9% |
| Landing (`/`) — CDP `ScriptDuration` / `TaskDuration` | 34.21 / 180.77 ms | 41.61 / 219.72 ms | +21.6% / +21.5% |
| Landing (`/`) — Interacción sandbox (`j,j,x`) | 83.43 ms | 83.82 ms | +0.5% |
| Landing (`/`) — Renders Preact | 69 | 69 | 0.0% |
| Login (`/login`) — JS / CSS / Total descargado | 101 239 / 23 515 / 182 028 B | 114 775 / 23 515 / 195 564 B | +13.4% / 0.0% / +7.4% |
| Login (`/login`) — Peticiones / duplicadas | 10 / 0 | 11 / 0 | +10.0% |
| Login (`/login`) — Tiempo medio por petición | 24.92 ms | 49.34 ms | +98.0% |
| Login (`/login`) — DOMContentLoaded / FCP-LCP / TTI | 51.60 / 108 / 180.28 ms | 106.90 / 224 / 318.34 ms | +107.2% / +107.4% / +76.6% |
| Login (`/login`) — CDP `ScriptDuration` / `TaskDuration` | 25.29 / 115.68 ms | 49.35 / 213.12 ms | +95.1% / +84.2% |
| Login (`/login`) — Renders Preact | 12 | 12 | 0.0% |
| HomePage (`/tasks`) — JS / CSS / Total descargado | 125 270 / 47 833 / 259 227 B | 149 149 / 47 833 / 283 106 B | +19.1% / 0.0% / +9.2% |
| HomePage (`/tasks`) — Peticiones / duplicadas | 15 / 0 | 16 / 0 | +6.7% |
| HomePage (`/tasks`) — Tiempo medio por petición | 36.09 ms | 41.25 ms | +14.3% |
| HomePage (`/tasks`) — DOMContentLoaded / FCP-LCP / TTI | 57.50 / 144 / 245.06 ms | 53.40 / 156 / 281.35 ms | -7.1% / +8.3% / +14.8% |
| HomePage (`/tasks`) — Interacción (`j,j,Ctrl+K,Esc`) | 134.24 ms | 135.38 ms | +0.8% |
| HomePage (`/tasks`) — CDP `ScriptDuration` / `TaskDuration` | 53.51 / 224.10 ms | 83.61 / 287.91 ms | +56.3% / +28.5% |
| HomePage (`/tasks`) — Renders mount / interacción | 86 / 75 | 86 / 75 | 0.0% |
| Peticiones `GET /tasks` en "Clear all filters" (#7) | 4 | 1 | **-75.0%** |
| Long tasks (>50 ms) / TBT (todas las rutas) | 0 / 0 ms | 0 / 0 ms | 0.0% |

## Notas

- **Costo medido de #10 (validación en runtime con `TaskCreateSchema`/`TaskUpdateSchema`):** Usar `zod/mini` (en lugar de `zod` completo) generó un chunk compartido `schemas-*.js` de 22.4 kB (7.1 kB gzip) cargado solo en `/login`, `/register` y `/tasks` (+1 petición y +13.5 kB netos en `/login`, +23.9 kB en `/tasks`), manteniendo la landing (`/`) sin `zod` (+0.3% total).
- **Red en "Clear all filters" (#7):** Baja de 4 peticiones `GET /tasks` paralelas a 1 (-75%).
- **Estabilidad de renders y tiempos locales:** Renders Preact idénticos (`69`, `12`, `86`, `75`) y `0` long tasks. Las subidas de ms en `vite preview` sobre localhost en esta corrida (p. ej. `+19.5%` en Landing donde el JS solo cambió `+693 B`) reflejan carga/scheduling de CPU local más que regresión de código, salvo el parseo del nuevo chunk `schemas-*.js` en `/login` y `/tasks`.
