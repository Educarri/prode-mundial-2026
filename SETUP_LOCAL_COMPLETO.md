# 💻 GUÍA COMPLETA - DESCARGAR Y PROBAR EN LOCAL

**Tiempo total: 30-45 minutos**

---

## 📋 PRE-REQUISITOS (Verificar primero)

Abre tu terminal y ejecuta estos comandos para verificar que tienes todo:

### 1. Node.js 18+
```bash
node --version
# Debería mostrar: v18.0.0 o mayor
# Si no tienes: descargar desde https://nodejs.org/
```

### 2. npm
```bash
npm --version
# Debería mostrar versión (viene con Node.js)
```

### 3. Git
```bash
git --version
# Debería mostrar: git version X.X.X
# Si no tienes: descargar desde https://git-scm.com/
```

### 4. PostgreSQL (Local)
```bash
psql --version
# Si no tienes, opciones:
# - Windows/Mac: descargar desde https://www.postgresql.org/download/
# - O usar Docker (más fácil, ver "Opción B" abajo)
```

---

## 🐳 OPCIÓN A: PostgreSQL Local (Tradicional)

Si ya tienes PostgreSQL instalado, salta a "PASO 1".

Si no lo tienes, puedes:
1. Descargar: https://www.postgresql.org/download/
2. Instalar (ver instrucciones según tu SO)
3. Crear usuario `postgres` (viene por defecto)

---

## 🐳 OPCIÓN B: PostgreSQL con Docker (RECOMENDADO - Más fácil)

### Instalar Docker
1. Descargar: https://www.docker.com/products/docker-desktop
2. Instalar
3. Abrir la app (quedará corriendo en background)

### Verificar Docker
```bash
docker --version
# Debería mostrar: Docker version X.X.X
```

### Crear PostgreSQL en Docker
```bash
# Ejecutar este comando UNA SOLA VEZ
docker run --name mundial-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=mundial2026 \
  -p 5432:5432 \
  -d postgres:15

# Verificar que está corriendo
docker ps
# Debería listar "mundial-db" como activo
```

✅ Listo, tienes PostgreSQL corriendo en Docker sin instalar nada localmente.

---

## 🚀 PASO 1: DESCARGAR LOS ARCHIVOS

### Opción 1A: Si tienes los archivos como ZIP

```bash
# 1. Descargar el ZIP con los archivos
# 2. Extraer en una carpeta, ej: ~/Proyectos/

# 3. Abrir terminal en esa carpeta
cd ~/Proyectos/mundial-2026-fixture

# 4. Verificar estructura
ls -la
# Debería mostrar: server/ client/ README.md etc
```

### Opción 1B: Si lo clonaste de GitHub

```bash
# Si ya clonaste:
cd mundial-2026-fixture

# Si aún no clonaste, hacerlo ahora:
git clone https://github.com/TU_USUARIO/mundial-2026-fixture.git
cd mundial-2026-fixture
```

---

## 🔧 PASO 2: CONFIGURAR BACKEND

Abre **Terminal 1** para el backend:

```bash
# Entrar a carpeta del servidor
cd server

# Instalar todas las dependencias
npm install
# ⏳ Espera 2-3 minutos mientras descarga packages
```

### Crear archivo .env

Copia y pega lo siguiente en una terminal:

```bash
# Desde dentro de la carpeta /server
cat > .env << 'EOF'
DATABASE_URL="postgresql://postgres:password@localhost:5432/mundial2026"
JWT_SECRET="tu-super-secret-key-cambiar-cuando-sea-produccion"
JWT_EXPIRES_IN="24h"
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
PORT=3000
LOG_LEVEL="info"
EOF
```

✅ Se creó el archivo `.env` automáticamente

### Crear Base de Datos

```bash
# Si usas PostgreSQL local
createdb mundial2026

# Si usas Docker (ya está creada automáticamente)
# No necesitas hacer nada
```

### Ejecutar Migraciones

```bash
# Desde /server
npm run migrate:dev

# Debería mostrar:
# ✔ Success! Prisma Migrate created a new migration.
# ✔ Migrations applied successfully
```

### Cargar Datos de Prueba

```bash
# Desde /server
npm run seed

# Debería mostrar:
# ✓ Creado partido: Argentina vs Paraguay
# ✓ Creado partido: Brasil vs Colombia
# ...
# ✓ Usuario de prueba creado: test@example.com / Test1234
# ✅ Seeding completado!
```

✅ Listo, backend configurado

---

## 🚀 PASO 3: INICIAR BACKEND

**MANTÉN Terminal 1 abierta y ejecuta:**

```bash
# Desde /server
npm run dev

# Debería mostrar:
# ✓ Conexión a BD exitosa
# 🚀 Servidor corriendo en http://localhost:3000
# 📊 Ambiente: development
# 🔐 CORS origen: http://localhost:5173
```

**⚠️ IMPORTANTE: NO CIERRES ESTA TERMINAL**

