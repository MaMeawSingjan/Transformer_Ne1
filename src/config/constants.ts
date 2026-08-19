export const DEFAULT_SHEET_ID = '1PyyIvHhypd8IITJu_LC6x1nMPTZO4SX4ld5DgKDd5mA';
export const DEFAULT_FOLDER_ID = '11lGWc66hQbM2-xCaul0QR6sNnwHvZalD';

export const OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
];

export const STATUS_OPTIONS = [
  {
    value: 'NORMAL',
    label: 'ปกติ (Normal / Pass)',
    description: 'สภาพสมบูรณ์ พร้อมใช้งาน ไม่พบสิ่งผิดปกติ',
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30 ring-emerald-500',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    iconName: 'CheckCircle2',
  },
  {
    value: 'WARNING',
    label: 'ต้องเฝ้าระวัง (Warning)',
    description: 'พบความผิดปกติเล็กน้อยหรือใกล้ถึงรอบบำรุงรักษา',
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/30 ring-amber-500',
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    iconName: 'AlertTriangle',
  },
  {
    value: 'CRITICAL',
    label: 'ชำรุด / แก้ไขด่วน (Critical)',
    description: 'มีความเสี่ยงสูง ต้องดำเนินการแก้ไขหรือซ่อมแซมทันที',
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/30 ring-rose-500',
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    iconName: 'AlertOctagon',
  },
] as const;

export const DEFAULT_CHECKLIST_ITEMS = [
  { id: 'body_tank', label: 'สภาพตัวถังหม้อแปลงและสี (Tank Condition)', category: 'ตัวถังและภายนอก' },
  { id: 'oil_level', label: 'ระดับน้ำมันและไม่มีรอยรั่วซึม (Oil Level & Leakage)', category: 'ระบบน้ำมัน' },
  { id: 'silica_gel', label: 'สภาพสารดูดความชื้น Silica Gel (Silica Breather)', category: 'ระบบน้ำมัน' },
  { id: 'bushing_term', label: 'บุชชิ่ง ขั้วต่อ และลูกถ้วยฉนวน (Bushings & Terminals)', category: 'ระบบไฟฟ้า' },
  { id: 'temp_heat', label: 'อุณหภูมิและการระบายความร้อน (Temperature & Cooling)', category: 'ความร้อน' },
  { id: 'noise_smell', label: 'เสียงการทำงานและไม่มีกลิ่นไหม้ (Noise & Smell)', category: 'การทำงาน' },
  { id: 'grounding', label: 'ระบบสายดินและจุดต่อลงดิน (Grounding System)', category: 'ความปลอดภัย' },
  { id: 'fuse_arrester', label: 'ฟิวส์ ดรอปเอาท์ และกับดักเสิร์จ (Fuse & Surge Arrester)', category: 'ความปลอดภัย' },
];

export const SHEET_HEADERS = [
  'วันเวลาที่บันทึกระบบ (Timestamp)',
  'หมายเลขหม้อแปลง (Transformer ID)',
  'วันเวลาตรวจสอบ (Inspection Date/Time)',
  'ผลการตรวจสอบ (Status)',
  'รายการที่ตรวจผ่าน (Checklist Summary)',
  'รายละเอียด/ข้อสังเกต (Remarks)',
  'ละติจูด (Latitude)',
  'ลองจิจูด (Longitude)',
  'พิกัด Google Maps (Maps Link)',
  'ชื่อไฟล์ภาพ (Photo Filename)',
  'ลิงก์รูปถ่าย Google Drive (Drive Link)',
  'ผู้ตรวจสอบ (Inspector)',
];
