import { fetchWithRetry } from './apiClient';
import { DEFAULT_SHEET_ID, SHEET_HEADERS } from '../config/constants';
import { InspectionRecord } from '../types/inspection';

/**
 * Ensures that the header row exists in the spreadsheet.
 * If empty, automatically writes the Thai/English column headers.
 */
export async function ensureSheetHeaders(
  accessToken: string,
  spreadsheetId: string = DEFAULT_SHEET_ID
): Promise<string> {
  // 1. Get spreadsheet metadata to know the sheet name
  const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties.title`;
  const metaRes = await fetchWithRetry(metaUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!metaRes.ok) {
    const errText = await metaRes.text();
    throw new Error(`ไม่สามารถเข้าถึง Google Sheets (${metaRes.status}): ${errText}`);
  }

  const metaData = await metaRes.json();
  const sheetTitle = metaData?.sheets?.[0]?.properties?.title || 'Sheet1';

  // 2. Check if row 1 already has headers
  const checkUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'${encodeURIComponent(
    sheetTitle
  )}'!A1:L1`;
  const checkRes = await fetchWithRetry(checkUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (checkRes.ok) {
    const data = await checkRes.json();
    if (!data.values || data.values.length === 0 || data.values[0].length === 0) {
      // Sheet is empty, write header
      const appendHeaderUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'${encodeURIComponent(
        sheetTitle
      )}'!A1:append?valueInputOption=USER_ENTERED`;

      await fetchWithRetry(appendHeaderUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          values: [SHEET_HEADERS],
        }),
      });
    }
  }

  return sheetTitle;
}

/**
 * Append an inspection record row to Google Sheets
 */
export async function appendInspectionToSheet(
  record: {
    transformerId: string;
    inspectionDateTime: string;
    status: string;
    checklistSummary: string;
    statusDetails: string;
    latitude: number | string;
    longitude: number | string;
    photoFileName: string;
    driveLink: string;
    inspectorName: string;
  },
  accessToken: string,
  spreadsheetId: string = DEFAULT_SHEET_ID
): Promise<{ updatedRange?: string }> {
  if (!accessToken) {
    throw new Error('กรุณาเข้าสู่ระบบก่อนทำการบันทึกข้อมูล');
  }

  const sheetTitle = await ensureSheetHeaders(accessToken, spreadsheetId);

  const now = new Date();
  const timestamp = now.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
  const mapsUrl =
    record.latitude && record.longitude
      ? `https://www.google.com/maps?q=${record.latitude},${record.longitude}`
      : '-';

  const rowValues = [
    timestamp,
    record.transformerId,
    record.inspectionDateTime,
    record.status,
    record.checklistSummary || '-',
    record.statusDetails || '-',
    record.latitude ? String(record.latitude) : '-',
    record.longitude ? String(record.longitude) : '-',
    mapsUrl,
    record.photoFileName || '-',
    record.driveLink || '-',
    record.inspectorName || '-',
  ];

  const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'${encodeURIComponent(
    sheetTitle
  )}'!A1:append?valueInputOption=USER_ENTERED`;

  const response = await fetchWithRetry(appendUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: [rowValues],
    }),
  });

  if (!response.ok) {
    let errDetail = '';
    try {
      const errJson = await response.json();
      errDetail = errJson?.error?.message || JSON.stringify(errJson);
    } catch {
      errDetail = await response.text();
    }
    throw new Error(`บันทึกลง Google Sheets ไม่สำเร็จ (${response.status}): ${errDetail}`);
  }

  const resData = await response.json();
  return { updatedRange: resData?.updates?.updatedRange };
}

/**
 * Fetch all inspection records from Google Sheets for history & statistics
 */
export async function fetchInspectionHistory(
  accessToken: string,
  spreadsheetId: string = DEFAULT_SHEET_ID
): Promise<InspectionRecord[]> {
  try {
    const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties.title`;
    const metaRes = await fetchWithRetry(metaUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!metaRes.ok) return [];

    const metaData = await metaRes.json();
    const sheetTitle = metaData?.sheets?.[0]?.properties?.title || 'Sheet1';

    const valuesUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'${encodeURIComponent(
      sheetTitle
    )}'!A2:L`;

    const res = await fetchWithRetry(valuesUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) return [];

    const data = await res.json();
    const rows: string[][] = data.values || [];

    return rows
      .map((row, index) => ({
        id: `row-${index + 2}`,
        timestamp: row[0] || '',
        transformerId: row[1] || '',
        inspectionDateTime: row[2] || '',
        status: row[3] || '',
        checklistSummary: row[4] || '',
        statusDetails: row[5] || '',
        latitude: row[6] || '',
        longitude: row[7] || '',
        mapsUrl: row[8] || '',
        photoName: row[9] || '',
        driveLink: row[10] || '',
        inspector: row[11] || '',
      }))
      .reverse(); // Show latest inspection first
  } catch (error) {
    console.error('Failed to load inspection history:', error);
    return [];
  }
}
