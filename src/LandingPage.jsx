import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Heart, Brain, Shield, Users, BarChart3, Sparkles, Wind, BookOpen, Trophy } from 'lucide-react'

const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0, transition: { delay, duration: 0.6, ease: 'easeOut' } },
})

const features = [
    { icon: <Brain size={24} />, title: 'AI Mood Insights', desc: 'Pattern analysis, heatmaps, and trend detection powered by your data', color: '#a855f7' },
    { icon: <BookOpen size={24} />, title: 'Gratitude Journal', desc: 'Categorize entries, search memories, and build a reflection habit', color: '#3b82f6' },
    { icon: <Wind size={24} />, title: 'Breathing Lab', desc: '4 guided techniques with animated visuals and session tracking', color: '#14b8a6' },
    { icon: <Users size={24} />, title: 'Community Wall', desc: 'Share anonymously, support others, and feel less alone', color: '#ec4899' },
    { icon: <BarChart3 size={24} />, title: 'Rich Analytics', desc: 'Chart.js visualizations — line charts, donut charts, heatmaps', color: '#f59e0b' },
    { icon: <Trophy size={24} />, title: '15 Achievements', desc: 'Unlock badges as you build consistent wellness habits', color: '#22c55e' },
]

const techStack = [
    { name: 'React', desc: 'Frontend' },
    { name: 'MongoDB', desc: 'Database' },
    { name: 'Express', desc: 'API' },
    { name: 'JWT', desc: 'Auth' },
    { name: 'Chart.js', desc: 'Charts' },
    { name: 'Framer', desc: 'Motion' },
]

export default function LandingPage({ onGetStarted, onTryDemo }) {
    const [demoLoading, setDemoLoading] = useState(false)

    const handleDemo = async () => {
        setDemoLoading(true)
        try { await onTryDemo() }
        catch (err) { console.error(err) }
        finally { setDemoLoading(false) }
    }

    return (
        <div className="landing-page">
            {/* Background */}
            <div className="landing-bg">
                <div className="bg-blob bg-blob-1" />
                <div className="bg-blob bg-blob-2" />
                <div className="bg-blob bg-blob-3" />
                <div className="landing-grid" />
            </div>

            {/* Nav */}
            <motion.nav className="landing-nav" {...fadeUp(0)}>
                <div className="landing-nav-logo">
                    <span style={{ fontSize: '1.5rem' }}>🌉</span>
                    <span className="text-gradient" style={{ fontWeight: 900, fontSize: '1.2rem', letterSpacing: -0.5 }}>MoodBridge</span>
                </div>
                <div className="landing-nav-pills">
                    {techStack.map(t => (
                        <span key={t.name} className="landing-tech-pill">{t.name}</span>
                    ))}
                </div>
            </motion.nav>

            {/* Hero */}
            <section className="landing-hero">
                <motion.div {...fadeUp(0.1)} className="landing-badge">
                    <Sparkles size={14} /> Hackathon Project — Human Connection & Well-Being
                </motion.div>

                <motion.h1 className="landing-title" {...fadeUp(0.2)}>
                    Your Emotional <br />
                    <span className="text-gradient">Well-Being</span> Companion
                </motion.h1>

                <motion.p className="landing-subtitle" {...fadeUp(0.3)}>
                    Track moods, journal gratitude, practice mindfulness, connect with others —
                    all backed by MongoDB and beautiful data visualizations.
                </motion.p>

                <motion.div className="landing-cta-group" {...fadeUp(0.4)}>
                    <button className="btn btn-primary btn-lg landing-cta-main" onClick={onGetStarted}>
                        Get Started <ArrowRight size={18} />
                    </button>
                    <button className="btn btn-secondary btn-lg landing-cta-demo" onClick={handleDemo} disabled={demoLoading}>
                        {demoLoading ? '⏳ Creating demo...' : '🚀 Try Demo'}
                    </button>
                </motion.div>

                <motion.p {...fadeUp(0.5)} style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 12 }}>
                    Full-stack · MongoDB · Express · React · JWT Auth · Chart.js
                </motion.p>
            </section>

            {/* Stats Bar */}
            <motion.section className="landing-stats-bar" {...fadeUp(0.5)}>
                {[
                    { value: '10', label: 'Pages' },
                    { value: '15', label: 'API Routes' },
                    { value: '5', label: 'DB Models' },
                    { value: '15', label: 'Achievements' },
                    { value: '4', label: 'Breathing Techniques' },
                    { value: '7', label: 'Crisis Lines' },
                ].map(s => (
                    <div key={s.label} className="landing-stat">
                        <span className="landing-stat-value text-gradient">{s.value}</span>
                        <span className="landing-stat-label">{s.label}</span>
                    </div>
                ))}
            </motion.section>

            {/* Features */}
            <section className="landing-features">
                <motion.h2 className="landing-section-title" {...fadeUp(0.3)}>
                    Everything You Need
                </motion.h2>
                <div className="landing-features-grid">
                    {features.map((f, i) => (
                        <motion.div key={f.title} className="landing-feature-card" {...fadeUp(0.2 + i * 0.08)}>
                            <div className="landing-feature-icon" style={{ color: f.color, background: `${f.color}15` }}>
                                {f.icon}
                            </div>
                            <h3 className="landing-feature-title">{f.title}</h3>
                            <p className="landing-feature-desc">{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Architecture Callout */}
            <motion.section className="landing-arch" {...fadeUp(0.3)}>
                <div className="landing-arch-card">
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 16 }}>
                        <span className="text-gradient">Full-Stack Architecture</span>
                    </h3>
                    <div className="landing-arch-flow">
                        {['React + Vite', '→', 'Express API', '→', 'MongoDB', '→', 'JWT Auth'].map((step, i) => (
                            <span key={i} className={step === '→' ? 'landing-arch-arrow' : 'landing-arch-step'}>
                                {step}
                            </span>
                        ))}
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 12 }}>
                        5 Mongoose models · 15 RESTful endpoints · bcrypt hashing · Vite proxy · concurrently dev servers
                    </p>
                </div>
            </motion.section>

            {/* CTA Footer */}
            <motion.section className="landing-footer-cta" {...fadeUp(0.2)}>
                <Heart size={32} style={{ color: 'var(--accent-pink)', marginBottom: 16 }} />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8 }}>
                    Ready to bridge the gap?
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 400 }}>
                    Start your emotional well-being journey today. Every mood logged is a step toward self-awareness.
                </p>
                <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
                    Create Free Account <ArrowRight size={18} />
                </button>
            </motion.section>

            <footer className="landing-footer">
                <p>MoodBridge Pro — Built with 💜 for strengthening human connection</p>
            </footer>
        </div>
    )
}
