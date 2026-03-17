You're absolutely right! Let me create a **complete, professional README.md** with ALL endpoints and a **detailed AI prompt** for the frontend:

---

# 📄 **COMPLETE API.md WITH ALL ENDPOINTS**

```markdown
# Local Digital Economy Platform API Documentation

Base URL: `http://localhost:8000`

## 📋 Project Overview

This API powers a platform connecting **Youth**, **Businesses**, and **Government** at the local level. It enables:

- **Youth** to register skills, find jobs, and apply for government programs
- **Businesses** to post jobs, find talent, and list in directory
- **Admin** to manage users, programs, and view statistics

---

## 🔐 Authentication

All protected endpoints require a Bearer token:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Get your token by logging in at `/auth/login`.

---

# 📌 COMPLETE ENDPOINTS LIST (60+ ENDPOINTS)

---

## 1. AUTH ENDPOINTS (4)

### POST /auth/login
Login with email and password to get JWT token.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 6,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "08012345678",
      "role": "youth",
      "isActive": true,
      "createdAt": "2026-03-17T12:58:48.000Z"
    }
  }
}
```

### GET /auth/profile
Get current user's full profile with all related data.

**Headers:** `Authorization: Bearer YOUR_TOKEN`

**Response:** Returns user info, stats, skills, jobs, and applications.

### POST /auth/refresh
Get a new access token using current token.

### POST /auth/logout
Logout (client-side token removal).

---

## 2. USERS ENDPOINTS (11)

### POST /users
Register a new user.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "08012345678",
  "password": "password123",
  "role": "youth"  // Options: "youth", "business", "admin"
}
```

### GET /users/profile/me
Get complete profile with skills, jobs, and applications.

### GET /users
Get all users (Admin only).

