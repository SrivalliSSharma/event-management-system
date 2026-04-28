const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const path = require('path');
// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Security Middleware
// Disable CSP for now so frontend scripts and styles load without issues
app.use(helmet({ 
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: false 
}));

// Basic Middleware
app.use(cors());
app.use(express.json());

// Rate Limiting for auth
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: { success: false, error: 'Too many requests from this IP, please try again after 15 minutes' }
});

// Set static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/registrations', require('./routes/registrations'));

// Ignore favicon requests to avoid 404s in logs
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Set static folder for the frontend
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));

// Fallback route: Serve index.html for any unknown routes to support SPA/Frontend links
app.use((req, res, next) => {
    // Only serve index.html for non-API routes (browser navigation)
    if (req.path.startsWith('/api/')) {
        return next();
    }
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// Error handler middleware (basic)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, error: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running on port ${PORT}`));
