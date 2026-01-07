# 🚀 Easy Startup Scripts

This folder contains scripts to easily start your JobConnect SA backend.

## ⚡ Quick Start

### Method 1: Python Script (Recommended)

```bash
python dev.py start
```

**Available commands:**
- `python dev.py start` - Start the backend server
- `python dev.py docs` - Open API documentation
- `python dev.py frontend` - Open frontend in browser
- `python dev.py install` - Install dependencies
- `python dev.py setup-db` - Show database setup instructions
- `python dev.py help` - Show all commands

### Method 2: Batch File (Windows - Double Click)

Just **double-click** `start-backend.bat` and the backend starts!

### Method 3: Traditional

```bash
cd backend
python main.py
```

## 📊 What Runs

- **Backend API:** http://localhost:8001
- **API Docs:** http://localhost:8001/docs
- **Health Check:** http://localhost:8001/health

## ✨ Features

### dev.py Script:
- ✅ Multiple commands (like npm scripts)
- ✅ Auto-opens browser for docs/frontend
- ✅ Shows helpful messages
- ✅ Cross-platform (Windows/Mac/Linux)

### start-backend.bat:
- ✅ Double-click to start
- ✅ Checks Python installation
- ✅ Shows clear status messages
- ✅ Auto-navigates to backend folder

## 🆘 Troubleshooting

**Python not found:**
- Make sure Python 3.10+ is installed
- Add Python to PATH
- Restart terminal

**Port 8001 in use:**
- Check if backend is already running
- Stop other processes using port 8001
- Or change port in `backend/main.py`

**Dependencies missing:**
```bash
python dev.py install
```

## 🎯 Examples

**Start backend:**
```bash
python dev.py start
```

**Install dependencies:**
```bash
python dev.py install
```

**Open API docs:**
```bash
python dev.py docs
```

**Open frontend:**
```bash
python dev.py frontend
```

## 💡 Pro Tip

Create a desktop shortcut for even easier access:
1. Right-click desktop → New → Shortcut
2. Location: `python C:\Repos\JobConnect-SA\dev.py start`
3. Name: "JobConnect Backend"

Now just double-click to start! 🎉

---

**That's it! You're ready to develop!** 🚀
