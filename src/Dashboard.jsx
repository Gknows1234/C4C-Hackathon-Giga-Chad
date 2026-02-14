import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Heart, Wind, Zap, Award, ArrowRight, Sparkles } from 'lucide-react'
import { MOOD_MAP, AFFIRMATIONS } from './data'
import { format, subDays, startOfDay } from 'date-fns'

const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
        opacity: 1, y: 0,
        transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' }
    }),
}

export default function Dashboard({ userName, moods, entries, breathSessions, connectionsDone, onNavigate }) {
    const greeting = useMemo(() => {
        const h = new Date().getHours()
        if (h < 12) return `Good Morning, ${userName}! ☀️`
        if (h < 17) return `Good Afternoon, ${userName}! 🌤️`
        if (h < 21) return `Good Evening, ${userName}! 🌅`
        return `Good Night, ${userName}! 🌙`
    }, [userName])

    const dateStr = new Date().toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    })

    const todayMood = useMemo(() => {
        const todayStr = new Date().toDateString()
        for (let i = moods.length - 1; i >= 0; i--) {
            if (new Date(moods[i].timestamp).toDateString() === todayStr) return moods[i]
        }
        return null
    }, [moods])

    const streak = useMemo(() => {
        if (moods.length === 0) return 0
        const dates = [...new Set(moods.map(m => new Date(m.timestamp).toDateString()))]
        dates.sort((a, b) => new Date(b) - new Date(a))
        let count = 0
        const check = new Date()
        check.setHours(0, 0, 0, 0)
        if (dates[0] !== check.toDateString()) check.setDate(check.getDate() - 1)
        for (const d of dates) {
            if (d === check.toDateString()) { count++; check.setDate(check.getDate() - 1) }
            else break
        }
        return count
    }, [moods])

    const wellnessScore = useMemo(() => {
        let score = 0
        if (moods.length > 0) score += Math.min(30, moods.length * 3)
        if (entries.length > 0) score += Math.min(25, entries.length * 5)
        if (breathSessions > 0) score += Math.min(25, breathSessions * 5)
        if (connectionsDone > 0) score += Math.min(20, connectionsDone * 5)
        return Math.min(100, score)
    }, [moods, entries, breathSessions, connectionsDone])

    const affirmation = useMemo(() => {
        const idx = Math.floor(Math.random() * AFFIRMATIONS.length)
        return AFFIRMATIONS[idx]
    }, [])

    // Mini heatmap — last 14 days
    const heatmapDays = useMemo(() => {
        const days = []
        for (let i = 13; i >= 0; i--) {
            const d = startOfDay(subDays(new Date(), i))
            const dayStr = d.toDateString()
            const dayMoods = moods.filter(m => new Date(m.timestamp).toDateString() === dayStr)
            const avg = dayMoods.length > 0 ? dayMoods.reduce((s, m) => s + (MOOD_MAP[m.mood]?.value || 4), 0) / dayMoods.length : null
            days.push({ date: d, avg })
        }
        return days
    }, [moods])

    const getHeatColor = (val) => {
        if (val === null) return 'rgba(255,255,255,0.03)'
        if (val >= 6) return '#22c55e'
        if (val >= 5) return '#14b8a6'
        if (val >= 4) return '#3b82f6'
        if (val >= 3) return '#a855f7'
        return '#ef4444'
    }

    const scoreColor = wellnessScore >= 70 ? '#22c55e' : wellnessScore >= 40 ? '#f59e0b' : '#ef4444'

    return (
        <div>
            {/* Greeting Card */}
            <motion.div className="card" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(236,72,153,0.06))', borderColor: 'rgba(168,85,247,0.15)' }}
                custom={0} variants={cardVariants} initial="hidden" animate="visible">
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 4 }}>{greeting}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>{dateStr}</p>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>How are you feeling today?</p>
                <button className="btn btn-primary" onClick={() => onNavigate('mood')}>
                    Log Your Mood <ArrowRight size={16} />
                </button>
            </motion.div>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* Wellness Score */}
                <motion.div className="card" custom={1} variants={cardVariants} initial="hidden" animate="visible"
                    style={{ textAlign: 'center' }}>
                    <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 12px' }}>
                        <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                            <circle cx="50" cy="50" r="42" fill="none" stroke={scoreColor} strokeWidth="8"
                                strokeDasharray={`${wellnessScore * 2.64} 264`} strokeLinecap="round"
                                style={{ transition: 'stroke-dasharray 1s ease' }} />
                        </svg>
                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}>
                            <span style={{ fontSize: '1.6rem', fontWeight: 900, color: scoreColor }}>{wellnessScore}</span>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
                        Wellness Score
                    </div>
                </motion.div>

                {/* Streak + Today's Mood */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <motion.div className="card" custom={2} variants={cardVariants} initial="hidden" animate="visible"
                        style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(239,68,68,0.04))', borderColor: 'rgba(245,158,11,0.15)' }}>
                        <span style={{ fontSize: '2.2rem' }}>🔥</span>
                        <div>
                            <div className="text-gradient-warm" style={{ fontSize: '1.8rem', fontWeight: 900, lineHeight: 1 }}>{streak}</div>
                            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Day Streak</div>
                        </div>
                    </motion.div>

                    <motion.div className="card" custom={3} variants={cardVariants} initial="hidden" animate="visible"
                        style={{ textAlign: 'center', flex: 1 }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Today's Mood</div>
                        <div style={{ fontSize: '2rem' }}>
                            {todayMood ? MOOD_MAP[todayMood.mood]?.emoji || '—' : '—'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                            {todayMood ? todayMood.mood : 'Not logged'}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Mood Heatmap */}
            <motion.div className="card" custom={4} variants={cardVariants} initial="hidden" animate="visible">
                <div className="card-title"><TrendingUp size={18} /> Last 14 Days</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 4 }}>
                    {heatmapDays.map((d, i) => (
                        <div key={i} title={`${format(d.date, 'MMM d')}: ${d.avg !== null ? d.avg.toFixed(1) : 'No data'}`}
                            style={{
                                aspectRatio: '1', borderRadius: 6,
                                background: getHeatColor(d.avg),
                                opacity: d.avg !== null ? 0.85 : 0.25,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.5rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600,
                            }}>
                            {format(d.date, 'd')}
                        </div>
                    ))}
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('insights')} style={{ marginTop: 10, width: '100%' }}>
                    View Full Insights <ArrowRight size={14} />
                </button>
            </motion.div>

            {/* Affirmation */}
            <motion.div className="card" custom={5} variants={cardVariants} initial="hidden" animate="visible"
                style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(59,130,246,0.06), rgba(20,184,166,0.04))', borderColor: 'rgba(59,130,246,0.12)' }}>
                <Sparkles size={24} style={{ color: 'var(--accent-amber)', marginBottom: 8 }} />
                <p style={{ fontSize: '1.05rem', fontStyle: 'italic', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{affirmation}</p>
            </motion.div>

            {/* Journey Stats */}
            <motion.div className="card" custom={6} variants={cardVariants} initial="hidden" animate="visible">
                <div className="card-title"><Award size={18} /> Your Journey</div>
                <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                    {[
                        { label: 'Moods', value: moods.length, icon: <TrendingUp size={16} /> },
                        { label: 'Entries', value: entries.length, icon: <Heart size={16} /> },
                        { label: 'Breaths', value: breathSessions, icon: <Wind size={16} /> },
                        { label: 'Connects', value: connectionsDone, icon: <Zap size={16} /> },
                    ].map((s) => (
                        <div key={s.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                            <span className="text-gradient" style={{ fontSize: '1.7rem', fontWeight: 900 }}>{s.value}</span>
                            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'flex', alignItems: 'center', gap: 4 }}>
                                {s.icon} {s.label}
                            </span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div className="card" custom={7} variants={cardVariants} initial="hidden" animate="visible">
                <div className="card-title">Quick Actions</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
                    {[
                        { label: 'Log Mood', icon: '😊', page: 'mood' },
                        { label: 'Journal', icon: '📓', page: 'journal' },
                        { label: 'Breathe', icon: '🌬️', page: 'breathe' },
                        { label: 'Connect', icon: '💞', page: 'connect' },
                        { label: 'Self-Care', icon: '🧘', page: 'selfcare' },
                        { label: 'Community', icon: '🌍', page: 'community' },
                    ].map(a => (
                        <button key={a.page} onClick={() => onNavigate(a.page)}
                            style={{
                                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                                padding: 14, background: 'rgba(255,255,255,0.02)',
                                border: '1px solid var(--glass-border)', borderRadius: 14,
                                cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'var(--font-sans)',
                                color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600,
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-purple-soft)'; e.currentTarget.style.borderColor = 'var(--accent-purple)'; e.currentTarget.style.color = 'var(--accent-purple)' }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.color = 'var(--text-secondary)' }}>
                            <span style={{ fontSize: '1.5rem' }}>{a.icon}</span>
                            <span>{a.label}</span>
                        </button>
                    ))}
                </div>
            </motion.div>
        </div>
    )
}
