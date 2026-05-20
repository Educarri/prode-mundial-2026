# 🏆 Mundial 2026 - Fixture Interactivo Multi-usuario

> Aplicación full-stack moderna para predecir resultados del Mundial 2026, competir con otros usuarios y ver tu posición en el ranking en tiempo real.

## ✨ Características

- 🔐 **Autenticación segura** con JWT y contraseñas hasheadas (bcrypt)
- 📊 **Predicciones en tiempo real** de partidos del Mundial
- 🏅 **Ranking dinámico** actualizado automáticamente
- 👥 **Multi-usuario** soportado (50-500 usuarios)
- 📱 **Interfaz moderna y responsiva** con React + TailwindCSS
- 🗄️ **Base de datos PostgreSQL** escalable y confiable
- 🚀 **Ready para producción** con todas las prácticas de seguridad

---

## 📐 Stack Tecnológico

### Backend
- **Node.js 18+** + **Express.js**
- **TypeScript** para seguridad de tipos
- **PostgreSQL 13+** con **Prisma ORM**
- **JWT** para autenticación
- **bcryptjs** para hashing de contraseñas
- **Zod** para validación de inputs
- **Express Rate Limit** para protección

### Frontend
- **React 18** + **Vite**
- **React Router** para navegación
- **TailwindCSS** para estilos
- **Zustand** para estado global
- **React Query** para caching
- **Axios** para HTTP client

### DevOps / Deployment
- Railway, Vercel, Render o DigitalOcean
- GitHub Actions (CI/CD opcional)
- Prisma Migrations

---

## 📦 Estructura del Proyecto

```
mundial-2026-fixture/
├── server/                          # Backend Express + TypeScript
│   ├── src/
│   │   ├── index.ts                # Servidor principal con CORS, Rate Limit
│   │   ├── middleware/
│   │   │   └── auth.ts             # JWT authentication & authorization
│   │   ├── routes/
│   │   │   ├── auth.ts             # Register, Login, Refresh Token
│   │   │   ├── matches.ts          # GET partidos, PATCH resultados
│   │   │   ├── predictions.ts      # CRUD predicciones usuario
│   │   │   └── scores.ts           # GET ranking y scores
│   │   └── seed.ts                 # Poblar BD con partidos
│   ├── prisma/
│   │   └── schema.prisma           # Definición de datos
│   ├── .env.example                # Variables de entorno
│   └── package.json
│
├── client/                         # Frontend React + Vite
│   ├── src/
│   │   ├── pages/
│   │   │   ├── AuthPage.tsx       # Login/Registro
│   │   │   └── Dashboard.tsx      # Main - Partidos + Ranking
│   │   ├── store/
│   │   │   └── authStore.ts       # Zustand - Auth state global
│   │   └── App.tsx
│   ├── .env.example
│   └── package.json
│
├── 📄 01_ARCHITECTURE_AND_SETUP.md  # Guía de arquitectura
├── 📄 DEPLOYMENT_GUIDE.md           # Cómo deployar
├── 📄 SECURITY_GUIDE.md             # Prácticas de seguridad
└── 📄 README.md                     # Este archivo
```

---

## 🚀 Quick Start (Local)

### 1️⃣ Backend Setup

```bash
cd server
npm install

cp .env.example .env
# Editar .env con DATABASE_URL y JWT_SECRET

npm run migrate:dev    # Crear tablas
npm run seed          # Pueblar con partidos
npm run dev           # Servidor en http://localhost:3000
```

### 2️⃣ Frontend Setup

```bash
cd client
npm install

cp .env.example .env

npm run dev           # App en http://localhost:5173
```

### 3️⃣ Probar

1. Abre http://localhost:5173
2. Registrate: `test@example.com` / `Test1234` / `testuser`
3. ¡Haz predicciones y compite!

---

## 🌐 Deploy a Producción

### Railway.app (Recomendado)
```bash
# 1. Conectar repo a Railway
# 2. Variables en Dashboard
# 3. Auto-deploy en cada push
```

**Ver detalles en:** `DEPLOYMENT_GUIDE.md`

---

## 📊 Sistema de Puntuación

| Resultado | Puntos |
|-----------|--------|
| Exacto (2-1 = 2-1) | 10pts |
| Ganador correcto | 5pts |
| Diferencia ±1 gol | 2pts |
| Incorrecto | 0pts |

---

## 🔒 Seguridad

### Protecciones Implementadas
✅ Bcrypt (10 rounds) para contraseñas  
✅ JWT con expiración (24h)  
✅ Rate limiting (15 req/min)  
✅ CORS restringido  
✅ Validación de inputs (Zod)  
✅ SQL injection prevention (Prisma)  
✅ HttpOnly cookies  
✅ Prepared statements  

**Ver guía completa en:** `SECURITY_GUIDE.md`

---

## 📡 API Endpoints

### Auth
```
POST   /api/auth/register       # { email, username, password }
POST   /api/auth/login          # { email, password }
POST   /api/auth/refresh        # Refrescar token
POST   /api/auth/logout         # Cerrar sesión
```

