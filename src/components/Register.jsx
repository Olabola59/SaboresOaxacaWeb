import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

function Register() {
    const navigate = useNavigate(); // ✅ Hook para navegación

    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        password: ''
    });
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

        if (!formData.nombre.trim()) {
            setError('Ingresa tu nombre');
            return;
        }

        if (!formData.email.includes('@')) {
            setError('Email inválido');
            return;
        }

        if (formData.password.length < 4) {
            setError('Mínimo 4 caracteres');
            return;
        }

        setLoading(true);

        try {
            // ✅ Usamos formData, no userData
            const result = await authService.register(formData);

            if (result.success) {
                navigate('/onboarding'); // ✅ Navega correctamente
            } else {
                setError(result.message || 'Error al registrar');
            }
        } catch (err) {
            console.error(err);
            setError('Ocurrió un error en el registro');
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
                {/* Botón atrás */}
                <button
                    onClick={() => navigate('/login')} // ✅ antes tenía un alert
                    style={{
                        marginBottom: '24px',
                        background: 'none',
                        border: 'none',
                        color: '#5D2E1A',
                        fontSize: '15px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px'
                    }}
                >
                    <span style={{ fontSize: '20px' }}>←</span>
                    <span>Volver</span>
                </button>

                <div>
                    {/* Logo */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
                        <div
                            style={{
                                width: '80px',
                                height: '80px',
                                background: 'linear-gradient(135deg, rgba(244, 163, 0, 0.2), rgba(255, 140, 0, 0.1))',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 16px rgba(93, 46, 26, 0.1)'
                            }}
                        >
                            <span style={{ fontSize: '40px' }}>👤</span>
                        </div>
                    </div>

                    {/* Título */}
                    <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                        <h1
                            style={{
                                fontSize: '36px',
                                fontWeight: 'bold',
                                color: '#5D2E1A',
                                letterSpacing: '-0.5px',
                                margin: '0 0 8px 0'
                            }}
                        >
                            Crear cuenta
                        </h1>
                        <p
                            style={{
                                fontSize: '15px',
                                color: '#888888',
                                margin: 0
                            }}
                        >
                            Únete a nuestra comunidad gastronómica
                        </p>
                    </div>

                    {/* Card del formulario */}
                    <div
                        style={{
                            backgroundColor: 'white',
                            borderRadius: '24px',
                            padding: '32px',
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
                                    gap: '12px',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}
                            >
                                <span>⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Nombre */}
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
                                Nombre completo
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
                                    👤
                                </div>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    placeholder="Tu nombre"
                                    style={{
                                        width: '100%',
                                        paddingLeft: '48px',
                                        paddingRight: '16px',
                                        paddingTop: '14px',
                                        paddingBottom: '14px',
                                        backgroundColor: 'rgba(255, 245, 225, 0.5)',
                                        border: '2px solid transparent',
                                        borderRadius: '16px',
                                        fontSize: '16px',
                                        color: '#5D2E1A',
                                        outline: 'none',
                                        transition: 'all 0.2s',
                                        boxSizing: 'border-box'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#AA2266';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = 'transparent';
                                    }}
                                />
                            </div>
                        </div>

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
                                    style={{
                                        width: '100%',
                                        paddingLeft: '48px',
                                        paddingRight: '16px',
                                        paddingTop: '14px',
                                        paddingBottom: '14px',
                                        backgroundColor: 'rgba(255, 245, 225, 0.5)',
                                        border: '2px solid transparent',
                                        borderRadius: '16px',
                                        fontSize: '16px',
                                        color: '#5D2E1A',
                                        outline: 'none',
                                        transition: 'all 0.2s',
                                        boxSizing: 'border-box'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#AA2266';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = 'transparent';
                                    }}
                                />
                            </div>
                        </div>

                        {/* Contraseña */}
                        <div style={{ marginBottom: '28px' }}>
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
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Mínimo 4 caracteres"
                                    style={{
                                        width: '100%',
                                        paddingLeft: '48px',
                                        paddingRight: '16px',
                                        paddingTop: '14px',
                                        paddingBottom: '14px',
                                        backgroundColor: 'rgba(255, 245, 225, 0.5)',
                                        border: '2px solid transparent',
                                        borderRadius: '16px',
                                        fontSize: '16px',
                                        color: '#5D2E1A',
                                        outline: 'none',
                                        transition: 'all 0.2s',
                                        boxSizing: 'border-box'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#AA2266';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = 'transparent';
                                    }}
                                />
                            </div>
                        </div>

                        {/* Botón Crear cuenta */}
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            style={{
                                width: '100%',
                                height: '56px',
                                background: loading
                                    ? 'linear-gradient(90deg, rgba(170, 34, 102, 0.6), rgba(204, 51, 136, 0.6))'
                                    : 'linear-gradient(90deg, #AA2266 0%, #CC3388 100%)',
                                color: 'white',
                                fontSize: '18px',
                                fontWeight: 'bold',
                                borderRadius: '16px',
                                border: 'none',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                letterSpacing: '0.5px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'all 0.3s'
                            }}
                        >
                            {loading ? (
                                <>
                                    <div
                                        style={{
                                            width: '20px',
                                            height: '20px',
                                            border: '3px solid white',
                                            borderTopColor: 'transparent',
                                            borderRadius: '50%',
                                            animation: 'spin 1s linear infinite'
                                        }}
                                    ></div>
                                    <span>Creando cuenta...</span>
                                </>
                            ) : (
                                'Crear cuenta'
                            )}
                        </button>
                    </div>

                    {/* Ya tienes cuenta */}
                    <div style={{ textAlign: 'center' }}>
                        <span style={{ color: '#888888', fontSize: '15px' }}>
                            ¿Ya tienes cuenta?{' '}
                        </span>
                        <button
                            type="button"
                            onClick={() => navigate('/login')} // ✅ Navega al login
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
                            Inicia sesión
                        </button>
                    </div>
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

export default Register;
