import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Building2,
  LogOut,
  MapPinned,
  Search,
  Upload,
} from "lucide-react";
import { siteService } from "../services/siteService";
import SearchCommandPalette from "../features/map/SearchCommandPalette";
import UploadPlanModal from "../features/plans/UploadPlanModal";

type Site = { id: string; name: string; address?: string };

type Level = {
  id: string;
  name: string;
  plan_url?: string;
  plan_width?: number;
  plan_height?: number;
};

type Hierarchy = {
  id: string;
  name: string;
  buildings?: {
    id: string;
    name: string;
    levels?: Level[];
  }[];
};

export default function DashboardPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>("");
  const [hierarchy, setHierarchy] = useState<Hierarchy | null>(null);
  const [alerts, setAlerts] = useState<any>(null);

  const [uploadLevelId, setUploadLevelId] = useState<string | null>(null);
  const [uploadLevelName, setUploadLevelName] = useState<string | null>(null);

  const navigate = useNavigate();

  async function refreshDashboard(siteId = selectedSite) {
    if (!siteId) return;

    try {
      const h = await siteService.getSiteHierarchy(siteId);
      setHierarchy(h);
    } catch {
      setHierarchy(null);
    }

    try {
      const a = await siteService.getDashboardAlerts(siteId);
      setAlerts(a);
    } catch {
      setAlerts(null);
    }
  }

  useEffect(() => {
    siteService
      .listSites()
      .then((data) => {
        setSites(data);
        if (data[0]?.id) setSelectedSite(data[0].id);
      })
      .catch(() => setSites([]));
  }, []);

  useEffect(() => {
    if (!selectedSite) return;
    refreshDashboard(selectedSite);
  }, [selectedSite]);

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  function openUpload(level: Level) {
    setUploadLevelId(level.id);
    setUploadLevelName(level.name);
  }

  return (
    <div className="dash app-shell">
      {selectedSite && <SearchCommandPalette siteId={selectedSite} />}

      <header className="topbar">
        <div>
          <h1>SiteManager OS</h1>
          <p>Pilote Pont de Sèvres — Tableau de bord</p>
        </div>

        <button className="secondary small" onClick={logout}>
          <LogOut size={16} /> Déconnexion
        </button>
      </header>

      <section className="panel">
        <div className="panel-title">
          <Building2 size={18} /> Chantier
        </div>

        <select value={selectedSite} onChange={(e) => setSelectedSite(e.target.value)}>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>

        <div className="hint">
          <Search size={14} /> Appuie sur <b>Ctrl + K</b> pour rechercher un équipement,
          une anomalie ou un niveau.
        </div>
      </section>

      <section className="grid">
        <div className="tile">
          <h3>Anomalies urgentes</h3>
          <strong>{alerts?.anomalies_urgentes_count ?? 0}</strong>
        </div>

        <div className="tile">
          <h3>Équipements HS</h3>
          <strong>{alerts?.equipements_hs_count ?? 0}</strong>
        </div>

        <div className="tile">
          <h3>Contrôles en retard</h3>
          <strong>{alerts?.objets_en_retard_de_controle_count ?? 0}</strong>
        </div>
      </section>

      <section className="panel">
        <div className="panel-title">
          <MapPinned size={18} /> Niveaux cartographiques
        </div>

        {!hierarchy && <p>Aucune hiérarchie chargée.</p>}

        {hierarchy?.buildings?.map((building) => (
          <div className="building-block" key={building.id}>
            <h3>{building.name}</h3>

            <div className="level-list">
              {building.levels?.map((level) => (
                <div className="level-card" key={level.id}>
                  <span>{level.name}</span>

                  <small>
                    {level.plan_url
                      ? `Plan disponible ${level.plan_width ?? ""} × ${level.plan_height ?? ""}`
                      : "Plan non chargé"}
                  </small>

                  <div className="level-actions">
                    <button
                      className="secondary small"
                      type="button"
                      onClick={() => openUpload(level)}
                    >
                      <Upload size={14} /> Importer
                    </button>

                    {level.plan_url && (
                      <Link className="primary-link" to={`/map/levels/${level.id}`}>
                        Ouvrir la carte
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {alerts?.anomalies_urgentes?.length > 0 && (
        <section className="panel alert-panel">
          <div className="panel-title">
            <AlertTriangle size={18} /> Alertes critiques
          </div>

          {alerts.anomalies_urgentes.map((a: any) => (
            <div key={a.id} className="alert-row">
              {a.title} — {a.severity}
            </div>
          ))}
        </section>
      )}

      <UploadPlanModal
        isOpen={!!uploadLevelId}
        levelId={uploadLevelId}
        levelName={uploadLevelName}
        onClose={() => {
          setUploadLevelId(null);
          setUploadLevelName(null);
        }}
        onUploaded={() => refreshDashboard()}
      />
    </div>
  );
}