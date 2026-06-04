// components/lesson.js — Mode 3: Structured Lesson Delivery

import { LESSON_DATA } from '../data.js';
import { speechService } from '../speech.js';
import { aiService } from '../ai.js';

export function renderLesson(lessonState, userProfile) {
    const level = (userProfile.englishLevel || "beginner").toLowerCase();
    const lessons = LESSON_DATA[level] || LESSON_DATA.beginner;
    
    // Choose active lesson based on profile
    const lessonIdx = (userProfile.currentLesson - 1) % lessons.length;
    const lesson = lessons[lessonIdx];

    if (!lesson) {
        return `
            <div class="glass-card" style="text-align:center; padding:3rem;">
                <h2>No lessons available for your level.</h2>
                <p style="color:var(--text-secondary); margin-top:1rem;">Adjust your level in Settings or go to Dashboard.</p>
            </div>
        `;
    }

    const currentStage = lessonState.stage; // warmup, intro, vocab, drill, conversation, wrapup
    const stagesList = ["warmup", "intro", "vocab", "drill", "conversation", "wrapup"];
    
    // Progress node checklist HTML
    const stepsHtml = stagesList.map((stg, idx) => {
        let stateClass = "";
        const activeIdx = stagesList.indexOf(currentStage);
        if (idx < activeIdx) stateClass = "completed";
        else if (idx === activeIdx) stateClass = "active";
        
        return `
            <div class="step-node ${stateClass}" title="${stg.toUpperCase()}">
                ${idx + 1}
            </div>
        `;
    }).join("");

    // Renders active stage content card
    let stageContentHtml = "";

    switch (currentStage) {
        case "warmup":
            stageContentHtml = `
                <div class="lesson-content-card">
                    <span class="activity-badge">Warm-up Question</span>
                    <h2 class="lesson-section-title">${lesson.stages.warmup.question}</h2>
                    <p style="color:var(--text-secondary); max-width:600px;">
                        ${lesson.stages.warmup.instructions} Share your thoughts out loud using the microphone or type below.
                    </p>
                    
                    <div style="margin-top:1.5rem; width:100%; max-width:500px;">
                        <input type="text" id="lessonWarmupInput" class="form-control" placeholder="Share your response here...">
                        <div style="display:flex; justify-content:center; gap:1rem; margin-top:1rem;">
                            <button class="mic-btn" id="lessonWarmupMic" aria-label="Microphone Button"><i data-lucide="mic"></i></button>
                            <button class="btn btn-secondary" id="lessonWarmupSpeakQ"><i data-lucide="volume-2"></i> Hear Question</button>
                        </div>
                    </div>
                    <div class="voice-status-text" id="lessonWarmupStatus" style="margin-top:0.5rem;">Ready</div>
                </div>
            `;
            break;

        case "intro":
            stageContentHtml = `
                <div class="lesson-content-card" style="text-align:left;">
                    <div style="text-align:center; width:100%; margin-bottom:1rem;">
                        <span class="activity-badge">Introduction</span>
                        <h2 class="lesson-section-title">${lesson.stages.introduction.title}</h2>
                    </div>
                    <p style="color:var(--text-primary); font-size:1.1rem; line-height:1.6; margin-bottom:1.5rem;">
                        ${lesson.stages.introduction.explanation}
                    </p>
                    <h4 style="margin-bottom:0.75rem; text-transform:uppercase; color:var(--text-muted); font-size:0.85rem; font-weight:700;">Examples:</h4>
                    <div style="display:flex; flex-direction:column; gap:0.75rem; width:100%;">
                        ${lesson.stages.introduction.examples.map(ex => `
                            <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border-color); padding:1rem; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
                                <span style="font-style:italic;">"${ex}"</span>
                                <button class="btn btn-secondary btn-circle speak-ex-btn" data-text="${ex.replace(/"/g, '&quot;')}" style="width:36px; height:36px;"><i data-lucide="volume-2" style="width:16px;"></i></button>
                            </div>
                        `).join("")}
                    </div>
                    <div style="text-align:center; width:100%; margin-top:2rem;">
                        <button class="btn btn-primary" id="lessonIntroSpeakAll"><i data-lucide="volume-2"></i> Listen to Explanation</button>
                    </div>
                </div>
            `;
            break;

        case "vocab":
            stageContentHtml = `
                <div class="lesson-content-card" style="text-align:left; padding: 1rem 2rem;">
                    <div style="text-align:center; width:100%; margin-bottom:1rem;">
                        <span class="activity-badge">Vocabulary</span>
                        <h2 class="lesson-section-title">Key Expressions</h2>
                    </div>
                    
                    <div class="vocab-display-grid">
                        ${lesson.stages.vocabulary.words.map(w => {
                            const nativeLang = (userProfile.nativeLanguage || "hindi").toLowerCase();
                            const translation = w.native[nativeLang] ? `<span style="color:var(--warning); font-size:0.85rem;">[${userProfile.nativeLanguage}: ${w.native[nativeLang]}]</span>` : "";
                            
                            return `
                                <div class="glass-card" style="background:rgba(255,255,255,0.02); padding:1rem; border-radius:12px; display:flex; justify-content:space-between; flex-direction:column;">
                                    <div>
                                        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                                            <strong style="font-size:1.15rem; font-family:Outfit;">${w.word}</strong>
                                            <span style="font-size:0.75rem; text-transform:uppercase; background:rgba(99,102,241,0.15); color:var(--primary); padding:0.15rem 0.4rem; border-radius:4px;">${w.pos}</span>
                                        </div>
                                        <div style="font-family:Fira Code, monospace; font-size:0.85rem; color:var(--text-secondary); margin:0.25rem 0;">/${w.phonetic}/ ${translation}</div>
                                        <p style="font-size:0.85rem; margin:0.5rem 0; color:var(--text-primary); line-height:1.4;">${w.definition}</p>
                                        <p style="font-size:0.8rem; font-style:italic; color:var(--text-muted);">Ex: "${w.example}"</p>
                                    </div>
                                    <div style="display:flex; justify-content:flex-end; margin-top:0.75rem;">
                                        <button class="btn btn-secondary speak-word-btn" data-word="${w.word}" style="padding:0.35rem 0.65rem; font-size:0.8rem;"><i data-lucide="volume-2" style="width:14px;"></i> Pronounce</button>
                                    </div>
                                </div>
                            `;
                        }).join("")}
                    </div>
                </div>
            `;
            break;

        case "drill":
            const currentDrillIdx = lessonState.drillIndex || 0;
            const sentences = lesson.stages.drill.sentences;
            const targetSentence = sentences[currentDrillIdx];
            const percentDone = Math.round((currentDrillIdx / sentences.length) * 100);

            stageContentHtml = `
                <div class="lesson-content-card">
                    <span class="activity-badge">Speaking Drill (Sentence ${currentDrillIdx + 1} / ${sentences.length})</span>
                    <h2 class="drill-repeat-text" id="lessonDrillHearBtn" title="Click to hear pronunciation">
                        "${targetSentence}" 
                        <i data-lucide="volume-2" style="display:inline-block; vertical-align:middle; width:22px; margin-left:0.5rem; color:var(--primary);"></i>
                    </h2>
                    
                    <div style="margin-top:1.5rem; width:100%; max-width:400px; display:flex; flex-direction:column; align-items:center; gap:1rem;">
                        <button class="mic-btn" id="lessonDrillMic" aria-label="Sentence repeat mic"><i data-lucide="mic"></i></button>
                        <div class="voice-status-text" id="lessonDrillStatus">Click mic and repeat the sentence.</div>
                    </div>

                    <div style="width:100%; max-width:300px; margin-top:2rem;">
                        <div class="progress-bar-container">
                            <div class="progress-bar-fill" style="width:${percentDone}%;"></div>
                        </div>
                    </div>
                </div>
            `;
            break;

        case "conversation":
            const convHistory = lessonState.conversationHistory || [];
            const convHtml = convHistory.map(c => {
                const isTutor = c.sender === "tutor";
                const initial = isTutor ? "A" : "U";
                return `
                    <div style="display:flex; gap:0.75rem; margin-bottom:0.75rem; justify-content:${isTutor ? 'flex-start' : 'flex-end'};">
                        <div class="bubble-avatar" style="width:28px; height:28px; font-size:0.8rem; background:var(--gradient-${isTutor ? 'primary' : 'accent'}); color:#fff;">${initial}</div>
                        <div class="bubble-content" style="padding:0.5rem 0.85rem; font-size:0.9rem; background:${isTutor ? 'var(--bg-card)' : 'rgba(99,102,241,0.15)'};">
                            <p>${c.text}</p>
                        </div>
                    </div>
                `;
            }).join("");

            stageContentHtml = `
                <div class="lesson-content-card" style="text-align:left; justify-content:space-between; min-height:300px; padding:1rem 2rem;">
                    <div style="text-align:center; width:100%;">
                        <span class="activity-badge">Mini Conversation</span>
                        <h3 style="font-size:1.2rem; font-family:Outfit; margin-top:0.25rem;">Put today's words to practice!</h3>
                    </div>

                    <div style="flex:1; width:100%; overflow-y:auto; max-height:180px; margin:1rem 0; padding-right:0.5rem;" id="lessonConvList">
                        ${convHtml}
                    </div>

                    <div style="width:100%; display:flex; gap:0.5rem;">
                        <input type="text" id="lessonConvInput" class="form-control" placeholder="Type your reply to Aria...">
                        <button class="btn btn-primary" id="lessonConvSend" style="padding:0.75rem;"><i data-lucide="send"></i></button>
                        <button class="mic-btn" id="lessonConvMic" style="width:42px; height:42px;"><i data-lucide="mic"></i></button>
                    </div>
                    <div class="voice-status-text" id="lessonConvStatus" style="font-size:0.8rem; margin-top:0.25rem; width:100%; text-align:center;">Aria is listening.</div>
                </div>
            `;
            break;

        case "wrapup":
            stageContentHtml = `
                <div class="lesson-content-card">
                    <div class="grade-badge">A</div>
                    <h2 class="lesson-section-title" style="margin-top:1rem;">Lesson Complete!</h2>
                    <p style="color:var(--text-secondary); max-width:550px;">
                        ${lesson.stages.wrapup.summary} You have been rewarded with 50 XP for completing today's study goal!
                    </p>
                    
                    <div style="background:rgba(16, 185, 129, 0.1); border:1px solid rgba(16, 185, 129, 0.25); border-radius:8px; padding:0.75rem 1.5rem; display:flex; justify-content:space-between; font-weight:700; color:var(--success); margin:1.5rem 0; width:100%; max-width:320px;">
                        <span>Lesson Payout:</span>
                        <span><i data-lucide="coins" style="vertical-align:middle; width:16px;"></i> +50 XP</span>
                    </div>

                    <button class="btn btn-primary" id="lessonFinishBtn">Return to Dashboard</button>
                </div>
            `;
            break;
    }

    return `
        <div class="glass-card" style="animation: fadeIn 0.4s ease-out;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; border-bottom:1px solid var(--border-color); padding-bottom:1rem;">
                <div>
                    <h4 style="font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted);">${level} • Unit ${lesson.unit}</h4>
                    <h1 style="font-size: 1.6rem; font-family: Outfit; font-weight: 800;">${lesson.lessonTitle}</h1>
                </div>
                <button class="btn btn-secondary" id="lessonQuitBtn" style="padding:0.4rem 0.8rem; font-size:0.85rem;"><i data-lucide="x"></i> Quit Lesson</button>
            </div>

            <!-- Steps Progress Node Bar -->
            <div class="lesson-progress-steps">
                ${stepsHtml}
            </div>

            <!-- Stage Body Content -->
            <div class="lesson-body">
                <div id="lessonStageContainer" style="width:100%;">
                    ${stageContentHtml}
                </div>

                <!-- Navigation Controls -->
                ${currentStage !== "wrapup" ? `
                    <div style="display:flex; justify-content:space-between; margin-top:2rem; border-top:1px solid var(--border-color); padding-top:1rem;">
                        <button class="btn btn-secondary" id="lessonPrevBtn" ${currentStage === "warmup" ? "disabled" : ""}><i data-lucide="arrow-left"></i> Previous</button>
                        <button class="btn btn-primary" id="lessonNextBtn">Next <i data-lucide="arrow-right"></i></button>
                    </div>
                ` : ""}
            </div>
        </div>
    `;
}

