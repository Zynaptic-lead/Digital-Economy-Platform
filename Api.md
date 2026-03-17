You're right! Let's create proper documentation for the frontend team. The error is happening because of validation. Let me create a comprehensive `API.md` document.

---

# 📚 **API.md - Complete API Documentation**

## **Base URL**
```
http://localhost:8000
```

## **Authentication**
Most endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

# 🔐 **AUTH ENDPOINTS**

## **1. Register User**
**Endpoint:** `POST /users`  
**Auth:** Not required  
**Description:** Create a new user account

### Request Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "08012345678",
  "password": "password123",
  "role": "youth"
}
```
*Role options: "youth", "business", "admin"*

### Success Response (201):
```json
{
  "success": true,
  "message": "Account created successfully. Please login to continue.",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "08012345678",
    "role": "youth",
    "isActive": true,
    "createdAt": "2026-03-17T12:00:52.000Z"
  }
}
```

### Error Response (409):
```json
{
  "message": "User with this email already exists",
  "error": "Conflict",
  "statusCode": 409
}
```

---

## **2. Login**
**Endpoint:** `POST /auth/login`  
**Auth:** Not required  
**Description:** Login and receive JWT token

### Request Body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Success Response (200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "08012345678",
      "role": "youth",
      "isActive": true,
      "createdAt": "2026-03-17T12:00:52.000Z"
    }
  }
}
```

### Error Response (401):
```json
{
  "message": "Invalid email or password",
  "error": "Unauthorized",
  "statusCode": 401
}
```

---

## **3. Get My Profile**
**Endpoint:** `GET /users/profile/me`  
**Auth:** Required (Bearer token)  
**Description:** Get current user's full profile with skills, jobs, applications

