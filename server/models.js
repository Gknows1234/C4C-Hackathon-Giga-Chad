const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const moodSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mood: { type: String, required: true },
    intensity: { type: Number, default: 5, min: 1, max: 10 },
    tags: [{ type: String }],
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
});

const journalSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    text: { type: String, required: true, maxLength: 500 },
    category: { type: String, default: 'gratitude' },
    timestamp: { type: Date, default: Date.now }
});

const communityPostSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, default: 'Anonymous' },
    text: { type: String, required: true, maxLength: 300 },
    mood: { type: String, default: 'neutral' },
    hearts: { type: Number, default: 0 },
    heartedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    timestamp: { type: Date, default: Date.now }
});

const statsSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    breathSessions: { type: Number, default: 0 },
    connectionsDone: { type: Number, default: 0 },
    communityPosts: { type: Number, default: 0 }
});

module.exports = {
    User: mongoose.model('User', userSchema),
    Mood: mongoose.model('Mood', moodSchema),
    JournalEntry: mongoose.model('JournalEntry', journalSchema),
    CommunityPost: mongoose.model('CommunityPost', communityPostSchema),
    Stats: mongoose.model('Stats', statsSchema),
};
