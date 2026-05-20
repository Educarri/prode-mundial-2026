# 🔒 Seguridad y Mejores Prácticas

## ⚠️ Protecciones Implementadas

### 1. Autenticación
- ✅ **Bcrypt**: Contraseñas hasheadas con 10 rounds
- ✅ **JWT**: Tokens con expiración (24 horas)
- ✅ **Refresh Tokens**: Extensión segura de sesiones (7 días)
- ✅ **HttpOnly Cookies**: Cookies no accesibles desde JS
- ✅ **HTTPS**: En producción obligatorio

**Código de ejemplo:**
```typescript
// Hashing seguro
const passwordHash = await bcrypt.hash(password, 10);

// Verificación
const matches = await bcrypt.compare(inputPassword, passwordHash);

// JWT con expiración
const token = jwt.sign(
  { userId, email },
  JWT_SECRET,
  { expiresIn: '24h' }
);
```

### 2. Autorización
- ✅ **Validación de usuario**: Middleware que verifica JWT en cada request
- ✅ **Autorización de recurso**: Usuario solo puede acceder a sus datos
- ✅ **Admin checks**: Preparado para validar roles (implementar según necesidad)

**Ejemplo:**
```typescript
router.get('/user/:userId', 
  authenticateToken,      // ¿Quién eres?
  authorizeUser('userId') // ¿Es tu dato?
);
```

### 3. Validación de Inputs
- ✅ **Zod**: Validación de tipos en servidor
- ✅ **Type coercion**: Conversión segura de tipos
- ✅ **Range checking**: Límites en valores numéricos
- ✅ **Regex patterns**: Email, username, etc.

**Ejemplo:**
```typescript
const schema = z.object({
  email: z.string().email("Email inválido"),
  predictedGoals: z.number().int().min(0).max(10)
});

const result = schema.safeParse(userInput);
if (!result.success) {
  return res.status(400).json({ errors: result.error });
}
```

### 4. Database Security
- ✅ **Prepared Statements**: Prisma previene SQL injection
- ✅ **Foreign Keys**: Integridad referencial automática
- ✅ **Constraints**: Validación en DB
- ✅ **Índices**: Queries optimizadas

**No vulnerable a SQL injection:**
```typescript
// ❌ VULNERABLE (si fuera raw SQL)
// const user = await db.query(`SELECT * FROM users WHERE email = '${email}'`);

// ✅ SEGURO (Prisma)
const user = await prisma.user.findUnique({
  where: { email }
});
```

### 5. Rate Limiting
- ✅ **Global**: 15 requests/minuto por IP
- ✅ **Auth**: 5 intentos fallidos/15 minutos
- ✅ **Skip en dev**: Desactivado en desarrollo

**Implementación:**
```typescript
const limiter = rateLimit({
  windowMs: 60 * 1000,      // 1 minuto
  max: 15,                   // 15 requests
  skipSuccessfulRequests: false
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutos
  max: 5,
  skipSuccessfulRequests: true  // No cuenta si es exitoso
});
```

### 6. CORS
- ✅ **Origen restringido**: Solo tu dominio
- ✅ **Métodos permitidos**: GET, POST, PATCH, DELETE
- ✅ **Headers validados**: Content-Type, Authorization

**Config:**
```typescript
cors({
  origin: 'https://tudominio.com',  // ⚠️ NUNCA *
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
})
```

### 7. Seguridad de Headers
- ✅ **X-Content-Type-Options**: nosniff
- ✅ **X-Frame-Options**: DENY (previene clickjacking)
- ✅ **X-XSS-Protection**: 1; mode=block

### 8. Manejo de Errores
- ✅ **No exponer stack traces**: Solo en desarrollo
- ✅ **Mensajes genéricos**: No revelar detalles internos
- ✅ **Logs de seguridad**: Registrar intentos sospechosos

**Ejemplo:**
```typescript
try {
  // código
} catch (error) {
  console.error('Error:', error);  // En servidor
  res.status(500).json({
    error: 'Error interno del servidor',
    ...(NODE_ENV === 'development' && { details: error.stack })
  });
}
```

---

## 🚨 Checklist de Seguridad

### Antes de Deploy
- [ ] JWT_SECRET cambiar a valor fuerte (openssl rand -base64 32)
- [ ] DATABASE_URL con contraseña segura
- [ ] CORS_ORIGIN restringido a tu dominio
- [ ] NODE_ENV = "production"
- [ ] HTTPS activado en dominio
- [ ] Rate limiting probado
- [ ] Validación de inputs verificada
- [ ] Error handling sin stack traces
- [ ] Logs de auditoría activos

