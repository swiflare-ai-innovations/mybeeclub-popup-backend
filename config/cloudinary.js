const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Debug: Check what environment variables are loaded
console.log('=== Cloudinary Configuration Check ===');
console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME || 'MISSING');
console.log('API Key:', process.env.CLOUDINARY_API_KEY ? 'SET' : 'MISSING');
console.log('API Secret:', process.env.CLOUDINARY_API_SECRET ? 'SET' : 'MISSING');

// Validate configuration
if (!process.env.CLOUDINARY_CLOUD_NAME || 
    !process.env.CLOUDINARY_API_KEY || 
    !process.env.CLOUDINARY_API_SECRET) {
    throw new Error('❌ Cloudinary environment variables are missing. Please check your .env file');
}

// Configure Cloudinary with enhanced options
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true // Force HTTPS
});

console.log('✅ Cloudinary configured successfully');
console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);

// Test the configuration
cloudinary.api.ping()
    .then(result => {
        console.log('✅ Cloudinary connection test passed');
        console.log('Ping response:', result);
    })
    .catch(error => {
        console.error('❌ Cloudinary connection test failed:');
        console.error('Error:', error.message);
        
        // Provide helpful debugging information
        if (error.message.includes('Invalid credentials')) {
            console.error('\n🔍 TROUBLESHOOTING:');
            console.error('1. Check your Cloudinary dashboard for correct credentials');
            console.error('2. Verify API Key and API Secret are copied correctly');
            console.error('3. Ensure there are no extra spaces in your .env file');
            console.error('4. Make sure your Cloudinary account is active');
        }
    });

module.exports = cloudinary;