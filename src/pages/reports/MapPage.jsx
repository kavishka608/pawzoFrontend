import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
import { Crosshair, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Card, Select, Button, Segmented, Badge, StatusBadge, Spinner } from '@/components/ui';
import { VerifiedGate } from '@/components/layout/RouteGuards';
import { mapService } from '@/services/communityService';
import { REPORT_PET_TYPES, DEFAULT_CENTER } from '@/utils/constants';
import { dotIcon } from '@/utils/leafletSetup';
import { timeAgo, titleCase } from '@/utils/format';

const COLORS = { lost: '#e11d48', found: '#059669', stray: '#d97706' };
const PATHS = { lost: '/lost-pets', found: '/found-pets', stray: '/stray-reports' };

function Recenter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: false });
  }, [center, map]);
  return null;
}

function CenterOnClick({ onMove }) {
  useMapEvents({ click: (e) => onMove({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

export default function MapPage() {
  return (
    <>
      <PageHeader title="Nearby reports" description="Lost, found and stray reports around a point. Click the map to search elsewhere." />
      <VerifiedGate>
        <MapView />
      </VerifiedGate>
    </>
  );
}

function MapView() {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [kind, setKind] = useState('all');
  const [radius, setRadius] = useState('10');
  const [petType, setPetType] = useState('');
  const [status, setStatus] = useState('open');

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (p) => setCenter({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {},
      { timeout: 6000 },
    );
  }, []);

  const params = { latitude: center.lat.toFixed(6), longitude: center.lng.toFixed(6), radius_km: radius, kind, pet_type: petType, status, limit: 200 };
  const { data, isFetching } = useQuery({ queryKey: ['map', params], queryFn: () => mapService.reports(params), placeholderData: keepPreviousData });
  const features = data?.features || [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <Card padded={false} className="relative overflow-hidden">
        {isFetching && (
          <div className="absolute right-3 top-3 z-[500] rounded-full bg-white p-2 shadow">
            <Spinner className="h-4 w-4" />
          </div>
        )}
        <MapContainer center={[center.lat, center.lng]} zoom={12} className="h-[65vh] min-h-[420px] w-full">
          <Recenter center={center} />
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <CenterOnClick onMove={setCenter} />
          <Circle center={[center.lat, center.lng]} radius={Number(radius) * 1000} pathOptions={{ color: '#4f46e5', weight: 1, fillOpacity: 0.05 }} />
          {features.map((f) => {
            const [lng, lat] = f.geometry.coordinates;
            const p = f.properties;
            return (
              <Marker key={f.id} position={[lat, lng]} icon={dotIcon(COLORS[p.kind])}>
                <Popup>
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wide" style={{ color: COLORS[p.kind] }}>
                      {p.kind}
                    </p>
                    <p className="font-semibold text-slate-900">{p.pet_name || titleCase(p.pet_type)}</p>
                    <p className="text-xs text-slate-500">
                      {p.location_name} · {p.distance_km} km
                    </p>
                    <Link to={`${PATHS[p.kind]}/${p.report_id}`} className="text-xs font-semibold text-primary-600">
                      View report →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4">
          <Segmented
            options={[
              { value: 'all', label: 'All' },
              { value: 'lost', label: 'Lost' },
              { value: 'found', label: 'Found' },
              { value: 'stray', label: 'Stray' },
            ]}
            value={kind}
            onChange={setKind}
          />
          <div className="grid grid-cols-2 gap-2">
            <Select label="Radius" value={radius} onChange={(e) => setRadius(e.target.value)} options={['1', '5', '10', '25', '50', '100'].map((v) => ({ value: v, label: `${v} km` }))} />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder="Any"
              options={['open', 'reunited', 'rescued', 'closed'].map((v) => ({ value: v, label: titleCase(v) }))}
            />
          </div>
          <Select label="Pet type" value={petType} onChange={(e) => setPetType(e.target.value)} placeholder="Any" options={REPORT_PET_TYPES} />
          <Button
            variant="secondary"
            icon={Crosshair}
            className="w-full"
            onClick={() =>
              navigator.geolocation
                ? navigator.geolocation.getCurrentPosition(
                    (p) => setCenter({ lat: p.coords.latitude, lng: p.coords.longitude }),
                    () => toast.error('Location unavailable.'),
                  )
                : toast.error('Location unavailable.')
            }
          >
            Use my location
          </Button>
          <div className="flex gap-3 text-xs text-slate-500">
            {Object.entries(COLORS).map(([k, c]) => (
              <span key={k} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} /> {titleCase(k)}
              </span>
            ))}
          </div>
        </Card>
        <Card padded={false}>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <p className="text-sm font-semibold text-slate-800">{features.length} nearby</p>
            {data?.meta?.truncated && <Badge tone="amber">Showing nearest {data.meta.returned}</Badge>}
          </div>
          <ul className="max-h-[40vh] divide-y divide-slate-100 overflow-y-auto">
            {features.length === 0 && <li className="px-5 py-8 text-center text-sm text-slate-500">No reports in this area.</li>}
            {features.map((f) => (
              <li key={f.id}>
                <Link to={`${PATHS[f.properties.kind]}/${f.properties.report_id}`} className="flex items-start gap-3 px-5 py-3 hover:bg-slate-50">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: COLORS[f.properties.kind] }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{f.properties.pet_name || titleCase(f.properties.pet_type)}</p>
                    <p className="truncate text-xs text-slate-500">
                      {f.properties.distance_km} km · {timeAgo(f.properties.occurred_at)}
                    </p>
                  </div>
                  <StatusBadge status={f.properties.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
