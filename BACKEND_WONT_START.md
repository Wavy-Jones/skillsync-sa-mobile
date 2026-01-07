# 🚨 BACKEND NOT STARTING - QUICK FIX GUIDE

## 🎯 EASIEST WAY - Use the Diagnostic Script

I created a diagnostic script that will check everything for you!

**Just double-click this file:**
```
C:\Repos\JobConnect-SA\backend\start_with_diagnostics.bat
```

It will:
1. ✅ Check if Python is installed
2. ✅ Check if you're in the right directory
3. ✅ Install dependencies if needed
4. ✅ Check configuration
5. ✅ Start the backend
6. ❌ Tell you exactly what's wrong if it fails

---

## 🔍 OR MANUAL TROUBLESHOOTING

### Step 1: Open Command Prompt

Press `Win + R`, type `cmd`, press Enter

### Step 2: Copy & Paste This (All at once)

```bash
cd C:\Repos\JobConnect-SA\backend && python --version && pip install -r requirements.txt && python main.py
```

**This will:**
- Go to backend folder
- Check Python version
- Install all dependencies
- Start the server

---

## 📋 WHAT YOU SHOULD SEE

**If it works, you'll see:**
```
INFO:     Uvicorn running on http://0.0.0.0:8001 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

✅ **Then open:** http://localhost:8001/docs

---

## 🐛 COMMON ERRORS

### Error 1: "Python is not recognized"
**Fix:** Python not installed or not in PATH
1. Install Python from https://www.python.org
2. CHECK "Add Python to PATH" during installation
3. Restart computer

### Error 2: "No module named 'fastapi'"
**Fix:** Dependencies not installed
```bash
cd C:\Repos\JobConnect-SA\backend
pip install -r requirements.txt
```

### Error 3: "could not connect to server"
**Fix:** PostgreSQL not running
1. Install PostgreSQL from https://www.postgresql.org
2. Start PostgreSQL service
3. Create database (see below)

### Error 4: "database 'jobconnect_sa' does not exist"
**Fix:** Database not created

**Option A: Use pgAdmin (GUI)**
1. Open pgAdmin
2. Right-click "Databases" → "Create" → "Database"
3. Name: `jobconnect_sa`
4. Save

Then in Query Tool:
```sql
CREATE USER jobconnect_user WITH PASSWORD 'jobconnect123';
GRANT ALL PRIVILEGES ON DATABASE jobconnect_sa TO jobconnect_user;
```

**Option B: Use Command Line (psql)**
```bash
psql -U postgres
CREATE DATABASE jobconnect_sa;
CREATE USER jobconnect_user WITH PASSWORD 'jobconnect123';
GRANT ALL PRIVILEGES ON DATABASE jobconnect_sa TO jobconnect_user;
\q
```

---

## 🎯 QUICKEST TEST

**Copy this entire block and paste in Command Prompt:**

```bash
cd C:\Repos\JobConnect-SA\backend && python main.py
```

**Then tell me what error you see!**

---

## 💡 ALTERNATIVE: Skip Database (For Testing)

If you just want to test that Python and dependencies work:

**1. Open:** `C:\Repos\JobConnect-SA\backend\main.py`

**2. Comment out the database line (add # at start):**
```python
# Base.metadata.create_all(bind=engine)  # <-- Add # here
```

**3. Try starting:**
```bash
python main.py
```

This will start the server but won't connect to database. Good for testing if Python/dependencies work.

---

## 🆘 STILL STUCK?

Run the diagnostic script and **tell me EXACTLY what you see**:

```bash
cd C:\Repos\JobConnect-SA\backend
python main.py
```

**Copy the ENTIRE error message** (including line numbers) and I'll help you fix it!

---

## 📞 MOST LIKELY ISSUES (Check These First)

1. ❌ **PostgreSQL not installed**
   - Download: https://www.postgresql.org/download/windows/
   - Version 14 or higher

2. ❌ **Dependencies not installed**
   - Run: `pip install -r requirements.txt`

3. ❌ **Database not created**
   - See "Error 4" above

4. ❌ **Wrong directory**
   - Make sure you're in: `C:\Repos\JobConnect-SA\backend`
   - Should see `main.py` when you run `dir`

---

## ✅ SUCCESS = You See This

```
INFO:     Uvicorn running on http://0.0.0.0:8001
```

**Then you can open:** http://localhost:8001/docs

---

## 🚀 TRY THIS NOW

1. **Double-click:** `start_with_diagnostics.bat` in backend folder
2. **See what error it shows**
3. **Tell me the error** and I'll help fix it!

OR

1. Open Command Prompt
2. Run: `cd C:\Repos\JobConnect-SA\backend && python main.py`
3. Copy the error message
4. Share it with me!

I'll help you get it working! 💪
