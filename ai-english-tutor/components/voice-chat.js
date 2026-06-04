// components/voice-chat.js — AI Voice Chat (Free Talk) Component

import { speechService } from '../speech.js';
import { aiService } from '../ai.js';

export function renderVoiceChat(chatHistory) {
    const historyHtml = chatHistory.length > 0 
        ? chatHistory.map(chat => {
            const isTutor = chat.sender === "tutor";
            const alignment = isTutor ? "tutor" : "user";
            const initial = isTutor ? "A" : "U";
            
            // Parse for inline grammar correction e.g. [💬 Small fix: "went" not "go"]
            let cleanText = chat.text;
            let correctionHtml = "";

            const correctionMatch = chat.text.match(/\[💬 Small fix: (.*?)\]/);
            if (correctionMatch) {
                const fixText = correctionMatch[1];
                cleanText = chat.text.replace(/\[💬 Small fix:.*?\]/, "").trim();
                correctionHtml = `
                    <div class="correction-block">
                        <i data-lucide="message-square-dashed"></i>
                        <strong>Small Fix:</strong> ${fixText}
                    </div>
                `;
            } else if (chat.text.includes("[✓ Good!]")) {
                cleanText = chat.text.replace("[✓ Good!]", "").trim();
                correctionHtml = `
                    <div class="correction-block good">
                        <i data-lucide="check-circle-2"></i>
                        <strong>Good Job!</strong> Sentence is grammatically correct.
                    </div>
                `;
            }

            return `
                <div class="chat-bubble ${alignment}">
                    <div class="bubble-avatar">${initial}</div>
                    <div class="bubble-content">
                        <p>${cleanText}</p>
                        ${correctionHtml}
                    </div>
                </div>
            `;
        }).join("")
        : `
            <div class="app-loading" style="height:250px;">
                <i data-lucide="message-square" style="width:48px; height:48px; color:var(--primary); opacity:0.6;"></i>
                <p>Welcome! Say something or type below to start our English conversation practice.</p>
            </div>
        `;

    return `
        <div class="voice-chat-layout glass-card">
            <!-- Chat history area -->
            <div class="chat-history-viewport" id="voiceChatHistory">
                ${historyHtml}
            </div>

            <!-- Voice Control Center -->
            <div class="voice-action-panel">
                <div class="visualizer-container" id="voiceVisualizer">
                    <div class="visualizer-bar"></div>
                    <div class="visualizer-bar"></div>
                    <div class="visualizer-bar"></div>
                    <div class="visualizer-bar"></div>
                    <div class="visualizer-bar"></div>
                </div>

                <div class="mic-controls">
                    <!-- Text Fallback input -->
                    <input type="text" id="voiceTextInput" class="form-control" style="width: 250px;" placeholder="Type or click microphone to talk...">
                    <button class="btn btn-primary" id="voiceSendBtn" style="padding: 0.75rem 1rem;">
                        <i data-lucide="send"></i>
                    </button>
                    
                    <!-- Pulsing Mic Button -->
                    <button class="mic-btn" id="voiceMicBtn" aria-label="Toggle Microphone">
                        <i data-lucide="mic"></i>
                    </button>
                    
                    <!-- Finish Coaching Session -->
                    <button class="btn btn-secondary" id="voiceFinishSessionBtn" title="Get Performance Review">
                        <i data-lucide="award"></i> Review Session
                    </button>
                </div>

                <div class="voice-status-text" id="voiceStatusLabel">Aria is ready. Click the microphone to speak!</div>
            </div>
        </div>
    `;
}

