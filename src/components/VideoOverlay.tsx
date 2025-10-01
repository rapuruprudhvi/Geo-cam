import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatDateTime, formatLocation } from '../utils/formatters';
import { DateTimeFormat, LocationFormat } from '../types';

interface VideoOverlayProps {
  dateTimeFormat: DateTimeFormat;
  locationEnabled: boolean;
  locationFormat: LocationFormat;
  location?: {
    latitude: number;
    longitude: number;
    locationDetails?: {
      city?: string;
      subregion?: string;
      district?: string;
    };
  };
  videoResolution: string;
}

export const VideoOverlay: React.FC<VideoOverlayProps> = ({
  dateTimeFormat,
  locationEnabled,
  locationFormat,
  location,
  videoResolution,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.overlay}>
      <View style={styles.topInfo}>
        <Text style={styles.infoText}>{videoResolution}</Text>
        {locationEnabled && (
          <View style={[styles.badge, { backgroundColor: location ? '#4CAF50' : '#F44336' }]}>
            <Text style={styles.badgeText}>{location ? 'LOC ON' : 'LOC OFF'}</Text>
          </View>
        )}
      </View>

      <View style={styles.bottomInfo}>
        <Text style={styles.timestampText}>{formatDateTime(currentTime, dateTimeFormat)}</Text>
        {locationEnabled && location && (
          <Text style={styles.locationText}>
            {formatLocation(location.latitude, location.longitude, location.locationDetails, locationFormat)}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: 20,
    pointerEvents: 'none',
  },
  topInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomInfo: {
    alignItems: 'flex-start',
  },
  infoText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  timestampText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  locationText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
