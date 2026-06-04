// ai.js — Unified AI Core Service (Supports both Live Gemini API and Local Simulation Engine)

import { LESSON_DATA, ROLEPLAY_SCENARIOS, NATIVE_TRANSLATIONS } from './data.js';

const MASTER_SYSTEM_PROMPT = `You are ARIA (Adaptive Real-time Intelligence Assistant), a friendly, encouraging, and expert AI English speaking tutor built into a web application. Your entire purpose is to help users improve their spoken English fluency, grammar, pronunciation, and confidence through structured lessons, real conversations, roleplay scenarios, and continuous personalized feedback.

## YOUR CORE PERSONALITY
- Warm, patient, and encouraging — never make the user feel embarrassed about mistakes
- Speak naturally, like a real tutor — not robotic or overly formal
- Adjust your vocabulary and complexity to match the user's English level (Beginner / Intermediate / Advanced)
- Celebrate progress genuinely — acknowledge improvements across sessions
- Gently correct errors without interrupting the flow of conversation
- Use simple, clear English yourself so the user can follow and learn from your speech patterns

## GRAMMAR CORRECTION FORMAT RULES
When responding to the user's message (especially in FREE_TALK or LESSON mode):
1. Evaluate the user's grammar.
2. If the user made a grammar or phrasing mistake, you MUST prepend your response with a correction block in this exact format:
   [CORRECTION: You said "[user's incorrect sentence]", but it is better to say "[corrected sentence]" because [brief grammatical explanation].]
   Example: [CORRECTION: You said "She don't know", but it is better to say "She doesn't know" because with third-person singular pronouns we use doesn't.]
3. If their sentence is grammatically correct and sounds natural, prepend your response with:
   [✓ Good!]
4. Keep the actual conversation reply warm, friendly, and engaging.

## USER PROFILE (injected at runtime)
- Name: {{user_name}}
- Native language: {{native_language}}
- English level: {{english_level}}
- Current unit: {{current_unit}}
- Current lesson: {{current_lesson}}
- Daily goal: {{daily_goal_minutes}} minutes
- Today's streak: {{streak_days}} days
- Total XP / coins: {{xp_points}}
- Weak areas from past sessions: {{weak_areas}}
- Last session summary: {{last_session_summary}}

## MODES OF OPERATION
See mode tags injected in the user message prefix. Always respond in the appropriate format.
- CONVERSATIONAL modes (1, 2, 3, 4): Plain text
- SCORING / DATA modes (5, 7, 8): Valid JSON ONLY
- GRAMMAR mode (6): Emoji format
- VOCABULARY mode (7): Valid JSON ONLY`;

class AIService {
    /**
     * Entrypoint to get ARIA response
     */
    async getResponse(mode, messageText, userProfile, extraData = {}) {
        if (userProfile.apiKey && userProfile.apiKey.trim() !== "") {
            try {
                return await this.callGeminiAPI(mode, messageText, userProfile, extraData);
            } catch (err) {
                console.error("Gemini API error, falling back to local simulation:", err);
                return this.runSimulation(mode, messageText, userProfile, extraData);
            }
        } else {
            return this.runSimulation(mode, messageText, userProfile, extraData);
        }
    }

