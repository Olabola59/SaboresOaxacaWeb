import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onboardingService } from '../services/onboardingService';
import { authService } from '../services/authService';

function Onboarding() {
  const navigate = useNavigate();

  // ✅ preguntas dinámicas desde backend
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);

  const [currentStep, setCurrentStep] = useState(0);

  /**
   * preferences:
   * {
   *   [pregunta.campo]: respuesta.valor
   * }
   */
  const [preferences, setPreferences] = useState({});

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // ✅ cargar preguntas reales
  useEffect(() => {
    const loadQuestions = async () => {
      setLoadingQuestions(true);
      setError('');

      try {
        const res = await onboardingService.getPreguntas();
        const data = res?.data ?? [];

        // Orden estable (por si el backend no ordena)
        const ordered = [...data].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));

        setQuestions(ordered);
        setCurrentStep(0);
      } catch (e) {
        console.error('❌ Error cargando preguntas:', e);
        setError('No se pudieron cargar las preguntas del onboarding. Intenta nuevamente.');
      } finally {
        setLoadingQuestions(false);
      }
    };

    loadQuestions();
  }, []);

  // ✅ si aún no hay preguntas, evitamos crashear
  const question = questions[currentStep];
  const total = questions.length;

  const progress = total ? ((currentStep + 1) / total) * 100 : 0;
  const isFirstStep = currentStep === 0;
  const isLastStep = total ? currentStep === total - 1 : false;

  // ✅ seleccionar opción guardando lo que el backend espera: campo -> valor
  const handleSelectOption = (respuestaValor) => {
    if (!question?.campo) return;

    setPreferences((prev) => ({
      ...prev,
      [question.campo]: respuestaValor,
    }));

    setError('');
  };

  const handleNext = () => {
    if (!question?.campo) return;

    // Validación: debe haber selección para el campo actual
    if (!preferences[question.campo]) {
      setError('Por favor selecciona una opción');
      return;
    }

    if (isLastStep) {
      handleComplete();
    } else {
      setCurrentStep((s) => s + 1);
      setError('');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
      setError('');
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    setError('');

    try {
      const usuario = authService.getCurrentUser();

      if (!usuario || !usuario.id) {
        setError('Usuario no encontrado');
        return;
      }

      console.log('📤 Guardando preferencias:', preferences);

      const response = await onboardingService.guardarGustos(usuario.id, preferences);

      console.log('✅ Preferencias guardadas:', response.data);

      navigate('/home');
    } catch (e) {
      console.error('❌ Error al guardar preferencias:', e);

      // Si el backend manda mensaje, lo mostramos
      const backendMsg =
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        e?.message;

      setError(backendMsg ? `Error al guardar: ${backendMsg}` : 'Error al guardar tus preferencias. Intenta nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  // ✅ UI: loading preguntas
  if (loadingQuestions) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #FFF5F0 0%, #FEE2E2 50%, #FCE7F3 100%)',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '24px',
            padding: '32px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            textAlign: 'center',
            width: '100%',
            maxWidth: '520px',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              border: '3px solid #F97316',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 12px',
            }}
          />
          <p style={{ margin: 0, color: '#4B5563', fontWeight: 600 }}>Cargando preguntas...</p>

          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  // ✅ si no hay preguntas
  if (!questions.length || !question) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #FFF5F0 0%, #FEE2E2 50%, #FCE7F3 100%)',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '24px',
            padding: '32px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            width: '100%',
            maxWidth: '520px',
          }}
        >
          <h2 style={{ margin: '0 0 10px 0', color: '#1F2937' }}>No hay preguntas disponibles</h2>
          <p style={{ margin: 0, color: '#4B5563' }}>
            Revisa que el backend esté corriendo y que exista el endpoint de preguntas.
          </p>

          {error && (
            <div
              style={{
                backgroundColor: '#FEE2E2',
                border: '2px solid #FCA5A5',
                color: '#B91C1C',
                padding: '12px 16px',
                borderRadius: '12px',
                fontSize: '14px',
                marginTop: '16px',
              }}
            >
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ✅ Obtener respuestas (puede venir como `respuestas` o como `opciones`)
  const answers = Array.isArray(question.respuestas)
    ? question.respuestas
    : Array.isArray(question.opciones)
      ? question.opciones
      : [];

  // Títulos: si tu backend tiene `titulo`/`pregunta`, los usamos.
  const cardTitle = question.titulo || question.title || 'Pregunta';
  const cardQuestion = question.pregunta || question.question || 'Selecciona una opción';

  const selectedValue = preferences[question.campo];

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FFF5F0 0%, #FEE2E2 50%, #FCE7F3 100%)',
        padding: '24px',
      }}
    >
      <div style={{ maxWidth: '672px', margin: '0 auto' }}>
        {/* Header con emoji de bienvenida solo en el primer paso */}
        {isFirstStep && (
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>👋</div>
            <h1
              style={{
                fontSize: '30px',
                fontWeight: 'bold',
                color: '#1F2937',
                marginBottom: '8px',
                margin: '0 0 8px 0',
              }}
            >
              ¡Bienvenido a Sabor Oaxaca!
            </h1>
            <p
              style={{
                fontSize: '16px',
                color: '#4B5563',
                margin: 0,
              }}
            >
              Responde unas preguntas para personalizar tu experiencia y configurar tu perfil gastronómico
            </p>
          </div>
        )}

        {/* Barra de progreso */}
        <div style={{ marginBottom: '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <span style={{ fontSize: '14px', color: '#4B5563' }}>
              Pregunta {currentStep + 1} de {total}
            </span>
            <span style={{ fontSize: '14px', color: '#4B5563', fontWeight: '600' }}>
              {Math.round(progress)}%
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#D1D5DB',
              borderRadius: '9999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                backgroundColor: '#F97316',
                borderRadius: '9999px',
                transition: 'width 0.3s ease',
              }}
            ></div>
          </div>
        </div>

        {/* Card de pregunta */}
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '24px',
            padding: '32px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            marginBottom: '24px',
          }}
        >
          <div style={{ marginBottom: '32px' }}>
            <p
              style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#F97316',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                margin: '0 0 8px 0',
              }}
            >
              {cardTitle}
            </p>
            <h2
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#1F2937',
                margin: 0,
              }}
            >
              {cardQuestion}
            </h2>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: '#FEE2E2',
                border: '2px solid #FCA5A5',
                color: '#B91C1C',
                padding: '12px 16px',
                borderRadius: '12px',
                fontSize: '14px',
                marginBottom: '24px',
              }}
            >
              {error}
            </div>
          )}

          {/* Opciones */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxHeight: '384px',
              overflowY: 'auto',
            }}
          >
            {answers.map((r) => {
              // r puede ser string o objeto {id, valor, descripcion}
              const valor = typeof r === 'string' ? r : (r.valor ?? r.value ?? '');
              const label = typeof r === 'string' ? r : (r.descripcion ?? r.valor ?? r.value ?? '');

              const isSelected = selectedValue === valor;

              return (
                <button
                  key={typeof r === 'string' ? valor : (r.id ?? valor)}
                  onClick={() => handleSelectOption(valor)}
                  style={{
                    width: '100%',
                    padding: '16px',
                    borderRadius: '12px',
                    border: isSelected ? '2px solid #F97316' : '2px solid #D1D5DB',
                    backgroundColor: isSelected ? '#FFF7ED' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = '#FED7AA';
                      e.currentTarget.style.backgroundColor = '#F9FAFB';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = '#D1D5DB';
                      e.currentTarget.style.backgroundColor = 'white';
                    }
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontWeight: '500',
                        color: '#1F2937',
                        fontSize: '15px',
                      }}
                    >
                      {label}
                    </span>
                    {isSelected && <span style={{ color: '#F97316', fontSize: '20px' }}>✓</span>}
                  </div>
                </button>
              );
            })}

            {answers.length === 0 && (
              <div style={{ color: '#4B5563', fontSize: 14 }}>
                Esta pregunta no tiene respuestas configuradas en el backend.
              </div>
            )}
          </div>
        </div>

        {/* Botones de navegación */}
        <div style={{ display: 'flex', gap: '12px' }}>
          {!isFirstStep && (
            <button
              onClick={handleBack}
              style={{
                flex: 1,
                height: '48px',
                border: '2px solid #F97316',
                backgroundColor: 'transparent',
                color: '#F97316',
                fontSize: '16px',
                fontWeight: '600',
                borderRadius: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#FFF7ED';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <span>←</span>
              <span>Anterior</span>
            </button>
          )}

          <button
            onClick={handleNext}
            disabled={!selectedValue || saving}
            style={{
              flex: 1,
              height: '48px',
              backgroundColor: (!selectedValue || saving) ? '#D1D5DB' : '#F97316',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              borderRadius: '12px',
              border: 'none',
              cursor: (!selectedValue || saving) ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              if (selectedValue && !saving) {
                e.currentTarget.style.backgroundColor = '#EA580C';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedValue && !saving) {
                e.currentTarget.style.backgroundColor = '#F97316';
              }
            }}
          >
            {saving ? (
              <>
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid white',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }}
                ></div>
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <span>{isLastStep ? 'Finalizar' : 'Siguiente'}</span>
                <span>{isLastStep ? '✓' : '→'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Onboarding;



/*import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onboardingService } from '../services/onboardingService';
import { authService } from '../services/authService';

const QUESTIONS = [
  {
    id: 'tipo',
    title: 'Preferencia Gastronómica',
    question: '¿Qué tipo de comida disfrutas más?',
    options: [
      'Tradicional oaxaqueña (moles, tlayudas, tamales)',
      'Callejera auténtica (antojitos, mercados)',
      'Fusión / moderna (reinterpretaciones, chefs nuevos)',
      'Gourmet / alta cocina',
      'Vegetariana / vegana / saludable',
    ],
  },
  {
    id: 'motivacion',
    title: 'Motivación Principal',
    question: '¿Qué es lo que más valoras al elegir dónde comer?',
    options: [
      'Cultura y tradición',
      'Buen precio y porciones abundantes',
      'Experiencias únicas y diferentes',
      'Exclusividad y calidad',
      'Comida sana y nutritiva',
    ],
  },
  {
    id: 'presupuesto',
    title: 'Presupuesto Promedio',
    question: '¿Cuánto sueles gastar por persona?',
    options: [
      'Menos de $150 (económico)',
      '$150–$400 (medio)',
      'Más de $400 (alto)',
    ],
  },
  {
    id: 'frecuencia',
    title: 'Frecuencia de Consumo',
    question: '¿Cada cuánto disfrutas salir a comer?',
    options: [
      'Casi todos los días',
      '1–2 veces por semana',
      'Solo en ocasiones especiales',
      'Estoy de viaje y quiero aprovechar al máximo',
    ],
  },
  {
    id: 'compania',
    title: 'Compañía Habitual',
    question: 'Normalmente sales a comer…',
    options: [
      'Solo',
      'En pareja',
      'Con familia (incluyendo niños)',
      'Con amigos',
    ],
  },
];

function Onboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [preferences, setPreferences] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const question = QUESTIONS[currentStep];
  const progress = ((currentStep + 1) / QUESTIONS.length) * 100;
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === QUESTIONS.length - 1;

  const handleSelectOption = (option) => {
    setPreferences({
      ...preferences,
      [question.id]: option
    });
    setError('');
  };

  const handleNext = () => {
    if (!preferences[question.id]) {
      setError('Por favor selecciona una opción');
      return;
    }

    if (isLastStep) {
      handleComplete();
    } else {
      setCurrentStep(currentStep + 1);
      setError('');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    setError('');

    try {
      const usuario = authService.getCurrentUser();
      
      if (!usuario || !usuario.id) {
        setError('Usuario no encontrado');
        return;
      }

      console.log('📤 Guardando preferencias:', preferences);
      
      const response = await onboardingService.guardarGustos(usuario.id, preferences);
      
      console.log('✅ Preferencias guardadas:', response.data);
      
      navigate('/home');
    } catch (error) {
      console.error('❌ Error al guardar preferencias:', error);
      setError('Error al guardar tus preferencias. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FFF5F0 0%, #FEE2E2 50%, #FCE7F3 100%)',
        padding: '24px'
      }}
    >
      <div style={{ maxWidth: '672px', margin: '0 auto' }}>
        {/* Header con emoji de bienvenida solo en el primer paso 
        {isFirstStep && (
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>👋</div>
            <h1
              style={{
                fontSize: '30px',
                fontWeight: 'bold',
                color: '#1F2937',
                marginBottom: '8px',
                margin: '0 0 8px 0'
              }}
            >
              ¡Bienvenido a Sabor Oaxaca!
            </h1>
            <p
              style={{
                fontSize: '16px',
                color: '#4B5563',
                margin: 0
              }}
            >
              Responde unas preguntas para personalizar tu experiencia
            </p>
          </div>
        )}

        {/* Barra de progreso 
        <div style={{ marginBottom: '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px'
            }}
          >
            <span style={{ fontSize: '14px', color: '#4B5563' }}>
              Pregunta {currentStep + 1} de {QUESTIONS.length}
            </span>
            <span style={{ fontSize: '14px', color: '#4B5563', fontWeight: '600' }}>
              {Math.round(progress)}%
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#D1D5DB',
              borderRadius: '9999px',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                backgroundColor: '#F97316',
                borderRadius: '9999px',
                transition: 'width 0.3s ease'
              }}
            ></div>
          </div>
        </div>

        {/* Card de pregunta 
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '24px',
            padding: '32px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            marginBottom: '24px'
          }}
        >
          <div style={{ marginBottom: '32px' }}>
            <p
              style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#F97316',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                margin: '0 0 8px 0'
              }}
            >
              {question.title}
            </p>
            <h2
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#1F2937',
                margin: 0
              }}
            >
              {question.question}
            </h2>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: '#FEE2E2',
                border: '2px solid #FCA5A5',
                color: '#B91C1C',
                padding: '12px 16px',
                borderRadius: '12px',
                fontSize: '14px',
                marginBottom: '24px'
              }}
            >
              {error}
            </div>
          )}

          {/* Opciones 
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxHeight: '384px',
              overflowY: 'auto'
            }}
          >
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleSelectOption(option)}
                style={{
                  width: '100%',
                  padding: '16px',
                  borderRadius: '12px',
                  border: preferences[question.id] === option ? '2px solid #F97316' : '2px solid #D1D5DB',
                  backgroundColor: preferences[question.id] === option ? '#FFF7ED' : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textAlign: 'left'
                }}
                onMouseEnter={(e) => {
                  if (preferences[question.id] !== option) {
                    e.currentTarget.style.borderColor = '#FED7AA';
                    e.currentTarget.style.backgroundColor = '#F9FAFB';
                  }
                }}
                onMouseLeave={(e) => {
                  if (preferences[question.id] !== option) {
                    e.currentTarget.style.borderColor = '#D1D5DB';
                    e.currentTarget.style.backgroundColor = 'white';
                  }
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <span
                    style={{
                      fontWeight: '500',
                      color: '#1F2937',
                      fontSize: '15px'
                    }}
                  >
                    {option}
                  </span>
                  {preferences[question.id] === option && (
                    <span style={{ color: '#F97316', fontSize: '20px' }}>✓</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Botones de navegación 
        <div style={{ display: 'flex', gap: '12px' }}>
          {!isFirstStep && (
            <button
              onClick={handleBack}
              style={{
                flex: 1,
                height: '48px',
                border: '2px solid #F97316',
                backgroundColor: 'transparent',
                color: '#F97316',
                fontSize: '16px',
                fontWeight: '600',
                borderRadius: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#FFF7ED';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <span>←</span>
              <span>Anterior</span>
            </button>
          )}

          <button
            onClick={handleNext}
            disabled={!preferences[question.id] || loading}
            style={{
              flex: 1,
              height: '48px',
              backgroundColor: (!preferences[question.id] || loading) ? '#D1D5DB' : '#F97316',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              borderRadius: '12px',
              border: 'none',
              cursor: (!preferences[question.id] || loading) ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => {
              if (preferences[question.id] && !loading) {
                e.currentTarget.style.backgroundColor = '#EA580C';
              }
            }}
            onMouseLeave={(e) => {
              if (preferences[question.id] && !loading) {
                e.currentTarget.style.backgroundColor = '#F97316';
              }
            }}
          >
            {loading ? (
              <>
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid white',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }}
                ></div>
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <span>{isLastStep ? 'Finalizar' : 'Siguiente'}</span>
                <span>{isLastStep ? '✓' : '→'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

export default Onboarding; /* */