// components/dashboard.js — User Dashboard View

export function renderDashboard(userProfile) {
    const currentLevel = Math.floor(userProfile.xp / 500) + 1;
    const nextLevelXP = currentLevel * 500;
    const prevLevelXP = (currentLevel - 1) * 500;
    const progressPercent = Math.min(100, Math.round(((userProfile.xp - prevLevelXP) / 500) * 100));

    const weakAreasHtml = userProfile.weakAreas && userProfile.weakAreas.length > 0
        ? userProfile.weakAreas.map(area => `<span class="weak-badge"><i data-lucide="alert-circle"></i> ${area}</span>`).join("")
        : `<span class="text-secondary" style="font-size:0.9rem;">No weak areas identified yet! Keep practicing.</span>`;

    const lessonsCompletedCount = userProfile.sessionHistory ? userProfile.sessionHistory.length : 0;

    return `
        <div class="dashboard-container">
            <!-- Hero Welcome Card -->
            <div class="glass-card dashboard-hero">
                <div class="hero-welcome">
                    <h1>Welcome back, ${userProfile.name || "Student"}! 👋</h1>
                    <p>Ready to level up your English fluency today?</p>
                </div>
                <div class="hero-action">
                    <button class="btn btn-primary" id="dashStartLessonBtn">
                        <i data-lucide="play-circle"></i> Start Daily Lesson
                    </button>
                </div>
            </div>

            <!-- Stats Overview Grid -->
            <div class="stats-grid">
                <div class="glass-card stat-card streak-card">
                    <div class="stat-icon-box">
                        <i data-lucide="zap"></i>
                    </div>
                    <div>
                        <div class="stat-value" id="dashStreakVal">${userProfile.streak || 0} Days</div>
                        <div class="stat-label">Daily Streak</div>
                    </div>
                </div>

                <div class="glass-card stat-card xp-card">
                    <div class="stat-icon-box">
                        <i data-lucide="coins"></i>
                    </div>
                    <div>
                        <div class="stat-value" id="dashXpVal">${userProfile.xp || 0} XP</div>
                        <div class="stat-label">Total Coins</div>
                    </div>
                </div>

                <div class="glass-card stat-card level-card">
                    <div class="stat-icon-box">
                        <i data-lucide="star"></i>
                    </div>
                    <div style="flex: 1;">
                        <div class="stat-value">Level ${currentLevel}</div>
                        <div class="stat-label">Progress to Level ${currentLevel + 1}</div>
                        <div class="progress-bar-container">
                            <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
                        </div>
                    </div>
                </div>

                <div class="glass-card stat-card lesson-card">
                    <div class="stat-icon-box">
                        <i data-lucide="award"></i>
                    </div>
                    <div>
                        <div class="stat-value">${lessonsCompletedCount} Sessions</div>
                        <div class="stat-label">Completed Practice</div>
                    </div>
                </div>
            </div>

            <!-- Main Layout Grid -->
            <div class="grid-main-side">
                <!-- Activities Card -->
                <div class="glass-card dashboard-activities">
                    <h2><i data-lucide="compass"></i> Recommended Activities</h2>
                    <div class="activities-list">
                        <!-- Free Talk -->
                        <div class="glass-card activity-card" data-target="voice-chat">
                            <div class="activity-header">
                                <span class="activity-badge">Mode 1</span>
                                <span class="xp-payout"><i data-lucide="coins"></i> +60 XP</span>
                            </div>
                            <h3>AI Voice Conversation</h3>
                            <p>Speak freely with Aria on topics like travel, hobbies, food, or career. Get instant inline grammar corrections.</p>
                            <div class="activity-footer">
                                <span class="text-secondary">Open conversation</span>
                                <i data-lucide="arrow-right" style="width: 16px; height: 16px;"></i>
                            </div>
                        </div>

                        <!-- Roleplay Scenarios -->
                        <div class="glass-card activity-card" data-target="roleplay">
                            <div class="activity-header">
                                <span class="activity-badge">Mode 2</span>
                                <span class="xp-payout"><i data-lucide="coins"></i> +40 XP</span>
                            </div>
                            <h3>Roleplay Scenarios</h3>
                            <p>Simulate situations like ordering coffee, renting a house, or taking a job interview in a supportive chat.</p>
                            <div class="activity-footer">
                                <span class="text-secondary">Choose scenario</span>
                                <i data-lucide="arrow-right" style="width: 16px; height: 16px;"></i>
                            </div>
                        </div>

                        <!-- Shadowing Drills -->
                        <div class="glass-card activity-card" data-target="drill">
                            <div class="activity-header">
                                <span class="activity-badge">Mode 4</span>
                                <span class="xp-payout"><i data-lucide="coins"></i> +30 XP</span>
                            </div>
                            <h3>Speaking Drills</h3>
                            <p>Improve pronunciation, connected speech reductions, word stress patterns, and difficult consonant sounds.</p>
                            <div class="activity-footer">
                                <span class="text-secondary">Practice drills</span>
                                <i data-lucide="arrow-right" style="width: 16px; height: 16px;"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Side Widget Card: Level & Weak Areas -->
                <div class="glass-card dashboard-side-panel">
                    <h3><i data-lucide="shield-alert" style="color: var(--danger); vertical-align: middle; margin-right: 0.5rem;"></i> Weak Areas</h3>
                    <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.75rem;">Aria has flagged these patterns from your conversations:</p>
                    <div class="weak-badges-container">
                        ${weakAreasHtml}
                    </div>

                    <h3 style="margin-top: 2rem;"><i data-lucide="history" style="color: var(--primary); vertical-align: middle; margin-right: 0.5rem;"></i> Session Logs</h3>
                    <div class="session-history-list" style="margin-top: 0.5rem; display: flex; flex-direction: column; gap: 0.5rem;">
                        ${userProfile.sessionHistory && userProfile.sessionHistory.length > 0
                            ? userProfile.sessionHistory.slice(-3).reverse().map(h => `
                                <div style="background: rgba(255,255,255,0.03); padding: 0.75rem; border-radius: 8px; border: 1px solid var(--border-color); font-size: 0.85rem;">
                                    <div style="display:flex; justify-content:space-between; font-weight:600;">
                                        <span>Practice Log</span>
                                        <span style="color:var(--success);">+${h.xp || 50} XP</span>
                                    </div>
                                    <div style="color:var(--text-secondary); margin-top:0.25rem;">${h.summary || "Completed a learning session"}</div>
                                </div>
                            `).join("")
                            : `<div style="font-size:0.85rem; color:var(--text-muted); text-align:center; padding:1rem;">Your practice history will appear here.</div>`
                        }
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function bindDashboardEvents(container, userProfile, navigateCallback) {
    // Start Lesson button in Hero
    const startLessonBtn = container.querySelector("#dashStartLessonBtn");
    if (startLessonBtn) {
        startLessonBtn.addEventListener("click", () => {
            navigateCallback("lesson");
        });
    }

    // Activity Cards click behavior
    const cards = container.querySelectorAll(".activity-card");
    cards.forEach(card => {
        card.addEventListener("click", () => {
            const target = card.getAttribute("data-target");
            navigateCallback(target);
        });
    });
}
