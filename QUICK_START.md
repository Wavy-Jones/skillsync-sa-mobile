# SkillSync SA - Quick Start Guide

## ⚡ Get Running in 5 Minutes

### Step 1: Setup Database (2 minutes)
Open PostgreSQL (pgAdmin or psql):
```sql
CREATE DATABASE skillsync_sa;
CREATE USER skillsync_user WITH PASSWORD 'skillsync123';
GRANT ALL PRIVILEGES ON DATABASE skillsync_sa TO skillsync_user;
```

### Step 2: Install & Run (2 minutes)
```bash
cd C:\Repos\SkillSync-SA\backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

### Step 3: Test It! (1 minute)
Open browser: **http://localhost:8001/docs**

You should see the interactive API documentation!

---

## 🧪 Quick API Test

### 1. Register a Job Seeker
In Swagger UI (`/docs`):
1. Find **POST /api/v1/auth/register**
2. Click "Try it out"
3. Use this JSON:
```json
{
  "email": "seeker@test.com",
  "password": "Test123!",
  "user_type": "seeker"
}
```
4. Click "Execute"
5. **Copy the access_token from response**

### 2. Authorize in Swagger
1. Click the **"Authorize"** button at top
2. Enter: `Bearer <your_access_token>`
3. Click "Authorize"

### 3. Create Profile
Find **POST /api/v1/seeker-profile/**:
```json
{
  "full_name": "Test User",
  "phone": "0712345678",
  "province": "Gauteng",
  "city": "Johannesburg",
  "suburb": "Sandton",
  "bio": "Looking for work",
  "skills": "General labour, Cleaning",
  "experience_level": "entry",
  "has_qualification": false,
  "max_commute_distance": 25
}
```

### 4. Register an Employer & Post a Job
Repeat steps 1-2 with `"user_type": "employer"`, then create employer profile and post a job!

---

## 🎯 What Just Happened?

✅ Database created with 7 tables  
✅ API server running on port 8001  
✅ User registered and authenticated  
✅ Profile created  
✅ Ready to post/search jobs!

---

## 📚 Full Documentation

- **Setup Guide**: `README.md`
- **Testing Guide**: `API_TESTING_GUIDE.md`
- **Complete Summary**: See `/home/claude/SKILLSYNC_API_COMPLETE.md`

---

## 🐛 Troubleshooting

**Can't connect to database?**
- Check PostgreSQL is running
- Verify credentials in `.env` file

**Import errors?**
- Make sure virtual environment is activated
- Run: `pip install -r requirements.txt`

**Port 8001 in use?**
- Change port: `uvicorn main:app --reload --port 8002`

---

## 🚀 You're Ready!

Your job platform API is live and functional. Start testing!

**Questions?** Check the detailed guides or just ask!
