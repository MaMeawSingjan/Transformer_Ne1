import React, { useState } from 'react';
import { MapPin, Navigation, ExternalLink, RefreshCw, AlertTriangle, CheckCircle2, Edit3 } from 'lucide-react';
import { GeoLocationData } from '../types/inspection';
import { getCurrentCoordinates, getGoogleMapsUrl } from '../utils/geo';

interface LocationPickerProps {
  location: GeoLocationData | null;
  onLocationChange: (loc: GeoLocationData | null) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  location,
  onLocationChange,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isManualEdit, setIsManualEdit] = useState(false);
  const [manualLat, setManualLat] = useState(location?.latitude?.toString() || '');
  const [manualLng, setManualLng] = useState(location?.longitude?.toString() || '');

  const fetchGps = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const coords = await getCurrentCoordinates();
      onLocationChange(coords);
      setManualLat(coords.latitude.toString());
      setManualLng(coords.longitude.toString());
    } catch (err: any) {
      setErrorMsg(err?.message || 'ไม่สามารถค้นหาตำแหน่ง GPS ได้');
    } finally {
      setIsLoading(false);
    }
  };

  const applyManualCoords = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setErrorMsg('กรุณากรอกพิกัดละติจูด (-90 ถึง 90) และลองจิจูด (-180 ถึง 180) ให้ถูกต้อง');
      return;
    }

    setErrorMsg(null);
    onLocationChange({
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
      accuracy: 0,
      timestamp: Date.now(),
    });
    setIsManualEdit(false);
  };

  return (
    <div className="space-y-3">
      {/* Action header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 font-mono">
          <MapPin className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            GPS Location Coordinates
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono">
          <button
            id="btn-get-gps"
            type="button"
            onClick={fetchGps}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-lg shadow-md shadow-blue-900/20 transition disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>ACQUIRING GPS...</span>
              </>
            ) : (
              <>
                <Navigation className="w-3.5 h-3.5" />
                <span>GET GPS COORDS</span>
              </>
            )}
          </button>

          <button
            id="btn-manual-coords-toggle"
            type="button"
            onClick={() => setIsManualEdit(!isManualEdit)}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs transition"
            title="กรอกพิกัดด้วยตนเอง"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-xl flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">{errorMsg}</p>
            <p className="mt-0.5 text-slate-400">สามารถกดปุ่มแก้ไขเพื่อกรอกพิกัดด้วยตนเองได้</p>
          </div>
        </div>
      )}

      {/* Manual Input Fields if toggled */}
      {isManualEdit && (
        <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl space-y-2 font-mono">
          <div className="text-[11px] font-bold uppercase text-slate-400">
            Manual Coordinate Entry:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block uppercase">Latitude</label>
              <input
                id="input-manual-lat"
                type="text"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                placeholder="เช่น 13.756331"
                className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-700 text-slate-100 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block uppercase">Longitude</label>
              <input
                id="input-manual-lng"
                type="text"
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
                placeholder="เช่น 100.501765"
                className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-700 text-slate-100 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsManualEdit(false)}
              className="px-2.5 py-1 text-xs text-slate-400 hover:bg-slate-800 rounded-lg"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={applyManualCoords}
              className="px-3 py-1 text-xs bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500"
            >
              SAVE COORDS
            </button>
          </div>
        </div>
      )}

      {/* Coordinate Display Card */}
      {location ? (
        <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-between flex-wrap gap-2">
          <div className="space-y-1 font-mono">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-slate-200">
                {location.latitude.toFixed(6)}° N, {location.longitude.toFixed(6)}° E
              </span>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-3">
              {location.accuracy > 0 ? (
                <span className="text-emerald-400">ACCURACY: ±{location.accuracy}m</span>
              ) : (
                <span className="text-slate-400">(MANUAL ENTRY)</span>
              )}
              {location.timestamp && (
                <span>TIME: {new Date(location.timestamp).toLocaleTimeString('th-TH')}</span>
              )}
            </div>
          </div>

          <a
            id="link-view-google-maps"
            href={getGoogleMapsUrl(location.latitude, location.longitude)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-blue-400 text-xs font-mono font-bold rounded-lg transition"
          >
            <span>VIEW MAPS</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>
        </div>
      ) : (
        <div className="p-3 bg-slate-900/60 border border-dashed border-slate-700 rounded-xl text-center text-xs text-slate-400 font-mono">
          NO GPS LOCK • CLICK <strong className="text-blue-400">"GET GPS COORDS"</strong> TO ACQUIRE POSITION
        </div>
      )}
    </div>
  );
};
