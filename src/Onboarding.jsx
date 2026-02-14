import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'

const steps = [
    {
        emoji: '🌉',
        title: 'Welcome to MoodBridge',
        desc: 'Your personal companion for emotional well-being and human connection.',
    },
    {
        emoji: '😊',
        title: 'Track Your Moods',
        desc: 'Log how you feel daily with emojis, intensity tracking, and personal notes. Watch patterns emerge over time.',
    },
    {
        emoji: '📓',
        title: 'Gratitude & Journaling',
        desc: 'Practice gratitude, celebrate achievements, and reflect on your learning journey.',
    },
    {
        emoji: '🌬️',
        title: 'Breathe & Heal',
        desc: 'Guided breathing exercises with 4 scientifically-backed techniques to reduce stress.',
    },
    {
        emoji: '💞',
        title: 'Strengthen Connections',
        desc: 'Get prompts to reach out to loved ones. Small acts of connection create big impact.',
    },
];

export default function Onboarding({ onComplete }) {
    const [step, setStep] = useState(0)
    const [name, setName] = useState('')

    const isLast = step === steps.length

    const handleFinish = () => {
        onComplete(name.trim() || 'Friend')
    }

    return (
        <div className="onboarding-overlay">
            <div className="onboarding-bg">
                <div className="bg-blob bg-blob-1" />
                <div className="bg-blob bg-blob-2" />
                <div className="bg-blob bg-blob-3" />
            </div>

            <div className="onboarding-container">
                <AnimatePresence mode="wait">
                    {!isLast ? (
                        <motion.div key={step}
                            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.3 }}
                            className="onboarding-card"
                        >
                            <div className="onboarding-emoji">{steps[step].emoji}</div>
                            <h2 className="onboarding-title">{steps[step].title}</h2>
                            <p className="onboarding-desc">{steps[step].desc}</p>

                            {/* Progress Dots */}
                            <div className="onboarding-dots">
                                {steps.map((_, i) => (
                                    <div key={i} className={`onboarding-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
                                ))}
                            </div>

                            <button className="btn btn-primary btn-lg" onClick={() => setStep(step + 1)}>
                                {step === steps.length - 1 ? 'Almost Done' : 'Next'} <ArrowRight size={18} />
                            </button>

                            {step > 0 && (
                                <button className="btn btn-ghost" onClick={() => setStep(step - 1)} style={{ marginTop: 8 }}>
                                    Back
                                </button>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div key="name"
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className="onboarding-card"
                        >
                            <div className="onboarding-emoji"><Sparkles size={48} style={{ color: 'var(--accent-amber)' }} /></div>
                            <h2 className="onboarding-title">What should we call you?</h2>
                            <p className="onboarding-desc">This helps us personalize your experience.</p>

                            <input
                                type="text"
                                className="input-field"
                                placeholder="Your name..."
                                value={name}
                                onChange={e => setName(e.target.value)}
                                maxLength={30}
                                style={{ textAlign: 'center', fontSize: '1.1rem', marginBottom: 20 }}
                                autoFocus
                            />

                            <button className="btn btn-primary btn-lg" onClick={handleFinish}>
                                Let's Begin! 🚀
                            </button>

                            <button className="btn btn-ghost" onClick={() => setStep(step - 1)} style={{ marginTop: 8 }}>
                                Back
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
