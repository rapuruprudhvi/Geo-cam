# GeoCam - Camera App with Geolocation and Timestamp

A professional Android camera application built with Expo React Native that records videos with date, time, and location stamps.

## Features

✅ **Video Recording**
- Record videos with live timestamp and location overlay
- Multiple resolution support: 720p, 1080p, 4K, Auto
- Real-time resolution switching

✅ **Timestamp Overlay**
- Multiple date/time formats
- Live updating timestamp during recording
- Customizable timezone support

✅ **Location Tagging**
- GPS location stamping (Lat/Long or City name)
- Enable/Disable location tracking
- Visual location status indicator
- No location permission required if disabled

✅ **Settings**
- Theme: System, Light, Dark
- Video Resolution selection with persistent storage
- Date & Time format customization
- Location format: Coordinates or City name
- Auto-delete old videos after N days
- Custom API endpoint configuration

✅ **Storage & API**
- Automatic saving to GeoCam album in gallery
- Auto-delete videos after specified days
- Upload videos to custom API endpoint
- Metadata storage with AsyncStorage

## Installation

### Prerequisites
- Node.js 20.19.4 or higher
- npm or yarn
- Expo CLI
- Android SDK for Android builds
- Expo Go app for quick testing

### Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on Android:
```bash
npm run android
```

Or scan the QR code with Expo Go app.

## Building for Production

### Android APK/AAB Build

1. Install EAS CLI:
```bash
npm install -g eas-cli
```

2. Login to Expo:
```bash
eas login
```

3. Configure build:
```bash
eas build:configure
```

4. Build APK:
```bash
eas build --platform android --profile preview
```

5. Build AAB (for Play Store):
```bash
eas build --platform android --profile production
```

## Project Structure

```
geo-cam/
├── src/
│   ├── screens/
│   │   ├── CameraScreen.tsx       # Main camera interface
│   │   └── SettingsScreen.tsx     # Settings configuration
│   ├── components/
│   │   └── VideoOverlay.tsx       # Timestamp/location overlay
│   ├── contexts/
│   │   ├── SettingsContext.tsx    # Settings state management
│   │   └── ThemeContext.tsx       # Theme state management
│   ├── utils/
│   │   ├── storage.ts             # AsyncStorage & MediaLibrary
│   │   ├── formatters.ts          # Date/location formatters
│   │   └── api.ts                 # API upload functionality
│   └── types/
│       └── index.ts               # TypeScript types
├── App.tsx                        # Main app entry
├── app.json                       # Expo configuration
└── package.json                   # Dependencies
```

## Configuration

### API Endpoint
Configure your API endpoint in Settings screen. The app will POST videos with the following structure:

```typescript
FormData {
  video: File,
  metadata: {
    uri: string,
    timestamp: number,
    location?: {
      latitude: number,
      longitude: number,
      city?: string
    },
    resolution: string
  }
}
```

### Auto-Delete
Set the number of days (1-365) after which old videos will be automatically deleted from storage.

## Permissions

The app requests the following permissions:

### Android
- `CAMERA` - To record videos
- `RECORD_AUDIO` - To record audio with videos
- `ACCESS_FINE_LOCATION` - For GPS location (optional)
- `ACCESS_COARSE_LOCATION` - For approximate location (optional)
- `READ_EXTERNAL_STORAGE` - To read media
- `WRITE_EXTERNAL_STORAGE` - To save videos
- `READ_MEDIA_IMAGES` - Android 13+ media access
- `READ_MEDIA_VIDEO` - Android 13+ media access

### iOS
- Camera Usage
- Microphone Usage
- Location When In Use
- Photo Library Usage

## Usage

1. **Launch App** - Opens directly to camera screen
2. **Record Video**:
   - Tap red button to start recording
   - Timestamp and location (if enabled) will be overlaid
   - Tap again to stop recording
3. **Change Resolution** - Tap resolution badge to cycle through options
4. **Access Settings** - Tap gear icon (disabled during recording)
5. **Configure**:
   - Set theme preference
   - Choose video resolution
   - Customize date/time format
   - Enable/disable location tagging
   - Set auto-delete period
   - Configure API endpoint

## Technical Details

- **Framework**: Expo SDK 54
- **React Native**: 0.81.4
- **Navigation**: React Navigation 6
- **Camera**: expo-camera
- **Location**: expo-location
- **Storage**: AsyncStorage + MediaLibrary
- **API**: Axios

## Default Settings

- Theme: System
- Resolution: 1080p
- Date Format: YYYY-MM-DD HH:mm:ss
- Location: Enabled (Coordinates)
- Auto-Delete: 30 days
- API Endpoint: https://your-api-endpoint.com/upload

## Troubleshooting

### Camera not working
- Ensure camera permissions are granted
- Restart the app
- Check device camera functionality

### Location not showing
- Enable location in Settings
- Grant location permissions
- Ensure GPS is enabled on device

### Videos not saving
- Grant media library permissions
- Check device storage space

### API upload failing
- Verify API endpoint URL in Settings
- Check network connectivity
- Ensure API accepts multipart/form-data

## Development

To modify the app:

1. Edit source files in `src/` directory
2. Changes will hot-reload in Expo Go
3. Test thoroughly before building production APK

## License

Private - For technical test purposes

## Support

For issues or questions, please contact the development team.
