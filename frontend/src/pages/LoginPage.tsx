import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HardHat } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@sitemanager.local");
  const [password, setPassword] = useState("admin");
  const [error, setError] = useState("");

  const { login, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.search.includes("reset=1")) {
      localStorage.clear();
      sessionStorage.clear();
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      console.error(err);

      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Identifiants incorrects ou serveur indisponible."
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-blue-600 p-4 rounded-full text-white mb-4">
            <HardHat size={34} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            SiteManager OS
          </h1>

          <p className="text-sm text-slate-500">
            Gestion de site & chantier
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Email
            </label>

            <input
              type="email"
              className="w-full rounded-lg border border-slate-300 p-3"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Mot de passe
            </label>

            <input
              type="password"
              className="w-full rounded-lg border border-slate-300 p-3"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 text-white font-bold p-3"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}