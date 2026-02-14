// ============================================================
// MoodBridge Pro — Data Constants (Expanded)
// ============================================================

export const MOODS = [
    { key: 'amazing', emoji: '🤩', label: 'Amazing', value: 7, color: '#f59e0b' },
    { key: 'happy', emoji: '😊', label: 'Happy', value: 6, color: '#22c55e' },
    { key: 'calm', emoji: '😌', label: 'Calm', value: 5, color: '#14b8a6' },
    { key: 'neutral', emoji: '😐', label: 'Neutral', value: 4, color: '#3b82f6' },
    { key: 'anxious', emoji: '😰', label: 'Anxious', value: 3, color: '#a855f7' },
    { key: 'sad', emoji: '😢', label: 'Sad', value: 2, color: '#6366f1' },
    { key: 'angry', emoji: '😠', label: 'Angry', value: 1, color: '#ef4444' },
];

export const MOOD_MAP = Object.fromEntries(MOODS.map(m => [m.key, m]));

export const TAGS = [
    { key: 'work', emoji: '💼', label: 'Work' },
    { key: 'relationships', emoji: '❤️', label: 'Relationships' },
    { key: 'health', emoji: '🏥', label: 'Health' },
    { key: 'self', emoji: '🧘', label: 'Self' },
    { key: 'social', emoji: '👥', label: 'Social' },
    { key: 'other', emoji: '📌', label: 'Other' },
];

export const CONNECTION_PROMPTS = [
    "Send a 'thinking of you' message to someone you haven't talked to in a while.",
    "Call a family member and ask them about their day — really listen.",
    "Write a short thank-you note to someone who helped you recently.",
    "Share a memory with a friend that made you smile.",
    "Ask a coworker how they're really doing — beyond 'fine'.",
    "Send an encouraging voice note to a friend going through a tough time.",
    "Invite someone for a walk, coffee, or virtual hangout this week.",
    "Tell someone specific what you appreciate about them.",
    "Reach out to a mentor or teacher who made a difference in your life.",
    "Share a song, article, or meme with someone because it reminded you of them.",
    "Text three friends a genuine compliment right now.",
    "Plan a surprise — even a small one — for someone you care about.",
    "Ask someone about a hobby or passion of theirs you want to learn more about.",
    "Write down three qualities you love about your closest friend and share it with them.",
    "Reconnect with a neighbor — bring them something small or just say hello.",
    "Start a group chat to plan a future get-together.",
    "Send a 'good morning' text to somebody who might need it.",
    "Share a photo that captures a happy moment you shared with someone.",
    "Leave a kind comment on a friend's social media post.",
    "Cook or order food for someone who's had a long day.",
];

export const AFFIRMATIONS = [
    '"You are worthy of love, connection, and belonging."',
    '"Your feelings are valid, and it\'s okay to feel them."',
    '"You bring something unique and valuable to the world."',
    '"Progress, not perfection, is what matters."',
    '"You deserve rest and compassion — especially from yourself."',
    '"The people in your life are lucky to have you."',
    '"It\'s okay to ask for help — that\'s a sign of strength."',
    '"You are more resilient than you know."',
    '"Today is a new chance to be kind — to yourself and others."',
    '"Your presence makes a difference to those around you."',
    '"Small steps still move you forward."',
    '"You are enough, exactly as you are right now."',
    '"Connection is a superpower — nurture it."',
    '"Gratitude turns what you have into enough."',
    '"Breathing deeply is a gift you can give yourself anytime."',
];

export const BREATHING_TECHNIQUES = [
    { key: '478', name: '4-7-8', desc: 'Relaxation', inhale: 4, hold: 7, exhale: 8, holdAfter: 0 },
    { key: 'box', name: 'Box', desc: 'Focus', inhale: 4, hold: 4, exhale: 4, holdAfter: 4 },
    { key: 'wimhof', name: 'Wim Hof', desc: 'Energy', inhale: 2, hold: 0, exhale: 2, holdAfter: 0 },
    { key: 'simple', name: 'Simple', desc: 'Calm', inhale: 4, hold: 0, exhale: 6, holdAfter: 0 },
];