### GET /users/statistics
Get user statistics (Admin only).

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "byRole": {
      "youth": 120,
      "business": 28,
      "admin": 2
    },
    "active": 145,
    "inactive": 5
  }
}
```

### GET /users/role/:role
Get users by role (e.g., `/users/role/youth`).

### GET /users/:id
Get specific user by ID.

### GET /users/:id/profile
Get any user's profile (Admin only).

### PATCH /users/:id
Update user information.

**Request:**
```json
{
  "name": "John Updated",
  "phone": "09087654321"
}
```

### DELETE /users/:id
Delete user (Admin only).

### PATCH /users/:id/activate
Activate user account (Admin only).

### PATCH /users/:id/deactivate
Deactivate user account (Admin only).

---

## 3. SKILLS ENDPOINTS (9)

### POST /skills
Add a skill to youth profile.

**Request:**
```json
{
  "userId": 6,
  "skillName": "Plumber",
  "experienceYears": 3,
  "location": "Ilorin South"
}
```

### GET /skills
Get all skill profiles.

### GET /skills/user/:userId
Get skills for a specific user (e.g., `/skills/user/6`).

### GET /skills/skill/:skillName
Search skills by name (e.g., `/skills/skill/Plumber`).

### GET /skills/location/:location
Search skills by location (e.g., `/skills/location/Ilorin South`).

### GET /skills/statistics
Get skill statistics.

**Response:**
```json
{
  "totalSkills": 45,
  "uniqueSkills": 12,
  "topLocations": [...]
}
```

### GET /skills/top/:limit
Get most common skills (e.g., `/skills/top/10`).

### PATCH /skills/:id
Update a skill.

**Request:**
```json
{
  "experienceYears": 4,
  "location": "Ilorin East"
}
```

### DELETE /skills/:id
Delete a skill.

---

## 4. JOBS ENDPOINTS (15)

### POST /jobs
Post a new job (Business only).

**Request:**
```json
{
  "userId": 2,
  "title": "Need Plumber for Bathroom",
  "description": "Looking for experienced plumber",
  "skillRequired": "Plumber",
  "location": "Ilorin South",
  "salary": "₦50,000",
  "contactPhone": "08012345678"
}
```

### GET /jobs
Get all jobs.

### GET /jobs/open
Get only open jobs.

### GET /jobs/:id
Get specific job by ID.

### GET /jobs/business/:userId
Get jobs posted by a specific business.

### GET /jobs/skill/:skill
Search jobs by required skill.

### GET /jobs/location/:location
Search jobs by location.

### GET /jobs/search?term=keyword
Search jobs by keyword.

### PATCH /jobs/:id
Update job details.

### PATCH /jobs/:id/close
Close a job (stop accepting applications).

### DELETE /jobs/:id
Delete a job.

### POST /jobs/:id/apply
Apply for a job (Youth only).

**Request:**
```json
{
  "userId": 6
}
// With optional message
{
  "userId": 6,
  "message": "I have 5 years experience"
}
```

### GET /jobs/:id/applications
Get all applications for a specific job.

### GET /jobs/applications/user/:userId
Get all applications by a specific user.

### PATCH /jobs/applications/:id/status
Update application status.

**Request:**
```json
{
  "status": "accepted"  // Options: "pending", "accepted", "rejected"
}
```

### DELETE /jobs/applications/:id/withdraw?userId=:userId
Withdraw a job application.

### GET /jobs/statistics
Get job statistics (Admin only).

### GET /jobs/recent/:limit
Get recent jobs.

---

## 5. BUSINESSES ENDPOINTS (8)

### POST /businesses
Register a business.

**Request:**
```json
{
  "userId": 2,
  "businessName": "ABC Construction",
  "category": "Construction",
  "location": "Ilorin South",
  "phone": "08012345678",
  "description": "We build houses and do renovations",
  "image": "https://example.com/logo.jpg"  // Optional
}
```

### GET /businesses
Get all businesses.

### GET /businesses/:id
Get specific business by ID.

### GET /businesses/category/:category
Get businesses by category (e.g., `/businesses/category/Construction`).

### GET /businesses/location/:location
Get businesses by location.

### GET /businesses/user/:userId
Get business by user ID.

### PATCH /businesses/:id
Update business information.

**Request:**
```json
{
  "businessName": "ABC Construction Ltd",
  "phone": "09087654321"
}
```

### DELETE /businesses/:id
Delete a business.

---

## 6. PROGRAMS ENDPOINTS (11)

### POST /programs
Create a new government program (Admin only).

**Request:**
```json
{
  "title": "Youth ICT Training 2026",
  "description": "Free 3-month ICT training for youth",
  "deadline": "2026-04-30",
  "benefits": "Certificate, Laptop, Startup Grant",
  "eligibility": "18-35 years, Ilorin South resident"
}
```

### GET /programs
Get all programs.

### GET /programs/open
Get programs with upcoming deadlines.

### GET /programs/:id
Get specific program by ID.

### PATCH /programs/:id
Update program (Admin only).

### DELETE /programs/:id
Delete program (Admin only).

### POST /programs/:id/apply
Apply for a program.

**Request:**
```json
{
  "userId": 6,
  "message": "I really need this training"  // Optional
}
```

### GET /programs/:id/applications
Get all applications for a program (Admin only).

### GET /programs/applications/user/:userId
Get all program applications by a specific user.

### PATCH /programs/applications/:id/status
Update program application status (Admin only).

**Request:**
```json
{
  "status": "selected"  // Options: "pending", "selected", "rejected"
}
```

### DELETE /programs/applications/:id/withdraw?userId=:userId
Withdraw a program application.

---

## 7. ADMIN ENDPOINTS (2)

### GET /admin/dashboard
Get complete platform statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 150,
      "byRole": {...}
    },
    "jobs": {
      "total": 45,
      "open": 30,
      "closed": 15
    },
    "skills": {
      "total": 120,
      "unique": 25
    }
  }
}
```

### GET /admin/recent-activities
Get recent platform activities.

---

## 📊 Testing Flow

### For Youth Users:
1. Register: `POST /users` (role: "youth")
2. Login: `POST /auth/login` → Save token
3. Add skills: `POST /skills` (add 3-4 skills)
4. Browse jobs: `GET /jobs/open`
5. Apply for jobs: `POST /jobs/:id/apply`
6. Check profile: `GET /users/profile/me`

### For Business Users:
1. Register: `POST /users` (role: "business")
2. Login: `POST /auth/login` → Save token
3. Register business: `POST /businesses`
4. Post jobs: `POST /jobs`
5. View applicants: `GET /jobs/:id/applications`
6. Accept/reject: `PATCH /jobs/applications/:id/status`

### For Admin Users:
1. Register: `POST /users` (role: "admin")
2. Login: `POST /auth/login` → Save token
3. Create programs: `POST /programs`
4. Manage users: `GET /users`, `PATCH /users/:id/activate`
5. View statistics: `GET /admin/dashboard`

---

## ⚠️ Common Error Responses

### 400 Bad Request
```json
{
  "message": ["userId must be a number", "skillName must be a string"],
  "error": "Bad Request",
  "statusCode": 400
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

### 403 Forbidden
```json
{
  "message": "Only businesses can post jobs",
  "error": "Forbidden",
  "statusCode": 403
}
```

### 404 Not Found
```json
{
  "message": "User with ID 99 not found",
  "error": "Not Found",
  "statusCode": 404
}
```

### 409 Conflict
```json
{
  "message": "User with this email already exists",
  "error": "Conflict",
  "statusCode": 409
}
```
```

---