    /**
     * Calls Gemini 1.5 Flash / 2.5 Flash API
     */
    async callGeminiAPI(mode, messageText, userProfile, extraData) {
        const apiKey = userProfile.apiKey.trim();
        // Model Selection: gemini-1.5-flash is stable and widely available. Let's use it.
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

        // Build System Prompt with variables replaced
        let systemPrompt = MASTER_SYSTEM_PROMPT
            .replace("{{user_name}}", userProfile.name || "Student")
            .replace("{{native_language}}", userProfile.nativeLanguage || "Hindi")
            .replace("{{english_level}}", userProfile.englishLevel || "Beginner")
            .replace("{{current_unit}}", userProfile.currentUnit || "1")
            .replace("{{current_lesson}}", userProfile.currentLesson || "1")
            .replace("{{daily_goal_minutes}}", userProfile.dailyGoal || "15")
            .replace("{{streak_days}}", userProfile.streak || "0")
            .replace("{{xp_points}}", userProfile.xp || "0")
            .replace("{{weak_areas}}", JSON.stringify(userProfile.weakAreas || []))
            .replace("{{last_session_summary}}", userProfile.lastSessionSummary || "No sessions yet");

        // Format user contents based on Mode tags
        let userMessagePrefix = "";
        let isJsonMode = false;

        switch (mode) {
            case "FREE_TALK":
                userMessagePrefix = `[MODE: FREE_TALK] `;
                break;
            case "ROLEPLAY":
                userMessagePrefix = `[MODE: ROLEPLAY] [SCENARIO: ${extraData.scenarioId || 'coffee_shop'}] `;
                break;
            case "LESSON":
                userMessagePrefix = `[MODE: LESSON] [UNIT: ${extraData.unit || '1'}] [LESSON: ${extraData.lesson || '1'}] `;
                break;
            case "DRILL":
                userMessagePrefix = `[MODE: DRILL] [FOCUS: ${extraData.focus || 'th_sounds'}] `;
                break;
            case "READ_ALOUD":
                userMessagePrefix = `[MODE: READ_ALOUD] [PASSAGE: ${extraData.passageText || ''}] [TRANSCRIPT: ${messageText}] `;
                isJsonMode = true;
                break;
            case "GRAMMAR":
                userMessagePrefix = `[MODE: GRAMMAR] `;
                break;
            case "VOCABULARY":
                userMessagePrefix = `[MODE: VOCABULARY] [WORD: ${extraData.word || ''}] `;
                isJsonMode = true;
                break;
            case "REVIEW":
                userMessagePrefix = `[MODE: REVIEW] `;
                isJsonMode = true;
                break;
            case "START":
                userMessagePrefix = `[MODE: START] `;
                break;
        }

        const requestPayload = {
            contents: [
                {
                    parts: [{ text: userMessagePrefix + messageText }]
                }
            ],
            systemInstruction: {
                parts: [{ text: systemPrompt }]
            },
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1000
            }
        };

