const authenticateAdmin = (req, res, next) => {
    // Get credentials from headers
    const username = req.headers['username'];
    const password = req.headers['password'];
    
    console.log('Auth attempt:', { username, passwordExists: !!password });
    
    // Simple authentication - in production, use proper session management or JWT
    if (username === 'admin' && password === 'admin123') {
        console.log('Authentication successful');
        next();
    } else {
        console.log('Authentication failed');
        res.status(401).json({ 
            error: 'Unauthorized access',
            message: 'Invalid admin credentials'
        });
    }
};

module.exports = { authenticateAdmin };