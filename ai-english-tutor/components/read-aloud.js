// components/read-aloud.js — Mode 5: Read Aloud Passage Practice

import { READ_ALOUD_PASSAGES } from '../data.js';
import { speechService } from '../speech.js';
import { aiService } from '../ai.js';

export function renderReadAloud(activePassage, recordState, scoreCard) {
    if (!activePassage) {
        // Selection Screen
        const listHtml = READ_ALOUD_PASSAGES.map(ps => `
            <div class="glass-card activity-card" data-passage-id="${ps.id}">
                <div class="activity-header">
                    <span class="activity-badge">${ps.level}</span>
                    <span class="xp-payout"><i data-lucide="coins"></i> +35 XP</span>
                </div>
                <h3>${ps.title}</h3>
                <p style="font-style:italic;">"${ps.text.slice(0, 70)}..."</p>
                <div class="activity-footer">
                    <span class="text-secondary">Read Passage</span>
                    <i data-lucide="arrow-right" style="width: 16px; height: 16px;"></i>
                </div>
            </div>
        `).join("");

        return `
            <div style="animation: fadeIn 0.4s ease-out;">
                <div style="margin-bottom: 2rem;">
                    <h1 style="font-size: 2rem;">Read Aloud Passages</h1>
                    <p style="color:var(--text-secondary); margin-top:0.25rem;">Read passages aloud to score your accuracy, pronunciation, fluency, pace, and expression.</p>
                </div>
                <div class="activities-list" style="grid-template-columns: repeat(3, 1fr);">
                    ${listHtml}
                </div>
            </div>
        `;
    }

    if (scoreCard) {
        // Scorecard Evaluation screen
        const scores = scoreCard.scores;
        const total = scoreCard.total;
        const grade = scoreCard.grade;
        
        return `
            <div class="glass-card" style="animation: fadeIn 0.4s ease-out; max-width: 850px; margin: 0 auto; padding: 2.5rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; border-bottom:1px solid var(--border-color); padding-bottom:1rem;">
                    <div>
                        <h1 style="font-size: 1.6rem; font-family: Outfit; font-weight:800;">Passage Scorecard</h1>
                        <p style="color:var(--text-secondary); font-size:0.9rem;">"${activePassage.title}" • ${activePassage.level} level</p>
                    </div>
                    <div class="grade-badge" style="width:54px; height:54px; font-size:1.5rem;">${grade}</div>
                </div>

                <!-- Scores Grid Row -->
                <div class="scorecard-grid">
                    <div class="scorecard-item">
                        <div class="scorecard-value" style="color: var(--primary);">${scores.accuracy}/20</div>
                        <div class="scorecard-label">Accuracy</div>
                    </div>
                    <div class="scorecard-item">
                        <div class="scorecard-value" style="color: var(--secondary);">${scores.fluency}/20</div>
                        <div class="scorecard-label">Fluency</div>
                    </div>
                    <div class="scorecard-item">
                        <div class="scorecard-value" style="color: var(--accent);">${scores.pronunciation}/20</div>
                        <div class="scorecard-label">Pronunciation</div>
                    </div>
                    <div class="scorecard-item">
                        <div class="scorecard-value" style="color: var(--success);">${scores.pace}/20</div>
                        <div class="scorecard-label">Pace</div>
                    </div>
                    <div class="scorecard-item">
                        <div class="scorecard-value" style="color: var(--warning);">${scores.expression}/20</div>
                        <div class="scorecard-label">Expression</div>
                    </div>
                </div>

                <!-- Score Details Summary -->
                <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-color); border-radius:12px; padding:1.5rem; display:flex; flex-direction:column; gap:1rem; margin-bottom:1.5rem;">
                    <p style="font-size: 1rem; color:var(--text-primary);">
                        <i data-lucide="check-circle" style="color:var(--success); vertical-align:middle; width:18px; margin-right:0.5rem;"></i>
                        <strong>Strengths:</strong> ${scoreCard.well_done}
                    </p>
                    <p style="font-size: 1rem; color:var(--text-primary);">
                        <i data-lucide="help-circle" style="color:var(--warning); vertical-align:middle; width:18px; margin-right:0.5rem;"></i>
                        <strong>To Improve:</strong> ${scoreCard.to_improve}
                    </p>
                    
                    ${scoreCard.missed_words && scoreCard.missed_words.length > 0 
                        ? `
                            <p style="font-size: 0.95rem; color:var(--text-secondary);">
                                <i data-lucide="alert-triangle" style="color:var(--danger); vertical-align:middle; width:18px; margin-right:0.5rem;"></i>
                                <strong>Missed words:</strong> ${scoreCard.missed_words.map(w => `<span class="comparison-mismatch">${w}</span>`).join(", ")}
                            </p>
                        `
                        : ""
                    }
                </div>

                <!-- XP Reward and Action controllers -->
                <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.2); border-radius:8px; padding:0.75rem 1.5rem; font-weight:700; color:var(--warning); margin-bottom:2rem;">
                    <span>Total Coins Received:</span>
                    <span><i data-lucide="coins" style="vertical-align:middle; width:16px;"></i> +${scoreCard.xp_earned} XP</span>
                </div>

                <div style="display:flex; gap:1rem; justify-content:flex-end;">
                    <button class="btn btn-secondary" id="readAloudRetryBtn"><i data-lucide="rotate-ccw"></i> Read Again</button>
                    <button class="btn btn-primary" id="readAloudFinishBtn">Done</button>
                </div>
            </div>
        `;
    }

    // Active reading pane screen
    const isRecording = recordState.isRecording;
    const recordedText = recordState.transcript;

    return `
        <div class="glass-card" style="animation: fadeIn 0.4s ease-out; max-width: 850px; margin: 0 auto; padding: 2.5rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; border-bottom:1px solid var(--border-color); padding-bottom:1rem;">
                <div>
                    <button class="btn btn-secondary" id="readAloudBackBtn" style="padding: 0.4rem 0.75rem; font-size: 0.8rem; margin-bottom: 0.5rem;">
                        <i data-lucide="arrow-left"></i> Change Passage
                    </button>
                    <h1 style="font-size: 1.6rem; font-family: Outfit; font-weight:800;">${activePassage.title}</h1>
                </div>
                <span class="activity-badge">${activePassage.level}</span>
            </div>

            <!-- Reading Passage Block -->
            <div class="passage-card" id="readAloudTextContainer">
                ${activePassage.text}
            </div>

            <!-- Speech Output display box (shows transcript during speech) -->
            ${recordedText ? `
                <div style="background:rgba(255,255,255,0.03); border:1px dashed var(--border-color); border-radius:8px; padding:1rem; font-size:1rem; color:var(--text-secondary); margin-bottom:2rem;">
                    <strong style="color:var(--text-muted); font-size:0.8rem; text-transform:uppercase; display:block; margin-bottom:0.25rem;">Your Transcript:</strong>
                    "${recordedText}"
                </div>
            ` : ""}

            <!-- Control actions -->
            <div style="display:flex; flex-direction:column; align-items:center; gap:1rem;">
                <button class="mic-btn ${isRecording ? 'active' : ''}" id="readAloudMicBtn" aria-label="Passage speaker mic"><i data-lucide="mic"></i></button>
                <div class="voice-status-text" id="readAloudStatusLabel">
                    ${isRecording ? "Reading in progress... Click mic to finish." : "Click the microphone and read the passage aloud."}
                </div>
            </div>
        </div>
    `;
}

