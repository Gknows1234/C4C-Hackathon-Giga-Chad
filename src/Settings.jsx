import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Trash2, User, Info, Phone, LogOut } from 'lucide-react'
import { CRISIS_RESOURCES } from './data'
import { api } from './api'

export default function Settings({ userName, onNameChange, moods, entries, breathSessions, connectionsDone, onLogout }) {
    const [editName, setEditName] = useState(userName)
    const [exportMsg, setExportMsg] = useState('')

    const handleNameSave = async () => {
        const name = editName.trim() || 'Friend'
        onNameChange(name)
        setEditName(name)
    }

    const handleExport = async () => {
        try {
            const data = await api.get('/api/export')
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `moodbridge-export-${new Date().toISOString().split('T')[0]}.json`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
            setExportMsg('Data exported successfully! ✅')
            setTimeout(() => setExportMsg(''), 3000)
        } catch (err) { console.error(err) }
    }

    return (
        <div>
            <div className="section-header">
                <h2>Settings</h2>
                <p>Manage your profile and data</p>
            </div>

            {/* Profile */}
            <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <div className="card-title"><User size={18} /> Profile</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--gradient-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', flexShrink: 0 }}>
                        {userName.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                        <input type="text" className="input-field" value={editName} onChange={e => setEditName(e.target.value)} maxLength={30} style={{ marginBottom: 8 }} />
                        <button className="btn btn-primary btn-sm" onClick={handleNameSave}>Save Name</button>
                    </div>
                </div>
            </motion.div>

            {/* Data Summary */}
            <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                <div className="card-title"><Info size={18} /> Your Data Summary</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                    {[
                        { label: 'Moods Logged', value: moods.length, emoji: '😊' },
                        { label: 'Journal Entries', value: entries.length, emoji: '📓' },
                        { label: 'Breath Sessions', value: breathSessions, emoji: '🌬️' },
                        { label: 'Connections', value: connectionsDone, emoji: '💞' },
                    ].map(s => (
                        <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: 'rgba(255,255,255,0.02)', borderRadius: 10 }}>
                            <span style={{ fontSize: '1.3rem' }}>{s.emoji}</span>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{s.value}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Export */}
            <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <div className="card-title"><Download size={18} /> Export Data</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 14 }}>
                    Download all your MoodBridge data from MongoDB as a JSON file.
                </p>
                <button className="btn btn-secondary" onClick={handleExport}><Download size={16} /> Export as JSON</button>
                {exportMsg && <p style={{ color: 'var(--accent-green)', fontSize: '0.85rem', marginTop: 8 }}>{exportMsg}</p>}
            </motion.div>

            {/* Logout */}
            <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <div className="card-title"><LogOut size={18} /> Session</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 14 }}>
                    Sign out of your account. Your data is safely stored in MongoDB.
                </p>
                <button className="btn" onClick={onLogout}
                    style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <LogOut size={14} /> Sign Out
                </button>
            </motion.div>

            {/* Crisis Resources */}
            <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.04), rgba(239,68,68,0.02))', borderColor: 'rgba(245,158,11,0.1)' }}>
                <div className="card-title"><Phone size={18} /> Crisis Resources</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
                    If you or someone you know is in crisis, please reach out.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {CRISIS_RESOURCES.map((r, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 10, flexWrap: 'wrap', gap: 6 }}>
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{r.name}</div>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.country} · {r.available}</div>
                            </div>
                            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-amber)' }}>{r.number}</span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* About */}
            <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>🌉</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>MoodBridge Pro</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 4 }}>
                    Full-Stack · MongoDB · Express · React · Vite
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 4 }}>
                    Theme: Strengthening Human Connection & Emotional Well-Being
                </p>
            </motion.div>
        </div>
    )
}
