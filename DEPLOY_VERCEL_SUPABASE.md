# 🚀 DEPLOY VERCEL + SUPABASE - Guía Completa

## 🎯 Resumen del Plan

```
Tu App:
├── Frontend (React) → VERCEL (gratis, auto-deploy desde GitHub)
├── Backend (Node.js) → VERCEL FUNCTIONS o tu servidor
└── Base de datos → SUPABASE (PostgreSQL gestionado)
```

---

## ✨ Por qué esta opción es EXCELENTE

| Característica | Vercel | Supabase |
|---|---|---|
| Precio | Gratis para empezar | Gratis para empezar |
| Setup | 5 minutos | 5 minutos |
| Auto-deploy | ✅ Desde GitHub | ✅ Desde GitHub |
| BD PostgreSQL | ❌ | ✅ Incluido |
| Escalabilidad | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Free tier | Muy generoso | Muy generoso |
| Performance | Excelente | Excelente |

---

## 📋 PLAN PASO A PASO

### PASO 1: Preparar repositorio GitHub
```bash
# Tu repo debe tener esta estructura:
mundo-2026-fixture/
├── server/          # Backend Node.js
├── client/          # Frontend React
└── .gitignore
```

### PASO 2: Deploy Supabase (BD + Auth)
1. Crear cuenta en supabase.com
2. Crear proyecto
3. Copiar connection string
4. Migrar Prisma schema
5. Actualizar .env

### PASO 3: Deploy Backend
Opción A: Vercel Functions (más simple)  
Opción B: Railway/Render (si quieres Node.js puro)

### PASO 4: Deploy Frontend  
1. Conectar GitHub a Vercel
2. Apuntar a repo
3. Configurar variables
4. ¡Deploy automático!

---

## 🔧 PASO A PASO DETALLADO

## PARTE 1: SUPABASE (Base de Datos)

### 1.1 Crear Cuenta Supabase

1. Ir a https://supabase.com
2. Clickear "Start your project"
3. Crear cuenta (GitHub es más fácil)
4. Crear organización

### 1.2 Crear Proyecto

1. Clickear "New Project"
2. Rellenar:
   - **Name**: `mundial-2026`
   - **Database Password**: Contraseña fuerte
   - **Region**: Seleccionar región más cercana (South America - São Paulo)
   - **Pricing Plan**: Gratuito (Free)

3. Esperar a que se cree (~1-2 minutos)

### 1.3 Obtener Connection String

1. Ir a "Settings" → "Database"
2. Copiar "URI" (bajo "Connection string")
3. Debería verse así:
```
postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres
```

4. **Guardar este valor** - lo necesitarás después

### 1.4 Migrar Base de Datos

En tu terminal local:

```bash
cd server

# Actualizar .env con Supabase connection string
cat > .env << EOF
DATABASE_URL="postgresql://postgres:TU_PASSWORD@db.XXXXX.supabase.co:5432/postgres"
JWT_SECRET="tu-super-secret-key"
JWT_EXPIRES_IN="24h"
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
EOF

# Ejecutar migraciones de Prisma
npm run migrate:prod

# Verificar que las tablas se crearon
# Puedes ir a Supabase UI → Editor SQL para verificar
```

✅ Ahora tu BD está en Supabase

---

## PARTE 2: VERCEL FUNCTIONS (Backend)

### 2.1 Preparar Backend para Vercel

El backend debe correr como **Vercel Functions** (serverless).

**Crear archivo: `server/vercel.json`**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/index.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/index.ts"
    }
  ],
  "env": {
    "DATABASE_URL": "@database_url",
    "JWT_SECRET": "@jwt_secret",
    "NODE_ENV": "production"
  }
}
```

**Actualizar package.json scripts:**
```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "migrate:prod": "prisma migrate deploy",
    "seed": "tsx src/seed.ts"
  }
}
```

### 2.2 Actualizar CORS para Vercel

En `server/src/index.ts`, cambiar:
```typescript
cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  // En vercel, será tu dominio Vercel del frontend
})
```

### 2.3 Pushear a GitHub

```bash
cd ..  # Ir a raíz del proyecto

# Si aún no está en Git
git init
git add .
git commit -m "Inicial: Prode Mundial 2026"

# Crear repo en GitHub (si no existe)
# Luego:
git remote add origin https://github.com/TU_USUARIO/mundial-2026-fixture.git
git branch -M main
git push -u origin main
```

### 2.4 Deploy Backend en Vercel

1. Ir a https://vercel.com
2. Crear cuenta (GitHub)
3. Clickear "Add New..." → "Project"
4. Seleccionar tu repo `mundial-2026-fixture`
5. Configurar:
   - **Framework**: Node.js
   - **Root Directory**: `server`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`

6. Agregar variables de entorno:
   ```
   DATABASE_URL = "postgresql://postgres:PASSWORD@db.XXXXX.supabase.co:5432/postgres"
   JWT_SECRET = "tu-super-secret-key-cambiar"
   CORS_ORIGIN = "https://tu-dominio-vercel.vercel.app"
   NODE_ENV = "production"
   ```

7. Clickear "Deploy"

✅ Tu backend estará en: `https://tu-proyecto.vercel.app`

---

## PARTE 3: VERCEL (Frontend)

### 3.1 Configurar Frontend

En `client/.env.production`:
```env
VITE_API_URL="https://tu-proyecto.vercel.app"
```

### 3.2 Deploy Frontend

1. Ir a Vercel dashboard
2. Clickear "Add New..." → "Project"
3. Seleccionar tu repo
4. Configurar:
   - **Framework**: Vite/React
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. Agregar variables:
   ```
   VITE_API_URL = "https://tu-proyecto.vercel.app"
   ```

6. Clickear "Deploy"

