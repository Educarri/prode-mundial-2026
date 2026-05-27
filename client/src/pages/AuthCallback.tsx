import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAccessToken, fetchMe } = useAuthStore();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const token = searchParams.get("token");
    const error = searchParams.get("error");

    if (error || !token) {
      navigate("/auth?error=1", { replace: true });
      return;
    }

    setAccessToken(token);
    fetchMe()
      .then(() => navigate("/dashboard", { replace: true }))
      .catch(() => navigate("/auth?error=1", { replace: true }));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">⚽</div>
        <p className="text-slate-300 text-sm">Iniciando sesión...</p>
      </div>
    </div>
  );
}
