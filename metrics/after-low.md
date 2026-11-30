# Métricas de rendimiento — DESPUÉS (Fase Bajo)

- **Cambios aplicados:** Hallazgos de impacto bajo `#14`–`#19` sobre `012efc0`
- **Fecha:** 2026-11-30
- **Entorno:** Idéntico a `metrics/before-low.md` — Linux, Node/pnpm + Vite 8.3.8 (`pnpm build` + `vite preview`), `playwright-cli` (`-s=bench`, mediana de 3 sesiones aisladas por ruta) y Vitest (`options.__r` de Preact).

## Método exacto

Idéntico a `metrics/before-low.md`:
1. `cd frontend && pnpm build` + bytes crudos y `gzip` sobre `frontend/dist/assets/*.{js,css}`.
2. `/tmp/opencode/bench-pwcli.sh /tmp/opencode/pwcli-after-low.json` (`playwright-cli` sobre `vite preview`).
3. `RENDER_OUT=/tmp/opencode/render-after-low.json pnpm exec vitest run --config /tmp/opencode/vitest.bench.config.ts`.

---

## 1. Tamaño del bundle

| Asset | Crudo (bytes) | Gzip (bytes) |
|---|---:|---:|
| **`index-CJZVr4b5.js` (bundle principal)** | **75 061** | **25 908** |
| **`index-CrsRIAan.css` (CSS principal)** | **22 400** | **4 577** |
| **`HomePage-DxfCaIHR.js`** | **18 707** | **6 397** |
| **`HomePage-CXTCtj0e.css`** | **12 140** | **2 573** |
| `schemas-CD92Ne6T.js` (lazy: Login/Register y TaskPopoutModal) | 22 388 | 7 124 |
| `LandingPage-B0AM-P8w.js` | 16 885 | 5 187 |
| `LandingPage-BH_nWjQx.css` | 14 118 | 2 644 |
| `jsxRuntime-uli03iny.js` | 14 926 | 6 135 |
| `TaskPopoutModal-Dew5rqVc.js` / `.css` (lazy) | 4 648 / 1 411 | 1 980 / 557 |
| `ManageTagsModal-BRPqnF6c.js` / `.css` (lazy) | 4 477 / 1 851 | 1 849 / 579 |
| `TrashModal-DS5IWSdm.js` / `.css` (lazy) | 4 250 / 1 792 | 1 728 / 603 |
| `TaskDetailModal-BVqa_zKK.js` / `.css` (lazy) | 2 818 / 2 317 | 1 090 / 723 |
| `ShortcutHelpModal-Dh_pmLvy.js` / `.css` (lazy) | 2 696 / 3 426 | 1 131 / 915 |
| `SubtaskList-DysB8YIR.js` / `.css` (lazy) | 2 224 / 2 502 | 1 069 / 788 |
| `PasswordInput-DOIrfJ11.js` / `.css` | 2 364 / 1 115 | 1 103 / 487 |
| `RegisterPage-BK2Pq2zL.js` | 2 125 | 1 092 |
| `LoginPage-C5NanTaF.js` | 1 484 | 837 |
| `NotFoundPage-DwNfl_rZ.js` / `.css` | 945 / 2 974 | 442 / 980 |
| `hooks-C_MBKpoC.js` | 105 | 117 |

---

## 2. Velocidad y red con `playwright-cli` (mediana de 3 sesiones en frío)

| Métrica | Landing (`/`) | Login (`/login`) | HomePage (`/tasks`) |
|---|---:|---:|---:|
| DOMContentLoaded (ms) | 101.70 | 98.00 | 78.10 |
| Load event (ms) | 117.50 | 116.80 | 121.50 |
| FCP (ms) | 408.00 | 260.00 | 248.00 |
| Recursos / duplicados | 10 / 0 | 11 / 0 | 15 / 0 |
| JS descargado en la ruta (bytes) | 106 977 | 116 328 | 108 799 |
| CSS descargado en la ruta (bytes) | 36 518 | 23 515 | 34 540 |
| Total decodificado (bytes) | 227 431 | 197 051 | 228 899 |
| Tiempo medio por recurso (ms) | 73.91 | 31.23 | 33.47 |

---

## 3. Re-renders en vistas principales (Preact `options.__r`)

| Escenario | Renders totales | Detalle principal |
|---|---:|---|
| LandingPage (mount + `j`, `j`, `x`) | 69 | `LandingPage: 1`, `InteractiveSandbox: 4`, `Badge: 26`, `TagChip: 12` |
| LoginPage (mount) | 12 | `LoginPage: 1`, `LoginForm: 1`, `AuthCard: 1`, `InputField: 2` |
| HomePage (mount + 5 tareas) | 70 | `HomePage: 2`, `TaskList: 3`, `TaskCard: 5`, `ErrorBoundary: 2` (0 modales cerrados montados) |
| HomePage (interacción `j`, `j`, `Ctrl+K`, `Esc`) | 33 | `TaskCard: 4` (2 cards × 2 `j`), `Button: 13`, `Badge: 8`, `TagChip: 4`, `CommandPalette: 2` |
