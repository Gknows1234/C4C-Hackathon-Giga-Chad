import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Play, Square, RotateCcw } from 'lucide-react'
import { BREATHING_TECHNIQUES } from './data'

const PHASES = ['Breathe In', 'Hold', 'Breathe Out', 'Hold']

export default function Breathe({ sessions, onComplete }) {
    const [technique, setTechnique] = useState(BREATHING_TECHNIQUES[0])
    const [isRunning, setIsRunning] = useState(false)
    const [phase, setPhase] = useState(-1)  // -1 = idle
    const [timer, setTimer] = useState(0)
    const [cycles, setCycles] = useState(0)
    const intervalRef = useRef(null)
    const phaseRef = useRef(-1)
    const timerRef = useRef(0)
    const cyclesRef = useRef(0)
    const techRef = useRef(technique)

    useEffect(() => { techRef.current = technique }, [technique])

    const getPhaseLabel = (p) => {
        if (p === 0) return 'Breathe In'
        if (p === 1) return 'Hold'
        if (p === 2) return 'Breathe Out'
        if (p === 3) return 'Hold'
        return 'Ready'
    }

    const getPhaseDuration = useCallback((p, tech) => {
        if (p === 0) return tech.inhale
        if (p === 1) return tech.hold
        if (p === 2) return tech.exhale
        if (p === 3) return tech.holdAfter
        return 0
    }, [])

    const getCircleScale = (p) => {
        if (p === 0) return 1.5    // inhale - expand
        if (p === 2) return 0.7    // exhale - shrink
        return 1.1                  // hold
    }

    const advancePhase = useCallback(() => {
        const tech = techRef.current
        let nextPhase = phaseRef.current + 1

        // Skip phases with 0 duration
        while (nextPhase <= 3 && getPhaseDuration(nextPhase, tech) === 0) {
            nextPhase++
        }

        if (nextPhase > 3) {
            // Cycle complete
            cyclesRef.current += 1
            setCycles(cyclesRef.current)
            nextPhase = 0
        }

        phaseRef.current = nextPhase
        setPhase(nextPhase)
        const dur = getPhaseDuration(nextPhase, tech)
        timerRef.current = dur
        setTimer(dur)
    }, [getPhaseDuration])

    const startBreathing = useCallback(() => {
        setIsRunning(true)
        cyclesRef.current = 0
        setCycles(0)
        phaseRef.current = -1

        // Start first phase
        advancePhase()

        intervalRef.current = setInterval(() => {
            timerRef.current -= 1
            setTimer(timerRef.current)

            if (timerRef.current <= 0) {
                advancePhase()
            }
        }, 1000)
    }, [advancePhase])

    const stopBreathing = useCallback(() => {
        clearInterval(intervalRef.current)
        setIsRunning(false)
        setPhase(-1)
        setTimer(0)

        if (cyclesRef.current > 0) {
            onComplete()
        }
        cyclesRef.current = 0
        setCycles(0)
    }, [onComplete])

    // Cleanup on unmount
    useEffect(() => {
        return () => clearInterval(intervalRef.current)
    }, [])

    const circleScale = phase >= 0 ? getCircleScale(phase) : 1
    const phaseDuration = phase >= 0 ? getPhaseDuration(phase, technique) : 1

    return (
        <div>
            <div className="section-header">
                <h2>Guided Breathing</h2>
                <p>Take a moment to center yourself</p>
            </div>

            {/* Technique Selector */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 32, flexWrap: 'wrap' }}>
                {BREATHING_TECHNIQUES.map(t => (
                    <button key={t.key}
                        className={`chip ${technique.key === t.key ? 'active' : ''}`}
                        onClick={() => { if (!isRunning) setTechnique(t) }}
                        style={{ padding: '10px 20px', fontSize: '0.82rem' }}>
                        <strong>{t.name}</strong> · {t.desc}
                    </button>
                ))}
            </div>

            {/* Breathing Circle */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
                <div style={{ position: 'relative', width: 240, height: 240 }}>
                    {/* Outer Ring */}
                    <div style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        borderRadius: '50%', border: '3px solid rgba(168,85,247,0.15)',
                    }}>
                        {isRunning && (
                            <div style={{
                                position: 'absolute', top: -3, left: -3,
                                width: 'calc(100% + 6px)', height: 'calc(100% + 6px)',
                                borderRadius: '50%', border: '3px solid transparent',
                                borderTopColor: 'var(--accent-purple)',
                                animation: 'spin 6s linear infinite',
                            }} />
                        )}
                    </div>

                    {/* Inner Circle */}
                    <motion.div
                        animate={{ scale: circleScale }}
                        transition={{ duration: phaseDuration, ease: 'easeInOut' }}
                        style={{
                            position: 'absolute', top: '50%', left: '50%',
                            width: 150, height: 150,
                            transform: 'translate(-50%, -50%)',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(59,130,246,0.1))',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                            gap: 2,
                            boxShadow: isRunning ? '0 0 40px rgba(168,85,247,0.15)' : 'none',
                        }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                            {phase >= 0 ? getPhaseLabel(phase) : 'Ready'}
                        </span>
                        {timer > 0 && (
                            <span className="text-gradient" style={{ fontSize: '2rem', fontWeight: 900 }}>{timer}</span>
                        )}
                    </motion.div>
                </div>

                {/* Controls */}
                <div style={{ display: 'flex', gap: 12 }}>
                    {!isRunning ? (
                        <button className="btn btn-primary btn-lg" onClick={startBreathing}>
                            <Play size={18} /> Begin Session
                        </button>
                    ) : (
                        <button className="btn btn-secondary btn-lg" onClick={stopBreathing}>
                            <Square size={18} /> Stop
                        </button>
                    )}
                </div>

                {/* Info */}
                <div style={{ display: 'flex', gap: 24, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    <span>Cycles: <strong>{cycles}</strong></span>
                    <span>Total Sessions: <strong>{sessions}</strong></span>
                </div>

                {/* Technique Info */}
                <div className="card" style={{ textAlign: 'center', maxWidth: 400, width: '100%' }}>
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>{technique.name} Technique</div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 16, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <span>In: {technique.inhale}s</span>
                        {technique.hold > 0 && <span>Hold: {technique.hold}s</span>}
                        <span>Out: {technique.exhale}s</span>
                        {technique.holdAfter > 0 && <span>Hold: {technique.holdAfter}s</span>}
                    </div>
                </div>
            </div>

            {/* CSS for spin animation */}
            <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    )
}
