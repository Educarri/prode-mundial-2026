# 📋 GUÍA DE IMPLEMENTACIÓN - Términos, Privacidad y Contribución

## 🎯 Pasos para Implementar Legalmente

---

## PASO 1: Publicar Documentos Legales

### 1.1 Crear Página de Términos y Condiciones

**Backend - Nueva ruta:**
```typescript
// server/src/routes/legal.ts

import { Router, Request, Response } from "express";

const router = Router();

router.get("/terms", (req: Request, res: Response) => {
  res.json({
    title: "Términos y Condiciones",
    lastUpdated: "2026-05-01",
    version: "1.0",
    content: `[Contenido completo de T&C]`,
    acceptanceRequired: true
  });
});

router.get("/privacy", (req: Request, res: Response) => {
  res.json({
    title: "Política de Privacidad",
    lastUpdated: "2026-05-01",
    version: "1.0",
    content: `[Contenido completo de Privacidad]`
  });
});

export default router;
```

**Frontend - Componente:**
```typescript
// client/src/pages/TermsPage.tsx

import { useState } from "react";

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      <h1 className="text-3xl font-bold mb-4">Términos y Condiciones</h1>
      <div className="prose prose-lg">
        <h2>1. ACEPTACIÓN DE TÉRMINOS</h2>
        <p>Al registrarse utilizar la plataforma...</p>
        
        <h2>2. DESCRIPCIÓN DEL SERVICIO</h2>
        <p>La Plataforma permite...</p>
        
        {/* Resto del contenido */}
      </div>
      
      <div className="mt-8 p-4 bg-yellow-50 border-l-4 border-yellow-400">
        <p className="text-sm">
          <strong>⚠️ IMPORTANTE:</strong> Estos Términos se rigen por la Ley 
          de la República Argentina.
        </p>
      </div>
    </div>
  );
}
```

### 1.2 Hacer T&C Accesibles

En el footer o menú principal:
```
Footer:
├── Términos y Condiciones [link]
├── Política de Privacidad [link]
├── Contacto [link]
└── © 2026 Mundial Prode
```

---

## PASO 2: Captura de Aceptación

### 2.1 Agregar Campo a BD

**Prisma Schema Update:**
```prisma
model User {
  id              String    @id @default(cuid())
  email           String    @unique
  username        String    @unique
  passwordHash    String
  
  // Campos legales ⚖️
  termsAccepted   Boolean   @default(false)
  termsAcceptedAt DateTime?
  privacyAccepted Boolean   @default(false)
  privacyAcceptedAt DateTime?
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  predictions     Prediction[]
  score           Score?
}
```

**Migration:**
```bash
npm run migrate:dev
# Crear migración: "add_legal_fields_to_users"
```

### 2.2 Actualizar Registro

**Backend - Modificar auth.ts:**
```typescript
// En la ruta POST /auth/register

const parsed = registerSchema.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({ errors: parsed.error });
}

// Validar que aceptó términos
if (!req.body.termsAccepted) {
  return res.status(400).json({ 
    error: "Debe aceptar los Términos y Condiciones" 
  });
}

const { email, username, password } = parsed.data;

// Hash password
const passwordHash = await bcrypt.hash(password, 10);

// Crear usuario CON ACEPTACIÓN
const user = await prisma.user.create({
  data: {
    email,
    username,
    passwordHash,
    termsAccepted: true,
    termsAcceptedAt: new Date(),
    privacyAccepted: req.body.privacyAccepted || false,
    privacyAcceptedAt: req.body.privacyAccepted ? new Date() : null,
  },
});

// Resto del código...
```

### 2.3 Frontend - Actualizar Registro

