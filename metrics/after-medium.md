# Métricas de rendimiento — DESPUÉS (Fase Medio)

- **Cambios aplicados:** Hallazgos de impacto medio `#4`–`#13` sobre `35b0550`
- **Fecha:** 2026-11-30
- **Entorno:** Idéntico a `metrics/before-medium.md` — Linux, Node/pnpm + Vite 8.3.8 (`pnpm build` + `vite preview`), Playwright Chromium headless (viewport `1280x800`), mediana de 5 ejecuciones por ruta en contexto aislado.

## Método exacto

Idéntico al registrado en `metrics/before.md` / `metrics/before-medium.md`:
1. `cd frontend && pnpm build` + medición exacta en bytes crudos y `gzip` (`zlib.gzipSync`) sobre `frontend/dist/assets/*.{js,css}`.
2. `node /tmp/opencode/measure.mjs` sobre `vite preview --port 4173 --strictPort --host 127.0.0.1` (5 corridas por ruta: `/`, `/login`, `/tasks`).
3. `RENDER_OUT=/tmp/opencode/render-after-medium.json pnpm exec vitest run --config /tmp/opencode/vitest.bench.config.ts` enganchando `options.__r` de Preact.

---

## 1. Tamaño del bundle

| Asset | Crudo (bytes) | Crudo (KiB) | Gzip (bytes) | Gzip (KiB) |
|---|---:|---:|---:|---:|
| **`index-CmYz5KD1.js` (bundle principal)** | **73 466** | **71.74** | **25 438** | **24.84** |
| **`index-CrsRIAan.css` (CSS principal)** | **22 400** | **21.88** | **4 577** | **4.47** |
| `jsxRuntime-uli03iny.js` | 14 926 | 14.58 | 6 135 | 5.99 |
| `HomePage-DcGrnUbJ.js` | 38 264 | 37.37 | 11 717 | 11.44 |
| `HomePage-B61Z29an.css` | 25 433 | 24.84 | 4 250 | 4.15 |
| `schemas-CD92Ne6T.js` (`zod/mini` compartido Login/Home) | 22 388 | 21.86 | 7 124 | 6.96 |
| `LandingPage-Dmi5OpdX.js` | 16 937 | 16.54 | 5 206 | 5.08 |
| `LandingPage-BH_nWjQx.css` | 14 118 | 13.79 | 2 644 | 2.58 |
| `PasswordInput-jCg0zmnn.js` | 2 406 | 2.35 | 1 109 | 1.08 |
| `PasswordInput-Dh9F51Fh.css` | 1 115 | 1.09 | 487 | 0.48 |
| `LoginPage-VZZuW39C.js` | 1 484 | 1.45 | 835 | 0.82 |
| `RegisterPage-Ctx879gU.js` | 2 125 | 2.08 | 1 090 | 1.06 |
| `NotFoundPage-DwNfl_rZ.js` | 945 | 0.92 | 442 | 0.43 |
| `NotFoundPage-CcnD1t0k.css` | 2 974 | 2.90 | 980 | 0.96 |
| `hooks-C_MBKpoC.js` | 105 | 0.10 | 117 | 0.11 |
| **Total JS (todos los chunks)** | **173 046** | **168.99** | **59 213** | **57.83** |
| **Total CSS (todos los chunks)** | **66 040** | **64.49** | **12 938** | **12.63** |

---

## 2. Carga inicial, TTI e hilo principal (mediana de 5 corridas)

| Métrica | Landing (`/`) | Login (`/login`) | HomePage (`/tasks`) |
|---|---:|---:|---:|
| DOMContentLoaded (ms) | 74.70 | 106.90 | 53.40 |
| Load event (ms) | 83.60 | 137.00 | 75.40 |
| FCP (ms) | 196.00 | 224.00 | 156.00 |
| LCP (ms) | 196.00 | 224.00 | 156.00 |
| Tiempo hasta interactivo / vista lista (ms) | 278.64 | 318.34 | 281.35 |
| Tiempo de interacción crítica (ms) | 83.82 | — | 135.38 |
| CDP `ScriptDuration` (ms) | 41.61 | 49.35 | 83.61 |
| CDP `TaskDuration` hilo principal (ms) | 219.72 | 213.12 | 287.91 |
| CDP `LayoutDuration` (ms) | 45.23 | 22.89 | 40.12 |
| CDP `RecalcStyleDuration` (ms) | 19.31 | 9.09 | 14.38 |
| Long tasks (>50 ms) / TBT (ms) | 0 / 0.00 | 0 / 0.00 | 0 / 0.00 |

---

## 3. Re-renders en vistas principales (Preact `options.__r`)

| Escenario | Renders totales | Detalle principal |
|---|---:|---|
| LandingPage (mount + `j`, `j`, `x`) | 69 | `LandingPage: 1`, `InteractiveSandbox: 4`, `Badge: 26`, `TagChip: 12`, `CloseIcon: 12` |
| LoginPage (mount) | 12 | `LoginPage: 1`, `LoginForm: 1`, `AuthCard: 1`, `InputField: 2`, `PasswordInput: 1` |
| HomePage (mount + carga inicial 5 tareas) | 86 | `HomePage: 2`, `TaskList: 3`, `TaskCard: 5`, `Button: 27`, `BaseModal: 6` |
| HomePage (interacción `j`, `j`, `Ctrl+K`, `Esc`) | 75 | `TaskCard: 10`, `Button: 31`, `Badge: 20`, `TagChip: 10`, `CommandPalette: 2`, `CommandPaletteDialog: 1` |

---

## 4. Peticiones de red por vista (mediana de 5 corridas)

| Métrica | Landing (`/`) | Login (`/login`) | HomePage (`/tasks`) |
|---|---:|---:|---:|
| Cantidad de peticiones | 10 | 11 | 16 |
| Peticiones duplicadas | 0 | 0 | 0 |
| Tamaño total transferido (bytes) | 225 954 | 195 564 | 283 106 |
| JS descargado en la ruta (bytes) | 105 434 | 114 775 | 149 149 |
| CSS descargado en la ruta (bytes) | 36 518 | 23 515 | 47 833 |
| Tiempo medio por petición (ms) | 48.40 | 49.34 | 41.25 |
