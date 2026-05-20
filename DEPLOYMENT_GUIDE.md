# 🚀 Guía de Despliegue - Mundial 2026 Fixture

## ✅ Pre-requisitos

### Local Development
```bash
# Node.js 18+ y npm/yarn
node --version  # v18.0.0 o mayor

# PostgreSQL 13+
psql --version

# Git
git --version
```

### En Producción
- Servidor VPS o PaaS (Railway, Render, AWS, DigitalOcean)
- Base de datos PostgreSQL gestionada
- Dominio personalizado
- SSL/TLS certificate

---

## 🏃 Quick Start (Local)

### 1. Clonar el proyecto
```bash
git clone <tu-repo-url>
cd mundial-2026-fixture
```

### 2. Setup Backend

```bash
# Entrar a carpeta servidor
cd server

# Instalar dependencias
npm install

# Crear archivo .env (copiar de .env.example)
cp .env.example .env

# Editar .env con tus valores
# - DATABASE_URL: tu conexión PostgreSQL
# - JWT_SECRET: algo seguro (openssl rand -base64 32)

# Ejecutar migraciones
npm run migrate:dev

# Poblar datos iniciales (partidos)
npm run seed

# Iniciar servidor de desarrollo
npm run dev

# El servidor estará en: http://localhost:3000
# API documentada en: http://localhost:3000/api/health
```

### 3. Setup Frontend

```bash
# En otra terminal, entrar a carpeta cliente
cd client

# Instalar dependencias
npm install

# Crear archivo .env
cp .env.example .env

# Editar si es necesario (por defecto usa localhost:3000)

# Iniciar dev server
npm run dev

# Accede a: http://localhost:5173
```

### 4. Probar la App

1. Abre http://localhost:5173
2. Haz clic en "Registrarse"
3. Completa el formulario:
   - Email: `tu@email.com`
   - Username: `tu_usuario`
   - Password: `MiPassword123` (mayús + número requerido)
4. ¡Listo! Ahora puedes hacer predicciones

---

## 🌐 Deploy en Producción

### Opción 1: Railway.app (Recomendado para iniciarse)

**Ventajas:**
- ✅ PostgreSQL incluido
- ✅ Muy fácil de deployar
- ✅ Free tier generoso
- ✅ Auto-deploy desde GitHub

**Pasos:**

1. **Crear cuenta en railway.app**

2. **Conectar GitHub**
   - Login en https://railway.app
   - Click "New Project"
   - Selecciona tu repositorio
   - Railway detecta Node.js automáticamente

3. **Configurar variables de entorno**
   ```
   En Railway UI → Variables
   
   DATABASE_URL=postgresql://...  (auto-generada por Railway DB)
   JWT_SECRET=openssl-rand-base64-32
   CORS_ORIGIN=https://tu-dominio.com
   NODE_ENV=production
   ```

4. **Deploy automático**
   - Railway auto-deploya cada push a main
   - URL asignada: `https://xxxxx.railway.app`

5. **Obtener dominio personalizado**
   - Railway → Domains → Add custom domain
   - Apunta tu DNS al CNAME de Railway

---

### Opción 2: Vercel (Frontend) + Render.com (Backend)

**Frontend: Vercel**

```bash
# Instalar Vercel CLI
npm i -g vercel

# Desde carpeta cliente
cd client
vercel

# Responde las preguntas y listo
# URL: https://tu-proyecto.vercel.app
```

**Backend: Render.com**

1. Crear cuenta en render.com
2. Click "New +" → "Web Service"
3. Conectar GitHub
4. Configurar:
   - **Build command**: `npm run build`
   - **Start command**: `npm start`
   - **Environment variables**: igual que arriba
5. Click Deploy

**Actualizar CORS_ORIGIN en Render:**
```
CORS_ORIGIN=https://tu-proyecto.vercel.app
```

**Actualizar API URL en Vercel:**
```
VITE_API_URL=https://tu-backend-render.onrender.com
```

---

### Opción 3: DigitalOcean App Platform

1. Fork el repo a tu GitHub
2. DigitalOcean → "Create" → "App"
3. Conectar GitHub
4. Auto-detecta Node.js
5. Agregar PostgreSQL managed database
6. Configurar variables de entorno
7. Deploy

