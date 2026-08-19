import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  ExternalLink,
  MapPin,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Calendar,
  User as UserIcon,
  Sheet,
  Filter,
} from 'lucide-react';
import { InspectionRecord } from '../types/inspection';
import { fetchInspectionHistory } from '../services/googleSheets';
import { DEFAULT_SHEET_ID, DEFAULT_FOLDER_ID } from '../config/constants';

interface InspectionHistoryProps {
  accessToken: string | null;
  onRequireAuth: () => void;
}

export const InspectionHistory: React.FC<InspectionHistoryProps> = ({
  accessToken,
  onRequireAuth,
}) => {
  const [records, setRecords] = useState<InspectionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const loadHistory = async () => {
    if (!accessToken) {
      onRequireAuth();
      return;
    }

    setIsLoading(true);
    try {
      const data = await fetchInspectionHistory(accessToken, DEFAULT_SHEET_ID);
      setRecords(data);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      loadHistory();
    }
  }, [accessToken]);

  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      rec.transformerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.statusDetails.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.inspector.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === 'ALL') return matchesSearch;
    if (statusFilter === 'NORMAL') return matchesSearch && (rec.status.includes('ปกติ') || rec.status.includes('Normal') || rec.status.includes('PASS'));
    if (statusFilter === 'WARNING') return matchesSearch && (rec.status.includes('เฝ้าระวัง') || rec.status.includes('Warning') || rec.status.includes('WARN'));
    if (statusFilter === 'CRITICAL') return matchesSearch && (rec.status.includes('ชำรุด') || rec.status.includes('ผิดปกติ') || rec.status.includes('Critical'));
    return matchesSearch;
  });

  const getStatusBadge = (statusStr: string) => {
    if (statusStr.includes('ปกติ') || statusStr.includes('NORMAL') || statusStr.includes('Normal') || statusStr.includes('PASS')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-3 h-3" />
          <span>PASS</span>
        </span>
      );
    }
    if (statusStr.includes('เฝ้าระวัง') || statusStr.includes('WARNING') || statusStr.includes('Warning') || statusStr.includes('WARN')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <AlertTriangle className="w-3 h-3" />
          <span>WARN</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
        <AlertOctagon className="w-3 h-3" />
        <span>CRIT</span>
      </span>
    );
  };

  const googleSheetsDirectUrl = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit`;

  return (
    <div className="space-y-4">
      {/* Top Header Card */}
      <section className="bg-[#1E293B] border border-slate-700 rounded-xl p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 font-mono">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <Sheet className="w-4 h-4 text-emerald-400" />
            <span>GOOGLE SHEETS INSPECTION DATABASE</span>
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            SYNCED WITH SHEET ID: <span className="text-blue-400">...{DEFAULT_SHEET_ID.slice(-10)}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={googleSheetsDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-950/40 hover:bg-emerald-900/40 text-emerald-400 border border-emerald-700/50 rounded-lg transition"
          >
            <span>OPEN GOOGLE SHEETS</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            id="btn-refresh-history"
            type="button"
            onClick={loadHistory}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
            <span>SYNC DATA</span>
          </button>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-2.5 font-mono">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-history"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="FILTER BY TRANSFORMER ID, ENGINEER, REMARKS..."
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 uppercase focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'ALL RECORDS' },
            { id: 'NORMAL', label: 'PASS' },
            { id: 'WARNING', label: 'WARN' },
            { id: 'CRITICAL', label: 'CRIT' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 text-[11px] font-bold rounded-lg whitespace-nowrap transition border ${
                statusFilter === f.id
                  ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Record List / Table Section */}
      <section className="bg-[#1E293B] border border-slate-700 rounded-xl overflow-hidden shadow-xl flex flex-col">
        <div className="px-4 py-2.5 border-b border-slate-700 bg-slate-850 flex justify-between items-center font-mono">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            RECENT INSPECTION HISTORY
          </span>
          <span className="text-[10px] text-slate-500">
            SHOWING {filteredRecords.length} OF {records.length} TOTAL RECORDS
          </span>
        </div>

        {isLoading && records.length === 0 ? (
          <div className="p-12 text-center font-mono">
            <RefreshCw className="w-6 h-6 text-blue-400 animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-300">QUERYING GOOGLE SHEETS API...</p>
            <p className="text-[11px] text-slate-500 mt-1">FETCHING LATEST COMMITTED ROWS</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-10 text-center space-y-2 font-mono">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 text-slate-500 flex items-center justify-center mx-auto">
              <Sheet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-300">
                {searchQuery || statusFilter !== 'ALL'
                  ? 'NO MATCHING RECORDS FOUND'
                  : 'NO INSPECTION RECORDS STORED IN GOOGLE SHEETS YET'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                SUBMIT A REPORT VIA THE FORM TAB TO POPULATE THIS DATABASE
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-700 bg-slate-900/50">
                  <th className="px-4 py-3 font-bold">TIMESTAMP / DATE</th>
                  <th className="px-4 py-3 font-bold">TRANSFORMER ID</th>
                  <th className="px-4 py-3 font-bold">STATUS</th>
                  <th className="px-4 py-3 font-bold">ENGINEER</th>
                  <th className="px-4 py-3 font-bold">DETAILS & LOCATION</th>
                  <th className="px-4 py-3 font-bold text-right">CLOUD ASSETS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredRecords.map((rec, idx) => (
                  <tr
                    key={rec.id || idx}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    {/* Timestamp */}
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap text-[11px]">
                      {rec.inspectionDateTime || rec.timestamp}
                    </td>

                    {/* Transformer ID */}
                    <td className="px-4 py-3 font-bold text-blue-400 whitespace-nowrap">
                      {rec.transformerId || 'N/A'}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {getStatusBadge(rec.status)}
                    </td>

                    {/* Engineer */}
                    <td className="px-4 py-3 text-slate-300 whitespace-nowrap text-[11px]">
                      {rec.inspector || '-'}
                    </td>

                    {/* Details / Summary */}
                    <td className="px-4 py-3 text-slate-300 max-w-xs truncate text-[11px]">
                      <div className="truncate text-slate-200" title={rec.statusDetails}>
                        {rec.statusDetails || '-'}
                      </div>
                      {rec.latitude && rec.longitude && rec.latitude !== '-' && (
                        <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-2.5 h-2.5 text-blue-400" />
                          <span>{rec.latitude}, {rec.longitude}</span>
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {rec.latitude && rec.longitude && rec.latitude !== '-' && (
                          <a
                            href={rec.mapsUrl || `https://www.google.com/maps?q=${rec.latitude},${rec.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-blue-400 transition"
                            title="ดูแผนที่ Google Maps"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {rec.driveLink && rec.driveLink !== '-' ? (
                          <a
                            href={rec.driveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-400 text-[10px] font-bold rounded transition"
                          >
                            <ImageIcon className="w-3 h-3" />
                            <span>VIEW DRIVE</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ) : (
                          <span className="text-[10px] text-slate-600">NO PHOTO</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
