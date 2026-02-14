import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, BookOpen } from 'lucide-react'
import { JOURNAL_CATEGORIES } from './data'
import { format } from 'date-fns'

export default function Journal({ entries, onAddEntry, onDeleteEntry }) {
    const [text, setText] = useState('')
    const [category, setCategory] = useState('gratitude')
    const [search, setSearch] = useState('')

    const handleSave = () => {
        const trimmed = text.trim()
        if (!trimmed) return
        onAddEntry({ text: trimmed, category })
        setText('')
    }

    const filteredEntries = useMemo(() => {
        const reversed = [...entries].reverse()
        if (!search.trim()) return reversed
        const q = search.toLowerCase()
        return reversed.filter(e =>
            e.text.toLowerCase().includes(q) ||
            (e.category && e.category.toLowerCase().includes(q))
        )
    }, [entries, search])

    const formatDate = (ts) => {
        const d = new Date(ts)
        const diff = Date.now() - d
        const mins = Math.floor(diff / 60000)
        if (mins < 1) return 'Just now'
        if (mins < 60) return `${mins}m ago`
        const hrs = Math.floor(mins / 60)
        if (hrs < 24) return `${hrs}h ago`
        const days = Math.floor(hrs / 24)
        if (days < 7) return `${days}d ago`
        return format(d, 'MMM d, yyyy')
    }

    const getCatInfo = (key) => JOURNAL_CATEGORIES.find(c => c.key === key) || JOURNAL_CATEGORIES[0]

    return (
        <div>
            <div className="section-header">
                <h2>Gratitude Journal</h2>
                <p>Write down what you're grateful for today</p>
            </div>

            {/* Entry Input */}
            <div className="card">
                {/* Category Selector */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                    {JOURNAL_CATEGORIES.map(c => (
                        <button key={c.key}
                            className={`chip ${category === c.key ? 'active' : ''}`}
                            onClick={() => setCategory(c.key)}>
                            {c.emoji} {c.label}
                        </button>
                    ))}
                </div>

                <textarea
                    className="input-field"
                    rows={4}
                    maxLength={500}
                    placeholder={`Today I'm grateful for...`}
                    value={text}
                    onChange={e => setText(e.target.value)}
                />

                <div className="flex-between" style={{ marginTop: 12 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{text.length}/500</span>
                    <button className="btn btn-primary" onClick={handleSave}>
                        Add Entry ✍️
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="card" style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Search size={16} style={{ color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search entries..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{
                            flex: 1, background: 'transparent', border: 'none', color: 'var(--text-primary)',
                            fontFamily: 'var(--font-sans)', fontSize: '0.88rem', outline: 'none'
                        }}
                    />
                    {search && (
                        <button className="btn-icon" onClick={() => setSearch('')}><X size={14} /></button>
                    )}
                </div>
            </div>

            {/* Entries List */}
            <div className="card">
                <div className="card-title"><BookOpen size={18} /> Your Entries ({filteredEntries.length})</div>
                {filteredEntries.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📝</div>
                        <p>{search ? 'No entries match your search.' : 'No entries yet. What are you grateful for?'}</p>
                    </div>
                ) : (
                    <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                        <AnimatePresence>
                            {filteredEntries.map((entry, idx) => {
                                const realIdx = entries.length - 1 - entries.slice().reverse().indexOf(entry)
                                const cat = getCatInfo(entry.category)
                                return (
                                    <motion.div key={entry.timestamp + idx}
                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                        transition={{ delay: idx * 0.03 }}
                                        style={{ padding: '16px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                        <div className="flex-between" style={{ marginBottom: 8 }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <span className="badge badge-purple">{cat.emoji} {cat.label}</span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    🕊️ {formatDate(entry.timestamp)}
                                                </span>
                                            </span>
                                            <button className="btn-icon" onClick={() => onDeleteEntry(realIdx)} title="Delete"><X size={14} /></button>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{entry.text}</p>
                                    </motion.div>
                                )
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    )
}
