const mongoose = require('mongoose');

const popupSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    targetPage: {
        type: String,
        required: true,
        enum: [
            'https://myarisenshine.com/online-phonics-reading-new.html',
            'https://myarisenshine.com/kids-online-hand-writing.html',
            'https://myarisenshine.com/kids-online-spoken-english.html',
            'https://myarisenshine.com/mbcprime.html'
        ]
    },
    actionType: {
        type: String,
        required: true,
        enum: ['navigate', 'scroll']
    },
    actionValue: {
        type: String,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Popup', popupSchema);