import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Plus, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { tipoLugarService } from '../services/tipoLugarService';
import { platilloService } from '../services/platilloService';
import { getUserId } from '../utils/authStorage';
import { preferenciaService } from '../services/preferenciaService';


const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const MOMENTOS_DIA = [
  { value: 'DESAYUNO', label: 'Desayuno' },
  { value: 'COMIDA', label: 'Comida' },
  { value: 'CENA', label: 'Cena' },
];

// helper para platillo vacío
/*const createEmptyPlatillo = () => ({
  nombre: '',
  descripcion: '',
  precio: '',
  categoria: 'Tradicional',
  ingredientesText: '', // UI: "quesillo, tasajo, frijol"
  historia: '',
  foto: '',
  momentoDia: 'COMIDA', // ✅ nuevo (match enum backend)
  palabraIds: [], // preferencias (IDs)
});*/






const createEmptyPlatillo = () => ({
  nombre: '',
  descripcion: '',
  precio: '',
  categoria: 'Tradicional',
  ingredientesText: '',
  historia: '',
  // ❌ ya no foto URL
  fotoFile: null,          // ✅ archivo real
  fotoPreview: '',         // ✅ para mostrar preview
  momentoDia: 'COMIDA',
  palabraIds: [],
});



export default function CrearLugarPage() {
  const navigate = useNavigate();

  // ✅ selector (nuevo): crear establecimiento o crear platillo en un establecimiento existente
  const [modoCreacion, setModoCreacion] = useState('ESTABLECIMIENTO'); // 'ESTABLECIMIENTO' | 'PLATILLO'

  // ✅ para crear platillo en un lugar existente
  const [lugares, setLugares] = useState([]);
  const [isLoadingLugares, setIsLoadingLugares] = useState(false);
  const [lugarSeleccionadoId, setLugarSeleccionadoId] = useState('');

  const [tipos, setTipos] = useState([]);
  const [isLoadingTipos, setIsLoadingTipos] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    direccion: '',
    telefono: '',
    latitud: 17.0654,
    longitud: -96.7236,
    tipoLugarId: '',
  });

  // ✅ Horario con switch por día
  const [horarios, setHorarios] = useState(
    DIAS.map((dia) => ({ dia, activo: true, apertura: '09:00', cierre: '20:00' }))
  );

  // ✅ Platillos en la misma pantalla
  const [platillos, setPlatillos] = useState([createEmptyPlatillo()]);


  const [palabrasClave, setPalabrasClave] = useState([]);
  const [isLoadingPalabrasClave, setIsLoadingPalabrasClave] = useState(false);

