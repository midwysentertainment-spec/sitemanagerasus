import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ImageOverlay, MapContainer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { ArrowLeft } from "lucide-react";
import { API_URL } from "../../../services/api";
import {
  CreateMapObjectPayload,
  MapObject,
  mapService,
} from "../services/mapService";
import MapToolbar from "../components/MapToolbar";
import ObjectPalette from "../components/ObjectPalette";
import SidebarTerrain from "../SidebarTerrain";

type Mode = "inspection" | "add-object" | "anomaly";

function markerIcon(status: string) {
  const color =
    status === "Conforme"
      ? "#16a34a"
      : status === "HS"
      ? "#dc2626"
      : status === "Alerte"
      ? "#f97316"
      : "#f59e0b";

  return L.divIcon({
    html: `<div class="marker-dot" style="background:${color}"></div>`,
    className: "marker-wrap",
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

export default function MapEditorPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();

  const [level, setLevel] = useState<any>(null);
  const [objects, setObjects] = useState<MapObject[]>([]);
  const [mode, setMode] = useState<Mode>("inspection");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("Extincteur");
  const [selectedObject, setSelectedObject] = useState<MapObject | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function refresh() {
    if (!levelId) return;
    const [levelData, objectData] = await Promise.all([
      mapService.getLevel(levelId),
      mapService.getObjects(levelId),
    ]);

    setLevel(levelData);
    setObjects(objectData);
  }

  useEffect(() => {
    refresh().catch(console.error);
  }, [levelId]);

  const bounds = useMemo<L.LatLngBoundsExpression>(() => {
    if (!level) return [[0, 0], [1000, 1000]];
    return [[0, 0], [level.plan_height, level.plan_width]];
  }, [level]);

  const planUrl =
    level?.plan_url?.startsWith("http") ? level.plan_url : `${API_URL}${level?.plan_url}`;

  function MapClickHandler() {
    useMapEvents({
      async click(e) {
        if (!levelId || !level) return;

        if (mode !== "add-object") return;

        const x = Math.round(e.latlng.lng);
        const y = Math.round(e.latlng.lat);

        if (x < 0 || y < 0 || x > level.plan_width || y > level.plan_height) return;

        const payload: CreateMapObjectPayload = {
          level_id: levelId,
          name: `${selectedType} ${objects.length + 1}`,
          type: selectedType,
          x,
          y,
          tags: [selectedType],
        };

        const created = await mapService.createObject(payload);
        setObjects((prev) => [...prev, created]);
        setSelectedObject(created);
        setSidebarOpen(true);
        setMode("inspection");
        setPaletteOpen(false);
      },
    });

    return null;
  }

  if (!level) {
    return (
      <div className="map-loading">
        Chargement de la carte...
      </div>
    );
  }

  if (!level.plan_url) {
    return (
      <div className="map-loading">
        Aucun plan chargé pour ce niveau.
      </div>
    );
  }

  return (
    <div className="map-editor-page">
      <div className="map-header">
        <button onClick={() => navigate("/dashboard")}>
          <ArrowLeft size={16} /> Dashboard
        </button>

        <div>
          <h2>{level.name}</h2>
          <p>
            Plan {level.plan_width} × {level.plan_height}
          </p>
        </div>
      </div>

      <MapToolbar
        mode={mode}
        onModeChange={setMode}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <ObjectPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelect={(type) => {
          setSelectedType(type);
          setMode("add-object");
          setPaletteOpen(false);
        }}
      />

      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        maxZoom={2}
        minZoom={-2}
        style={{ width: "100%", height: "100%" }}
      >
        <ImageOverlay url={planUrl} bounds={bounds} />
        <MapClickHandler />

        {objects.map((obj) => (
          <Marker
            key={obj.id}
            position={[obj.y, obj.x]}
            icon={markerIcon(obj.status)}
            eventHandlers={{
              click: () => {
                setSelectedObject(obj);
                setSidebarOpen(true);
              },
            }}
          />
        ))}
      </MapContainer>

      <SidebarTerrain
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        entity={selectedObject}
        onReportAnomaly={() => {}}
	refreshData={refresh}
      />
    </div>
  );
}