export type ThemeMode = 'system' | 'light' | 'dark';
export type VideoResolution = '720p' | '1080p' | '4K' | 'auto';
export type DateTimeFormat = 'YYYY-MM-DD HH:mm:ss' | 'DD/MM/YYYY HH:mm:ss' | 'MM/DD/YYYY HH:mm:ss';
export type LocationFormat = 'coordinates' | 'city';

export interface Settings {
  theme: ThemeMode;
  defaultMode: 'video';
  videoResolution: VideoResolution;
  dateTimeFormat: DateTimeFormat;
  timezone: string;
  locationEnabled: boolean;
  locationFormat: LocationFormat;
  autoDeleteDays: number;
  apiEndpoint: string;
}

export interface VideoMetadata {
  uri: string;
  timestamp: number;
  location?: {
    latitude: number;
    longitude: number;
    city?: string;
  };
  resolution: string;
}
