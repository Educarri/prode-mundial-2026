# 🚀 INICIO RÁPIDO - Mundial 2026 Fixture

## ⏱️ Tiempo total: 10 minutos

### Lo que obtendrás:
✅ Backend corriendo en `http://localhost:3000`  
✅ Frontend corriendo en `http://localhost:5173`  
✅ Base de datos con datos de prueba  
✅ Usuario de prueba para loguear  

---

## 📥 PASO 1: Preparar archivos (1 minuto)

### Descargar
Descarga todos los archivos de `/mnt/user-data/outputs/`

### Estructura final
```
mundial-2026-fixture/
├── server/
│   ├── src/
│   │   ├── index.ts
│   │   ├── middleware/
│   │   │   └── auth.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── matches.ts
│   │   │   ├── predictions.ts
│   │   │   └── scores.ts
│   │   └── seed.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── .env.example → .env (copiar y completar)
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── AuthPage.tsx
│   │   │   └── Dashboard.tsx
│   │   └── store/
│   │       └── authStore.ts
│   ├── .env.example → .env
│   └── package.json
│
└── [Documentación - copiar tal cual]
    ├── README.md
    ├── DEPLOYMENT_GUIDE.md
    ├── SECURITY_GUIDE.md
    └── ...
```

---

## 🗄️ PASO 2: Base de datos (1 minuto)

### Opción A: PostgreSQL local (si tienes instalado)
```bash
# Crear base de datos
createdb mundial2026

# Verificar conexión
psql mundial2026 -c "SELECT version();"
```

### Opción B: PostgreSQL en Docker (recomendado)
```bash
# Instalar Docker si no tienes
# https://docs.docker.com/get-docker/

# Correr PostgreSQL en Docker
docker run --name mundial-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=mundial2026 \
  -p 5432:5432 \
  -d postgres:15

# Verificar
docker ps
```

**Conexión**: `postgresql://postgres:password@localhost:5432/mundial2026`

---

## ⚙️ PASO 3: Backend (4 minutos)

### Abrir Terminal 1
```bash
cd server
```

### Instalar dependencias
```bash
npm install
```
⏳ Espera mientras descarga (~1-2 minutos)

### Configurar .env
```bash
cp .env.example .env
```

Editar `.env` con tu editor favorito:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/mundial2026"
JWT_SECRET="el-secre-puede-ser-cualquier-cosa-ahora"
JWT_EXPIRES_IN="24h"
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
PORT=3000
```

### Crear tablas en BD
```bash
npm run migrate:dev
```
✅ Presiona Enter para crear migración default

### Pueblar datos de prueba
```bash
npm run seed
```
✅ Deberías ver:
```
✓ Creado partido: Argentina vs Paraguay
✓ Creado partido: Brasil vs Colombia
...
✓ Usuario de prueba creado: test@example.com / Test1234
✅ Seeding completado!
```

### Iniciar servidor
```bash
npm run dev
```

✅ **Deberías ver**:
```
✓ Conexión a BD exitosa
🚀 Servidor corriendo en http://localhost:3000
📊 Ambiente: development
🔐 CORS origen: http://localhost:5173
```

**⚠️ DEJA ESTA TERMINAL ABIERTA**

---

## 💻 PASO 4: Frontend (3 minutos)

### Abrir Terminal 2
```bash
cd client
```

### Instalar dependencias
```bash
npm install
```
⏳ Espera mientras descarga (~1-2 minutos)

### Configurar .env (opcional)
```bash
cp .env.example .env
```

El archivo ya viene correcto (http://localhost:3000/api)

### Iniciar aplicación
```bash
npm run dev
```

✅ **Deberías ver**:
```
  VITE v5.0.8  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Press h for help
```

---

## ✅ PASO 5: Probar (2 minutos)

### 1️⃣ Abre el navegador
```
http://localhost:5173
```

Deberías ver la página de login/registro

### 2️⃣ Crear cuenta
Haz clic en "Registrarse" y completa:
- **Email**: `prueba@example.com`
- **Username**: `miusuario`
- **Password**: `Test1234` (mayúscula + número requerido)

Haz clic en "Registrarse"

### 3️⃣ ¡Listo!
Ahora deberías ver el dashboard con:
- Partidos de la fase de grupos
- Tu posición en el ranking
- Tus estadísticas (0 puntos inicialmente)
- Top 10 usuarios

### 4️⃣ Hacer una predicción
- Selecciona un partido
- Ingresa los goles que crees que hará cada equipo
- Haz clic en predecir
- Verás un evento de predicción guardada

### 5️⃣ Ver ranking
En la derecha hay un top 10 con otros usuarios (de prueba)

---

## 🎮 Actividades para Probar

```javascript
// 1. Hacer múltiples predicciones
// Selecciona fase "Grupos"
// Predice 3-5 partidos diferentes

// 2. Ver ranking actualizado
// Tu posición debería cambiar en el Top 10

