// app.js — Main Application State, Router, and Controller Coordinator

// Import Views
import { renderSidebar, bindSidebarEvents } from './components/sidebar.js';
import { renderDashboard, bindDashboardEvents } from './components/dashboard.js';
import { renderVoiceChat, bindVoiceChatEvents } from './components/voice-chat.js';
import { renderRoleplay, bindRoleplayEvents } from './components/roleplay.js';
import { renderLesson, bindLessonEvents } from './components/lesson.js';
import { renderDrill, bindDrillEvents } from './components/drill.js';
import { renderReadAloud, bindReadAloudEvents } from './components/read-aloud.js';
import { renderGrammar, bindGrammarEvents } from './components/grammar.js';
import { renderVocabulary, bindVocabularyEvents } from './components/vocabulary.js';
import { renderReview, bindReviewEvents } from './components/review.js';
import { renderSettings, bindSettingsEvents } from './components/settings.js';

// Import Services
import { speechService } from './speech.js';
import { aiService } from './ai.js';

// Default Baseline User Profile Data
const DEFAULT_PROFILE = {
    name: "Student",
    nativeLanguage: "Hindi",
    englishLevel: "Beginner",
    currentUnit: 1,
    currentLesson: 1,
    dailyGoal: 15,
    streak: 1,
    xp: 0,
    weakAreas: ["past tense", "th sounds", "filler words"],
    vocabularyBank: [],
    sessionHistory: [],
    lastSessionSummary: "Introductions and spelling pronunciations.",
    apiKey: ""
};

// Global App State Object
const appState = {
    userProfile: null,
    activeView: "dashboard",
    hasGreeted: false,

    // Ephemeral Component States
    voiceChatHistory: [],
    
    activeScenario: null, // Roleplay
    roleplayHistory: [],
    roleplayCompletedTasks: [],
    roleplayTurns: 0,

    lessonState: { stage: "warmup", drillIndex: 0, conversationHistory: [] }, // Daily Lesson
    
    activeDrill: null, // Speaking Drill
    drillIndex: 0,
    drillScoresList: [],
    drillFeedback: "",
    drillMicRunning: false,

    activePassage: null, // Read Aloud
    readAloudRecordState: { isRecording: false, transcript: "" },
    readAloudScoreCard: null,

    grammarInputText: "", // Grammar Correction
    grammarResultHtml: "",

    activeWordCard: null, // Vocabulary
    vocabSearchInputText: "",
    vocabIsFlipped: false,

    activeSessionReview: null // Coaching Review (Mode 8)
};

// Load Profile from LocalStorage or fallback to default
function loadUserProfile() {
    try {
        const stored = localStorage.getItem("aria_user_profile");
        if (stored) {
            appState.userProfile = JSON.parse(stored);
            // Sync optional streak resets if not active for > 1 day
            const lastActive = localStorage.getItem("aria_last_active_date");
            const today = new Date().toDateString();
            if (lastActive && lastActive !== today) {
                const diffTime = Math.abs(new Date(today) - new Date(lastActive));
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                if (diffDays > 1) {
                    appState.userProfile.streak = 1; // reset streak if missed a day
                } else if (diffDays === 1) {
                    appState.userProfile.streak += 1; // increment streak on consecutive day
                }
                localStorage.setItem("aria_last_active_date", today);
                saveUserProfile();
            }
        } else {
            appState.userProfile = { ...DEFAULT_PROFILE };
            localStorage.setItem("aria_last_active_date", new Date().toDateString());
            saveUserProfile();
        }
    } catch (e) {
        console.error("Local storage access failed:", e);
        appState.userProfile = { ...DEFAULT_PROFILE };
    }
}

// Save Profile to LocalStorage
function saveUserProfile() {
    try {
        localStorage.setItem("aria_user_profile", JSON.stringify(appState.userProfile));
    } catch (e) {
        console.error("Failed to save user profile:", e);
    }
}

// Update Profile Fields dynamically
function updateProfile(newFields) {
    appState.userProfile = { ...appState.userProfile, ...newFields };
    saveUserProfile();
    syncHeaderStats();
    renderAppSidebar();
}

// Sync Stat Badges in top header bar
function syncHeaderStats() {
    const streakLabel = document.getElementById("headerStreak");
    const xpLabel = document.getElementById("headerXP");
    if (streakLabel) streakLabel.textContent = appState.userProfile.streak || 0;
    if (xpLabel) xpLabel.textContent = appState.userProfile.xp || 0;
}

