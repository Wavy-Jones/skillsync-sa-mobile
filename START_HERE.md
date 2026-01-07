# 🚀 STARTUP INSTRUCTIONS - JobConnect SA

## Problem 1: Backend Not Running (localhost:8001 refused)

### FIX: Start the Backend

Open Command Prompt or Terminal and run:

```bash
cd C:\Repos\JobConnect-SA
python dev.py start
```

You should see:
```
🚀 Starting JobConnect SA Backend...
   Port: 8001
   API Docs: http://localhost:8001/docs

   Press Ctrl+C to stop

INFO:     Uvicorn running on http://0.0.0.0:8001
```

**Now open:** http://localhost:8001/docs ✅

---

## Problem 2: Frontend Links Not Working (ERR_FILE_NOT_FOUND)

### FIX: Run the Path Fixer

In a **new** terminal:

```bash
cd C:\Repos\JobConnect-SA\frontend
python fix_paths.py
```

You should see:
```
Fixing frontend paths...
============================================================
✅ Fixed: index.html
✅ Fixed: login.html
✅ Fixed: register.html
...
============================================================
Done! Fixed 14 files.

You can now double-click any HTML file to open it!
```

---

## ✅ Final Setup

### Step 1: Start Backend
```bash
cd C:\Repos\JobConnect-SA
python dev.py start
```
✅ Leave this terminal running!

### Step 2: Fix Frontend Paths (one-time only)
```bash
cd C:\Repos\JobConnect-SA\frontend
python fix_paths.py
```
✅ Run this once!

### Step 3: Open Frontend
**Option A: Double-click (easiest after fixing paths)**
- Just double-click `index.html` in File Explorer
- All links will work!

**Option B: Use Python HTTP Server (recommended)**
```bash
cd C:\Repos\JobConnect-SA\frontend
python -m http.server 5500
```
Then open: http://localhost:5500

**Option C: Use VS Code Live Server**
- Install "Live Server" extension in VS Code
- Right-click `index.html` → "Open with Live Server"

---

## 🎯 Quick Test

1. **Backend running?**
   - Open: http://localhost:8001/docs
   - You should see API documentation ✅

2. **Frontend working?**
   - Open `index.html` (double-click or use server)
   - Click "Browse Jobs" - should navigate correctly ✅

---

## 🐛 Troubleshooting

### "Python not found"
Install Python 3.10+ from https://www.python.org
Make sure "Add Python to PATH" is checked!

### "Module 'fastapi' not found"
```bash
cd C:\Repos\JobConnect-SA\backend
pip install -r requirements.txt
```

### "Database connection error"
You need to create the PostgreSQL database first:
```sql
CREATE DATABASE jobconnect_sa;
CREATE USER jobconnect_user WITH PASSWORD 'jobconnect123';
GRANT ALL PRIVILEGES ON DATABASE jobconnect_sa TO jobconnect_user;
```

### Links still not working?
Make sure you ran the `fix_paths.py` script!

---

## 📖 Complete Process

```bash
# Terminal 1 - Backend
cd C:\Repos\JobConnect-SA
python dev.py start

# Terminal 2 - Fix paths (first time only)
cd C:\Repos\JobConnect-SA\frontend
python fix_paths.py

# Terminal 3 - Frontend (optional - recommended)
cd C:\Repos\JobConnect-SA\frontend
python -m http.server 5500
```

Then open:
- Backend API: http://localhost:8001/docs
- Frontend: http://localhost:5500 (or double-click index.html)

---

## ✅ You're Done!

**Both issues fixed!**
1. ✅ Backend starts on port 8001
2. ✅ Frontend links work correctly

**Start testing your platform!** 🎉
