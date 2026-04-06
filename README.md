# FameForge — Guía Completa de Despliegue

## Estructura
```
fameforge/
├── src/app/
│   ├── layout.jsx              ← Root layout (fuentes)
│   ├── page.jsx                ← Landing (/)
│   └── dashboard/
│       ├── layout.jsx
│       └── page.jsx            ← Dashboard (/dashboard)
├── fameforge_tracker.py        ← Tracker con UI propia
├── supabase-setup.sql          ← SQL para las tablas
├── package.json
└── next.config.js
```

## Rutas
| URL | Qué es |
|-----|--------|
| `/` | Landing + mercado + builds + precios |
| `/dashboard` | Login + dashboard de usuarios |

---

## PASO 1 — GitHub (5 min)
1. github.com → New repository → nombre: `fameforge`
2. Arrastra todos los archivos al repo → Commit

## PASO 2 — Vercel (3 min)
1. vercel.com → Add New Project → importa repo `fameforge`
2. Click Deploy → en 2 min tienes URL live

## PASO 3 — Dominio
1. Vercel → Settings → Domains → escribe tu dominio
2. Apunta los DNS en Namecheap

## PASO 4 — Supabase (10 min)
1. supabase.com → New project → gratis
2. Settings → API → copia URL y anon key
3. Edita `src/app/dashboard/page.jsx` líneas 8-9:
   ```js
   const SUPABASE_URL = "https://XXXX.supabase.co";
   const SUPABASE_KEY = "eyJxxx...";
   ```
4. SQL Editor → New Query → pega supabase-setup.sql → Run

## PASO 5 — Stripe (15 min)
1. dashboard.stripe.com → Products → Create product
   - Nombre: "FameForge Pro"
   - Precio: $2.00 / mes recurrente
2. Copia el Payment Link
3. Reemplaza `https://buy.stripe.com/TU_LINK_AQUI` en:
   - `src/app/page.jsx` (sección precios)
   - `src/app/dashboard/page.jsx` (ProGate y sidebar)
4. Para activar Pro tras pago: Stripe Webhooks → cuando
   `checkout.session.completed` → llamas a Supabase API:
   `UPDATE profiles SET is_pro=true WHERE stripe_id='cus_xxx'`

## PASO 6 — Tracker
Distribuye `fameforge_tracker.py` a tus usuarios Pro:
```bash
# Instalación (usuarios)
pip install colorama

# Uso
python fameforge_tracker.py --user TuNick

# Ver historial
python fameforge_tracker.py --history
```
El tracker muestra el logo FameForge en ASCII art con
animación de barra de progreso y stats en tiempo real.

---
## Planes
- **Gratis**: Mercado, builds, precios
- **Pro $2/mes**: Tracker + Guild + Sesiones + Favoritos

admin@fameforge.online
Powered by Umbryon Artificial Intelligence
