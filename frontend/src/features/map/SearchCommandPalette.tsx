import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Map, Package, Search, Truck } from 'lucide-react';
import { siteService } from '../../services/siteService';

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function SearchCommandPalette({ siteId }: { siteId: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debounced = useDebounce(query, 300);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((v) => !v); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 40); else { setQuery(''); setResults([]); } }, [open]);

  useEffect(() => {
    if (!open || debounced.length < 2) { setResults([]); return; }
    setLoading(true);
    siteService.search(siteId, debounced).then(setResults).catch(() => setResults([])).finally(() => setLoading(false));
  }, [debounced, open, siteId]);

  const icon = (type: string) => type === 'site_object' ? <Package /> : type === 'anomaly' ? <AlertTriangle /> : type === 'delivery' ? <Truck /> : <Map />;
  if (!open) return null;
  return <div className="spotlight-backdrop">
    <div className="spotlight">
      <div className="spotlight-input"><Search size={20} /><input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher MC4, extincteur, WC bouché..." /><kbd>ESC</kbd></div>
      <div className="spotlight-results">
        {loading && <p>Recherche...</p>}
        {!loading && query.length >= 2 && results.length === 0 && <p>Aucun résultat.</p>}
        {results.map((r, i) => <button key={`${r.type}-${i}`} onClick={() => { setOpen(false); navigate(r.target_url); }} className="spotlight-row"><span>{icon(r.type)}</span><div><strong>{r.title}</strong><small>{r.subtitle}</small></div>{r.status && <em>{r.status}</em>}</button>)}
      </div>
      <div className="spotlight-foot">Ctrl + K — recherche globale chantier</div>
    </div>
  </div>;
}
