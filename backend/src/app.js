const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv'); // Added dotenv import just in case, though usually loaded in server.js
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json()); // Body parser
app.use(express.urlencoded({ extended: false })); // URL encoded parser
app.use(cors()); // Enable CORS
app.use(morgan('dev')); // Logging

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// Root route
app.get('/', (req, res) => {
    res.send('API is running...');
});

module.exports = app;
