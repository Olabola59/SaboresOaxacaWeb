import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ProfilePreferences({ userId }) {
  const [allKeywords, setAllKeywords] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setMsg("");
    try {
      const [kwRes, prefRes] = await Promise.all([
        api.get("/palabras-clave"),
        api.get(`/preferencias/usuarios/${userId}`),
      ]);

      setAllKeywords(kwRes.data || []);

      // Soporta varias formas de respuesta
      const ids = new Set((prefRes.data || []).map((x) =>
        x?.palabra?.id ?? x?.palabraId ?? x?.id
      ));
      setSelectedIds(ids);
    } catch (e) {
      console.error(e);
      setMsg("No se pudieron cargar tus gustos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const toggleKeyword = async (keywordId) => {
    if (!userId) return;
    setMsg("");
    setSavingId(keywordId);

    const isSelected = selectedIds.has(keywordId);

    try {
      if (!isSelected) {
        await api.post(`/preferencias/usuarios/${userId}/add`, { palabraId: keywordId });
        setSelectedIds(new Set([...selectedIds, keywordId]));
        setMsg("Gusto agregado ✅");
      } else {
        await api.delete(`/preferencias/usuarios/${userId}/remove/${keywordId}`);
        const next = new Set(selectedIds);
        next.delete(keywordId);
        setSelectedIds(next);
        setMsg("Gusto eliminado ✅");
      }
    } catch (e) {
      console.error(e);
      setMsg("No se pudo guardar el cambio. Intenta otra vez.");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <p style={{ padding: 12 }}>Cargando gustos...</p>;

  return (
    <div style={{ marginTop: 12 }}>
      <h3 style={{ margin: "0 0 6px", color: "#5D2E1A" }}>Mis gustos</h3>
      <p style={{ marginTop: 0, opacity: 0.75, color: "#5D2E1A" }}>
        Elige palabras clave para que te lleguen correos cuando se agreguen platillos o restaurantes que coincidan.
      </p>

      {msg && (
        <div style={{ margin: "10px 0", padding: 10, border: "1px solid #ddd", borderRadius: 12, background: "#fff" }}>
          {msg}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {allKeywords.map((k) => {
          const active = selectedIds.has(k.id);
          const busy = savingId === k.id;

          return (
            <button
              key={k.id}
              onClick={() => toggleKeyword(k.id)}
              disabled={busy}
              style={{
                padding: "8px 12px",
                borderRadius: 999,
                border: "1px solid #ccc",
                cursor: busy ? "not-allowed" : "pointer",
                opacity: busy ? 0.65 : 1,
                background: active ? "#5D2E1A" : "#fff",
                color: active ? "#fff" : "#5D2E1A",
                fontWeight: 800
              }}
              title={active ? "Quitar" : "Agregar"}
            >
              {busy ? "Guardando..." : k.nombre}
            </button>
          );
        })}
      </div>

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
        Recargar gustos
      </button>
    </div>
  );
}
