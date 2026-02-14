import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { ACHIEVEMENTS } from './data'

const cardVar = {
    hidden: { opacity: 0, y: 16 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.35 } }),
}

export default function AchievementsPage({ moods, entries, breathSessions, connectionsDone, communityPosts }) {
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

    const statsObj = useMemo(() => ({
        moods: moods.length,
        entries: entries.length,
        breaths: breathSessions,
        connections: connectionsDone,
        streak,
        communityPosts,
    }), [moods, entries, breathSessions, connectionsDone, streak, communityPosts])

    const unlockedCount = ACHIEVEMENTS.filter(a => a.check(statsObj)).length

    return (
        <div>
            <div className="section-header">
                <h2>Achievements</h2>
                <p>Your journey milestones — {unlockedCount}/{ACHIEVEMENTS.length} unlocked</p>
            </div>

            {/* Progress Bar */}
            <motion.div className="card" custom={0} variants={cardVar} initial="hidden" animate="visible"
                style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <span style={{ fontSize: '1.4rem' }}>🏆</span>
                    <div style={{ flex: 1, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            style={{ height: '100%', borderRadius: 5, background: 'var(--gradient-main)' }}
                        />
                    </div>
                    <span className="text-gradient" style={{ fontWeight: 800, fontSize: '1rem' }}>
                        {Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%
                    </span>
                </div>
            </motion.div>

            {/* Achievements Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                {ACHIEVEMENTS.map((a, i) => {
                    const unlocked = a.check(statsObj)
                    return (
                        <motion.div key={a.id} className="card" custom={i + 1} variants={cardVar} initial="hidden" animate="visible"
                            style={{
                                display: 'flex', alignItems: 'center', gap: 14,
                                opacity: unlocked ? 1 : 0.4,
                                background: unlocked ? 'linear-gradient(135deg, rgba(168,85,247,0.06), rgba(245,158,11,0.03))' : 'var(--bg-card)',
                                borderColor: unlocked ? 'rgba(168,85,247,0.15)' : 'var(--glass-border)',
                            }}>
                            <div style={{
                                width: 48, height: 48, borderRadius: 14,
                                background: unlocked ? 'rgba(168,85,247,0.1)' : 'rgba(255,255,255,0.03)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '1.5rem', flexShrink: 0,
                                filter: unlocked ? 'none' : 'grayscale(1)',
                            }}>
                                {a.emoji}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 2 }}>
                                    {a.title}
                                    {unlocked && <span style={{ marginLeft: 6, color: 'var(--accent-green)' }}>✓</span>}
                                </div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{a.desc}</div>
                            </div>
                        </motion.div>
                    )
                })}
            </div>
        </div>
    )
}
