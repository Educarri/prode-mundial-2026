# 💻 SETUP COMPLETO PARA WINDOWS

**Tiempo total: 45 minutos**

---

## 📋 PRE-REQUISITOS EN WINDOWS

### 1. Descargar Node.js

1. Ir a: https://nodejs.org/
2. Descargar **LTS** (versión recomendada)
3. Ejecutar instalador
4. Seguir los pasos (siguiente, siguiente, siguiente...)
5. Reiniciar la computadora

**Verificar instalación:**
```bash
node --version
npm --version
```

### 2. Descargar Git (Opcional pero recomendado)

1. Ir a: https://git-scm.com/
2. Descargar versión Windows
3. Ejecutar instalador
4. Siguiente, siguiente...

### 3. Descargar Docker Desktop (Recomendado para BD)

1. Ir a: https://www.docker.com/products/docker-desktop
2. Descargar versión Windows
3. Instalar
4. Reiniciar

**Alternativa sin Docker**: Instalar PostgreSQL localmente desde https://www.postgresql.org/download/windows/

---

## 📥 PASO 1: DESCARGAR TODOS LOS ARCHIVOS

### Opción A: Descargar como ZIP (Si tienes todo en un ZIP)

1. Descargar el ZIP con todos los archivos
2. Extraer en: `C:\Usuarios\[TuUsuario]\Proyectos\` (o donde prefieras)
3. Debería verse: `mundial-2026-fixture\`

### Opción B: Copiar manualmente los archivos

Si tienes los archivos en `/mnt/user-data/outputs/`, cópialos a tu computadora.

**Crear esta estructura:**

```
C:\Usuarios\[TuUsuario]\Proyectos\mundial-2026-fixture\
├── server\
│   ├── src\
│   │   ├── middleware\
│   │   ├── routes\
│   │   ├── index.ts
│   │   └── seed.ts
│   ├── prisma\
│   ├── package.json
│   └── .env.example
│
├── client\
│   ├── src\
│   │   ├── pages\
│   │   └── store\
│   ├── package.json
│   └── .env.example
│
└── [Documentación .md]
```

---

## 🗂️ PASO 2: CREAR ESTRUCTURA DE CARPETAS

Abre **Explorador de archivos** y crea las carpetas:

1. Crea carpeta: `mundial-2026-fixture`
2. Dentro, crea: `server` y `client`
3. En `server`, crea: `src` y `prisma`
4. En `src`, crea: `middleware` y `routes`
5. En `client`, crea: `src`
6. En `client/src`, crea: `pages` y `store`

**Resultado:**
```
C:\Usuarios\[TuUsuario]\Proyectos\mundial-2026-fixture\
├── server\
│   ├── src\
│   │   ├── middleware\
│   │   ├── routes\
│   ├── prisma\
├── client\
│   ├── src\
│   │   ├── pages\
│   │   ├── store\
```

---

## 📄 PASO 3: COPIAR ARCHIVOS DE CÓDIGO

Descarga todos estos archivos desde `/mnt/user-data/outputs/` y cópialos en las carpetas correspondientes:

### Backend (`server/`)

| Archivo a descargar | Copiar a |
|---|---|
| `server_package.json` | `server/package.json` |
| `server_prisma_schema.prisma` | `server/prisma/schema.prisma` |
| `server_.env.example` | `server/.env.example` |
| `server_src_index.ts` | `server/src/index.ts` |
| `server_src_middleware_auth.ts` | `server/src/middleware/auth.ts` |
| `server_src_routes_auth.ts` | `server/src/routes/auth.ts` |
| `server_src_routes_matches.ts` | `server/src/routes/matches.ts` |
| `server_src_routes_predictions.ts` | `server/src/routes/predictions.ts` |
| `server_src_routes_scores.ts` | `server/src/routes/scores.ts` |
| `server_src_seed.ts` | `server/src/seed.ts` |

### Frontend (`client/`)

| Archivo a descargar | Copiar a |
|---|---|
| `client_package.json` | `client/package.json` |
| `client_.env.example` | `client/.env.example` |
| `client_src_store_authStore.ts` | `client/src/store/authStore.ts` |
| `client_src_pages_AuthPage.tsx` | `client/src/pages/AuthPage.tsx` |
| `client_src_pages_Dashboard.tsx` | `client/src/pages/Dashboard.tsx` |

### Documentación

Copiar todos los archivos `.md` a la raíz (`mundial-2026-fixture/`)

---

## ⚙️ PASO 4: CREAR ARCHIVOS .ENV

### Para Backend

1. Abre `Notepad` (Editor de Notas)
2. Copia esto:

```
DATABASE_URL="postgresql://postgres:password@localhost:5432/mundial2026"
JWT_SECRET="tu-super-secret-key-cambiar-en-produccion"
JWT_EXPIRES_IN="24h"
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
PORT=3000
LOG_LEVEL="info"
```

3. Guarda como: `server\.env` (en la carpeta `server`)
4. Importante: Cambiar tipo a "Todos los archivos" para que no agregue `.txt`

### Para Frontend

1. Abre `Notepad` nuevamente
2. Copia esto:

```
VITE_API_URL="http://localhost:3000/api"
```

3. Guarda como: `client\.env` (en la carpeta `client`)

---

## 🗄️ PASO 5: CONFIGURAR BASE DE DATOS

### Opción A: Usar Docker (RECOMENDADO)

1. Abre Docker Desktop (debe estar corriendo)
2. Abre **PowerShell** (Click derecho en Windows → Windows PowerShell)
3. Ejecuta:

```powershell
docker run --name mundial-db `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=mundial2026 `
  -p 5432:5432 `
  -d postgres:15
```

