import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Camera } from 'lucide-react';
import api from '../api/axios';
import { getUserId, clearAuth } from '../utils/authStorage';
import ProfilePreferences from '../components/ProfilePreferences';
import ProfileNotifications from '../components/ProfileNotifications';




export default function ProfilePage() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [usuario, setUsuario] = useState(null);
  const [stats, setStats] = useState({ totalComentarios: 0, totalLikesRecibidos: 0 });
  const [uploading, setUploading] = useState(false);

  //const [tab, setTab] = useState('perfil'); // 'perfil' | 'gustos' | 'notifs'
  const [tab, setTab] = useState('gustos');



  const userId = getUserId();

  const loadPerfil = async () => {
    if (!userId) {
      alert('No se encontró el usuario.');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const res = await api.get(`/usuarios/${userId}/perfil`);
      setUsuario(res.data?.usuario || null);
      setStats({
        totalComentarios: Number(res.data?.totalComentarios || 0),
        totalLikesRecibidos: Number(res.data?.totalLikesRecibidos || 0),
      });
    } catch (e) {
      console.error(e);
      alert('No se pudo cargar el perfil.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPerfil();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = () => {
    if (!window.confirm('¿Deseas cerrar sesión?')) return;
    clearAuth();
    localStorage.clear();
    navigate('/login');
  };

  const onPickFile = () => fileRef.current?.click();

  const onUpload = async (file) => {
    if (!file) return;
    if (!userId) return;

    const form = new FormData();
    form.append('file', file);

    setUploading(true);
    try {
      const res = await api.post(`/usuarios/${userId}/foto`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUsuario(res.data || usuario);
      alert('Foto actualizada ✅');
    } catch (e) {
      console.error(e);
      alert('Error subiendo foto.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <p style={{ padding: 20 }}>Cargando perfil...</p>
      </div>
    );
  }

  const nombre = usuario?.nombre || 'Usuario';
  const letra = nombre?.charAt(0)?.toUpperCase() || 'U';
  const foto = usuario?.foto ? `${api.defaults.baseURL?.replace('/api','') || ''}${usuario.foto}` : null;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backBtn}>
          <ArrowLeft size={22} />
        </button>
        <h2 style={{ margin: 0, color: '#5D2E1A' }}>Mi Perfil</h2>
        <button onClick={logout} style={styles.logoutBtn} title="Cerrar sesión">
          <LogOut size={20} />
        </button>
      </header>

      <div style={styles.card}>
        <div style={styles.avatarWrap}>
          {foto ? (
            <img src={foto} alt="Foto de perfil" style={styles.avatarImg} />
          ) : (
            <div style={styles.avatarFallback}>{letra}</div>
          )}

          <button onClick={onPickFile} style={styles.photoBtn} disabled={uploading}>
            <Camera size={18} />
            {uploading ? 'Subiendo...' : 'Cambiar foto'}
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => onUpload(e.target.files?.[0])}
          />
        </div>

        <div style={styles.info}>
          <div style={styles.name}>{nombre}</div>
          <div style={styles.email}>{usuario?.email || ''}</div>
        </div>
      </div>

      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statNum}>{stats.totalComentarios}</div>
          <div style={styles.statLbl}>Comentarios</div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statNum}>{stats.totalLikesRecibidos}</div>
          <div style={styles.statLbl}>Likes recibidos</div>
        </div>
      </div>

                {/* Tabs del perfil 
      <div style={{ margin: 16, background: "#fff", borderRadius: 18, padding: 12, boxShadow: "0 6px 18px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => setTab("perfil")}
            style={{
              ...styles.tabBtn,
              background: tab === "perfil" ? "#F4A300" : "rgba(244,163,0,0.12)",
              color: tab === "perfil" ? "#fff" : "#5D2E1A",
            }}
          >
            Perfil
          </button>

          <button
            onClick={() => setTab("gustos")}
            style={{
              ...styles.tabBtn,
              background: tab === "gustos" ? "#F4A300" : "rgba(244,163,0,0.12)",
              color: tab === "gustos" ? "#fff" : "#5D2E1A",
            }}
          >
            Mis gustos
          </button>

          <button
            onClick={() => setTab("notifs")}
            style={{
              ...styles.tabBtn,
              background: tab === "notifs" ? "#F4A300" : "rgba(244,163,0,0.12)",
              color: tab === "notifs" ? "#fff" : "#5D2E1A",
            }}
          >
            Notificaciones
          </button>
        </div>

        <div style={{ marginTop: 8 }}>
          {tab === "perfil" ? null : null}
          {tab === "gustos" ? <ProfilePreferences userId={userId} /> : null}
          {tab === "notifs" ? <ProfileNotifications userId={userId} /> : null}
        </div>
      </div>*/}

      {/* Sección Perfil + Tabs */}
      <div style={styles.tabsCard}>
        {/* Título fijo arriba (ya NO es botón) */}
        <div style={styles.sectionTitle}>Perfil</div>

        {/* Botones solo de gustos y notificaciones */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => setTab("gustos")}
            style={{
              ...styles.tabBtn,
              background: tab === "gustos" ? "#F4A300" : "rgba(244,163,0,0.12)",
              color: tab === "gustos" ? "#fff" : "#5D2E1A",
            }}
          >
            Mis gustos
          </button>

          <button
            onClick={() => setTab("notifs")}
            style={{
              ...styles.tabBtn,
              background: tab === "notifs" ? "#F4A300" : "rgba(244,163,0,0.12)",
              color: tab === "notifs" ? "#fff" : "#5D2E1A",
            }}
          >
            Notificaciones
          </button>
        </div>

        <div style={{ marginTop: 10 }}>
          {tab === "gustos" ? <ProfilePreferences userId={userId} /> : null}
          {tab === "notifs" ? <ProfileNotifications userId={userId} /> : null}

          {/* Si quieres que por default se vea algo cuando tab no sea gustos/notifs */}
          {tab !== "gustos" && tab !== "notifs" ? (
            <p style={{ marginTop: 12, color: "#5D2E1A99" }}>
              Selecciona una opción para ver tus gustos o tus notificaciones.
            </p>
          ) : null}
        </div>
      </div>




      <button onClick={loadPerfil} style={styles.reloadBtn}>Actualizar</button>
    </div>
  );
}



