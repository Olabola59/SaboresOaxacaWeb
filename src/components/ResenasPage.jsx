import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ResenasList from './ResenasList';
import { platilloService } from '../services/platilloService';

const ResenasPage = () => {
  const navigate = useNavigate();
  const { platilloId } = useParams();
  const [platilloNombre, setPlatilloNombre] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const p = await platilloService.getById(platilloId);
        setPlatilloNombre(p?.nombre || '');
      } catch {
        setPlatilloNombre('');
      }
    })();
  }, [platilloId]);

  return (
    <div>
      <div style={{ background: '#F4A300', padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'transparent', border: '2px solid #FFF', borderRadius: 12, padding: 10, cursor: 'pointer' }}
        >
          <ArrowLeft size={20} color="#FFF" />
        </button>
        <h2 style={{ margin: 0, color: '#FFF' }}>Reseñas</h2>
      </div>

      <ResenasList platilloId={platilloId} platilloNombre={platilloNombre} />
    </div>
  );
};

export default ResenasPage;