export const JOURNAL_CATEGORIES = [
    { key: 'gratitude', emoji: '🙏', label: 'Gratitude' },
    { key: 'achievement', emoji: '🏆', label: 'Achievement' },
    { key: 'learning', emoji: '📚', label: 'Learning' },
    { key: 'goal', emoji: '🎯', label: 'Goal' },
];

export const KINDNESS_IDEAS = [
    "Send a 'thinking of you' text to an old friend",
    "Compliment a coworker on something specific",
    "Call a family member you haven't spoken to in a while",
    "Write a thank-you note to someone who helped you",
    "Share a meal with someone who might be eating alone",
    "Hold the door open and smile at a stranger",
    "Leave a positive review for a small business you love",
    "Donate to a cause that matters to you",
];

// ============================================================
// NEW: Achievements System
// ============================================================
export const ACHIEVEMENTS = [
    { id: 'first_mood', emoji: '🎯', title: 'First Step', desc: 'Log your first mood', check: (s) => s.moods >= 1 },
    { id: 'mood_5', emoji: '📊', title: 'Mood Explorer', desc: 'Log 5 moods', check: (s) => s.moods >= 5 },
    { id: 'mood_20', emoji: '📈', title: 'Mood Master', desc: 'Log 20 moods', check: (s) => s.moods >= 20 },
    { id: 'mood_50', emoji: '🏅', title: 'Mood Legend', desc: 'Log 50 moods', check: (s) => s.moods >= 50 },
    { id: 'streak_3', emoji: '🔥', title: 'On Fire', desc: '3-day logging streak', check: (s) => s.streak >= 3 },
    { id: 'streak_7', emoji: '⚡', title: 'Unstoppable', desc: '7-day logging streak', check: (s) => s.streak >= 7 },
    { id: 'streak_30', emoji: '💎', title: 'Diamond Streak', desc: '30-day logging streak', check: (s) => s.streak >= 30 },
    { id: 'first_entry', emoji: '✍️', title: 'Grateful Heart', desc: 'Write your first journal entry', check: (s) => s.entries >= 1 },
    { id: 'entry_10', emoji: '📖', title: 'Author', desc: 'Write 10 journal entries', check: (s) => s.entries >= 10 },
    { id: 'first_breath', emoji: '🌬️', title: 'Deep Breath', desc: 'Complete a breathing session', check: (s) => s.breaths >= 1 },
    { id: 'breath_10', emoji: '🧘', title: 'Zen Master', desc: 'Complete 10 breathing sessions', check: (s) => s.breaths >= 10 },
    { id: 'first_connect', emoji: '💌', title: 'Bridge Builder', desc: 'Complete a connection prompt', check: (s) => s.connections >= 1 },
    { id: 'connect_5', emoji: '🤝', title: 'Connector', desc: 'Complete 5 connection prompts', check: (s) => s.connections >= 5 },
    { id: 'all_features', emoji: '🌟', title: 'Well-Rounded', desc: 'Use mood, journal, breathe, and connect', check: (s) => s.moods >= 1 && s.entries >= 1 && s.breaths >= 1 && s.connections >= 1 },
    { id: 'community_post', emoji: '🌍', title: 'Community Voice', desc: 'Share on the community wall', check: (s) => s.communityPosts >= 1 },
];

