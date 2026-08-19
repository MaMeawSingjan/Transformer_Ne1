import React from 'react';
import { CheckCircle, ExternalLink, HardDrive, Sheet, X, ArrowRight } from 'lucide-react';
import { DEFAULT_SHEET_ID, DEFAULT_FOLDER_ID } from '../config/constants';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  transformerId: string;
  photoDriveLink: string;
  sheetRowRange?: string;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  isOpen,
  onClose,
  transformerId,
  photoDriveLink,
  sheetRowRange,
}) => {
  if (!isOpen) return null;

  const googleSheetsDirectUrl = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit`;
  const googleDriveFolderUrl = `https://drive.google.com/drive/folders/${DEFAULT_FOLDER_ID}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in font-mono">
      <div className="bg-[#1E293B] rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-700 text-center space-y-5">
        <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-bold uppercase tracking-wider text-slate-100">
            TRANSMISSION SUCCESSFUL
          </h3>
          <p className="text-xs text-slate-400">
            INSPECTION REPORT COMMITTED FOR TRANSFORMER{' '}
            <span className="font-bold text-blue-400">{transformerId}</span>
          </p>
        </div>

        {/* Action card for Google Drive & Google Sheets */}
        <div className="space-y-2.5 text-left text-xs bg-slate-900 p-4 rounded-lg border border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-300 font-semibold">
              <HardDrive className="w-4 h-4 text-blue-400" />
              <span>DRIVE ASSET:</span>
            </div>
            <a
              href={photoDriveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-bold hover:underline"
            >
              <span>VIEW IN DRIVE</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="border-t border-slate-800 pt-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-300 font-semibold">
              <Sheet className="w-4 h-4 text-emerald-400" />
              <span>SHEET ROW:</span>
            </div>
            <a
              href={googleSheetsDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold hover:underline"
            >
              <span>VIEW SHEET ROW</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="pt-1 flex items-center justify-center gap-3">
          <button
            id="btn-close-success-modal"
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-md shadow-blue-900/30 transition"
          >
            CREATE NEXT INSPECTION
          </button>
        </div>
      </div>
    </div>
  );
};
