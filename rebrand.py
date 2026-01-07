#!/usr/bin/env python3
"""
Rebrand JobConnect SA to SkillSync SA
Run this from: C:\\Repos\\JobConnect-SA\\
"""
import os
import re
import sys
from pathlib import Path

# Fix Windows console encoding for emojis
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

# Rebranding mappings
REPLACEMENTS = {
    'JobConnect SA': 'SkillSync SA',
    'JobConnect-SA': 'SkillSync-SA',
    'jobconnect-sa': 'skillsync-sa',
    'jobconnect_sa': 'skillsync_sa',
    'JobConnect': 'SkillSync',
    'jobconnect': 'skillsync',
    'JOBCONNECT': 'SKILLSYNC',
    'jobconnect.db': 'skillsync.db',
    'jobconnect_user': 'skillsync_user',
    'jobconnect-sa.co.za': 'skillsync.co.za',
    'noreply@jobconnect-sa.co.za': 'noreply@skillsync.co.za',
    'admin@jobconnect-sa.co.za': 'admin@skillsync.co.za',
}

TAGLINE_REPLACEMENTS = {
    'Connecting South African job seekers with employers across all industries': 'Matching Skills with Opportunities',
    'Find Your Next Opportunity': 'Match Your Skills, Find Your Future',
    'connecting job seekers with employers': 'matching skills with opportunities',
}

FILES_TO_UPDATE = [
    'backend/main.py',
    'backend/.env',
    'backend/app/core/config.py',
    'frontend/index.html',
    'frontend/login.html',
    'frontend/register.html',
    'frontend/jobs.html',
    'frontend/job-details.html',
    'frontend/create-seeker-profile.html',
    'frontend/create-employer-profile.html',
    'frontend/seeker-dashboard.html',
    'frontend/employer-dashboard.html',
    'frontend/apply.html',
    'frontend/applications.html',
    'frontend/post-job.html',
    'frontend/my-jobs.html',
    'frontend/job-applications.html',
    'frontend/js/main.js',
    'README.md',
    'QUICK_START.md',
]

def update_file(filepath, replacements):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original = content
        for old, new in replacements.items():
            content = content.replace(old, new)
        for old, new in TAGLINE_REPLACEMENTS.items():
            content = content.replace(old, new)
        
        if content != original:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        return False
    except FileNotFoundError:
        return None

def main():
    print("=" * 70)
    print("🎨 REBRANDING TO SKILLSYNC SA")
    print("=" * 70)
    print()
    
    updated = 0
    for file_path in FILES_TO_UPDATE:
        print(f"Processing: {file_path}")
        result = update_file(file_path, REPLACEMENTS)
        if result:
            print(f"  ✅ Updated!")
            updated += 1
        elif result is None:
            print(f"  ⚠️  Not found")
        else:
            print(f"  ⏭️  No changes")
    
    print()
    print("=" * 70)
    print(f"✅ Updated {updated} files!")
    print("=" * 70)
    print()
    print("FINAL STEPS:")
    print("1. Rename folder: JobConnect-SA → SkillSync-SA")
    print("2. Restart backend: cd backend && python main.py")
    print("3. Restart frontend: cd frontend && python -m http.server 5500")
    print()
    print("🎉 Done! Your platform is now SkillSync SA!")

if __name__ == "__main__":
    main()