// ============================================================
// NEW: Self-Care Activities by Mood
// ============================================================
export const SELF_CARE_ACTIVITIES = {
    anxious: [
        { emoji: '🌬️', title: '4-7-8 Breathing', desc: 'Try the 4-7-8 technique to calm your nervous system', action: 'breathe' },
        { emoji: '🚶', title: 'Take a Walk', desc: 'A 10-minute walk can reduce anxiety by 20%', action: null },
        { emoji: '📝', title: 'Brain Dump', desc: 'Write everything on your mind in your journal', action: 'journal' },
        { emoji: '🎵', title: 'Listen to Music', desc: 'Put on calming music or nature sounds', action: null },
        { emoji: '🧊', title: 'Grounding Exercise', desc: 'Name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste', action: null },
    ],
    sad: [
        { emoji: '💞', title: 'Reach Out', desc: 'Send a message to someone who cares about you', action: 'connect' },
        { emoji: '🙏', title: 'Gratitude Shift', desc: 'Write 3 things you\'re grateful for right now', action: 'journal' },
        { emoji: '☀️', title: 'Get Sunlight', desc: '15 minutes of sunlight boosts serotonin naturally', action: null },
        { emoji: '🎬', title: 'Watch Something Uplifting', desc: 'A funny video or inspiring documentary', action: null },
        { emoji: '🤗', title: 'Self-Compassion', desc: 'Treat yourself like you\'d treat your best friend', action: null },
    ],
    angry: [
        { emoji: '🌬️', title: 'Box Breathing', desc: '4 seconds in, hold, out, hold — repeat 5 times', action: 'breathe' },
        { emoji: '📓', title: 'Write It Out', desc: 'Journal about what triggered this feeling', action: 'journal' },
        { emoji: '🏃', title: 'Physical Activity', desc: 'Channel the energy into exercise or movement', action: null },
        { emoji: '🧊', title: 'Cold Water', desc: 'Splash cold water on your face to activate the dive reflex', action: null },
        { emoji: '⏸️', title: 'Pause & Count', desc: 'Count backwards from 10 before responding to anything', action: null },
    ],
    neutral: [
        { emoji: '🎯', title: 'Set an Intention', desc: 'What\'s one small thing you want to accomplish today?', action: 'journal' },
        { emoji: '💞', title: 'Connect', desc: 'Reach out to someone — it might lift both your spirits', action: 'connect' },
        { emoji: '🧘', title: 'Mindful Moment', desc: 'Take 2 minutes to simply breathe and be present', action: 'breathe' },
        { emoji: '📚', title: 'Learn Something', desc: 'Read an article or watch a video about something new', action: null },
        { emoji: '🎨', title: 'Create', desc: 'Draw, write, build, cook — anything creative', action: null },
    ],
    calm: [
        { emoji: '📝', title: 'Reflect', desc: 'Capture this calm moment in your gratitude journal', action: 'journal' },
        { emoji: '🧘', title: 'Deepen It', desc: 'Try a longer breathing session while you\'re centered', action: 'breathe' },
        { emoji: '📖', title: 'Read', desc: 'Pick up a book you\'ve been meaning to start', action: null },
        { emoji: '🖼️', title: 'Nature', desc: 'Spend time outdoors and soak in the calm', action: null },
        { emoji: '💌', title: 'Spread It', desc: 'Share your calm energy with someone who needs it', action: 'connect' },
    ],
    happy: [
        { emoji: '🙏', title: 'Capture It', desc: 'Write down what made you happy — save this feeling', action: 'journal' },
        { emoji: '💞', title: 'Share the Joy', desc: 'Tell someone what made your day great', action: 'connect' },
        { emoji: '🎵', title: 'Celebrate', desc: 'Play your favorite song and dance', action: null },
        { emoji: '📸', title: 'Document', desc: 'Take a photo or write about this moment', action: null },
        { emoji: '🌟', title: 'Pay It Forward', desc: 'Do something kind for someone else', action: 'connect' },
    ],
    amazing: [
        { emoji: '🙏', title: 'Gratitude Overflow', desc: 'Write a detailed grateful entry about today', action: 'journal' },
        { emoji: '🌍', title: 'Inspire Others', desc: 'Share your positivity on the community wall', action: 'community' },
        { emoji: '💌', title: 'Spread Amazing', desc: 'Call or message someone and share your energy', action: 'connect' },
        { emoji: '🎯', title: 'Dream Big', desc: 'Set an ambitious goal while your energy is high', action: 'journal' },
        { emoji: '💎', title: 'Remember This', desc: 'Write why today was amazing — future you will thank you', action: 'journal' },
    ],
};

