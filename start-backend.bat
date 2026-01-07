@echo off
echo ========================================
echo   JobConnect SA - Starting Backend
echo ========================================
echo.

cd /d "%~dp0backend"

echo Checking Python...
python --version
if errorlevel 1 (
    echo ERROR: Python not found! Please install Python 3.10+
    pause
    exit /b 1
)

echo.
echo Starting FastAPI server on port 8001...
echo API Docs: http://localhost:8001/docs
echo.

python main.py

pause
