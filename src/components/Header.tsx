import React from 'react';
import { Zap, LogOut, CheckCircle2, Sheet, HardDrive, RefreshCw } from 'lucide-react';
import { User } from 'firebase/auth';
import { DEFAULT_SHEET_ID, DEFAULT_FOLDER_ID } from '../config/constants';

interface HeaderProps {
  user: User | null;
  hasToken: boolean;
  isAuthenticating: boolean;
  onLogin: () => void;
  onLogout: () => void;
  activeTab: 'form' | 'history';
  onTabChange: (tab: 'form' | 'history') => void;
  historyCount: number;
  onOpenConfig: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  hasToken,
  isAuthenticating,
  onLogin,
  onLogout,
  activeTab,
  onTabChange,
  historyCount,
  onOpenConfig,
}) => {
  return (
    <header className="bg-[#1E293B] border-b border-slate-700 text-slate-100 sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between py-3 gap-3">
          {/* Logo and Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-blue-900/30">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white uppercase font-sans">
                  TRANSFORMER INSPECTION PORTAL
                </h1>
                <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  PEA/MEA
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                ระบบรายงานผลการตรวจสอบหม้อแปลงไฟฟ้า & CLOUD SYNC
              </p>
            </div>
          </div>

          {/* System Telemetry Badge & Auth */}
          <div className="flex items-center justify-between md:justify-end gap-2.5 flex-wrap">
            {/* System Status Pill */}
            <button
              onClick={onOpenConfig}
              type="button"
              className="flex items-center gap-2 text-[11px] font-mono bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-700 hover:border-slate-600 text-slate-300 transition"
              title="ตรวจสอบสถานะการเชื่อมต่อ Google Sheets และ Drive"
            >
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                SYSTEM ONLINE
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400 hidden lg:inline">
                SHEET: ...{DEFAULT_SHEET_ID.slice(-6)}
              </span>
              <span className="text-slate-600 hidden lg:inline">|</span>
              <span className="text-slate-400 hidden sm:inline">
                DRIVE: ...{DEFAULT_FOLDER_ID.slice(-5)}
              </span>
            </button>

            {user && hasToken ? (
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg p-1 pl-2.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-5 h-5 rounded-full ring-1 ring-slate-600"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                    {user.displayName?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="text-left pr-1 hidden sm:block">
                  <div className="text-[11px] font-mono text-slate-200 truncate max-w-[120px]">
                    {user.displayName || user.email}
                  </div>
                </div>
                <button
                  id="header-logout-btn"
                  onClick={onLogout}
                  className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition"
                  title="ออกจากระบบ Google"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="header-login-btn"
                onClick={onLogin}
                disabled={isAuthenticating}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-900/30 transition disabled:opacity-50"
              >
                {isAuthenticating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                    <span>CONNECTING...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5 bg-white rounded-full p-0.5" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                    <span>SIGN IN GOOGLE</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-t border-slate-700/80 -mb-px space-x-6 text-xs font-mono">
          <button
            id="tab-new-inspection"
            onClick={() => onTabChange('form')}
            className={`py-2.5 border-b-2 font-bold uppercase tracking-wider transition flex items-center gap-2 ${
              activeTab === 'form'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>NEW INSPECTION REPORT</span>
          </button>
          <button
            id="tab-inspection-history"
            onClick={() => onTabChange('history')}
            className={`py-2.5 border-b-2 font-bold uppercase tracking-wider transition flex items-center gap-2 ${
              activeTab === 'history'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>INSPECTION DATABASE & LOGS</span>
            {historyCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] rounded bg-slate-900 text-blue-400 border border-slate-700 font-bold">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