export function bindVoiceChatEvents(container, chatHistory, userProfile, updateProfileCallback, navigateCallback) {
    const historyViewport = container.querySelector("#voiceChatHistory");
    const micBtn = container.querySelector("#voiceMicBtn");
    const textInput = container.querySelector("#voiceTextInput");
    const sendBtn = container.querySelector("#voiceSendBtn");
    const statusLabel = container.querySelector("#voiceStatusLabel");
    const visualizer = container.querySelector("#voiceVisualizer");
    const finishBtn = container.querySelector("#voiceFinishSessionBtn");

    // Scroll to bottom helper
    const scrollToBottom = () => {
        historyViewport.scrollTop = historyViewport.scrollHeight;
    };
    scrollToBottom();

    let isListening = false;

    // Trigger AI response loop
    const handleUserUtterance = async (text) => {
        if (!text.trim()) return;

        // Stop TTS if speaking
        speechService.stopSpeaking();

        // Add user chat card
        chatHistory.push({ sender: "user", text });
        
        // Re-render chat log temporarily
        renderChatHistoryList();

        statusLabel.textContent = "Aria is analyzing your grammar...";
        
        // Trigger AI reply
        try {
            const reply = await aiService.getResponse("FREE_TALK", text, userProfile);
            
            // Check for corrections and record XP
            let xpGained = 10; // base xp per turn
            if (reply.includes("[✓ Good!]")) {
                xpGained += 5; // bonus for correct grammar
            }
            updateProfileCallback({ xp: userProfile.xp + xpGained });

            chatHistory.push({ sender: "tutor", text: reply });
            renderChatHistoryList();

            statusLabel.textContent = "Aria is speaking...";
            
            // Speak response
            speechService.speak(reply, 
                () => {
                    visualizer.classList.add("pulsing");
                }, 
                () => {
                    visualizer.classList.remove("pulsing");
                    statusLabel.textContent = "Aria is done speaking. Your turn!";
                }
            );
        } catch (e) {
            console.error("AI service error:", e);
            statusLabel.textContent = "Connection issue. Try typing or verify API details.";
        }
    };

    // Re-render the chat window dynamically
    const renderChatHistoryList = () => {
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = renderVoiceChat(chatHistory);
        const newHistoryHtml = tempDiv.querySelector("#voiceChatHistory").innerHTML;
        historyViewport.innerHTML = newHistoryHtml;
        scrollToBottom();
        
        // Re-initialize dynamic Lucide icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
    };

    // Text Input Submit
    const submitText = () => {
        const text = textInput.value.trim();
        if (text) {
            textInput.value = "";
            handleUserUtterance(text);
        }
    };

    textInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            submitText();
        }
    });

    sendBtn.addEventListener("click", () => {
        submitText();
    });

    // Mic Click Event
    micBtn.addEventListener("click", () => {
        if (isListening) {
            speechService.stopListening();
            statusLabel.textContent = "Microphone disabled.";
            micBtn.classList.remove("active");
            isListening = false;
        } else {
            if (!speechService.isSTTSupported) {
                statusLabel.textContent = "Speech recognition is not supported in this browser. Please use Chrome or type below.";
                return;
            }
            
            micBtn.classList.add("active");
            statusLabel.textContent = "Listening... Speak now!";
            isListening = true;

            speechService.startListening(
                (finalText) => {
                    textInput.value = finalText;
                },
                () => {
                    // completed listening
                    micBtn.classList.remove("active");
                    isListening = false;
                    const resultText = textInput.value;
                    if (resultText) {
                        textInput.value = "";
                        handleUserUtterance(resultText);
                    } else {
                        statusLabel.textContent = "No voice heard. Try clicking the mic again.";
                    }
                },
                (err) => {
                    console.error("STT error callback:", err);
                    micBtn.classList.remove("active");
                    isListening = false;
                    statusLabel.textContent = `Mic error: ${err}. Try typing or verify permissions.`;
                }
            );
        }
    });

    // End Session (Navigate to Review)
    finishBtn.addEventListener("click", async () => {
        speechService.stopSpeaking();
        speechService.stopListening();

        statusLabel.textContent = "Evaluating session performance...";
        try {
            const review = await aiService.getResponse("REVIEW", "", userProfile);
            
            // Add session XP to user profile
            const bonusXp = review.xp_earned || 60;
            const updatedHistory = userProfile.sessionHistory ? [...userProfile.sessionHistory] : [];
            updatedHistory.push({
                summary: `Free Talk Session: ${chatHistory.length} exchanges.`,
                xp: bonusXp,
                date: new Date().toLocaleDateString()
            });

            // Add weak areas from feedback if any
            const weakAreas = [...(userProfile.weakAreas || [])];
            review.focus_areas.forEach(f => {
                if (!weakAreas.includes(f) && weakAreas.length < 5) {
                    weakAreas.push(f);
                }
            });

            updateProfileCallback({
                xp: userProfile.xp + bonusXp,
                sessionHistory: updatedHistory,
                weakAreas: weakAreas,
                lastSessionSummary: review.session_summary
            });

            // Store review payload globally to render in the review module
            window.activeSessionReview = review;
            navigateCallback("review");
        } catch (e) {
            console.error("Review creation error:", e);
            statusLabel.textContent = "Unable to create review. Returning to Dashboard.";
            setTimeout(() => navigateCallback("dashboard"), 1500);
        }
    });
}