Espera a que termine.

**Verificar que funciona:**
```powershell
docker ps
```

Debería listar `mundial-db` como activo.

### Opción B: Instalar PostgreSQL localmente

1. Descargar: https://www.postgresql.org/download/windows/
2. Instalar (siguiente, siguiente...)
3. Recordar la contraseña de `postgres`
4. Usar en DATABASE_URL

---

## 🚀 PASO 6: INSTALAR Y CONFIGURAR BACKEND

### Abrir PowerShell/CMD

1. Click derecho en la carpeta `mundial-2026-fixture`
2. Seleccionar "Abrir en Terminal"
3. O: tecla Windows + X → Windows PowerShell

### Instalar dependencias

```powershell
cd server
npm install
```

⏳ Espera 2-3 minutos

### Ejecutar migraciones

```powershell
npm run migrate:dev
```

Presiona Enter para crear migración default.

### Cargar datos de prueba

```powershell
npm run seed
```

Deberías ver:
```
✓ Creado partido: Argentina vs Paraguay
✓ Creado partido: Brasil vs Colombia
...
✓ Usuario de prueba creado: test@example.com / Test1234
✅ Seeding completado!
```

✅ Backend configurado

---

## 🏃 PASO 7: INICIAR BACKEND

En la misma PowerShell:

```powershell
npm run dev
```

Deberías ver:
```
✓ Conexión a BD exitosa
🚀 Servidor corriendo en http://localhost:3000
📊 Ambiente: development
🔐 CORS origen: http://localhost:5173
```

**⚠️ NO CIERRES esta ventana. Déjala corriendo.**

---

## 🚀 PASO 8: INSTALAR Y CONFIGURAR FRONTEND

### Abrir OTRA PowerShell

1. Click derecho en `mundial-2026-fixture`
2. Abrir nueva Terminal (o Ctrl+Shift+Esc → Aplicaciones → PowerShell)
3. Navega a la carpeta:

```powershell
cd C:\Usuarios\[TuUsuario]\Proyectos\mundial-2026-fixture
```

### Instalar dependencias

```powershell
cd client
npm install
```

⏳ Espera 2-3 minutos

✅ Frontend configurado

---

## 🏃 PASO 9: INICIAR FRONTEND

En esta segunda PowerShell:

```powershell
npm run dev
```

Deberías ver:
```
VITE v5.0.8  ready in 234 ms

➜  Local:   http://localhost:5173/
➜  Press h for help
```

---

## 🌐 PASO 10: ABRIR EN EL NAVEGADOR

1. Abre Chrome, Firefox, Edge o tu navegador preferido
2. Ve a: **http://localhost:5173**
3. Deberías ver la página de **Login/Registro**

✅ **¡LA APP ESTÁ FUNCIONANDO!**

---

## 🧪 PASO 11: PROBAR LA APP

### Crear una cuenta

1. Click en "Registrarse"
2. Completa:
   - Email: `test@ejemplo.com`
   - Username: `mi_usuario`
   - Password: `Test1234` (mayúscula + número)
3. Click en "Registrarse"

### Ver el Dashboard

Deberías ver:
- Tu nombre de usuario arriba
- 4 tarjetas de estadísticas (0 puntos)
- Lista de partidos
- Top 10 ranking

### Hacer una predicción

1. Haz clic en un partido
2. Ingresa predicción (ej: 2-1)
3. Haz clic en "Predecir"
4. Veras confirmación

### Probar logout/login

1. Click en tu usuario → Logout
2. Login nuevamente con tu email y password
3. Deberías ver tu predicción guardada

✅ **¡FUNCIONA PERFECTAMENTE!**

---

## 🐛 TROUBLESHOOTING EN WINDOWS

### ❌ Error: "npm: command not found"

**Solución:**
1. Descargar Node.js: https://nodejs.org/
2. Instalar
3. Reiniciar la computadora
4. Abrir nueva PowerShell
5. Verificar: `node --version`

### ❌ Error: "ECONNREFUSED" (BD no conecta)

**Si usas Docker:**
```powershell
# Verificar que Docker está corriendo
docker ps

# Si no está corriendo, iniciar:
docker start mundial-db
```

**Si usas PostgreSQL local:**
```powershell
# En Windows, PostgreSQL debería estar como servicio
# Si no funciona, reinstalar desde:
# https://www.postgresql.org/download/windows/
```

### ❌ Error: "Port 3000 already in use"

**Solución:**
1. Cambiar PORT en `server\.env` a `3001`
2. Reiniciar servidor

