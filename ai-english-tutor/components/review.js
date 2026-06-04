// components/review.js — Mode 8: Progress Review & Coaching Session

import { speechService } from '../speech.js';

export function renderReview(reviewData) {
    // Default fallback review if none active
    const data = reviewData || {
        session_summary: "Completed lesson drills on vocabulary + practiced interactive speech segments.",
        scores: {
            pronunciation: 82,
            grammar: 75,
            fluency: 85,
            vocabulary: 80
        },
        strengths: [
            "Used complex sentences confidently during conversational exchanges",
            "Great pronunciation matching phonic target sentences"
        ],
        focus_areas: [
            "Past tense irregular verbs usage (went, saw)",
            "Connected speech reduction fluidity (wanna, gonna)"
        ],
        xp_earned: 90,
        streak_days: 7,
        next_lesson: "Describing Past Experiences (Intermediate Unit 3)",
        motivation: "Consistency is key! You are building a real habit. Keep practicing daily!"
    };

    return `
        <div class="glass-card" style="animation: fadeIn 0.4s ease-out; max-width: 800px; margin: 0 auto; padding: 2.5rem;">
            <div style="text-align:center; margin-bottom: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1.5rem;">
                <span class="activity-badge" style="background:rgba(139,92,246,0.15); color:var(--secondary);">Mode 8</span>
                <h1 style="font-size: 1.8rem; font-family: Outfit; font-weight:800; margin-top:0.5rem;">Performance Review & Coaching</h1>
                <p style="color:var(--text-secondary); margin-top:0.25rem;">Aria's tutoring evaluation and personalized recommendations.</p>
            </div>

            <!-- Summary Text -->
            <div class="glass-card" style="background:rgba(255,255,255,0.02); border-color: rgba(99,102,241,0.25); margin-bottom: 1.5rem;">
                <strong style="color:var(--primary); text-transform:uppercase; font-size:0.8rem; letter-spacing:0.05em; display:block; margin-bottom:0.5rem;">Practice Summary</strong>
                <p style="font-size:1.05rem; line-height:1.6;">${data.session_summary}</p>
            </div>

            <!-- Scores Ledger Box -->
            <h3 style="font-family:Outfit; margin-bottom: 1rem;">Fluency Index Metrics</h3>
            <div class="scorecard-grid" style="margin-bottom:2rem; grid-template-columns: repeat(4, 1fr);">
                <div class="scorecard-item">
                    <div class="scorecard-value" style="color:var(--accent);">${data.scores.pronunciation}%</div>
                    <div class="scorecard-label">Pronunciation</div>
                </div>
                <div class="scorecard-item">
                    <div class="scorecard-value" style="color:var(--primary);">${data.scores.grammar}%</div>
                    <div class="scorecard-label">Grammar</div>
                </div>
                <div class="scorecard-item">
                    <div class="scorecard-value" style="color:var(--success);">${data.scores.fluency}%</div>
                    <div class="scorecard-label">Fluency</div>
                </div>
                <div class="scorecard-item">
                    <div class="scorecard-value" style="color:var(--warning);">${data.scores.vocabulary}%</div>
                    <div class="scorecard-label">Vocabulary</div>
                </div>
            </div>

            <!-- Strengths & Weakness splits -->
            <div class="grid-2" style="margin-bottom:2rem;">
                <div class="glass-card" style="background:rgba(16, 185, 129, 0.03); border-color:rgba(16,185,129,0.25);">
                    <h4 style="color:var(--success); font-family:Outfit; margin-bottom:0.75rem;"><i data-lucide="check-circle" style="vertical-align:middle; width:16px;"></i> Strengths</h4>
                    <ul style="padding-left:1.2rem; display:flex; flex-direction:column; gap:0.5rem; font-size:0.9rem; color:var(--text-primary);">
                        ${data.strengths.map(s => `<li>${s}</li>`).join("")}
                    </ul>
                </div>

                <div class="glass-card" style="background:rgba(239, 68, 68, 0.03); border-color:rgba(239,68,68,0.25);">
                    <h4 style="color:var(--danger); font-family:Outfit; margin-bottom:0.75rem;"><i data-lucide="alert-triangle" style="vertical-align:middle; width:16px;"></i> Focus Areas</h4>
                    <ul style="padding-left:1.2rem; display:flex; flex-direction:column; gap:0.5rem; font-size:0.9rem; color:var(--text-primary);">
                        ${data.focus_areas.map(f => `<li>${f}</li>`).join("")}
                    </ul>
                </div>
            </div>

            <!-- Recommendation & Motivation Card -->
            <div class="glass-card" style="background:linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08)); border-color:rgba(139,92,246,0.2); margin-bottom: 2rem;">
                <h4 style="font-family:Outfit; margin-bottom:0.5rem;"><i data-lucide="compass" style="color:var(--primary); vertical-align:middle; width:18px;"></i> Next Steps</h4>
                <p style="font-size:0.9rem; line-height:1.5; color:var(--text-secondary);">
                    Recommended Next Lesson: <strong style="color:var(--text-primary);">${data.next_lesson}</strong>.
                </p>
                <div style="border-top:1px solid rgba(255,255,255,0.05); margin-top:0.75rem; padding-top:0.75rem; font-style:italic; font-size:0.85rem; color:var(--text-muted);">
                    "${data.motivation}"
                </div>
            </div>

            <!-- Payout & Confirm controllers -->
            <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.2); border-radius:8px; padding:0.75rem 1.5rem; font-weight:700; color:var(--warning); margin-bottom:2rem;">
                <span>Review Bonus:</span>
                <span><i data-lucide="coins" style="vertical-align:middle; width:16px;"></i> +${data.xp_earned} XP</span>
            </div>

            <div style="display:flex; justify-content:flex-end;">
                <button class="btn btn-primary" id="reviewDoneBtn">Return to Dashboard</button>
            </div>
        </div>
    `;
}

export function bindReviewEvents(container, appState, navigateCallback) {
    const doneBtn = container.querySelector("#reviewDoneBtn");
    
    // Auto motivation speech
    setTimeout(() => {
        const reviewText = appState.activeSessionReview 
            ? appState.activeSessionReview.motivation 
            : "Consistency is key! You are building a real habit. Keep practicing daily!";
        speechService.speak(reviewText);
    }, 800);

    doneBtn.addEventListener("click", () => {
        speechService.stopSpeaking();
        appState.activeSessionReview = null;
        navigateCallback("dashboard");
    });
}
