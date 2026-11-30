# Comparación de rendimiento — Fase Bajo (Antes vs Después)

Base: `metrics/before-low.md` (`012efc0`) vs Final: `metrics/after-low.md` (hallazgos `#14`–`#19`), medido con `playwright-cli` + `pnpm build` + Vitest (`options.__r`).

| Métrica | Antes | Después | Variación (%) |
|---|---:|---:|---:|
| Bundle principal JS (`index-*.js`, crudo / gzip) | 75 329 / 25 994 B | 75 061 / 25 908 B | -0.4% / -0.3% |
| CSS principal (`index-*.css`, crudo / gzip) | 22 400 / 4 577 B | 22 400 / 4 577 B | 0.0% / 0.0% |
| **Chunk `HomePage-*.js` (crudo / gzip)** | 37 435 / 11 386 B | 18 707 / 6 397 B | **-50.0% / -43.8%** |
| **Chunk `HomePage-*.css` (crudo / gzip)** | 25 433 / 4 250 B | 12 140 / 2 573 B | **-52.3% / -39.5%** |
| Landing (`/`) — DOMContentLoaded / Load / FCP | 106.8 / 119.1 / 420 ms | 101.7 / 117.5 / 408 ms | -4.8% / -1.3% / -2.9% |
| Landing (`/`) — Recursos (dup.) / tiempo medio | 10 (0) / 81.70 ms | 10 (0) / 73.91 ms | 0.0% / -9.5% |
| Landing (`/`) — JS / CSS / Total decodificado | 107 245 / 36 518 / 227 699 B | 106 977 / 36 518 / 227 431 B | -0.2% / 0.0% / -0.1% |
| Landing (`/`) — Renders Preact | 69 | 69 | 0.0% |
| Login (`/login`) — DOMContentLoaded / Load / FCP | 96.7 / 121.9 / 268 ms | 98.0 / 116.8 / 260 ms | +1.3% / -4.2% / -3.0% |
| Login (`/login`) — Recursos (dup.) / tiempo medio | 11 (0) / 30.71 ms | 11 (0) / 31.23 ms | 0.0% / +1.7% |
| Login (`/login`) — JS / CSS / Total decodificado | 116 638 / 23 515 / 197 361 B | 116 328 / 23 515 / 197 051 B | -0.3% / 0.0% / -0.2% |
| Login (`/login`) — Renders Preact | 12 | 12 | 0.0% |
| **HomePage (`/tasks`) — JS descargado inicial** | 150 183 B | 108 799 B | **-27.6%** |
| **HomePage (`/tasks`) — CSS descargado inicial** | 47 833 B | 34 540 B | **-27.8%** |
| **HomePage (`/tasks`) — Total decodificado inicial** | 283 576 B | 228 899 B | **-19.3%** |
| **HomePage (`/tasks`) — Recursos (dup.) / tiempo medio** | 16 (0) / 34.01 ms | 15 (0) / 33.47 ms | **-6.2% / -1.6%** |
| **HomePage (`/tasks`) — Load / FCP** | 137.1 / 256 ms | 121.5 / 248 ms | **-11.4% / -3.1%** |
| HomePage (`/tasks`) — DOMContentLoaded | 73.9 ms | 78.1 ms | +5.7% |
| **HomePage (`/tasks`) — Renders en mount** | 83 | 70 | **-15.7%** |
| **HomePage (`/tasks`) — Renders en interacción (`j,j,Ctrl+K,Esc`)** | 75 | 33 | **-56.0%** |
| **HomePage (`/tasks`) — Renders `TaskCard` en `j,j` (#14)** | 10 | 4 | **-60.0%** |

## Notas

- **#14 (`useComputed` en `TaskCard`):** Reduce los re-renders de `TaskCard` al navegar con `j`/`k` de 5 cards a 2 por pulsación (**-60.0%**), bajando la interacción completa de 75 a 33 renders (**-56.0%**).
- **#15 (modales con `lazy()` en `HomePage`):** Parte el chunk `HomePage` a la mitad (**-50.0% JS**, **-52.3% CSS**), difiere `schemas-*.js` (`zod/mini`, 22.4 kB) hasta abrir el formulario de tarea, elimina 1 petición inicial en `/tasks` (`16 → 15`) y reduce renders en mount de 83 a 70 (**-15.7%**).
- **#16–#19 (código muerto):** Recorta `tests/utils.ts`, 6 exports/schemas sin consumidores, 10 props no usadas en `SearchBar` y la rama muerta `interactive` en `SubtaskList` sin regresiones.