export function bindReadAloudEvents(container, appState, updateProfileCallback, navigateCallback) {
    // Selector screen actions
    const passageCards = container.querySelectorAll("[data-passage-id]");
    if (passageCards.length > 0) {
        passageCards.forEach(card => {
            card.addEventListener("click", () => {
                const pId = card.getAttribute("data-passage-id");
                const selected = READ_ALOUD_PASSAGES.find(p => p.id === pId);
                
                appState.activePassage = selected;
                appState.readAloudRecordState = { isRecording: false, transcript: "" };
                appState.readAloudScoreCard = null;

                navigateCallback("read-aloud");
            });
        });
        return;
    }

    // Scorecard navigation buttons actions
    const retryBtn = container.querySelector("#readAloudRetryBtn");
    const finishBtn = container.querySelector("#readAloudFinishBtn");
    if (scoreCardBacking()) {
        retryBtn.addEventListener("click", () => {
            appState.readAloudScoreCard = null;
            appState.readAloudRecordState = { isRecording: false, transcript: "" };
            navigateCallback("read-aloud");
        });

        finishBtn.addEventListener("click", () => {
            appState.activePassage = null;
            appState.readAloudScoreCard = null;
            appState.readAloudRecordState = { isRecording: false, transcript: "" };
            navigateCallback("dashboard");
        });
        return;
    }

    // Reading panel active actions
    const backBtn = container.querySelector("#readAloudBackBtn");
    const micBtn = container.querySelector("#readAloudMicBtn");
    const statusLabel = container.querySelector("#readAloudStatusLabel");

    const activePassage = appState.activePassage;
    let isListening = false;

    backBtn.addEventListener("click", () => {
        speechService.stopSpeaking();
        speechService.stopListening();
        appState.activePassage = null;
        navigateCallback("read-aloud");
    });

    micBtn.addEventListener("click", () => {
        if (isListening) {
            speechService.stopListening();
            micBtn.classList.remove("active");
            appState.readAloudRecordState.isRecording = false;
            isListening = false;
        } else {
            if (!speechService.isSTTSupported) {
                statusLabel.textContent = "Mic input is not supported in this browser. Please use Chrome.";
                return;
            }

            speechService.stopSpeaking();
            micBtn.classList.add("active");
            statusLabel.textContent = "Recording started. Read the passage above clearly.";
            isListening = true;
            appState.readAloudRecordState.isRecording = true;
            appState.readAloudRecordState.transcript = "";

            speechService.startListening(
                (finalText) => {
                    appState.readAloudRecordState.transcript = finalText;
                    navigateCallback("read-aloud"); // refreshes view to show running transcript
                },
                async () => {
                    micBtn.classList.remove("active");
                    appState.readAloudRecordState.isRecording = false;
                    isListening = false;

                    const finalTranscript = appState.readAloudRecordState.transcript;
                    if (finalTranscript) {
                        statusLabel.textContent = "Aria is analyzing your reading fluency and expression...";
                        
                        try {
                            // Call AI Service Read Aloud evaluation
                            const score = await aiService.getResponse("READ_ALOUD", finalTranscript, appState.userProfile, {
                                passageText: activePassage.text
                            });

                            appState.readAloudScoreCard = score;

                            // Update user total XP
                            const totalXpEarned = score.xp_earned || 35;
                            const historyItem = {
                                summary: `Read Aloud Completed: ${activePassage.title}`,
                                xp: totalXpEarned,
                                date: new Date().toLocaleDateString()
                            };
                            const updatedHistory = appState.userProfile.sessionHistory ? [...appState.userProfile.sessionHistory] : [];
                            updatedHistory.push(historyItem);

                            // Store missed words as weak areas
                            const weakAreas = [...(appState.userProfile.weakAreas || [])];
                            if (score.missed_words && score.missed_words.length > 0) {
                                score.missed_words.forEach(w => {
                                    if (!weakAreas.includes(w) && weakAreas.length < 5) {
                                        weakAreas.push(w);
                                    }
                                });
                            }

                            updateProfileCallback({
                                xp: appState.userProfile.xp + totalXpEarned,
                                sessionHistory: updatedHistory,
                                weakAreas: weakAreas
                            });

                            if (window.confetti) {
                                window.confetti({ particleCount: 80, spread: 50 });
                            }

                            navigateCallback("read-aloud");
                        } catch (e) {
                            console.error("Read Aloud evaluation error:", e);
                            statusLabel.textContent = "Unable to evaluate speech. Try re-recording.";
                        }
                    } else {
                        statusLabel.textContent = "No voice detected. Please read aloud after clicking the mic.";
                    }
                },
                (err) => {
                    console.error("Read Aloud speech error:", err);
                    micBtn.classList.remove("active");
                    appState.readAloudRecordState.isRecording = false;
                    isListening = false;
                    statusLabel.textContent = `Mic error: ${err}. Try again.`;
                }
            );
        }
    });

    // Helper checks scorecard existence
    function scoreCardBacking() {
        return !!appState.readAloudScoreCard;
    }
}