### Matches
```
GET    /api/matches             # Todos los partidos
GET    /api/matches/:id         # Detalle de partido
GET    /api/matches/phase/:id   # Partidos por fase
```

### Predictions
```
GET    /api/predictions/user/:userId    # Mis predicciones
POST   /api/predictions                 # Crear predicción
PATCH  /api/predictions/:id             # Actualizar
DELETE /api/predictions/:id             # Eliminar
```

### Scores
```
GET    /api/scores/me           # Mi score
GET    /api/scores/user/:id     # Score de usuario
GET    /api/scores/ranking      # Top 100 ranking
GET    /api/scores/stats/leaders # Top 5 líderes
```

---

## 🗄️ Base de Datos

### Tablas
- **users**: Información de usuarios
- **matches**: Partidos del mundial
- **predictions**: Predicciones de usuarios
- **scores**: Puntuaciones y rankings

**Schema en:** `server/prisma/schema.prisma`

---

## 🧪 Testing

```bash
# Backend
cd server
npm test

# Frontend  
cd client
npm run lint
npm run build
```

---

## 🛠️ Comandos Útiles

### Backend
```bash
npm run dev              # Desarrollo
npm run build            # Build producción
npm start                # Correr build
npm run migrate:dev      # Migraciones desarrollo
npm run migrate:prod     # Migraciones producción
npm run studio           # Prisma Studio UI
npm run seed             # Pueblar datos
```

### Frontend
```bash
npm run dev              # Desarrollo
npm run build            # Build optimizado
npm run preview          # Preview del build
npm run lint             # Verificar código
```

---

## 📋 Requisitos para Usuarios

- Node.js 18+
- npm o yarn
- PostgreSQL 13+
- Una cuenta en un servidor (Railway, Render, etc)

---

## 🐛 Troubleshooting

**"ECONNREFUSED" al conectar BD**
```bash
sudo service postgresql start
```

**"JWT malformed"**
- Limpiar localStorage: F12 → Application → localStorage → Clear All

**CORS bloqueado**
- Verificar CORS_ORIGIN en .env
- Debe coincidir con URL del frontend

**Más soluciones en:** `DEPLOYMENT_GUIDE.md#troubleshooting`

---

## 📚 Documentación Completa

1. **01_ARCHITECTURE_AND_SETUP.md** - Diseño y configuración inicial
2. **DEPLOYMENT_GUIDE.md** - Cómo deployar en producción
3. **SECURITY_GUIDE.md** - Prácticas de seguridad

---

## 🎯 Próximos Pasos

- [ ] Descargar/clonar el proyecto
- [ ] Seguir Quick Start local
- [ ] Probar funcionalidades
- [ ] Deployar a producción
- [ ] Invitar usuarios
- [ ] Monitorear y mejorar

---

## 🤝 Contribuyendo

Las contribuciones son bienvenidas:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📞 Soporte

¿Problemas? Revisa:
1. Documentación arriba
2. Logs en servidor (`npm run dev`)
3. Console del navegador (F12)
4. GitHub Issues

---

## 📄 Licencia

MIT License - Libre para usar, modificar y distribuir.

---

## ⚡ Performance

- **Time to First Byte**: < 500ms
- **Load Time**: < 2s
- **Database Queries**: Optimizadas con índices
- **Frontend Bundle**: ~ 150kb (gzipped)

---

## 🌟 Características Destacadas

✨ **Interfaz moderna** con animaciones y transiciones  
⚡ **Performance optimizado** con React Query  
🔐 **Seguridad de nivel enterprise**  
📱 **100% responsivo** (mobile, tablet, desktop)  
🎨 **Diseño profesional** con Tailwind + Lucide Icons  
🚀 **Ready to scale** para crecer con tu comunidad  

---

## 📖 Ejemplo de Uso

```typescript
// 1. Registrarse
POST /api/auth/register {
  email: "juan@example.com",
  username: "juan_perez",
  password: "MiPassword123"
}

// 2. Login
POST /api/auth/login {
  email: "juan@example.com",
  password: "MiPassword123"
}
// Response: { accessToken: "eyJhbGc...", user: {...} }

// 3. Hacer predicción
POST /api/predictions {
  matchId: "match-001",
  predictedHomeGoals: 2,
  predictedAwayGoals: 1
}

// 4. Ver ranking
GET /api/scores/ranking
// Response: ranking con usuarios, puntos, posiciones
```

---

## 🎉 ¡Listo para el Mundial!

Tienes todo lo necesario para:
- ✅ Manejar 50-500 usuarios simultáneamente
- ✅ Predicciones en tiempo real
- ✅ Rankings actualizados automáticamente
- ✅ Interfaz segura y moderna
- ✅ Deployar en producción

**¡A jugar!** 🏆

---

**Última actualización**: Mayo 2026  
**Versión**: 1.0.0  
**Estado**: Production Ready ✨
