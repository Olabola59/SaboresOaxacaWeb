import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [msg, setMsg] = useState("Verificando correo...");

  useEffect(() => {
    const token = params.get("token");

    if (!token) {
      setMsg("❌ Falta el token.");
      return;
    }

    api
      .get(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((res) => {
        const serverMsg = res?.data?.message || "✅ Correo verificado. Ya puedes iniciar sesión.";
        setMsg(serverMsg);

        setTimeout(() => navigate("/login"), 2000);
      })
      .catch((e) => {
        const serverMsg =
          e?.response?.data?.message ||
          (typeof e?.response?.data === "string" ? e.response.data : null) ||
          e.message;

        setMsg("❌ No se pudo verificar: " + serverMsg);
      });
  }, [params, navigate]);

  return (
    <div style={{ padding: 24 }}>
      <h2>{msg}</h2>
      <p style={{ color: "#666", marginTop: 8 }}>
        Si no funciona, revisa que el link tenga <b>?token=...</b>
      </p>
    </div>
  );
}
