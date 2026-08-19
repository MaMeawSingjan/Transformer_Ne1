import React, { useRef, useState } from 'react';
import { Camera, UploadCloud, X, Check, Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';
import { compressImage, CompressionResult, formatBytes } from '../utils/imageCompressor';
import { DEFAULT_FOLDER_ID } from '../config/constants';

interface PhotoUploaderProps {
  onPhotoSelected: (file: File | null, previewUrl?: string) => void;
  selectedFile: File | null;
  previewUrl?: string;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  onPhotoSelected,
  selectedFile,
  previewUrl,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<CompressionResult | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const processFile = async (rawFile: File) => {
    if (!rawFile.type.startsWith('image/')) {
      setErrorMsg('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPEG, PNG, WEBP, etc.)');
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);
    try {
      // Compress image client-side for fast and reliable upload
      const result = await compressImage(rawFile, 1920, 1920, 0.85);
      setCompressionInfo(result);
      onPhotoSelected(result.file, result.previewUrl);
    } catch (err: any) {
      console.error('Image compression error:', err);
      // Fallback to original file if compression fails
      onPhotoSelected(rawFile, URL.createObjectURL(rawFile));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleRemove = () => {
    setCompressionInfo(null);
    onPhotoSelected(null, undefined);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-3">
      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        id="camera-input"
        onChange={handleFileChange}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        id="gallery-input"
        onChange={handleFileChange}
      />

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!previewUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-5 text-center transition ${
            dragOver
              ? 'border-blue-500 bg-blue-950/20'
              : 'border-slate-700 hover:border-slate-600 bg-slate-900/60'
          }`}
        >
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400">
              <Camera className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                ถ่ายภาพหน้างานจริง / อัปโหลดรูปภาพ
              </p>
              <p className="text-[11px] text-slate-500 font-mono">
                Google Drive Auto-Sync: Folder ID ...{DEFAULT_FOLDER_ID.slice(-6)}
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-1 flex-wrap justify-center font-mono">
              <button
                id="btn-take-photo"
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg shadow-md shadow-blue-900/20 transition disabled:opacity-50"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>OPEN CAMERA</span>
              </button>

              <button
                id="btn-choose-gallery"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[10px] uppercase tracking-wider border border-slate-700 rounded-lg transition disabled:opacity-50"
              >
                <UploadCloud className="w-3.5 h-3.5 text-slate-400" />
                <span>SELECT IMAGE</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 text-white shadow-xl">
          {/* Image preview */}
          <div className="max-h-64 w-full flex items-center justify-center bg-black/60 overflow-hidden relative">
            <img
              src={previewUrl}
              alt="ภาพถ่ายหม้อแปลงหน้างาน"
              className="w-full h-full object-contain max-h-64"
            />

            {/* Quick Action Overlay */}
            <div className="absolute top-2 right-2 flex items-center gap-2 font-mono">
              <button
                id="btn-retake-photo"
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="px-2.5 py-1 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 backdrop-blur text-white text-[10px] font-bold uppercase rounded-md flex items-center gap-1.5 transition"
                title="ถ่ายใหม่"
              >
                <Camera className="w-3 h-3 text-blue-400" />
                <span>RETAKE</span>
              </button>
              <button
                id="btn-remove-photo"
                type="button"
                onClick={handleRemove}
                className="p-1 bg-rose-900/80 hover:bg-rose-800 border border-rose-700/60 text-white rounded-md transition"
                title="ลบรูป"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Compression & File details footer */}
          <div className="p-2.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 truncate">
              <ImageIcon className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
              <span className="text-[11px] text-slate-300 truncate max-w-[180px]">
                {selectedFile?.name}
              </span>
            </div>

            {compressionInfo && compressionInfo.reductionPercentage > 0 ? (
              <div className="flex items-center gap-1 text-emerald-400 text-[10px] font-bold">
                <Sparkles className="w-3 h-3" />
                <span>
                  {formatBytes(compressionInfo.compressedSize)} (-{compressionInfo.reductionPercentage}%)
                </span>
              </div>
            ) : (
              <span className="text-slate-400 text-[11px]">
                {selectedFile ? formatBytes(selectedFile.size) : ''}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