// 3. Cambiar fase
// Haz clic en botones: Octavos, Cuartos, etc
// (Vacíos porque es seed básico)

// 4. Logout y login nuevamente
// Click en icono de usuario → Logout
// Login con tu email y contraseña
// Verifica que se mantienen tus predicciones
```

---

## 🐛 Si algo no funciona

### Error: "ECONNREFUSED" (BD no conecta)
```bash
# Verificar PostgreSQL local
sudo service postgresql status

# Si Docker:
docker ps
# Debería listar "mundial-db"

# Si no está:
docker run --name mundial-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=mundial2026 \
  -p 5432:5432 \
  -d postgres:15
```

### Error: "npm: command not found"
- Descargar Node.js: https://nodejs.org/ (v18+)
- Reiniciar terminal

### Error en BD: "relation does not exist"
```bash
cd server
npm run migrate:dev
npm run seed
```

### CORS bloqueado en consola
- Verificar que backend está corriendo en `http://localhost:3000`
- Verificar que frontend está en `http://localhost:5173`
- Reiniciar ambos servidores

### Token expirado al cambiar de pestaña
- Abre la consola: F12
- Limpia localStorage: Application → localStorage → Clear All
- Recarga la página

---

## 📊 Comandos Rápidos de Referencia

### Backend
```bash
cd server

# Desarrollo
npm run dev              # Servidor con hot-reload

# Base de datos
npm run migrate:dev      # Crear/actualizar tablas
npm run seed            # Pueblar datos
npm run studio          # Prisma GUI (http://localhost:5555)

# Producción
npm run build           # Compilar TypeScript
npm start               # Correr build

# Base de datos productivo
npm run migrate:prod    # Migraciones en prod
```

### Frontend
```bash
cd client

# Desarrollo
npm run dev             # Servidor con hot-reload

# Producción
npm run build           # Build optimizado
npm run preview         # Previsualizar build

# Calidad
npm run lint            # Revisar código
```

---

## 🎓 Estructura Rápida

### Backend (Express)
```
Usuarios registran → Login con JWT → Acceden a dashboard
                     ↓
            Pueden hacer predicciones
                     ↓
            Sistema calcula puntos automáticamente
                     ↓
            Ranking se actualiza en tiempo real
```

### Frontend (React)
```
App → Router → AuthPage o Dashboard
              ↓
         Zustand store (autenticación)
              ↓
         React Query (cacheo)
              ↓
         Axios + API REST
```

### Base de datos (PostgreSQL)
```
Usuario → Predicciones → Partidos → Scores/Ranking
```

---

## ✨ Próximas Cosas para Hacer

Después de que funcione localmente:

1. **Agregar más partidos**
   - Editar `/server/src/seed.ts`
   - Agregar más partidos (octavos, cuartos, etc)
   - Correr `npm run seed`

2. **Simular resultados**
   - Ir a Prisma Studio: `npm run studio`
   - Actualizar partidos con resultados
   - Ver cómo se actualizan puntos automáticamente

3. **Crear más usuarios**
   - Registrar varios usuarios
   - Hacer predicciones diferentes
   - Ver ranking cambiar

4. **Deploy a producción**
   - Leer `DEPLOYMENT_GUIDE.md`
   - Elegir Railway/Render/DigitalOcean
   - Deployar en 5 minutos

---

## 🔗 Enlaces Útiles

- **Documentación local**: Abre `README.md`
- **Guía de deploy**: Lee `DEPLOYMENT_GUIDE.md`
- **Seguridad**: Lee `SECURITY_GUIDE.md`
- **Arquitectura**: Lee `01_ARCHITECTURE_AND_SETUP.md`
- **Node.js docs**: https://nodejs.org/
- **PostgreSQL**: https://www.postgresql.org/

---

## ✅ Checklist de Finalización

- [ ] Node.js 18+ instalado
- [ ] PostgreSQL corriendo (local o Docker)
- [ ] Backend descargado e instalado
- [ ] .env configurado con DATABASE_URL
- [ ] Migraciones ejecutadas (`npm run migrate:dev`)
- [ ] Datos de prueba poblados (`npm run seed`)
- [ ] Backend corriendo en http://localhost:3000
- [ ] Frontend descargado e instalado
- [ ] Frontend corriendo en http://localhost:5173
- [ ] Página de login visible
- [ ] Cuenta creada exitosamente
- [ ] Dashboard visible con predicciones
- [ ] Primera predicción hecha
- [ ] Ranking visible

---

## 🎉 ¡LISTO!

Si llegaste aquí, tienes:
✅ Un fixture del Mundial 2026 funcional  
✅ Multi-usuario  
✅ Seguro  
✅ Escalable  
✅ Listo para producción  

**¡Ahora a competir!** 🏆

---

**¿Dudas?**
- Revisar documentación arriba
- Revisar logs en terminal
- Revisar console del navegador (F12)

**¿Quieres deployar?**
- Lee `DEPLOYMENT_GUIDE.md`
- Railway es la opción más rápida (5 minutos)
