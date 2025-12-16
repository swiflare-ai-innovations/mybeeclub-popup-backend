const express = require('express');
const connectDB = require('./config/database');
require('dotenv').config();

const app = express();
const PORT = process.env.X_ZOHO_CATALYST_LISTEN_PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/popups', require('./routes/popups'));

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('CORS handled by Catalyst Authorized Domains');
});