export function bindLessonEvents(container, lessonState, userProfile, updateProfileCallback, navigateCallback) {
    const level = (userProfile.englishLevel || "beginner").toLowerCase();
    const lessons = LESSON_DATA[level] || LESSON_DATA.beginner;
    const lessonIdx = (userProfile.currentLesson - 1) % lessons.length;
    const lesson = lessons[lessonIdx];

    const quitBtn = container.querySelector("#lessonQuitBtn");
    const prevBtn = container.querySelector("#lessonPrevBtn");
    const nextBtn = container.querySelector("#lessonNextBtn");
    
    // Stop any speech sounds on exit
    const stopAudio = () => {
        speechService.stopSpeaking();
        speechService.stopListening();
    };

    // Quit Lesson
    if (quitBtn) {
        quitBtn.addEventListener("click", () => {
            stopAudio();
            navigateCallback("dashboard");
        });
    }

    // Step progression indices
    const stagesList = ["warmup", "intro", "vocab", "drill", "conversation", "wrapup"];
    
    const navigateStage = (direction) => {
        stopAudio();
        const activeIdx = stagesList.indexOf(lessonState.stage);
        let targetIdx = activeIdx + direction;
        
        if (targetIdx >= 0 && targetIdx < stagesList.length) {
            lessonState.stage = stagesList[targetIdx];
            
            // Special initialization per stage
            if (lessonState.stage === "drill") {
                lessonState.drillIndex = 0;
            } else if (lessonState.stage === "conversation") {
                lessonState.conversationHistory = [{ sender: "tutor", text: lesson.stages.conversation.prompts[0] }];
                setTimeout(() => {
                    speechService.speak(lesson.stages.conversation.prompts[0]);
                }, 500);
            } else if (lessonState.stage === "wrapup") {
                // Lesson complete! Award XP
                const updatedHistory = userProfile.sessionHistory ? [...userProfile.sessionHistory] : [];
                updatedHistory.push({
                    summary: `Completed Lesson: ${lesson.lessonTitle}`,
                    xp: 50,
                    date: new Date().toLocaleDateString()
                });

                // Increment lesson profile field
                updateProfileCallback({
                    xp: userProfile.xp + 50,
                    currentLesson: userProfile.currentLesson + 1,
                    sessionHistory: updatedHistory
                });

                if (window.confetti) {
                    window.confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
                }
            }

            navigateCallback("lesson"); // re-renders current component
        }
    };

    if (prevBtn) prevBtn.addEventListener("click", () => navigateStage(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => navigateStage(1));

    // Warm-up Stage Events
    if (lessonState.stage === "warmup") {
        const speakQBtn = container.querySelector("#lessonWarmupSpeakQ");
        const mic = container.querySelector("#lessonWarmupMic");
        const input = container.querySelector("#lessonWarmupInput");
        const status = container.querySelector("#lessonWarmupStatus");
        
        speakQBtn.addEventListener("click", () => {
            speechService.speak(lesson.stages.warmup.question);
        });

        let isListening = false;
        mic.addEventListener("click", () => {
            if (isListening) {
                speechService.stopListening();
                mic.classList.remove("active");
                isListening = false;
            } else {
                if (!speechService.isSTTSupported) {
                    status.textContent = "Mic input is not supported. Please type.";
                    return;
                }
                mic.classList.add("active");
                status.textContent = "Listening...";
                isListening = true;

                speechService.startListening(
                    (txt) => { input.value = txt; },
                    () => {
                        mic.classList.remove("active");
                        isListening = false;
                        status.textContent = "Click next to continue.";
                    },
                    (err) => {
                        mic.classList.remove("active");
                        isListening = false;
                        status.textContent = `Mic error: ${err}`;
                    }
                );
            }
        });
    }

    // Intro Stage Events
    if (lessonState.stage === "intro") {
        const speakAll = container.querySelector("#lessonIntroSpeakAll");
        const speakExBtns = container.querySelectorAll(".speak-ex-btn");
        
        speakAll.addEventListener("click", () => {
            speechService.speak(lesson.stages.introduction.explanation);
        });

        speakExBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const txt = btn.getAttribute("data-text");
                speechService.speak(txt);
            });
        });
    }

    // Vocab Stage Events
    if (lessonState.stage === "vocab") {
        const speakWordBtns = container.querySelectorAll(".speak-word-btn");
        speakWordBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                const word = btn.getAttribute("data-word");
                speechService.speak(word);
            });
        });
    }

    // Speaking Drill Events
    if (lessonState.stage === "drill") {
        const drillIndex = lessonState.drillIndex || 0;
        const targetSentence = lesson.stages.drill.sentences[drillIndex];
        const hearBtn = container.querySelector("#lessonDrillHearBtn");
        const mic = container.querySelector("#lessonDrillMic");
        const status = container.querySelector("#lessonDrillStatus");

        hearBtn.addEventListener("click", () => {
            speechService.speak(targetSentence);
        });

        let isListening = false;
        mic.addEventListener("click", () => {
            if (isListening) {
                speechService.stopListening();
                mic.classList.remove("active");
                isListening = false;
            } else {
                if (!speechService.isSTTSupported) {
                    status.textContent = "Mic input is not supported in this browser.";
                    return;
                }
                mic.classList.add("active");
                status.textContent = "Repeat: " + targetSentence;
                isListening = true;

                speechService.startListening(
                    async (txt) => {
                        // Compare speech
                        status.textContent = "Analyzing pronunciation...";
                        const feedback = await aiService.getResponse("DRILL", txt, userProfile, {
                            targetText: targetSentence
                        });

                        status.textContent = feedback.text;
                        speechService.speak(feedback.text);

                        if (feedback.status === "correct" || feedback.status === "partial") {
                            // Progress to next sentence after 2.5 seconds
                            setTimeout(() => {
                                if (drillIndex + 1 < lesson.stages.drill.sentences.length) {
                                    lessonState.drillIndex += 1;
                                    navigateCallback("lesson");
                                } else {
                                    navigateStage(1); // auto next to conversation
                                }
                            }, 2500);
                        }
                    },
                    () => {
                        mic.classList.remove("active");
                        isListening = false;
                    },
                    (err) => {
                        mic.classList.remove("active");
                        isListening = false;
                        status.textContent = `Error: ${err}`;
                    }
                );
            }
        });
    }

    // Conversation Stage Events
    if (lessonState.stage === "conversation") {
        const convList = container.querySelector("#lessonConvList");
        const input = container.querySelector("#lessonConvInput");
        const sendBtn = container.querySelector("#lessonConvSend");
        const mic = container.querySelector("#lessonConvMic");
        const status = container.querySelector("#lessonConvStatus");

        const sendReply = async (text) => {
            if (!text.trim()) return;

            stopAudio();
            lessonState.conversationHistory.push({ sender: "user", text });
            renderChatHistory();

            status.textContent = "Aria is analyzing...";
            try {
                const reply = await aiService.getResponse("LESSON", text, userProfile);
                lessonState.conversationHistory.push({ sender: "tutor", text: reply });
                renderChatHistory();
                
                status.textContent = "Aria is speaking...";
                speechService.speak(reply, null, () => {
                    status.textContent = "Aria is ready. Respond.";
                });
            } catch (err) {
                status.textContent = "Connection issue. Please proceed to Next stage.";
            }
        };

        const renderChatHistory = () => {
            const chatHtml = lessonState.conversationHistory.map(c => {
                const isTutor = c.sender === "tutor";
                const initial = isTutor ? "A" : "U";
                return `
                    <div style="display:flex; gap:0.75rem; margin-bottom:0.75rem; justify-content:${isTutor ? 'flex-start' : 'flex-end'};">
                        <div class="bubble-avatar" style="width:28px; height:28px; font-size:0.8rem; background:var(--gradient-${isTutor ? 'primary' : 'accent'}); color:#fff;">${initial}</div>
                        <div class="bubble-content" style="padding:0.5rem 0.85rem; font-size:0.9rem; background:${isTutor ? 'var(--bg-card)' : 'rgba(99,102,241,0.15)'};">
                            <p>${c.text}</p>
                        </div>
                    </div>
                `;
            }).join("");
            convList.innerHTML = chatHtml;
            convList.scrollTop = convList.scrollHeight;
        };

        sendBtn.addEventListener("click", () => {
            const txt = input.value.trim();
            if (txt) {
                input.value = "";
                sendReply(txt);
            }
        });

        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                const txt = input.value.trim();
                if (txt) {
                    input.value = "";
                    sendReply(txt);
                }
            }
        });

        let isListening = false;
        mic.addEventListener("click", () => {
            if (isListening) {
                speechService.stopListening();
                mic.classList.remove("active");
                isListening = false;
            } else {
                if (!speechService.isSTTSupported) {
                    status.textContent = "Speech recognition is not supported.";
                    return;
                }
                mic.classList.add("active");
                status.textContent = "Listening to your reply...";
                isListening = true;

                speechService.startListening(
                    (txt) => { input.value = txt; },
                    () => {
                        mic.classList.remove("active");
                        isListening = false;
                        const val = input.value;
                        if (val) {
                            input.value = "";
                            sendReply(val);
                        } else {
                            status.textContent = "Ready.";
                        }
                    },
                    (err) => {
                        mic.classList.remove("active");
                        isListening = false;
                        status.textContent = `Mic error: ${err}`;
                    }
                );
            }
        });
    }

    // Wrap-up Stage Events
    if (lessonState.stage === "wrapup") {
        const finishBtn = container.querySelector("#lessonFinishBtn");
        if (finishBtn) {
            finishBtn.addEventListener("click", () => {
                stopAudio();
                navigateCallback("dashboard");
            });
        }
    }
}
