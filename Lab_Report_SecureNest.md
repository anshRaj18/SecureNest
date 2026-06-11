# Lab Report: LockCraft Password Manager

## 1. Project Title

LockCraft — Secure Password Manager

## 2. Course / Lab

Web Application Development / Security and Networking Lab

## 3. Student Name

[Your Name]

## 4. Date

April 15, 2026

## 5. Abstract

LockCraft is a full-stack password management application designed to help users securely store, retrieve, update, and delete account credentials. It combines a React frontend with a Node.js and Express backend, using MongoDB for persistent storage. The application implements strong security principles including JWT authentication, AES-256 encryption of stored passwords, and hashed user credentials.

## 6. Objectives

- Build a secure password manager web application.
- Implement user registration and login flows using JWT authentication.
- Encrypt password records before storing them in the database.
- Provide CRUD operations for password entries with a responsive React UI.
- Add features such as password strength feedback, secure copy-to-clipboard, and search.

## 7. Technologies Used

### Frontend
- React
- React Router DOM
- Tailwind CSS
- React Toastify
- UUID
- Vite

### Backend
- Node.js
- Express
- MongoDB with Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- Crypto (Node built-in)
- CORS
- dotenv

## 8. System Architecture

The application follows a client-server architecture:

- **Frontend**: React app served locally by Vite. It manages authentication state, form inputs, and password list display.
- **Backend**: Express API server exposes authentication and password management endpoints.
- **Database**: MongoDB stores users and encrypted password entries.
- **Security**: The backend hashes user account passwords and encrypts stored password details before saving to the database.

## 9. Functional Description

### Frontend Features
- Sign In / Register form
- Password dashboard
- Password search
- Add custom additional fields for each password record
- Edit existing password entries
- Delete password entries
- Strong password meter
- Copy fields to clipboard
- Responsive UI with modern styling

### Backend Features
- User registration with secure password hashing
- Login endpoint generating JWT tokens
- Protected routes using Bearer token authentication
- CRUD operations for password records
- Encryption and decryption of password fields on save and load

## 10. Detailed Implementation

### 10.1 Frontend

The frontend uses React and context-based authentication.

- `src/context/AuthContext.jsx` manages token storage in `localStorage`, and automatically fetches the current user from `/auth/me` after login.
- `src/components/AuthPage.jsx` provides both login and register modes with form validation, notifications, and submit handling.
- `src/components/Manager.jsx` loads password records from the backend using the stored JWT token and provides the main password vault UI.
- `src/components/PasswordTable.jsx` renders stored passwords in an expandable menu, with copy and visibility controls for each field.
- `src/components/StrengthMeter.jsx` evaluates password strength and displays a visual progress bar.
- `src/config.js` defines the API base URL, defaulting to `http://localhost:5000` when env vars are missing.

### 10.2 Backend

The backend server is implemented in `backend/server.js`.

- User model includes `name`, `email`, and `passwordHash`.
- Password model includes encrypted `site`, `username`, `password`, and additional fields.
- Password encryption uses AES-256-CBC with a 32-byte key read from `ENCRYPTION_KEY`.
- User passwords are hashed using `crypto.scryptSync` and stored as `salt:hash`.
- Authenticated requests require a `Bearer <token>` header.
- JWT tokens are signed with `JWT_SECRET` and valid for 7 days.



### 10.3 Security Mechanisms

- **Password hashing**: User passwords are hashed before storage using a salt and `scryptSync`.
- **Encrypted storage**: Sensitive fields are encrypted with AES-256-CBC and an initialization vector.
- **Authorization middleware**: Protected routes validate JWT tokens and reject unauthorized requests.
- **CORS policy**: The backend allows requests only from trusted frontend origins.

## 11. API Endpoints

### Authentication
- `POST /auth/register` — Register a new user.
- `POST /auth/login` — Login and receive a JWT token.
- `GET /auth/me` — Get current authenticated user details.

### Password Management
- `GET /` — Fetch all passwords for the authenticated user.
- `POST /` — Create a new password record.
- `PUT /` — Update an existing password record.
- `DELETE /` — Delete a password record.

## 12. Setup and Installation

### Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with the following values:
   ```env
   MONGO_URI=your_mongo_connection_string
   JWT_SECRET=your_jwt_secret
   ENCRYPTION_KEY=64_hex_character_key
   PORT=5000
   ```
4. Run the backend server:
   ```bash
   node server.js
   ```

### Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file if needed (optional):
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```
4. Run the frontend:
   ```bash
   npm run dev
   ```
5. Open the app at `http://localhost:5173`.

## 13. Testing and Results

### Manual Test Cases
- Register a new user and verify successful signup.
- Log in with valid credentials.
- Create a new password record with site, username, password, and optional extra fields.
- Search records using site name, username, or additional field values.
- Edit an existing password record and confirm the changes persist.
- Delete a password record and verify it is removed.
- Confirm that password fields are masked and can be copied securely.
- Verify that password strength feedback updates correctly.

### Expected Behavior
- The user can only access password records after successful login.
- Encrypted password values are decrypted only on retrieval.
- Invalid JWT tokens are rejected with HTTP 401.
- UI displays clear toast notifications for success and errors.

## 14. Challenges and Future Improvements

### Challenges
- Ensuring secure management of encryption keys and JWT secrets.
- Handling encrypted additional fields with both sensitive and non-sensitive values.
- Keeping the password form and editing workflow intuitive.

### Future Improvements
- Add password generation directly inside the main vault page.
- Add multi-factor authentication (MFA).
- Improve search performance with backend-based search.
- Add pagination for large password collections.
- Add unit and integration tests for frontend and backend.

## 15. Conclusion

LockCraft is a secure, full-stack password manager demonstrating important lab concepts in web security and modern JavaScript development. It uses encrypted storage, JWT authentication, and a responsive React UI to manage password data safely.

## 16. References
- React: https://reactjs.org/
- Express: https://expressjs.com/
- MongoDB / Mongoose: https://mongoosejs.com/
- JSON Web Tokens: https://jwt.io/
- AES Encryption: https://en.wikipedia.org/wiki/Advanced_Encryption_Standard
