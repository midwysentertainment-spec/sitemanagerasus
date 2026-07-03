import { FormEvent, useState } from 'react';
import { AlertTriangle, Camera, X } from 'lucide-react';
import { apiClient } from '../../services/api';
import { compressImage } from '../../utils/imageUtils';

type Props = { isOpen: boolean; onClose: () => void; x?: number; y?: number; levelId: string; objectId?: string; refreshData: () => Promise<void> | void };

export default function ModalCreateAnomaly({ isOpen, onClose, x, y, levelId, objectId, refreshData }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Moyenne');
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  if (!isOpen) return null;

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0];
    if (!original) return;
    try {
      const compressed = await compressImage(original);
      setPhoto(compressed);
      setPreview(URL.createObjectURL(compressed));
    } catch {
      setPhoto(original);
      setPreview(URL.createObjectURL(original));
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();
    data.append('title', title);
    data.append('description', description);
    data.append('severity', severity);
    data.append('level_id', levelId);
    if (objectId) data.append('object_id', objectId);
    if (x !== undefined && y !== undefined) { data.append('x', String(x)); data.append('y', String(y)); }
    if (photo) data.append('photo', photo);
    try {
      await apiClient.post('/anomalies', data);
      await refreshData();
      onClose();
      setTitle(''); setDescription(''); setPhoto(null); setPreview('');
    } catch {
      alert("L'envoi de l'anomalie a échoué. Vérifie que tu es connecté.");
    } finally { setLoading(false); }
  }

  return <div className="modal-backdrop"><form className="modal" onSubmit={submit}>
    <div className="modal-head amber"><h2><AlertTriangle size={18} /> Signaler un défaut</h2><button type="button" className="icon-btn" onClick={onClose}><X /></button></div>
    <div className="photo-drop">
      {preview ? <img src={preview} alt="aperçu" /> : <><Camera /><label>Prendre une photo<input type="file" accept="image/*" capture="environment" onChange={onPhoto} hidden /></label></>}
    </div>
    <label>Titre</label><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: accès encombré" />
    <label>Gravité</label><select value={severity} onChange={(e) => setSeverity(e.target.value)}><option>Faible</option><option>Moyenne</option><option>Critique</option></select>
    <label>Description</label><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
    <button className="warning" disabled={loading || (severity === 'Critique' && !photo)}>{loading ? 'Envoi...' : 'Transmettre l’alerte'}</button>
    {severity === 'Critique' && !photo && <small className="error-text">Photo obligatoire pour une anomalie critique.</small>}
  </form></div>;
}