### Headers:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Success Response (200) - Youth:
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "08012345678",
      "role": "youth",
      "isActive": true,
      "createdAt": "2026-03-17T12:00:52.000Z"
    },
    "stats": {
      "totalSkills": 2,
      "totalJobsPosted": 0,
      "totalApplications": 3,
      "pendingApplications": 2,
      "acceptedApplications": 1
    },
    "skills": [
      {
        "id": 1,
        "skillName": "Plumber",
        "experienceYears": 3,
        "location": "Ilorin South",
        "portfolioUrl": null,
        "createdAt": "2026-03-17T13:00:00.000Z"
      }
    ],
    "applications": [
      {
        "id": 1,
        "jobId": 5,
        "jobTitle": "Need Plumber",
        "businessName": "ABC Construction",
        "status": "pending",
        "appliedAt": "2026-03-17T15:00:00.000Z"
      }
    ]
  }
}
```

---

# 🛠️ **SKILLS ENDPOINTS**

## **4. Create Skill Profile**
**Endpoint:** `POST /skills`  
**Auth:** Required (Bearer token)  
**Description:** Add a skill to your profile (Youth only)

### Headers:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### Request Body:
```json
{
  "userId": 5,
  "skillName": "Plumber",
  "experienceYears": 3,
  "location": "Ilorin South"
}
```
*Note: All fields are required. userId must be a number.*

### Success Response (201):
```json
{
  "id": 10,
  "userId": 5,
  "skillName": "Plumber",
  "experienceYears": 3,
  "location": "Ilorin South",
  "portfolioUrl": null,
  "createdAt": "2026-03-17T16:30:00.000Z"
}
```

### Common Errors:

**400 Bad Request - Validation Failed:**
```json
{
  "message": [
    "userId must be a number conforming to the specified constraints",
    "skillName must be a string",
    "experienceYears must be a number conforming to the specified constraints",
    "location must be a string"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

**Solution:** Ensure all fields are sent as correct types:
- `userId`: number (not string)
- `skillName`: string
- `experienceYears`: number (not string)
- `location`: string

**404 Not Found:**
```json
{
  "message": "User with ID 99 not found",
  "error": "Not Found",
  "statusCode": 404
}
```

**400 Bad Request - Duplicate:**
```json
{
  "message": "You already have this skill registered",
  "error": "Bad Request",
  "statusCode": 400
}
```

---

## **5. Get All Skills**
**Endpoint:** `GET /skills`  
**Auth:** Required (Bearer token)  
**Description:** Get list of all skill profiles

### Success Response (200):
```json
[
  {
    "id": 1,
    "userId": 5,
    "skillName": "Plumber",
    "experienceYears": 3,
    "location": "Ilorin South",
    "portfolioUrl": null,
    "createdAt": "2026-03-17T13:00:00.000Z",
    "user": {
      "id": 5,
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
]
```

---

## **6. Get Skills by User ID**
**Endpoint:** `GET /skills/user/{userId}`  
**Auth:** Required (Bearer token)  
**Example:** `GET /skills/user/5`

### Success Response (200):
```json
[
  {
    "id": 1,
    "userId": 5,
    "skillName": "Plumber",
    "experienceYears": 3,
    "location": "Ilorin South",
    "createdAt": "2026-03-17T13:00:00.000Z"
  }
]
```

---

## **7. Get Skills by Skill Name**
**Endpoint:** `GET /skills/skill/{skillName}`  
**Auth:** Required (Bearer token)  
**Example:** `GET /skills/skill/Plumber`

### Success Response (200):
```json
[
  {
    "id": 1,
    "userId": 5,
    "skillName": "Plumber",
    "experienceYears": 3,
    "location": "Ilorin South",
    "user": {
      "id": 5,
      "name": "John Doe",
      "phone": "08012345678"
    }
  }
]
```

---

## **8. Update Skill**
**Endpoint:** `PATCH /skills/{id}`  
**Auth:** Required (Bearer token)  
**Example:** `PATCH /skills/1`

### Request Body:
```json
{
  "experienceYears": 4,
  "location": "Ilorin East"
}
```

### Success Response (200):
```json
{
  "id": 1,
  "userId": 5,
  "skillName": "Plumber",
  "experienceYears": 4,
  "location": "Ilorin East",
  "createdAt": "2026-03-17T13:00:00.000Z"
}
```

---

## **9. Delete Skill**
**Endpoint:** `DELETE /skills/{id}`  
**Auth:** Required (Bearer token)  
**Example:** `DELETE /skills/1`

### Success Response (200):
```json
{
  "message": "Skill profile with ID 1 deleted successfully"
}
```

---

# 💼 **JOBS ENDPOINTS**

## **10. Post a Job**
**Endpoint:** `POST /jobs`  
**Auth:** Required (Bearer token)  
**Description:** Create a new job posting (Business only)

### Request Body:
```json
{
  "userId": 2,
  "title": "Need Plumber for Bathroom",
  "description": "Looking for experienced plumber to fix bathroom pipes",
  "skillRequired": "Plumber",
  "location": "Ilorin South",
  "salary": "₦50,000",
  "contactPhone": "08012345678"
}
```

### Success Response (201):
```json
{
  "id": 5,
  "userId": 2,
  "title": "Need Plumber for Bathroom",
  "description": "Looking for experienced plumber to fix bathroom pipes",
  "skillRequired": "Plumber",
  "location": "Ilorin South",
  "salary": "₦50,000",
  "contactPhone": "08012345678",
  "status": "open",
  "createdAt": "2026-03-17T17:00:00.000Z"
}
```

---

## **11. Get All Jobs**
**Endpoint:** `GET /jobs`  
**Auth:** Not required  
**Description:** Get list of all jobs

### Success Response (200):
```json
[
  {
    "id": 5,
    "title": "Need Plumber for Bathroom",
    "description": "Looking for experienced plumber",
    "skillRequired": "Plumber",
    "location": "Ilorin South",
    "salary": "₦50,000",
    "status": "open",
    "createdAt": "2026-03-17T17:00:00.000Z",
    "user": {
      "id": 2,
      "name": "ABC Construction",
      "phone": "08012345678"
    }
  }
]
```

---

## **12. Get Open Jobs**
**Endpoint:** `GET /jobs/open`  
**Auth:** Not required  
**Description:** Get only jobs with status "open"

---

## **13. Get Jobs by Skill**
**Endpoint:** `GET /jobs/skill/{skillName}`  
**Example:** `GET /jobs/skill/Plumber`

---

## **14. Apply for Job**
**Endpoint:** `POST /jobs/{jobId}/apply`  
**Auth:** Required (Bearer token)  
**Description:** Apply for a job (Youth only)  
**Example:** `POST /jobs/5/apply`

### Request Body:
```json
{
  "userId": 1
}
```
*With optional message:*
```json
{
  "userId": 1,
  "message": "I have 5 years of plumbing experience"
}
```

---

## **15. Get Job Applications**
**Endpoint:** `GET /jobs/{jobId}/applications`  
**Auth:** Required (Bearer token)  
**Description:** View applications for your job (Business owner only)

---

## **16. Update Application Status**
**Endpoint:** `PATCH /jobs/applications/{applicationId}/status`  
**Auth:** Required (Bearer token)  
**Description:** Accept or reject applicant

### Request Body:
```json
{
  "status": "accepted"
}
```
*Status options: "pending", "accepted", "rejected"*

---

# 🏢 **BUSINESSES ENDPOINTS**

## **17. Register Business**
**Endpoint:** `POST /businesses`  
**Auth:** Required (Bearer token)  
**Description:** Register a business in the directory

### Request Body:
```json
{
  "userId": 2,
  "businessName": "ABC Construction",
  "category": "Construction",
  "location": "Ilorin South",
  "phone": "08012345678",
  "description": "We build houses and do renovations"
}
```

---

## **18. Get All Businesses**
**Endpoint:** `GET /businesses`  
**Auth:** Not required

---

## **19. Get Business by Category**
**Endpoint:** `GET /businesses/category/{category}`  
**Example:** `GET /businesses/category/Construction`

---

# 📋 **PROGRAMS ENDPOINTS**

## **20. Create Government Program**
**Endpoint:** `POST /programs`  
**Auth:** Required (Admin only)  
**Description:** Create a new government program

### Request Body:
```json
{
  "title": "Youth ICT Training 2026",
  "description": "Free 3-month ICT training for youth",
  "deadline": "2026-04-30",
  "benefits": "Certificate, Laptop, Startup Grant",
  "eligibility": "18-35 years, Ilorin South resident"
}
```

---

## **21. Get All Programs**
**Endpoint:** `GET /programs`  
**Auth:** Not required

---

## **22. Apply for Program**
**Endpoint:** `POST /programs/{programId}/apply`  
**Auth:** Required (Bearer token)  
**Example:** `POST /programs/3/apply`

### Request Body:
```json
{
  "userId": 1
}
```

---

# 📊 **ADMIN ENDPOINTS**

## **23. Get All Users (Admin Only)**
**Endpoint:** `GET /users`  
**Auth:** Required (Admin token)

## **24. Get User Statistics (Admin Only)**
**Endpoint:** `GET /users/statistics`

### Success Response:
```json
{
  "success": true,
  "message": "User statistics retrieved successfully",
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

## **25. Activate/Deactivate User (Admin Only)**
**Endpoint:** `PATCH /users/{id}/activate`  
**Endpoint:** `PATCH /users/{id}/deactivate`

---

# ⚠️ **COMMON ERROR CODES**

| Code | Description | Solution |
|------|-------------|----------|
| 400 | Bad Request | Check request body format and required fields |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | You don't have permission for this action |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists (e.g., duplicate email) |
| 500 | Internal Server | Contact backend team |

---

# 🔑 **HOW FRONTEND SHOULD HANDLE SKILLS CREATION**

## **React Example:**
```javascript
const createSkill = async (userId, skillData) => {
  try {
    // IMPORTANT: Ensure numbers are sent as numbers, not strings
    const response = await fetch('http://localhost:8000/skills', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        userId: Number(userId),        // Convert to number
        skillName: skillData.skillName,
        experienceYears: Number(skillData.experienceYears), // Convert to number
        location: skillData.location
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      // Handle validation errors
      if (response.status === 400 && Array.isArray(data.message)) {
        // Show each validation error to user
        data.message.forEach(error => {
          console.error('Validation error:', error);
        });
      }
      throw new Error(data.message);
    }
    
    return data;
  } catch (error) {
    console.error('Failed to create skill:', error);
  }
};
```

---

This documentation should help the frontend team understand exactly what to send and what to expect!