require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('./middleware');
const { User, Mood, JournalEntry, CommunityPost, Stats } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'moodbridge_secret_2024';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/moodbridge';

app.use(cors());
app.use(express.json());

// ── MongoDB Connection ──────────────────────────────────────
mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ MongoDB connected'))
    .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1); });

// ── AUTH ─────────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
        if (password.length < 6) return res.status(400).json({ error: 'Password min 6 chars' });
        if (await User.findOne({ email: email.toLowerCase() }))
            return res.status(400).json({ error: 'Email already registered' });
        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email: email.toLowerCase(), password: hash });
        await Stats.create({ userId: user._id });
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '30d' });
        res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'All fields required' });
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user || !(await bcrypt.compare(password, user.password)))
            return res.status(400).json({ error: 'Invalid credentials' });
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '30d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/auth/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/auth/name', auth, async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: 'Name required' });
        await User.findByIdAndUpdate(req.userId, { name: name.trim() });
        res.json({ name: name.trim() });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── MOODS ────────────────────────────────────────────────────
app.get('/api/moods', auth, async (req, res) => {
    try {
        const moods = await Mood.find({ userId: req.userId }).sort({ timestamp: 1 });
        res.json(moods);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/moods', auth, async (req, res) => {
    try {
        const { mood, intensity, tags, note } = req.body;
        if (!mood) return res.status(400).json({ error: 'Mood required' });
        const entry = await Mood.create({ userId: req.userId, mood, intensity, tags, note });
        res.status(201).json(entry);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/moods/:id', auth, async (req, res) => {
    try {
        await Mood.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        res.json({ ok: true });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── JOURNAL ──────────────────────────────────────────────────
app.get('/api/journal', auth, async (req, res) => {
    try {
        const entries = await JournalEntry.find({ userId: req.userId }).sort({ timestamp: 1 });
        res.json(entries);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/journal', auth, async (req, res) => {
    try {
        const { text, category } = req.body;
        if (!text) return res.status(400).json({ error: 'Text required' });
        const entry = await JournalEntry.create({ userId: req.userId, text, category });
        res.status(201).json(entry);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/journal/:id', auth, async (req, res) => {
    try {
        await JournalEntry.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        res.json({ ok: true });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── COMMUNITY ────────────────────────────────────────────────
app.get('/api/community', auth, async (req, res) => {
    try {
        const posts = await CommunityPost.find().sort({ timestamp: -1 }).limit(50);
        res.json(posts.map(p => ({
            ...p.toObject(),
            isHearted: p.heartedBy.map(String).includes(req.userId),
            isUser: p.userId.toString() === req.userId,
        })));
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/community', auth, async (req, res) => {
    try {
        const { text, mood } = req.body;
        if (!text) return res.status(400).json({ error: 'Text required' });
        const user = await User.findById(req.userId);
        const post = await CommunityPost.create({
            userId: req.userId, authorName: user?.name || 'Anonymous', text, mood,
        });
        await Stats.findOneAndUpdate({ userId: req.userId }, { $inc: { communityPosts: 1 } }, { upsert: true });
        res.status(201).json({ ...post.toObject(), isHearted: false, isUser: true });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/community/:id/heart', auth, async (req, res) => {
    try {
        const post = await CommunityPost.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Not found' });
        const idx = post.heartedBy.map(String).indexOf(req.userId);
        if (idx > -1) { post.heartedBy.splice(idx, 1); post.hearts = Math.max(0, post.hearts - 1); }
        else { post.heartedBy.push(req.userId); post.hearts += 1; }
        await post.save();
        res.json({ hearts: post.hearts, isHearted: post.heartedBy.map(String).includes(req.userId) });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── STATS ────────────────────────────────────────────────────
app.get('/api/stats', auth, async (req, res) => {
    try {
        let s = await Stats.findOne({ userId: req.userId });
        if (!s) s = await Stats.create({ userId: req.userId });
        res.json(s);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/stats/breath', auth, async (req, res) => {
    try {
        const s = await Stats.findOneAndUpdate({ userId: req.userId }, { $inc: { breathSessions: 1 } }, { new: true, upsert: true });
        res.json(s);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/stats/connection', auth, async (req, res) => {
    try {
        const s = await Stats.findOneAndUpdate({ userId: req.userId }, { $inc: { connectionsDone: 1 } }, { new: true, upsert: true });
        res.json(s);
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── DATA EXPORT ──────────────────────────────────────────────
app.get('/api/export', auth, async (req, res) => {
    try {
        const [user, moods, entries, stats] = await Promise.all([
            User.findById(req.userId).select('-password'),
            Mood.find({ userId: req.userId }).sort({ timestamp: 1 }),
            JournalEntry.find({ userId: req.userId }).sort({ timestamp: 1 }),
            Stats.findOne({ userId: req.userId }),
        ]);
        res.json({ exportDate: new Date().toISOString(), app: 'MoodBridge Pro', user: user?.name, moods, entries, stats });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── SEED COMMUNITY ──────────────────────────────────────────
async function seedCommunity() {
    if ((await CommunityPost.countDocuments()) > 0) return;
    let sys = await User.findOne({ email: 'system@moodbridge.app' });
    if (!sys) {
        const hash = await bcrypt.hash('systempass', 10);
        sys = await User.create({ name: 'MoodBridge', email: 'system@moodbridge.app', password: hash });
        await Stats.create({ userId: sys._id });
    }
    const seeds = [
        { text: "Today was tough, but I made it through. Sending strength to everyone. 💪", mood: 'anxious', hearts: 24 },
        { text: "7-day mood logging streak! Small wins matter. 🔥", mood: 'happy', hearts: 31 },
        { text: "Called my grandmother after a connection prompt. She was so happy. ❤️", mood: 'happy', hearts: 47 },
        { text: "Breathing exercises really helped me center myself today.", mood: 'calm', hearts: 19 },
        { text: "Grateful for this community. You're not alone. 🌟", mood: 'calm', hearts: 56 },
        { text: "Bad days don't mean a bad life. Tomorrow is a fresh start. 🌅", mood: 'sad', hearts: 38 },
        { text: "I texted an old friend — they responded with so much warmth. Don't be afraid to reconnect.", mood: 'amazing', hearts: 63 },
    ];
    for (const s of seeds) {
        await CommunityPost.create({ userId: sys._id, authorName: 'Anonymous', ...s, timestamp: new Date(Date.now() - Math.random() * 259200000) });
    }
    console.log('📝 Seeded community posts');
}

// ── DEMO ACCOUNT ─────────────────────────────────────────────
app.post('/api/demo', async (req, res) => {
    try {
        const demoEmail = `demo_${Date.now()}@moodbridge.app`;
        const hash = await bcrypt.hash('demo123', 10);
        const user = await User.create({ name: 'Demo User', email: demoEmail, password: hash });

        // 30 days of mood data
        const moodTypes = ['happy', 'calm', 'anxious', 'sad', 'angry', 'amazing', 'neutral'];
        const tagOptions = ['work', 'family', 'health', 'social', 'weather', 'sleep'];
        const notes = [
            'Had a productive day at work!', 'Feeling grateful for my friends',
            'Struggled with anxiety but managed it', 'Great workout this morning',
            'Peaceful evening with family', 'Challenging day but I pushed through',
            'Meditation really helped today', 'Excited about the weekend plans',
        ];
        for (let i = 29; i >= 0; i--) {
            const count = i < 3 ? 2 : 1; // more entries for recent days
            for (let j = 0; j < count; j++) {
                const mood = moodTypes[Math.floor(Math.random() * moodTypes.length)];
                const ts = new Date(Date.now() - i * 86400000 + j * 3600000 * 6);
                await Mood.create({
                    userId: user._id, mood,
                    intensity: Math.floor(Math.random() * 5) + 4,
                    tags: tagOptions.sort(() => 0.5 - Math.random()).slice(0, 2),
                    note: Math.random() > 0.5 ? notes[Math.floor(Math.random() * notes.length)] : '',
                    timestamp: ts,
                });
            }
        }

        // Journal entries
        const journals = [
            { text: 'Grateful for the sunshine today. Small things matter.', category: 'gratitude' },
            { text: 'Learned a new React pattern — feeling accomplished!', category: 'growth' },
            { text: 'Spent quality time with family. These moments are precious.', category: 'gratitude' },
            { text: 'Overcame my fear of public speaking at work today.', category: 'growth' },
            { text: 'Beautiful sunset on my evening walk. Nature heals.', category: 'gratitude' },
            { text: 'Had a meaningful conversation with an old friend.', category: 'connection' },
            { text: 'Read 50 pages of a new book. Knowledge is power.', category: 'growth' },
            { text: 'Helped a stranger today. Kindness is contagious.', category: 'kindness' },
        ];
        for (let i = 0; i < journals.length; i++) {
            await JournalEntry.create({
                userId: user._id, ...journals[i],
                timestamp: new Date(Date.now() - (journals.length - i) * 86400000 * 2),
            });
        }

        // Stats
        await Stats.create({ userId: user._id, breathSessions: 12, connectionsDone: 7, communityPosts: 3 });

        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '30d' });
        res.status(201).json({ token, user: { id: user._id, name: user.name, email: demoEmail } });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to create demo' }); }
});

app.listen(PORT, () => { console.log(`🚀 MoodBridge API on port ${PORT}`); seedCommunity(); });
