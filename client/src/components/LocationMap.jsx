import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import icon2x from 'leaflet/dist/images/marker-icon-2x.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';
L.Icon.Default.mergeOptions({ iconUrl: icon, iconRetinaUrl: icon2x, shadowUrl: shadow });

function Helper({ lat, lng, onPick }) {
  const map = useMap();
  useMapEvents({ click: e => onPick && onPick(e.latlng.lat, e.latlng.lng) });
  useEffect(() => { if (lat != null && lng != null) map.setView([lat, lng], Math.max(map.getZoom(), 11)); }, [lat, lng, map]);
  return null;
}
// Free OpenStreetMap map. Pass onPick to let people tap to choose a place.
export default function LocationMap({ lat, lng, onPick, height = 300 }) {
  const has = lat != null && lng != null && lat !== '' && lng !== '';
  return (
    <div className="overflow-hidden rounded-3xl border border-gold shadow-glow" style={{ height }}>
      <MapContainer center={has ? [lat, lng] : [15.3, 75.7]} zoom={has ? 11 : 6} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {has && <Marker position={[Number(lat), Number(lng)]} />}
        <Helper lat={has ? Number(lat) : null} lng={has ? Number(lng) : null} onPick={onPick} />
      </MapContainer>
    </div>
  );
}