/*
  const setPlatilloFotoFile = (idx, file) => {
    setPlatillos((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;

        const preview = file ? URL.createObjectURL(file) : '';
        return { ...p, fotoFile: file || null, fotoPreview: preview };
      })
    );
  };*/

  const setPlatilloFotoFile = (idx, file) => {
    setPlatillos((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;

        // ✅ revoca preview anterior si existía
        if (p.fotoPreview) URL.revokeObjectURL(p.fotoPreview);

        const preview = file ? URL.createObjectURL(file) : '';
        return { ...p, fotoFile: file || null, fotoPreview: preview };
      })
    );
  };




  useEffect(() => {
    return () => {
      platillos.forEach((p) => {
        if (p.fotoPreview) URL.revokeObjectURL(p.fotoPreview);
      });
    };
  }, [platillos]);




  useEffect(() => {
    (async () => {
      try {
        setIsLoadingPalabrasClave(true);
        const res = await api.get('/palabras-clave');
        const arr = Array.isArray(res.data) ? res.data : [];
        setPalabrasClave(arr);
      } catch (e) {
        console.error(e);
        alert('No se pudieron cargar las palabras clave.');
      } finally {
        setIsLoadingPalabrasClave(false);
      }
    })();
  }, []);




  useEffect(() => {
    (async () => {
      try {
        setIsLoadingTipos(true);
        const data = await tipoLugarService.getAll();
        const arr = Array.isArray(data) ? data : [];
        setTipos(arr);

        if (arr.length && !form.tipoLugarId) {
          setForm((prev) => ({ ...prev, tipoLugarId: String(arr[0].id) }));
        }
      } catch (e) {
        console.error(e);
        alert('No se pudieron cargar los tipos de lugar.');
      } finally {
        setIsLoadingTipos(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ si el usuario elige "Platillo", cargamos los establecimientos (lugares) de la BD
  useEffect(() => {
    (async () => {
      if (modoCreacion !== 'PLATILLO') return;
      try {
        setIsLoadingLugares(true);
        const res = await api.get('/lugares');
        const arr = Array.isArray(res.data) ? res.data : [];
        setLugares(arr);

        // auto-seleccionar el primero si existe
        if (arr.length && !lugarSeleccionadoId) {
          setLugarSeleccionadoId(String(arr[0].id));
        }
      } catch (e) {
        console.error(e);
        alert('No se pudieron cargar los establecimientos existentes.');
      } finally {
        setIsLoadingLugares(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modoCreacion]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateHorario = (idx, key, value) => {
    setHorarios((prev) => prev.map((h, i) => (i === idx ? { ...h, [key]: value } : h)));
  };

  const toggleDia = (idx) => {
    setHorarios((prev) =>
      prev.map((h, i) => {
        if (i !== idx) return h;
        const nextActivo = !h.activo;
        return {
          ...h,
          activo: nextActivo,
          // si lo apagas, “limpia” horas
          apertura: nextActivo ? h.apertura || '09:00' : '',
          cierre: nextActivo ? h.cierre || '20:00' : '',
        };
      })
    );
  };

  const addPlatillo = () => setPlatillos((prev) => [...prev, createEmptyPlatillo()]);
  const removePlatillo = (idx) => {
    setPlatillos((prev) => {
      if (prev.length === 1) return prev; // mínimo 1
      return prev.filter((_, i) => i !== idx);
    });
  };
  const setPlatilloField = (idx, key, value) => {
    setPlatillos((prev) => prev.map((p, i) => (i === idx ? { ...p, [key]: value } : p)));
  };


  const togglePlatilloPalabra = (idx, palabraId) => {
    setPlatillos((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        const current = Array.isArray(p.palabraIds) ? p.palabraIds : [];
        const next = current.includes(palabraId)
          ? current.filter((id) => id !== palabraId)
          : [...current, palabraId];
        return { ...p, palabraIds: next };
      })
    );
  };




  // ✅ valida horarios (solo los días activos)
  const horariosInvalidos = useMemo(() => {
    return horarios
      .filter((h) => h.activo)
      .some((h) => h.apertura && h.cierre && h.apertura >= h.cierre);
  }, [horarios]);

  const normalizeIngredientes = (ingredientesText) => {
    return String(ingredientesText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const buildHorariosPayload = () => {
    return horarios
      .filter((h) => h.activo)
      .map((h) => ({
        dia: h.dia,
        apertura: h.apertura,
        cierre: h.cierre,
      }));
  };

  /*const buildPlatillosPayload = () => {
    return platillos.map((p) => ({
      nombre: p.nombre.trim(),
      descripcion: p.descripcion.trim(),
      precio: p.precio === '' ? null : Number(p.precio),
      categoria: (p.categoria || 'Tradicional').trim(),
      ingredientes: normalizeIngredientes(p.ingredientesText),
      historia: p.historia.trim(),
      foto: p.foto.trim() || null,
      momentoDia: p.momentoDia || 'COMIDA',
      palabraIds: Array.isArray(p.palabraIds) ? p.palabraIds : [],
    }));
  };*/

  const buildPlatillosPayload = () => {
  return platillos.map((p) => ({
    nombre: p.nombre.trim(),
    descripcion: p.descripcion.trim(),
    precio: p.precio === '' ? null : Number(p.precio),
    categoria: (p.categoria || 'Tradicional').trim(),
    ingredientes: normalizeIngredientes(p.ingredientesText),
    historia: p.historia.trim(),
    momentoDia: p.momentoDia || 'COMIDA',
    palabraIds: Array.isArray(p.palabraIds) ? p.palabraIds : [],
  }));
};


  const validatePlatillos = () => {
    const validos = platillos.filter((p) => p.nombre.trim().length > 0);
    if (validos.length === 0) {
      alert('Agrega al menos 1 platillo (con nombre).');
      return false;
    }

    for (const p of platillos) {
      if (p.nombre.trim() && p.precio !== '' && Number.isNaN(Number(p.precio))) {
        alert(`Precio inválido en platillo: "${p.nombre}"`);
        return false;
      }
    }

    for (const p of platillos) {
      if (p.nombre.trim() && !['DESAYUNO', 'COMIDA', 'CENA'].includes(p.momentoDia)) {
        alert(`Selecciona "Momento del día" en platillo: "${p.nombre}"`);
        return false;
      }
    }

    return true;
  };



    const KEYWORD_GROUPS = [
      { title: '🔥 Método de cocción', names: ['asado','frito','hervido','horneado','al vapor','a la plancha','empanizado'] },
      { title: '🌡 Temperatura', names: ['frío','caliente'] },
      { title: '🍽 Estilo', names: ['tradicional','gourmet','casero','callejero'] },
      { title: '🌶 Sabor / perfil', names: ['picante','dulce','salado','ácido','ahumado'] },
      { title: '🥩 Proteína / base', names: ['res','pollo','cerdo','mariscos','vegetariano','vegano'] },
    ];

    const normalize = (s) =>
      String(s || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const palabrasByName = useMemo(() => {
      const map = new Map();
      (palabrasClave || []).forEach((k) => map.set(normalize(k.nombre), k));
      return map;
    }, [palabrasClave]);

    const groupedKeywords = useMemo(() => {
      return KEYWORD_GROUPS
        .map((g) => ({
          title: g.title,
          items: g.names.map((n) => palabrasByName.get(normalize(n))).filter(Boolean),
        }))
        .filter((g) => g.items.length);
    }, [palabrasByName]);





  const onSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const usuarioId = getUserId();
    if (!usuarioId) {
      alert('No se encontró el usuario (cierra sesión e inicia de nuevo).');
      return;
    }

    // ===================== MODO 1: CREAR ESTABLECIMIENTO =====================
    if (modoCreacion === 'ESTABLECIMIENTO') {
      if (!form.nombre.trim() || !form.direccion.trim() || !form.tipoLugarId) {
        alert('Faltan campos obligatorios: nombre, dirección y tipo de lugar.');
        return;
        
      }

      const horariosPayload = buildHorariosPayload();
      if (horariosPayload.length === 0) {
        alert('Activa al menos 1 día de atención.');
        return;
      }

      if (horariosInvalidos) {
        alert('Revisa el horario: la apertura debe ser antes del cierre.');
        return;
      }

      if (!validatePlatillos()) return;

      const platillosPayload = buildPlatillosPayload().filter((p) => p.nombre && p.nombre.trim());

      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        direccion: form.direccion.trim(),
        latitud: Number(form.latitud),
        longitud: Number(form.longitud),
        telefono: form.telefono.trim(),
        tipoLugarId: Number(form.tipoLugarId),
        usuarioId,
        horario: horariosPayload,
        platillos: platillosPayload,
      };

      try {
        setIsSaving(true);
        const res = await api.post('/lugares/crear-completo', payload);



        const createdLugar = res.data;
        const createdPlatillos = Array.isArray(createdLugar?.platillos) ? createdLugar.platillos : [];

        // platillos válidos que sí mandaste
        const validPlatillosUI = platillos.filter((x) => x.nombre && x.nombre.trim());

        // sube foto por nombre
        await Promise.all(
          validPlatillosUI.map(async (uiP) => {
            if (!uiP.fotoFile) return;

            const match = createdPlatillos.find(
              (cp) => String(cp?.nombre || '').trim() === String(uiP.nombre || '').trim()
            );
            if (!match?.id) return;

            await platilloService.uploadFoto(match.id, uiP.fotoFile);
          })
        );





        const nombreCreado = res.data?.nombre || payload.nombre;
        alert(`Lugar creado: ${nombreCreado}\nPlatillos enviados: ${platillosPayload.length}`);
        navigate('/map');
      } catch (err) {
        console.error(err);
        const msg =
          err?.response?.data?.message ||
          (typeof err?.response?.data === 'string' ? err.response.data : '') ||
          err.message ||
          'Error al crear lugar';
        alert(msg);
      } finally {
        setIsSaving(false);
      }
      return;
    }

    // ===================== MODO 2: CREAR PLATILLO EN ESTABLECIMIENTO EXISTENTE =====================
    if (!lugarSeleccionadoId) {
      alert('Selecciona un establecimiento para asociar el/los platillo(s).');
      return;
    }

    if (!validatePlatillos()) return;

    //const platillosPayload = buildPlatillosPayload().filter((p) => p.nombre && p.nombre.trim());
    //const platillosPayload = buildPlatillosPayload();
    const lugarId = Number(lugarSeleccionadoId);
    
    /*

    try {
      setIsSaving(true);

      const validPlatillos = platillosPayload.filter((p) => p.nombre && p.nombre.trim());

      await Promise.all(
        validPlatillos.map(async (p) => {
          const { palabraIds, ...payloadPlatillo } = p;

          const creado = await platilloService.create({
            ...payloadPlatillo,
            lugar: { id: lugarId },
          });

          const platilloId = creado?.id;
          //if (!platilloId) return;
          if (platilloId && p.fotoFile) {
            await platilloService.uploadFoto(platilloId, p.fotoFile);
          }

          if (Array.isArray(palabraIds) && palabraIds.length) {
            await Promise.all(
              palabraIds.map((palabraId) =>
                preferenciaService.agregarAPlatillo(platilloId, palabraId)
              )
            );
          }
        })
      );

      const lugarNombre = lugares.find((x) => String(x.id) === String(lugarSeleccionadoId))?.nombre;

      alert(
        `Platillo(s) creado(s): ${validPlatillos.length}` +
          (lugarNombre ? `\nEstablecimiento: ${lugarNombre}` : '')
      );

      navigate('/map');
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === 'string' ? err.response.data : '') ||
        err.message ||
        'Error al crear platillo';
      alert(msg);
    } finally {
      setIsSaving(false);
    }

    return; */// ✅ importantísimo: para que ya no siga el flujo
  
    try {
      setIsSaving(true);

      const validPlatillosUI = platillos.filter((x) => x.nombre && x.nombre.trim());
      const validPlatillosPayload = buildPlatillosPayload().filter((x) => x.nombre && x.nombre.trim());

      await Promise.all(
        validPlatillosPayload.map(async (payloadPlatillo, i) => {
          const uiPlatillo = validPlatillosUI[i];

          const { palabraIds, ...payloadSinPrefs } = payloadPlatillo;

          const creado = await platilloService.create({
            ...payloadSinPrefs,
            lugar: { id: lugarId },
          });

          const platilloId = creado?.id;
          if (!platilloId) return;

          // ✅ subir foto real
          if (uiPlatillo?.fotoFile) {
            await platilloService.uploadFoto(platilloId, uiPlatillo.fotoFile);
          }

          // ✅ palabras clave
          if (Array.isArray(palabraIds) && palabraIds.length) {
            await Promise.all(
              palabraIds.map((palabraId) =>
                preferenciaService.agregarAPlatillo(platilloId, palabraId)
              )
            );
          }
        })
      );

      const lugarNombre = lugares.find((x) => String(x.id) === String(lugarSeleccionadoId))?.nombre;

      alert(
        `Platillo(s) creado(s): ${validPlatillosPayload.length}` +
          (lugarNombre ? `\nEstablecimiento: ${lugarNombre}` : '')
      );

      navigate('/map');
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === 'string' ? err.response.data : '') ||
        err.message ||
        'Error al crear platillo';
      alert(msg);
    } finally {
      setIsSaving(false);
    }

    return;

  
  
  }


  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton} type="button">
          <ArrowLeft size={22} />
        </button>
        <h1 style={styles.title}>
          {modoCreacion === 'ESTABLECIMIENTO'
            ? 'Crear Establecimiento'
            : 'Crear Platillo (en establecimiento existente)'}
        </h1>
      </header>

      <form style={styles.form} onSubmit={onSubmit}>
        {/* ===================== SELECTOR (NUEVO) ===================== */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>¿Qué deseas crear?</div>
          <div style={styles.modeRow}>
            <button
              type="button"
              style={styles.modeButton(modoCreacion === 'ESTABLECIMIENTO')}
              onClick={() => setModoCreacion('ESTABLECIMIENTO')}
            >
              Establecimiento
            </button>
            <button
              type="button"
              style={styles.modeButton(modoCreacion === 'PLATILLO')}
              onClick={() => setModoCreacion('PLATILLO')}
            >
              Platillo
            </button>
          </div>
          <div style={styles.muted}>
            {modoCreacion === 'ESTABLECIMIENTO'
              ? 'Registrarás un nuevo lugar (y sus platillos) en la plataforma.'
              : 'Selecciona un establecimiento existente y agrega uno o más platillos.'}
          </div>
        </div>

        {/* ===================== ESTABLECIMIENTO ===================== */}
        {modoCreacion === 'ESTABLECIMIENTO' && (
          <div style={styles.card}>
            <div style={styles.cardTitle}>Datos del establecimiento</div>

            <label style={styles.label}>Nombre *</label>
            <input
              style={styles.input}
              value={form.nombre}
              onChange={(e) => setField('nombre', e.target.value)}
              placeholder="Ej: Tlayudas Doña Chona"
            />

            <label style={styles.label}>Descripción</label>
            <textarea
              style={{ ...styles.input, minHeight: 90 }}
              value={form.descripcion}
              onChange={(e) => setField('descripcion', e.target.value)}
              placeholder="Describe el lugar"
            />

            <label style={styles.label}>Dirección *</label>
            <input
              style={styles.input}
              value={form.direccion}
              onChange={(e) => setField('direccion', e.target.value)}
              placeholder="Calle, número, colonia"
            />

            <label style={styles.label}>Teléfono</label>
            <input
              style={styles.input}
              value={form.telefono}
              onChange={(e) => setField('telefono', e.target.value)}
              placeholder="951..."
            />

            <div style={styles.row}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Latitud</label>
                <input
                  style={styles.input}
                  type="number"
                  step="0.000001"
                  value={form.latitud}
                  onChange={(e) => setField('latitud', e.target.value)}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Longitud</label>
                <input
                  style={styles.input}
                  type="number"
                  step="0.000001"
                  value={form.longitud}
                  onChange={(e) => setField('longitud', e.target.value)}
                />
              </div>
            </div>

            <label style={styles.label}>Tipo de lugar *</label>
            {isLoadingTipos ? (
              <div style={styles.muted}>Cargando tipos...</div>
            ) : (
              <select
                style={styles.input}
                value={form.tipoLugarId}
                onChange={(e) => setField('tipoLugarId', e.target.value)}
              >
                {tipos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nombre}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* ===================== SELECCIONAR ESTABLECIMIENTO (MODO PLATILLO) ===================== */}
        {modoCreacion === 'PLATILLO' && (
          <div style={styles.card}>
            <div style={styles.cardTitle}>Selecciona el establecimiento</div>
            {isLoadingLugares ? (
              <div style={styles.muted}>Cargando establecimientos...</div>
            ) : (
              <select
                style={styles.input}
                value={lugarSeleccionadoId}
                onChange={(e) => setLugarSeleccionadoId(e.target.value)}
              >
                {lugares.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nombre}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* ===================== HORARIO ===================== */}
        {modoCreacion === 'ESTABLECIMIENTO' && (
          <div style={styles.card}>
            <div style={styles.cardTitle}>Horarios y Servicios</div>
            <div style={styles.muted}>¿Cuándo atiendes y qué servicios ofreces?</div>

            {horariosInvalidos && (
              <div style={styles.warn}>⚠️ Hay días donde la apertura es igual o mayor al cierre.</div>
            )}

            <div style={styles.horarioBox}>
              <div style={styles.horarioSubTitle}>Días de atención</div>

              {horarios.map((h, idx) => (
                <div key={h.dia} style={styles.diaCard}>
                  <div style={styles.diaTopRow}>
                    <div style={styles.diaName}>{h.dia}</div>

                    {/* switch */}
                    <label style={styles.switch}>
                      <input
                        type="checkbox"
                        checked={!!h.activo}
                        onChange={() => toggleDia(idx)}
                        style={styles.switchInput}
                      />
                      <span style={styles.switchTrack}>
                        <span style={styles.switchThumb(h.activo)} />
                      </span>
                    </label>
                  </div>

                  {/* horas (solo si está activo) */}
                  {h.activo && (
                    <div style={styles.diaHoursRow}>
                      <select
                        style={styles.timeSelect}
                        value={h.apertura}
                        onChange={(e) => updateHorario(idx, 'apertura', e.target.value)}
                      >
                        {HOURS.map((x) => (
                          <option key={`a-${h.dia}-${x}`} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>

                      <span style={{ margin: '0 10px', fontWeight: 800, color: '#5D2E1A' }}>-</span>

                      <select
                        style={styles.timeSelect}
                        value={h.cierre}
                        onChange={(e) => updateHorario(idx, 'cierre', e.target.value)}
                      >
                        {HOURS.map((x) => (
                          <option key={`c-${h.dia}-${x}`} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== PLATILLOS ===================== */}
        <div style={styles.card}>
          <div style={styles.cardTitleRow}>
            <div>
              <div style={styles.cardTitle}>Registro de Platillos</div>
              <div style={styles.muted}>Registra los platillos que ofreces (mínimo 1).</div>
            </div>

            <button type="button" style={styles.addButton} onClick={addPlatillo}>
              <Plus size={16} /> Agregar platillo
            </button>
          </div>

          {platillos.map((p, idx) => (
            <div key={idx} style={styles.platilloCard}>
              <div style={styles.platilloHeader}>
                <div style={styles.platilloIndex}>Platillo {idx + 1}</div>
                <button
                  type="button"
                  style={{
                    ...styles.removeButton,
                    opacity: platillos.length === 1 ? 0.5 : 1,
                    cursor: platillos.length === 1 ? 'not-allowed' : 'pointer',
                  }}
                  onClick={() => removePlatillo(idx)}
                  disabled={platillos.length === 1}
                  title={platillos.length === 1 ? 'Debes tener al menos 1 platillo' : 'Eliminar'}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <label style={styles.label}>Nombre *</label>
              <input
                style={styles.input}
                value={p.nombre}
                onChange={(e) => setPlatilloField(idx, 'nombre', e.target.value)}
                placeholder="Ej: Tlayuda con tasajo"
              />

              <div style={styles.row}>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Categoría</label>
                  <select
                    style={styles.input}
                    value={p.categoria}
                    onChange={(e) => setPlatilloField(idx, 'categoria', e.target.value)}
                  >
                    <option value="Tradicional">Tradicional</option>
                    <option value="Callejera">Callejera</option>
                    <option value="Vegetariana">Vegetariana</option>
                    <option value="Gourmet">Gourmet</option>
                    <option value="Fusión">Fusión</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Precio aprox (MXN)</label>
                  <input
                    style={styles.input}
                    type="number"
                    step="1"
                    value={p.precio}
                    onChange={(e) => setPlatilloField(idx, 'precio', e.target.value)}
                    placeholder="120"
                  />
                </div>
              </div>

              <label style={styles.label}>Descripción del platillo</label>
              <textarea
                style={{ ...styles.input, minHeight: 70 }}
                value={p.descripcion}
                onChange={(e) => setPlatilloField(idx, 'descripcion', e.target.value)}
                placeholder="Descripción del platillo"
              />

              <label style={styles.label}>Ingredientes principales</label>
              <input
                style={styles.input}
                value={p.ingredientesText}
                onChange={(e) => setPlatilloField(idx, 'ingredientesText', e.target.value)}
                placeholder="Ej: quesillo, tasajo, frijol, salsa"
              />


              {/*<label style={styles.label}>Palabras clave (para notificaciones)</label>
              {isLoadingPalabrasClave ? (
                <p style={styles.muted}>Cargando palabras clave...</p>
              ) : (
                <div style={styles.keywordChips}>
                  {palabrasClave.map((k) => {
                    const active = Array.isArray(p.palabraIds) && p.palabraIds.includes(k.id);
                    return (
                      <button
                        key={`${idx}-kw-${k.id}`}
                        type="button"
                        onClick={() => togglePlatilloPalabra(idx, k.id)}
                        style={{
                          ...styles.keywordChip,
                          background: active ? '#5D2E1A' : '#FFF',
                          color: active ? '#FFF' : '#5D2E1A',
                          borderColor: active ? '#5D2E1A' : 'rgba(93,46,26,0.22)',
                        }}
                        title="Selecciona para que coincida con gustos"
                      >
                        {k.nombre}
                      </button>
                    );
                  })}
                </div>*/}


                <label style={styles.label}>Palabras clave (para notificaciones)</label>
                {isLoadingPalabrasClave ? (
                  <p style={styles.muted}>Cargando palabras clave...</p>
                ) : (
                  groupedKeywords.map((group) => (
                    <div key={group.title} style={{ marginTop: 10 }}>
                      <div style={styles.keywordGroupTitle}>{group.title}</div>

                      <div style={styles.keywordChips}>
                        {group.items.map((k) => {
                          const active = Array.isArray(p.palabraIds) && p.palabraIds.includes(k.id);

                          return (
                            <button
                              key={`${idx}-kw-${k.id}`}
                              type="button"
                              onClick={() => togglePlatilloPalabra(idx, k.id)}
                              style={{
                                ...styles.keywordChip,
                                background: active ? '#5D2E1A' : '#FFF',
                                color: active ? '#FFF' : '#5D2E1A',
                                borderColor: active ? '#5D2E1A' : 'rgba(93,46,26,0.22)',
                              }}
                            >
                              {k.nombre}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}



                {/*{groupedKeywords.map((group) => (
                <div key={group.title} style={{ marginTop: 10 }}>
                  <div style={styles.keywordGroupTitle}>{group.title}</div>

                  <div style={styles.keywordChips}>
                    {group.items.map((k) => {
                      const active = Array.isArray(p.palabraIds) && p.palabraIds.includes(k.id);
                      return (
                        <button
                          key={`${idx}-kw-${k.id}`}
                          type="button"
                          onClick={() => togglePlatilloPalabra(idx, k.id)}
                          style={{
                            ...styles.keywordChip,
                            background: active ? '#5D2E1A' : '#FFF',
                            color: active ? '#FFF' : '#5D2E1A',
                            borderColor: active ? '#5D2E1A' : 'rgba(93,46,26,0.22)',
                          }}
                        >
                          {k.nombre}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )
              )
              }*/}


              



              {/* ✅ nuevo: momento del día */}
              <label style={styles.label}>Horario / Momento en que se ofrece</label>
              <select
                style={styles.input}
                value={p.momentoDia}
                onChange={(e) => setPlatilloField(idx, 'momentoDia', e.target.value)}
              >
                {MOMENTOS_DIA.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <label style={styles.label}>Historia (opcional)</label>
              <textarea
                style={{ ...styles.input, minHeight: 70 }}
                value={p.historia}
                onChange={(e) => setPlatilloField(idx, 'historia', e.target.value)}
                placeholder="Historia del platillo (opcional)"
              />

              {/*<label style={styles.label}>Foto (URL) (opcional)</label>
              <input
                style={styles.input}
                value={p.foto}
                onChange={(e) => setPlatilloField(idx, 'foto', e.target.value)}
                placeholder="https://..."
              />*/}

              <label style={styles.label}>Foto del platillo (opcional)</label>
              <input
                style={styles.input}
                type="file"
                accept="image/*"
                onChange={(e) => setPlatilloFotoFile(idx, e.target.files?.[0] || null)}
              />

              {p.fotoPreview ? (
                <img
                  src={p.fotoPreview}
                  alt="preview"
                  style={{
                    width: '100%',
                    maxHeight: 180,
                    objectFit: 'cover',
                    borderRadius: 12,
                    border: '1px solid rgba(93,46,26,0.18)',
                    marginTop: 8,
                  }}
                />
              ) : null}


            </div>
          ))}
        </div>

        <button type="submit" style={styles.saveButton} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 size={18} />
              Guardando...
            </>
          ) : (
            <>
              <Save size={18} />
              Guardar todo
            </>
          )}
        </button>
      </form>
    </div>
  );
}

/** Horas tipo dropdown */
const HOURS = [
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
];

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#FFF5E1',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '16px 20px',
    backgroundColor: '#FFF',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(244,163,0,0.1)',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  title: {
    margin: 0,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5D2E1A',
  },
  form: {
    maxWidth: 720,
    margin: '0 auto',
    padding: 20,
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },

  card: {
    backgroundColor: '#FFF',
    border: '1px solid rgba(93,46,26,0.12)',
    borderRadius: 16,
    padding: 16,
    boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },

  cardTitleRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: '#5D2E1A',
    marginBottom: 2,
  },

  muted: {
    fontSize: 13,
    color: 'rgba(93,46,26,0.7)',
    lineHeight: 1.35,
  },

  warn: {
    padding: '10px 12px',
    borderRadius: 12,
    border: '1px solid rgba(244,163,0,0.35)',
    backgroundColor: 'rgba(244,163,0,0.10)',
    color: '#5D2E1A',
    fontWeight: 700,
    fontSize: 13,
  },

  label: {
    fontSize: 13,
    fontWeight: 700,
    color: '#5D2E1A',
    marginTop: 6,
  },

  input: {
    width: '100%',
    padding: '12px 12px',
    borderRadius: 12,
    border: '1px solid rgba(93,46,26,0.18)',
    outline: 'none',
    fontSize: 14,
    backgroundColor: '#fff',
    color: '#2b1a12',
  },

  row: {
    display: 'flex',
    gap: 12,
    alignItems: 'flex-start',
  },

  // ===== Selector modo creación =====
  modeRow: {
    display: 'flex',
    gap: 10,
    marginTop: 6,
  },

  modeButton: (active) => ({
    flex: 1,
    padding: '12px 12px',
    borderRadius: 14,
    border: active ? '2px solid rgba(244,163,0,0.85)' : '1px solid rgba(93,46,26,0.18)',
    backgroundColor: active ? 'rgba(244,163,0,0.18)' : '#fff',
    color: '#5D2E1A',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: active ? '0 3px 10px rgba(244,163,0,0.18)' : 'none',
  }),

  // ===== Horarios =====
  horarioBox: {
    marginTop: 10,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    border: '1px solid rgba(93,46,26,0.12)',
    backgroundColor: 'rgba(244,163,0,0.05)',
  },

  horarioSubTitle: {
    fontSize: 14,
    fontWeight: 800,
    color: '#5D2E1A',
  },

  diaCard: {
    backgroundColor: '#fff',
    border: '1px solid rgba(93,46,26,0.12)',
    borderRadius: 14,
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },

  diaTopRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  diaName: {
    fontWeight: 900,
    color: '#5D2E1A',
  },

  diaHoursRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },

  timeSelect: {
    flex: 1,
    padding: '10px 12px',
    borderRadius: 12,
    border: '1px solid rgba(93,46,26,0.18)',
    outline: 'none',
    fontSize: 14,
    backgroundColor: '#fff',
    color: '#2b1a12',
  },

  // ===== Switch =====
  switch: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    cursor: 'pointer',
    userSelect: 'none',
  },
  switchInput: {
    position: 'absolute',
    opacity: 0,
    pointerEvents: 'none',
  },
  switchTrack: {
    width: 48,
    height: 26,
    borderRadius: 999,
    border: '1px solid rgba(93,46,26,0.22)',
    backgroundColor: 'rgba(93,46,26,0.10)',
    display: 'inline-block',
    position: 'relative',
  },
  switchThumb: (on) => ({
    position: 'absolute',
    top: 3,
    left: on ? 24 : 3,
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: on ? 'rgba(244,163,0,0.95)' : '#fff',
    border: '1px solid rgba(93,46,26,0.18)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
    transition: 'left 180ms ease',
  }),

  // ===== Platillos =====
  addButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 12px',
    borderRadius: 12,
    border: '1px solid rgba(244,163,0,0.55)',
    backgroundColor: 'rgba(244,163,0,0.12)',
    color: '#5D2E1A',
    fontWeight: 900,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },

  platilloCard: {
    marginTop: 12,
    borderRadius: 16,
    border: '1px solid rgba(93,46,26,0.12)',
    backgroundColor: 'rgba(255,245,225,0.55)',
    padding: 14,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },

  platilloHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 6,
  },

  platilloIndex: {
    fontSize: 14,
    fontWeight: 900,
    color: '#5D2E1A',
  },

  removeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    border: '1px solid rgba(93,46,26,0.16)',
    backgroundColor: 'rgba(255,255,255,0.9)',
    color: '#5D2E1A',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ===== Guardar =====
  saveButton: {
    marginTop: 6,
    padding: '14px 16px',
    borderRadius: 16,
    border: 'none',
    backgroundColor: 'rgba(244,163,0,0.95)',
    color: '#5D2E1A',
    fontWeight: 900,
    fontSize: 15,
    cursor: 'pointer',
    boxShadow: '0 8px 22px rgba(244,163,0,0.25)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },


    keywordChips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  keywordChip: {
    padding: '8px 12px',
    borderRadius: 999,
    border: '1px solid rgba(93,46,26,0.22)',
    backgroundColor: '#fff',
    fontWeight: 800,
    cursor: 'pointer',
    fontSize: 13,
  },

  keywordGroupTitle: {
    fontWeight: 900,
    color: '#5D2E1A',
    fontSize: 13,
    marginBottom: 8,
  },



};