Deja el servidor corriendo. Abre una **Terminal 2** para el frontend.

---

## 💻 PASO 4: CONFIGURAR FRONTEND

Abre **Terminal 2** (la primera sigue corriendo):

```bash
# Entrar a carpeta del cliente (desde raíz del proyecto)
cd client

# Instalar dependencias
npm install
# ⏳ Espera 2-3 minutos
```

### Crear archivo .env

```bash
# Desde /client
cat > .env << 'EOF'
VITE_API_URL="http://localhost:3000/api"
EOF
```

✅ Frontend configurado

---

## 🚀 PASO 5: INICIAR FRONTEND

**En Terminal 2:**

```bash
# Desde /client
npm run dev

# Debería mostrar:
# VITE v5.0.8  ready in 234 ms
# 
# ➜  Local:   http://localhost:5173/
# ➜  Press h for help
```

✅ Listo, frontend corriendo

---

## 🎮 PASO 6: ABRIR EN EL NAVEGADOR

1. Abre tu navegador web (Chrome, Firefox, Safari, Edge, etc)
2. Ve a: **http://localhost:5173**
3. Deberías ver la página de **Login/Registro**

---

## 🧪 PASO 7: PROBAR LA APP

### 7.1 Crear una Cuenta

Haz clic en "Registrarse" y completa:

```
Email: prueba@example.com
Username: miusuario
Password: Test1234
```

**Importante:**
- Email: debe ser válido (puedes usar cualquiera)
- Username: 3-20 caracteres
- Password: mínimo 8 caracteres, mayúscula + número

Haz clic en "Registrarse"

### 7.2 Ver el Dashboard

Si todo funciona, verás:
- Tu username arriba a la derecha
- 4 tarjetas de estadísticas (0 puntos al inicio)
- Lista de partidos en la fase de Grupos
- Top 10 ranking a la derecha

### 7.3 Hacer una Predicción

1. Selecciona un partido (ej: "Argentina vs Paraguay")
2. Ingresa tus predicciones:
   - Goles Argentina: 2
   - Goles Paraguay: 1
3. Haz clic en "Predecir"
4. Deberías ver un aviso de éxito

### 7.4 Ver el Ranking

En la barra lateral derecha "Top 10 Ranking":
- Deberías verte en la posición #1
- Con 0 puntos (porque los partidos aún no se jugaron)

### 7.5 Cambiar de Fase

Haz clic en los botones: "Grupos", "Octavos", "Cuartos", etc.
- Grupos: tiene partidos (porque cargamos datos)
- Otros: vacíos (es normal)

### 7.6 Logout y Login

1. Haz clic en tu username → "Logout"
2. Deberías volver a la página de login
3. Ingresa nuevamente:
   - Email: prueba@example.com
   - Password: Test1234
4. Deberías volver al dashboard con tus predicciones intactas

✅ **Si todo funciona, ¡FELICIDADES!** La app está 100% operativa

---

## 🧪 PRUEBAS ADICIONALES (Opcional)

### Crear Otro Usuario

1. Logout
2. Registrate con otro email (ej: otro@example.com)
3. Haz predicciones diferentes
4. Verás que el ranking cambia (Top 2 ahora)

### Ver Cambios en Tiempo Real

1. Abre dos navegadores (o dos pestañas)
2. Registra con email1 en uno
3. Registra con email2 en otro
4. Haz predicciones en ambos
5. El ranking debería actualizarse en ambas pestañas

### Probar la Base de Datos

Instala **Prisma Studio** (UI visual de BD):

```bash
# En Terminal 3, desde /server
npm run studio

# Debería abrir: http://localhost:5555
# Aquí puedes ver todas las tablas y datos
```

---

## 🐛 TROUBLESHOOTING

### ❌ Error: "ECONNREFUSED" al iniciar backend

**Problema**: No puede conectar a base de datos

**Soluciones**:

```bash
# Si usas PostgreSQL local
sudo service postgresql start  # Linux
brew services start postgresql  # Mac

# Si usas Docker
docker start mundial-db

# Verificar que está corriendo
docker ps
```

### ❌ Error: "Port 3000 already in use"

**Problema**: Puerto ocupado

**Soluciones**:
```bash
# Cambiar puerto en .env
PORT=3001

# O matar proceso que usa 3000
lsof -i :3000
kill -9 <PID>
```

### ❌ Error: "relation 'users' does not exist"

**Problema**: Migraciones no ejecutadas

**Soluciones**:
```bash
cd server
npm run migrate:dev
npm run seed
```

### ❌ Error: "JWT malformed" en frontend

**Problema**: Token corrupto

**Soluciones**:
1. F12 en navegador
2. Application → Storage → localStorage
3. Borrar todo
4. Recargar página
5. Login nuevamente

### ❌ Error: "npm: command not found"

**Problema**: Node.js no instalado

**Soluciones**:
1. Descargar Node.js: https://nodejs.org/
2. Instalar
3. Reiniciar terminal
4. Verificar: `node --version`

