# SkillBridge
Student to Student Skill Exchange Platform created using MERN Stack

# SkillBridge – Learn Together. Grow Together.

SkillBridge is a student-to-student skill exchange platform built using the MERN stack. It enables students to share their skills, discover other learners, find mutual learning opportunities, and connect through structured skill exchange requests.

## Project Overview

Students often possess valuable skills but lack an easy way to find peers who can help them learn something new. SkillBridge addresses this by creating a platform where students can both teach and learn from one another.

## Key Features

- **Student Authentication:** Registration and login with password hashing and JWT authentication.
- **Password Recovery:** Email-based password reset with secure, time-limited reset links.
- **Student Profiles:** Add and update personal information, college, department, bio, skills offered, and skills wanted.
- **Discover Students:** Browse and search for other registered students.
- **Skill Matching:** Identify students whose offered skills match your learning interests.
- **Exchange Requests:** Send, receive, accept, and reject learning exchange requests.
- **Dashboard:** View profile information, skills, connections, request statistics, and recent activity.
- **Protected Routes:** Restrict access to authenticated student pages.

## Application Screenshots
### 1. Login Page
![SkillBridge Login](docs/screenshots/LoginPage.png) 

### 2. Create Account Page
![SkillBridge CreateAccount](docs/screenshots/createACC.png)

### 3. Forget Password Page1
![SkillBridge CreateAccount](docs/screenshots/forgotPass1.png)

### 4. Forget Password Page2
![SkillBridge CreateAccount](docs/screenshots/forgotPass2.png)

### 5. Forget Password Page3
![SkillBridge CreateAccount](docs/screenshots/ForgotPass3.png)

### 6. Dashboard
![SkillBridge CreateAccount](docs/screenshots/dashboard.png)

### 7. Dashboard
![SkillBridge CreateAccount](docs/screenshots/dashboard2.png)

### 8. My Profile Page1
![SkillBridge CreateAccount](docs/screenshots/myProfile1.png)

### 9. My Profile Page2
![SkillBridge CreateAccount](docs/screenshots/myProfile2.png)

### 10. Discover Students Page
![SkillBridge CreateAccount](docs/screenshots/discoverPage.png)

### 11. MY Matches Page
![SkillBridge CreateAccount](docs/screenshots/mymatches.png)

### 12. My Request Page
![SkillBridge CreateAccount](docs/screenshots/myRequests.png)


## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Email Service | Nodemailer, Resend SMTP |
| API Communication | Axios |
| Routing | React Router DOM |
| Icons | Lucide React |
| Version Control | Git, GitHub |
| AI Development Support | Code0 VS Code Extension |

## Project Architecture

The application follows a frontend-backend architecture.

```text
SkillBridge/
│
├── backend/
│   ├── config/
│   │   └── mailer.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

### Application Flow

1. React provides the user interface.
2. Axios sends requests to the Express backend.
3. Express routes direct requests to the appropriate controllers.
4. JWT middleware protects authenticated endpoints.
5. Mongoose communicates with MongoDB Atlas.
6. Nodemailer communicates with Resend for password recovery emails.

## Database Design

### Users Collection

Stores student account and profile information.

- Name
- Email
- Hashed password
- College
- Department
- Bio
- Skills offered
- Skills wanted
- Password reset token and expiry

### ExchangeRequests Collection

Stores student-to-student learning exchange requests.

- Sender
- Receiver
- Offered skill
- Requested skill
- Message
- Request status

Request statuses include Pending, Accepted, and Rejected.

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Resend account for email functionality
- Git

### 1. Clone the repository

```bash
git clone https://github.com/diyapillai693-art/SkillBridge.git
cd SkillBridge
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=onboarding@resend.dev
FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your own credentials. Never commit your actual `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

`http://localhost:5173`

### 4. Build the frontend

```bash
npm run build
```

## Security and Validation

- Passwords are hashed using bcryptjs.
- JWT authentication protects private API routes.
- Password reset tokens are stored as SHA-256 hashes.
- Password reset links expire after 15 minutes.
- Sensitive environment variables are excluded using `.gitignore`.
- Request validation and error handling are implemented in the backend.

## Testing

The application has been manually tested for:

- Student registration and duplicate email validation.
- Successful and unsuccessful login.
- JWT-protected routes.
- Profile creation and updates.
- Student discovery and skill matching.
- Exchange request creation and status management.
- Forgot password email delivery.
- Password reset and subsequent login.
- Frontend production build.
- Backend and frontend dependency audits.

## Future Enhancements

- Real-time student messaging.
- Email notifications for exchange request updates.
- Improved skill recommendation algorithms.
- Profile image uploads.
- Deployment to cloud hosting platforms.

## AI-Assisted Development and Code0

AI-assisted development was used as a support mechanism during project development.



## Project Repository

GitHub: https://github.com/diyapillai693-art/SkillBridge

---

**SkillBridge – Learn Together. Grow Together.**