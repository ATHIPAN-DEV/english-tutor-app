// components/drill.js — Mode 4: Shadowing and Speaking Drills

import { SHADOWING_DRILLS } from '../data.js';
import { speechService } from '../speech.js';
import { aiService } from '../ai.js';

export function renderDrill(activeDrill, drillIndex, currentFeedback, isRunning) {
    if (!activeDrill) {
        // Selection Screen
        const listHtml = SHADOWING_DRILLS.map(dr => `
            <div class="glass-card activity-card" data-drill-id="${dr.id}">
                <div class="activity-header">
                    <span class="activity-badge">Drill</span>
                    <span class="xp-payout"><i data-lucide="coins"></i> +30 XP</span>
                </div>
                <h3>${dr.title}</h3>
                <p>${dr.description}</p>
                <div class="activity-footer">
                    <span class="text-secondary">Start Drill</span>
                    <i data-lucide="arrow-right" style="width: 16px; height: 16px;"></i>
                </div>
            </div>
        `).join("");

        return `
            <div style="animation: fadeIn 0.4s ease-out;">
                <div style="margin-bottom: 2rem;">
                    <h1 style="font-size: 2rem;">Speaking Drills</h1>
                    <p style="color:var(--text-secondary); margin-top:0.25rem;">Pronunciation and fluency shadow exercises. Listen to the phrase, then repeat.</p>
                </div>
                <div class="activities-list" style="grid-template-columns: repeat(2, 1fr);">
                    ${listHtml}
                </div>
            </div>
        `;
    }

    // Active drill repeating screen
    const totalSentences = activeDrill.sentences.length;
    const targetSentence = activeDrill.sentences[drillIndex];
    const progressPercent = Math.round((drillIndex / totalSentences) * 100);

    return `
        <div class="glass-card" style="animation: fadeIn 0.4s ease-out; max-width: 800px; margin: 0 auto; padding: 2.5rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem; border-bottom:1px solid var(--border-color); padding-bottom:1rem;">
                <div>
                    <button class="btn btn-secondary" id="drillBackBtn" style="padding: 0.4rem 0.75rem; font-size: 0.8rem; margin-bottom: 0.5rem;">
                        <i data-lucide="arrow-left"></i> Change Drill
                    </button>
                    <h1 style="font-size: 1.6rem; font-family: Outfit; font-weight:800;">${activeDrill.title}</h1>
                </div>
                <span class="text-secondary" style="font-size: 0.9rem;">Sentence <strong>${drillIndex + 1} of ${totalSentences}</strong></span>
            </div>

            <!-- SVG Circle Score Visualizer -->
            <div class="drill-score-meter">
                <div style="position:relative; display:flex; align-items:center; justify-content:center;">
                    <svg class="circle-score-svg">
                        <circle class="circle-score-bg" cx="60" cy="60" r="50"></circle>
                        <circle class="circle-score-fill" id="drillScoreFill" cx="60" cy="60" r="50" stroke-dasharray="314" stroke-dashoffset="314"></circle>
                    </svg>
                    <div class="circle-score-text" id="drillScoreLabel">0%</div>
                </div>
            </div>

            <!-- Target Text Box -->
            <div class="glass-card text-comparison" style="text-align: center; margin-bottom: 2rem;">
                <p style="font-size: 1.8rem; font-weight: 700; font-family: Outfit; color: var(--primary); cursor:pointer;" id="drillHearBtn">
                    "${targetSentence.text}"
                    <i data-lucide="volume-2" style="width:22px; margin-left:0.5rem; vertical-align:middle;"></i>
                </p>
                <p class="phonetic-spell" style="margin-top: 0.5rem;">[ ${targetSentence.phonetic} ]</p>
            </div>

            <!-- Interactive Buttons -->
            <div style="display:flex; flex-direction:column; align-items:center; gap:1rem;">
                <button class="mic-btn ${isRunning ? 'active' : ''}" id="drillMicBtn" aria-label="Mic repeats"><i data-lucide="mic"></i></button>
                <div class="voice-status-text" id="drillStatusLabel">
                    ${currentFeedback || "Click the microphone, listen, and repeat."}
                </div>
            </div>

            <!-- Overall progress bar -->
            <div style="width:100%; margin-top:2.5rem;">
                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
                </div>
            </div>
        </div>
    `;
}

