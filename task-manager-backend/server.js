const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware

app.use(cors({
    origin: '*', // Allows requests from any frontend (like your Vercel app)
    credentials: true
}));

app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch((err) => console.error('❌ MongoDB connection error:', err));

// Import and use routes
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks'); // <-- ADDED: Imports the task routes

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes); // <-- ADDED: Tells the app to use the task routes

// Basic Test Route
app.get('/', (req, res) => {
    res.send('Task Manager API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});