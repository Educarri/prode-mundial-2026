# 💰 Modelo de Monetización - Prode Mundial 2026

## 🎯 Opciones de Pricing

### OPCIÓN 1: Entrada Única (Más simple)
**Modelo**: Paga una vez al inicio del torneo, compite todo el mes

| Precio | Target | Margen | Viabilidad |
|--------|--------|--------|-----------|
| **$2 USD** | Muy casual | 70-80% | ⭐⭐⭐⭐⭐ Excelente |
| **$3 USD** | Casual | 65-75% | ⭐⭐⭐⭐ Muy buena |
| **$5 USD** | Serio | 60-70% | ⭐⭐⭐ Buena |
| **$10 USD** | Premium | 50-60% | ⭐⭐ Moderada |

**Ejemplo con $3 USD:**
```
Conversión esperada (realista):
- 1000 usuarios registrados
- 10-20% pagan ($300-600) = entradas de ~$1000-1500
- Gastos servidor: ~$30-50/mes
- Ganancia neta: ~$950-1450/mes

Con 5000 usuarios:
- 15-25% pagan = $225-375 entradas
- Ingresos: ~$5000-7500/mes
- Ganancia: ~$4950-7450/mes
```

---

### OPCIÓN 2: Freemium (Recomendado)
**Modelo**: Juego gratis básico, paga extras/premium

#### Tier Gratuito
- ✅ Hacer predicciones
- ✅ Ver ranking
- ✅ Competir por honor
- ❌ Ver predicciones de otros
- ❌ Análisis avanzado
- ❌ Entrar a premios

#### Tier Premium ($2-3 USD)
- ✅ TODO del gratuito +
- ✅ Ver predicciones de otros usuarios
- ✅ Análisis y estadísticas
- ✅ Entrar al pool de premios
- ✅ Notificaciones personalizadas
- ✅ Historial de predicciones guardado

**Conversión esperada**:
```
1000 usuarios registrados
- 5% premium = 50 usuarios × $2.99 = ~$150/mes
- Pero muchos solo ven ranking (gratuito)
- Proyección realista: 3-8% conversion = $90-240/mes

5000 usuarios:
- 5-10% premium = 250-500 × $2.99 = $750-1500/mes
- Ganancia neta: $700-1450/mes
```

---

### OPCIÓN 3: Hibrido (Mejor modelo)
**Modelo**: Entrada al torneo + Premium opcional

#### Estructura
```
Entrada al Prode: $2 USD (todos pagan esto)
├── Acceso completo al prode
├── Competir por premios
├── Ver ranking
└── Predicciones sin restricción

Premium Adicional: $1.99 USD/mes (opcional)
├── Ver predicciones de otros
├── Análisis avanzado
├── Statisticas personales
└── Consejos de expertos
```

**Proyección con 5000 usuarios:**
```
Entrada: 5000 × $2 = $10,000
Premium: 5000 × 5-10% × $1.99 = $500-1000
─────────────────────────────────
INGRESOS TOTALES: $10,500-11,000

Gastos:
- Servidor: -$50
- DB: -$20
- Stripe (2.9% + $0.30): -$305
- Impuestos/retención (30%): -$3,150
─────────────────────────────────
GANANCIA NETA: ~$6,975/mes
```

---

## 🏆 Estructura de Premios

### Presupuesto recomendado
Con entrada de **$3 USD** y **5000 participantes**:

```
Ingresos: 5000 × $3 = $15,000
Gastos operativos: ~$500
Disponible para premios: ~$14,500
```

### Distribución inteligente

#### Opción A: Solo dinero en efectivo
```
🥇 1er lugar (#1):      $2,500 (17%)
🥈 2do lugar (#2):      $1,500 (10%)
🥉 3er lugar (#3):      $1,000 (7%)
4-10 posición:          $700 c/u (7 × $700 = $4,900)
11-50 posición:         $100 c/u (40 × $100 = $4,000)
─────────────────────────────────────
TOTAL PREMIOS:          $13,900 (93%)
Tu ganancia:            ~$1,100/mes
```

