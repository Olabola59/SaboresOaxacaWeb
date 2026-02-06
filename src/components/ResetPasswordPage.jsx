import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const token = useMemo(() => params.get("token") || "", [params]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    if (!token) {
      setMsg("Token inválido.");
      return;
    }
    if (password.length < 6) {
      setMsg("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setMsg("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const res = await api.post("/auth/reset-password", { token, password });
      setMsg(res.data?.message || "Contraseña actualizada ✅");
      setTimeout(() => navigate("/login"), 900);
    } catch (err) {
      const m = err?.response?.data?.message || "Error restableciendo contraseña.";
      setMsg(m);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #FFF5E1 0%, #FFFBF0 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 460 }}>
        <div style={{ background: "#fff", borderRadius: 24, padding: 26, boxShadow: "0 15px 30px rgba(93, 46, 26, 0.1)" }}>
          <h2 style={{ margin: 0, color: "#5D2E1A" }}>Nueva contraseña</h2>
          <p style={{ color: "#777", marginTop: 8 }}>
            Crea una contraseña nueva para tu cuenta.
          </p>

          <form onSubmit={submit} style={{ marginTop: 18 }}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: "#5D2E1A", marginBottom: 8 }}>
              Nueva contraseña
            </label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="******"
              style={{ width: "100%", padding: 14, borderRadius: 14, border: "2px solid #eee", background: "#FFF5E1", outline: "none", boxSizing: "border-box" }}
            />

            <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: "#5D2E1A", marginBottom: 8, marginTop: 14 }}>
              Confirmar contraseña
            </label>
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              type="password"
              placeholder="******"
              style={{ width: "100%", padding: 14, borderRadius: 14, border: "2px solid #eee", background: "#FFF5E1", outline: "none", boxSizing: "border-box" }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", marginTop: 16, padding: 14, borderRadius: 14, border: "none", background: "linear-gradient(135deg, #F4A300, #FF8C00)", color: "#fff", fontWeight: 800, cursor: "pointer", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Guardando..." : "Actualizar contraseña"}
            </button>

            {!!msg && (
              <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: "#FFF7ED", border: "1px solid #FDBA74", color: "#9A3412", fontSize: 14 }}>
                {msg}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
