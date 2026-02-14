import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LogIn, UserPlus, Mail, Lock, User, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react'
import { useAuth } from './AuthContext'

export default function Login({ onBack }) {
    const { login, register } = useAuth()
    const [isRegister, setIsRegister] = useState(false)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            if (isRegister) {
                if (!name.trim()) { setError('Name is required'); setLoading(false); return }
                await register(name.trim(), email.trim(), password)
            } else {
                await login(email.trim(), password)
            }
        } catch (err) {
            setError(err.error || 'Something went wrong. Is the server running?')
        }
        setLoading(false)
    }

    return (
        <div className="onboarding-overlay">
            <div className="onboarding-bg">
                <div className="bg-blob bg-blob-1" />
                <div className="bg-blob bg-blob-2" />
                <div className="bg-blob bg-blob-3" />
            </div>

            <div className="onboarding-container" style={{ maxWidth: 440 }}>
                {onBack && (
                    <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        onClick={onBack}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            background: 'transparent', border: 'none', color: 'var(--text-muted)',
                            cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.85rem',
                            marginBottom: 16, padding: '6px 0',
                        }}>
                        <ArrowLeft size={16} /> Back to home
                    </motion.button>
                )}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="onboarding-card">
                    <div style={{ marginBottom: 8 }}>
                        <span style={{ fontSize: '2.5rem' }}>🌉</span>
                    </div>
                    <h1 style={{
                        fontSize: '1.8rem', fontWeight: 900, marginBottom: 4,
                        background: 'var(--gradient-main)', WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                    }}>MoodBridge</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 28 }}>
                        {isRegister ? 'Create your account to get started' : 'Welcome back — log in to continue'}
                    </p>

                    <div style={{
                        display: 'flex', background: 'rgba(255,255,255,0.03)',
                        borderRadius: 12, padding: 4, marginBottom: 24,
                        border: '1px solid var(--glass-border)',
                    }}>
                        {[false, true].map(reg => (
                            <button key={String(reg)} onClick={() => { setIsRegister(reg); setError('') }}
                                style={{
                                    flex: 1, padding: '10px 0', border: 'none', borderRadius: 10,
                                    background: isRegister === reg ? 'var(--accent-purple-soft)' : 'transparent',
                                    color: isRegister === reg ? 'var(--accent-purple)' : 'var(--text-muted)',
                                    fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
                                    fontFamily: 'var(--font-sans)', transition: 'all 0.2s',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                                }}>
                                {reg ? <><UserPlus size={14} /> Register</> : <><LogIn size={14} /> Login</>}
                            </button>
                        ))}
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 8,
                                    padding: '10px 14px', marginBottom: 16,
                                    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                                    borderRadius: 12, color: 'var(--accent-red)', fontSize: '0.85rem',
                                }}>
                                <AlertCircle size={16} /> {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <AnimatePresence>
                            {isRegister && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                    <div style={{ position: 'relative' }}>
                                        <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                        <input className="input-field" type="text" placeholder="Your name" value={name}
                                            onChange={e => setName(e.target.value)} style={{ paddingLeft: 40 }} />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div style={{ position: 'relative' }}>
                            <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input className="input-field" type="email" placeholder="Email address" value={email}
                                onChange={e => setEmail(e.target.value)} required style={{ paddingLeft: 40 }} />
                        </div>

                        <div style={{ position: 'relative' }}>
                            <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input className="input-field" type="password" placeholder="Password (min 6 chars)" value={password}
                                onChange={e => setPassword(e.target.value)} required minLength={6} style={{ paddingLeft: 40 }} />
                        </div>

                        <button className="btn btn-primary btn-lg" type="submit" disabled={loading}
                            style={{ width: '100%', marginTop: 6, opacity: loading ? 0.7 : 1 }}>
                            {loading ? 'Please wait...' : (isRegister ? 'Create Account' : 'Sign In')}
                            {!loading && <ArrowRight size={16} />}
                        </button>
                    </form>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 20, lineHeight: 1.5 }}>
                        Your data is stored securely in MongoDB.<br />
                        Built with 💜 for strengthening human connection.
                    </p>
                </motion.div>
            </div>
        </div>
    )
}
