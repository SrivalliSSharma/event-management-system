# Event Management System

A full-stack Event Management System utilizing a resilient Express/MongoDB backend and a sleek, modern Vanilla JS frontend featuring glassmorphism design. Built with AI-based content recommendation engines, deep security controls (XSS, NoSQL-Injection protection, Rate Limiting), and robust authentication flows.

## Prerequisites
- Node.js (v14 or higher)
- MongoDB installed and running locally on port `27017`

## How to Run Locally

### 1. Start the Database
Ensure your local MongoDB instance is running. (If you use MongoDB Compass, simply connect to `mongodb://127.0.0.1:27017` to verify, or let the backend connect to it automatically).

### 2. Start the Backend Server
Open a terminal, navigate to the `backend` folder, install dependencies, and run the server.

```bash
cd backend
npm install
node server.js
```
The console will display `Server running on port 5000` and `MongoDB Connected`.

### 3. Start the Frontend
Because modern browsers strict-block local `file:///` protocols when doing API fetch calls, you should quickly serve the frontend folder using a simple localized HTTP server.

Open a **new, separate terminal** tab at the root of the project to run:
```bash
npx serve frontend -p 3000
```
*(If prompted to install `serve`, press `y`)*.

### 4. Open the App!
Navigate your browser to `http://localhost:3000`. You can now browse events, register, and see the interactive AI recommendations live on your dashboard!
