# Métricas de rendimiento — ANTES (Fase Bajo)

- **Commit base:** `012efc0` (rama `dev`; referencia previa en `metrics/after-medium.md`, re-medida en `012efc0` con `playwright-cli` para comparación exacta antes/después)
- **Fecha:** 2026-11-30
- **Entorno:** Linux, Node/pnpm + Vite 8.3.8 (`pnpm build` + `vite preview`), `playwright-cli` (`-s=bench`, mediana de 3 sesiones aisladas por ruta) y Vitest (`options.__r` de Preact).

## Método exacto (reproducible)

1. **Bundle:** `cd frontend && pnpm build`, tamaño exacto en bytes crudos y `gzip` (`zlib.gzipSync`) sobre `frontend/dist/assets/*.{js,css}`.
2. **Velocidad y red con `playwright-cli`:** `/tmp/opencode/bench-pwcli.sh` sobre `vite preview --port 4173 --strictPort --host 127.0.0.1` (3 corridas en frío por ruta `/`, `/login`, `/tasks` con `playwright-cli route` + `playwright-cli --raw eval` sobre Navigation Timing, Paint Timing y Resource Timing).
3. **Re-renders exactos:** `RENDER_OUT=... pnpm exec vitest run --config /tmp/opencode/vitest.bench.config.ts` enganchando `options.__r` de Preact.

---

## 1. Tamaño del bundle

| Asset | Crudo (bytes) | Gzip (bytes) |
|---|---:|---:|
| **`index-CRPb4NEk.js` (bundle principal)** | **75 329** | **25 994** |
| **`index-CrsRIAan.css` (CSS principal)** | **22 400** | **4 577** |
| `HomePage-CUN7IT1z.js` | 37 435 | 11 386 |
| `HomePage-B61Z29an.css` | 25 433 | 4 250 |
| `schemas-CD92Ne6T.js` | 22 388 | 7 124 |
| `LandingPage-BQxS4WN5.js` | 16 885 | 5 186 |
| `LandingPage-BH_nWjQx.css` | 14 118 | 2 644 |
| `jsxRuntime-uli03iny.js` | 14 926 | 6 135 |
| `PasswordInput-COl3qL7i.js` | 2 406 | 1 109 |
| `PasswordInput-Dh9F51Fh.css` | 1 115 | 487 |
| `RegisterPage-DTJaI2FQ.js` | 2 125 | 1 091 |
| `LoginPage-uNK4vzaE.js` | 1 484 | 836 |
| `NotFoundPage-DwNfl_rZ.js` | 945 | 442 |
| `NotFoundPage-CcnD1t0k.css` | 2 974 | 980 |
| `hooks-C_MBKpoC.js` | 105 | 117 |
| **Total JS (todos los chunks)** | **174 028** | **59 420** |
| **Total CSS (todos los chunks)** | **66 040** | **12 938** |

---

## 2. Velocidad y red con `playwright-cli` (mediana de 3 sesiones en frío)

| Métrica | Landing (`/`) | Login (`/login`) | HomePage (`/tasks`) |
|---|---:|---:|---:|
| DOMContentLoaded (ms) | 106.80 | 96.70 | 73.90 |
| Load event (ms) | 119.10 | 121.90 | 137.10 |
| FCP (ms) | 420.00 | 268.00 | 256.00 |
| Recursos / duplicados | 10 / 0 | 11 / 0 | 16 / 0 |
| JS descargado en la ruta (bytes) | 107 245 | 116 638 | 150 183 |
| CSS descargado en la ruta (bytes) | 36 518 | 23 515 | 47 833 |
| Total decodificado (bytes) | 227 699 | 197 361 | 283 576 |
| Tiempo medio por recurso (ms) | 81.70 | 30.71 | 34.01 |

---

## 3. Re-renders en vistas principales (Preact `options.__r`)

| Escenario | Renders totales | Detalle principal |
|---|---:|---|
| LandingPage (mount + `j`, `j`, `x`) | 69 | `LandingPage: 1`, `InteractiveSandbox: 4`, `Badge: 26`, `TagChip: 12` |
| LoginPage (mount) | 12 | `LoginPage: 1`, `LoginForm: 1`, `AuthCard: 1`, `InputField: 2` |
| HomePage (mount + 5 tareas) | 83 | `HomePage: 2`, `TaskList: 3`, `TaskCard: 5`, `BaseModal: 5`, `ManageTagsModal: 2`, `ShortcutHelpModal: 2` |
| HomePage (interacción `j`, `j`, `Ctrl+K`, `Esc`) | 75 | `TaskCard: 10` (5 cards × 2 `j`), `Button: 31`, `Badge: 20`, `TagChip: 10`, `CommandPalette: 2` |