**Agregar checkboxes en AuthPage.tsx:**
```typescript
const [formData, setFormData] = useState({
  email: "",
  username: "",
  password: "",
  confirmPassword: "",
  termsAccepted: false,     // ← Nuevo
  privacyAccepted: false,   // ← Nuevo
});

// En el formulario:
{!isLogin && (
  <>
    {/* Otros campos... */}
    
    {/* Términos */}
    <div className="space-y-3 border-t border-slate-700 pt-4">
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          name="termsAccepted"
          checked={formData.termsAccepted}
          onChange={handleChange}
          className="mt-1 w-4 h-4"
        />
        <span className="text-sm text-slate-300">
          Acepto los{" "}
          <a href="/terms" target="_blank" className="text-blue-400 hover:underline">
            Términos y Condiciones
          </a>
          {" "}y la{" "}
          <a href="/privacy" target="_blank" className="text-blue-400 hover:underline">
            Política de Privacidad
          </a>
        </span>
      </label>
      {validationErrors.termsAccepted && (
        <p className="text-xs text-red-400">{validationErrors.termsAccepted}</p>
      )}
    </div>
  </>
)}
```

---

## PASO 3: Implementar Contribución Voluntaria

### 3.1 Agregar Campos a BD

```prisma
model User {
  // Campos existentes...
  
  // Contribución voluntaria 💰
  hasContributed     Boolean   @default(false)
  contributionAmount Int?      // En centavos ARS
  contributionDate   DateTime?
  contributionId     String?   // ID de Stripe/MercadoPago
  
  // Para premios
  isEligibleForPrizes Boolean  @default(false)
  
  // Tracking
  contributions      Contribution[]
  
  predictions        Prediction[]
  score              Score?
}

model Contribution {
  id              String    @id @default(cuid())
  userId          String
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  amount          Int       // En centavos
  currency        String    @default("ARS")
  paymentMethod   String    // "stripe", "mercadopago", "banktransfer"
  paymentId       String    // ID externo
  status          String    @default("pending") // pending, completed, failed, refunded
  
  timestamp       DateTime  @default(now())
  
  @@index([userId])
  @@map("contributions")
}
```

### 3.2 Nueva Ruta para Contribución

**Backend - Crear routes/contributions.ts:**
```typescript
import { Router, Request, Response } from "express";
import { prisma } from "../index.js";
import { authenticateToken } from "../middleware/auth.js";
import { z } from "zod";

const router = Router();

const contributionSchema = z.object({
  amount: z.number().int().min(10000).max(100000), // $100-1000 ARS
  paymentMethod: z.enum(["stripe", "mercadopago", "banktransfer"]),
});

/**
 * POST /api/contributions
 * Crear nueva contribución voluntaria
 */
router.post("/", authenticateToken, async (req: Request, res: Response) => {
  try {
    const parsed = contributionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error });
    }

    const { amount, paymentMethod } = parsed.data;
    const userId = req.userId!;

    // Crear registro de contribución (pending hasta confirmar pago)
    const contribution = await prisma.contribution.create({
      data: {
        userId,
        amount,
        paymentMethod,
        status: "pending",
        paymentId: `temp-${Date.now()}`, // Se actualizará después del pago
      },
    });

    // Aquí irían las integraciones de pago
    // Por ahora retornamos el ID para procesar pago

    res.status(201).json({
      message: "Contribución iniciada",
      contribution,
      nextStep: `Proceder a pagar con ${paymentMethod}`,
    });
  } catch (error) {
    console.error("Error en contribución:", error);
    res.status(500).json({ error: "Error al procesar contribución" });
  }
});

/**
 * GET /api/contributions/status/:contributionId
 * Verificar estado de contribución
 */
router.get(
  "/status/:contributionId",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const { contributionId } = req.params;

      const contribution = await prisma.contribution.findUnique({
        where: { id: contributionId },
      });

      if (!contribution) {
        return res.status(404).json({ error: "Contribución no encontrada" });
      }

      // Si es "completed", actualizar usuario
      if (contribution.status === "completed") {
        await prisma.user.update({
          where: { id: contribution.userId },
          data: {
            hasContributed: true,
            isEligibleForPrizes: true,
          },
        });
      }

      res.json({
        status: contribution.status,
        amount: contribution.amount,
        currency: contribution.currency,
        message:
          contribution.status === "completed"
            ? "¡Contribución confirmada! Ahora eres elegible para premios"
            : "Pago en proceso",
      });
    } catch (error) {
      console.error("Error verificando estado:", error);
      res.status(500).json({ error: "Error al verificar estado" });
    }
  }
);

/**
 * GET /api/contributions/user/:userId
 * Ver historial de contribuciones del usuario
 */
router.get(
  "/user/:userId",
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      const contributions = await prisma.contribution.findMany({
        where: {
          userId,
          status: "completed",
        },
        orderBy: { timestamp: "desc" },
      });

      const total = contributions.reduce((sum, c) => sum + c.amount, 0);

      res.json({
        contributions,
        totalContributed: total,
        count: contributions.length,
      });
    } catch (error) {
      console.error("Error obteniendo contribuciones:", error);
      res.status(500).json({ error: "Error al obtener historial" });
    }
  }
);

/**
 * GET /api/contributions/stats
 * Estadísticas globales de contribuciones (público)
 */
router.get("/stats", async (req: Request, res: Response) => {
  try {
    const stats = await prisma.contribution.aggregate({
      where: { status: "completed" },
      _sum: { amount: true },
      _count: true,
    });

    const contributors = await prisma.user.count({
      where: { hasContributed: true },
    });

    res.json({
      totalContributed: stats._sum.amount || 0,
      totalContributions: stats._count,
      totalContributors: contributors,
      averageContribution: stats._count > 0
        ? Math.floor((stats._sum.amount || 0) / stats._count)
        : 0,
    });
  } catch (error) {
    console.error("Error obteniendo estadísticas:", error);
    res.status(500).json({ error: "Error al obtener estadísticas" });
  }
});

export default router;
```

