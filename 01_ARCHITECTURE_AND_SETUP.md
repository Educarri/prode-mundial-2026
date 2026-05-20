# 🏆 MUNDIAL 2026 FIXTURE - Guía Completa

## 📐 Arquitectura General

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENTE (React + Vite)                  │
│  - Login/Registro seguro                                    │
│  - Interfaz de predicciones                                 │
│  - Ranking en tiempo real                                   │
│  - Dashboard con estadísticas                               │
└──────────────────────┬──────────────────────────────────────┘
                       │ API REST
                       │ JWT Auth
                       │ HTTPS
┌──────────────────────▼──────────────────────────────────────┐
│            SERVER (Node.js + Express)                       │
│  - Rutas de autenticación                                   │
│  - CRUD predicciones                                        │
│  - Cálculo de puntuaciones                                  │
│  - Ranking & estadísticas                                   │
│  - Rate limiting & validaciones                             │
└──────────────────────┬──────────────────────────────────────┘
                       │ PostgreSQL Driver
                       │ Transacciones
┌──────────────────────▼──────────────────────────────────────┐
│              BASE DE DATOS (PostgreSQL)                     │
│  - users, matches, predictions, scores                      │
│  - Índices para queries rápidas                             │
│  - Constraints para integridad                              │
└─────────────────────────────────────────────────────────────┘
```

## 🔒 Características de Seguridad

1. **Autenticación**
   - Contraseñas hasheadas con bcrypt (10 rounds)
   - JWT tokens con expiración (24 horas)
   - Refresh tokens para sesiones extendidas
   - CORS restringido

2. **Validación**
   - Inputs sanitizados en servidor
   - Prepared statements (previene SQL injection)
   - Rate limiting (15 requests/minuto por IP)
   - Validación de tipos con Zod

3. **Base de Datos**
   - Migrations versionadas
   - Foreign keys y constraints
   - Índices en columnas frecuentes
   - Backups automáticos (recomendado)

4. **API**
   - Middleware de autenticación
   - Validación de permisos por usuario
   - Logs de auditoría
   - Error handling normalizado

## 📦 Stack Tecnológico

**Frontend:**
- React 18 + Vite
- TailwindCSS + shadcn/ui
- Axios para HTTP
- Zustand para estado global
- React Query para caching

**Backend:**
- Node.js 18+
- Express.js
- PostgreSQL 13+
- bcryptjs para hashing
- jsonwebtoken para auth
- Prisma ORM
- zod para validación

## 🚀 Instalación Local

### Prerequisites
```bash
# Node.js 18+
node --version

# PostgreSQL 13+
psql --version

# Git
git --version
```

### 1. Clonar repositorio
```bash
git clone <your-repo-url>
cd mundial-2026-fixture
```

### 2. Setup Backend
```bash
cd server
npm install

# Crear archivo .env
cat > .env << EOF
DATABASE_URL="postgresql://user:password@localhost:5432/mundial2026"
JWT_SECRET="tu-super-secret-key-cambiar-en-produccion"
JWT_EXPIRES_IN="24h"
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
EOF

# Migraciones BD
npm run migrate:dev

# Seed datos iniciales (partidos del mundial)
npm run seed

# Iniciar servidor
npm run dev
# Server en: http://localhost:3000
```

### 3. Setup Frontend
```bash
cd ../client
npm install

# Crear archivo .env
cat > .env << EOF
VITE_API_URL="http://localhost:3000/api"
EOF

