import { AlertTriangle, Archive, Calendar, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { siteService } from "../../services/siteService";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  entity: any | null;
  onReportAnomaly: (objectId: string, entity: any) => void;
  refreshData: () => Promise<void>;
};

export default function SidebarTerrain({
  isOpen,
  onClose,
  entity,
  onReportAnomaly,
  refreshData,
}: Props) {
  if (!isOpen || !entity) return null;

  async function archiveObject() {
    const ok = window.confirm(
      "Archiver cet équipement ?\n\nIl disparaîtra de la carte, mais restera conservé dans l'historique."
    );

    if (!ok) return;

    try {
      await siteService.deleteObject(entity.id);
      await refreshData();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Erreur pendant l'archivage de l'équipement.");
    }
  }

  return (
    <aside className="sidebar-terrain">
      <div className="sidebar-header">
        <div>
          <span className="entity-type">{entity.type}</span>
          <h2>{entity.name}</h2>
        </div>

        <button className="icon-btn" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="sidebar-body">
        <div className="status-card">
          <div>
            <small>Statut</small>
            <strong className={`status-text status-${entity.status}`}>
              ● {entity.status}
            </strong>
          </div>

          <div className="qr-box">
            <QRCodeSVG
              value={`${window.location.origin}/objects/scan/${entity.qr_code_slug}`}
              size={72}
            />
            <span>{entity.qr_code_slug}</span>
          </div>
        </div>

        <div className="meta-row">
          <Calendar size={16} /> Dernier contrôle :{" "}
          {entity.last_check_at
            ? new Date(entity.last_check_at).toLocaleDateString()
            : "Jamais vérifié"}
        </div>

        <div className="tag-list">
          {entity.tags?.map((t: string) => (
            <span key={t}>#{t}</span>
          ))}
        </div>

        <button
          className="warning full"
          onClick={() => onReportAnomaly(entity.id, entity)}
        >
          + Signaler une anomalie
        </button>

        <button className="danger full" onClick={archiveObject}>
          <Archive size={16} /> Archiver l'équipement
        </button>

        <section>
          <h3>
            <AlertTriangle size={16} /> Anomalies actives
          </h3>

          {!entity.anomalies || entity.anomalies.length === 0 ? (
            <p className="empty-ok">Aucune anomalie en cours.</p>
          ) : (
            <div className="anomaly-list">
              {entity.anomalies.map((a: any) => (
                <div key={a.id} className="anomaly-card">
                  <strong>{a.title}</strong>
                  <span>
                    {a.severity} · {a.status}
                  </span>
                  <p>{a.description}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}