---

## 🔧 Comandos Útiles

### Backend
```bash
cd server

# Development
npm run dev

# Build
npm run build

# Production
npm start

# Database
npm run migrate:dev      # Crear/actualizar migrations
npm run migrate:prod     # Aplicar migrations en prod
npm run studio           # Prisma Studio (UI de DB)
npm run seed             # Poblar datos iniciales

# Tests (cuando agregues tests)
npm test
```

### Frontend
```bash
cd client

# Development
npm run dev

# Build para producción
npm run build

# Preview build local
npm run preview

# Linting
npm run lint
```

---

## 🐛 Troubleshooting

### Error: "ECONNREFUSED" - No conecta a BD
```bash
# Verificar que PostgreSQL está corriendo
sudo service postgresql status

# Si no está:
sudo service postgresql start

# Verificar DATABASE_URL es correcta
echo $DATABASE_URL

# Crear BD si no existe
createdb mundial2026
```

### Error: "JWT malformed"
- Limpiar localStorage en el navegador: F12 → Application → localStorage → Clear All
- Verificar JWT_SECRET es igual en .env

### Error: CORS bloqueado
- Verificar CORS_ORIGIN en backend .env
- Debe coincidir exactamente con URL del frontend (sin trailing slash)

### Error: "relation does not exist"
```bash
cd server
npm run migrate:dev
npm run seed
```

### Puerto ya en uso
```bash
# Cambiar puerto en server
PORT=3001 npm run dev

# O matar proceso que usa el puerto
lsof -i :3000
kill -9 <PID>
```

---

## 📊 Monitoring y Logs

### Ver logs en servidor
```bash
# Railway/Render/Vercel: Panel UI → Logs

# Local:
# Los logs salen en la terminal donde corrés `npm run dev`
```

### Monitoreo en producción
- **Railway**: Dashboard integrado
- **Render**: Logs en Settings
- **DigitalOcean**: Logs App
- **Manual**: Implementar service como LogRocket o Sentry

---

## 🔒 Seguridad en Producción

### Checklist
- ✅ JWT_SECRET: Cambiar a algo fuerte
- ✅ CORS_ORIGIN: Restringir a tu dominio
- ✅ DATABASE_URL: Usar contraseña fuerte
- ✅ NODE_ENV: "production"
- ✅ HTTPS: Activado en dominio
- ✅ Rate limiting: Activado (ya implementado)
- ✅ Validación de inputs: Implementada (Zod)
- ✅ SQL injection: Protegido (Prisma prepared statements)

### Backups
```bash
# Backup manual de BD
pg_dump postgresql://user:password@host/mundial2026 > backup.sql

# Restaurar
psql postgresql://user:password@host/mundial2026 < backup.sql

# En Producción: Configurar backups automáticos en tu proveedor
```

---

## 📈 Escalabilidad

Para soportar 50-500 usuarios:

✅ **Actual** (está implementado):
- Rate limiting por IP
- Índices en BD
- JWT tokens sin sesión de servidor
- CORS restringido

⚠️ **A considerar si crece:**
- Redis cache para rankings
- CDN para assets estáticos
- Horizontal scaling (multiple instancias)
- Database read replicas

---

## 🆘 Contacto/Soporte

Si tienes problemas:

1. Verificar logs (terminal local o panel de provider)
2. Revisar este troubleshooting
3. Chequear GitHub issues
4. Contactar al equipo de desarrollo

---

## 📝 Variables de Entorno Completas

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@host:5432/mundial2026
JWT_SECRET=use-openssl-rand-base64-32-here
JWT_EXPIRES_IN=24h
NODE_ENV=production
CORS_ORIGIN=https://tu-dominio.com
PORT=3000
LOG_LEVEL=info
```

### Frontend (.env.production)
```
VITE_API_URL=https://api.tu-dominio.com
```

---

## ✨ Próximos Pasos

1. ✅ Deploy backend
2. ✅ Deploy frontend
3. ✅ Apuntar DNS
4. ✅ Probar en producción
5. 📧 Invitar usuarios
6. 🚀 Monitorear
7. 📊 Agregar más partidos/datos
8. 🎯 Feedback de usuarios

¡Listo para el torneo! 🏆
