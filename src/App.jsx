import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './Sidebar'
import Login from './Login'
import LandingPage from './LandingPage'
import Dashboard from './Dashboard'
import MoodTracker from './MoodTracker'
import Insights from './Insights'
import Journal from './Journal'
import Breathe from './Breathe'
import SelfCare from './SelfCare'
import Connect from './Connect'
import Community from './Community'
import AchievementsPage from './Achievements'
import Settings from './Settings'
import { useAuth } from './AuthContext'
import { useToast } from './Toast'
import { api } from './api'
import { ACHIEVEMENTS } from './data'
import { Menu } from 'lucide-react'
import './App.css'

const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.15 } },
}

export default function App() {
    const { user, token, loading: authLoading, login, logout, updateName } = useAuth()
    const { showToast } = useToast()
    const [view, setView] = useState('landing') // 'landing', 'login', 'app'
    const [activeTab, setActiveTab] = useState('dashboard')
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const [moods, setMoods] = useState([])
    const [entries, setEntries] = useState([])
    const [stats, setStats] = useState({ breathSessions: 0, connectionsDone: 0, communityPosts: 0 })
    const [dataLoading, setDataLoading] = useState(true)
    const prevUnlockedRef = useRef(new Set())

    useEffect(() => {
        if (user) setView('app')
    }, [user])

    const loadData = useCallback(async () => {
        if (!token) return
        setDataLoading(true)
        try {
            const [m, e, s] = await Promise.all([
                api.get('/api/moods'), api.get('/api/journal'), api.get('/api/stats'),
            ])
            setMoods(m); setEntries(e); setStats(s)
        } catch (err) { console.error(err) }
        finally { setDataLoading(false) }
    }, [token])

    useEffect(() => { if (token) loadData() }, [token, loadData])

    // Achievement toast checker
    const checkAchievements = useCallback((newMoods, newEntries, newStats) => {
        const streak = (() => {
            if (newMoods.length === 0) return 0
            const dates = [...new Set(newMoods.map(m => new Date(m.timestamp).toDateString()))]
            dates.sort((a, b) => new Date(b) - new Date(a))
            let c = 0; const ch = new Date(); ch.setHours(0, 0, 0, 0)
            if (dates[0] !== ch.toDateString()) ch.setDate(ch.getDate() - 1)
            for (const d of dates) { if (d === ch.toDateString()) { c++; ch.setDate(ch.getDate() - 1) } else break }
            return c
        })()
        const statsObj = { moods: newMoods.length, entries: newEntries.length, breaths: newStats.breathSessions || 0, connections: newStats.connectionsDone || 0, streak, communityPosts: newStats.communityPosts || 0 }
        const nowUnlocked = new Set(ACHIEVEMENTS.filter(a => a.check(statsObj)).map(a => a.id))
        for (const id of nowUnlocked) {
            if (!prevUnlockedRef.current.has(id)) {
                const ach = ACHIEVEMENTS.find(a => a.id === id)
                if (ach) showToast({ emoji: ach.emoji, title: `🏆 ${ach.title}`, desc: ach.desc })
            }
        }
        prevUnlockedRef.current = nowUnlocked
    }, [showToast])

    const addMood = async (mood) => {
        try {
            const saved = await api.post('/api/moods', mood)
            const newMoods = [...moods, saved]
            setMoods(newMoods)
            checkAchievements(newMoods, entries, stats)
        } catch (err) { console.error(err) }
    }
    const deleteMood = async (index) => {
        const m = moods[index]; try { if (m._id) await api.delete(`/api/moods/${m._id}`); setMoods(prev => prev.filter((_, i) => i !== index)) } catch (e) { console.error(e) }
    }
    const addEntry = async (entry) => {
        try {
            const saved = await api.post('/api/journal', entry)
            const newEntries = [...entries, saved]
            setEntries(newEntries)
            checkAchievements(moods, newEntries, stats)
        } catch (err) { console.error(err) }
    }
    const deleteEntry = async (index) => {
        const e = entries[index]; try { if (e._id) await api.delete(`/api/journal/${e._id}`); setEntries(prev => prev.filter((_, i) => i !== index)) } catch (err) { console.error(err) }
    }
    const incrementBreathSessions = async () => {
        try { const s = await api.post('/api/stats/breath'); setStats(s); checkAchievements(moods, entries, s) } catch (e) { console.error(e) }
    }
    const incrementConnections = async () => {
        try { const s = await api.post('/api/stats/connection'); setStats(s); checkAchievements(moods, entries, s) } catch (e) { console.error(e) }
    }
    const incrementCommunityPosts = () => {
        const newS = { ...stats, communityPosts: (stats.communityPosts || 0) + 1 }; setStats(newS); checkAchievements(moods, entries, newS)
    }
    const handleNameChange = async (name) => { try { await updateName(name) } catch (e) { console.error(e) } }

    const handleTryDemo = async () => {
        try {
            const data = await api.post('/api/demo')
            localStorage.setItem('moodbridge_token', data.token)
            window.location.reload()
        } catch (err) {
            showToast({ emoji: '❌', title: 'Demo Failed', desc: err.error || 'Could not create demo account' })
        }
    }

    // Auth loading
    if (authLoading) {
        return (
            <div className="onboarding-overlay">
                <div className="onboarding-bg"><div className="bg-blob bg-blob-1" /><div className="bg-blob bg-blob-2" /><div className="bg-blob bg-blob-3" /></div>
                <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: 16 }}>🌉</div>
                    <p style={{ color: 'var(--text-secondary)' }}>Loading MoodBridge...</p>
                </div>
            </div>
        )
    }

    // Landing page
    if (!user && view === 'landing') {
        return <LandingPage onGetStarted={() => setView('login')} onTryDemo={handleTryDemo} />
    }

    // Login page
    if (!user) return <Login onBack={() => setView('landing')} />

    const userName = user.name || 'Friend'

    const renderContent = () => {
        if (dataLoading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}><div style={{ fontSize: '2rem', marginBottom: 12 }}>⏳</div><p>Loading your data...</p></div>
        switch (activeTab) {
            case 'dashboard': return <Dashboard userName={userName} moods={moods} entries={entries} breathSessions={stats.breathSessions || 0} connectionsDone={stats.connectionsDone || 0} onNavigate={setActiveTab} />
            case 'mood': return <MoodTracker moods={moods} onAddMood={addMood} onDeleteMood={deleteMood} />
            case 'insights': return <Insights moods={moods} />
            case 'journal': return <Journal entries={entries} onAddEntry={addEntry} onDeleteEntry={deleteEntry} />
            case 'breathe': return <Breathe sessions={stats.breathSessions || 0} onComplete={incrementBreathSessions} />
            case 'selfcare': return <SelfCare moods={moods} onNavigate={setActiveTab} />
            case 'connect': return <Connect connectionsDone={stats.connectionsDone || 0} onConnectionDone={incrementConnections} />
            case 'community': return <Community onCommunityPost={incrementCommunityPosts} />
            case 'achievements': return <AchievementsPage moods={moods} entries={entries} breathSessions={stats.breathSessions || 0} connectionsDone={stats.connectionsDone || 0} communityPosts={stats.communityPosts || 0} />
            case 'settings': return <Settings userName={userName} onNameChange={handleNameChange} moods={moods} entries={entries} breathSessions={stats.breathSessions || 0} connectionsDone={stats.connectionsDone || 0} onLogout={logout} />
            default: return null
        }
    }

    return (
        <>
            <div className="bg-effect"><div className="bg-blob bg-blob-1" /><div className="bg-blob bg-blob-2" /><div className="bg-blob bg-blob-3" /></div>
            <Sidebar activeTab={activeTab} onTabChange={setActiveTab} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="main-area">
                <div className="mobile-header">
                    <button className="hamburger-btn" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
                    <div className="mobile-header-title"><span style={{ fontSize: '1.2rem' }}>🌉</span><span className="text-gradient" style={{ fontWeight: 800, fontSize: '1.1rem' }}>MoodBridge</span></div>
                    <div style={{ width: 36 }} />
                </div>
                <div className="main-content">
                    <AnimatePresence mode="wait">
                        <motion.div key={activeTab} variants={pageVariants} initial="initial" animate="animate" exit="exit">{renderContent()}</motion.div>
                    </AnimatePresence>
                    <footer className="app-footer"><p>MoodBridge Pro — Built with 💜 for strengthening human connection</p></footer>
                </div>
            </div>
        </>
    )
}