#### Opción B: Dinero + Productos (menor costo)
```
🥇 1er lugar:    $1,500 + Playstation 5 (~$500)
🥈 2do lugar:    $800 + AirPods (~$200)
🥉 3er lugar:    $500 + Nintendo Switch (~$300)
4-10:            $150 c/u
11-50:           $50 c/u
─────────────────────────────────────
TOTAL PREMIOS:   ~$9,000 (60%)
Tu ganancia:     ~$5,500/mes
Productos:       ~$2,000 (compra mayorista)
```

#### Opción C: Escalera (Pirámide)
```
Top 1 (0.02%):    $5,000
Top 5 (0.1%):     $1,500
Top 10 (0.2%):    $1,000
Top 20 (0.4%):    $500
Top 50 (1%):      $250
Top 100 (2%):     $100
─────────────────────────────────────
TOTAL:            ~$10,000 (67%)
Tu ganancia:      ~$4,500/mes
```

---

## 💳 Métodos de Pago

### Para recibir pagos de usuarios
1. **Stripe** (Recomendado)
   - Costo: 2.9% + $0.30 por transacción
   - Retención de 30% (tienes que hacer impuestos)
   - Soporta 150+ países
   - Webhook para confirmar pagos
   
2. **PayPal**
   - Costo: 2.99% + $0.30
   - Similar a Stripe
   - Más conocido

3. **MercadoPago** (Si es Latinoamérica)
   - Costo: 2.99% + tarifa fija
   - Muy popular en LATAM
   - Retiros directos a banco local

### Para pagar premios a ganadores
1. **Stripe Connect**
   - Enviar dinero directo a usuarios
   - Costo: 1-2%
   
2. **PayPal**
   - Envío directo de dinero
   - Costo: 2%

3. **Transferencia bancaria** (Para usuarios premium)
   - Costo variable
   - Más seguro

---

## 📊 Análisis por Número de Usuarios

### Escenario 1: 500 usuarios (Lanzamiento)
```
Ingresos: 500 × $3 = $1,500
Gastos: $500
Premios a distribuir: $1,000
Tu ganancia: Mínima ($50-100)

⚠️ Recomendación: Espera a más usuarios
```

### Escenario 2: 2000 usuarios
```
Ingresos: 2000 × $3 = $6,000
Gastos: $500
Disponible para premios: $5,500

Opción A - Todo dinero:
Tu ganancia: $500-1000

Opción B - Dinero + productos:
Tu ganancia: $2,000-3,000
```

### Escenario 3: 5000 usuarios (Ideal)
```
Ingresos: 5000 × $3 = $15,000
Gastos: $500
Disponible: $14,500

Opción A (Dinero):
Premios: $13,900
Tu ganancia: $1,100/mes

Opción B (Dinero + Productos):
Premios: $9,000
Tu ganancia: $5,500/mes
```

### Escenario 4: 10,000+ usuarios
```
Ingresos: 10,000 × $3 = $30,000
Gastos: $800
Disponible: $29,200

Con Opción B:
Tu ganancia: $12,000-15,000/mes 💰
```

---

## 🎯 Precios Recomendados por Región

| Región | Precio | Poder adquisitivo |
|--------|--------|-------------------|
| 🇦🇷 Argentina | $300-500 ARS | Equivalente a $1-2 USD |
| 🇲🇽 México | 50-100 MXN | Equivalente a $3-6 USD |
| 🇨🇴 Colombia | 10,000-15,000 COP | Equivalente a $2.5-4 USD |
| 🇧🇷 Brasil | 10-15 BRL | Equivalente a $2-3 USD |
| 🇪🇸 España | 2-3 EUR | Equivalente a $2.2-3.3 USD |
| 🇺🇸 USA | $2-3 USD | Estándar |

---

## 🚀 Strategy de Lanzamiento

### Semana 1-2: Gratis
```
🎯 Objetivo: Llenar la app de usuarios
✅ Promocionado como "GRATIS para probar"
✅ Sin cobrar nada
✅ Viral en redes sociales
📊 Meta: 500-1000 usuarios
```

