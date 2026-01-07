# SkillSync SA - Mobile App

This project contains the **mobile app** for SkillSync SA, a South African job matching platform.

## Project Overview

```
skillsync-sa App/
├── backend/              # FastAPI REST API (Python)
├── mobile/              # Mobile App (React Native/Expo)
└── README.md            # This file
```

## What's Included

### 1. Backend (FastAPI)
- REST API for the mobile app
- User authentication (JWT tokens)
- Job listings and applications
- PostgreSQL/SQLite database
- Runs on: http://localhost:8001

**Start Backend:**
```bash
cd backend
venv\Scripts\activate
python main.py
```

### 2. Mobile App (React Native)
- Native iOS and Android app
- Browse jobs, apply, manage profile
- Built with Expo
- Uses the backend API

**Start Mobile App:**
```bash
cd mobile
npm start
```
Then scan QR code with Expo Go app on your phone.

## Quick Start Guide

### Step 1: Start the Backend
The backend must be running for the mobile app to work.

```bash
# Open Terminal 1
cd C:\Repos\skillsync-sa App\backend
venv\Scripts\activate
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8001
```

### Step 2: Run the Mobile App
```bash
# Open Terminal 2
cd C:\Repos\skillsync-sa App\mobile
npm start
```

Scan the QR code with Expo Go app to test on your phone.

## Detailed Documentation

- **Backend Setup**: See `STARTUP_GUIDE.md`
- **Mobile App**: See `MOBILE_APP_README.md`
- **API Testing**: See `API_TESTING_GUIDE.md`
- **React Native Learning**: See `React_Native_Learning_Guide.md`

## Architecture

```
         ┌─────────────────┐
         │                 │
         │  Mobile App     │
         │  (iOS/Android)  │
         │                 │
         └────────┬────────┘
                  │
                  │ HTTP/REST API
                  │
                  ▼
         ┌───────────────────────┐
         │                       │
         │   FastAPI Backend     │
         │   Port 8001           │
         │                       │
         └───────────┬───────────┘
                     │
                     ▼
         ┌───────────────────────┐
         │                       │
         │   SQLite/PostgreSQL   │
         │   Database            │
         │                       │
         └───────────────────────┘
```

## Technology Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite (dev) / PostgreSQL (production)
- **Authentication**: JWT tokens
- **ORM**: SQLAlchemy

### Mobile App
- **Framework**: React Native
- **Platform**: Expo
- **Navigation**: React Navigation
- **API Calls**: Axios
- **Storage**: AsyncStorage

## Development Workflow

### Daily Development Routine

1. **Start Backend** (once per session)
   ```bash
   cd backend
   venv\Scripts\activate
   python main.py
   ```

2. **Start Mobile App:**
   ```bash
   cd mobile
   npm start
   ```

3. **Make Changes**: Edit code in VS Code

4. **Test**: Changes auto-reload on save in Expo

### Adding New Features

#### Backend (API Endpoint)
1. Add model in `backend/app/models/`
2. Add schema in `backend/app/schemas/`
3. Add endpoint in `backend/app/api/endpoints/`
4. Test at http://localhost:8001/docs

#### Mobile App
1. Add screen in `mobile/src/screens/`
2. Add to navigation in `mobile/src/navigation/`
3. Call API using services in `mobile/src/services/`
4. Test in Expo Go

## Common Tasks

### Check API is Running
Visit: http://localhost:8001/docs

### View Database
```bash
cd backend
sqlite3 skillsync.db
.tables
SELECT * FROM users;
```

### Install New Package (Mobile)
```bash
cd mobile
npm install package-name
```

### Clear Mobile App Cache
```bash
cd mobile
npm start -- --clear
```

## Troubleshooting

### Backend Won't Start
- Check if virtual environment is activated: `(venv)` should appear in terminal
- Check if port 8001 is already in use
- See `BACKEND_WONT_START.md` for detailed troubleshooting

### Mobile App Shows "Network Error"
- Ensure backend is running
- If testing on phone: Update API URL in `mobile/src/config/api.js` to your computer's IP
- Check firewall settings

### Mobile App Won't Load
- Make sure you're on the same WiFi network
- Try running `npm start -- --clear`
- Restart Expo Go app

## Project Status

### ✅ Completed
- Backend API with authentication
- Database models and schemas
- Mobile app setup with React Native
- Login and job listing screens
- API integration

### 🚧 In Progress
- User profiles
- Job application flow

### ⏳ Coming Next
- Register screen
- Job details screen
- Employer dashboard
- Push notifications
- App store deployment

## Repository Information

**Website**: `C:\Repos\SkillSync-SA` (Separate project)
**Mobile App**: `C:\Repos\skillsync-sa App` (This project)

This folder is dedicated to the mobile app development. The website is maintained in a separate repository.

## Key Files

- `backend/main.py` - Backend entry point
- `mobile/App.js` - Mobile app entry point
- `mobile/src/navigation/AppNavigator.js` - Mobile navigation
- `mobile/src/services/api.js` - API calls
- `backend/.env` - Environment variables (don't commit!)

## Next Steps

1. **Learn React Native**: Read `React_Native_Learning_Guide.md`
2. **Test Mobile App**: Follow `MOBILE_APP_README.md`
3. **Add Features**: Start with register screen
4. **Deploy**: Prepare for app stores

## Resources

- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **React Native Docs**: https://reactnative.dev/
- **Expo Docs**: https://docs.expo.dev/
- **React Navigation**: https://reactnavigation.org/

---

**Need Help?**
- Check the specific README files for each component
- Review the learning guide for React Native
- Test API endpoints at http://localhost:8001/docs
