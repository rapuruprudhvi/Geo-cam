import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeMode, VideoResolution, DateTimeFormat, LocationFormat } from '../types';

export const SettingsScreen = ({ navigation }: any) => {
  const { settings, updateSettings } = useSettings();
  const { colors, setThemeMode } = useTheme();
  const [apiEndpoint, setApiEndpoint] = useState(settings.apiEndpoint);

  const handleThemeChange = (theme: ThemeMode) => {
    setThemeMode(theme);
    updateSettings({ theme });
  };

  const handleResolutionChange = (resolution: VideoResolution) => {
    updateSettings({ videoResolution: resolution });
  };

  const handleDateTimeFormatChange = (format: DateTimeFormat) => {
    updateSettings({ dateTimeFormat: format });
  };

  const handleLocationFormatChange = (format: LocationFormat) => {
    updateSettings({ locationFormat: format });
  };

  const handleLocationToggle = (value: boolean) => {
    updateSettings({ locationEnabled: value });
  };

  const handleAutoDeleteDaysChange = (days: number) => {
    if (days >= 1 && days <= 365) {
      updateSettings({ autoDeleteDays: days });
    } else {
      Alert.alert('Invalid Value', 'Please enter a value between 1 and 365 days');
    }
  };

  const handleSaveApiEndpoint = () => {
    updateSettings({ apiEndpoint });
    Alert.alert('Success', 'API endpoint saved successfully');
  };

  const renderOption = (
    label: string,
    value: string,
    onPress: () => void,
    isSelected: boolean
  ) => (
    <TouchableOpacity
      style={[
        styles.option,
        { backgroundColor: colors.card },
        isSelected && { backgroundColor: colors.primary },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.optionText,
          { color: isSelected ? '#FFFFFF' : colors.text },
        ]}
      >
        {value}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: colors.primary }]}>Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Theme Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Theme</Text>
          <View style={styles.optionsRow}>
            {renderOption('System', 'System', () => handleThemeChange('system'), settings.theme === 'system')}
            {renderOption('Light', 'Light', () => handleThemeChange('light'), settings.theme === 'light')}
            {renderOption('Dark', 'Dark', () => handleThemeChange('dark'), settings.theme === 'dark')}
          </View>
        </View>

        {/* Video Resolution */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Video Resolution</Text>
          <View style={styles.optionsRow}>
            {renderOption('720p', '720p', () => handleResolutionChange('720p'), settings.videoResolution === '720p')}
            {renderOption('1080p', '1080p', () => handleResolutionChange('1080p'), settings.videoResolution === '1080p')}
            {renderOption('4K', '4K', () => handleResolutionChange('4K'), settings.videoResolution === '4K')}
            {renderOption('Auto', 'Auto', () => handleResolutionChange('auto'), settings.videoResolution === 'auto')}
          </View>
        </View>

        {/* Date Time Format */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Date & Time Format</Text>
          <View style={styles.optionsColumn}>
            {renderOption('YYYY-MM-DD', 'YYYY-MM-DD HH:mm:ss', () => handleDateTimeFormatChange('YYYY-MM-DD HH:mm:ss'), settings.dateTimeFormat === 'YYYY-MM-DD HH:mm:ss')}
            {renderOption('DD/MM/YYYY', 'DD/MM/YYYY HH:mm:ss', () => handleDateTimeFormatChange('DD/MM/YYYY HH:mm:ss'), settings.dateTimeFormat === 'DD/MM/YYYY HH:mm:ss')}
            {renderOption('MM/DD/YYYY', 'MM/DD/YYYY HH:mm:ss', () => handleDateTimeFormatChange('MM/DD/YYYY HH:mm:ss'), settings.dateTimeFormat === 'MM/DD/YYYY HH:mm:ss')}
          </View>
        </View>

        {/* Location Settings */}
        <View style={styles.section}>
          <View style={styles.settingRow}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Location Tagging</Text>
            <Switch
              value={settings.locationEnabled}
              onValueChange={handleLocationToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          {settings.locationEnabled && (
            <View style={styles.optionsRow}>
              {renderOption('Coordinates', 'Coordinates', () => handleLocationFormatChange('coordinates'), settings.locationFormat === 'coordinates')}
              {renderOption('City', 'City', () => handleLocationFormatChange('city'), settings.locationFormat === 'city')}
            </View>
          )}
        </View>

        {/* Auto Delete */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Auto-Delete After (Days)
          </Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              value={String(settings.autoDeleteDays)}
              onChangeText={(text) => {
                const days = parseInt(text, 10);
                if (!isNaN(days) && days > 0) {
                  handleAutoDeleteDaysChange(days);
                }
              }}
              keyboardType="number-pad"
              placeholder="30"
              placeholderTextColor={colors.border}
            />
            <Text style={[styles.inputHint, { color: colors.text }]}>
              Videos older than {settings.autoDeleteDays} days will be automatically deleted
            </Text>
          </View>
        </View>

        {/* API Endpoint */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>API Endpoint</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              value={apiEndpoint}
              onChangeText={setApiEndpoint}
              placeholder="https://your-api-endpoint.com/upload"
              placeholderTextColor={colors.border}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }]}
              onPress={handleSaveApiEndpoint}
            >
              <Text style={styles.saveButtonText}>Save API Endpoint</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backButton: {
    width: 60,
  },
  spacer: {
    width: 60,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionsColumn: {
    marginVertical: -4,
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputContainer: {
    marginVertical: -4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  inputHint: {
    fontSize: 12,
    opacity: 0.7,
  },
  saveButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacer: {
    height: 40,
  },
});
