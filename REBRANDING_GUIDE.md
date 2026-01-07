# 🎨 REBRANDING GUIDE: JobConnect SA → SkillSync SA

## 🎯 NEW BRANDING:
- **Name:** SkillSync SA
- **Tagline:** Matching Skills with Opportunities
- **Domain:** skillsync.co.za (for future)

---

## 🚀 AUTOMATIC REBRANDING (EASIEST)

### Step 1: Run the Rebrand Script

**In VS Code terminal or Command Prompt:**
```bash
cd C:\Repos\JobConnect-SA
python rebrand.py
```

**This will automatically update:**
- ✅ All backend code
- ✅ All frontend HTML pages
- ✅ JavaScript files
- ✅ Configuration files
- ✅ Documentation

---

### Step 2: Rename the Project Folder

**In File Explorer:**
1. Close VS Code
2. Navigate to `C:\Repos\`
3. Right-click `JobConnect-SA` folder
4. Rename to: `SkillSync-SA`
5. Open the new `SkillSync-SA` folder in VS Code

**OR use Command Prompt:**
```bash
cd C:\Repos
ren JobConnect-SA SkillSync-SA
```

---

### Step 3: Restart Servers

**Terminal 1 - Backend:**
```bash
cd C:\Repos\SkillSync-SA\backend
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd C:\Repos\SkillSync-SA\frontend
python -m http.server 5500
```

**Browser:**
```
http://localhost:5500
```

✅ **Done! Your platform is now SkillSync SA!**

---

## 📝 MANUAL REBRANDING (If script doesn't work)

### Backend Files:

#### 1. `backend/main.py`
Change:
```python
title="JobConnect SA"
```
To:
```python
title="SkillSync SA"
```

Change:
```python
description="Job matching platform connecting job seekers with employers across South Africa"
```
To:
```python
description="Matching Skills with Opportunities across South Africa"
```

#### 2. `backend/.env`
Change:
```
DATABASE_URL=sqlite:///./jobconnect.db
```
To:
```
DATABASE_URL=sqlite:///./skillsync.db
```

Change:
```
APP_NAME=JobConnect SA
```
To:
```
APP_NAME=SkillSync SA
```

Change email addresses:
```
EMAILS_FROM_EMAIL=noreply@skillsync.co.za
FIRST_SUPERUSER_EMAIL=admin@skillsync.co.za
```

---

### Frontend Files:

#### 3. `frontend/index.html`
Line ~13: Change navbar brand:
```html
<a href="index.html" class="navbar-brand">
    💼 SkillSync SA
</a>
```

Line ~30: Change hero title:
```html
<h1>Match Your Skills, Find Your Future</h1>
```

Line ~31: Change description:
```html
<p>Matching Skills with Opportunities across South Africa</p>
```

Line ~150: Change "Why Choose" section:
```html
<h2>Why Choose SkillSync SA?</h2>
```

Line ~220: Change footer:
```html
<h3>SkillSync SA</h3>
<p>Matching Skills with Opportunities across South Africa</p>
```

Line ~260: Change copyright:
```html
<p>&copy; 2024 SkillSync SA. All rights reserved.</p>
```

#### 4. Update ALL other HTML files:
Replace in each file:
- `💼 JobConnect SA` → `💼 SkillSync SA`
- `JobConnect SA` → `SkillSync SA`

Files to update:
- login.html
- register.html
- jobs.html
- job-details.html
- create-seeker-profile.html
- create-employer-profile.html
- seeker-dashboard.html
- employer-dashboard.html
- apply.html
- applications.html
- post-job.html
- my-jobs.html
- job-applications.html

---

### Documentation:

#### 5. `README.md`
- Change title to `# SkillSync SA`
- Change description to `Matching Skills with Opportunities`
- Update all references

#### 6. `QUICK_START.md`
- Update title
- Change folder paths from `JobConnect-SA` to `SkillSync-SA`

---

## 🎨 BRANDING ASSETS (For Future)

### Logo Ideas:
- Two arrows forming an 'S' (Skills + Sync)
- Puzzle pieces connecting
- Handshake with sync symbol
- Network nodes connecting

### Color Palette Suggestions:
**Professional Blue:**
- Primary: #2563EB (Vibrant blue)
- Secondary: #10B981 (Success green)
- Accent: #F59E0B (Orange)

**Modern Purple:**
- Primary: #7C3AED (Purple)
- Secondary: #06B6D4 (Cyan)
- Accent: #EC4899 (Pink)

**Trust Green:**
- Primary: #059669 (Emerald)
- Secondary: #0891B2 (Teal)
- Accent: #F97316 (Orange)

---

## ✅ VERIFICATION CHECKLIST:

After rebranding, verify:
- [ ] Backend starts successfully
- [ ] Frontend opens at http://localhost:5500
- [ ] Page title shows "SkillSync SA"
- [ ] Navbar shows "💼 SkillSync SA"
- [ ] Hero section shows new tagline
- [ ] Footer shows "SkillSync SA"
- [ ] API docs show "SkillSync SA" (http://localhost:8001/docs)
- [ ] Database file is `skillsync.db` (if using SQLite)

---

## 🚀 QUICK COMMANDS:

**Run rebrand script:**
```bash
cd C:\Repos\JobConnect-SA
python rebrand.py
```

**Rename folder:**
```bash
cd C:\Repos
ren JobConnect-SA SkillSync-SA
```

**Start servers:**
```bash
# Terminal 1
cd C:\Repos\SkillSync-SA\backend
python main.py

# Terminal 2
cd C:\Repos\SkillSync-SA\frontend
python -m http.server 5500
```

---

## 🎉 DONE!

Your platform is now **SkillSync SA** - Matching Skills with Opportunities!

Welcome to your newly branded job matching platform! 🚀
