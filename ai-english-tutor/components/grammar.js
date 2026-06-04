// components/grammar.js — Mode 6: Grammar Correction Assistant

import { speechService } from '../speech.js';
import { aiService } from '../ai.js';

export function renderGrammar(inputText, isRecording, resultHtml) {
    return `
        <div class="glass-card" style="animation: fadeIn 0.4s ease-out; max-width: 800px; margin: 0 auto; padding: 2.5rem;">
            <div style="margin-bottom: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem;">
                <h1 style="font-size: 1.6rem; font-family: Outfit; font-weight: 800;">Grammar Corrector</h1>
                <p style="color:var(--text-secondary); margin-top:0.25rem;">Type or speak a sentence, and Aria will fix any errors and explain the rules in simple English.</p>
            </div>

            <!-- Workspace Textarea input -->
            <div class="form-group" style="position: relative;">
                <label class="form-label">Enter Sentence</label>
                <textarea id="grammarTextArea" class="form-control" style="min-height: 120px; padding-right: 3rem; font-size: 1.1rem; resize: none;" placeholder="Type here or use the microphone...">${inputText || ""}</textarea>
                
                <button class="btn btn-secondary btn-circle ${isRecording ? 'active' : ''}" id="grammarMicBtn" style="position: absolute; right: 10px; bottom: 10px; border-radius: 50%; width: 42px; height: 42px; background:${isRecording ? 'var(--danger)' : 'rgba(22,33,56,0.8)'};" title="Speak sentence">
                    <i data-lucide="mic" style="width:18px;"></i>
                </button>
            </div>

            <!-- Control Actions -->
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:1.5rem;">
                <span class="voice-status-text" id="grammarStatusLabel" style="font-size:0.85rem;">Ready. Typing earns 10 XP.</span>
                <button class="btn btn-primary" id="grammarCheckBtn"><i data-lucide="spell-check"></i> Check Grammar</button>
            </div>

            <!-- Analysis results block -->
            <div id="grammarResultContainer" style="margin-top:2.5rem;">
                ${resultHtml || ""}
            </div>
        </div>
    `;
}

export function bindGrammarEvents(container, appState, updateProfileCallback, navigateCallback) {
    const textArea = container.querySelector("#grammarTextArea");
    const checkBtn = container.querySelector("#grammarCheckBtn");
    const micBtn = container.querySelector("#grammarMicBtn");
    const statusLabel = container.querySelector("#grammarStatusLabel");
    const resultContainer = container.querySelector("#grammarResultContainer");

    let isListening = false;

    // Trigger grammar checks
    const runAnalysis = async () => {
        const text = textArea.value.trim();
        if (!text) {
            statusLabel.textContent = "Please enter some text first.";
            return;
        }

        statusLabel.textContent = "Aria is analyzing grammar structures...";
        speechService.stopSpeaking();

        try {
            // Call AI mode 6 (GRAMMAR)
            const feedback = await aiService.getResponse("GRAMMAR", text, appState.userProfile);
            
            // Format result text formatting (bolding correction block headings, bullet markings)
            let formattedHtml = feedback
                .replace(/\n/g, '<br>')
                .replace(/❌ What you said:/g, '<strong style="color:var(--danger); font-size:1.1rem;"><i data-lucide="x-circle" style="vertical-align:middle; width:16px;"></i> What you said:</strong>')
                .replace(/✅ Correction:/g, '<strong style="color:var(--success); font-size:1.1rem;"><i data-lucide="check-circle-2" style="vertical-align:middle; width:16px;"></i> Correction:</strong>')
                .replace(/📖 Why:/g, '<strong style="color:var(--primary);"><i data-lucide="book-open" style="vertical-align:middle; width:16px;"></i> Why:</strong>')
                .replace(/💡 Example:/g, '<strong style="color:var(--warning);"><i data-lucide="lightbulb" style="vertical-align:middle; width:16px;"></i> Example:</strong>')
                .replace(/💬 Native Hint:/g, '<strong style="color:var(--accent);"><i data-lucide="languages" style="vertical-align:middle; width:16px;"></i> Native Hint:</strong>');

            const resultHtml = `
                <div class="glass-card" style="background: rgba(255, 255, 255, 0.02); padding: 1.5rem; line-height: 1.7; border-color: rgba(99,102,241,0.2);">
                    ${formattedHtml}
                </div>
            `;

            appState.grammarInputText = text;
            appState.grammarResultHtml = resultHtml;

            // Award coins
            const historyItem = {
                summary: `Used Grammar Corrector`,
                xp: 10,
                date: new Date().toLocaleDateString()
            };
            const updatedHistory = appState.userProfile.sessionHistory ? [...appState.userProfile.sessionHistory] : [];
            updatedHistory.push(historyItem);

            updateProfileCallback({
                xp: appState.userProfile.xp + 10,
                sessionHistory: updatedHistory
            });

            // Re-render
            navigateCallback("grammar");
        } catch (e) {
            console.error("Grammar check error:", e);
            statusLabel.textContent = "Connection issue. Try typing another sentence.";
        }
    };

    checkBtn.addEventListener("click", runAnalysis);

    // Speak toggle
    micBtn.addEventListener("click", () => {
        if (isListening) {
            speechService.stopListening();
            micBtn.style.background = "rgba(22,33,56,0.8)";
            isListening = false;
        } else {
            if (!speechService.isSTTSupported) {
                statusLabel.textContent = "Mic input is not supported in this browser.";
                return;
            }
            micBtn.style.background = "var(--danger)";
            statusLabel.textContent = "Listening... Speak your sentence.";
            isListening = true;

            speechService.startListening(
                (txt) => {
                    textArea.value = txt;
                },
                () => {
                    micBtn.style.background = "rgba(22,33,56,0.8)";
                    isListening = false;
                    statusLabel.textContent = "Ready. Click Check Grammar.";
                },
                (err) => {
                    console.error("STT error:", err);
                    micBtn.style.background = "rgba(22,33,56,0.8)";
                    isListening = false;
                    statusLabel.textContent = `Mic error: ${err}`;
                }
            );
        }
    });

    // Capture text modifications in state
    textArea.addEventListener("input", () => {
        appState.grammarInputText = textArea.value;
    });
}
