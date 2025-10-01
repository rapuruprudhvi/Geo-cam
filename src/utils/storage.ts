import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings, VideoMetadata } from '../types';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

const SETTINGS_KEY = '@geo_cam_settings';
const VIDEO_METADATA_KEY = '@geo_cam_videos';

export const defaultSettings: Settings = {
  theme: 'system',
  defaultMode: 'video',
  videoResolution: '1080p',
  dateTimeFormat: 'YYYY-MM-DD HH:mm:ss',
  timezone: 'local',
  locationEnabled: true,
  locationFormat: 'coordinates',
  autoDeleteDays: 30,
  apiEndpoint: 'https://your-api-endpoint.com/upload',
};

export const getSettings = async (): Promise<Settings> => {
  try {
    const value = await AsyncStorage.getItem(SETTINGS_KEY);
    if (value !== null) {
      const parsed = JSON.parse(value);
      // Ensure autoDeleteDays is a number
      if (parsed.autoDeleteDays) {
        parsed.autoDeleteDays = Number(parsed.autoDeleteDays);
      }
      return { ...defaultSettings, ...parsed };
    }
    return defaultSettings;
  } catch (error) {
    console.error('Error loading settings:', error);
    return defaultSettings;
  }
};

export const saveSettings = async (settings: Settings): Promise<void> => {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
};

export const getVideoMetadata = async (): Promise<VideoMetadata[]> => {
  try {
    const value = await AsyncStorage.getItem(VIDEO_METADATA_KEY);
    if (value !== null) {
      return JSON.parse(value);
    }
    return [];
  } catch (error) {
    console.error('Error loading video metadata:', error);
    return [];
  }
};

export const saveVideoMetadata = async (metadata: VideoMetadata): Promise<void> => {
  try {
    const videos = await getVideoMetadata();
    videos.push(metadata);
    await AsyncStorage.setItem(VIDEO_METADATA_KEY, JSON.stringify(videos));
  } catch (error) {
    console.error('Error saving video metadata:', error);
  }
};

export const cleanOldVideos = async (autoDeleteDays: number): Promise<void> => {
  try {
    const videos = await getVideoMetadata();
    const now = Date.now();
    const cutoffTime = now - autoDeleteDays * 24 * 60 * 60 * 1000;

    const videosToKeep: VideoMetadata[] = [];

    for (const video of videos) {
      if (video.timestamp > cutoffTime) {
        videosToKeep.push(video);
      } else {
        // Delete old video file
        try {
          const fileInfo = await FileSystem.getInfoAsync(video.uri);
          if (fileInfo.exists) {
            await FileSystem.deleteAsync(video.uri, { idempotent: true });
          }
        } catch (error) {
          console.error('Error deleting old video:', error);
        }
      }
    }

    await AsyncStorage.setItem(VIDEO_METADATA_KEY, JSON.stringify(videosToKeep));
  } catch (error) {
    console.error('Error cleaning old videos:', error);
  }
};

export const saveVideoToGallery = async (videoUri: string): Promise<string | null> => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      console.error('Media library permission not granted');
      return null;
    }

    const asset = await MediaLibrary.createAssetAsync(videoUri);

    // Create or get GeoCam album
    let album = await MediaLibrary.getAlbumAsync('GeoCam');
    if (!album) {
      await MediaLibrary.createAlbumAsync('GeoCam', asset, false);
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    }

    return asset.uri;
  } catch (error) {
    console.error('Error saving video to gallery:', error);
    return null;
  }
};