const styles = {
  container: { minHeight: '100vh', background: '#FFF5E1' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, background: '#FFF', boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    position: 'sticky', top: 0, zIndex: 10
  },
  backBtn: { border: 'none', background: 'transparent', cursor: 'pointer' },
  logoutBtn: { border: 'none', background: 'transparent', cursor: 'pointer', color: '#B83227' },
  card: {
    margin: 16, background: '#FFF', borderRadius: 20, padding: 16,
    boxShadow: '0 6px 18px rgba(0,0,0,0.06)'
  },
  avatarWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 },
  avatarImg: { width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', border: '3px solid #F4A300' },
  avatarFallback: {
    width: 110, height: 110, borderRadius: '50%',
    background: 'linear-gradient(135deg, #F4A300, #FF8C00)',
    color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 44, fontWeight: 900
  },
  photoBtn: {
    border: 'none', borderRadius: 14, padding: '10px 14px',
    background: 'rgba(244,163,0,0.12)', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#5D2E1A'
  },
  info: { textAlign: 'center', marginTop: 10 },
  name: { fontSize: 20, fontWeight: 900, color: '#5D2E1A' },
  email: { fontSize: 13, color: '#5D2E1A99' },
  statsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, margin: 16 },
  statCard: {
    background: '#FFF', borderRadius: 18, padding: 14,
    boxShadow: '0 6px 18px rgba(0,0,0,0.06)', textAlign: 'center'
  },
  statNum: { fontSize: 22, fontWeight: 900, color: '#F4A300' },
  statLbl: { fontSize: 12, fontWeight: 700, color: '#5D2E1A99' },
  reloadBtn: {
    width: 'calc(100% - 32px)', margin: '0 16px 20px',
    border: 'none', borderRadius: 16, padding: 14,
    background: '#F4A300', color: '#FFF', fontWeight: 900, cursor: 'pointer'
  },

    tabBtn: {
    border: "none",
    borderRadius: 14,
    padding: "12px 12px",
    fontWeight: 900,
    cursor: "pointer",
    flex: 1
  },

  tabsCard: {
  margin: 16,
  background: "#fff",
  borderRadius: 18,
  padding: 12,
  boxShadow: "0 6px 18px rgba(0,0,0,0.06)"
},
sectionTitle: {
  fontSize: 14,
  fontWeight: 900,
  color: "#5D2E1A",
  marginBottom: 10,
  paddingLeft: 4
}


};
