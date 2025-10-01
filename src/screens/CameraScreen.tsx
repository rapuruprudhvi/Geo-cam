import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';
import { VideoOverlay } from '../components/VideoOverlay';
import { saveVideoToGallery, saveVideoMetadata, cleanOldVideos } from '../utils/storage';
import { uploadVideoToAPI } from '../utils/api';
import { VideoResolution } from '../types';

export const CameraScreen = ({ navigation }: any) => {
  const { settings, updateSettings } = useSettings();
  const { colors } = useTheme();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();
  const [isRecording, setIsRecording] = useState(false);
  const [location, setLocation] = useState<any>(null);
  const [currentResolution, setCurrentResolution] = useState<VideoResolution>(settings.videoResolution);
  const cameraRef = useRef<any>(null);
  const [uploading, setUploading] = useState(false);
  const locationSubscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (cameraPermission?.granted) {
      cleanOldVideos(settings.autoDeleteDays);
    }
  }, [cameraPermission]);

  useEffect(() => {
    if (cameraPermission?.granted && settings.locationEnabled) {
      startLocationTracking();
    } else {
      stopLocationTracking();
      setLocation(null);
    }

    // Cleanup on unmount
    return () => {
      stopLocationTracking();
    };
  }, [settings.locationEnabled, cameraPermission]);

  const startLocationTracking = async () => {
    if (!settings.locationEnabled) return;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        // Get detailed location if needed
        let locationDetails = undefined;
        if (settings.locationFormat === 'city') {
          try {
            const [address] = await Location.reverseGeocodeAsync({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            });
            locationDetails = {
              city: address.city || address.region || address.country,
              subregion: address.subregion || address.district,
              district: address.district,
            };
          } catch (error) {
            console.error('Error getting location details:', error);
          }
        }

        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          locationDetails,
        });

        // Update location periodically
        const subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 5000,
            distanceInterval: 10,
          },
          async (newLoc) => {
            let newLocationDetails = locationDetails;
            if (settings.locationFormat === 'city') {
              try {
                const [address] = await Location.reverseGeocodeAsync({
                  latitude: newLoc.coords.latitude,
                  longitude: newLoc.coords.longitude,
                });
                newLocationDetails = {
                  city: address.city || address.region || address.country,
                  subregion: address.subregion || address.district,
                  district: address.district,
                };
              } catch (error) {
                console.error('Error getting location details:', error);
              }
            }
            setLocation({
              latitude: newLoc.coords.latitude,
              longitude: newLoc.coords.longitude,
              locationDetails: newLocationDetails,
            });
          }
        );

        locationSubscriptionRef.current = subscription;
      }
    } catch (error) {
      console.error('Error starting location tracking:', error);
    }
  };

  const stopLocationTracking = () => {
    if (locationSubscriptionRef.current) {
      locationSubscriptionRef.current.remove();
      locationSubscriptionRef.current = null;
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Camera not ready');
      return;
    }

    try {
      setIsRecording(true);
      const video = await cameraRef.current.recordAsync({
        maxDuration: 300, // 5 minutes max
      });

      if (video && video.uri) {
        await handleVideoSaved(video.uri);
      } else {
        Alert.alert('Error', 'No video recorded');
        setIsRecording(false);
      }
    } catch (error: any) {
      console.error('Error recording video:', error);
      Alert.alert('Error', `Failed to record video: ${error.message || 'Unknown error'}`);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (cameraRef.current && isRecording) {
      cameraRef.current.stopRecording();
      setIsRecording(false);
    }
  };

  const handleVideoSaved = async (videoUri: string) => {
    try {
      setUploading(true);

      // Save to gallery
      const savedUri = await saveVideoToGallery(videoUri);
      if (!savedUri) {
        Alert.alert('Error', 'Failed to save video to gallery');
        setUploading(false);
        return;
      }

      // Save metadata
      const metadata = {
        uri: savedUri,
        timestamp: Date.now(),
        location: settings.locationEnabled ? location : undefined,
        resolution: currentResolution,
      };
      await saveVideoMetadata(metadata);

      // Upload to API
      try {
        const uploaded = await uploadVideoToAPI(savedUri, settings.apiEndpoint, metadata);
        if (uploaded) {
          Alert.alert('Success', 'Video saved and uploaded successfully!');
        } else {
          Alert.alert('Warning', 'Video saved but upload failed. Check API endpoint in settings.');
        }
      } catch (error) {
        console.error('Error uploading video:', error);
        Alert.alert('Warning', 'Video saved but upload failed. Check API endpoint in settings.');
      }

      setUploading(false);
    } catch (error) {
      console.error('Error handling video:', error);
      Alert.alert('Error', 'Failed to process video');
      setUploading(false);
    }
  };

  const cycleResolution = () => {
    const resolutions: VideoResolution[] = ['720p', '1080p', '4K', 'auto'];
    const currentIndex = resolutions.indexOf(currentResolution);
    const nextIndex = (currentIndex + 1) % resolutions.length;
    const newResolution = resolutions[nextIndex];
    setCurrentResolution(newResolution);
    updateSettings({ videoResolution: newResolution });
  };

  // Request microphone permission if not granted (for video with audio)
  useEffect(() => {
    if (microphonePermission && !microphonePermission.granted) {
      requestMicrophonePermission();
    }
  }, [microphonePermission]);

  if (!cameraPermission) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!cameraPermission.granted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.permissionText, { color: colors.text }]}>
          Camera permission is required to record videos
        </Text>
        <TouchableOpacity
          style={[styles.permissionButton, { backgroundColor: colors.primary }]}
          onPress={requestCameraPermission}
        >
          <Text style={styles.permissionButtonText}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        mode="video"
        ref={cameraRef}
      >
        <VideoOverlay
          dateTimeFormat={settings.dateTimeFormat}
          locationEnabled={settings.locationEnabled}
          locationFormat={settings.locationFormat}
          location={location}
          videoResolution={currentResolution}
        />

        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate('Settings')}
            disabled={isRecording}
          >
            <Text style={styles.settingsText}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resolutionButton}
            onPress={cycleResolution}
            disabled={isRecording}
          >
            <Text style={styles.resolutionText}>{currentResolution}</Text>
          </TouchableOpacity>

          <View style={styles.recordButtonContainer}>
            <TouchableOpacity
              style={[
                styles.recordButton,
                isRecording && styles.recordButtonActive,
              ]}
              onPress={isRecording ? stopRecording : startRecording}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <View
                  style={[
                    styles.recordButtonInner,
                    isRecording && styles.recordButtonInnerActive,
                  ]}
                />
              )}
            </TouchableOpacity>
            {isRecording && <Text style={styles.recordingText}>REC</Text>}
          </View>
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  settingsButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  resolutionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  resolutionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  recordButtonContainer: {
    alignItems: 'center',
  },
  recordButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  recordButtonActive: {
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
  },
  recordButtonInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF0000',
  },
  recordButtonInnerActive: {
    borderRadius: 5,
    width: 30,
    height: 30,
  },
  recordingText: {
    color: '#FF0000',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 40,
  },
  permissionButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
