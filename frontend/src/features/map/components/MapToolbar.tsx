import { AlertTriangle, Eye, Plus } from "lucide-react";

type Mode = "inspection" | "add-object" | "anomaly";

type Props = {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onOpenPalette: () => void;
};

export default function MapToolbar({ mode, onModeChange, onOpenPalette }: Props) {
  return (
    <div className="map-toolbar">
      <button
        className={mode === "inspection" ? "active" : ""}
        onClick={() => onModeChange("inspection")}
      >
        <Eye size={16} /> Inspection
      </button>

      <button
        className={mode === "add-object" ? "active blue" : ""}
        onClick={() => {
          onModeChange("add-object");
          onOpenPalette();
        }}
      >
        <Plus size={16} /> Ajouter
      </button>

      <button
        className={mode === "anomaly" ? "active amber" : ""}
        onClick={() => onModeChange("anomaly")}
      >
        <AlertTriangle size={16} /> Anomalie
      </button>
    </div>
  );
}