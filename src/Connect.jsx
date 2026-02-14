import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Shuffle, CheckCircle, ArrowRight, Sparkles, Heart } from 'lucide-react'
import { CONNECTION_PROMPTS, AFFIRMATIONS, KINDNESS_IDEAS } from './data'

function shuffleArray(arr) {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
            ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

export default function Connect({ connectionsDone, onConnectionDone }) {
    const [prompts] = useState(() => shuffleArray(CONNECTION_PROMPTS))
    const [promptIdx, setPromptIdx] = useState(0)
    const [showDone, setShowDone] = useState(false)
    const [affIdx, setAffIdx] = useState(() => Math.floor(Math.random() * AFFIRMATIONS.length))

    const currentPrompt = prompts[promptIdx % prompts.length]

    const nextPrompt = () => {
        setPromptIdx(prev => prev + 1)
        setShowDone(false)
    }

    const markDone = () => {
        onConnectionDone()
        setShowDone(true)
        setTimeout(() => {
            setShowDone(false)
            setPromptIdx(prev => prev + 1)
        }, 2500)
    }

    const nextAffirmation = () => {
        setAffIdx(prev => (prev + 1) % AFFIRMATIONS.length)
    }

    return (
        <div>
            <div className="section-header">
                <h2>Strengthen Connections</h2>
                <p>Small acts of connection create big impact</p>
            </div>

            {/* Connection Prompt */}
            <motion.div className="card"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(168,85,247,0.06), rgba(236,72,153,0.03))', borderColor: 'rgba(168,85,247,0.12)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
                    <span style={{ fontSize: '1.4rem' }}>💌</span>
                    <span style={{ fontWeight: 700, fontSize: '1rem' }}>Connection Prompt</span>
                </div>

                {showDone ? (
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🎉</div>
                        <p style={{ color: 'var(--accent-green)', fontWeight: 600 }}>Awesome! You strengthened a connection!</p>
                    </motion.div>
                ) : (
                    <>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: 20, minHeight: 50 }}>
                            {currentPrompt}
                        </p>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button className="btn btn-primary" onClick={markDone}>
                                <CheckCircle size={16} /> I Did It!
                            </button>
                            <button className="btn btn-secondary" onClick={nextPrompt}>
                                <Shuffle size={16} /> Another Prompt
                            </button>
                        </div>
                    </>
                )}

                <div style={{ marginTop: 16, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Connections made: <strong style={{ color: 'var(--accent-purple)' }}>{connectionsDone}</strong>
                </div>
            </motion.div>

            {/* Affirmation */}
            <motion.div className="card"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(59,130,246,0.05), rgba(20,184,166,0.03))', borderColor: 'rgba(59,130,246,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
                    <Sparkles size={18} style={{ color: 'var(--accent-amber)' }} />
                    <span style={{ fontWeight: 700 }}>Daily Affirmation</span>
                </div>
                <motion.p key={affIdx}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    style={{ fontSize: '1.1rem', fontStyle: 'italic', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 16, minHeight: 40 }}>
                    {AFFIRMATIONS[affIdx]}
                </motion.p>
                <button className="btn btn-secondary btn-sm" onClick={nextAffirmation}>
                    Next Affirmation <ArrowRight size={14} />
                </button>
            </motion.div>

            {/* Kindness Ideas */}
            <motion.div className="card"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                    <Heart size={18} style={{ color: 'var(--accent-pink)' }} />
                    <span style={{ fontWeight: 700 }}>Kindness Ideas</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {KINDNESS_IDEAS.map((idea, i) => (
                        <motion.div key={i}
                            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + i * 0.04 }}
                            style={{
                                display: 'flex', alignItems: 'flex-start', gap: 10,
                                padding: '11px 0',
                                borderBottom: i < KINDNESS_IDEAS.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                                color: 'var(--text-secondary)', fontSize: '0.88rem',
                            }}>
                            <span style={{ flexShrink: 0 }}>💛</span>
                            <span>{idea}</span>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </div>
    )
}
