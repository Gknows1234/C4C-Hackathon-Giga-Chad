/* ============================================================
   MoodBridge — Application Logic
   ============================================================ */

(function () {
    'use strict';

    // ===================== DATA CONSTANTS =====================

    const MOOD_MAP = {
        amazing: { emoji: '🤩', value: 7, color: '#f59e0b' },
        happy:   { emoji: '😊', value: 6, color: '#22c55e' },
        calm:    { emoji: '😌', value: 5, color: '#14b8a6' },
        neutral: { emoji: '😐', value: 4, color: '#3b82f6' },
        anxious: { emoji: '😰', value: 3, color: '#a855f7' },
        sad:     { emoji: '😢', value: 2, color: '#6366f1' },
        angry:   { emoji: '😠', value: 1, color: '#ef4444' }
    };

    const CONNECTION_PROMPTS = [
        "Send a 'thinking of you' message to someone you haven't talked to in a while.",
        "Call a family member and ask them about their day — really listen.",
        "Write a short thank-you note (text or paper) to someone who helped you recently.",
        "Share a memory with a friend that made you smile.",
        "Ask a coworker how they're really doing — beyond 'fine'.",
        "Send an encouraging voice note to a friend going through a tough time.",
        "Invite someone for a walk, coffee, or virtual hangout this week.",
        "Tell someone specific what you appreciate about them.",
        "Reach out to a mentor or teacher who made a difference in your life.",
        "Share a song, article, or meme with someone because it reminded you of them.",
        "Text three friends a genuine compliment right now.",
        "Plan a surprise — even a small one — for someone you care about.",
        "Ask someone about a hobby or passion of theirs you want to learn more about.",
        "Write down three qualities you love about your closest friend and share it with them.",
        "Reconnect with a neighbor — bring them something small or just say hello.",
        "Start a group chat to plan a future get-together.",
        "Send a 'good morning' text to somebody who might need it.",
        "Share a photo that captures a happy moment you shared with someone."
    ];

    const AFFIRMATIONS = [
        '"You are worthy of love, connection, and belonging."',
        '"Your feelings are valid, and it\'s okay to feel them."',
        '"You bring something unique and valuable to the world."',
        '"Progress, not perfection, is what matters."',
        '"You deserve rest and compassion — especially from yourself."',
        '"The people in your life are lucky to have you."',
        '"It\'s okay to ask for help — that\'s a sign of strength."',
        '"You are more resilient than you know."',
        '"Today is a new chance to be kind — to yourself and others."',
        '"Your presence makes a difference to those around you."',
        '"Small steps still move you forward."',
        '"You are enough, exactly as you are right now."',
        '"Connection is a superpower — nurture it."',
        '"Gratitude turns what you have into enough."',
        '"Breathing deeply is a gift you can give yourself anytime."'
    ];

    const BREATHING_TECHNIQUES = {
        '478':    { inhale: 4, hold: 7, exhale: 8, name: '4-7-8 Relaxation' },
        'box':    { inhale: 4, hold: 4, exhale: 4, holdAfter: 4, name: 'Box Breathing' },
        'simple': { inhale: 4, hold: 0, exhale: 6, name: 'Simple Calm' }
    };

    // ===================== STORAGE HELPERS =====================

    function getData(key, fallback) {
        try {
            var stored = localStorage.getItem('moodbridge_' + key);
            return stored ? JSON.parse(stored) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function setData(key, value) {
        try {
            localStorage.setItem('moodbridge_' + key, JSON.stringify(value));
        } catch (e) {
            // silently fail
        }
    }

    // ===================== STATE =====================

    var moodLogs = getData('moodLogs', []);
    var journalEntries = getData('journalEntries', []);
    var breathSessions = getData('breathSessions', 0);
    var connectionsDone = getData('connectionsDone', 0);
    var selectedMood = null;
    var breatheInterval = null;
    var breatheTimeout = null;
    var currentTechnique = '478';
    var breathCycles = 0;
    var affirmationIndex = Math.floor(Math.random() * AFFIRMATIONS.length);

    // ===================== DOM REFS =====================

    var $ = function (sel) { return document.querySelector(sel); };
    var $$ = function (sel) { return document.querySelectorAll(sel); };

    // ===================== TAB NAVIGATION =====================

    function initTabs() {
        var tabBtns = $$('.tab-btn');
        tabBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var tab = btn.getAttribute('data-tab');
                switchTab(tab);
            });
        });

        // Dashboard shortcut
        $('#btn-log-mood-shortcut').addEventListener('click', function () {
            switchTab('mood');
        });
    }

    function switchTab(tabName) {
        $$('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
        $$('.tab-content').forEach(function (c) { c.classList.remove('active'); });

        var btn = $('[data-tab="' + tabName + '"]');
        var content = $('#content-' + tabName);
        if (btn) btn.classList.add('active');
        if (content) {
            content.classList.add('active');
            // Re-trigger animation
            content.style.animation = 'none';
            content.offsetHeight; // force reflow
            content.style.animation = '';
        }

        // Redraw chart when mood tab opens
        if (tabName === 'mood') {
            setTimeout(drawMoodChart, 100);
        }
    }

    // ===================== DASHBOARD =====================

    function updateDashboard() {
        // Greeting based on time
        var hour = new Date().getHours();
        var greeting = 'Good ';
        if (hour < 12) greeting += 'Morning! ☀️';
        else if (hour < 17) greeting += 'Afternoon! 🌤️';
        else if (hour < 21) greeting += 'Evening! 🌅';
        else greeting += 'Night! 🌙';
        $('#greeting-text').textContent = greeting;

        // Date
        var now = new Date();
        var options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        $('#date-text').textContent = now.toLocaleDateString('en-US', options);

        // Streak
        var streak = calculateStreak();
        $('#streak-count').textContent = streak;

        // Today's mood
        var todayMood = getTodayMood();
        if (todayMood) {
            var info = MOOD_MAP[todayMood.mood];
            $('#today-mood-display').innerHTML =
                '<span class="today-mood-emoji">' + info.emoji + '</span>' +
                '<span class="today-mood-label">' + capitalize(todayMood.mood) + '</span>';
        } else {
            $('#today-mood-display').innerHTML =
                '<span class="today-mood-emoji">—</span>' +
                '<span class="today-mood-label">Not logged yet</span>';
        }

        // Affirmation
        $('#dashboard-affirmation').textContent = AFFIRMATIONS[affirmationIndex];

        // Stats
        $('#total-moods').textContent = moodLogs.length;
        $('#total-entries').textContent = journalEntries.length;
        $('#total-breaths').textContent = breathSessions;
    }

    function getTodayMood() {
        var today = new Date().toDateString();
        for (var i = moodLogs.length - 1; i >= 0; i--) {
            if (new Date(moodLogs[i].timestamp).toDateString() === today) {
                return moodLogs[i];
            }
        }
        return null;
    }

    function calculateStreak() {
        if (moodLogs.length === 0) return 0;

        var dates = [];
        moodLogs.forEach(function (log) {
            var d = new Date(log.timestamp).toDateString();
            if (dates.indexOf(d) === -1) dates.push(d);
        });

        dates.sort(function (a, b) { return new Date(b) - new Date(a); });

        var streak = 0;
        var checkDate = new Date();
        checkDate.setHours(0, 0, 0, 0);

        // Check if today is logged, if not, start from yesterday
        if (dates[0] !== checkDate.toDateString()) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        for (var i = 0; i < dates.length; i++) {
            if (dates[i] === checkDate.toDateString()) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    // ===================== MOOD TRACKER =====================

    function initMoodTracker() {
        $$('.mood-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var mood = btn.getAttribute('data-mood');
                selectMood(mood, btn);
            });
        });

        $('#btn-save-mood').addEventListener('click', saveMood);

        renderMoodLog();
        setTimeout(drawMoodChart, 200);
    }

    function selectMood(mood, btn) {
        $$('.mood-btn').forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        selectedMood = mood;
        $('#mood-note-section').style.display = 'block';
        $('#mood-confirmation').style.display = 'none';
    }

    function saveMood() {
        if (!selectedMood) return;

        var note = $('#mood-note').value.trim();
        var entry = {
            mood: selectedMood,
            note: note,
            timestamp: new Date().toISOString()
        };

        moodLogs.push(entry);
        setData('moodLogs', moodLogs);

        // Reset UI
        selectedMood = null;
        $$('.mood-btn').forEach(function (b) { b.classList.remove('selected'); });
        $('#mood-note').value = '';
        $('#mood-note-section').style.display = 'none';
        $('#mood-confirmation').style.display = 'block';
        setTimeout(function () {
            $('#mood-confirmation').style.display = 'none';
        }, 3000);

        renderMoodLog();
        drawMoodChart();
        updateDashboard();
    }

    function renderMoodLog() {
        var container = $('#mood-log-list');
        if (moodLogs.length === 0) {
            container.innerHTML = '<p class="empty-state">No moods logged yet. Start tracking above!</p>';
            return;
        }

        var html = '';
        var recent = moodLogs.slice().reverse().slice(0, 20);
        recent.forEach(function (log, idx) {
            var info = MOOD_MAP[log.mood];
            var time = formatTime(log.timestamp);
            var noteHtml = log.note ? '<div class="mood-log-note">' + escapeHtml(log.note) + '</div>' : '';
            var realIdx = moodLogs.length - 1 - idx;
            html +=
                '<div class="mood-log-item">' +
                    '<span class="mood-log-emoji">' + info.emoji + '</span>' +
                    '<div class="mood-log-details">' +
                        '<div class="mood-log-name">' + capitalize(log.mood) + '</div>' +
                        noteHtml +
                    '</div>' +
                    '<span class="mood-log-time">' + time + '</span>' +
                    '<button class="mood-log-delete" data-idx="' + realIdx + '" title="Delete">✕</button>' +
                '</div>';
        });
        container.innerHTML = html;

        // Delete handlers
        container.querySelectorAll('.mood-log-delete').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = parseInt(btn.getAttribute('data-idx'));
                moodLogs.splice(idx, 1);
                setData('moodLogs', moodLogs);
                renderMoodLog();
                drawMoodChart();
                updateDashboard();
            });
        });
    }

    // ===================== MOOD CHART (Canvas) =====================

    function drawMoodChart() {
        var canvas = $('#mood-chart');
        if (!canvas) return;

        var ctx = canvas.getContext('2d');
        var dpr = window.devicePixelRatio || 1;
        var rect = canvas.parentElement.getBoundingClientRect();
        var w = rect.width || 700;
        var h = 280;

        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, w, h);

        // Gather last 14 days
        var days = [];
        for (var i = 13; i >= 0; i--) {
            var d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0);
            days.push(d);
        }

        // Average mood per day
        var dayData = days.map(function (day) {
            var dayStr = day.toDateString();
            var dayLogs = moodLogs.filter(function (log) {
                return new Date(log.timestamp).toDateString() === dayStr;
            });
            if (dayLogs.length === 0) return null;
            var sum = dayLogs.reduce(function (s, l) { return s + MOOD_MAP[l.mood].value; }, 0);
            return {
                avg: sum / dayLogs.length,
                mood: dayLogs[dayLogs.length - 1].mood
            };
        });

        var paddingLeft = 30;
        var paddingRight = 16;
        var paddingTop = 20;
        var paddingBottom = 40;
        var chartW = w - paddingLeft - paddingRight;
        var chartH = h - paddingTop - paddingBottom;

        // Grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        for (var v = 1; v <= 7; v++) {
            var y = paddingTop + chartH - ((v - 1) / 6) * chartH;
            ctx.beginPath();
            ctx.moveTo(paddingLeft, y);
            ctx.lineTo(w - paddingRight, y);
            ctx.stroke();
        }

        // Y-axis labels
        var yLabels = ['😠', '😢', '😰', '😐', '😌', '😊', '🤩'];
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (var v = 0; v < 7; v++) {
            var y = paddingTop + chartH - (v / 6) * chartH + 5;
            ctx.fillText(yLabels[v], paddingLeft - 6, y);
        }

        // X-axis labels
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.font = '10px Inter, sans-serif';
        days.forEach(function (d, i) {
            var x = paddingLeft + (i / 13) * chartW;
            var label = (d.getMonth() + 1) + '/' + d.getDate();
            ctx.fillText(label, x, h - 10);
        });

        // Collect valid points
        var points = [];
        dayData.forEach(function (d, i) {
            if (d !== null) {
                var x = paddingLeft + (i / 13) * chartW;
                var y = paddingTop + chartH - ((d.avg - 1) / 6) * chartH;
                points.push({ x: x, y: y, mood: d.mood, avg: d.avg });
            }
        });

        if (points.length === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.font = '14px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Log some moods to see your chart!', w / 2, h / 2);
            return;
        }

        // Draw line
        if (points.length > 1) {
            // Gradient fill below line
            var gradient = ctx.createLinearGradient(0, paddingTop, 0, paddingTop + chartH);
            gradient.addColorStop(0, 'rgba(168, 85, 247, 0.2)');
            gradient.addColorStop(1, 'rgba(168, 85, 247, 0.0)');

            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (var i = 1; i < points.length; i++) {
                var cpx = (points[i - 1].x + points[i].x) / 2;
                ctx.bezierCurveTo(cpx, points[i - 1].y, cpx, points[i].y, points[i].x, points[i].y);
            }
            // fill area
            var fillPath = new Path2D();
            fillPath.moveTo(points[0].x, points[0].y);
            for (var i = 1; i < points.length; i++) {
                var cpx = (points[i - 1].x + points[i].x) / 2;
                fillPath.bezierCurveTo(cpx, points[i - 1].y, cpx, points[i].y, points[i].x, points[i].y);
            }
            fillPath.lineTo(points[points.length - 1].x, paddingTop + chartH);
            fillPath.lineTo(points[0].x, paddingTop + chartH);
            fillPath.closePath();
            ctx.fillStyle = gradient;
            ctx.fill(fillPath);

            // stroke line
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (var i = 1; i < points.length; i++) {
                var cpx = (points[i - 1].x + points[i].x) / 2;
                ctx.bezierCurveTo(cpx, points[i - 1].y, cpx, points[i].y, points[i].x, points[i].y);
            }
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }

        // Draw dots
        points.forEach(function (p) {
            var color = MOOD_MAP[p.mood] ? MOOD_MAP[p.mood].color : '#a855f7';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#0a0a1a';
            ctx.lineWidth = 2;
            ctx.stroke();
        });
    }

    // ===================== GRATITUDE JOURNAL =====================

    function initJournal() {
        var input = $('#journal-input');
        var charCount = $('#journal-char-count');

        input.addEventListener('input', function () {
            charCount.textContent = input.value.length + '/500';
        });

        $('#btn-save-journal').addEventListener('click', function () {
            var text = input.value.trim();
            if (!text) return;

            var entry = {
                text: text,
                timestamp: new Date().toISOString()
            };

            journalEntries.push(entry);
            setData('journalEntries', journalEntries);
            input.value = '';
            charCount.textContent = '0/500';
            renderJournalEntries();
            updateDashboard();
        });

        renderJournalEntries();
    }

    function renderJournalEntries() {
        var container = $('#journal-entries-list');
        if (journalEntries.length === 0) {
            container.innerHTML = '<p class="empty-state">No entries yet. What are you grateful for?</p>';
            return;
        }

        var html = '';
        var entries = journalEntries.slice().reverse();
        entries.forEach(function (entry, idx) {
            var realIdx = journalEntries.length - 1 - idx;
            var date = formatTime(entry.timestamp);
            html +=
                '<div class="journal-entry">' +
                    '<div class="journal-entry-header">' +
                        '<span class="journal-entry-date">🕊️ ' + date + '</span>' +
                        '<button class="journal-entry-delete" data-idx="' + realIdx + '" title="Delete">✕</button>' +
                    '</div>' +
                    '<p class="journal-entry-text">' + escapeHtml(entry.text) + '</p>' +
                '</div>';
        });
        container.innerHTML = html;

        container.querySelectorAll('.journal-entry-delete').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = parseInt(btn.getAttribute('data-idx'));
                journalEntries.splice(idx, 1);
                setData('journalEntries', journalEntries);
                renderJournalEntries();
                updateDashboard();
            });
        });
    }

    // ===================== BREATHING EXERCISE =====================

    function initBreathe() {
        $$('.technique-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                $$('.technique-btn').forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                currentTechnique = btn.getAttribute('data-technique');
                stopBreathing();
            });
        });

        $('#btn-breathe-start').addEventListener('click', startBreathing);
        $('#btn-breathe-stop').addEventListener('click', stopBreathing);
    }

    function startBreathing() {
        var tech = BREATHING_TECHNIQUES[currentTechnique];
        breathCycles = 0;
        $('#breathe-cycles').textContent = '0';
        $('#btn-breathe-start').style.display = 'none';
        $('#btn-breathe-stop').style.display = '';
        $('#breathe-ring').classList.add('active');

        runBreathCycle(tech);
    }

    function runBreathCycle(tech) {
        var circle = $('#breathe-circle');
        var instruction = $('#breathe-instruction');
        var timer = $('#breathe-timer');

        // Phase 1: Inhale
        circle.className = 'breathe-circle inhale';
        circle.style.transition = 'transform ' + tech.inhale + 's ease-in-out';
        instruction.textContent = 'Breathe In';
        countDown(timer, tech.inhale, function () {

            // Phase 2: Hold (if > 0)
            if (tech.hold > 0) {
                circle.className = 'breathe-circle hold';
                instruction.textContent = 'Hold';
                countDown(timer, tech.hold, function () {
                    doExhale(tech, circle, instruction, timer);
                });
            } else {
                doExhale(tech, circle, instruction, timer);
            }
        });
    }

    function doExhale(tech, circle, instruction, timer) {
        circle.className = 'breathe-circle exhale';
        circle.style.transition = 'transform ' + tech.exhale + 's ease-in-out';
        instruction.textContent = 'Breathe Out';
        countDown(timer, tech.exhale, function () {

            // Phase 4: Hold after exhale (box breathing)
            if (tech.holdAfter && tech.holdAfter > 0) {
                circle.className = 'breathe-circle hold';
                instruction.textContent = 'Hold';
                countDown(timer, tech.holdAfter, function () {
                    finishCycle(tech);
                });
            } else {
                finishCycle(tech);
            }
        });
    }

    function finishCycle(tech) {
        breathCycles++;
        $('#breathe-cycles').textContent = breathCycles;

        // Check if still running
        if ($('#btn-breathe-stop').style.display !== 'none') {
            runBreathCycle(tech);
        }
    }

    function countDown(el, seconds, callback) {
        var remaining = seconds;
        el.textContent = remaining;

        breatheInterval = setInterval(function () {
            remaining--;
            if (remaining <= 0) {
                clearInterval(breatheInterval);
                el.textContent = '';
                if (callback) callback();
            } else {
                el.textContent = remaining;
            }
        }, 1000);
    }

    function stopBreathing() {
        clearInterval(breatheInterval);
        clearTimeout(breatheTimeout);
        var circle = $('#breathe-circle');
        circle.className = 'breathe-circle';
        circle.style.transition = 'transform 0.5s ease';
        $('#breathe-instruction').textContent = 'Start';
        $('#breathe-timer').textContent = '';
        $('#btn-breathe-start').style.display = '';
        $('#btn-breathe-stop').style.display = 'none';
        $('#breathe-ring').classList.remove('active');

        if (breathCycles > 0) {
            breathSessions++;
            setData('breathSessions', breathSessions);
            updateDashboard();
        }
        breathCycles = 0;
        $('#breathe-cycles').textContent = '0';
    }

    // ===================== CONNECT TAB =====================

    function initConnect() {
        var promptIdx = -1;

        $('#btn-get-prompt').addEventListener('click', function () {
            promptIdx = (promptIdx + 1) % CONNECTION_PROMPTS.length;
            // shuffle on first click
            if (promptIdx === 0) shuffleArray(CONNECTION_PROMPTS);
            $('#connect-prompt-text').textContent = CONNECTION_PROMPTS[promptIdx];
            $('#btn-done-prompt').style.display = '';
        });

        $('#btn-done-prompt').addEventListener('click', function () {
            connectionsDone++;
            setData('connectionsDone', connectionsDone);
            $('#connect-prompt-text').textContent = '🎉 Awesome! You just strengthened a connection. Keep it up!';
            $('#btn-done-prompt').style.display = 'none';
        });

        // Affirmations
        $('#affirmation-display').textContent = AFFIRMATIONS[affirmationIndex];

        $('#btn-next-affirmation').addEventListener('click', function () {
            affirmationIndex = (affirmationIndex + 1) % AFFIRMATIONS.length;
            $('#affirmation-display').textContent = AFFIRMATIONS[affirmationIndex];
            $('#dashboard-affirmation').textContent = AFFIRMATIONS[affirmationIndex];
        });
    }

    // ===================== UTILITIES =====================

    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatTime(isoStr) {
        var d = new Date(isoStr);
        var now = new Date();
        var diff = now - d;
        var mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return mins + 'm ago';
        var hours = Math.floor(mins / 60);
        if (hours < 24) return hours + 'h ago';
        var days = Math.floor(hours / 24);
        if (days < 7) return days + 'd ago';
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    function shuffleArray(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
    }

    // ===================== INIT =====================

    function init() {
        initTabs();
        updateDashboard();
        initMoodTracker();
        initJournal();
        initBreathe();
        initConnect();

        // Redraw chart on resize
        window.addEventListener('resize', function () {
            drawMoodChart();
        });
    }

    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
