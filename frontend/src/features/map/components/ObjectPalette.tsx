import {
  Camera,
  DoorOpen,
  Flame,
  Home,
  Package,
  ShieldAlert,
  Truck,
  Wrench,
  X,
  Zap,
} from "lucide-react";

const OBJECT_TYPES = [
  { type: "Extincteur", label: "Extincteur", icon: Flame },
  { type: "MonteCharge", label: "Monte-charge", icon: Truck },
  { type: "Accès / Porte", label: "Porte / Accès", icon: DoorOpen },
  { type: "Stockage", label: "Stockage", icon: Package },
  { type: "BaseVie", label: "Base vie", icon: Home },
  { type: "Caméra", label: "Caméra", icon: Camera },
  { type: "Elec", label: "Armoire élec", icon: Zap },
  { type: "HSE", label: "Équipement HSE", icon: ShieldAlert },
  { type: "Maintenance", label: "Maintenance", icon: Wrench },
];

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (type: string) => void;
};

export default function ObjectPalette({ isOpen, onClose, onSelect }: Props) {
  if (!isOpen) return null;

  return (
    <div className="object-palette">
      <div className="palette-header">
        <div>
          <h3>Ajouter un objet</h3>
          <p>Choisir un type puis cliquer sur le plan</p>
        </div>

        <button onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <div className="palette-grid">
        {OBJECT_TYPES.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.type}
              onClick={() => onSelect(item.type)}
              className="palette-item"
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}