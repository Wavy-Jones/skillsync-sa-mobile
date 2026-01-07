#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
JobConnect SA - Development Script
Quick commands for development tasks
"""
import sys
import subprocess
import webbrowser
from pathlib import Path
import io

# Fix encoding for Windows console
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

def run_command(cmd, cwd=None):
    """Run a shell command"""
    try:
        result = subprocess.run(cmd, shell=True, cwd=cwd, check=True)
        return result.returncode == 0
    except subprocess.CalledProcessError as e:
        print(f"Error: {e}")
        return False

def start_backend():
    """Start the FastAPI backend server"""
    print("🚀 Starting JobConnect SA Backend...")
    print("   Port: 8001")
    print("   API Docs: http://localhost:8001/docs")
    print("\n   Press Ctrl+C to stop\n")
    
    backend_dir = Path(__file__).parent / "backend"
    run_command("python main.py", cwd=backend_dir)

def open_docs():
    """Open API documentation in browser"""
    print("📖 Opening API documentation...")
    webbrowser.open("http://localhost:8001/docs")

def open_frontend():
    """Open frontend in browser"""
    print("🌐 Opening frontend...")
    frontend_file = Path(__file__).parent / "frontend" / "index.html"
    webbrowser.open(f"file://{frontend_file.absolute()}")

def install_deps():
    """Install backend dependencies"""
    print("📦 Installing dependencies...")
    backend_dir = Path(__file__).parent / "backend"
    run_command("pip install -r requirements.txt", cwd=backend_dir)

def setup_db():
    """Show database setup instructions"""
    print("""
    🗄️  Database Setup Instructions:
    
    1. Open PostgreSQL (psql or pgAdmin)
    2. Run these commands:
    
    CREATE DATABASE jobconnect_sa;
    CREATE USER jobconnect_user WITH PASSWORD 'jobconnect123';
    GRANT ALL PRIVILEGES ON DATABASE jobconnect_sa TO jobconnect_user;
    
    3. Run 'python dev.py start' to start the backend
    """)

def show_help():
    """Show available commands"""
    print("""
    🎯 JobConnect SA - Development Commands
    
    Usage: python dev.py <command>
    
    Commands:
      start        Start the backend server (port 8001)
      docs         Open API documentation in browser
      frontend     Open frontend in browser
      install      Install backend dependencies
      setup-db     Show database setup instructions
      help         Show this help message
      
    Examples:
      python dev.py start       # Start backend
      python dev.py docs        # Open API docs
      python dev.py frontend    # Open frontend
    """)

def main():
    """Main entry point"""
    if len(sys.argv) < 2:
        show_help()
        return
    
    command = sys.argv[1].lower()
    
    commands = {
        'start': start_backend,
        'docs': open_docs,
        'frontend': open_frontend,
        'install': install_deps,
        'setup-db': setup_db,
        'help': show_help,
    }
    
    if command in commands:
        commands[command]()
    else:
        print(f"❌ Unknown command: {command}")
        show_help()

if __name__ == "__main__":
    main()
