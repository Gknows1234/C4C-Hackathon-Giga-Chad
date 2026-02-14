import { motion } from 'framer-motion'
import { X, AlertTriangle } from 'lucide-react'
import { NAV_SECTIONS, CRISIS_RESOURCES } from './data'

export default function Sidebar({ activeTab, onTabChange, isOpen, onClose }) {
    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={onClose}
                    style={{
                        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                        background: 'rgba(0,0,0,0.6)', zIndex: 199,
                        display: 'none',
                    }}
                    className="sidebar-overlay"
                />
            )}

            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                {/* Logo */}
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <span style={{ fontSize: '1.6rem' }}>🌉</span>
                        <span className="sidebar-logo-text">MoodBridge</span>
                    </div>
                    <button className="sidebar-close" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {NAV_SECTIONS.map((section, si) => (
                        <div key={si} className="sidebar-section">
                            {section.title && (
                                <div className="sidebar-section-title">{section.title}</div>
                            )}
                            {section.items.map(item => (
                                <button
                                    key={item.key}
                                    className={`sidebar-item ${activeTab === item.key ? 'active' : ''}`}
                                    onClick={() => { onTabChange(item.key); onClose(); }}
                                >
                                    <span className="sidebar-item-icon">{item.icon}</span>
                                    <span className="sidebar-item-label">{item.label}</span>
                                    {activeTab === item.key && (
                                        <motion.div className="sidebar-active-indicator" layoutId="activeTab" />
                                    )}
                                </button>
                            ))}
                        </div>
                    ))}
                </nav>

                {/* Crisis Resources */}
                <div className="sidebar-crisis">
                    <div className="sidebar-crisis-header">
                        <AlertTriangle size={14} />
                        <span>Need Help?</span>
                    </div>
                    <div className="sidebar-crisis-body">
                        <p>If you're in crisis, you're not alone.</p>
                        {CRISIS_RESOURCES.slice(0, 3).map((r, i) => (
                            <div key={i} className="sidebar-crisis-item">
                                <strong>{r.name}</strong>
                                <span>{r.number}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </aside>
        </>
    )
}
