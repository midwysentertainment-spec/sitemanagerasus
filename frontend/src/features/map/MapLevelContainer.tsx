import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ImageOverlay, MapContainer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { AlertCircle, Eye, Plus } from 'lucide-react';
import { API_URL } from '../../services/api';
import { siteService } from '../../services/siteService';
import FilterBar from './FilterBar';
import SidebarTerrain from './SidebarTerrain';
import ModalCreateObject from '../objects/ModalCreateObject';
import ModalCreateAnomaly from '../anomalies/ModalCreateAnomaly';

type Mode = 'view' | 'add-object' | 'report-anomaly';
type Props = { levelId: string; planUrlRaw: string; planWidth: number; planHeight: number };

function markerIcon(status: string) {
  const color = status === 'Conforme' ? '#16a34a' : status === 'HS' ? '#dc2626' : '#f59e0b';
  return L.divIcon({ html: `<div class="marker-dot" style="background:${color}"></div>`, className: 'marker-wrap', iconSize: [18,18], iconAnchor: [9,9] });
}

function MapFocusController({ objects, searchParams, onFocus }: { objects: any[]; searchParams: URLSearchParams; onFocus: (entity: any) => void }) {
  const map = useMap();
  useEffect(() => {
    if (!objects.length) return;
    const objectId = searchParams.get('focus_object');
    const anomalyId = searchParams.get('focus_anomaly');
    const target = objectId ? objects.find((o) => o.id === objectId) : anomalyId ? objects.find((o) => o.anomalies?.some((a: any) => a.id === anomalyId)) : null;
    if (target) {
      map.flyTo([target.y, target.x], 1.5, { animate: true, duration: 0.8 });
      onFocus(target);
    }
  }, [objects, searchParams, map, onFocus]);
  return null;
}

export default function MapLevelContainer({ levelId, planUrlRaw, planWidth, planHeight }: Props) {
  const [mode, setMode] = useState<Mode>('view');
  const [objects, setObjects] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [objectModal, setObjectModal] = useState(false);
  const [anomalyModal, setAnomalyModal] = useState(false);
  const [coords, setCoords] = useState<{x:number;y:number} | null>(null);
  const [actionObjectId, setActionObjectId] = useState<string | undefined>();
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [activeStatus, setActiveStatus] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const bounds = useMemo<L.LatLngBoundsExpression>(() => [[0,0],[planHeight,planWidth]], [planHeight, planWidth]);
  const fullPlanUrl = planUrlRaw.startsWith('http') ? planUrlRaw : `${API_URL}${planUrlRaw}`;

  const refreshData = async () => {
    const data = await siteService.getObjectsByLevel(levelId, activeTags, activeStatus);
    setObjects(data);
    if (selected) {
      const updated = data.find((o: any) => o.id === selected.id);
      if (updated) setSelected(updated);
    }
  };
  useEffect(() => { refreshData().catch(console.error); }, [levelId, activeTags, activeStatus]);

  function MapEventsHandler() {
    useMapEvents({ click(e) {
      if (mode === 'view') return;
      const x = Math.round(e.latlng.lng); const y = Math.round(e.latlng.lat);
      if (x < 0 || x > planWidth || y < 0 || y > planHeight) return;
      setCoords({ x, y }); setActionObjectId(undefined);
      if (mode === 'add-object') setObjectModal(true);
      if (mode === 'report-anomaly') setAnomalyModal(true);
      setMode('view');
    }});
    return null;
  }

  const focusMatch = (entity: any) => {
    setSelected(entity); setSidebarOpen(true); setMode('view');
    const next = new URLSearchParams(searchParams); next.delete('focus_object'); next.delete('focus_anomaly'); setSearchParams(next, { replace: true });
  };

  const reportFromSidebar = (objectId: string, entity: any) => { setSidebarOpen(false); setCoords({ x: entity.x, y: entity.y }); setActionObjectId(objectId); setAnomalyModal(true); };

  return <div className="terrain-map-root">
    <div className="map-tools">
      <button className={mode === 'view' ? 'active' : ''} onClick={() => setMode('view')}><Eye size={14} /> Inspection</button>
      <button className={mode === 'add-object' ? 'active blue' : ''} onClick={() => setMode('add-object')}><Plus size={14} /> Implanter</button>
      <button className={mode === 'report-anomaly' ? 'active amber' : ''} onClick={() => setMode('report-anomaly')}><AlertCircle size={14} /> Défaut zone</button>
    </div>
    <FilterBar activeTags={activeTags} setActiveTags={setActiveTags} activeStatus={activeStatus} setActiveStatus={setActiveStatus} />
    <MapContainer crs={L.CRS.Simple} bounds={bounds} maxZoom={2} minZoom={-2} style={{ height: '100%', width: '100%' }}>
      <ImageOverlay url={fullPlanUrl} bounds={bounds} />
      <MapEventsHandler />
      <MapFocusController objects={objects} searchParams={searchParams} onFocus={focusMatch} />
      {objects.map((obj) => <Marker key={obj.id} position={[obj.y, obj.x]} icon={markerIcon(obj.status)} eventHandlers={{ click: () => { setSelected(obj); setSidebarOpen(true); setMode('view'); } }} />)}
    </MapContainer>
    <SidebarTerrain isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} entity={selected} onReportAnomaly={reportFromSidebar} />
    {coords && <ModalCreateObject isOpen={objectModal} onClose={() => setObjectModal(false)} x={coords.x} y={coords.y} levelId={levelId} refreshData={refreshData} />}
    <ModalCreateAnomaly isOpen={anomalyModal} onClose={() => setAnomalyModal(false)} x={coords?.x} y={coords?.y} levelId={levelId} objectId={actionObjectId} refreshData={refreshData} />
  </div>;
}