### En Producción Continuamente
- [ ] Monitorear logs de errores
- [ ] Revisar intentos de acceso fallidos
- [ ] Actualizar dependencias npm regularmente
- [ ] Backups de BD automáticos configurados
- [ ] Monitoreo de performance
- [ ] Alertas de anomalías

---

## 🔐 Buenas Prácticas Implementadas

### 1. Secrets Management
```env
# ❌ NUNCA en código
const SECRET = "hardcoded_secret";

# ✅ SIEMPRE en variables de entorno
const SECRET = process.env.JWT_SECRET;
```

### 2. Password Requirements
```typescript
z.string()
  .min(8, "Mínimo 8 caracteres")
  .regex(/[A-Z]/, "Debe contener mayúscula")
  .regex(/[0-9]/, "Debe contener número")
  // ✅ Força contraseñas
```

### 3. Unique Constraints
```prisma
model User {
  email    String  @unique
  username String  @unique
}

// Previene duplicados a nivel DB
```

### 4. Timestamps para Auditoría
```prisma
createdAt   DateTime  @default(now())
updatedAt   DateTime  @updatedAt
lastLogin   DateTime?
```

### 5. Cascading Deletes
```prisma
@relation(..., onDelete: Cascade)

// Si borras usuario, se borran sus predicciones
```

---

## 📋 Validaciones Implementadas

### Frontend
- Validación en tiempo real (mensajes de error al usuario)
- Validación antes de enviar al servidor
- Confirmación de contraseña

### Backend (Importante!)
- Validación de TODOS los inputs
- No confiar en frontend
- Convertir tipos explícitamente
- Rangos y límites

**Ejemplo completo:**
```typescript
const createPredictionSchema = z.object({
  matchId: z.string().min(1),
  predictedHomeGoals: z.number()
    .int()
    .min(0)
    .max(10),  // ← Límite
  predictedAwayGoals: z.number()
    .int()
    .min(0)
    .max(10)
});

// Validar ANTES de usar
const parsed = createPredictionSchema.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({ errors: parsed.error });
}

// Ahora es seguro usar parsed.data
```

---

## 🛡️ Protección contra Ataques Comunes

### SQL Injection
```
❌ VULNERABLE: SELECT * FROM users WHERE email = '{input}'
✅ SEGURO: Prisma prepared statements
```

### XSS (Cross-Site Scripting)
```
❌ VULNERABLE: innerHTML = userInput
✅ SEGURO: React.useState y render seguro
```

### CSRF (Cross-Site Request Forgery)
```
✅ IMPLEMENTADO: JWT en header, no cookies automáticas
```

### Brute Force
```
✅ IMPLEMENTADO: Rate limiting en auth endpoints
```

### Session Hijacking
```
✅ IMPLEMENTADO: HttpOnly cookies, HTTPS obligatorio
```

---

## 🔑 Gestión de Secretos

### Generación segura de JWT_SECRET
```bash
# Linux/Mac
openssl rand -base64 32

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Resultado: ejemplo5kL9mP2xR8yN...
```

### Donde guardar secretos
- ❌ Nunca en código
- ❌ Nunca en .env que está en git
- ✅ En variables de entorno del servidor
- ✅ En secrets manager del provider
- ✅ En archivo .env local (en .gitignore)

---

## 📊 Logging de Seguridad

**Eventos a loguear:**
- Login fallidos
- Intentos de acceso a recursos de otro usuario
- Requests fuera de rate limit
- Cambios en predicciones poco antes del partido
- Requests con datos inválidos

**Ejemplo:**
```typescript
// En middleware
console.log({
  timestamp: new Date(),
  event: 'failed_login_attempt',
  email: req.body.email,
  ip: req.ip,
  userAgent: req.get('user-agent')
});
```

---

## 🚀 Próximas Mejoras de Seguridad

Para futuro (nivel enterprise):

1. **2FA**: Autenticación de dos factores
2. **Audit Log**: Tabla que registra todos los cambios
3. **Role-Based Access Control**: Admin, moderador, usuario
4. **API Keys**: Para integraciones externas
5. **Encryption at Rest**: BD encriptada
6. **OWASP Headers**: Content-Security-Policy, etc.
7. **IP Whitelist**: Restringir acceso por IP
8. **Request Signing**: Verificación de integridad

---

## ✅ Testing de Seguridad

```bash
# Instalar herramientas
npm install -D jest supertest

# Tests básicos
npm test

# Test de seguridad manual
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test","password":"test"}'
# ✅ Debe rechazar, no exponer detalles internos
```

---

## 📚 Recursos

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [Bcryptjs Docs](https://github.com/dcodeIO/bcrypt.js)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

**Recuerda: La seguridad es un proceso continuo, no un destino.** 🛡️
