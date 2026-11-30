# Métricas de rendimiento — ANTES

- **Commit base:** `667e68a` (`chore: estado previo a optimización de rendimiento`)
- **Fecha:** 2026-11-30
- **Entorno:** Linux, Node/pnpm + Vite 8.3.8 (`pnpm build` + `vite preview`), Playwright Chromium headless (viewport `1280x800`), mediana de 5 ejecuciones por ruta con contexto aislado (sin caché).

## Método exacto (reproducible)

1. **Bundle principal y chunks:** `cd frontend && pnpm build`, medición en bytes crudos y `gzip` (`zlib.gzipSync`) sobre `frontend/dist/assets/*.{js,css}`.
2. **Carga inicial, hilo principal y red:** `vite preview --port 4173 --strictPort --host 127.0.0.1` + Playwright Chromium headless (`/tmp/opencode/measure.mjs`), 5 corridas en contextos limpios por ruta:
   - **Landing (`/`):** sin sesión, espera `#hero-title`, interacción crítica en sandbox (`click`, `j`, `j`, `x`).
   - **Login (`/login`):** sin sesión, espera `#login-form`.
   - **HomePage (`/tasks`):** JWT sintético en `localStorage` + API `/api/v1/*` mockeada determinísticamente (5 tareas, 5 prioridades, 3 tags, papelera 0), espera `#task-list .task-item`, interacción crítica (`j`, `j`, `Control+k`, espera `.command-palette-input`, `Escape`).
   - Métricas vía Navigation Timing (`domContentLoaded`, `load`), Paint Timing (`FCP`), `PerformanceObserver` (`LCP`, `longtask`/TBT), CDP `Performance.getMetrics` (`ScriptDuration`, `TaskDuration`, `LayoutDuration`, `RecalcStyleDuration`) y eventos `request`/`response` de Playwright.
3. **Conteo exacto de re-renders:** Vitest + `@testing-library/preact` enganchando `options.__r` de Preact (`/tmp/opencode/render-bench.test.tsx`) sobre `LandingPage` (mount + `j`, `j`, `x`), `LoginPage` (mount) y `HomePage` (mount + 5 tareas + `j`, `j`, `Ctrl+K`, `Escape`).

---

## 1. Tamaño del bundle

| Asset | Crudo (bytes) | Crudo (KiB) | Gzip (bytes) | Gzip (KiB) |
|---|---:|---:|---:|---:|
| **`index-D9kEeFS2.js` (bundle principal)** | **100 740** | **98.38** | **33 855** | **33.06** |
| **`index-DM2yGHYt.css` (CSS principal)** | **31 849** | **31.10** | **5 852** | **5.71** |
| `jsxRuntime-uli03iny.js` | 14 926 | 14.58 | 6 135 | 5.99 |
| `HomePage-C5Y-ye7F.js` | 24 295 | 23.73 | 7 643 | 7.46 |
| `HomePage-DkWvLwXG.css` | 17 098 | 16.70 | 3 234 | 3.16 |
| `LandingPage-DBsGWCm1.js` | 16 937 | 16.54 | 5 206 | 5.08 |
| `LandingPage-BH_nWjQx.css` | 14 118 | 13.79 | 2 644 | 2.58 |
| `LoginPage-CWHneIc4.js` | 286 | 0.28 | 240 | 0.23 |
| `RegisterPage-CQfEutk9.js` | 296 | 0.29 | 246 | 0.24 |
| `NotFoundPage-DwNfl_rZ.js` | 945 | 0.92 | 442 | 0.43 |
| `NotFoundPage-CcnD1t0k.css` | 2 974 | 2.90 | 980 | 0.96 |
| `hooks-C_MBKpoC.js` | 105 | 0.10 | 117 | 0.11 |
| **Total JS (todos los chunks)** | **158 530** | **154.81** | **53 884** | **52.62** |
| **Total CSS (todos los chunks)** | **66 039** | **64.49** | **12 710** | **12.41** |

---

## 2. Carga inicial, TTI e hilo principal (mediana de 5 corridas)

| Métrica | Landing (`/`) | Login (`/login`) | HomePage (`/tasks`) |
|---|---:|---:|---:|
| DOMContentLoaded (ms) | 60.80 | 56.20 | 52.10 |
| Load event (ms) | 69.40 | 57.40 | 67.70 |
| FCP (ms) | 156.00 | 112.00 | 128.00 |
| LCP (ms) | 156.00 | 112.00 | 128.00 |
| Tiempo hasta interactivo / vista lista (ms) | 199.04 | 175.67 | 225.97 |
| Tiempo de interacción crítica (ms) | 83.67 | — | 50.15 |
| CDP `ScriptDuration` (ms) | 35.13 | 27.42 | 48.97 |
| CDP `TaskDuration` hilo principal (ms) | 170.64 | 115.80 | 189.15 |
| CDP `LayoutDuration` (ms) | 33.60 | 8.33 | 30.43 |
| CDP `RecalcStyleDuration` (ms) | 13.31 | 6.63 | 13.10 |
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
| Cantidad de peticiones | 10 | 8 | 15 |
| Peticiones duplicadas | 0 | 0 | 0 |
| Tamaño total transferido (bytes) | 262 677 | 205 180 | 275 137 |
| JS descargado en la ruta (bytes) | 132 708 | 116 057 | 140 066 |
| CSS descargado en la ruta (bytes) | 45 967 | 31 849 | 48 947 |
| Tiempo medio por petición (ms) | 29.56 | 28.53 | 31.61 |
