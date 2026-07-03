const COMMON_TAGS = ['HSE','Accès','MonteCharge','Livraison','Stockage','BaseVie','Elec','CVC','Signalétique'];
const STATUSES = ['À vérifier','HS','Conforme'];

type Props = {
  activeTags: string[];
  setActiveTags: (tags: string[]) => void;
  activeStatus: string | null;
  setActiveStatus: (status: string | null) => void;
};

export default function FilterBar({ activeTags, setActiveTags, activeStatus, setActiveStatus }: Props) {
  const toggleTag = (tag: string) => activeTags.includes(tag) ? setActiveTags(activeTags.filter((t) => t !== tag)) : setActiveTags([...activeTags, tag]);
  const hasFilters = activeTags.length > 0 || !!activeStatus;
  return (
    <div className="filter-bar">
      {hasFilters && <button className="chip reset" onClick={() => { setActiveTags([]); setActiveStatus(null); }}>Tout afficher</button>}
      <div className="chip-group status-group">
        {STATUSES.map((s) => <button key={s} onClick={() => setActiveStatus(activeStatus === s ? null : s)} className={`chip ${activeStatus === s ? 'active' : ''}`}>{s === 'HS' ? '🔴' : s === 'À vérifier' ? '🟠' : '🟢'} {s}</button>)}
      </div>
      {COMMON_TAGS.map((tag) => <button key={tag} onClick={() => toggleTag(tag)} className={`chip ${activeTags.includes(tag) ? 'active dark' : ''}`}>#{tag}</button>)}
    </div>
  );
}
