import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Send, MessageCircle } from 'lucide-react'
import { MOOD_MAP, MOODS } from './data'
import { api } from './api'
import { format } from 'date-fns'

export default function Community({ onCommunityPost }) {
    const [posts, setPosts] = useState([])
    const [newPost, setNewPost] = useState('')
    const [postMood, setPostMood] = useState('neutral')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/api/community')
            .then(data => setPosts(data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false))
    }, [])

    const handlePost = async () => {
        const trimmed = newPost.trim()
        if (!trimmed) return
        try {
            const post = await api.post('/api/community', { text: trimmed, mood: postMood })
            setPosts([post, ...posts])
            setNewPost('')
            setPostMood('neutral')
            if (onCommunityPost) onCommunityPost()
        } catch (err) { console.error(err) }
    }

    const toggleHeart = async (postId) => {
        try {
            const result = await api.post(`/api/community/${postId}/heart`)
            setPosts(posts.map(p => p._id === postId ? { ...p, hearts: result.hearts, isHearted: result.isHearted } : p))
        } catch (err) { console.error(err) }
    }

    const formatTime = (ts) => {
        const d = new Date(ts)
        const diff = Date.now() - d
        const mins = Math.floor(diff / 60000)
        if (mins < 1) return 'Just now'
        if (mins < 60) return `${mins}m ago`
        const hrs = Math.floor(mins / 60)
        if (hrs < 24) return `${hrs}h ago`
        const days = Math.floor(hrs / 24)
        if (days < 7) return `${days}d ago`
        return format(d, 'MMM d')
    }

    return (
        <div>
            <div className="section-header">
                <h2>Community Wall</h2>
                <p>Share anonymously · Support each other · You're not alone</p>
            </div>

            {/* New Post */}
            <div className="card" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.04), rgba(59,130,246,0.02))' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <MessageCircle size={16} style={{ color: 'var(--accent-purple)' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Share with the community</span>
                    <span className="badge badge-purple">Anonymous</span>
                </div>
                <textarea className="input-field" rows={3} maxLength={300}
                    placeholder="How are you feeling? Share your thoughts anonymously..."
                    value={newPost} onChange={e => setNewPost(e.target.value)} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {MOODS.slice(0, 5).map(m => (
                            <button key={m.key} onClick={() => setPostMood(m.key)}
                                style={{
                                    background: postMood === m.key ? 'var(--accent-purple-soft)' : 'transparent',
                                    border: `1px solid ${postMood === m.key ? 'var(--accent-purple)' : 'var(--glass-border)'}`,
                                    borderRadius: 8, padding: '4px 8px', cursor: 'pointer', fontSize: '1.1rem', transition: 'all 0.15s',
                                }}>{m.emoji}</button>
                        ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{newPost.length}/300</span>
                        <button className="btn btn-primary btn-sm" onClick={handlePost} disabled={!newPost.trim()}>
                            <Send size={14} /> Share
                        </button>
                    </div>
                </div>
            </div>

            {/* Loading */}
            {loading && <div className="card" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Loading community posts...</div>}

            {/* Posts Feed */}
            <AnimatePresence>
                {posts.map((post, idx) => {
                    const moodInfo = MOOD_MAP[post.mood]
                    return (
                        <motion.div key={post._id || idx}
                            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.04 }}
                            className="card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                                <div style={{
                                    width: 36, height: 36, borderRadius: '50%',
                                    background: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(236,72,153,0.1))',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
                                }}>{moodInfo?.emoji || '😐'}</div>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{post.isUser ? 'You' : (post.authorName || 'Anonymous')}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{formatTime(post.timestamp)}</div>
                                </div>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7, marginBottom: 14 }}>{post.text}</p>
                            <button onClick={() => toggleHeart(post._id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 6,
                                    background: post.isHearted ? 'rgba(236,72,153,0.1)' : 'transparent',
                                    border: `1px solid ${post.isHearted ? 'rgba(236,72,153,0.3)' : 'var(--glass-border)'}`,
                                    borderRadius: 20, padding: '6px 14px', cursor: 'pointer',
                                    color: post.isHearted ? 'var(--accent-pink)' : 'var(--text-muted)',
                                    fontSize: '0.82rem', fontWeight: 600, fontFamily: 'var(--font-sans)', transition: 'all 0.2s',
                                }}>
                                <Heart size={14} fill={post.isHearted ? 'var(--accent-pink)' : 'none'} />
                                <span>{post.hearts}</span>
                            </button>
                        </motion.div>
                    )
                })}
            </AnimatePresence>
        </div>
    )
}
