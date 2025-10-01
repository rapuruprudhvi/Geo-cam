import { DateTimeFormat } from '../types';

export const formatDateTime = (date: Date, format: DateTimeFormat): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  switch (format) {
    case 'YYYY-MM-DD HH:mm:ss':
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    case 'DD/MM/YYYY HH:mm:ss':
      return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    case 'MM/DD/YYYY HH:mm:ss':
      return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
    default:
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
};

export const formatLocation = (
  latitude: number,
  longitude: number,
  locationDetails?: { city?: string; subregion?: string; district?: string },
  format: 'coordinates' | 'city' = 'coordinates'
): string => {
  if (format === 'city' && locationDetails) {
    const parts = [];
    if (locationDetails.city) parts.push(locationDetails.city);
    if (locationDetails.subregion) parts.push(locationDetails.subregion);
    else if (locationDetails.district) parts.push(locationDetails.district);

    if (parts.length > 0) {
      return parts.join(', ');
    }
  }
  return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
};

export const getVideoResolutionDimensions = (resolution: string): { width: number; height: number } => {
  switch (resolution) {
    case '720p':
      return { width: 1280, height: 720 };
    case '1080p':
      return { width: 1920, height: 1080 };
    case '4K':
      return { width: 3840, height: 2160 };
    default:
      return { width: 1920, height: 1080 };
  }
};
