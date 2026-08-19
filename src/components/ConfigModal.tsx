import React from 'react';
import { X, Sheet, HardDrive, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { DEFAULT_SHEET_ID, DEFAULT_FOLDER_ID } from '../config/constants';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConfigModal: React.FC<ConfigModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const googleSheetsDirectUrl = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit`;
  const googleDriveFolderUrl = `https://drive.google.com/drive/folders/${DEFAULT_FOLDER_ID}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs font-mono animate-fade-in">
      <div className="bg-[#1E293B] rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-700 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-100">
              GOOGLE WORKSPACE CLOUD INTEGRATION TARGETS
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-slate-300">
          <p className="text-[11px] text-slate-400">
            THIS SYSTEM COMMITS DATA DIRECTLY TO THE AUTHORIZED GOOGLE WORKSPACE ENDPOINTS:
          </p>

          {/* Google Sheets info */}
          <div className="p-3.5 bg-slate-900 border border-slate-700 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-emerald-400">
                <Sheet className="w-4 h-4 text-emerald-400" />
                <span className="uppercase text-xs">GOOGLE SHEETS (DATA LOGS)</span>
              </div>
              <a
                href={googleSheetsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-bold underline"
              >
                <span>OPEN SHEET</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="text-[11px] bg-slate-950 p-2 rounded text-slate-300 break-all border border-slate-800 select-all font-mono">
              TARGET_SHEET_ID = "{DEFAULT_SHEET_ID}"
            </div>
          </div>

          {/* Google Drive folder info */}
          <div className="p-3.5 bg-slate-900 border border-slate-700 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-blue-400">
                <HardDrive className="w-4 h-4 text-blue-400" />
                <span className="uppercase text-xs">GOOGLE DRIVE (PHOTO VAULT)</span>
              </div>
              <a
                href={googleDriveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-bold underline"
              >
                <span>OPEN FOLDER</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="text-[11px] bg-slate-950 p-2 rounded text-slate-300 break-all border border-slate-800 select-all font-mono">
              TARGET_FOLDER_ID = "{DEFAULT_FOLDER_ID}"
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold uppercase tracking-wider rounded-lg transition"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