# Iniciar dev server
npm run dev
# Acceder: http://localhost:5173
```

## 🗄️ Estructura de Base de Datos

### Tabla: users
```sql
id (UUID, PK)
email (VARCHAR, UNIQUE)
username (VARCHAR, UNIQUE)
password_hash (VARCHAR)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
last_login (TIMESTAMP)
```

### Tabla: matches
```sql
id (UUID, PK)
home_team (VARCHAR)
away_team (VARCHAR)
scheduled_date (TIMESTAMP)
phase (VARCHAR: 'groups', 'round16', 'quarterfinals', etc)
home_goals (INT, NULL si no jugado)
away_goals (INT, NULL si no jugado)
created_at (TIMESTAMP)
```

### Tabla: predictions
```sql
id (UUID, PK)
user_id (UUID, FK → users)
match_id (UUID, FK → matches)
predicted_home_goals (INT)
predicted_away_goals (INT)
points_earned (INT, 0 si match no jugado)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### Tabla: scores
```sql
id (UUID, PK)
user_id (UUID, FK → users, UNIQUE)
total_points (INT, default 0)
matches_predicted (INT)
correct_results (INT)
correct_scores (INT)
updated_at (TIMESTAMP)
FOREIGN KEY: cascada on delete
```

## 📊 Sistema de Puntuación

- **Acertar resultado exacto**: 10 puntos
- **Acertar ganador/empate**: 5 puntos
- **Acertar un equipo dentro de 1 gol**: 2 puntos
- **Equivocado**: 0 puntos

Ejemplo:
```
Resultado real: 2-1
Tu predicción: 2-1  → 10 puntos ✓
Tu predicción: 2-0  → 5 puntos (ganador correcto)
Tu predicción: 3-1  → 2 puntos (diferencal cercano)
Tu predicción: 1-2  → 0 puntos
```

## 📱 Endpoints API

### Autenticación
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
```

### Predicciones
```
GET /api/predictions/user/:userId
POST /api/predictions
PATCH /api/predictions/:id
DELETE /api/predictions/:id
```

### Partidos
```
GET /api/matches
GET /api/matches/:id
GET /api/matches/phase/:phase
```

### Ranking
```
GET /api/scores/ranking
GET /api/scores/user/:userId
```

## 🔄 Flujo de uso típico

1. **Registro**: Usuario se registra con email/contraseña
2. **Login**: Obtiene JWT token (almacenado en localStorage)
3. **Predicciones**: Ve listado de partidos y hace predicciones
4. **Actualización**: Sistema calcula puntos cuando partido finaliza
5. **Ranking**: Usuario ve su posición en tiempo real

## 🌐 Deploy Recomendado

### Opción 1: Railway.app (recomendado para iniciarse)
- Incluye PostgreSQL gratis
- Deploy automático desde GitHub
- Variables de entorno en UI
- Gratuito hasta cierto uso

### Opción 2: Vercel (Frontend) + Render.com (Backend)
- Frontend: Vercel (gratis)
- Backend: Render (free tier + DB)
- Muy fácil de configurar

### Opción 3: AWS/DigitalOcean (producción)
- EC2 + RDS (AWS)
- App Platform + Managed DB (DigitalOcean)
- Máximo control y escalabilidad

## 📝 Variables de Entorno Producción

Backend (.env):
```
DATABASE_URL="postgresql://prod-user:STRONG-PASSWORD@prod-host:5432/mundial2026"
JWT_SECRET="USE-OPENSSL-rand-base64-32-AQUI"
JWT_EXPIRES_IN="24h"
NODE_ENV="production"
CORS_ORIGIN="https://tudominio.com"
LOG_LEVEL="info"
```

Frontend (.env.production):
```
VITE_API_URL="https://api.tudominio.com"
```

## 🐛 Troubleshooting

**Error: "ECONNREFUSED" en DB**
- Verificar PostgreSQL esté corriendo: `sudo service postgresql status`
- Verificar DATABASE_URL sea correcta
- Crear BD: `createdb mundial2026`

**Error: "JWT malformed"**
- Limpiar localStorage del navegador
- Verificar JWT_SECRET sea igual en .env

**Error: CORS bloqueado**
- Verificar CORS_ORIGIN en .env del server
- Debe coincidir con URL del frontend

## 📚 Documentación Adicional

- [Prisma Docs](https://www.prisma.io/docs/)
- [Express.js](https://expressjs.com/)
- [React Query](https://tanstack.com/query/latest)
- [JWT.io](https://jwt.io/)

---

**¡Listo para desarrollar! Seguí con los archivos de código en los siguientes pasos.**
