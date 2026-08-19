import { GeoLocationData } from '../types/inspection';

export function getCurrentCoordinates(): Promise<GeoLocationData> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('อุปกรณ์หรือเบราว์เซอร์นี้ไม่รองรับระบบระบุตำแหน่ง GPS'));
      return;
    }

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 5000,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
          accuracy: Math.round(position.coords.accuracy),
          timestamp: position.timestamp,
        });
      },
      (error) => {
        let msg = 'ไม่สามารถดึงตำแหน่ง GPS ได้';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg = 'ผู้ใช้งานไม่อนุญาตให้เข้าถึงตำแหน่ง GPS (โปรดเปิดสิทธิ์ Location ในเบราว์เซอร์)';
            break;
          case error.POSITION_UNAVAILABLE:
            msg = 'ไม่พบสัญญาณตำแหน่ง GPS หรือสัญญาณอ่อน';
            break;
          case error.TIMEOUT:
            msg = 'หมดเวลาเชื่อมต่อสัญญาณ GPS (Timeout)';
            break;
        }
        reject(new Error(msg));
      },
      options
    );
  });
}

export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

export function getGoogleMapsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}
