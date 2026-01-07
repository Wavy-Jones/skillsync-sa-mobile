# JobConnect SA - API Testing Guide

## 🚀 Getting Started

### 1. Start the Server
```bash
cd C:\Repos\JobConnect-SA\backend
venv\Scripts\activate
python main.py
```

Server will run on: **http://localhost:8000**

### 2. Access API Documentation
Open in browser: **http://localhost:8000/docs**

This interactive Swagger UI lets you test all endpoints directly!

---

## 📝 Complete API Workflow Test

### STEP 1: Test Locations (No Auth Required)

#### Get All Provinces
```
GET http://localhost:8000/api/v1/locations/provinces
```

#### Get Cities in Gauteng
```
GET http://localhost:8000/api/v1/locations/cities/Gauteng
```

---

### STEP 2: Register Users

#### Register as Job Seeker
```
POST http://localhost:8000/api/v1/auth/register

Body (JSON):
{
  "email": "seeker@example.com",
  "password": "SecurePass123!",
  "user_type": "seeker"
}

Response: You'll get access_token and refresh_token
Save the access_token - you'll need it for authenticated requests!
```

#### Register as Employer
```
POST http://localhost:8000/api/v1/auth/register

Body (JSON):
{
  "email": "employer@example.com",
  "password": "SecurePass123!",
  "user_type": "employer"
}

Response: Save the access_token
```

---

### STEP 3: Login (Alternative to Register)

```
POST http://localhost:8000/api/v1/auth/login

Body (JSON):
{
  "email": "seeker@example.com",
  "password": "SecurePass123!"
}

Response: Returns tokens
```

---

### STEP 4: Create Profiles

#### Create Job Seeker Profile
**Important:** You must use the seeker's access token!

```
POST http://localhost:8000/api/v1/seeker-profile/

Headers:
Authorization: Bearer <seeker_access_token>

Body (JSON):
{
  "full_name": "John Doe",
  "phone": "0712345678",
  "province": "Gauteng",
  "city": "Johannesburg",
  "suburb": "Sandton",
  "bio": "Hardworking individual seeking employment opportunities",
  "skills": "Painting, Gardening, General Labour",
  "experience_level": "intermediate",
  "has_qualification": false,
  "max_commute_distance": 25
}
```

#### Create Employer Profile
**Important:** You must use the employer's access token!

```
POST http://localhost:8000/api/v1/employer-profile/

Headers:
Authorization: Bearer <employer_access_token>

Body (JSON):
{
  "company_name": "ABC Construction",
  "contact_person": "Jane Smith",
  "phone": "0823456789",
  "province": "Gauteng",
  "city": "Pretoria (Tshwane)",
  "suburb": "Centurion",
  "description": "Leading construction company in South Africa",
  "website": "https://abcconstruction.co.za"
}
```

---

### STEP 5: Post a Job (Employer Only)

```
POST http://localhost:8000/api/v1/jobs/

Headers:
Authorization: Bearer <employer_access_token>

Body (JSON):
{
  "title": "General Labourer Needed",
  "description": "Looking for reliable general labourers for construction project. Must be physically fit and able to work outdoors.",
  "category": "general_labour",
  "job_type": "short_term",
  "duration": "2 weeks",
  "start_date": "Immediate",
  "province": "Gauteng",
  "city": "Johannesburg",
  "suburb": "Sandton",
  "is_remote": false,
  "qualification_required": false,
  "salary_min": 150,
  "salary_max": 200,
  "salary_period": "per day",
  "requirements": "Physically fit, reliable, able to work outdoors",
  "responsibilities": "General construction labour, lifting, carrying materials"
}
```

---

### STEP 6: Search Jobs (Public - No Auth)

#### Search All Jobs
```
GET http://localhost:8000/api/v1/jobs/
```

#### Search with Filters
```
GET http://localhost:8000/api/v1/jobs/?province=Gauteng&city=Johannesburg&job_type=short_term
```

#### Get Specific Job
```
GET http://localhost:8000/api/v1/jobs/1
```

---

### STEP 7: Apply for Job (Job Seeker Only)

```
POST http://localhost:8000/api/v1/applications/

Headers:
Authorization: Bearer <seeker_access_token>

Body (JSON):
{
  "job_id": 1,
  "cover_letter": "I am interested in this position. I have experience in construction labour and am available to start immediately."
}
```

---

### STEP 8: View Applications

#### Job Seeker - View My Applications
```
GET http://localhost:8000/api/v1/applications/my-applications

Headers:
Authorization: Bearer <seeker_access_token>
```

#### Employer - View Applications for My Job
```
GET http://localhost:8000/api/v1/applications/job/1

Headers:
Authorization: Bearer <employer_access_token>
```

---

### STEP 9: Update Application Status (Employer Only)

