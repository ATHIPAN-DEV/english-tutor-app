// components/settings.js — Profile & API settings View

export function renderSettings(userProfile) {
    const nativeLanguages = [
        "Hindi", "Tamil", "Telugu", "Kannada", "Marathi", "Bengali", "Gujarati", "Malayalam", "Urdu", "Punjabi",
        "Spanish", "French", "Arabic", "Portuguese", "German", "Russian", "Chinese", "Japanese", "Indonesian", "Filipino"
    ];

    const currentLevel = userProfile.englishLevel || "Beginner";

    const langOptionsHtml = nativeLanguages.map(lang => {
        const isSel = lang.toLowerCase() === (userProfile.nativeLanguage || "hindi").toLowerCase() ? "selected" : "";
        return `<option value="${lang}" ${isSel}>${lang}</option>`;
    }).join("");

    return `
        <div class="glass-card" style="animation: fadeIn 0.4s ease-out; max-width: 650px; margin: 0 auto; padding: 2.5rem;">
            <div style="margin-bottom: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem;">
                <h1 style="font-size: 1.6rem; font-family: Outfit; font-weight:800;">Settings</h1>
                <p style="color:var(--text-secondary); margin-top:0.25rem;">Customize your profile details, set daily study goals, and configure your Gemini API Key.</p>
            </div>

            <!-- Profile Details Form -->
            <form id="settingsForm">
                <!-- User name -->
                <div class="form-group">
                    <label class="form-label" for="settingsNameInput">Your Name</label>
                    <input type="text" id="settingsNameInput" class="form-control" value="${userProfile.name || ""}" required placeholder="Enter your name...">
                </div>

                <div class="grid-2">
                    <!-- English Level -->
                    <div class="form-group">
                        <label class="form-label" for="settingsLevelSelect">English Level</label>
                        <select id="settingsLevelSelect" class="form-control" style="background-image:none;">
                            <option value="Beginner" ${currentLevel === "Beginner" ? "selected" : ""}>Beginner</option>
                            <option value="Intermediate" ${currentLevel === "Intermediate" ? "selected" : ""}>Intermediate</option>
                            <option value="Advanced" ${currentLevel === "Advanced" ? "selected" : ""}>Advanced</option>
                        </select>
                    </div>

                    <!-- Native Language -->
                    <div class="form-group">
                        <label class="form-label" for="settingsLangSelect">Native Language</label>
                        <select id="settingsLangSelect" class="form-control">
                            ${langOptionsHtml}
                        </select>
                    </div>
                </div>

                <div class="grid-2">
                    <!-- Daily study minutes -->
                    <div class="form-group">
                        <label class="form-label" for="settingsGoalInput">Daily Goal (minutes)</label>
                        <input type="number" id="settingsGoalInput" class="form-control" min="5" max="120" value="${userProfile.dailyGoal || 15}" required>
                    </div>

                    <!-- Today's Streak days (optional to override for testing) -->
                    <div class="form-group">
                        <label class="form-label" for="settingsStreakInput">Streak Days</label>
                        <input type="number" id="settingsStreakInput" class="form-control" min="0" value="${userProfile.streak || 0}">
                    </div>
                </div>

                <!-- API Key Configuration -->
                <div class="form-group" style="margin-top: 1.5rem; border-top:1px solid var(--border-color); padding-top:1.5rem;">
                    <label class="form-label" for="settingsApiKeyInput" style="color:var(--primary);">Google Gemini API Key (Optional)</label>
                    <input type="password" id="settingsApiKeyInput" class="form-control" value="${userProfile.apiKey || ""}" placeholder="Enter Gemini API key here...">
                    <p style="font-size:0.75rem; color:var(--text-muted); margin-top:0.35rem; line-height:1.4;">
                        Providing a Gemini API key routes all voice chat, lessons, and reviews directly to the live Google Gemini models using the ARIA Master Tutor Prompt. If left empty, ARIA runs in <strong>Interactive Simulation Mode</strong>.
                    </p>
                </div>

                <!-- Form Controls -->
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:2.5rem; border-top:1px solid var(--border-color); padding-top:1.5rem;">
                    <button type="button" class="btn btn-danger" id="settingsResetProgressBtn" style="padding: 0.6rem 1rem; font-size:0.85rem;"><i data-lucide="trash-2"></i> Reset Data</button>
                    <button type="submit" class="btn btn-primary" style="padding:0.75rem 1.5rem;"><i data-lucide="save"></i> Save Settings</button>
                </div>
            </form>
        </div>
    `;
}

export function bindSettingsEvents(container, userProfile, updateProfileCallback, navigateCallback) {
    const form = container.querySelector("#settingsForm");
    const resetBtn = container.querySelector("#settingsResetProgressBtn");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = container.querySelector("#settingsNameInput").value.trim();
        const level = container.querySelector("#settingsLevelSelect").value;
        const nativeLanguage = container.querySelector("#settingsLangSelect").value;
        const dailyGoal = parseInt(container.querySelector("#settingsGoalInput").value);
        const streak = parseInt(container.querySelector("#settingsStreakInput").value);
        const apiKey = container.querySelector("#settingsApiKeyInput").value.trim();

        // Update profile
        updateProfileCallback({
            name,
            englishLevel: level,
            nativeLanguage,
            dailyGoal,
            streak,
            apiKey
        });

        alert("Settings saved successfully!");
        navigateCallback("dashboard");
    });

    resetBtn.addEventListener("click", () => {
        if (confirm("Warning: This will clear all XP points, learned vocabulary, and session history logs. Do you want to proceed?")) {
            // Revert back to baseline profile defaults
            const defaults = {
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

            updateProfileCallback(defaults);
            alert("Application data reset completed.");
            navigateCallback("dashboard");
        }
    });
}
