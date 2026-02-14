import { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Line, Doughnut } from 'react-chartjs-2'
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
    ArcElement, Filler, Tooltip, Legend
} from 'chart.js'
import { X, Check, BarChart3 } from 'lucide-react'
import { MOODS, MOOD_MAP, TAGS } from './data'
import { format, subDays, startOfDay } from 'date-fns'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Filler, Tooltip, Legend)

export default function MoodTracker({ moods, onAddMood, onDeleteMood }) {
    const [selectedMood, setSelectedMood] = useState(null)
    const [intensity, setIntensity] = useState(5)
    const [selectedTags, setSelectedTags] = useState([])
    const [note, setNote] = useState('')
    const [showConfirmation, setShowConfirmation] = useState(false)

    const toggleTag = (key) => {
        setSelectedTags(prev => prev.includes(key) ? prev.filter(t => t !== key) : [...prev, key])
    }

    const handleSave = () => {
        if (!selectedMood) return
        onAddMood({ mood: selectedMood, intensity, tags: selectedTags, note: note.trim() })
        setSelectedMood(null)
        setIntensity(5)
        setSelectedTags([])
        setNote('')
        setShowConfirmation(true)
        setTimeout(() => setShowConfirmation(false), 3000)
    }

    // ---- Chart Data ----
    const chartData = useMemo(() => {
        const days = []
        for (let i = 29; i >= 0; i--) {
            days.push(startOfDay(subDays(new Date(), i)))
        }
        const labels = days.map(d => format(d, 'M/d'))
        const values = days.map(d => {
            const dayStr = d.toDateString()
            const dayMoods = moods.filter(m => new Date(m.timestamp).toDateString() === dayStr)
            if (dayMoods.length === 0) return null
            return dayMoods.reduce((sum, m) => sum + (MOOD_MAP[m.mood]?.value || 4), 0) / dayMoods.length
        })

        return {
            labels,
            datasets: [{
                label: 'Mood Level',
                data: values,
                borderColor: '#a855f7',
                backgroundColor: 'rgba(168,85,247,0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: values.map(v => v !== null ? 5 : 0),
                pointBackgroundColor: '#a855f7',
                pointBorderColor: '#060613',
                pointBorderWidth: 2,
                spanGaps: false,
            }]
        }
    }, [moods])

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(12,12,36,0.9)',
                borderColor: 'rgba(168,85,247,0.3)',
                borderWidth: 1,
                titleColor: '#f0f0f8',
                bodyColor: '#a0a0c0',
                padding: 12,
                cornerRadius: 10,
                callbacks: {
                    label: (ctx) => {
                        const val = ctx.parsed.y
                        if (val === null) return ''
                        const mood = MOODS.find(m => m.value === Math.round(val))
                        return mood ? `${mood.emoji} ${mood.label} (${val.toFixed(1)})` : `Level: ${val.toFixed(1)}`
                    }
                }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.03)' },
                ticks: { color: 'rgba(255,255,255,0.25)', font: { size: 10 }, maxTicksLimit: 10 },
            },
            y: {
                min: 0.5, max: 7.5,
                grid: { color: 'rgba(255,255,255,0.03)' },
                ticks: {
                    color: 'rgba(255,255,255,0.25)',
                    stepSize: 1,
                    callback: (v) => {
                        const mood = MOODS.find(m => m.value === v)
                        return mood ? mood.emoji : ''
                    }
                }
            }
        }
    }

    // ---- Donut Chart Data ----
    const donutData = useMemo(() => {
        const counts = {}
        moods.forEach(m => { counts[m.mood] = (counts[m.mood] || 0) + 1 })
        const keys = MOODS.map(m => m.key).filter(k => counts[k])
        return {
            labels: keys.map(k => MOOD_MAP[k].label),
            datasets: [{
                data: keys.map(k => counts[k]),
                backgroundColor: keys.map(k => MOOD_MAP[k].color),
                borderColor: '#060613',
                borderWidth: 3,
                hoverOffset: 8,
            }]
        }
    }, [moods])

    const donutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
            legend: {
                position: 'bottom',
                labels: { color: 'rgba(255,255,255,0.5)', padding: 16, font: { size: 11 }, usePointStyle: true, pointStyleWidth: 8 }
            },
            tooltip: {
                backgroundColor: 'rgba(12,12,36,0.9)',
                borderColor: 'rgba(168,85,247,0.3)',
                borderWidth: 1,
                titleColor: '#f0f0f8',
                bodyColor: '#a0a0c0',
                padding: 12,
                cornerRadius: 10,
            }
        }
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
                <h2>How are you feeling?</h2>
                <p>Tap an emoji to log your mood right now</p>
            </div>

            {/* Mood Selector */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginBottom: 24 }}>
                {MOODS.map(m => (
                    <motion.button key={m.key}
                        whileHover={{ scale: 1.08, y: -4 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedMood(m.key)}
                        style={{
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                            padding: '16px 14px', minWidth: 85,
                            background: selectedMood === m.key ? 'var(--accent-purple-soft)' : 'var(--bg-card)',
                            border: `2px solid ${selectedMood === m.key ? 'var(--accent-purple)' : 'var(--glass-border)'}`,
                            borderRadius: 'var(--radius-lg)', cursor: 'pointer',
                            boxShadow: selectedMood === m.key ? '0 4px 24px rgba(168,85,247,0.25)' : 'none',
                            transition: 'all 0.2s', fontFamily: 'var(--font-sans)',
                        }}>
                        <span style={{ fontSize: '2rem' }}>{m.emoji}</span>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: selectedMood === m.key ? 'var(--accent-purple)' : 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{m.label}</span>
                    </motion.button>
                ))}
            </div>

            {/* Detail Panel */}
            <AnimatePresence>
                {selectedMood && (
                    <motion.div className="card" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                        {/* Intensity Slider */}
                        <div style={{ marginBottom: 20 }}>
                            <div className="flex-between" style={{ marginBottom: 8 }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Intensity</span>
                                <span className="badge badge-purple">{intensity}/10</span>
                            </div>
                            <input type="range" min="1" max="10" value={intensity} onChange={e => setIntensity(Number(e.target.value))} />
                        </div>

                        {/* Tags */}
                        <div style={{ marginBottom: 20 }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>What's it about?</span>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {TAGS.map(t => (
                                    <button key={t.key} className={`chip ${selectedTags.includes(t.key) ? 'active' : ''}`}
                                        onClick={() => toggleTag(t.key)}>
                                        {t.emoji} {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Note */}
                        <div style={{ marginBottom: 16 }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>
                                Add a note <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
                            </span>
                            <textarea className="input-field" rows={3} maxLength={300} placeholder="What's on your mind?" value={note} onChange={e => setNote(e.target.value)} />
                        </div>

                        <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleSave}>
                            <Check size={16} /> Save Mood
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Confirmation */}
            <AnimatePresence>
                {showConfirmation && (
                    <motion.div className="card" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                        style={{ textAlign: 'center', padding: 32, background: 'linear-gradient(135deg, rgba(34,197,94,0.06), rgba(20,184,166,0.04))', borderColor: 'rgba(34,197,94,0.15)' }}>
                        <div style={{ fontSize: '2.4rem', marginBottom: 8 }}>✅</div>
                        <p style={{ color: 'var(--text-secondary)' }}>Mood logged! Great job taking a moment for yourself.</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: moods.length > 0 ? '1fr 1fr' : '1fr', gap: 16 }}>
                <div className="card">
                    <div className="card-title"><BarChart3 size={18} /> Mood Trend — 30 Days</div>
                    <div style={{ height: 260 }}>
                        <Line data={chartData} options={chartOptions} />
                    </div>
                </div>

                {moods.length > 0 && (
                    <div className="card">
                        <div className="card-title">Mood Distribution</div>
                        <div style={{ height: 260 }}>
                            <Doughnut data={donutData} options={donutOptions} />
                        </div>
                    </div>
                )}
            </div>

            {/* Recent Log */}
            <div className="card">
                <div className="card-title">Recent Mood Log</div>
                {moods.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📊</div>
                        <p>No moods logged yet. Start tracking above!</p>
                    </div>
                ) : (
                    <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                        {[...moods].reverse().slice(0, 20).map((m, idx) => {
                            const info = MOOD_MAP[m.mood]
                            const realIdx = moods.length - 1 - idx
                            return (
                                <motion.div key={m.timestamp + idx}
                                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.03 }}
                                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                    <span style={{ fontSize: '1.5rem' }}>{info?.emoji || '❓'}</span>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.88rem', textTransform: 'capitalize' }}>
                                            {m.mood}
                                            {m.intensity && <span className="badge badge-purple" style={{ marginLeft: 8 }}>{m.intensity}/10</span>}
                                        </div>
                                        {m.tags && m.tags.length > 0 && (
                                            <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                                                {m.tags.map(t => <span key={t} style={{ fontSize: '0.68rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: 99 }}>{t}</span>)}
                                            </div>
                                        )}
                                        {m.note && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>{m.note}</div>}
                                    </div>
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{formatTime(m.timestamp)}</span>
                                    <button className="btn-icon" onClick={() => onDeleteMood(realIdx)} title="Delete"><X size={14} /></button>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
