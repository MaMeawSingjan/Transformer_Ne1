export type InspectionStatus = 'NORMAL' | 'WARNING' | 'CRITICAL';

export interface InspectionChecklistItem {
  id: string;
  category: string;
  label: string;
  passed: boolean;
  notes?: string;
}

export interface GeoLocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp?: number;
  addressDescription?: string;
}

export interface TransformerInspectionData {
  transformerId: string;
  inspectionDateTime: string; // ISO or YYYY-MM-DDTHH:mm
  status: InspectionStatus;
  statusDetails: string;
  checklist: Record<string, boolean>;
  location: GeoLocationData | null;
  photoFile: File | null;
  photoPreviewUrl?: string;
  inspectorName: string;
  inspectorEmail: string;
}

export interface InspectionRecord {
  id?: string;
  timestamp: string;
  transformerId: string;
  inspectionDateTime: string;
  status: string;
  statusDetails: string;
  checklistSummary?: string;
  latitude: string;
  longitude: string;
  mapsUrl: string;
  photoName: string;
  driveLink: string;
  inspector: string;
}

export interface AppConfig {
  sheetId: string;
  folderId: string;
}
