# Métricas de rendimiento — DESPUÉS

- **Commit final:** `51e578f` (`perf: evita re-exportar UI en barrel de auth para reducir bundle inicial`), sobre `c301b0a` (`refactor: mueve CommandPalette de shared/ui a slices/command-palette`)
- **Fecha:** 2026-11-30
- **Entorno:** Idéntico a `metrics/before.md` — Linux, Node/pnpm + Vite 8.3.8 (`pnpm build` + `vite preview`), Playwright Chromium headless (viewport `1280x800`), mediana de 5 ejecuciones por ruta en contexto aislado.

## Método exacto

Idéntico al registrado en `metrics/before.md`:
1. `cd frontend && pnpm build` + medición exacta en bytes crudos y `gzip` (`zlib.gzipSync`) sobre `frontend/dist/assets/*.{js,css}`.
2. `node /tmp/opencode/measure.mjs` sobre `vite preview --port 4173 --strictPort --host 127.0.0.1` (5 corridas por ruta: `/`, `/login`, `/tasks`).
3. `RENDER_OUT=/tmp/opencode/render-after.json pnpm exec vitest run --config /tmp/opencode/vitest.bench.config.ts` enganchando `options.__r` de Preact.

---

## 1. Tamaño del bundle

| Asset | Crudo (bytes) | Crudo (KiB) | Gzip (bytes) | Gzip (KiB) |
|---|---:|---:|---:|---:|
| **`index-DaJapG1I.js` (bundle principal)** | **72 773** | **71.07** | **25 158** | **24.57** |
| **`index-CrsRIAan.css` (CSS principal)** | **22 400** | **21.88** | **4 577** | **4.47** |
| `jsxRuntime-uli03iny.js` | 14 926 | 14.58 | 6 135 | 5.99 |
| `HomePage-BTl65n8s.js` | 37 466 | 36.59 | 11 229 | 10.97 |
| `HomePage-B61Z29an.css` | 25 433 | 24.84 | 4 250 | 4.15 |
| `LandingPage-fJ0iilgU.js` | 16 937 | 16.54 | 5 204 | 5.08 |
| `LandingPage-BH_nWjQx.css` | 14 118 | 13.79 | 2 644 | 2.58 |
| `PasswordInput-DBR-HjT6.js` (solo Login/Register) | 11 957 | 11.68 | 4 457 | 4.35 |
| `PasswordInput-Dh9F51Fh.css` (solo Login/Register) | 1 115 | 1.09 | 487 | 0.48 |
| `LoginPage-Bl4PNYgN.js` | 1 478 | 1.44 | 835 | 0.82 |
| `RegisterPage-Bv-aUOyR.js` | 2 125 | 2.08 | 1 090 | 1.06 |
| `NotFoundPage-DwNfl_rZ.js` | 945 | 0.92 | 442 | 0.43 |
| `NotFoundPage-CcnD1t0k.css` | 2 974 | 2.90 | 980 | 0.96 |
| `hooks-C_MBKpoC.js` | 105 | 0.10 | 117 | 0.11 |
| **Total JS (todos los chunks)** | **158 712** | **154.99** | **54 667** | **53.39** |
| **Total CSS (todos los chunks)** | **66 040** | **64.49** | **12 938** | **12.63** |

---

## 2. Carga inicial, TTI e hilo principal (mediana de 5 corridas)

| Métrica | Landing (`/`) | Login (`/login`) | HomePage (`/tasks`) |
|---|---:|---:|---:|
| DOMContentLoaded (ms) | 60.10 | 51.60 | 57.50 |
| Load event (ms) | 72.10 | 60.10 | 69.70 |
| FCP (ms) | 164.00 | 108.00 | 144.00 |
| LCP (ms) | 164.00 | 108.00 | 144.00 |
| Tiempo hasta interactivo / vista lista (ms) | 211.30 | 180.28 | 245.06 |
| Tiempo de interacción crítica (ms) | 83.43 | — | 134.24 |
| CDP `ScriptDuration` (ms) | 34.21 | 25.29 | 53.51 |
| CDP `TaskDuration` hilo principal (ms) | 180.77 | 115.68 | 224.10 |
| CDP `LayoutDuration` (ms) | 36.95 | 9.72 | 39.57 |
| CDP `RecalcStyleDuration` (ms) | 12.84 | 6.24 | 14.81 |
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
| Cantidad de peticiones | 10 | 10 | 15 |
| Peticiones duplicadas | 0 | 0 | 0 |
| Tamaño total transferido (bytes) | 225 261 | 182 028 | 259 227 |
| JS descargado en la ruta (bytes) | 104 741 | 101 239 | 125 270 |
| CSS descargado en la ruta (bytes) | 36 518 | 23 515 | 47 833 |
| Tiempo medio por petición (ms) | 31.60 | 24.92 | 36.09 |