### Semana 3-4: Entrada de $2
```
🎯 Objetivo: Validar modelo
✅ "Nuevo prode: ahora con premios"
✅ Entrada mínima
📊 Meta: 10-20% conversión = 50-200 pagos
```

### Después del torneo: Análisis
```
✅ Cuántas personas pagaron
✅ Cuánto ingresaste
✅ Cuál fue tu ganancia real
✅ Optimizar para próximo torneo
```

---

## 💰 Calculadora Rápida

**Tu entrada debería ser:**

```
Fórmula básica:
(Presupuesto de premios + Gastos) / Usuarios esperados = Precio

Ejemplo:
($5,000 de premios + $500 gastos) / 2000 usuarios = $2.75 USD

Pero considera:
- Conversión (no todos pagan)
- Retención de impuestos (30%)
- Costo de pago (2.9%)

Ajustado:
($5,000 + $500) / 1500 × 1.4 = $5.07 USD
→ Redondear a $5 USD
```

---

## ⚠️ Consideraciones Legales/Impuestos

### Importante antes de cobrar
1. **Verificar legalidad en tu país**
   - ¿Se permite juegos de azar/apuestas?
   - ¿Se requiere licencia?
   - Algunos países lo permiten, otros no

2. **Impuestos**
   - Necesitarás facturar
   - Retención del 30% (típico)
   - Consultar contador

3. **Términos y Condiciones**
   - Clarificar que es juego de habilidad
   - Términos de reembolso
   - Privacidad de datos

4. **Know Your Customer (KYC)**
   - Para pagos de premios mayores a $600
   - Verificación de identidad
   - Cumplimiento normativo

---

## 📈 Proyección Realista (12 meses)

### Mes 1-2: Lanzamiento
```
Usuarios: 500-1000
Conversión: 5%
Ingresos: $100-300
```

### Mes 3-4: Crecimiento
```
Usuarios: 2000-3000 (viral)
Conversión: 10-15%
Ingresos: $600-1350
```

### Mes 5-6: Peak
```
Usuarios: 5000+ (comunidad establecida)
Conversión: 15-25%
Ingresos: $2250-3750
```

### Mes 7+: Estable
```
Usuarios: 5000-10000
Conversión: 20-30%
Ingresos mensuales: $3000-9000
```

---

## ✅ Recomendación Final

### Por perfil:

**Si quieres ganar poco pero seguro:**
- Entrada: **$2 USD**
- Target: 3000+ usuarios
- Ingresos: $1500-2000/mes

**Si quieres ganar bastante:**
- Entrada: **$3-5 USD**
- Target: 5000+ usuarios
- Modelo hibrido (dinero + productos)
- Ingresos: $3000-5000/mes

**Si quieres maximizar:**
- Entrada: **$3 USD**
- Premium: **$1.99/mes**
- Publicidad (opcional)
- Ingresos: $5000-10000/mes

---

## 🎬 Próximos Pasos

1. **Consultar legalidad** en tu país
2. **Agregar sistema de pagos** a la app (Stripe)
3. **Lanzar versión beta** gratis primero
4. **Recopilar feedback** de usuarios
5. **Implementar premios** automáticos
6. **Validar modelo** con datos reales

---

## 🔧 Cambios Técnicos Necesarios

Para monetizar, necesitarías agregar:

1. **Payment Gateway** (Stripe)
   - Endpoint para cobrar
   - Webhook para confirmar pago
   - Guardar estado de pago

2. **Payment Status en BD**
   - `paid: boolean`
   - `payment_date: timestamp`
   - `payment_id: string`

3. **Restricciones**
   - Solo usuarios con `paid=true` entran a premios
   - Premium users ven features extra

4. **Withdraw System**
   - Para que ganadores cobren su dinero
   - Verificación de identidad
   - Transferencia bancaria

---

**¿Quieres que implemente el sistema de pagos con Stripe?**

Puedo agregar:
✅ Checkout de pago
✅ Validación de pago en BD
✅ Dashboard de pagos
✅ Sistema de premios automático

En ~1-2 horas. ¿Te interesa? 💳
