# Course Tracker System

Course Tracker is a web app where students record their courses, grades, and semesters, and see their overall GPA. Each student has their own account, and the courses they add can only be seen by them.

It started as our midterm project (a REST API built with Express and MongoDB). For the finals we added:

- **User authentication:** Sign Up and Sign In, with passwords encrypted using **bcryptjs**.
- **JSON Web Token (JWT):** a token (from **jsonwebtoken**) protects every course request.
- **A frontend** built with **React** and **Vite**.

---

## Features

### Accounts and security
| Feature | Description |
|---|---|
| **Sign Up** | Creates an account with first name, last name, email, and password. The email must be valid and not already registered. The password must be at least 8 characters. |
| **Password encryption** | Passwords are hashed with **bcryptjs** (10 salt rounds) before they are saved. The database never stores the real password. |
| **Sign In** | Checks the email and password. On success, the server returns a **JWT access token** that is valid for 1 day. |
| **Protected routes** | Every course request must include the token. Requests without a valid token are rejected with code `401`. |
| **Per-student data** | Each course is saved with the ID of the student who owns it. A student can only see, edit, delete, or archive their own courses. |
| **Secret keys in `.env`** | The database connection string and the JWT secret key are kept in a `.env` file. That file is not uploaded to GitHub. |

### Course management
| Feature | Description |
|---|---|
| **Add a course** | Course code, title, instructor, semester, units, grade (optional), and status (Enrolled, Completed, or Dropped). Course codes are saved in uppercase. |
| **Duplicate check** | A student can't add the same course code twice in the same semester. |
| **View, filter, update, delete** | View all courses, or filter them by semester and/or status. Courses can be edited or deleted. |
| **Archive a semester** | Locks every course in a finished semester. Archived courses can no longer be edited or deleted. |
| **GPA computation** | Computes the overall GPA from **Completed** courses that have a grade (see below). |

### Bonus features
| Feature | Description |
|---|---|
| **Keyword search** | Searches by course code, title, or instructor. Partial words work and capitalization doesn't matter (for example `santos` or `it1`). |
| **Sort courses** | Sorts by grade, units, course code, or title, in ascending or descending order. |
| **React frontend** | Sign Up, Sign In, and Courses pages, with a light/dark theme toggle. |

### How the GPA is computed
Grades are entered as percentages from **60 to 100**. Each grade is converted to the **4.0 scale**, and the GPA is the average weighted by units:

| Grade (%) | 97–100 | 93–96 | 89–92 | 85–88 | 80–84 | 75–79 | 70–74 | 60–69 |
|---|---|---|---|---|---|---|---|---|
| **Points** | 4.0 | 3.5 | 3.0 | 2.5 | 2.0 | 1.5 | 1.0 | 0.0 |

**Example:** IT101 has a grade of 95 (3.5 points, 3 units) and IT102 has 90 (3.0 points, 4 units).
GPA = (3.5 × 3 + 3.0 × 4) ÷ 7 = 22.5 ÷ 7 = **3.21**

---

## How it works

```
 React frontend (Vite, port 5173)
        |  requests to /api/... (with the JWT token)
        v
 Express backend (port 4500)
   routes  ->  auth.verify (checks the token)  ->  controllers
        |
        v
 MongoDB Atlas (database: COURSE_TRACKER, collections: users, courses)
```

1. **Sign Up:** the backend hashes the password with bcryptjs and saves the user.
2. **Sign In:** the backend compares the password with the saved hash. If they match, it signs a JWT that contains the user's ID and email.
3. The frontend stores the token. It sends it with every request in the header `Authorization: Bearer <token>`.
4. The `auth.verify` middleware checks the token. If it's valid, the controller only reads or changes the courses that belong to that user.

The backend follows the structure we learned in class: **models** (Mongoose schemas), **controllers** (the logic), and **routes** (the endpoints). Each response has the form `{ code, message, data }`. The HTTP status is always `200`, so the actual result is the `code` inside the response.

---

## Tech stack

| Part | Tools |
|---|---|
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Authentication | bcryptjs, jsonwebtoken, dotenv |
| Frontend | React, Vite, React Router, CSS, ESLint |
| API testing | Postman |

---

## Project structure