```
PUT http://localhost:8000/api/v1/applications/1/status

Headers:
Authorization: Bearer <employer_access_token>

Body (JSON):
{
  "status": "shortlisted",
  "employer_notes": "Good candidate, schedule for interview"
}

Status options:
- pending
- reviewed
- shortlisted
- rejected
- accepted
```

---

### STEP 10: Employer Job Management

#### View My Posted Jobs
```
GET http://localhost:8000/api/v1/jobs/my-jobs

Headers:
Authorization: Bearer <employer_access_token>
```

#### Update My Job
```
PUT http://localhost:8000/api/v1/jobs/1

Headers:
Authorization: Bearer <employer_access_token>

Body (JSON):
{
  "title": "Updated Job Title",
  "salary_max": 250
}
```

#### Close Job
```
POST http://localhost:8000/api/v1/jobs/1/close

Headers:
Authorization: Bearer <employer_access_token>
```

---

## 🔑 Authentication Guide

### Token Usage
All authenticated endpoints require:
```
Headers:
Authorization: Bearer <your_access_token>
```

### Token Refresh
When access token expires (30 minutes):
```
POST http://localhost:8000/api/v1/auth/refresh

Body (JSON):
{
  "refresh_token": "<your_refresh_token>"
}

Response: Returns new access_token and refresh_token
```

### Get Current User Info
```
GET http://localhost:8000/api/v1/auth/me

Headers:
Authorization: Bearer <access_token>
```

---

## 📊 Complete Endpoint List

### Authentication (`/api/v1/auth/`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `POST /refresh` - Refresh access token
- `GET /me` - Get current user info
- `POST /change-password` - Change password
- `POST /logout` - Logout (client-side token removal)

### Job Seeker Profile (`/api/v1/seeker-profile/`)
- `POST /` - Create profile
- `GET /me` - Get my profile
- `GET /{profile_id}` - Get profile by ID
- `PUT /me` - Update my profile
- `DELETE /me` - Delete my profile

### Employer Profile (`/api/v1/employer-profile/`)
- `POST /` - Create profile
- `GET /me` - Get my profile
- `GET /{profile_id}` - Get profile by ID
- `PUT /me` - Update my profile
- `DELETE /me` - Delete my profile

### Jobs (`/api/v1/jobs/`)
- `POST /` - Create job (employer only)
- `GET /` - Search jobs (public)
- `GET /my-jobs` - Get my posted jobs (employer only)
- `GET /{job_id}` - Get job details (public)
- `PUT /{job_id}` - Update job (employer only, own jobs)
- `DELETE /{job_id}` - Delete job (employer only, own jobs)
- `POST /{job_id}/close` - Close job (employer only)

### Applications (`/api/v1/applications/`)
- `POST /` - Apply for job (seeker only)
- `GET /my-applications` - Get my applications (seeker only)
- `GET /job/{job_id}` - Get job applications (employer only, own jobs)
- `GET /{application_id}` - Get application details
- `PUT /{application_id}/status` - Update status (employer only)
- `DELETE /{application_id}` - Withdraw application (seeker only)

### Locations (`/api/v1/locations/`)
- `GET /provinces` - Get all provinces
- `GET /cities/{province}` - Get cities by province
- `GET /all` - Get complete location data

---

## 🧪 Testing Tips

### Using Swagger UI (`/docs`)
1. Click "Authorize" button at top
2. Enter your access token: `Bearer <token>`
3. Click "Authorize"
4. Now all authenticated endpoints will work!

### Using Postman/Thunder Client
1. Set Authorization type to "Bearer Token"
2. Paste your access token
3. Send requests

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (no permission)
- `404` - Not Found
- `500` - Server Error

---

## 🐛 Common Issues

### "Invalid authentication credentials"
- Token expired (use refresh endpoint)
- Token not included in header
- Wrong token format (must be `Bearer <token>`)

### "Profile not found"
- Must create profile before using profile-dependent endpoints
- Seeker can't access employer endpoints and vice versa

### "You have already applied for this job"
- Can only apply once per job
- Check existing applications first

### "Job not found or you don't have permission"
- Can only edit/delete your own jobs
- Job may have been deleted

---

## 🎯 Quick Test Sequence

1. ✅ Register 2 users (1 seeker, 1 employer)
2. ✅ Create both profiles
3. ✅ Employer posts a job
4. ✅ Search jobs (public)
5. ✅ Seeker applies for job
6. ✅ Employer views applications
7. ✅ Employer updates application status
8. ✅ Check application status as seeker

**If all steps work → API is fully functional!** 🎉

---

## 🔥 Next Steps After Testing

Once API is working:
1. Build frontend interface
2. Add file upload for resumes
3. Add email notifications
4. Implement payment system (Phase 2)
5. Add admin panel
6. Deploy to production

Happy Testing! 🚀
