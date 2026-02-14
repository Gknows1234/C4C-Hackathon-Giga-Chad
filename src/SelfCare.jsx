import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Heart, ArrowRight, Sparkles } from 'lucide-react'
import { MOOD_MAP, SELF_CARE_ACTIVITIES } from './data'

const cardVar = {
    hidden: { opacity: 0, y: 16 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.35 } }),
}

export default function SelfCare({ moods, onNavigate }) {
    const lastMood = useMemo(() => {
        if (moods.length === 0) return null
        return moods[moods.length - 1]
    }, [moods])

    const moodKey = lastMood?.mood || 'neutral'
    const moodInfo = MOOD_MAP[moodKey]
    const activities = SELF_CARE_ACTIVITIES[moodKey] || SELF_CARE_ACTIVITIES.neutral

    return (
        <div>
            <div className="section-header">
                <h2>Self-Care Toolkit</h2>
                <p>Personalized activities based on how you're feeling</p>
            </div>

            {/* Current Mood Banner */}
            <motion.div className="card" custom={0} variants={cardVar} initial="hidden" animate="visible"
                style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(168,85,247,0.06), rgba(236,72,153,0.03))', borderColor: 'rgba(168,85,247,0.12)' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 6 }}>
                    {lastMood ? "Based on your last mood" : "Log a mood for personalized recommendations"}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 4 }}>
                    <span style={{ fontSize: '2.2rem' }}>{moodInfo?.emoji || '😐'}</span>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, textTransform: 'capitalize' }}>
                        {moodInfo?.label || 'Neutral'}
                    </span>
                </div>
                {!lastMood && (
                    <button className="btn btn-primary btn-sm" onClick={() => onNavigate('mood')} style={{ marginTop: 12 }}>
                        Log Mood First <ArrowRight size={14} />
                    </button>
                )}
            </motion.div>

            {/* Activity Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {activities.map((act, i) => (
                    <motion.div key={i} className="card" custom={i + 1} variants={cardVar} initial="hidden" animate="visible"
                        style={{ display: 'flex', alignItems: 'flex-start', gap: 16, cursor: act.action ? 'pointer' : 'default' }}
                        onClick={() => act.action && onNavigate(act.action)}
                        whileHover={act.action ? { scale: 1.01, x: 4 } : {}}>
                        <div style={{
                            width: 52, height: 52, borderRadius: 14,
                            background: 'rgba(168,85,247,0.08)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.5rem', flexShrink: 0,
                        }}>
                            {act.emoji}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 3 }}>{act.title}</div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5 }}>{act.desc}</div>
                        </div>
                        {act.action && (
                            <ArrowRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: 4 }} />
                        )}
                    </motion.div>
                ))}
            </div>

            {/* Wellness Tip */}
            <motion.div className="card" custom={activities.length + 1} variants={cardVar} initial="hidden" animate="visible"
                style={{ textAlign: 'center', marginTop: 8, background: 'linear-gradient(135deg, rgba(245,158,11,0.06), rgba(239,68,68,0.03))' }}>
                <Sparkles size={24} style={{ color: 'var(--accent-amber)', marginBottom: 8 }} />
                <p style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 4 }}>Pro Tip</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>
                    Research shows that even 5 minutes of intentional self-care can measurably reduce cortisol levels
                    and improve your mood for hours afterward.
                </p>
            </motion.div>
        </div>
    )
}
