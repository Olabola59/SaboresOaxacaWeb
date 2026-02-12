import { useNavigate } from 'react-router-dom';

function Welcome() {
  const navigate = useNavigate();

  return (
    <div 
      style={{
        minHeight: '100vh',
        backgroundColor: '#FFF5E1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 24px'
      }}
    >
      <div style={{ width: '100%', maxWidth: '400px', paddingTop: '80px', paddingBottom: '80px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          {/* Emoji Hero */}
          <div style={{ marginBottom: '48px' }}>
            <div 
              style={{
                width: '140px',
                height: '140px',
                backgroundColor: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 15px 40px rgba(93, 46, 26, 0.1)'
              }}
            >
              <span style={{ fontSize: '80px' }}>🌮</span>
            </div>
          </div>

          {/* Título Principal */}
          <h1 
            style={{
              fontSize: '42px',
              fontWeight: 'bold',
              color: '#5D2E1A',
              textAlign: 'center',
              marginBottom: '16px',
              lineHeight: '1.1',
              letterSpacing: '-1.5px',
              margin: '0 0 16px 0'
            }}
          >
            ¡Sabores de Oaxaca!
          </h1>

          {/* Subtítulo */}
          <p 
            style={{
              fontSize: '18px',
              color: '#888888',
              textAlign: 'center',
              marginBottom: '64px',
              fontWeight: '500',
              lineHeight: '1.5',
              margin: '0 0 64px 0'
            }}
          >
            ¡Descubre los auténticos<br />sabores de Oaxaca!
          </p>

          {/* Botón Principal */}
          <div style={{ width: '100%', marginBottom: '80px' }}>
            <button
              onClick={() => navigate('/login')}
              style={{
                width: '100%',
                height: '64px',
                background: 'linear-gradient(90deg, #F4A300 0%, #FF8C00 100%)',
                color: 'white',
                fontSize: '20px',
                fontWeight: 'bold',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 10px 20px rgba(244, 163, 0, 0.4)',
                letterSpacing: '0.5px'
              }}
            >
              ¡Comencemos!
            </button>
          </div>

          {/* Feature Cards */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <FeatureCard
              icon="🍽️"
              title="Platillos Auténticos"
              description="Descubre la gastronomía tradicional"
              color="#F4A300"
            />
            <FeatureCard
              icon="📍"
              title="Rutas Gastronómicas"
              description="Explora los mejores lugares"
              color="#AA2266"
            />
            <FeatureCard
              icon="⭐"
              title="Experiencias Únicas"
              description="Vive momentos inolvidables"
              color="#7BAF5C"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }) {
  const hexToRgba = (hex, opacity) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  return (
    <div 
      style={{
        backgroundColor: 'white',
        borderRadius: '20px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(93, 46, 26, 0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          backgroundColor: hexToRgba(color, 0.1),
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <span style={{ fontSize: '28px' }}>{icon}</span>
      </div>
      <div style={{ flex: 1 }}>
        <h3 
          style={{
            fontSize: '16px',
            fontWeight: 'bold',
            color: '#5D2E1A',
            margin: '0 0 4px 0'
          }}
        >
          {title}
        </h3>
        <p 
          style={{
            fontSize: '13px',
            color: '#888888',
            lineHeight: '1.3',
            margin: 0
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}

export default Welcome;