### 3.3 Agregar ruta en index.ts

```typescript
import contributionsRoutes from "./routes/contributions.js";

// Después de las otras rutas:
app.use("/api/contributions", contributionsRoutes);
```

---

## PASO 4: Frontend - Modal de Contribución

**Componente ContributionModal.tsx:**
```typescript
import { useState } from "react";
import { api } from "../store/authStore";
import { Heart, Check } from "lucide-react";

interface ContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ContributionModal({
  isOpen,
  onClose,
  onSuccess,
}: ContributionModalProps) {
  const [amount, setAmount] = useState("300"); // ARS default
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const suggestedAmounts = [100, 300, 500, 1000];

  const handleContribute = async () => {
    if (!amount || Number(amount) < 100) {
      setError("El monto mínimo es $100 ARS");
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await api.post("/contributions", {
        amount: Number(amount) * 100, // convertir a centavos
        paymentMethod: "mercadopago", // O stripe según implementación
      });

      // Aquí iría redirección a Stripe/MercadoPago
      console.log("Contribución iniciada:", data);

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || "Error al procesar");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-400" />
          Apoya el Prode
        </h2>
        <p className="text-slate-400 mb-6">
          Tu contribución voluntaria permite ofrecer premios e incentivos a 
          todos los participantes.
        </p>

        {/* Montos sugeridos */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {suggestedAmounts.map((suggested) => (
            <button
              key={suggested}
              onClick={() => setAmount(suggested.toString())}
              className={`p-3 rounded-lg border-2 font-semibold transition ${
                amount === suggested.toString()
                  ? "bg-blue-500/20 border-blue-500 text-blue-300"
                  : "bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-500"
              }`}
            >
              ${suggested}
            </button>
          ))}
        </div>

        {/* Input personalizado */}
        <div className="mb-6">
          <label className="block text-sm text-slate-300 mb-2">
            Otro monto (ARS)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="100"
            max="100000"
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            placeholder="500"
          />
          <p className="text-xs text-slate-500 mt-1">
            Mínimo: $100 ARS
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Disclaimer */}
        <div className="mb-6 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded text-yellow-300 text-xs">
          ⚠️ <strong>Importante:</strong> Esta contribución es completamente 
          voluntaria y no es reembolsable. Solo podrás optar a premios si contribuyes.
        </div>

        {/* Botones */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition disabled:opacity-50"
          >
            No, gracias
          </button>
          <button
            onClick={handleContribute}
            disabled={isLoading}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {isLoading ? "Procesando..." : "Contribuir"}
          </button>
        </div>

        {/* Información */}
        <p className="text-center text-xs text-slate-500 mt-4">
          ✓ Pago seguro con MercadoPago
        </p>
      </div>
    </div>
  );
}
```

