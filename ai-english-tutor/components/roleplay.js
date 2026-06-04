// components/roleplay.js — Mode 2 Roleplay Scenarios

import { ROLEPLAY_SCENARIOS } from '../data.js';
import { speechService } from '../speech.js';
import { aiService } from '../ai.js';

export function renderRoleplay(activeScenario, chatHistory, completedTasks) {
    if (!activeScenario) {
        // Selection Screen
        const listHtml = ROLEPLAY_SCENARIOS.map(sc => `
            <div class="glass-card activity-card" data-scenario-id="${sc.id}">
                <div class="activity-header">
                    <span style="font-size: 2rem;">${sc.avatarLetter}</span>
                    <span class="xp-payout"><i data-lucide="coins"></i> +40 XP</span>
                </div>
                <h3>${sc.title}</h3>
                <p>${sc.description}</p>
                <div class="activity-footer">
                    <span class="text-secondary">Talk to ${sc.partnerName}</span>
                    <i data-lucide="arrow-right" style="width: 16px; height: 16px;"></i>
                </div>
            </div>
        `).join("");

        return `
            <div style="animation: fadeIn 0.4s ease-out;">
                <div style="margin-bottom: 2rem;">
                    <h1 style="font-size: 2rem;">Roleplay Scenarios</h1>
                    <p style="color:var(--text-secondary); margin-top:0.25rem;">Practice English by speaking in real-world scenarios. Choose a character to start.</p>
                </div>
                <div class="activities-list" style="grid-template-columns: repeat(2, 1fr);">
                    ${listHtml}
                </div>
            </div>
        `;
    }

    // Roleplay Chat Screen
    const taskHtml = activeScenario.tasks.map((task, idx) => {
        const isDone = completedTasks.includes(idx);
        const icon = isDone ? "check-square" : "square";
        const stateClass = isDone ? "completed" : "pending";
        return `
            <div class="task-item ${stateClass}">
                <i data-lucide="${icon}"></i>
                <span>${task}</span>
            </div>
        `;
    }).join("");

    const chatHtml = chatHistory.map(chat => {
        const isTutor = chat.sender === "tutor";
        const alignment = isTutor ? "tutor" : "user";
        const initial = isTutor ? activeScenario.partnerName.charAt(0) : "U";

        return `
            <div class="chat-bubble ${alignment}">
                <div class="bubble-avatar">${initial}</div>
                <div class="bubble-content">
                    <p>${chat.text}</p>
                </div>
            </div>
        `;
    }).join("");

    return `
        <div style="animation: fadeIn 0.4s ease-out;">
            <div class="roleplay-header">
                <div>
                    <button class="btn btn-secondary" id="roleplayBackListBtn" style="padding: 0.5rem 0.75rem; margin-bottom: 0.5rem;">
                        <i data-lucide="arrow-left"></i> Change Scenario
                    </button>
                    <h1 class="scenario-title">${activeScenario.title}</h1>
                </div>
                <div style="text-align: right;">
                    <span class="text-secondary" style="font-size: 0.9rem;">Partner: <strong>${activeScenario.partnerName}</strong></span>
                </div>
            </div>

            <div class="grid-main-side">
                <!-- Chat Window -->
                <div class="glass-card" style="display: grid; grid-template-rows: 1fr 110px; height: calc(100vh - 240px);">
                    <div class="chat-history-viewport" id="roleplayChatHistory">
                        ${chatHtml}
                    </div>

                    <div class="voice-action-panel" style="padding: 1rem;">
                        <div class="mic-controls" style="width: 100%; justify-content: space-between;">
                            <input type="text" id="roleplayTextInput" class="form-control" style="flex:1; margin-right: 0.75rem;" placeholder="Reply to ${activeScenario.partnerName}...">
                            <button class="btn btn-primary" id="roleplaySendBtn" style="padding: 0.75rem 1rem; margin-right: 0.5rem;">
                                <i data-lucide="send"></i>
                            </button>
                            <button class="mic-btn" id="roleplayMicBtn" style="width: 48px; height: 48px;" aria-label="Toggle Microphone">
                                <i data-lucide="mic"></i>
                            </button>
                        </div>
                        <div class="voice-status-text" id="roleplayStatusLabel" style="font-size: 0.8rem; margin-top: 0.25rem;">
                            Type your message or click the microphone to speak.
                        </div>
                    </div>
                </div>

                <!-- Scenario Tasks & Info Panel -->
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                    <div class="glass-card task-list-card">
                        <h4>Task Checklist</h4>
                        <div id="roleplayTaskList">
                            ${taskHtml}
                        </div>
                    </div>

                    <div class="glass-card" style="background: rgba(22, 33, 56, 0.2); border-style: dashed;">
                        <h4 style="font-size: 0.85rem; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.5rem;">How to play</h4>
                        <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.4;">
                            Speak to the character naturally. Try to complete the checklist objectives. Once you complete the tasks or reach 6 turns, you will receive a detailed feedback scorecard out of 10!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function bindRoleplayEvents(container, appState, updateProfileCallback, navigateCallback) {
    // 1. Selector Screen Events
    const scenarioCards = container.querySelectorAll("[data-scenario-id]");
    if (scenarioCards.length > 0) {
        scenarioCards.forEach(card => {
            card.addEventListener("click", () => {
                const sId = card.getAttribute("data-scenario-id");
                const selected = ROLEPLAY_SCENARIOS.find(s => s.id === sId);
                
                // Initialize Roleplay state
                appState.activeScenario = selected;
                appState.roleplayHistory = [{ sender: "tutor", text: selected.initialMessage }];
                appState.roleplayCompletedTasks = [];
                appState.roleplayTurns = 0;

                // Re-render roleplay chat
                navigateCallback("roleplay");

                // Speak initial message
                setTimeout(() => {
                    speechService.speak(selected.initialMessage);
                }, 500);
            });
        });
        return;
    }

    // 2. Chat Screen Events
    const activeScenario = appState.activeScenario;
    const historyViewport = container.querySelector("#roleplayChatHistory");
    const backBtn = container.querySelector("#roleplayBackListBtn");
    const textInput = container.querySelector("#roleplayTextInput");
    const sendBtn = container.querySelector("#roleplaySendBtn");
    const micBtn = container.querySelector("#roleplayMicBtn");
    const statusLabel = container.querySelector("#roleplayStatusLabel");
    const taskList = container.querySelector("#roleplayTaskList");

    const scrollToBottom = () => {
        if (historyViewport) {
            historyViewport.scrollTop = historyViewport.scrollHeight;
        }
    };
    scrollToBottom();

    let isListening = false;

    // Back to Selection
    backBtn.addEventListener("click", () => {
        speechService.stopSpeaking();
        speechService.stopListening();
        appState.activeScenario = null;
        appState.roleplayHistory = [];
        appState.roleplayCompletedTasks = [];
        appState.roleplayTurns = 0;
        navigateCallback("roleplay");
    });

    const handleUserResponse = async (text) => {
        if (!text.trim()) return;

        speechService.stopSpeaking();

        // User message
        appState.roleplayHistory.push({ sender: "user", text });
        appState.roleplayTurns += 1;

        renderChatAndTasks();

        statusLabel.textContent = `${activeScenario.partnerName} is thinking...`;

        try {
            // Call AI
            const response = await aiService.getResponse("ROLEPLAY", text, appState.userProfile, {
                scenarioId: activeScenario.id,
                completedTasks: appState.roleplayCompletedTasks,
                turnCount: appState.roleplayTurns
            });

            if (response.isEnd) {
                // Scenario finished
                appState.roleplayCompletedTasks = response.completedTasks;
                appState.roleplayHistory.push({ sender: "tutor", text: response.reply });
                
                renderChatAndTasks();
                speechService.speak(response.reply);

                // Show scorecard screen in a glass popup
                setTimeout(() => {
                    displayScorecard(response.feedbackText, response.score);
                }, 1500);

            } else {
                // Interactive conversation continues
                appState.roleplayCompletedTasks = response.completedTasks;
                appState.roleplayHistory.push({ sender: "tutor", text: response.reply });

                renderChatAndTasks();
                statusLabel.textContent = `${activeScenario.partnerName} is speaking...`;
                
                speechService.speak(response.reply, null, () => {
                    statusLabel.textContent = "Your turn! Speak or type a reply.";
                });
            }

        } catch (e) {
            console.error("Roleplay AI execution failed:", e);
            statusLabel.textContent = "Unable to connect. Type response again.";
        }
    };

    const renderChatAndTasks = () => {
        // Redraw Chat
        if (historyViewport) {
            const chatHtml = appState.roleplayHistory.map(chat => {
                const isTutor = chat.sender === "tutor";
                const alignment = isTutor ? "tutor" : "user";
                const initial = isTutor ? activeScenario.partnerName.charAt(0) : "U";
                return `
                    <div class="chat-bubble ${alignment}">
                        <div class="bubble-avatar">${alignment === 'tutor' ? activeScenario.avatarLetter : initial}</div>
                        <div class="bubble-content">
                            <p>${chat.text}</p>
                        </div>
                    </div>
                `;
            }).join("");
            historyViewport.innerHTML = chatHtml;
            scrollToBottom();
        }

        // Redraw Tasks Checklist
        if (taskList) {
            const taskHtml = activeScenario.tasks.map((task, idx) => {
                const isDone = appState.roleplayCompletedTasks.includes(idx);
                const icon = isDone ? "check-square" : "square";
                const stateClass = isDone ? "completed" : "pending";
                return `
                    <div class="task-item ${stateClass}">
                        <i data-lucide="${icon}"></i>
                        <span>${task}</span>
                    </div>
                `;
            }).join("");
            taskList.innerHTML = taskHtml;
        }

        if (window.lucide) {
            window.lucide.createIcons();
        }
    };

    const submitText = () => {
        const text = textInput.value.trim();
        if (text) {
            textInput.value = "";
            handleUserResponse(text);
        }
    };

    textInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") submitText();
    });

    sendBtn.addEventListener("click", submitText);

    // Mic toggling
    micBtn.addEventListener("click", () => {
        if (isListening) {
            speechService.stopListening();
            micBtn.classList.remove("active");
            statusLabel.textContent = "Mic turned off.";
            isListening = false;
        } else {
            if (!speechService.isSTTSupported) {
                statusLabel.textContent = "Mic input is not supported in this browser. Please type.";
                return;
            }
            micBtn.classList.add("active");
            statusLabel.textContent = "Listening to your response...";
            isListening = true;

            speechService.startListening(
                (finalText) => {
                    textInput.value = finalText;
                },
                () => {
                    micBtn.classList.remove("active");
                    isListening = false;
                    const val = textInput.value;
                    if (val) {
                        textInput.value = "";
                        handleUserResponse(val);
                    } else {
                        statusLabel.textContent = "Ready.";
                    }
                },
                (err) => {
                    console.error("STT error:", err);
                    micBtn.classList.remove("active");
                    isListening = false;
                    statusLabel.textContent = `Speech error: ${err}`;
                }
            );
        }
    });

    // Scorecard display popup
    const displayScorecard = (markdownFeedback, score) => {
        // Stop speech
        speechService.stopSpeaking();

        // Calculate XP
        let earnedXp = 40;
        if (score >= 9) earnedXp += 40; // score 90%+ bonus
        else if (score >= 8) earnedXp += 20; // score 80%+ bonus

        // Confetti trigger!
        if (window.confetti) {
            window.confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }

        // Add history and update coins
        const historyItem = {
            summary: `Completed Roleplay Scenario: ${activeScenario.title}`,
            xp: earnedXp,
            date: new Date().toLocaleDateString()
        };
        const updatedHistory = appState.userProfile.sessionHistory ? [...appState.userProfile.sessionHistory] : [];
        updatedHistory.push(historyItem);

        updateProfileCallback({
            xp: appState.userProfile.xp + earnedXp,
            sessionHistory: updatedHistory
        });

        // Overlay element creation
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

        const converter = document.createElement("div");
        // Convert simple markdown headings & lists to html
        let htmlBody = markdownFeedback
            .replace(/### (.*)/g, '<h3 style="font-size:1.4rem; margin-top:1rem; margin-bottom:0.5rem; font-family:Outfit;">$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/^- (.*)/gm, '<li style="margin-left:1.5rem; margin-bottom:0.35rem;">$1</li>');

        overlay.innerHTML = `
            <div class="glass-card" style="max-width: 600px; width: 100%; padding: 2.5rem; text-align: left; animation: scaleUp 0.3s ease; box-shadow: 0 0 30px rgba(99,102,241,0.3); border-color: rgba(99,102,241,0.4);">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h2 style="font-size: 1.8rem; font-family: Outfit; font-weight:800; background:var(--gradient-primary); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">Scenario Completed!</h2>
                    <div class="grade-badge" style="width:54px; height:54px; font-size:1.5rem; box-shadow:none;">${Math.round(score * 10)}</div>
                </div>
                
                <div style="margin: 1.5rem 0; color:var(--text-primary); line-height:1.6; max-height: 350px; overflow-y:auto; padding-right:0.5rem;">
                    ${htmlBody}
                </div>

                <div style="background:rgba(245, 158, 11, 0.1); border:1px solid rgba(245, 158, 11, 0.25); border-radius:8px; padding:0.75rem 1rem; display:flex; justify-content:space-between; font-weight:700; color:var(--warning); margin-bottom:1.5rem;">
                    <span>XP Earned today:</span>
                    <span><i data-lucide="coins" style="vertical-align:middle; width:16px;"></i> +${earnedXp} XP</span>
                </div>

                <div style="display:flex; gap:1rem; justify-content:flex-end;">
                    <button class="btn btn-primary" id="scorecardCloseBtn">Go to Dashboard</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        if (window.lucide) window.lucide.createIcons();

        overlay.querySelector("#scorecardCloseBtn").addEventListener("click", () => {
            document.body.removeChild(overlay);
            appState.activeScenario = null;
            appState.roleplayHistory = [];
            appState.roleplayCompletedTasks = [];
            appState.roleplayTurns = 0;
            navigateCallback("dashboard");
        });
    };
}