### ❌ Error: CORS bloqueado en consola

**Problema**: Frontend y backend no conectan bien

**Soluciones**:
1. Verificar que backend corre en `http://localhost:3000`
2. Verificar que frontend corre en `http://localhost:5173`
3. Verificar `.env` en `/client`:
   ```
   VITE_API_URL="http://localhost:3000/api"
   ```
4. Reiniciar ambos servidores

---

## 📱 WORKFLOW RECOMENDADO

### Para desarrollar:

**Terminal 1** - Backend:
```bash
cd server
npm run dev
# Deja corriendo siempre
```

**Terminal 2** - Frontend:
```bash
cd client
npm run dev
# Deja corriendo siempre
```

**Terminal 3** (Opcional) - Base de datos visual:
```bash
cd server
npm run studio
# http://localhost:5555
```

**Navegador**:
- Abre: http://localhost:5173
- Haz cambios en el código
- Frontend se recarga automáticamente (hot-reload)
- Backend también se recarga (hot-reload)

### Cambios en el código

El hot-reload funciona automáticamente:
- Editas un archivo React → se recarga en el navegador
- Editas una ruta Express → se reinicia el servidor
- NO necesitas reiniciar nada manualmente

---

## 📊 ESTRUCTURA DE CARPETAS

Debería verse así:

```
mundial-2026-fixture/
├── server/
│   ├── src/
│   │   ├── index.ts              ← Servidor principal
│   │   ├── middleware/
│   │   │   └── auth.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── matches.ts
│   │   │   ├── predictions.ts
│   │   │   └── scores.ts
│   │   └── seed.ts
│   ├── prisma/
│   │   └── schema.prisma         ← Definición de BD
│   ├── .env                      ← Crear este archivo
│   ├── .env.example
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── AuthPage.tsx
│   │   │   └── Dashboard.tsx
│   │   ├── store/
│   │   │   └── authStore.ts
│   │   └── App.tsx
│   ├── .env                      ← Crear este archivo
│   ├── .env.example
│   └── package.json
│
├── README.md
├── INICIO_RAPIDO.md
├── DEPLOYMENT_GUIDE.md
├── SECURITY_GUIDE.md
└── ... (otras guías)
```

---

## ✅ CHECKLIST DE SETUP COMPLETO

- [ ] Node.js 18+ instalado
- [ ] npm instalado
- [ ] Git instalado
- [ ] PostgreSQL instalado O Docker corriendo
- [ ] Archivos descargados/clonados
- [ ] Terminal 1: Backend
  - [ ] `cd server`
  - [ ] `npm install`
  - [ ] Crear archivo `.env`
  - [ ] `createdb mundial2026` (si es PostgreSQL local)
  - [ ] `npm run migrate:dev`
  - [ ] `npm run seed`
  - [ ] `npm run dev` (dejando corriendo)
- [ ] Terminal 2: Frontend
  - [ ] `cd client`
  - [ ] `npm install`
  - [ ] Crear archivo `.env`
  - [ ] `npm run dev` (dejando corriendo)
- [ ] Navegador: http://localhost:5173
  - [ ] Se carga la página de login
  - [ ] Puedo registrarme
  - [ ] Puedo ver dashboard
  - [ ] Puedo hacer predicciones
  - [ ] El ranking funciona
  - [ ] Puedo logout y login

---

## 🎯 PRÓXIMOS PASOS

Una vez que TODO funciona localmente:

1. **Prueba por 1-2 semanas**
   - Crea varias cuentas
   - Haz muchas predicciones
   - Verifica ranking
   - Busca bugs

2. **Cuando estés seguro**
   - Sube a GitHub (si aún no)
   - Deploy a Vercel + Supabase
   - (Ver guía: `DEPLOY_VERCEL_SUPABASE.md`)

3. **Invita usuarios**
   - Amigos/familia
   - Redes sociales
   - Comunidades de fútbol

4. **Cuando escale a 500+ usuarios**
   - Agrega monetización (contribución voluntaria)
   - Implementa Stripe/MercadoPago
   - Lanza premios

---

## 📞 AYUDA

Si algo no funciona:

1. **Revisar logs en terminal**
   - Ahí aparecen los errores
   - Lee el mensaje completo

2. **Revisar console del navegador**
   - F12 → Console
   - Busca mensajes de error en rojo

3. **Verificar archivos .env**
   - Deben existir en /server y /client
   - Deben tener valores correctos

4. **Reiniciar todo**
   - Cierra Terminal 1 y 2
   - Vuelve a empezar desde "PASO 3"

---

## 🎉 ¡LISTO!

Si llegaste aquí, tienes un **Prode del Mundial 2026 completamente funcional en tu computadora**.

Ahora puedes:
- ✅ Probar la app
- ✅ Hacer cambios en el código
- ✅ Invitar gente a probar
- ✅ Cuando escale, deploy a Vercel

**¡A disfrutar!** 🏆
