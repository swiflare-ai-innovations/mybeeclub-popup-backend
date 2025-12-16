const express = require('express');
const router = express.Router();
const Popup = require('../models/Popup');
const cloudinary = require('../config/cloudinary');
const multer = require('multer');
const { authenticateAdmin } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Get all popups
router.get('/', async (req, res) => {
    try {
        console.log('Fetching all popups...');
        const popups = await Popup.find().sort({ createdAt: -1 });
        res.json(popups);
    } catch (error) {
        console.error('Error fetching popups:', error);
        res.status(500).json({ error: 'Server error', details: error.message });
    }
});

// Create new popup (Admin only)
router.post('/', authenticateAdmin, upload.single('image'), async (req, res) => {
    try {
        console.log('Received popup creation request');
        console.log('Request body:', req.body);
        console.log('File received:', req.file ? 'Yes' : 'No');

        const { title, targetPage, actionType, actionValue } = req.body;
        
        // Validation
        if (!title || !targetPage || !actionType || !actionValue) {
            return res.status(400).json({ 
                error: 'All fields are required',
                received: { title, targetPage, actionType, actionValue }
            });
        }

        if (!req.file) {
            return res.status(400).json({ error: 'Image is required' });
        }

        // Validate file type
        if (!req.file.mimetype.startsWith('image/')) {
            return res.status(400).json({ error: 'File must be an image' });
        }

        console.log('Uploading image to Cloudinary...');
        
        // Upload image to Cloudinary with error handling
        let cloudinaryResult;
        try {
            cloudinaryResult = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { 
                        resource_type: 'image',
                        folder: 'popups' // Optional: organize images in folder
                    },
                    (error, result) => {
                        if (error) {
                            console.error('Cloudinary upload error:', error);
                            reject(error);
                        } else {
                            console.log('Cloudinary upload successful:', result.secure_url);
                            resolve(result);
                        }
                    }
                );
                stream.end(req.file.buffer);
            });
        } catch (uploadError) {
            console.error('Cloudinary upload failed:', uploadError);
            return res.status(500).json({ 
                error: 'Image upload failed', 
                details: uploadError.message 
            });
        }

        console.log('Creating popup in database...');
        
        const popup = new Popup({
            title: title.trim(),
            imageUrl: cloudinaryResult.secure_url,
            targetPage: targetPage.trim(),
            actionType: actionType.trim(),
            actionValue: actionValue.trim()
        });

        const savedPopup = await popup.save();
        console.log('Popup created successfully:', savedPopup._id);
        
        res.json(savedPopup);
    } catch (error) {
        console.error('Error creating popup:', error);
        res.status(500).json({ 
            error: 'Server error', 
            details: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// Update popup (Admin only)
router.put('/:id', authenticateAdmin, upload.single('image'), async (req, res) => {
    try {
        const { title, targetPage, actionType, actionValue } = req.body;
        const updateData = { title, targetPage, actionType, actionValue };

        if (req.file) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { resource_type: 'image' },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                stream.end(req.file.buffer);
            });
            updateData.imageUrl = result.secure_url;
        }

        const popup = await Popup.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!popup) {
            return res.status(404).json({ error: 'Popup not found' });
        }

        res.json(popup);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Toggle popup active status (Admin only)
router.patch('/:id/toggle-status', authenticateAdmin, async (req, res) => {
    try {
        const popup = await Popup.findById(req.params.id);
        
        if (!popup) {
            return res.status(404).json({ error: 'Popup not found' });
        }

        // Toggle the isActive status
        popup.isActive = !popup.isActive;
        const updatedPopup = await popup.save();

        res.json({
            message: `Popup ${updatedPopup.isActive ? 'enabled' : 'disabled'} successfully`,
            popup: updatedPopup
        });
    } catch (error) {
        console.error('Error toggling popup status:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete popup (Admin only)
router.delete('/:id', authenticateAdmin,  async (req, res) => {
    try {
        const popup = await Popup.findByIdAndDelete(req.params.id);
        if (!popup) {
            return res.status(404).json({ error: 'Popup not found' });
        }
        res.json({ message: 'Popup deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Get popups by target page
router.get('/targetPage/:pageUrl', async (req, res) => {
    try {
        const { pageUrl } = req.params;
        const popups = await Popup.find({ 
            targetPage: pageUrl,
            isActive: true 
        }).sort({ createdAt: -1 });
        res.json(popups);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Get popups by target page using query parameter
router.get('/targetPage', async (req, res) => {
    try {
        const { page } = req.query;
        
        if (!page) {
            return res.status(400).json({ error: 'Page parameter is required' });
        }
        
        console.log('Looking for popups for page:', page);
        
        const popups = await Popup.find({ 
            targetPage: page,
            isActive: true 
        }).sort({ createdAt: -1 });
        
        console.log('Found popups:', popups.length);
        res.json(popups);
    } catch (error) {
        console.error('Error fetching popups by target page:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;