O matar el proceso:
```powershell
# En Windows (PowerShell como Admin)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force
```

### ❌ Error: CORS bloqueado

**Solución:**
1. Verificar que backend corre en `http://localhost:3000`
2. Verificar que frontend corre en `http://localhost:5173`
3. Verificar archivos `.env` correctos
4. Reiniciar ambos servidores

### ❌ Error: "relation 'users' does not exist"

**Solución:**
```powershell
cd server
npm run migrate:dev
npm run seed
```

### ❌ Error: "Tables don't exist"

**Solución:**
```powershell
cd server
npm run migrate:dev
```

---

## 📊 VERIFICACIÓN FINAL

Abre PowerShell y verifica:

```powershell
# Backend corriendo en puerto 3000
netstat -ano | findstr :3000
# Debería mostrar: LISTENING

# Frontend corriendo en puerto 5173
netstat -ano | findstr :5173
# Debería mostrar: LISTENING

# Base de datos accesible
psql -h localhost -U postgres -d mundial2026 -c "SELECT COUNT(*) FROM users;"
# Debería mostrar: count = 1 (el usuario de seed)
```

---

## 📁 ESTRUCTURA FINAL EN WINDOWS

```
C:\Usuarios\[TuUsuario]\Proyectos\mundial-2026-fixture\
│
├── server\
│   ├── src\
│   │   ├── middleware\
│   │   │   └── auth.ts
│   │   ├── routes\
│   │   │   ├── auth.ts
│   │   │   ├── matches.ts
│   │   │   ├── predictions.ts
│   │   │   └── scores.ts
│   │   ├── index.ts
│   │   └── seed.ts
│   ├── prisma\
│   │   └── schema.prisma
│   ├── node_modules\ (creado por npm install)
│   ├── .env (CREADO POR TI)
│   ├── .env.example
│   └── package.json
│
├── client\
│   ├── src\
│   │   ├── pages\
│   │   │   ├── AuthPage.tsx
│   │   │   └── Dashboard.tsx
│   │   └── store\
│   │       └── authStore.ts
│   ├── node_modules\ (creado por npm install)
│   ├── .env (CREADO POR TI)
│   ├── .env.example
│   └── package.json
│
├── README.md
├── SETUP_LOCAL_COMPLETO.md
├── DEPLOYMENT_GUIDE.md
├── SECURITY_GUIDE.md
└── ... otros .md
```

---

## ✅ CHECKLIST COMPLETO

**Instalación:**
- [ ] Node.js instalado
- [ ] Docker instalado (o PostgreSQL)
- [ ] Git instalado (opcional)

**Descarga de archivos:**
- [ ] Carpetas creadas (server/, client/)
- [ ] Archivos de código descargados
- [ ] Archivos .md descargados

**Configuración:**
- [ ] `server\.env` creado
- [ ] `client\.env` creado
- [ ] Base de datos creada (Docker o PostgreSQL)

**Backend:**
- [ ] `npm install` ejecutado
- [ ] Migraciones corridas
- [ ] Seed data cargado
- [ ] Servidor corriendo en 3000

**Frontend:**
- [ ] `npm install` ejecutado
- [ ] Servidor corriendo en 5173

**Testing:**
- [ ] http://localhost:5173 carga
- [ ] Puedo registrarme
- [ ] Veo dashboard
- [ ] Puedo hacer predicciones
- [ ] Logout/login funciona

---

## 🎯 PRÓXIMOS PASOS

Una vez que TODO funciona:

1. **Crea varias cuentas de prueba**
   - test1@example.com
   - test2@example.com
   - test3@example.com

2. **Haz muchas predicciones**
   - Verifica que el ranking funciona
   - Verifica que los puntos se guardan

3. **Invita a probar**
   - Amigos/familia
   - Dale el URL: http://localhost:5173
   - (Solo funciona en tu red local por ahora)

4. **Cuando escale a 500+ usuarios**
   - Sube a Vercel + Supabase
   - (Ver: DEPLOY_VERCEL_SUPABASE.md)

---

## 📞 AYUDA RÁPIDA

**Si algo no funciona:**

1. **Revisar PowerShell**
   - Ahí aparecen los errores
   - Lee el mensaje completo

2. **Revisar navegador (F12)**
   - Click derecho → Inspeccionar
   - Tab: Console
   - Busca mensajes en rojo

3. **Revisar archivos .env**
   - Deben existir en server/ y client/
   - Deben tener valores correctos

4. **Reiniciar todo**
   - Cierra las 2 PowerShell
   - Abre nuevas
   - Vuelve a `npm run dev`

---

## 🎉 ¡LISTO!

Si llegaste aquí, tienes el **Prode del Mundial 2026 completamente funcionando en Windows**.

**Ahora puedes:**
- ✅ Probar la app
- ✅ Hacer cambios en el código (se actualizan automáticamente)
- ✅ Invitar gente a probar localmente
- ✅ Prepararse para deploy a Vercel

---

**¿Necesitas ayuda con algo específico?** Pregunta sin dudas 🚀
