# SkillSync SA Mobile App

This is the React Native mobile application for SkillSync SA. It connects to the FastAPI backend.

## Project Structure

```
skillsync-sa App/
├── backend/              # FastAPI backend
├── mobile/              # React Native mobile app
│   ├── src/
│   │   ├── screens/     # App screens (Login, Home, etc.)
│   │   ├── components/  # Reusable components
│   │   ├── services/    # API calls and business logic
│   │   ├── navigation/  # Navigation configuration
│   │   ├── config/      # App configuration
│   │   └── utils/       # Utility functions
│   ├── App.js          # Main app entry point
│   └── package.json    # Dependencies
└── MOBILE_APP_README.md # This file
```

## Quick Start

### Prerequisites
- Node.js (v22+) - ✅ Already installed
- npm (v11+) - ✅ Already installed
- FastAPI backend running on port 8001

### 1. Start the Backend
```bash
cd backend
venv\Scripts\activate
python main.py
```
Make sure the backend is running at http://localhost:8001

### 2. Start the Mobile App
```bash
cd mobile
npm start
```

### 3. Run on Device/Simulator

After running `npm start`, you'll see a QR code. Choose one option:

**Option A: Test on Your Phone (Easiest)**
1. Download "Expo Go" app from:
   - iOS: App Store
   - Android: Google Play
2. Scan the QR code with your camera (iOS) or Expo Go app (Android)
3. The app will load on your phone!

**Option B: Android Emulator**
```bash
npm run android
```
(Requires Android Studio)

**Option C: iOS Simulator** (Mac only)
```bash
npm run ios
```
(Requires Xcode)

**Option D: Web Browser**
```bash
npm run web
```
Opens at http://localhost:8081

## Testing the App

### Test Login Flow
The app connects to your local backend API. To test:

1. Start the backend (see step 1 above)
2. Start the mobile app
3. Try logging in with a test account
4. If you don't have an account, you'll need to implement the register screen or create one via the API

### Common Issues

**"Network Error" or "Failed to load jobs"**
- Make sure the backend is running at http://localhost:8001
- Check http://localhost:8001/docs to verify the API is working

**Testing on a Physical Device**
If using your phone on the same WiFi network:
1. Find your computer's IP address:
   ```bash
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., 192.168.1.100)

2. Update the API URL in `mobile/src/config/api.js`:
   ```javascript
   const API_BASE_URL = 'http://192.168.1.100:8001';
   ```

3. Restart the app

**App not loading on phone**
- Make sure your phone and computer are on the same WiFi
- Disable VPN or firewall temporarily
- Try scanning the QR code again

## Current Features

### Implemented:
- ✅ Login screen with authentication
- ✅ Home screen with job listings
- ✅ API integration with FastAPI backend
- ✅ Token-based authentication
- ✅ Pull-to-refresh on job list
- ✅ Navigation between screens

### Coming Soon:
- Register screen
- Job details screen
- Job application screen
- User profile screens
- Employer dashboard
- Push notifications
- Image uploads
- Advanced search/filtering

## Development Workflow

### Adding a New Screen

1. Create screen file in `src/screens/`:
```javascript
// src/screens/JobDetailsScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function JobDetailsScreen({ route }) {
  const { job } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{job.title}</Text>
      {/* Your UI here */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
```

2. Add to navigation in `src/navigation/AppNavigator.js`:
```javascript
import JobDetailsScreen from '../screens/JobDetailsScreen';

// In the Stack.Navigator:
<Stack.Screen name="JobDetails" component={JobDetailsScreen} />
```

3. Navigate to it from another screen:
```javascript
navigation.navigate('JobDetails', { job: jobData });
```

### Making API Calls

Use the services in `src/services/api.js`:

```javascript
import { jobService } from '../services/api';

// In your component:
const loadJobs = async () => {
  try {
    const jobs = await jobService.getJobs();
    setJobs(jobs);
  } catch (error) {
    console.error(error);
    alert('Failed to load jobs');
  }
};
```

### Styling

Use React Native's StyleSheet:

```javascript
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  text: {
    fontSize: 16,
    color: '#1e293b',
  },
});
```

**Color Palette (consistent with website):**
- Primary Blue: `#2563eb`
- Dark: `#1e293b`
- Gray: `#64748b`
- Light Gray: `#f8fafc`
- Success Green: `#10b981`

## Key Dependencies

- **React Navigation** - Navigation between screens
- **Axios** - HTTP requests to backend
- **AsyncStorage** - Local data storage (tokens, user data)
- **Expo** - Development and build tools

## Building for Production

### Build APK (Android)
```bash
cd mobile
eas build --platform android
```

### Build IPA (iOS)
```bash
cd mobile
eas build --platform ios
```

Note: Requires Expo account (free) and developer accounts:
- Apple Developer: $99/year
- Google Play Console: $25 one-time

## Next Steps

1. **Implement Register Screen**
   - Copy LoginScreen.js
   - Update to use authService.register()
   - Add to navigation

2. **Add Job Details Screen**
   - Show full job description
   - Apply button
   - Save job functionality

3. **Create Profile Screens**
   - Job seeker profile
   - Employer profile
   - Edit profile functionality

4. **Add Push Notifications**
   - Install expo-notifications
   - Set up notification permissions
   - Handle notification actions

5. **Implement Search & Filters**
   - Search bar component
   - Filter modal
   - Update API calls with filters

## Tips for Learning React Native

1. **Think in Components**: Break UI into small, reusable pieces
2. **Mobile UI is Different**: No hover states, consider touch targets (min 44px)
3. **Test on Real Devices**: Simulators don't show everything
4. **Use Expo Docs**: https://docs.expo.dev/
5. **React Native Docs**: https://reactnative.dev/
6. **Debug with Console**: `console.log()` works, check terminal output

## Resources

- **Expo Documentation**: https://docs.expo.dev/
- **React Navigation**: https://reactnavigation.org/
- **React Native Elements**: https://reactnativeelements.com/ (UI components)
- **Expo Icons**: https://icons.expo.fyi/ (icon library)

## Technology Overview

| Component | Technology |
|-----------|-----------|
| Backend | FastAPI (Python) |
| Mobile App | React Native |
| Platform | iOS & Android devices |
| Navigation | React Navigation |
| Styling | StyleSheet objects |
| API Calls | Axios |
| Storage | AsyncStorage |

## FAQ

**Q: Do I need to know React first?**
A: It helps, but you can learn as you go. React Native uses similar concepts.

**Q: How do I add more screens?**
A: Create a new file in `src/screens/`, add to navigation, and navigate to it.

**Q: The app is slow in development mode**
A: This is normal. Production builds are much faster.

**Q: Can users download this from app stores?**
A: Not yet. You'll need to build and submit to Apple App Store and Google Play.

**Q: How much does it cost to publish?**
A: Apple App Store: $99/year, Google Play: $25 one-time

---

**Happy coding!** 🚀

For questions or issues, check the main README or React Native documentation.