```
final-coursetracker-system/
├── backend/
│   ├── controllers/
│   │   ├── courseControllers.js   # course logic, GPA, search, sort, archive
│   │   └── userControllers.js     # sign up, sign in, profile
│   ├── models/
│   │   ├── course.js              # Course schema (owned by a user)
│   │   └── user.js                # User schema (hashed password)
│   ├── routes/
│   │   ├── courseRoutes.js        # /api/courses (token required)
│   │   └── userRoutes.js          # /api/users
│   ├── auth.js                    # creates and verifies the JWT
│   ├── app.js                     # Express server, MongoDB connection
│   └── .env.example               # template for the private .env file
├── frontend/
│   ├── src/
│   │   ├── pages/                 # SignUp, SignIn, Courses
│   │   ├── components/            # Alert, Dialog, PasswordInput, ThemeToggle, ...
│   │   ├── api.js                 # sends requests with the token
│   │   ├── App.jsx                # page routes and protected route
│   │   ├── index.css              # CSS reset and design tokens
│   │   └── App.css                # page styles
│   └── vite.config.js             # forwards /api to the backend
└── course-tracker.postman_collection.json   # Postman collection with tests
```

---

## How to run

### Requirements
- **Node.js 20.19 or newer**
- A **MongoDB connection string**: MongoDB Atlas, or a local MongoDB server.

### 1. Clone the repository
```bash
git clone https://github.com/ninogabrielgomez/final-coursetracker-system.git
cd final-coursetracker-system
```

### 2. Create the `.env` file
In the `backend` folder, make a copy of `.env.example`, rename it to `.env`, and fill in the values:
```
MONGODB_URI=mongodb+srv://<username>:<db_password>@<cluster>/COURSE_TRACKER?retryWrites=true&w=majority
JWT_SECRET=<your-secret-key>
```
To use a local MongoDB server instead, set `MONGODB_URI=mongodb://localhost:27017/COURSE_TRACKER`.

### 3. Start the backend (terminal 1)
```bash
cd backend
npm install
npx nodemon app.js
```
Wait for: `You are now connected to MongoDB Compass.` The API runs at `http://localhost:4500`.

### 4. Start the frontend (terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. Create an account on the Sign Up page, then sign in.

> `npm install` is only needed the first time. The `node_modules` folders are not included in the repository.

---

## API endpoints

Base URL: `http://localhost:4500`

### Users: `/api/users`
| Method | Endpoint | Token | Description |
|---|---|---|---|
| POST | `/register` | No | Sign up |
| POST | `/login` | No | Sign in; returns `accessToken` |
| GET | `/details` | Yes | Profile of the signed-in user (without the password) |

### Courses: `/api/courses` (token required for all)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Add a course |
| GET | `/` | Get all courses (optional `?semester=` and `?status=`) |
| GET | `/:id` | Get one course |
| PUT / PATCH | `/:id` | Update a course |
| DELETE | `/:id` | Delete a course |
| POST | `/archive-semester` | Archive a semester (`{ "semester": "1st Semester - 2025" }`) |
| GET | `/gpa` | Overall GPA and total units earned |
| GET | `/search?keyword=` | Keyword search |
| GET | `/sort?by=&order=` | Sort (`by`: grade, units, courseCode, title; `order`: asc, desc) |

**Example: add a course**
```json
{
    "courseCode": "IT101",
    "title": "Intro to Computing",
    "instructor": "Prof. Santos",
    "semester": "1st Semester - 2025",
    "units": 3,
    "grade": 95,
    "status": "Completed"
}
```

---

## Testing with Postman

The file `course-tracker.postman_collection.json` is a ready-made Postman collection with **59 requests** in 11 folders. Every request has tests that check the response, so you can see each feature pass.

1. Start the backend (`cd backend`, then `npx nodemon app.js`).
2. In Postman, click **Import** and select `course-tracker.postman_collection.json`.
3. Right-click the **COURSE TRACKER** collection, choose **Run collection**, then click **Run COURSE TRACKER**.

The run covers sign up, sign in, and the token, every course feature, the GPA, both bonus features, validation errors, archiving, and a second student who can't see the first student's courses.

- **No manual setup needed:** the Sign In request saves the JWT in the `{{token}}` variable automatically, and every course request sends it as a Bearer token. The IDs of new courses are saved automatically too.
- **Can be run again:** each run creates a new student email, so you don't need to clear the database first.
- **Single requests work too:** you can send any request one at a time, as long as you go in order from the top.
