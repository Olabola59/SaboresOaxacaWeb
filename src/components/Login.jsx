import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { onboardingService } from '../services/onboardingService';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email.includes('@')) {
      setError('Email inválido');
      return;
    }
    
    if (!formData.password) {
      setError('Ingresa tu contraseña');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const result = await authService.login(formData.email, formData.password);
      
      if (result.success) {
        console.log('✅ Login exitoso:', result.usuario);
        
        // 👇 GUARDAR DATOS DEL USUARIO EN LOCALSTORAGE
        localStorage.setItem('user_id', result.usuario.id);
        
        // Intentar guardar el nombre de diferentes formas según lo que devuelva tu API
        const nombreUsuario = result.usuario.nombre 
          || result.usuario.name 
          || result.usuario.displayName 
          || result.usuario.username
          || result.usuario.email?.split('@')[0]; // Si no hay nombre, usar el email
        
        localStorage.setItem('user_name', nombreUsuario);
        
        console.log('✅ Datos guardados:', {
          user_id: result.usuario.id,
          user_name: nombreUsuario
        });
        
        try {
          const gustosResponse = await onboardingService.getGustos(result.usuario.id);
          
          if (gustosResponse.data.completado) {
            navigate('/home');
          } else {
            navigate('/onboarding');
          }
        } catch (error) {
          if (error.response?.status === 404) {
            navigate('/onboarding');
          } else {
            navigate('/home');
          }
        }
      } else {
        setError(result.error);
      }
    } catch (error) {
      console.error('❌ Error en login:', error);
      setError('Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #FFF5E1 0%, #FFFBF0 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div style={{ width: '100%', maxWidth: '448px' }}>
        <form onSubmit={handleSubmit}>
          {/* Logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
            <div
              style={{
                width: '100px',
                height: '100px',
                backgroundColor: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 20px rgba(93, 46, 26, 0.15)'
              }}
            >
              <span style={{ fontSize: '50px' }}>🍽️</span>
            </div>
          </div>

          {/* Título */}
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h1
              style={{
                fontSize: '32px',
                fontWeight: 'bold',
                color: '#5D2E1A',
                letterSpacing: '-0.5px',
                margin: '0 0 8px 0'
              }}
            >
              ¡Bienvenido!
            </h1>
            <p
              style={{
                fontSize: '16px',
                color: '#888888',
                margin: 0
              }}
            >
              Inicia sesión para continuar
            </p>
          </div>

          {/* Card del formulario */}
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '24px',
              padding: '28px',
              boxShadow: '0 15px 30px rgba(93, 46, 26, 0.1)',
              marginBottom: '24px'
            }}
          >
            {/* Error */}
            {error && (
              <div
                style={{
                  backgroundColor: '#FEE2E2',
                  border: '2px solid #B83227',
                  color: '#B83227',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <span style={{ fontSize: '20px' }}>⚠️</span>
                <span style={{ fontSize: '14px', fontWeight: '500' }}>{error}</span>
              </div>
            )}

            {/* Email */}
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#5D2E1A',
                  marginBottom: '8px'
                }}
              >
                Correo electrónico
              </label>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '20px',
                    pointerEvents: 'none'
                  }}
                >
                  📧
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ejemplo@correo.com"
                  required
                  style={{
                    width: '100%',
                    paddingLeft: '48px',
                    paddingRight: '16px',
                    paddingTop: '14px',
                    paddingBottom: '14px',
                    backgroundColor: '#FFF5E1',
                    border: '2px solid transparent',
                    borderRadius: '16px',
                    fontSize: '16px',
                    color: '#5D2E1A',
                    outline: 'none',
                    transition: 'all 0.2s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#F4A300';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'transparent';
                  }}
                />
              </div>
            </div>

            {/* Contraseña */}
            <div style={{ marginBottom: '12px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#5D2E1A',
                  marginBottom: '8px'
                }}
              >
                Contraseña
              </label>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '20px',
                    pointerEvents: 'none'
                  }}
                >
                  🔒
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  style={{
                    width: '100%',
                    paddingLeft: '48px',
                    paddingRight: '48px',
                    paddingTop: '14px',
                    paddingBottom: '14px',
                    backgroundColor: '#FFF5E1',
                    border: '2px solid transparent',
                    borderRadius: '16px',
                    fontSize: '16px',
                    color: '#5D2E1A',
                    outline: 'none',
                    transition: 'all 0.2s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#F4A300';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'transparent';
                  }}
                />

                  <div style={{ marginTop: 10, textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => navigate('/forgot-password')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#F4A300',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0
                      }}
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>



                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '16px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '20px',
                    padding: 0
                  }}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* ¿Olvidaste tu contraseña? 
            <div style={{ textAlign: 'right', marginBottom: '24px' }}>
              <button
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#AA2266',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  padding: '4px 8px'
                }}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>*/}

            {/* Botón de login */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                height: '56px',
                backgroundColor: loading ? 'rgba(244, 163, 0, 0.6)' : '#F4A300',
                color: 'white',
                fontSize: '17px',
                fontWeight: 'bold',
                borderRadius: '16px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                letterSpacing: '0.5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {loading ? (
                <>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      border: '3px solid white',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }}
                  ></div>
                  <span>Cargando...</span>
                </>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </div>

          {/* Registro */}
          <div style={{ textAlign: 'center' }}>
            <span style={{ color: '#888888', fontSize: '15px' }}>
              ¿No tienes cuenta?{' '}
            </span>
            <button
              type="button"
              onClick={() => navigate('/register')}
              style={{
                background: 'none',
                border: 'none',
                color: '#5D2E1A',
                fontSize: '15px',
                fontWeight: 'bold',
                cursor: 'pointer',
                padding: '4px 8px'
              }}
            >
              Regístrate
            </button>
          </div>
        </form>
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

export default Login;