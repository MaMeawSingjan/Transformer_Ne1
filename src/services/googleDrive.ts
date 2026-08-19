import { fetchWithRetry } from './apiClient';
import { DEFAULT_FOLDER_ID } from '../config/constants';

export interface UploadResult {
  fileId: string;
  fileName: string;
  webViewLink: string;
  directLink: string;
  size: number;
}

/**
 * Upload an image file to Google Drive in the specified folder
 */
export async function uploadPhotoToDrive(
  file: File,
  accessToken: string,
  transformerId: string,
  folderId: string = DEFAULT_FOLDER_ID
): Promise<UploadResult> {
  if (!accessToken) {
    throw new Error('กรุณาเข้าสู่ระบบด้วย Google Account ก่อนทำการอัปโหลด');
  }

  // Create a clean, standardized filename for the inspection photo
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '');
  const cleanId = transformerId.trim().replace(/[^a-zA-Z0-9_-]/g, '_') || 'UNKNOWN';
  const extension = file.name.split('.').pop() || 'jpg';
  const customFileName = `TR_${cleanId}_${dateStr}_${timeStr}.${extension}`;

  const metadata = {
    name: customFileName,
    mimeType: file.type || 'image/jpeg',
    parents: folderId ? [folderId] : undefined,
    description: `ภาพถ่ายหน้างานการตรวจสอบหม้อแปลง ${transformerId} วันที่ ${now.toLocaleString('th-TH')}`,
  };

  const boundary = '-------TransformerInspectionBoundary' + Math.random().toString(36).substring(2);
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelim = `\r\n--${boundary}--`;

  const metadataPart = `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
    metadata
  )}${delimiter}Content-Type: ${file.type || 'image/jpeg'}\r\n\r\n`;

  const metadataBlob = new Blob([metadataPart], { type: 'text/plain' });
  const closeBlob = new Blob([closeDelim], { type: 'text/plain' });
  const multipartBody = new Blob([metadataBlob, file, closeBlob]);

  const uploadUrl =
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink,size';

  const response = await fetchWithRetry(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartBody,
  });

  if (!response.ok) {
    let errorDetail = '';
    try {
      const errorJson = await response.json();
      errorDetail = errorJson?.error?.message || JSON.stringify(errorJson);
    } catch {
      errorDetail = await response.text();
    }
    throw new Error(`เกิดข้อผิดพลาดในการอัปโหลดภาพขึ้น Google Drive (${response.status}): ${errorDetail}`);
  }

  const result = await response.json();
  const fileId = result.id;
  const webViewLink = result.webViewLink || `https://drive.google.com/file/d/${fileId}/view`;

  return {
    fileId,
    fileName: result.name || customFileName,
    webViewLink,
    directLink: `https://drive.google.com/uc?export=view&id=${fileId}`,
    size: Number(result.size) || file.size,
  };
}

/**
 * Check if the target Google Drive folder is accessible
 */
export async function verifyDriveFolder(
  accessToken: string,
  folderId: string = DEFAULT_FOLDER_ID
): Promise<{ accessible: boolean; folderName?: string; error?: string }> {
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${folderId}?fields=id,name,mimeType,capabilities`;
    const response = await fetchWithRetry(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return { accessible: false, error: 'ไม่พบโฟลเดอร์ Google Drive หรือไม่มีสิทธิ์เข้าถึง' };
      }
      return { accessible: false, error: `HTTP ${response.status}` };
    }

    const data = await response.json();
    return { accessible: true, folderName: data.name };
  } catch (err: any) {
    return { accessible: false, error: err?.message || 'การเชื่อมต่อล้มเหลว' };
  }
}