export function bindDrillEvents(container, appState, updateProfileCallback, navigateCallback) {
    // Selection screen binding
    const drillCards = container.querySelectorAll("[data-drill-id]");
    if (drillCards.length > 0) {
        drillCards.forEach(card => {
            card.addEventListener("click", () => {
                const dId = card.getAttribute("data-drill-id");
                const selected = SHADOWING_DRILLS.find(d => d.id === dId);
                
                appState.activeDrill = selected;
                appState.drillIndex = 0;
                appState.drillScoresList = [];
                appState.drillFeedback = "";
                appState.drillMicRunning = false;

                navigateCallback("drill");

                // Hear initial sentence
                setTimeout(() => {
                    speechService.speak(selected.sentences[0].text);
                }, 500);
            });
        });
        return;
    }

    // Shadowing active screener binding
    const backBtn = container.querySelector("#drillBackBtn");
    const hearBtn = container.querySelector("#drillHearBtn");
    const micBtn = container.querySelector("#drillMicBtn");
    const statusLabel = container.querySelector("#drillStatusLabel");
    const scoreFill = container.querySelector("#drillScoreFill");
    const scoreLabel = container.querySelector("#drillScoreLabel");

    const activeDrill = appState.activeDrill;
    const drillIndex = appState.drillIndex;
    const totalSentences = activeDrill.sentences.length;
    const targetText = activeDrill.sentences[drillIndex].text;

    let isListening = false;

    const stopAudio = () => {
        speechService.stopSpeaking();
        speechService.stopListening();
    };

    backBtn.addEventListener("click", () => {
        stopAudio();
        appState.activeDrill = null;
        appState.drillIndex = 0;
        appState.drillScoresList = [];
        navigateCallback("drill");
    });

    // Hear pronunciation
    hearBtn.addEventListener("click", () => {
        speechService.speak(targetText);
    });

    // Toggle recording
    micBtn.addEventListener("click", () => {
        if (isListening) {
            speechService.stopListening();
            micBtn.classList.remove("active");
            appState.drillMicRunning = false;
            isListening = false;
        } else {
            if (!speechService.isSTTSupported) {
                statusLabel.textContent = "Mic input is not supported in this browser. Please use Chrome.";
                return;
            }

            speechService.stopSpeaking();
            micBtn.classList.add("active");
            statusLabel.textContent = "Listening... Speak the sentence now.";
            isListening = true;
            appState.drillMicRunning = true;

            speechService.startListening(
                async (txt) => {
                    // Evaluate similarity
                    statusLabel.textContent = "Analyzing speech similarity...";
                    try {
                        const evaluation = await aiService.getResponse("DRILL", txt, appState.userProfile, {
                            targetText: targetText
                        });

                        // Regex check score matching ratio
                        const scoreMatch = evaluation.text.match(/Score: (\d+)%/);
                        const matchScore = scoreMatch ? parseInt(scoreMatch[1]) : 50;

                        // Display SVG progress ring update
                        const circleCircumference = 314;
                        const strokeOffset = circleCircumference - (matchScore / 100) * circleCircumference;
                        scoreFill.style.strokeDashoffset = strokeOffset;
                        scoreLabel.textContent = `${matchScore}%`;

                        // Display state feedback
                        appState.drillFeedback = evaluation.text;
                        statusLabel.textContent = evaluation.text;

                        // Record score
                        appState.drillScoresList.push(matchScore);

                        // Speak feedback
                        speechService.speak(evaluation.text);

                        // If correct or partial, navigate next sentence
                        if (evaluation.text.includes("Perfect") || evaluation.text.includes("Almost")) {
                            setTimeout(() => {
                                if (drillIndex + 1 < totalSentences) {
                                    appState.drillIndex += 1;
                                    appState.drillFeedback = "";
                                    appState.drillMicRunning = false;
                                    navigateCallback("drill");
                                } else {
                                    // Drill completed! Wrap up scorecard
                                    completeDrill();
                                }
                            }, 2500);
                        }
                    } catch (e) {
                        console.error("Drill AI check failed:", e);
                        statusLabel.textContent = "Unable to score pronunciation. Try again.";
                    }
                },
                () => {
                    micBtn.classList.remove("active");
                    appState.drillMicRunning = false;
                    isListening = false;
                },
                (err) => {
                    console.error("Drill speech error:", err);
                    micBtn.classList.remove("active");
                    appState.drillMicRunning = false;
                    isListening = false;
                    statusLabel.textContent = `Error: ${err}. Try repeating.`;
                }
            );
        }
    });

    // Wrap-up drill evaluation popup
    const completeDrill = () => {
        stopAudio();
        
        // Compute average score
        const totalSum = appState.drillScoresList.reduce((acc, val) => acc + val, 0);
        const avgScore = totalSentences > 0 ? Math.round(totalSum / totalSentences) : 60;
        
        let earnedXp = 30;
        if (avgScore >= 90) earnedXp += 40;
        else if (avgScore >= 80) earnedXp += 20;

        if (window.confetti) {
            window.confetti({ particleCount: 100, spread: 60, origin: { y: 0.6 } });
        }

        const historyItem = {
            summary: `Speaking Drill Completed: ${activeDrill.title}`,
            xp: earnedXp,
            date: new Date().toLocaleDateString()
        };
        const updatedHistory = appState.userProfile.sessionHistory ? [...appState.userProfile.sessionHistory] : [];
        updatedHistory.push(historyItem);

        updateProfileCallback({
            xp: appState.userProfile.xp + earnedXp,
            sessionHistory: updatedHistory
        });

        // Modal Overlay
        const overlay = document.createElement("div");
        overlay.style.position = "fixed";
        overlay.style.top = "0";
        overlay.style.left = "0";
        overlay.style.width = "100%";
        overlay.style.height = "100%";
        overlay.style.backgroundColor = "rgba(4, 7, 13, 0.85)";
        overlay.style.zIndex = "99";
        overlay.style.display = "flex";
        overlay.style.alignItems = "center";
        overlay.style.justifyContent = "center";
        overlay.style.padding = "2rem";

        overlay.innerHTML = `
            <div class="glass-card" style="max-width: 500px; width: 100%; padding: 2.5rem; text-align: center; animation: scaleUp 0.3s ease; box-shadow: 0 0 30px rgba(16,185,129,0.25); border-color: rgba(16,185,129,0.35);">
                <div class="grade-badge" style="margin: 0 auto; background: var(--success); width:70px; height:70px; font-size:2rem; box-shadow:none;">${avgScore}%</div>
                <h2 style="font-size: 1.8rem; font-family: Outfit; font-weight:800; margin-top:1.5rem;">Drill Completed!</h2>
                <p style="color:var(--text-secondary); margin: 0.75rem 0 1.5rem 0; line-height:1.5;">
                    Fantastic shadowing! Your average pronunciation match score is <strong>${avgScore}%</strong>. Keep repeating phrases to build muscle memory.
                </p>

                <div style="background:rgba(245, 158, 11, 0.1); border:1px solid rgba(245, 158, 11, 0.25); border-radius:8px; padding:0.75rem 1rem; display:flex; justify-content:space-between; font-weight:700; color:var(--warning); margin-bottom:1.5rem; text-align:left;">
                    <span>Drill Payout:</span>
                    <span><i data-lucide="coins" style="vertical-align:middle; width:16px;"></i> +${earnedXp} XP</span>
                </div>

                <button class="btn btn-primary" id="drillOverlayCloseBtn" style="width:100%;">Go to Dashboard</button>
            </div>
        `;

        document.body.appendChild(overlay);

        if (window.lucide) window.lucide.createIcons();

        overlay.querySelector("#drillOverlayCloseBtn").addEventListener("click", () => {
            document.body.removeChild(overlay);
            appState.activeDrill = null;
            appState.drillIndex = 0;
            appState.drillScoresList = [];
            navigateCallback("dashboard");
        });
    };
}
