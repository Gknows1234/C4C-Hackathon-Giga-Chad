import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Bar } from 'react-chartjs-2'
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend
} from 'chart.js'
import { TrendingUp, TrendingDown, Minus, Calendar, Tag, Brain, BarChart3 } from 'lucide-react'
import { MOODS, MOOD_MAP, TAGS } from './data'
import { format, subDays, startOfDay, getDay } from 'date-fns'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const cardVar = {
    hidden: { opacity: 0, y: 16 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4 } }),
}

export default function Insights({ moods }) {
    // ---- Core Stats ----
    const stats = useMemo(() => {
        if (moods.length === 0) return null

        const counts = {}
        const tagCounts = {}
        const dayOfWeekSums = Array(7).fill(0)
        const dayOfWeekCounts = Array(7).fill(0)
        let totalValue = 0

        moods.forEach(m => {
            const info = MOOD_MAP[m.mood]
            if (!info) return
            counts[m.mood] = (counts[m.mood] || 0) + 1
            totalValue += info.value

            const d = new Date(m.timestamp)
            const dow = getDay(d)
            dayOfWeekSums[dow] += info.value
            dayOfWeekCounts[dow] += 1

            if (m.tags) {
                m.tags.forEach(t => {
                    if (!tagCounts[t]) tagCounts[t] = { sum: 0, count: 0 }
                    tagCounts[t].sum += info.value
                    tagCounts[t].count += 1
                })
            }
        })

        const avgMood = totalValue / moods.length
        const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
        const leastCommon = Object.entries(counts).sort((a, b) => a[1] - b[1])[0]

        // Day of week averages
        const dayAvgs = dayOfWeekSums.map((s, i) => dayOfWeekCounts[i] > 0 ? s / dayOfWeekCounts[i] : 0)
        const bestDayIdx = dayAvgs.indexOf(Math.max(...dayAvgs.filter(v => v > 0)))

        // Trend (last 7 vs previous 7)
        const now = new Date()
        const last7 = moods.filter(m => new Date(m.timestamp) >= subDays(now, 7))
        const prev7 = moods.filter(m => {
            const d = new Date(m.timestamp)
            return d >= subDays(now, 14) && d < subDays(now, 7)
        })
        const last7Avg = last7.length > 0 ? last7.reduce((s, m) => s + (MOOD_MAP[m.mood]?.value || 4), 0) / last7.length : 0
        const prev7Avg = prev7.length > 0 ? prev7.reduce((s, m) => s + (MOOD_MAP[m.mood]?.value || 4), 0) / prev7.length : 0
        const trendDiff = last7Avg - prev7Avg

        // Tag correlations
        const tagCorrelations = Object.entries(tagCounts)
            .map(([tag, data]) => ({ tag, avg: data.sum / data.count, count: data.count }))
            .sort((a, b) => b.avg - a.avg)

        // Positive vs negative mood ratio
        const positive = moods.filter(m => (MOOD_MAP[m.mood]?.value || 4) >= 5).length
        const negative = moods.filter(m => (MOOD_MAP[m.mood]?.value || 4) <= 3).length

        return {
            avgMood, mostCommon, leastCommon, dayAvgs, bestDayIdx,
            trendDiff, last7Avg, prev7Avg, tagCorrelations,
            positive, negative, neutral: moods.length - positive - negative,
            totalMoods: moods.length
        }
    }, [moods])

    // ---- Weekly Chart ----
    const weeklyChartData = useMemo(() => {
        if (!stats) return null
        return {
            labels: DAYS_OF_WEEK,
            datasets: [{
                label: 'Avg Mood',
                data: stats.dayAvgs,
                backgroundColor: stats.dayAvgs.map((v, i) => i === stats.bestDayIdx ? 'rgba(168,85,247,0.8)' : 'rgba(168,85,247,0.3)'),
                borderRadius: 8,
                borderSkipped: false,
            }]
        }
    }, [stats])

    const weeklyChartOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(12,12,36,0.9)', borderColor: 'rgba(168,85,247,0.3)', borderWidth: 1,
                titleColor: '#f0f0f8', bodyColor: '#a0a0c0', padding: 12, cornerRadius: 10,
                callbacks: {
                    label: (ctx) => {
                        const val = ctx.parsed.y
                        const mood = MOODS.find(m => m.value === Math.round(val))
                        return mood ? `${mood.emoji} ${val.toFixed(1)}` : val.toFixed(1)
                    }
                }
            }
        },
        scales: {
            x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.3)' } },
            y: {
                min: 0, max: 7.5,
                grid: { color: 'rgba(255,255,255,0.03)' },
                ticks: {
                    color: 'rgba(255,255,255,0.2)', stepSize: 1,
                    callback: (v) => { const m = MOODS.find(x => x.value === v); return m ? m.emoji : '' }
                }
            }
        }
    }

    // ---- 30-day Heatmap ----
    const heatmapData = useMemo(() => {
        const days = []
        for (let i = 29; i >= 0; i--) {
            const d = startOfDay(subDays(new Date(), i))
            const dayStr = d.toDateString()
            const dayMoods = moods.filter(m => new Date(m.timestamp).toDateString() === dayStr)
            const avg = dayMoods.length > 0 ? dayMoods.reduce((s, m) => s + (MOOD_MAP[m.mood]?.value || 4), 0) / dayMoods.length : null
            days.push({ date: d, avg, count: dayMoods.length })
        }
        return days
    }, [moods])

    const getHeatColor = (val) => {
        if (val === null) return 'rgba(255,255,255,0.03)'
        if (val >= 6) return '#22c55e'
        if (val >= 5) return '#14b8a6'
        if (val >= 4) return '#3b82f6'
        if (val >= 3) return '#a855f7'
        if (val >= 2) return '#6366f1'
        return '#ef4444'
    }

    if (!stats) {
        return (
            <div>
                <div className="section-header">
                    <h2>Mood Insights</h2>
                    <p>AI-powered analysis of your emotional patterns</p>
                </div>
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">📊</div>
                        <p>Log some moods first to unlock personalized insights!</p>
                    </div>
                </div>
            </div>
        )
    }

    const trendIcon = stats.trendDiff > 0.3 ? <TrendingUp size={18} style={{ color: '#22c55e' }} /> :
        stats.trendDiff < -0.3 ? <TrendingDown size={18} style={{ color: '#ef4444' }} /> :
            <Minus size={18} style={{ color: '#3b82f6' }} />

    const trendLabel = stats.trendDiff > 0.3 ? 'Improving' : stats.trendDiff < -0.3 ? 'Declining' : 'Stable'
    const trendColor = stats.trendDiff > 0.3 ? '#22c55e' : stats.trendDiff < -0.3 ? '#ef4444' : '#3b82f6'

    return (
        <div>
            <div className="section-header">
                <h2>Mood Insights</h2>
                <p>AI-powered analysis of your emotional patterns</p>
            </div>

            {/* Key Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 16 }}>
                {[
                    { label: 'Avg Mood', value: stats.avgMood.toFixed(1), emoji: MOODS.find(m => m.value === Math.round(stats.avgMood))?.emoji || '😐', bg: 'rgba(168,85,247,0.06)' },
                    { label: 'Most Common', value: MOOD_MAP[stats.mostCommon[0]]?.label, emoji: MOOD_MAP[stats.mostCommon[0]]?.emoji, bg: 'rgba(34,197,94,0.06)' },
                    { label: 'Best Day', value: DAYS_OF_WEEK[stats.bestDayIdx], emoji: '📅', bg: 'rgba(59,130,246,0.06)' },
                    { label: '7-Day Trend', value: trendLabel, emoji: null, icon: trendIcon, bg: `${trendColor}11` },
                ].map((item, i) => (
                    <motion.div key={item.label} className="card" custom={i} variants={cardVar} initial="hidden" animate="visible"
                        style={{ textAlign: 'center', background: item.bg, padding: 18 }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{item.emoji || item.icon}</div>
                        <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{item.value}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 700, marginTop: 2 }}>{item.label}</div>
                    </motion.div>
                ))}
            </div>

            {/* Mood Ratio */}
            <motion.div className="card" custom={4} variants={cardVar} initial="hidden" animate="visible">
                <div className="card-title"><Brain size={18} /> Mood Balance</div>
                <div style={{ display: 'flex', gap: 4, height: 28, borderRadius: 14, overflow: 'hidden', marginBottom: 12 }}>
                    {stats.positive > 0 && <div style={{ flex: stats.positive, background: 'var(--accent-green)', borderRadius: '14px 0 0 14px', transition: 'flex 0.5s' }} />}
                    {stats.neutral > 0 && <div style={{ flex: stats.neutral, background: 'var(--accent-blue)' }} />}
                    {stats.negative > 0 && <div style={{ flex: stats.negative, background: 'var(--accent-red)', borderRadius: '0 14px 14px 0', transition: 'flex 0.5s' }} />}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <span>🟢 Positive: {Math.round(stats.positive / stats.totalMoods * 100)}%</span>
                    <span>🔵 Neutral: {Math.round(stats.neutral / stats.totalMoods * 100)}%</span>
                    <span>🔴 Negative: {Math.round(stats.negative / stats.totalMoods * 100)}%</span>
                </div>
            </motion.div>

            {/* 30-Day Heatmap */}
            <motion.div className="card" custom={5} variants={cardVar} initial="hidden" animate="visible">
                <div className="card-title"><Calendar size={18} /> 30-Day Mood Heatmap</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4 }}>
                    {heatmapData.map((d, i) => (
                        <div key={i} title={`${format(d.date, 'MMM d')}: ${d.avg !== null ? `${d.avg.toFixed(1)} (${d.count} logs)` : 'No data'}`}
                            style={{
                                aspectRatio: '1', borderRadius: 6,
                                background: getHeatColor(d.avg),
                                opacity: d.avg !== null ? 0.9 : 0.3,
                                transition: 'all 0.2s', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.55rem', color: 'rgba(255,255,255,0.6)', fontWeight: 600,
                            }}>
                            {format(d.date, 'd')}
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 12, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    <span>🟢 Great</span><span>🔵 Okay</span><span>🟣 Mixed</span><span>🔴 Tough</span><span>⬛ No data</span>
                </div>
            </motion.div>

            {/* Weekly Chart */}
            <motion.div className="card" custom={6} variants={cardVar} initial="hidden" animate="visible">
                <div className="card-title"><BarChart3 size={18} /> Mood by Day of Week</div>
                <div style={{ height: 220 }}>
                    {weeklyChartData && <Bar data={weeklyChartData} options={weeklyChartOptions} />}
                </div>
            </motion.div>

            {/* Tag Correlations */}
            {stats.tagCorrelations.length > 0 && (
                <motion.div className="card" custom={7} variants={cardVar} initial="hidden" animate="visible">
                    <div className="card-title"><Tag size={18} /> How Activities Affect Your Mood</div>
                    {stats.tagCorrelations.map((tc, i) => {
                        const tagInfo = TAGS.find(t => t.key === tc.tag)
                        const pct = Math.round((tc.avg / 7) * 100)
                        return (
                            <div key={tc.tag} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < stats.tagCorrelations.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                                <span style={{ fontSize: '1.1rem', width: 30, textAlign: 'center' }}>{tagInfo?.emoji || '📌'}</span>
                                <span style={{ width: 100, fontSize: '0.85rem', fontWeight: 600 }}>{tagInfo?.label || tc.tag}</span>
                                <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: i * 0.1 }}
                                        style={{ height: '100%', borderRadius: 4, background: `hsl(${pct * 1.2}, 70%, 55%)` }} />
                                </div>
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: 60, textAlign: 'right' }}>
                                    {tc.avg.toFixed(1)} / 7 ({tc.count})
                                </span>
                            </div>
                        )
                    })}
                </motion.div>
            )}
        </div>
    )
}
