import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { Mail, Lock, User, AlertCircle, Loader } from "lucide-react";
import clsx from "clsx";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, register, error, isLoading, clearError } = useAuthStore();

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Limpiar error del campo al escribir
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.email) {
      errors.email = "Email requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Email inválido";
    }

    if (!isLogin) {
      if (!formData.username) {
        errors.username = "Username requerido";
      } else if (formData.username.length < 3) {
        errors.username = "Username mínimo 3 caracteres";
      }

      if (!formData.password) {
        errors.password = "Contraseña requerida";
      } else if (formData.password.length < 8) {
        errors.password = "Contraseña mínimo 8 caracteres";
      } else if (!/[A-Z]/.test(formData.password)) {
        errors.password = "Necesita mayúscula";
      } else if (!/[0-9]/.test(formData.password)) {
        errors.password = "Necesita número";
      }

      if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = "Las contraseñas no coinciden";
      }
    } else {
      if (!formData.password) {
        errors.password = "Contraseña requerida";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!validateForm()) return;

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.email, formData.username, formData.password);
      }
      navigate("/dashboard");
    } catch (err) {
      // El error ya está en el store
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    });
    setValidationErrors({});
    clearError();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-block mb-4 p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
            <div className="text-3xl">🏆</div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Mundial 2026</h1>
          <p className="text-slate-400 text-sm">Predice resultados y compite globalmente</p>
        </div>

        {/* Card */}
        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700 rounded-2xl p-8 shadow-2xl">
          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3 animate-shake">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={clsx(
                    "w-full pl-10 pr-4 py-2.5 bg-slate-700/50 border rounded-lg",
                    "text-white placeholder-slate-500 outline-none transition",
                    "focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
                    validationErrors.email && "border-red-500"
                  )}
                  placeholder="tu@email.com"
                  disabled={isLoading}
                />
              </div>
              {validationErrors.email && (
                <p className="mt-1.5 text-xs text-red-400">{validationErrors.email}</p>
              )}
            </div>

            {/* Username (solo en registro) */}
            {!isLogin && (
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-2">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className={clsx(
                      "w-full pl-10 pr-4 py-2.5 bg-slate-700/50 border rounded-lg",
                      "text-white placeholder-slate-500 outline-none transition",
                      "focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
                      validationErrors.username && "border-red-500"
                    )}
                    placeholder="tu_username"
                    disabled={isLoading}
                  />
                </div>
                {validationErrors.username && (
                  <p className="mt-1.5 text-xs text-red-400">{validationErrors.username}</p>
                )}
              </div>
            )}

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={clsx(
                    "w-full pl-10 pr-4 py-2.5 bg-slate-700/50 border rounded-lg",
                    "text-white placeholder-slate-500 outline-none transition",
                    "focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
                    validationErrors.password && "border-red-500"
                  )}
                  placeholder="••••••••"
                  disabled={isLoading}
                />
              </div>
              {validationErrors.password && (
                <p className="mt-1.5 text-xs text-red-400">{validationErrors.password}</p>
              )}
              {!isLogin && (
                <p className="mt-1.5 text-xs text-slate-500">
                  Min 8 caracteres, mayúscula, número
                </p>
              )}
            </div>

            {/* Confirm Password (solo en registro) */}
            {!isLogin && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-300 mb-2">
                  Confirmar Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={clsx(
                      "w-full pl-10 pr-4 py-2.5 bg-slate-700/50 border rounded-lg",
                      "text-white placeholder-slate-500 outline-none transition",
                      "focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
                      validationErrors.confirmPassword && "border-red-500"
                    )}
                    placeholder="••••••••"
                    disabled={isLoading}
                  />
                </div>
                {validationErrors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-red-400">{validationErrors.confirmPassword}</p>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={clsx(
                "w-full py-2.5 px-4 rounded-lg font-semibold transition",
                "bg-gradient-to-r from-blue-500 to-purple-600",
                "text-white hover:opacity-90",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "flex items-center justify-center gap-2 mt-6"
              )}
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Procesando...
                </>
              ) : (
                isLogin ? "Iniciar Sesión" : "Registrarse"
              )}
            </button>
          </form>

          {/* Toggle */}
          <div className="mt-6 text-center border-t border-slate-700 pt-6">
            <p className="text-slate-400 text-sm">
              {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
              <button
                type="button"
                onClick={toggleMode}
                disabled={isLoading}
                className="text-blue-400 hover:text-blue-300 font-semibold transition"
              >
                {isLogin ? "Registrarse" : "Iniciar Sesión"}
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-500 text-xs mt-6">
          Copa Mundial FIFA 2026 • Predictor
        </p>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
}
