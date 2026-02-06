import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setMsg("Ingresa un correo válido.");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const res = await api.post("/auth/forgot-password", { email: email.trim() });
      setMsg(res.data?.message || "Si el correo existe, te enviamos un enlace.");
    } catch (err) {
      // respuesta genérica para no filtrar si el correo existe
      setMsg("Si el correo existe, te enviamos un enlace.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #FFF5E1 0%, #FFFBF0 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 460 }}>
        <div style={{ background: "#fff", borderRadius: 24, padding: 26, boxShadow: "0 15px 30px rgba(93, 46, 26, 0.1)" }}>
          <h2 style={{ margin: 0, color: "#5D2E1A" }}>Recuperar contraseña</h2>
          <p style={{ color: "#777", marginTop: 8 }}>
            Escribe tu correo y te enviaremos un enlace para crear una nueva contraseña.
          </p>

          <form onSubmit={submit} style={{ marginTop: 18 }}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: "#5D2E1A", marginBottom: 8 }}>
              Correo electrónico
            </label>

            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="ejemplo@correo.com"
              style={{ width: "100%", padding: 14, borderRadius: 14, border: "2px solid #eee", background: "#FFF5E1", outline: "none", boxSizing: "border-box" }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{ width: "100%", marginTop: 14, padding: 14, borderRadius: 14, border: "none", background: "linear-gradient(135deg, #F4A300, #FF8C00)", color: "#fff", fontWeight: 800, cursor: "pointer", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Enviando..." : "Enviar enlace"}
            </button>

            {!!msg && (
              <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: "#F0FDF4", border: "1px solid #86EFAC", color: "#166534", fontSize: 14 }}>
                {msg}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate("/login")}
              style={{ width: "100%", marginTop: 12, padding: 12, borderRadius: 14, border: "2px solid #eee", background: "#fff", color: "#5D2E1A", fontWeight: 700, cursor: "pointer" }}
            >
              Volver a iniciar sesión
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
