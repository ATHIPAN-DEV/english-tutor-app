// components/vocabulary.js — Mode 7: Vocabulary Builder & Flashcards

import { NATIVE_TRANSLATIONS } from '../data.js';
import { speechService } from '../speech.js';
import { aiService } from '../ai.js';

export function renderVocabulary(activeWordCard, glossaryBank, searchInputText, isFlipped) {
    // Standard default word if none active
    const card = activeWordCard || {
        word: "Eloquent",
        phonetic: "EL-oh-kwent",
        pos: "adjective",
        definition: "Able to speak clearly, fluently, and expressively.",
        example: "She gave an eloquent speech at the international conference.",
        native_translation: "(Hindi: सुवक्ता)",
        memory_tip: "Think of 'eloquent' as someone who speaks so well it flows like water.",
        level: "intermediate"
    };

    const isFlippedClass = isFlipped ? "flipped" : "";

    const bankRows = glossaryBank && glossaryBank.length > 0
        ? glossaryBank.map((item, idx) => `
            <tr>
                <td><strong>${item.word}</strong></td>
                <td><span style="font-size:0.75rem; text-transform:uppercase; background:rgba(99,102,241,0.1); color:var(--primary); padding:0.15rem 0.35rem; border-radius:4px;">${item.pos}</span></td>
                <td style="font-size:0.85rem; color:var(--text-secondary);">${item.definition}</td>
                <td>
                    <button class="btn btn-secondary speak-row-btn" data-word="${item.word}" style="padding:0.25rem 0.5rem; font-size:0.75rem;"><i data-lucide="volume-2" style="width:12px;"></i></button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted); font-size:0.85rem; padding:1.5rem;">Your vocabulary bank is empty. Mark words as mastered to save them!</td></tr>`;

    return `
        <div class="vocabulary-layout" style="animation: fadeIn 0.4s ease-out;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:1rem;">
                <div>
                    <h1 style="font-size: 1.6rem; font-family: Outfit; font-weight:800;">Vocabulary Builder</h1>
                    <p style="color:var(--text-secondary); margin-top:0.25rem;">Learn new terms, memorize definitions, and build your vocabulary bank bank.</p>
                </div>
                
                <!-- Quick Word Search Box -->
                <div style="display:flex; gap:0.5rem;">
                    <input type="text" id="vocabSearchInput" class="form-control" style="width:200px;" value="${searchInputText || ""}" placeholder="Search any word...">
                    <button class="btn btn-primary" id="vocabSearchBtn" style="padding:0.75rem;"><i data-lucide="search"></i></button>
                </div>
            </div>

            <!-- Double-sided Flipping Flashcard Workspace -->
            <div class="flashcard-wrapper ${isFlippedClass}" id="vocabCardWrapper">
                <div class="flashcard">
                    <!-- FRONT FACE -->
                    <div class="flashcard-face flashcard-front">
                        <span style="font-size:0.75rem; text-transform:uppercase; color:var(--primary); font-weight:700; letter-spacing:0.05em; background:rgba(99,102,241,0.1); padding:0.25rem 0.65rem; border-radius:12px; margin-bottom:1rem;">${card.pos}</span>
                        <div class="word-card-text" id="vocabWordText">${card.word}</div>
                        <div style="font-family:Fira Code, monospace; font-size:1rem; color:var(--text-secondary);">/${card.phonetic}/</div>
                        <p style="margin-top:1.5rem; font-size:0.85rem; color:var(--text-muted);">Click card to reveal definition</p>
                    </div>

                    <!-- BACK FACE -->
                    <div class="flashcard-face flashcard-back">
                        <div style="text-align:left; width:100%;">
                            <strong style="color:var(--text-muted); font-size:0.75rem; text-transform:uppercase; display:block; margin-bottom:0.25rem;">Definition</strong>
                            <p style="font-size:0.95rem; font-weight:500; margin-bottom:0.75rem;">${card.definition}</p>
                            
                            <strong style="color:var(--text-muted); font-size:0.75rem; text-transform:uppercase; display:block; margin-bottom:0.25rem;">Example Sentence</strong>
                            <p style="font-size:0.85rem; font-style:italic; margin-bottom:0.75rem; color:var(--text-secondary);">"${card.example}"</p>
                            
                            ${card.native_translation ? `
                                <strong style="color:var(--text-muted); font-size:0.75rem; text-transform:uppercase; display:block; margin-bottom:0.25rem;">Native translation</strong>
                                <p style="font-size:0.85rem; color:var(--warning); margin-bottom:0.75rem;">${card.native_translation}</p>
                            ` : ""}
                            
                            <strong style="color:var(--text-muted); font-size:0.75rem; text-transform:uppercase; display:block; margin-bottom:0.25rem;">Memory Tip</strong>
                            <p style="font-size:0.8rem; color:var(--success);">${card.memory_tip || "Create a sentence using this word."}</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Flashcard Control buttons -->
            <div style="display:flex; justify-content:center; gap:1rem; margin-top:-0.5rem;">
                <button class="btn btn-secondary" id="vocabSpeakBtn"><i data-lucide="volume-2"></i> Listen Pronunciation</button>
                <button class="btn btn-success" id="vocabMasterBtn"><i data-lucide="check"></i> Master Word (+5 XP)</button>
            </div>

            <!-- Vocabulary Table Ledger -->
            <div class="glass-card" style="margin-top:1.5rem;">
                <h3 style="font-size:1.2rem; font-family:Outfit; margin-bottom:1rem;"><i data-lucide="folder-heart" style="color:var(--primary); vertical-align:middle; width:18px; margin-right:0.5rem;"></i> Vocabulary Bank</h3>
                <div style="overflow-x:auto;">
                    <table class="vocab-bank-table">
                        <thead>
                            <tr>
                                <th style="width:20%;">Word</th>
                                <th style="width:15%;">Category</th>
                                <th style="width:55%;">Definition</th>
                                <th style="width:10%;">Audio</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bankRows}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

export function bindVocabularyEvents(container, appState, updateProfileCallback, navigateCallback) {
    const cardWrapper = container.querySelector("#vocabCardWrapper");
    const searchInput = container.querySelector("#vocabSearchInput");
    const searchBtn = container.querySelector("#vocabSearchBtn");
    const speakBtn = container.querySelector("#vocabSpeakBtn");
    const masterBtn = container.querySelector("#vocabMasterBtn");
    const speakRowBtns = container.querySelectorAll(".speak-row-btn");

    const currentWord = appState.activeWordCard || { word: "Eloquent" };

    // Flip toggle behavior
    cardWrapper.addEventListener("click", () => {
        appState.vocabIsFlipped = !appState.vocabIsFlipped;
        navigateCallback("vocabulary");
    });

    // Audio triggers
    speakBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // prevent flipping card
        speechService.speak(currentWord.word);
    });

    speakRowBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const w = btn.getAttribute("data-word");
            speechService.speak(w);
        });
    });

    // Search query behavior
    const performSearch = async () => {
        const query = searchInput.value.trim();
        if (!query) return;

        speechService.stopSpeaking();

        try {
            const wordData = await aiService.getResponse("VOCABULARY", "", appState.userProfile, { word: query });
            appState.activeWordCard = wordData;
            appState.vocabIsFlipped = false;
            appState.vocabSearchInputText = "";
            navigateCallback("vocabulary");
        } catch (e) {
            console.error("Vocabulary search API call failed:", e);
        }
    };

    searchBtn.addEventListener("click", performSearch);
    
    searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") performSearch();
    });

    searchInput.addEventListener("input", () => {
        appState.vocabSearchInputText = searchInput.value;
    });

    // Master Word (adds to dictionary ledger)
    masterBtn.addEventListener("click", (e) => {
        e.stopPropagation();

        const activeCard = appState.activeWordCard || {
            word: "Eloquent",
            pos: "adjective",
            definition: "Able to speak clearly, fluently, and expressively."
        };

        const bank = appState.userProfile.vocabularyBank ? [...appState.userProfile.vocabularyBank] : [];
        
        // Prevent duplicate logs
        if (bank.some(item => item.word.toLowerCase() === activeCard.word.toLowerCase())) {
            alert(`"${activeCard.word}" is already in your Vocabulary Bank!`);
            return;
        }

        bank.push({
            word: activeCard.word,
            pos: activeCard.pos,
            definition: activeCard.definition
        });

        // Award 5 XP per word
        const updatedHistory = appState.userProfile.sessionHistory ? [...appState.userProfile.sessionHistory] : [];
        updatedHistory.push({
            summary: `Mastered word: "${activeCard.word}"`,
            xp: 5,
            date: new Date().toLocaleDateString()
        });

        updateProfileCallback({
            xp: appState.userProfile.xp + 5,
            vocabularyBank: bank,
            sessionHistory: updatedHistory
        });

        // Small success alert feedback and confetti burst
        if (window.confetti) {
            window.confetti({ particleCount: 40, spread: 40 });
        }

        alert(`"${activeCard.word}" added to Vocabulary Bank. +5 XP!`);
        navigateCallback("vocabulary");
    });
}
