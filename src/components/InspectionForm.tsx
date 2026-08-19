import React, { useState } from 'react';
import {
  Zap,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  FileText,
  Send,
  RefreshCw,
  Info,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { STATUS_OPTIONS, DEFAULT_CHECKLIST_ITEMS, DEFAULT_SHEET_ID, DEFAULT_FOLDER_ID } from '../config/constants';
import { GeoLocationData, InspectionStatus } from '../types/inspection';
import { PhotoUploader } from './PhotoUploader';
import { LocationPicker } from './LocationPicker';
import { uploadPhotoToDrive } from '../services/googleDrive';
import { appendInspectionToSheet } from '../services/googleSheets';

interface InspectionFormProps {
  user: User | null;
  accessToken: string | null;
  onRequireAuth: () => void;
  onInspectionSuccess: (result: {
    transformerId: string;
    photoDriveLink: string;
    sheetRowRange?: string;
  }) => void;
}

export const InspectionForm: React.FC<InspectionFormProps> = ({
  user,
  accessToken,
  onRequireAuth,
  onInspectionSuccess,
}) => {
  // Form State
  const [transformerId, setTransformerId] = useState('');
  
  // Format current local datetime for datetime-local input
  const getNowLocalDateTime = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const localDate = new Date(now.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16);
  };

  const [inspectionDateTime, setInspectionDateTime] = useState(getNowLocalDateTime);
  const [status, setStatus] = useState<InspectionStatus>('NORMAL');
  const [statusDetails, setStatusDetails] = useState('');
  
  // Checklists (default all checked for quick normal inspections)
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    DEFAULT_CHECKLIST_ITEMS.forEach((item) => {
      initial[item.id] = true;
    });
    return initial;
  });

  const [location, setLocation] = useState<GeoLocationData | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>(undefined);
  const [inspectorName, setInspectorName] = useState(user?.displayName || user?.email || 'ช่างเทคนิคผู้ตรวจ');

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleChecklist = (id: string) => {
    setChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllChecklist = (val: boolean) => {
    const next: Record<string, boolean> = {};
    DEFAULT_CHECKLIST_ITEMS.forEach((item) => {
      next[item.id] = val;
    });
    setChecklist(next);
  };

  const handleQuickPrefix = (prefix: string) => {
    if (!transformerId.startsWith(prefix)) {
      setTransformerId(prefix + (transformerId ? transformerId.replace(/^[A-Za-z]+-?/, '') : ''));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Form Validations
    if (!transformerId.trim()) {
      setErrorMessage('กรุณากรอก "หมายเลขหม้อแปลงไฟฟ้า"');
      return;
    }
    if (!inspectionDateTime) {
      setErrorMessage('กรุณาระบุ "วันและเวลาในการตรวจสอบ"');
      return;
    }
    if (!photoFile) {
      setErrorMessage('กรุณาแนบหรือถ่าย "รูปภาพหน้างานจริง" ก่อนบันทึกข้อมูล');
      return;
    }
    if (!accessToken) {
      onRequireAuth();
      return;
    }

    setIsSubmitting(true);
    try {
      // Step 1: Upload site photo to Google Drive
      setSubmitStep('กำลังอัปโหลดรูปภาพขึ้น Google Drive...');
      const uploadRes = await uploadPhotoToDrive(
        photoFile,
        accessToken,
        transformerId,
        DEFAULT_FOLDER_ID
      );

      // Step 2: Prepare checklist summary text
      const passedItems = DEFAULT_CHECKLIST_ITEMS.filter((i) => checklist[i.id]).map((i) => i.label);
      const checklistSummary = `${passedItems.length}/${DEFAULT_CHECKLIST_ITEMS.length} ผ่าน (${passedItems.join(', ')})`;

      // Step 3: Append data row to Google Sheet
      setSubmitStep('กำลังบันทึกข้อมูลลง Google Sheets...');
      const statusLabel = STATUS_OPTIONS.find((s) => s.value === status)?.label || status;
      
      const sheetResult = await appendInspectionToSheet(
        {
          transformerId: transformerId.trim(),
          inspectionDateTime: inspectionDateTime.replace('T', ' '),
          status: statusLabel,
          checklistSummary,
          statusDetails: statusDetails.trim() || 'ไม่มีข้อสังเกตเพิ่มเติม',
          latitude: location?.latitude || '',
          longitude: location?.longitude || '',
          photoFileName: uploadRes.fileName,
          driveLink: uploadRes.webViewLink,
          inspectorName: inspectorName.trim(),
        },
        accessToken,
        DEFAULT_SHEET_ID
      );

      // Finish & Notify
      setSubmitStep('บันทึกข้อมูลเรียบร้อยสมบูรณ์!');
      onInspectionSuccess({
        transformerId: transformerId.trim(),
        photoDriveLink: uploadRes.webViewLink,
        sheetRowRange: sheetResult.updatedRange,
      });

      // Reset form
      setTransformerId('');
      setStatus('NORMAL');
      setStatusDetails('');
      setPhotoFile(null);
      setPhotoPreviewUrl(undefined);
      setAllChecklist(true);
    } catch (err: any) {
      console.error('Submission failed:', err);
      setErrorMessage(err?.message || 'เกิดข้อผิดพลาดในการส่งข้อมูล');
    } finally {
      setIsSubmitting(false);
      setSubmitStep(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Notification / Error Banner */}
      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl flex items-start gap-3 shadow-md">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold uppercase tracking-wider">ERROR IN SUBMISSION</p>
            <p className="mt-0.5 text-rose-300">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* SECTION 1: Transformer Information & Inspection Time */}
      <section className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-mono font-bold text-xs">
              01
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200">
                TRANSFORMER SPECIFICATION & DATETIME
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">
                ระบุหมายเลขประจำตัวหม้อแปลงไฟฟ้าและเวลาตรวจสอบ
              </p>
            </div>
          </div>
          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
            REF: TX-{new Date().getFullYear()}-REV
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Transformer ID */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>Transformer ID (หมายเลขหม้อแปลง)</span>
              <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="input-transformer-id"
                type="text"
                value={transformerId}
                onChange={(e) => setTransformerId(e.target.value)}
                placeholder="e.g. TR-BK-001, PEA-45892"
                required
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono font-bold text-sm focus:border-blue-500 focus:outline-none transition-colors uppercase"
              />
            </div>
            {/* Quick prefix helpers */}
            <div className="flex items-center gap-1.5 pt-1 text-[10px] text-slate-500 font-mono">
              <span>PREFIX:</span>
              {['TR-', 'PEA-', 'MEA-', 'TX-'].map((prefix) => (
                <button
                  key={prefix}
                  type="button"
                  onClick={() => handleQuickPrefix(prefix)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700 font-bold transition"
                >
                  {prefix}
                </button>
              ))}
            </div>
          </div>

          {/* Inspection Date and Time */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>Date & Time (วันเวลาที่เข้าตรวจ)</span>
              <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="input-inspection-datetime"
                type="datetime-local"
                value={inspectionDateTime}
                onChange={(e) => setInspectionDateTime(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono text-sm focus:border-blue-500 focus:outline-none transition-colors"
              />
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              DEFAULT: SYSTEM LOCAL TIME (EDITABLE)
            </div>
          </div>
        </div>

        {/* Inspector Name */}
        <div className="pt-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
            <UserIcon className="w-3.5 h-3.5 text-blue-400" />
            <span>Inspector / Certified Engineer (ผู้ตรวจสอบ)</span>
          </label>
          <input
            id="input-inspector-name"
            type="text"
            value={inspectorName}
            onChange={(e) => setInspectorName(e.target.value)}
            placeholder="ชื่อ-นามสกุล หรือ รหัสพนักงานผู้ตรวจ"
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-xs font-mono focus:border-blue-500 focus:outline-none"
          />
        </div>
      </section>

      {/* SECTION 2: Inspection Result & Checklist */}
      <section className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-mono font-bold text-xs">
              02
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200">
                INSPECTION STATUS & CHECKLIST CRITERIA
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">
                ประเมินสถานะภาพรวมและตรวจสอบรายการมาตรฐาน
              </p>
            </div>
          </div>
        </div>

        {/* Status Selection Cards */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Overall Condition Status <span className="text-rose-400">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = status === opt.value;
              return (
                <button
                  key={opt.value}
                  id={`status-opt-${opt.value.toLowerCase()}`}
                  type="button"
                  onClick={() => setStatus(opt.value as InspectionStatus)}
                  className={`p-3.5 rounded-lg border text-left transition flex flex-col justify-between relative ${
                    isSelected
                      ? `ring-1 ring-blue-400 border-blue-500 bg-slate-900 shadow-md`
                      : 'border-slate-700 bg-slate-900/50 hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`font-mono font-bold text-xs sm:text-sm ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                      {opt.label}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${opt.badge}`}>
                      {opt.value}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Checklist Accordion / Grid */}
        <div className="pt-2 space-y-2.5">
          <div className="flex items-center justify-between font-mono">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Standard Checklist Items (PEA/MEA Standard)
            </label>
            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => setAllChecklist(true)}
                className="text-blue-400 hover:text-blue-300 hover:underline font-bold text-[10px] uppercase"
              >
                PASS ALL
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => setAllChecklist(false)}
                className="text-slate-400 hover:text-slate-200 hover:underline text-[10px] uppercase"
              >
                CLEAR ALL
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-900/70 p-3 rounded-lg border border-slate-700">
            {DEFAULT_CHECKLIST_ITEMS.map((item) => {
              const isChecked = !!checklist[item.id];
              return (
                <label
                  key={item.id}
                  className={`flex items-center gap-2.5 p-2 rounded-md cursor-pointer transition text-xs select-none border ${
                    isChecked
                      ? 'bg-slate-900 border-slate-700 text-slate-200'
                      : 'bg-rose-950/20 border-rose-800/40 text-rose-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleChecklist(item.id)}
                    className="w-4 h-4 text-blue-600 bg-slate-950 border-slate-700 rounded focus:ring-blue-500 focus:ring-offset-0"
                  />
                  <div className="truncate">
                    <span className="font-mono text-[11px]">{item.label}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Remarks / Observation Details */}
        <div className="space-y-1.5 pt-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Inspection Result Summary & Remarks (รายละเอียด/ข้อสังเกต)
          </label>
          <textarea
            id="input-status-details"
            value={statusDetails}
            onChange={(e) => setStatusDetails(e.target.value)}
            rows={3}
            placeholder="Describe findings, oil levels, temperature status, grounding condition, or corrective actions required..."
            className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 text-xs sm:text-sm font-sans focus:border-blue-500 focus:outline-none transition-colors leading-relaxed"
          />
        </div>
      </section>

      {/* SECTION 3: Geolocation Coordinates & Site Photo */}
      <section className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-mono font-bold text-xs">
              03
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-200">
                GEOLOCATION RADAR & SITE PHOTOGRAPH
              </h2>
              <p className="text-[11px] text-slate-400 font-mono">
                ดึงพิกัด GPS และแนบภาพถ่ายหม้อแปลงหน้างานจริง
              </p>
            </div>
          </div>
        </div>

        {/* Location Picker */}
        <LocationPicker
          location={location}
          onLocationChange={setLocation}
        />

        <div className="border-t border-slate-700/80 pt-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>Site Photograph (รูปถ่ายหน้างานจริง)</span>
              <span className="text-rose-400">*</span>
            </label>
            <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
              DRIVE FOLDER: ...{DEFAULT_FOLDER_ID.slice(-6)}
            </span>
          </div>

          <PhotoUploader
            selectedFile={photoFile}
            previewUrl={photoPreviewUrl}
            onPhotoSelected={(file, preview) => {
              setPhotoFile(file);
              setPhotoPreviewUrl(preview);
            }}
          />
        </div>
      </section>

      {/* SECTION 4: Submit Button & Cloud Target Info */}
      <section className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-400 border-b border-slate-700/80 pb-3 font-mono">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300 font-bold uppercase text-[11px]">CLOUD SYNC TARGETS:</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-400">
            <span>SHEET: ...{DEFAULT_SHEET_ID.slice(-8)}</span>
            <span className="text-slate-600">|</span>
            <span>DRIVE: ...{DEFAULT_FOLDER_ID.slice(-8)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-[11px] text-slate-400 font-mono">
            PRESS SUBMIT TO UPLOAD ASSETS TO GOOGLE DRIVE & APPEND RECORD TO GOOGLE SHEETS
          </div>

          <button
            id="btn-submit-inspection"
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg shadow-blue-900/30 transition disabled:opacity-50 min-w-[220px]"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>{submitStep || 'TRANSMITTING...'}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>SUBMIT INSPECTION REPORT</span>
              </>
            )}
          </button>
        </div>
      </section>
    </form>
  );
};