// Render Navigation Sidebar
function renderAppSidebar() {
    const sidebarContainer = document.getElementById("appSidebar");
    if (sidebarContainer) {
        sidebarContainer.innerHTML = renderSidebar(appState.userProfile, appState.activeView);
        bindSidebarEvents(sidebarContainer, (targetView) => {
            navigateTo(targetView);
            // On mobile view close sidebar after selection
            document.getElementById("appSidebar").classList.remove("open");
        });
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }
}

// Router: Navigate between views
function navigateTo(viewId) {
    appState.activeView = viewId;

    // Stop speaking/listening when switching views
    speechService.stopSpeaking();
    speechService.stopListening();

    const viewport = document.getElementById("appViewport");
    if (!viewport) return;

    // Highlight active sidebar item
    renderAppSidebar();

    // Renders active views
    switch (viewId) {
        case "dashboard":
            viewport.innerHTML = renderDashboard(appState.userProfile);
            bindDashboardEvents(viewport, appState.userProfile, navigateTo);
            break;

        case "voice-chat":
            viewport.innerHTML = renderVoiceChat(appState.voiceChatHistory);
            bindVoiceChatEvents(viewport, appState.voiceChatHistory, appState.userProfile, updateProfile, navigateTo);
            break;

        case "roleplay":
            viewport.innerHTML = renderRoleplay(appState.activeScenario, appState.roleplayHistory, appState.roleplayCompletedTasks);
            bindRoleplayEvents(viewport, appState, updateProfile, navigateTo);
            break;

        case "lesson":
            viewport.innerHTML = renderLesson(appState.lessonState, appState.userProfile);
            bindLessonEvents(viewport, appState.lessonState, appState.userProfile, updateProfile, navigateTo);
            break;

        case "drill":
            viewport.innerHTML = renderDrill(appState.activeDrill, appState.drillIndex, appState.drillFeedback, appState.drillMicRunning);
            bindDrillEvents(viewport, appState, updateProfile, navigateTo);
            break;

        case "read-aloud":
            viewport.innerHTML = renderReadAloud(appState.activePassage, appState.readAloudRecordState, appState.readAloudScoreCard);
            bindReadAloudEvents(viewport, appState, updateProfile, navigateTo);
            break;

        case "grammar":
            viewport.innerHTML = renderGrammar(appState.grammarInputText, false, appState.grammarResultHtml);
            bindGrammarEvents(viewport, appState, updateProfile, navigateTo);
            break;

        case "vocabulary":
            viewport.innerHTML = renderVocabulary(appState.activeWordCard, appState.userProfile.vocabularyBank, appState.vocabSearchInputText, appState.vocabIsFlipped);
            bindVocabularyEvents(viewport, appState, updateProfile, navigateTo);
            break;

        case "review":
            viewport.innerHTML = renderReview(appState.activeSessionReview);
            bindReviewEvents(viewport, appState.activeSessionReview, navigateTo);
            break;

        case "settings":
            viewport.innerHTML = renderSettings(appState.userProfile);
            bindSettingsEvents(viewport, appState.userProfile, updateProfile, navigateTo);
            break;

        default:
            viewport.innerHTML = `<div class="glass-card"><h2>View "${viewId}" is under construction.</h2></div>`;
    }

    // Refresh dynamic Lucide icons
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// Initial Session Startup Sequence Binds
async function startSessionWelcome() {
    if (appState.hasGreeted) return;
    
    // Greet user
    try {
        const welcomeMessage = await aiService.getResponse("START", "", appState.userProfile);
        
        // Push welcome bubble to voice chat history so it begins there
        appState.voiceChatHistory.push({ sender: "tutor", text: welcomeMessage });

        // Speak welcome sequence
        speechService.speak(welcomeMessage);
    } catch (e) {
        console.error("Welcome greeting failed:", e);
    }

    appState.hasGreeted = true;
}

// App Initialization entry point
window.addEventListener("DOMContentLoaded", () => {
    // 1. Load User data
    loadUserProfile();

    // 2. Setup Top Stat Indicators
    syncHeaderStats();

    // 3. Render Navigation sidebar
    renderAppSidebar();

    // 4. Set Default view to dashboard
    navigateTo("dashboard");

    // 5. Setup responsive menu toggle trigger for mobile devices
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("appSidebar");
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            sidebar.classList.toggle("open");
        });
        
        // Tap viewport to close sidebar if open
        document.body.addEventListener("click", () => {
            sidebar.classList.remove("open");
        });
        sidebar.addEventListener("click", (e) => {
            e.stopPropagation();
        });
    }

    // 6. Start welcome sequence voice synthesis greeting
    setTimeout(startSessionWelcome, 1000);
});
