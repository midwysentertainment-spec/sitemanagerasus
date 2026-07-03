import { useState } from "react";
import { X, Upload } from "lucide-react";
import { siteService } from "../../services/siteService";

type Props = {
  isOpen: boolean;
  levelId: string | null;
  levelName: string | null;
  onClose: () => void;
  onUploaded: () => void;
};

export default function UploadPlanModal({
  isOpen,
  levelId,
  levelName,
  onClose,
  onUploaded,
}: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen || !levelId) return null;

  async function handleUpload() {
    if (!file) return;

    setLoading(true);

    try {
      await siteService.uploadPlan(levelId, file);
      onUploaded();
      setFile(null);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Erreur pendant l'import du plan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2>Importer un plan</h2>
            <p>Niveau : {levelName}</p>
          </div>

          <button onClick={onClose} className="icon-button">
            <X size={20} />
          </button>
        </div>

        <div className="upload-zone">
          <Upload size={32} />
          <p>Sélectionne un plan PNG ou JPG</p>

          <input
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />

          {file && <strong>{file.name}</strong>}
        </div>

        <button
          className="primary-button"
          onClick={handleUpload}
          disabled={!file || loading}
        >
          {loading ? "Import en cours..." : "Importer le plan"}
        </button>
      </div>
    </div>
  );
}