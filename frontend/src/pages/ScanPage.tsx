import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle, Wrench } from 'lucide-react';
import { apiClient } from '../services/api';
import ModalCreateAnomaly from '../features/anomalies/ModalCreateAnomaly';

export default function ScanPage() {
  const { slug } = useParams<{ slug: string }>();
  const [entity, setEntity] = useState<any | null>(null);
  const [error, setError] = useState(false);
  const [modal, setModal] = useState(false);
  const navigate = useNavigate();

  const refresh = async () => {
    try { setEntity((await apiClient.get(`/objects/scan/${slug}`)).data); setError(false); }
    catch { setError(true); }
  };
  useEffect(() => { refresh(); }, [slug]);

  if (error) return <div className="page"><div className="card">Équipement introuvable.</div></div>;
  if (!entity) return <div className="page"><div className="card">Scan en cours...</div></div>;
  return <div className="scan-page">
    <header className="scan-head"><button onClick={() => navigate(-1)}><ArrowLeft /></button><div><small>{entity.type}</small><h1>{entity.name}</h1></div></header>
    <main className="scan-content">
      <div className="scan-status"><span>État de fonctionnement</span><strong className={`status-text status-${entity.status}`}>{entity.status === 'Conforme' ? <CheckCircle size={16}/> : <AlertTriangle size={16}/>} {entity.status}</strong></div>
      <button className="warning big" onClick={() => setModal(true)}><Wrench size={20}/> Déclarer une anomalie</button>
      {!localStorage.getItem('token') && <p className="public-note">La consultation est publique. Pour envoyer une anomalie, une session utilisateur peut être nécessaire selon la configuration API.</p>}
      <h2>Anomalies actives</h2>
      {entity.anomalies?.length ? entity.anomalies.map((a: any) => <div key={a.id} className="anomaly-card"><strong>{a.title}</strong><span>{a.severity} · {a.status}</span><p>{a.description}</p></div>) : <div className="empty-ok">Aucun défaut en cours.</div>}
    </main>
    <ModalCreateAnomaly isOpen={modal} onClose={() => setModal(false)} x={entity.x} y={entity.y} levelId={entity.level_id} objectId={entity.id} refreshData={refresh}/>
  </div>;
}
