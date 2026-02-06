import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ProfileNotifications({ userId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await api.get(`/notificaciones/usuario/${userId}`);
      setItems(res.data || []);
    } catch (e) {
      console.error(e);
      setMsg("No se pudieron cargar tus notificaciones.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notificaciones/${id}/leer`);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, leido: true } : n)));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <p style={{ padding: 12 }}>Cargando notificaciones...</p>;

  return (
    <div style={{ marginTop: 12 }}>
      <h3 style={{ margin: "0 0 6px", color: "#5D2E1A" }}>Notificaciones</h3>

      {msg && (
        <div style={{ margin: "10px 0", padding: 10, border: "1px solid #ddd", borderRadius: 12, background: "#fff" }}>
          {msg}
        </div>
      )}

      {items.length === 0 ? (
        <p style={{ opacity: 0.8, color: "#5D2E1A" }}>Aún no tienes notificaciones.</p>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {items.map((n) => (
            <div
              key={n.id}
              style={{
                border: "1px solid #e5e5e5",
                borderRadius: 18,
                padding: 12,
                background: n.leido ? "#fff" : "#fff8e9",
                boxShadow: "0 6px 18px rgba(0,0,0,0.06)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <strong style={{ color: "#5D2E1A" }}>{n.titulo}</strong>
                {!n.leido && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    style={{
                      border: "none",
                      borderRadius: 12,
                      padding: "8px 10px",
                      background: "#F4A300",
                      color: "#fff",
                      fontWeight: 900,
                      cursor: "pointer"
                    }}
                  >
                    Marcar leída
                  </button>
                )}
              </div>
              <p style={{ marginBottom: 6, color: "#5D2E1A" }}>{n.mensaje}</p>
              <small style={{ opacity: 0.75, color: "#5D2E1A" }}>
                {n.fechaEnvio || n.fecha_envio || ""}
              </small>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={load}
        style={{
          marginTop: 12,
          border: "none",
          borderRadius: 14,
          padding: "10px 14px",
          background: "rgba(244,163,0,0.14)",
          cursor: "pointer",
          fontWeight: 900,
          color: "#5D2E1A"
        }}
      >
        Recargar notificaciones
      </button>
    </div>
  );
}