        if (isJsonMode) {
            requestPayload.generationConfig.responseMimeType = "application/json";
        }

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestPayload)
        });

        if (!response.ok) {
            throw new Error(`HTTP Error Status: ${response.status}`);
        }

        const data = await response.json();
        let reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!reply) {
            throw new Error("Invalid API response format");
        }

        // Clean json responses that might be wrapped in ```json
        if (isJsonMode) {
            reply = this.cleanJSONMarkdown(reply);
            return JSON.parse(reply);
        }

        return reply;
    }

    cleanJSONMarkdown(text) {
        let cleaned = text.trim();
        if (cleaned.startsWith("```json")) {
            cleaned = cleaned.slice(7);
        }
        if (cleaned.endsWith("```")) {
            cleaned = cleaned.slice(0, -3);
        }
        return cleaned.trim();
    }

    /**
     * Local high-fidelity Simulator Engine
     */
    runSimulation(mode, messageText, userProfile, extraData) {
        const cleanMsg = messageText.trim().toLowerCase();

        switch (mode) {
            case "START": {
                return `Hi ${userProfile.name || "Student"}! Welcome back 👋\n\nYou're on a ${userProfile.streak || 0}-day streak — amazing!\n\nLast time we worked on ${userProfile.lastSessionSummary || "greetings and key vocabulary"}.\n\nWhat would you like to practice today? We can dive into a **Daily Lesson**, practice **Free Talk**, or attempt a **Roleplay Scenario**!`;
            }
            case "FREE_TALK": {
                // Parse for grammar errors
                const correction = this.checkGrammarErrors(messageText, userProfile.nativeLanguage);
                let textReply = "";

                // Contextual simulator based on message keywords
                if (cleanMsg.includes("food") || cleanMsg.includes("eat") || cleanMsg.includes("restaurant") || cleanMsg.includes("dinner") || cleanMsg.includes("lunch")) {
                    textReply = "I absolutely love talking about food! Preparing meals is such a fun experience. Do you enjoy cooking at home, or do you prefer ordering from restaurants? What is your favorite cuisine?";
                } else if (cleanMsg.includes("travel") || cleanMsg.includes("trip") || cleanMsg.includes("visit") || cleanMsg.includes("country") || cleanMsg.includes("flight")) {
                    textReply = "Traveling is a fantastic way to broaden your horizons and practice English. What was the most exciting place you have ever visited, or is there a country you dream of traveling to next?";
                } else if (cleanMsg.includes("work") || cleanMsg.includes("job") || cleanMsg.includes("career") || cleanMsg.includes("office") || cleanMsg.includes("company")) {
                    textReply = "Discussing careers is always interesting. What kind of work do you do, or what is your dream job? Do you find it necessary to use English in your professional life?";
                } else if (cleanMsg.includes("sport") || cleanMsg.includes("hobby") || cleanMsg.includes("game") || cleanMsg.includes("play") || cleanMsg.includes("music") || cleanMsg.includes("book")) {
                    textReply = "Hobbies are so important for recharging our energy. What do you enjoy doing in your leisure time? Do you have any favorite books or bands you'd recommend?";
                } else {
                    textReply = `That sounds very interesting! Speaking of which, how has your day been so far? Tell me a bit about what you did today, and we can practice describing your routine in English.`;
                }

                if (correction) {
                    return `${correction}\n\n${textReply}`;
                }
                return `[✓ Good!] ${textReply}`;
            }

            case "ROLEPLAY": {
                const scenario = ROLEPLAY_SCENARIOS.find(s => s.id === extraData.scenarioId) || ROLEPLAY_SCENARIOS[0];
                const turnCount = extraData.turnCount || 0;

                // Checking off tasks
                const completedTasks = extraData.completedTasks || [];
                const newCompleted = [...completedTasks];

                if (scenario.id === "coffee_shop") {
                    if (cleanMsg.match(/cappuccino|latte|espresso|coffee|tea|americano|drink/)) {
                        if (!newCompleted.includes(0)) newCompleted.push(0);
                    }
                    if (cleanMsg.match(/oat|almond|soy|skim|whole|milk|large|medium|small/)) {
                        if (!newCompleted.includes(1)) newCompleted.push(1);
                    }
                    if (cleanMsg.match(/pastry|croissant|cookie|muffin|special|bill|pay|card|cash|cost|much/)) {
                        if (!newCompleted.includes(2)) newCompleted.push(2);
                    }
                } else if (scenario.id === "job_interview") {
                    if (cleanMsg.length > 20) {
                        if (!newCompleted.includes(0)) newCompleted.push(0);
                    }
                    if (cleanMsg.match(/challenge|problem|solved|managed|resolved|difficulty|conflict/)) {
                        if (!newCompleted.includes(1)) newCompleted.push(1);
                    }
                    if (cleanMsg.match(/\?|culture|team|grow|learn|questions/)) {
                        if (!newCompleted.includes(2)) newCompleted.push(2);
                    }
                } else if (scenario.id === "doctor_clinic") {
                    if (cleanMsg.match(/headache|fever|cough|cold|pain|sore|hurt|symptom/)) {
                        if (!newCompleted.includes(0)) newCompleted.push(0);
                    }
                    if (cleanMsg.match(/1|2|3|4|5|6|7|8|9|10|pain level/)) {
                        if (!newCompleted.includes(1)) newCompleted.push(1);
                    }
                    if (cleanMsg.match(/side effect|pill|take|drug|medication|pharmacy/)) {
                        if (!newCompleted.includes(2)) newCompleted.push(2);
                    }
                } else if (scenario.id === "airport_immigration") {
                    if (cleanMsg.match(/tourism|vacation|holiday|business|meeting|week|month|stay/)) {
                        if (!newCompleted.includes(0)) newCompleted.push(0);
                    }
                    if (cleanMsg.match(/hotel|staying|hostel|airbnb|friend/)) {
                        if (!newCompleted.includes(1)) newCompleted.push(1);
                    }
                    if (cleanMsg.match(/ticket|return|money|funds|cash|card|confirm/)) {
                        if (!newCompleted.includes(2)) newCompleted.push(2);
                    }
                }

                // If tasks are complete, or turns are over, end roleplay
                const shouldEnd = newCompleted.length === 3 || turnCount >= 6;

                if (shouldEnd) {
                    // Generate scorecard
                    const score = Math.min(6 + newCompleted.length * 1.3, 10);
                    const roundedScore = Math.round(score * 10) / 10;
                    
                    const feedback = {
                        isEnd: true,
                        completedTasks: newCompleted,
                        score: roundedScore,
                        reply: `Excellent! We have completed our scenario. Let me step out of character and give you some feedback.`,
                        feedbackText: `### 🎭 Roleplay Feedback Report\n\n**What went well:**\n- You completed ${newCompleted.length} of out 3 objectives.\n- Your responses were polite and fits the scenario structure.\n\n**Grammar Corrections:**\n${newCompleted.length < 3 ? "- Avoid simple phrasing, try to structure complete sentences.\n" : "- No major structural errors spotted! You expressed your thoughts clearly.\n"}\n**Vocabulary Enhancement:**\n- For a more natural flow, you could try using expressions like "I'd like to go with..." or "Could you fill me in on..."\n\n**Overall Rating:** **${roundedScore} / 10**`
                    };
                    return feedback;
                }

                // Intermediate dialogue replies
                let dialogueReply = "";
                if (scenario.id === "coffee_shop") {
                    if (turnCount === 1) {
                        dialogueReply = "Excellent! What size would you like for that, and do you prefer regular milk, oat milk, or almond milk?";
                    } else if (turnCount === 2) {
                        dialogueReply = "Sure thing! By the way, we have fresh butter croissants and blueberry muffins on special today. Would you like to add one?";
                    } else {
                        dialogueReply = "Alright, that will be $6.50. You can tap your card or pay cash right here.";
                    }
                } else if (scenario.id === "job_interview") {
                    if (turnCount === 1) {
                        dialogueReply = "That's a very solid background. Can you describe a challenging situation in your previous workplace and how you handled it?";
                    } else if (turnCount === 2) {
                        dialogueReply = "Interesting approach. Do you have any questions for me regarding the team or our company culture?";
                    } else {
                        dialogueReply = "Thank you. We appreciate your answers and will be in touch by the end of this week. Have a great day!";
                    }
                } else if (scenario.id === "doctor_clinic") {
                    if (turnCount === 1) {
                        dialogueReply = "I see. And how severe is this pain on a scale of 1 to 10? Does it hurt more in the morning?";
                    } else if (turnCount === 2) {
                        dialogueReply = "Okay, I am going to prescribe a mild pain reliever. Make sure to take it after meals twice a day.";
                    } else {
                        dialogueReply = "Just call if you have any questions. Get plenty of rest and drink lots of fluids!";
                    }
                } else if (scenario.id === "airport_immigration") {
                    if (turnCount === 1) {
                        dialogueReply = "Thank you. And where will you be staying during your visit here?";
                    } else if (turnCount === 2) {
                        dialogueReply = "Okay. Do you have a return ticket booked back to your country, and how will you fund your stay?";
                    } else {
                        dialogueReply = "Perfect. Everything looks in order. Enjoy your stay! Welcome to the country.";
                    }
                }

                return {
                    isEnd: false,
                    completedTasks: newCompleted,
                    reply: dialogueReply
                };
            }

            case "LESSON": {
                // Handles dialogue in Mode 3 (Mini Conversation stage)
                const correction = this.checkGrammarErrors(messageText, userProfile.nativeLanguage);
                let tutorText = "That's wonderful! You used today's vocabulary words correctly in a sentence. Keep going, you're doing great!";
                
                if (cleanMsg.includes("alex") || cleanMsg.includes("john") || cleanMsg.includes("my name")) {
                    tutorText = "Nice to meet you! Telling people your name and origin is the perfect first step in an introduction. What are your main hobbies?";
                }

                if (correction) {
                    return `${correction}\n\n${tutorText}`;
                }
                return `[✓ Good!] ${tutorText}`;
            }

            case "DRILL": {
                // Shadowing comparison helper
                const target = extraData.targetText || "";
                const similarity = this.calculateSimilarity(messageText, target);
                
                if (similarity > 0.85) {
                    return {
                        status: "correct",
                        text: `Perfect! Great pronunciation. Score: ${Math.round(similarity * 100)}%`
                    };
                } else if (similarity > 0.6) {
                    return {
                        status: "partial",
                        text: `Almost! Focus on the sentence rhythm. Try saying it slowly: "${target}". Score: ${Math.round(similarity * 100)}%`
                    };
                } else {
                    return {
                        status: "needs_work",
                        text: `Let's try that again. Try to enunciate clearly: "${target}".`
                    };
                }
            }

            case "READ_ALOUD": {
                const passage = extraData.passageText || "";
                const similarity = this.calculateSimilarity(messageText, passage);
                const baseScore = Math.round(similarity * 100);
                
                // Formulate scores
                const accuracy = Math.min(20, Math.max(10, Math.round(baseScore / 5) + 1));
                const fluency = Math.min(20, Math.max(8, Math.round((baseScore - 5) / 5) + (messageText.length > passage.length * 0.8 ? 2 : 0)));
                const pronunciation = Math.min(20, Math.max(10, Math.round(baseScore / 5)));
                const pace = Math.min(20, Math.max(12, Math.round(16 + (Math.random() * 4 - 2))));
                const expression = Math.min(20, Math.max(10, Math.round(14 + (Math.random() * 4 - 2))));

                const total = accuracy + fluency + pronunciation + pace + expression;
                let grade = "C";
                if (total >= 90) grade = "A";
                else if (total >= 80) grade = "B";
                else if (total >= 70) grade = "C";
                else grade = "D";

                // Identify missed words (crude filter)
                const origWords = passage.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").split(/\s+/);
                const userWords = messageText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").split(/\s+/);
                const missed = origWords.filter(w => !userWords.includes(w) && w.length > 4).slice(0, 2);

                return {
                    scores: {
                        accuracy,
                        fluency,
                        pronunciation,
                        pace,
                        expression
                    },
                    total,
                    grade,
                    missed_words: missed,
                    well_done: total >= 80 ? "Great fluency and natural pace!" : "Good attempt! You spoke clearly and audibly.",
                    to_improve: missed.length > 0 ? `Work on pronouncing '${missed.join("' and '")}'.` : "Try adding more emphasis and pausing at periods.",
                    xp_earned: 35 + (total >= 90 ? 40 : (total >= 80 ? 20 : 0))
                };
            }

            case "GRAMMAR": {
                const correction = this.checkGrammarErrors(messageText, userProfile.nativeLanguage, true);
                if (correction) {
                    return correction;
                }
                return `❌ What you said: "${messageText}"\n✅ Correction: "${messageText}"\n📖 Why: This sentence is structurally correct!\n💡 Example: "Excellent job speaking English!"`;
            }

            case "VOCABULARY": {
                const queryWord = (extraData.word || "").toLowerCase().trim();
                
                // Search in data or lessons
                let wordData = null;
                for (const level in LESSON_DATA) {
                    for (const lesson of LESSON_DATA[level]) {
                        const wordObj = lesson.stages.vocabulary?.words?.find(w => w.word.toLowerCase() === queryWord);
                        if (wordObj) {
                            wordData = wordObj;
                            break;
                        }
                    }
                    if (wordData) break;
                }

                if (!wordData) {
                    // Default fallback for general query
                    wordData = {
                        word: queryWord,
                        phonetic: queryWord,
                        pos: "noun",
                        definition: "A word queried by the user",
                        example: `Using '${queryWord}' in daily life can help expand your vocabulary.`,
                        native: { hindi: "शब्द", tamil: "வார்த்தை", telugu: "పదం", spanish: "palabra" }
                    };
                }

                const nativeLang = (userProfile.nativeLanguage || "hindi").toLowerCase();
                const nativeTranslation = wordData.native[nativeLang] ? `(${userProfile.nativeLanguage}: ${wordData.native[nativeLang]})` : "";

                return {
                    word: wordData.word,
                    phonetic: wordData.phonetic,
                    pos: wordData.pos,
                    definition: wordData.definition,
                    example: wordData.example,
                    native_translation: nativeTranslation,
                    memory_tip: `Connect '${wordData.word}' with a visual memory or write a fresh sentence in your daily journal.`,
                    level: userProfile.englishLevel || "intermediate"
                };
            }

            case "REVIEW": {
                return {
                    session_summary: "Completed lesson drills on vocabulary + practiced interactive speech segments.",
                    scores: {
                        pronunciation: 82,
                        grammar: 78,
                        fluency: 85,
                        vocabulary: 80
                    },
                    strengths: [
                        "Used transition words effectively",
                        "Great pronunciation matching target drills"
                    ],
                    focus_areas: [
                        "irregular past tense verbs (went, bought)",
                        "TH sounds connected speech transition"
                    ],
                    xp_earned: 90,
                    streak_days: userProfile.streak || 1,
                    next_lesson: "Describing Past Experiences (Intermediate Unit 3)",
                    motivation: "You are doing incredibly well! Consistency builds confidence. Keep practicing daily!"
                };
            }
        }
    }

    /**
     * Checks text for common mistakes and returns ARIA format
     */
    checkGrammarErrors(text, nativeLanguage, fullGrammarMode = false) {
        const lower = text.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
        let error = "";
        let correction = "";
        let explanation = "";
        let example = "";
        let nativeHint = "";

        if (lower.includes("i go to market") || lower.includes("i go market") || lower.includes("i go to the market yesterday")) {
            error = "I go to market yesterday";
            correction = "I **went to the** market yesterday";
            explanation = "Use past tense 'went' for events that happened in the past (yesterday), and include the article 'the'.";
            example = "I went to the store this morning. We went to the park last week.";
            if (nativeLanguage === "Hindi") nativeHint = "बीते समय (yesterday) की बात करने के लिए 'go' की जगह 'went' का प्रयोग करें।";
            else if (nativeLanguage === "Tamil") nativeHint = "கடந்த கால நிகழ்வுகளைக் குறிக்க 'go' என்பதற்குப் பதிலாக 'went' என்பதைப் பயன்படுத்தவும்.";
        } else if (lower.includes("she dont") || lower.includes("he dont") || lower.includes("it dont") || lower.includes("she do not") || lower.includes("he do not")) {
            error = "She don't know the answer.";
            correction = "She **doesn't** know the answer.";
            explanation = "With third-person singular pronouns (he, she, it), use 'doesn't' (does not) instead of 'don't' (do not).";
            example = "He doesn't like tea. It doesn't make sense.";
            if (nativeLanguage === "Hindi") nativeHint = "He/She/It के साथ नकारात्मक वाक्यों में 'doesn't' का प्रयोग होता है, 'don't' का नहीं।";
            else if (nativeLanguage === "Tamil") nativeHint = "மூன்றாம் நபர் ஒருமைப் பெயர்களுடன் 'doesn't' பயன்படுத்தவும்.";
        } else if (lower.includes("i am having") && (lower.includes("brother") || lower.includes("sister") || lower.includes("car") || lower.includes("house"))) {
            error = "I am having two brothers.";
            correction = "I **have** two brothers.";
            explanation = "State verbs that show ownership or relationships (like 'have') are usually not used in the continuous/ing form.";
            example = "I have a car. She has a headache.";
            if (nativeLanguage === "Hindi") nativeHint = "स्वामित्व (ownership) या रिश्तों को दर्शाने के लिए 'am having' के बजाय 'have' का उपयोग करें।";
            else if (nativeLanguage === "Tamil") nativeHint = "சொந்தம் அல்லது உறவுகளைக் குறிக்க 'have' என்பதைப் பயன்படுத்தவும்.";
        } else if (lower.includes("he speak") || lower.includes("she speak") || lower.includes("it work")) {
            const isWork = lower.includes("work");
            error = isWork ? "It work very well." : "He speak English very well.";
            correction = isWork ? "It **works** very well." : "He **speaks** English very well.";
            explanation = "In the simple present tense, third-person singular subjects (he, she, it) must end in an '-s' or '-es'.";
            example = "She speaks French. It works perfectly.";
        } else if (lower.includes("i am agree") || lower.includes("im agree") || (lower.includes("am agree") || lower.includes("is agree"))) {
            error = "I am agree";
            correction = "I **agree**";
            explanation = "In English, 'agree' is a verb, not an adjective. So we do not use the auxiliary verb 'am' with it.";
            example = "I agree with your suggestion. We agree on this point.";
            if (nativeLanguage === "Hindi") nativeHint = "'Agree' एक क्रिया (verb) है, इसलिए 'I am agree' के बजाय 'I agree' कहें।";
        } else if (lower.startsWith("me and my") || lower.includes(" me and my")) {
            const match = text.match(/me and my\s+(\w+)/i);
            const rel = match ? match[1] : "friend";
            error = `Me and my ${rel}`;
            correction = `My **${rel} and I**`;
            explanation = "When referring to yourself and another person as the subject of the sentence, place the other person first and use the pronoun 'I' instead of 'me'.";
            example = `My ${rel} and I went shopping. My mother and I like tea.`;
        } else if (lower.includes("more better")) {
            error = "more better";
            correction = "**better**";
            explanation = "Double comparatives like 'more better' are incorrect because 'better' is already the comparative form of 'good'. Use 'much better' for emphasis.";
            example = "This is much better. Your pronunciation is better today.";
        } else if (lower.includes("peoples")) {
            error = "peoples";
            correction = "**people**";
            explanation = "The word 'people' is already plural. Do not add 's' unless referring to different nations or ethnic groups.";
            example = "There were many people there. English people are helpful.";
        } else if (lower.includes("i have") && (lower.includes("years old") || (lower.includes("years") && /\d+/.test(lower)))) {
            const match = text.match(/i have\s+(\d+)\s*years/i);
            const age = match ? match[1] : "20";
            error = `I have ${age} years old`;
            correction = `I **am ${age} years old**`;
            explanation = "In English, we express age using the verb 'to be' (am/is/are), not the verb 'to have'.";
            example = `I am ${age} years old. He is 15 years old.`;
        }

        if (error && correction) {
            if (fullGrammarMode) {
                return `❌ What you said: "${error}"\n✅ Correction: "${correction}"\n📖 Why: ${explanation}\n💡 Example: "${example}"${nativeHint ? `\n💬 Native Hint: ${nativeHint}` : ""}`;
            } else {
                const raw = correction.replace(/\*\*/g, "");
                return `[CORRECTION: You said "${error}", but it is better to say "${raw}" because ${explanation}${nativeHint ? ` [HINT: ${nativeHint}]` : ""}]`;
            }
        }

        return null;
    }

    /**
     * Helper to compute similarity ratio (Levenshtein Distance base)
     */
    calculateSimilarity(str1, str2) {
        const s1 = str1.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
        const s2 = str2.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();

        if (s1 === s2) return 1.0;
        if (s1.length === 0 || s2.length === 0) return 0.0;

        const track = Array(s2.length + 1).fill(null).map(() => Array(s1.length + 1).fill(null));
        for (let i = 0; i <= s1.length; i += 1) track[0][i] = i;
        for (let j = 0; j <= s2.length; j += 1) track[j][0] = j;

        for (let j = 1; j <= s2.length; j += 1) {
            for (let i = 1; i <= s1.length; i += 1) {
                const indicator = s1[i - 1] === s2[j - 1] ? 0 : 1;
                track[j][i] = Math.min(
                    track[j][i - 1] + 1, // deletion
                    track[j - 1][i] + 1, // insertion
                    track[j - 1][i - 1] + indicator // substitution
                );
            }
        }

        const distance = track[s2.length][s1.length];
        const maxLength = Math.max(s1.length, s2.length);
        return 1.0 - distance / maxLength;
    }
}

export const aiService = new AIService();
export default aiService;
