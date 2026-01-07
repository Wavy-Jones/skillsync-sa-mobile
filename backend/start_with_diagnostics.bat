@echo off
echo ========================================
echo JobConnect SA - Backend Diagnostic
echo ========================================
echo.

echo [1/5] Checking Python installation...
python --version
if errorlevel 1 (
    echo.
    echo ERROR: Python is not installed or not in PATH!
    echo.
    echo Please:
    echo 1. Download Python from https://www.python.org/downloads/
    echo 2. During installation, check "Add Python to PATH"
    echo 3. Restart your computer
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)
echo    OK: Python is installed!
echo.

echo [2/5] Checking if we're in the backend directory...
if not exist "main.py" (
    echo.
    echo ERROR: main.py not found!
    echo You need to run this from the backend directory.
    echo.
    echo Please:
    cd /d "%~dp0"
    if exist "backend\main.py" (
        echo Found backend folder! Changing directory...
        cd backend
    ) else (
        echo Could not find backend folder.
        echo Make sure you're in C:\Repos\JobConnect-SA\backend
        pause
        exit /b 1
    )
)
echo    OK: main.py found!
echo.

echo [3/5] Checking dependencies...
python -c "import fastapi" 2>nul
if errorlevel 1 (
    echo.
    echo WARNING: Dependencies not installed!
    echo Installing now...
    echo.
    pip install -r requirements.txt
    if errorlevel 1 (
        echo.
        echo ERROR: Failed to install dependencies!
        echo Try manually: pip install -r requirements.txt
        pause
        exit /b 1
    )
)
echo    OK: Dependencies installed!
echo.

echo [4/5] Checking database configuration...
if not exist ".env" (
    echo.
    echo WARNING: .env file not found!
    echo Creating from .env.example...
    copy .env.example .env
)
echo    OK: .env file exists!
echo.

echo [5/5] Starting backend server...
echo.
echo ========================================
echo Starting on http://localhost:8001
echo API Docs: http://localhost:8001/docs
echo Press Ctrl+C to stop
echo ========================================
echo.

python main.py

if errorlevel 1 (
    echo.
    echo ========================================
    echo ERROR: Backend failed to start!
    echo ========================================
    echo.
    echo Common issues:
    echo 1. PostgreSQL not installed or not running
    echo 2. Database not created
    echo 3. Wrong database credentials in .env
    echo.
    echo To create the database:
    echo 1. Open pgAdmin or psql
    echo 2. Run: CREATE DATABASE jobconnect_sa;
    echo 3. Run: CREATE USER jobconnect_user WITH PASSWORD 'jobconnect123';
    echo 4. Run: GRANT ALL PRIVILEGES ON DATABASE jobconnect_sa TO jobconnect_user;
    echo.
    pause
)
