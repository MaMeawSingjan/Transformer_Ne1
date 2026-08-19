import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  Zap,
  ShieldCheck,
  HardDrive,
  Sheet,
  Camera,
  MapPin,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { initAuth, googleSignIn, logout } from './services/auth';
import { Header } from './components/Header';
import { InspectionForm } from './components/InspectionForm';
import { InspectionHistory } from './components/InspectionHistory';
import { SuccessModal } from './components/SuccessModal';
import { ConfigModal } from './components/ConfigModal';
import { fetchInspectionHistory } from './services/googleSheets';
import { DEFAULT_SHEET_ID, DEFAULT_FOLDER_ID } from './config/constants';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');
  const [historyCount, setHistoryCount] = useState<number>(0);

  // Success Modal
  const [successData, setSuccessData] = useState<{
    isOpen: boolean;
    transformerId: string;
    photoDriveLink: string;
    sheetRowRange?: string;
  }>({
    isOpen: false,
    transformerId: '',
    photoDriveLink: '',
  });

  // Config Modal
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        if (token) {
          fetchHistoryCount(token);
        }
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const fetchHistoryCount = async (token: string) => {
    try {
      const records = await fetchInspectionHistory(token, DEFAULT_SHEET_ID);
      setHistoryCount(records.length);
    } catch {
      // Ignored
    }
  };

  const handleLogin = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        fetchHistoryCount(res.accessToken);
      }
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      setAuthError(err?.message || 'การเข้าสู่ระบบ Google ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
  };

  const handleInspectionSuccess = (result: {
    transformerId: string;
    photoDriveLink: string;
    sheetRowRange?: string;
  }) => {
    setSuccessData({
      isOpen: true,
      transformerId: result.transformerId,
      photoDriveLink: result.photoDriveLink,
      sheetRowRange: result.sheetRowRange,
    });
    if (accessToken) {
      fetchHistoryCount(accessToken);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* App Header */}
      <Header
        user={user}
        hasToken={!!accessToken}
        isAuthenticating={isAuthenticating}
        onLogin={handleLogin}
        onLogout={handleLogout}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        historyCount={historyCount}
        onOpenConfig={() => setIsConfigOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
        {/* Google Authentication Alert / Banner if not logged in */}
        {!accessToken && (
          <div className="mb-6 bg-[#1E293B] border border-amber-500/40 rounded-xl p-5 text-slate-200 shadow-xl font-mono">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center flex-shrink-0 font-bold">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                      AUTHENTICATION REQUIRED
                    </span>
                    <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-100">
                      SIGN IN FOR GOOGLE WORKSPACE DIRECT SYNC
                    </h2>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 font-sans">
                    ระบบจะบันทึกข้อมูลผลการตรวจลง Google Sheets (ID: <span className="font-mono text-blue-400">...{DEFAULT_SHEET_ID.slice(-8)}</span>) และอัปโหลดภาพหน้างานเข้า Google Drive Folder อัตโนมัติ
                  </p>
                </div>
              </div>

              <button
                id="main-banner-login-btn"
                type="button"
                onClick={handleLogin}
                disabled={isAuthenticating}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-blue-900/30 transition disabled:opacity-50 whitespace-nowrap"
              >
                {isAuthenticating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>CONNECTING...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                    <span>SIGN IN WITH GOOGLE</span>
                  </>
                )}
              </button>
            </div>

            {authError && (
              <div className="mt-3 p-2.5 bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs rounded-lg flex items-center gap-2 font-mono">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}
          </div>
        )}

        {/* Tab Content */}
        {activeTab === 'form' ? (
          <InspectionForm
            user={user}
            accessToken={accessToken}
            onRequireAuth={handleLogin}
            onInspectionSuccess={handleInspectionSuccess}
          />
        ) : (
          <InspectionHistory
            accessToken={accessToken}
            onRequireAuth={handleLogin}
          />
        )}
      </main>

      {/* Modals */}
      <SuccessModal
        isOpen={successData.isOpen}
        onClose={() => setSuccessData((prev) => ({ ...prev, isOpen: false }))}
        transformerId={successData.transformerId}
        photoDriveLink={successData.photoDriveLink}
        sheetRowRange={successData.sheetRowRange}
      />

      <ConfigModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
      />
    </div>
  );
}
