import { FormEvent, useState } from 'react';
import { Save, X } from 'lucide-react';
import { siteService } from '../../services/siteService';

type Props = { isOpen: boolean; onClose: () => void; x: number; y: number; levelId: string; refreshData: () => Promise<void> | void };

export default function ModalCreateObject({ isOpen, onClose, x, y, levelId, refreshData }: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Équipement HSE');
  const [loading, setLoading] = useState(false);
  if (!isOpen) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await siteService.createObject({ name, type, level_id: levelId, zone_id: null, x, y, tags: [] });
      await refreshData();
      onClose();
      setName('');
    } catch (err) {
      alert("Impossible de créer l'équipement.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="modal-backdrop"><form className="modal" onSubmit={submit}>
    <div className="modal-head"><h2>Nouvel équipement</h2><button type="button" className="icon-btn" onClick={onClose}><X /></button></div>
    <p className="coords">X:{x} · Y:{y}</p>
    <label>Nom / référence</label><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Extincteur C-12" />
    <label>Catégorie</label><select value={type} onChange={(e) => setType(e.target.value)}><option>Équipement HSE</option><option>Accès / Porte</option><option>MonteCharge</option><option>Stockage</option><option>CVC</option><option>Elec</option></select>
    <button disabled={loading}><Save size={16} /> {loading ? 'Création...' : 'Implanter sur le plan'}</button>
  </form></div>;
}
