# Hospital Management System (HMS)

This is a MERN-based Hospital Management System.

## Project Structure

- `client/`: React frontend (Vite)
- `server/`: Node.js + Express backend

## Environment Setup

### Backend (server/)
1. Navigate to `hms/server/`
2. Install dependencies: `npm install`
3. Set up `.env` file with `PORT`, `MONGODB_URI`, and `JWT_SECRET`.
4. Run server: `node server.js`

### Frontend (client/)
1. Navigate to `hms/client/`
2. Install dependencies: `npm install`
3. Run dev server: `npm run dev`

## Dependencies

### Backend
- express
- mongoose
- jsonwebtoken
- bcryptjs
- cors
- dotenv

### Frontend
- axios
- react-router-dom
- @reduxjs/toolkit
- react-redux