---

## PASO 5: Mostrar Estado de Contribución

**Actualizar Dashboard.tsx:**
```typescript
import { useQuery } from "@tanstack/react-query";

export default function Dashboard() {
  // ... código existente ...

  const { data: userContributions } = useQuery({
    queryKey: ["contributions"],
    queryFn: async () => {
      const { data } = await api.get(`/contributions/user/${user?.id}`);
      return data;
    },
  });

  return (
    <div>
      {/* Mostrar estado de contribución */}
      {userContributions?.totalContributed > 0 ? (
        <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-lg mb-4">
          <p className="text-green-400 text-sm">
            ✓ Eres elegible para premios
          </p>
          <p className="text-xs text-green-300">
            Contribución: ${(userContributions.totalContributed / 100).toFixed(2)} ARS
          </p>
        </div>
      ) : (
        <div className="bg-slate-700/50 border border-slate-600 p-4 rounded-lg mb-4">
          <p className="text-slate-300 text-sm mb-2">
            No has realizado contribución aún
          </p>
          <button
            onClick={() => setShowContributionModal(true)}
            className="text-blue-400 hover:underline text-sm"
          >
            Apoya el Prode y accede a premios →
          </button>
        </div>
      )}

      {/* Modal */}
      <ContributionModal
        isOpen={showContributionModal}
        onClose={() => setShowContributionModal(false)}
        onSuccess={() => {
          // Refetch contributions
          queryClient.invalidateQueries({ queryKey: ["contributions"] });
        }}
      />

      {/* Resto del dashboard... */}
    </div>
  );
}
```

---

## PASO 6: Publicar Información de Transparencia

**Nueva página: /api/public/stats**
```typescript
router.get("/public/stats", async (req: Request, res: Response) => {
  try {
    const stats = {
      platform: {
        totalUsers: await prisma.user.count(),
        totalPredictions: await prisma.prediction.count(),
        totalMatches: await prisma.match.count(),
      },
      contributions: {
        totalContributors: await prisma.user.count({
          where: { hasContributed: true }
        }),
        totalAmount: await prisma.contribution.aggregate({
          where: { status: "completed" },
          _sum: { amount: true }
        }),
      },
      transparency: {
        serverCost: 50, // ARS
        databaseCost: 20,
        paymentProcessing: "2.9% + $0.30",
        message: "Ver desglose detallado en /transparency"
      }
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Error obteniendo estadísticas" });
  }
});
```

---

## 📋 CHECKLIST DE IMPLEMENTACIÓN

- [ ] Crear archivo TERMINOS_CONDICIONES_ARGENTINA.md
- [ ] Crear archivo POLITICA_PRIVACIDAD.md
- [ ] Agregar campos legales a BD (termsAccepted, privacyAccepted)
- [ ] Actualizar ruta de registro para capturar aceptación
- [ ] Crear página pública de Términos y Condiciones
- [ ] Crear página pública de Política de Privacidad
- [ ] Agregar checkboxes en formulario de registro
- [ ] Crear modelo Contribution en Prisma
- [ ] Crear rutas de contribución en backend
- [ ] Crear modal de contribución en frontend
- [ ] Mostrar estado de contribución en dashboard
- [ ] Agregar página de transparencia
- [ ] Integrar Stripe o MercadoPago (cuando esté listo)
- [ ] Consultar con abogado antes de monetizar
- [ ] Publicar Términos en la app

---

## ⚖️ ANTES DE LANZAR - IMPORTANTE

**CONSULTA CON ABOGADO ARGENTINO** especializado en:
- Derecho Digital
- Derecho Comercial
- Protección de datos (Ley 25.326)

**Puntos a revisar:**
- Conformidad con leyes locales
- Obligaciones fiscales
- Cumplimiento normativo
- Protección de datos personales
- Términos de servicio adecuados
- Política de privacidad completa

**Costo estimado**: $500-2000 ARS (consultoría básica)

**Es fundamental hacerlo correctamente desde el inicio para evitar problemas legales después.**

---

Listo para implementar. ¿Necesitas ayuda con algún paso específico?
