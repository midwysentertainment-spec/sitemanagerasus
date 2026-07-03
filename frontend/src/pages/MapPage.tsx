import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, LogOut } from 'lucide-react';
import MapLevelContainer from '../features/map/MapLevelContainer';
import { siteService } from '../services/siteService';

export default function MapPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const [level, setLevel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!levelId) return;
    setLoading(true);
    siteService.getLevel(levelId).then(setLevel).catch(() => setError('Impossible de charger ce niveau.')).finally(() => setLoading(false));
  }, [levelId]);

  if (loading) return <div className="map-loading"><Loader2 className="spin" size={42} /> Chargement cartographie...</div>;
  if (error || !level) return <div className="map-loading"><p>{error || 'Niveau introuvable'}</p><button onClick={() => navigate('/dashboard')}>Retour dashboard</button></div>;

  return (
    <div className="map-page">
      <div className="map-nav">
        <button className="secondary" onClick={() => navigate('/dashboard')}><ArrowLeft size={16} /> Dashboard</button>
        <button className="danger" onClick={() => { localStorage.removeItem('token'); navigate('/login'); }}><LogOut size={16} /></button>
      </div>
      {level.plan_url && level.plan_width && level.plan_height ? (
        <MapLevelContainer levelId={level.id} planUrlRaw={level.plan_url} planWidth={level.plan_width} planHeight={level.plan_height} />
      ) : (
        <div className="map-loading">Aucun plan n'a encore été téléversé pour ce niveau.</div>
      )}
    </div>
  );
}