// ============================================================
// NEW: Crisis Resources
// ============================================================
export const CRISIS_RESOURCES = [
    { name: 'National Suicide Prevention Lifeline', number: '988', country: 'US', available: '24/7' },
    { name: 'Crisis Text Line', number: 'Text HOME to 741741', country: 'US', available: '24/7' },
    { name: 'SAMHSA Helpline', number: '1-800-662-4357', country: 'US', available: '24/7' },
    { name: 'iCall', number: '9152987821', country: 'India', available: 'Mon-Sat 8AM-10PM' },
    { name: 'Vandrevala Foundation', number: '1860-2662-345', country: 'India', available: '24/7' },
    { name: 'Samaritans', number: '116 123', country: 'UK', available: '24/7' },
    { name: 'Befrienders Worldwide', number: 'befrienders.org', country: 'Global', available: 'Online' },
];

// ============================================================
// NEW: Community Wall Seed Posts
// ============================================================
export const COMMUNITY_SEED_POSTS = [
    { id: 'seed1', text: "Today was really tough, but I made it through. Sending strength to anyone else fighting their battles. 💪", mood: 'anxious', hearts: 24, timestamp: new Date(Date.now() - 3600000 * 2).toISOString() },
    { id: 'seed2', text: "Just finished my 7-day streak of mood logging! Small wins matter. 🔥", mood: 'happy', hearts: 31, timestamp: new Date(Date.now() - 3600000 * 5).toISOString() },
    { id: 'seed3', text: "Called my grandmother today after seeing a connection prompt. She was so happy. These small acts really do matter. ❤️", mood: 'happy', hearts: 47, timestamp: new Date(Date.now() - 3600000 * 8).toISOString() },
    { id: 'seed4', text: "Feeling overwhelmed with work but the breathing exercises really helped me center myself. If you haven't tried the 4-7-8 technique, please do.", mood: 'calm', hearts: 19, timestamp: new Date(Date.now() - 3600000 * 12).toISOString() },
    { id: 'seed5', text: "I'm grateful for this community. Sometimes just knowing you're not alone makes all the difference. 🌟", mood: 'calm', hearts: 56, timestamp: new Date(Date.now() - 3600000 * 18).toISOString() },
    { id: 'seed6', text: "Started journaling a week ago. It's incredible how writing things down changes your perspective.", mood: 'happy', hearts: 22, timestamp: new Date(Date.now() - 3600000 * 24).toISOString() },
    { id: 'seed7', text: "Bad days don't mean a bad life. Tomorrow is a fresh start. 🌅", mood: 'sad', hearts: 38, timestamp: new Date(Date.now() - 3600000 * 30).toISOString() },
    { id: 'seed8', text: "I just did something brave — I texted an old friend I fell out of touch with. They responded with so much warmth. Don't be afraid to reconnect.", mood: 'amazing', hearts: 63, timestamp: new Date(Date.now() - 3600000 * 36).toISOString() },
];

// ============================================================  
// NEW: Navigation Items
// ============================================================
export const NAV_SECTIONS = [
    {
        title: null,
        items: [
            { key: 'dashboard', icon: '📊', label: 'Dashboard' },
        ]
    },
    {
        title: 'Track',
        items: [
            { key: 'mood', icon: '😊', label: 'Mood Tracker' },
            { key: 'insights', icon: '📈', label: 'Mood Insights' },
            { key: 'journal', icon: '📓', label: 'Journal' },
        ]
    },
    {
        title: 'Wellness',
        items: [
            { key: 'breathe', icon: '🌬️', label: 'Breathing Lab' },
            { key: 'selfcare', icon: '🧘', label: 'Self-Care' },
        ]
    },
    {
        title: 'Connect',
        items: [
            { key: 'connect', icon: '💞', label: 'Connect Hub' },
            { key: 'community', icon: '🌍', label: 'Community' },
        ]
    },
    {
        title: null,
        items: [
            { key: 'achievements', icon: '🏆', label: 'Achievements' },
            { key: 'settings', icon: '⚙️', label: 'Settings' },
        ]
    },
];