✅ Tu frontend estará en: `https://tu-frontend.vercel.app`

---

## 🔗 ARQUITECTURA FINAL

```
                    TU USUARIOS
                         ↓
            https://tu-frontend.vercel.app (React)
                         ↓
            https://tu-proyecto.vercel.app (API)
                         ↓
        Supabase PostgreSQL (db.XXXXX.supabase.co)
```

---

## 📱 FLUJO DE DEPLOY AUTOMÁTICO

Después de la primera vez, es **completamente automático**:

```
1. Haces push a GitHub
   git push origin main

2. Vercel detecta el push
   (automáticamente)

3. Vercel construye tu app
   - npm install
   - npm run build
   - npm start

4. Tu sitio se actualiza
   (en 2-3 minutos)

5. ¡Listo! 🎉
```

**No vuelves a hacer deploy manual nunca más.**

---

## 🧪 TESTING POST-DEPLOY

### Verificar Backend

```bash
# Obtener tu URL de Vercel
https://tu-proyecto.vercel.app/api/health

# Debería retornar:
{
  "status": "OK",
  "timestamp": "2026-05-18T..."
}
```

### Verificar Frontend

```bash
# Abre en el navegador
https://tu-frontend.vercel.app

# Debería ver:
- Página de login funcionando
- Poder registrarse
- API conecta correctamente
```

### Verificar BD

En Supabase dashboard:
1. Ir a "SQL Editor"
2. Ejecutar:
```sql
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM matches;
```

Deberías ver tu datos de seed.

---

## 💰 COSTOS

### Gratis (Free Tier)

**Vercel:**
- ✅ Deploy ilimitados
- ✅ 100GB de ancho de banda/mes
- ✅ Auto-scaling

**Supabase:**
- ✅ 500MB de BD
- ✅ 2GB de ancho de banda
- ✅ Auth incluido
- ✅ Backups automáticos

**Para 50-500 usuarios** → Completamente GRATIS

### Si escalas mucho

Pagarías máximo:
- Vercel: ~$20-50/mes
- Supabase: ~$25-100/mes
- **Total: ~$50-150/mes**

---

## ⚠️ PROBLEMAS COMUNES Y SOLUCIONES

### Error: "DATABASE_URL not found"
**Solución:**
1. Vercel → Settings → Environment Variables
2. Agregar `DATABASE_URL`
3. Redeploy

### Error: "CORS blocked"
**Solución:**
1. En `index.ts`, actualizar `CORS_ORIGIN`
2. Debe ser tu URL Vercel del frontend
3. Redeploy backend

### Error: "Connection timeout"
**Solución:**
1. Verificar que Supabase está activo
2. Verificar DATABASE_URL es correcto
3. Ejecutar migraciones: `npm run migrate:prod`

### Error: "Tables don't exist"
**Solución:**
```bash
cd server
npm run migrate:prod
npm run seed  # Opcional
```

---

## 🔄 WORKFLOW FINAL

### Para desarrollar localmente
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev

# Usar base de datos LOCAL (no Supabase aún)
```

### Para hacer deploy
```bash
# 1. Pushear código
git add .
git commit -m "Nueva feature"
git push origin main

# 2. Vercel automáticamente deploya
# (nada que hacer)

# 3. Ver deploy en https://vercel.com/dashboard
```

---

## 📊 CONFIGURACIÓN RECOMENDADA

### Desarrollo
```
DATABASE_URL = localhost:5432 (PostgreSQL local)
CORS_ORIGIN = http://localhost:5173
NODE_ENV = development
```

### Producción (Vercel)
```
DATABASE_URL = supabase.co (PostgreSQL Supabase)
CORS_ORIGIN = https://tu-frontend.vercel.app
NODE_ENV = production
```

---

## ✅ CHECKLIST DE DEPLOY

**Pre-requisitos:**
- [ ] Repo GitHub creado
- [ ] Node.js instalado
- [ ] Git instalado

**Supabase:**
- [ ] Cuenta Supabase creada
- [ ] Proyecto creado
- [ ] DATABASE_URL copiado
- [ ] Migraciones ejecutadas localmente
- [ ] Datos de seed poblados

**Vercel Backend:**
- [ ] Cuenta Vercel creada
- [ ] Repo conectado
- [ ] Root directory: `server`
- [ ] Variables de entorno configuradas
- [ ] Primer deploy completado

**Vercel Frontend:**
- [ ] Root directory: `client`
- [ ] VITE_API_URL apunta a backend Vercel
- [ ] Variables configuradas
- [ ] Primer deploy completado

**Testing:**
- [ ] Backend /api/health funciona
- [ ] Frontend carga en navegador
- [ ] Login funciona
- [ ] Predictions se guardan en BD

---

## 🎯 TIMELINE

```
Hora 0: Empezar
├─ 5 min: Crear Supabase
├─ 10 min: Migrar BD
├─ 10 min: Preparar repo GitHub
├─ 10 min: Deploy backend Vercel
├─ 5 min: Deploy frontend Vercel
└─ 5 min: Testing

Total: ~45 minutos
```

---

## 📚 PRÓXIMOS PASOS

1. **Crea cuenta Supabase** → supabase.com
2. **Crea proyecto** → Copia DATABASE_URL
3. **Pushea a GitHub** → git push origin main
4. **Conecta Vercel** → vercel.com → "Add Project"
5. **Agrega variables de entorno**
6. **¡Deploy!** 🎉

---

## 🆘 SOPORTE

Si tienes dudas:

**Supabase docs**: https://supabase.com/docs  
**Vercel docs**: https://vercel.com/docs  
**Prisma docs**: https://www.prisma.io/docs/  

**O pregúntame aquí y te ayudo** 🚀

---

¿Listo para hacer el deploy? ¿Empezamos con Supabase?
