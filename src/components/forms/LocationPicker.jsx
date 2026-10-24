import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { Crosshair, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui';
import { DEFAULT_CENTER } from '@/utils/constants';
import '@/utils/leafletSetup';

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) map.setView([lat, lng], Math.max(map.getZoom(), 13), { animate: false });
  }, [lat, lng, map]);
  return null;
}

/** Click-to-place map marker that fills latitude/longitude. */
export function LocationPicker({ latitude, longitude, onChange, error, label = 'Pin the location', required }) {
  const lat = latitude !== '' && latitude !== undefined && latitude !== null ? Number(latitude) : null;
  const lng = longitude !== '' && longitude !== undefined && longitude !== null ? Number(longitude) : null;
  const [locating, setLocating] = useState(false);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(Number(pos.coords.latitude.toFixed(7)), Number(pos.coords.longitude.toFixed(7)));
        setLocating(false);
      },
      () => {
        toast.error('Could not get your location. Click on the map instead.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </p>
        <Button size="xs" variant="secondary" icon={Crosshair} loading={locating} onClick={useMyLocation}>
          Use my location
        </Button>
      </div>
      <div className={`overflow-hidden rounded-xl border ${error ? 'border-rose-300' : 'border-slate-200'}`}>
        <MapContainer
          center={lat && lng ? [lat, lng] : [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
          zoom={lat && lng ? 14 : 11}
          scrollWheelZoom={false}
          className="h-60 w-full"
        >
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ClickHandler onPick={(a, b) => onChange(Number(a.toFixed(7)), Number(b.toFixed(7)))} />
          <Recenter lat={lat} lng={lng} />
          {lat && lng ? <Marker position={[lat, lng]} /> : null}
        </MapContainer>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <MapPin className="h-3.5 w-3.5" />
        {lat && lng ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : 'Click the map to drop a pin.'}
      </p>
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
