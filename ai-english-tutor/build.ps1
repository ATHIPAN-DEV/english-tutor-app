# build.ps1 â€” Combines all ARIA mockup views into a single self-contained index.html SPA

$stitchPath = "C:\Users\athip\Downloads\stitch\stitch"
$outputPath = "C:\Users\athip\.gemini\antigravity\scratch\ai-english-tutor\index.html"

# List of views in order
$views = @(
    @{ Name = "splash"; Path = "splash_screen\code.html" },
    @{ Name = "welcome"; Path = "onboarding_welcome\code.html" },
    @{ Name = "language"; Path = "onboarding_language_selection\code.html" },
    @{ Name = "level"; Path = "onboarding_level_selection\code.html" },
    @{ Name = "goal"; Path = "onboarding_daily_goal\code.html" },
    @{ Name = "profile"; Path = "onboarding_create_profile\code.html" },
    @{ Name = "dashboard"; Path = "dashboard\code.html" },
    @{ Name = "voice_chat"; Path = "ai_voice_conversation\code.html" },
    @{ Name = "speaking_drill"; Path = "speaking_drill\code.html" },
    @{ Name = "roleplay"; Path = "roleplay_scenarios\code.html" },
    @{ Name = "read_aloud"; Path = "read_aloud_practice\code.html" },
    @{ Name = "grammar"; Path = "grammar_correction\code.html" },
    @{ Name = "vocabulary"; Path = "vocabulary_builder\code.html" },
    @{ Name = "progress"; Path = "progress_analytics_1\code.html" },
    @{ Name = "premium"; Path = "premium_subscription\code.html" },
    @{ Name = "user_profile"; Path = "user_profile\code.html" },
    @{ Name = "lesson"; Path = "lesson_interface\code.html" },
    @{ Name = "leaderboard"; Path = "leaderboard\code.html" }
)

$allStyles = ""
$allViewsHtml = ""

Write-Output "Processing mockups..."

foreach ($view in $views) {
    $filePath = Join-Path $stitchPath $view.Path
    if (Test-Path $filePath) {
        Write-Output "Processing $($view.Name) from $filePath"
        $content = Get-Content $filePath -Raw
        
        # 1. Extract and clean style blocks
        $styleMatches = [regex]::Matches($content, '(?s)<style>(.*?)<\/style>')
        foreach ($match in $styleMatches) {
            $cleanedStyle = $match.Groups[1].Value.Trim()
            if ($cleanedStyle -ne "") {
                $allStyles += "`n/* Style for $($view.Name) */`n" + $cleanedStyle + "`n"
            }
        }
        
        # 2. Extract body content
        if ($content -match '(?s)<body.*?>(.*?)<\/body>') {
            $body = $Matches[1].Trim()
            
            # Remove scripts from the body content
            $body = [regex]::Replace($body, '(?s)<script>.*?<\/script>', '')
            
            # Namespace IDs by prefixing them with the view name (e.g. id="nextBtn" -> id="welcome-nextBtn")
            $body = [regex]::Replace($body, 'id="([\w-]+)"', 'id="' + $view.Name + '-$1"')
            
            # Add to the unified views HTML, wrapped in a hidden container (except splash which starts visible)
            $hiddenClass = "hidden"
            if ($view.Name -eq "splash") {
                $hiddenClass = ""
            }
            
            $allViewsHtml += "`n<!-- VIEW PANEL: $($view.Name) -->`n<div id=""view-$($view.Name)"" class=""view-panel $hiddenClass min-h-screen flex flex-col"">`n$body`n</div>`n"
        }
    } else {
        Write-Warning "File not found: $filePath"
    }
}

# 3. Create the template structure of index.html
$htmlTemplate = @'
<!DOCTYPE html>
<html class="light" lang="en">
<head>
    <meta charset="utf-8"/>
    <meta content="width=device-width, initial-scale=1.0, viewport-fit=cover" name="viewport"/>
    <title>ARIA English â€” Premium AI Speaking Tutor</title>
    
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com" rel="preconnect"/>
    <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700;800;900&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet"/>
    
    <!-- Material Design & Lucide Icons CDN -->
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>
    <script src="https://unpkg.com/lucide@latest"></script>
    
    <!-- Canvas Confetti CDN -->
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
    
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "error-container": "#ffdad6",
                        "on-error": "#ffffff",
                        "background": "#f8f9ff",
                        "inverse-on-surface": "#eaf1ff",
                        "secondary-container": "#57dffe",
                        "on-tertiary-container": "#67f4b7",
                        "inverse-surface": "#213145",
                        "secondary": "#00687a",
                        "surface-bright": "#f8f9ff",
                        "secondary-fixed": "#acedff",
                        "on-primary-fixed-variant": "#3323cc",
                        "surface-variant": "#d3e4fe",
                        "surface-container-low": "#eff4ff",
                        "on-secondary-container": "#006172",
                        "on-tertiary-fixed": "#002113",
                        "tertiary-container": "#006e4b",
                        "on-primary-fixed": "#0f0069",
                        "on-primary-container": "#dad7ff",
                        "surface-dim": "#cbdbf5",
                        "surface-tint": "#4d44e3",
                        "tertiary-fixed": "#6ffbbe",
                        "primary-fixed": "#e2dfff",
                        "primary-fixed-dim": "#c3c0ff",
                        "surface-container": "#e5eeff",
                        "on-primary": "#ffffff",
                        "tertiary": "#005338",
                        "on-secondary-fixed-variant": "#004e5c",
                        "on-background": "#0b1c30",
                        "outline-variant": "#c7c4d8",
                        "on-secondary-fixed": "#001f26",
                        "on-secondary": "#ffffff",
                        "inverse-primary": "#c3c0ff",
                        "tertiary-fixed-dim": "#4edea3",
                        "primary-container": "#4f46e5",
                        "surface-container-lowest": "#ffffff",
                        "on-surface-variant": "#464555",
                        "on-error-container": "#93000a",
                        "on-surface": "#0b1c30",
                        "primary": "#3525cd",
                        "outline": "#777587",
                        "surface-container-highest": "#d3e4fe",
                        "surface-container-high": "#dce9ff",
                        "surface": "#f8f9ff",
                        "error": "#ba1a1a",
                        "on-tertiary": "#ffffff",
                        "secondary-fixed-dim": "#4cd7f6",
                        "on-tertiary-fixed-variant": "#005236"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.25rem",
                        "lg": "0.5rem",
                        "xl": "0.75rem",
                        "full": "9999px"
                    },
                    "spacing": {
                        "container-margin-mobile": "20px",
                        "section-gap": "64px",
                        "container-margin-desktop": "40px",
                        "gutter": "16px",
                        "unit": "4px",
                        "stack-md": "16px",
                        "stack-lg": "32px",
                        "stack-sm": "8px"
                    },
                    "fontFamily": {
                        "headline-md": ["Plus Jakarta Sans"],
                        "body-sm": ["Inter"],
                        "label-md": ["Inter"],
                        "headline-lg-mobile": ["Plus Jakarta Sans"],
                        "body-md": ["Inter"],
                        "label-sm": ["Inter"],
                        "body-lg": ["Inter"],
                        "display-lg": ["Plus Jakarta Sans"],
                        "headline-lg": ["Plus Jakarta Sans"]
                    },
                    "fontSize": {
                        "headline-md": ["24px", {"lineHeight": "32px", "fontWeight": "600"}],
                        "body-sm": ["14px", {"lineHeight": "20px", "fontWeight": "400"}],
                        "label-md": ["14px", {"lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "600"}],
                        "headline-lg-mobile": ["28px", {"lineHeight": "36px", "fontWeight": "700"}],
                        "body-md": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
                        "label-sm": ["12px", {"lineHeight": "16px", "fontWeight": "500"}],
                        "body-lg": ["18px", {"lineHeight": "28px", "fontWeight": "400"}],
                        "display-lg": ["48px", {"lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
                        "headline-lg": ["32px", {"lineHeight": "40px", "letterSpacing": "-0.01em", "fontWeight": "700"}]
                    }
                },
            },
        }
    </script>
    
    <style>
        /* Global CSS and variables for Light/Dark themes */
        :root {
            --bg-base: #f8f9ff;
            --text-primary: #0b1c30;
            --text-secondary: #464555;
            --border-color: #c7c4d8;
        }

        .dark {
            --bg-base: #0b0f19;
            --text-primary: #f8f9ff;
            --text-secondary: #c7c4d8;
            --border-color: #2e3440;
            
            /* Overwrite tailwind default colors for dark mode context */
            background-color: #0b0f19 !important;
            color: #f8f9ff !important;
        }
        
        body {
            background-color: var(--bg-base);
            color: var(--text-primary);
            transition: background-color 0.3s, color 0.3s;
        }
        
        /* Custom Waveform & Visualizer pulsing animations */
        .visualizer-container.pulsing .visualizer-bar {
            animation: bounce-bar 0.8s ease-in-out infinite alternate;
        }
        
        .visualizer-bar {
            width: 4px;
            height: 10px;
            background-color: #3525cd;
            border-radius: 2px;
            transition: height 0.15s ease;
        }
        
        @keyframes bounce-bar {
            0% { height: 10px; }
            100% { height: 50px; }
        }
        
        .visualizer-container.pulsing .visualizer-bar:nth-child(2) { animation-delay: 0.15s; }
        .visualizer-container.pulsing .visualizer-bar:nth-child(3) { animation-delay: 0.3s; }
        .visualizer-container.pulsing .visualizer-bar:nth-child(4) { animation-delay: 0.45s; }
        .visualizer-container.pulsing .visualizer-bar:nth-child(5) { animation-delay: 0.6s; }

        /* Unified style blocks from mockups */
        __ALL_STYLES__
    </style>
</head>
<body class="min-h-screen font-body-md text-body-md antialiased overflow-x-hidden">

    <!-- Unified App Views -->
    <div id="app-root" class="w-full min-h-screen">
        __ALL_VIEWS_HTML__
    </div>

    <!-- ----------------- ARIA APPLICATION ENGINE ----------------- -->
    <script>
        // Inline data and curriculum config
        const LESSON_DATA = {
            beginner: [
                {
                    unit: 1,
                    unitTitle: "Greetings and Introductions",
                    lesson: 1,
                    lessonTitle: "Introducing Yourself Confidently",
                    xp: 50,
                    stages: {
                        warmup: {
                            title: "Warm-up Question",
                            instructions: "Answer this simple question in your mind or say it aloud to start your practice.",
                            question: "How do you feel when you meet someone new for the first time?"
                        },
                        introduction: {
                            title: "Concept Introduction",
                            explanation: "When introducing yourself, keep it simple. Start with a greeting, state your name, and share one small detail about yourself (your job, where you live, or a hobby). Use phrases like: 'Nice to meet you!', 'I am from...', or 'I work as a...'.",
                            examples: [
                                "Hello! My name is John. I am from Chicago and I work as a teacher.",
                                "Hi there! I'm Sarah. Nice to meet you. I love reading and hiking in my free time."
                            ]
                        },
                        vocabulary: {
                            title: "Vocabulary Boost",
                            words: [
                                { word: "Greet", pos: "verb", phonetic: "greet", definition: "To welcome someone with words or actions", example: "It is polite to greet people with a smile.", native: { hindi: "à¤…à¤­à¤¿à¤µà¤¾à¤¦à¤¨ à¤•à¤°à¤¨à¤¾", tamil: "à®µà®°à®µà¯‡à®±à¯à®ªà®¤à¯", telugu: "à°…à°­à®¿à®©à°‚à°¦à°¿à°‚à°šà°¡à°‚", spanish: "saludar" } },
                                { word: "Introduction", pos: "noun", phonetic: "in-truh-DUK-shun", definition: "The act of presenting someone or yourself for the first time", example: "Let's start the meeting with a brief introduction.", native: { hindi: "à¤ªà¤°à¤¿à¤šà¤¯", tamil: "à®…à®±à®¿à®®à¯à®•à®®à¯", telugu: "à°ªà°°à°¿à°šà°¯à°‚", spanish: "presentaciÃ³n" } },
                                { word: "Hobby", pos: "noun", phonetic: "HOB-ee", definition: "An activity done regularly in one's leisure time for pleasure", example: "Gardening is my favorite hobby.", native: { hindi: "à¤¶à¥Œà¤•", tamil: "à®ªà¯Šà®´à¯à®¤à¯à®ªà¯‹à®•à¯à®•à¯", telugu: "à®µà±à°¯à°¾à®ªà®•à®®à¯", spanish: "pasatiempo" } },
                                { word: "Pleasure", pos: "noun", phonetic: "PLEH-zhur", definition: "A feeling of happy satisfaction and enjoyment", example: "It is a pleasure to meet you today.", native: { hindi: "à¤ªà¥à¤°à¤¸à¤¨à¥à¤¨à¤¤à¤¾", tamil: "à®®à®•à®¿à®´à¯à®šà¯à®šà®¿", telugu: "à®šà®¨à¯à®¤à¯‹à®·à®®à¯", spanish: "placer" } },
                                { word: "Acquaintance", pos: "noun", phonetic: "uh-KWAYN-tunss", definition: "A person one knows slightly, but who is not a close friend", example: "She is a business acquaintance of mine.", native: { hindi: "à¤ªà¤°à¤¿à¤šà¤¿à¤¤", tamil: "à®…à®±à®¿à®®à¯à®•à®®à¯ à®‰à®³à¯à®³à®µà®°à¯", telugu: "à°ªà°°à°¿à°šà°¯à°¸à±à°¤à±à°¡à±", spanish: "conocido" } }
                            ]
                        },
                        drill: {
                            title: "Speaking Drill",
                            instructions: "Listen to ARIA say these sentences, then repeat them clearly.",
                            sentences: [
                                "Hello, my name is Alex.",
                                "It is a pleasure to meet you.",
                                "I live in a beautiful city.",
                                "I enjoy listening to music in my free time.",
                                "Nice to meet you, hope to see you again."
                            ]
                        },
                        conversation: {
                            title: "Mini Conversation Practice",
                            instructions: "Read the conversation with ARIA. ARIA will ask a question, and you reply using today's words.",
                            prompts: [
                                "Hello! Welcome to our English class. My name is Aria, and I am your tutor. What is your name and where are you from?"
                            ]
                        },
                        wrapup: {
                            title: "Wrap-up & Review",
                            summary: "Today we learned how to make introductions, use greetings, talk about hobbies, and pronounce key words correctly.",
                            score: 95
                        }
                    }
                },
                {
                    unit: 2,
                    unitTitle: "Daily Routines",
                    lesson: 4,
                    lessonTitle: "Talking About Your Morning",
                    xp: 50,
                    stages: {
                        warmup: {
                            title: "Warm-up Question",
                            instructions: "Pick the phrase that feels most natural:",
                            question: "How do you usually start your morning?"
                        },
                        introduction: {
                            title: "Concept Introduction",
                            explanation: "Use standard simple present action verbs for morning habits. Phrases like 'brew coffee', 'check emails', or 'commute to work'. Use 'usually' or 'always' to state frequency.",
                            examples: [
                                "I usually check my emails before breakfast.",
                                "She always brews fresh coffee right after waking up."
                            ]
                        },
                        vocabulary: {
                            title: "Vocabulary Boost",
                            words: [
                                { word: "Brew coffee", pos: "phrase", phonetic: "bruË ËˆkÉ’fi", definition: "To prepare coffee by boiling or filtering", example: "I love to brew coffee in the morning.", native: { hindi: "à¤•à¥‰à¤«à¥€ à¤¬à¤¨à¤¾à¤¨à¤¾", tamil: "à®•à®¾à®ªà®¿ à®¤à®¯à®¾à®°à®¿à®¤à¯à®¤à®²à¯", telugu: "à®•à®¾fee à°¤à°¯à°¾à°°à± à°šà±‡à°¯à±", spanish: "preparar cafÃ©" } },
                                { word: "Commute", pos: "verb", phonetic: "kÉ™ËˆmjuËt", definition: "To travel some distance between one's home and place of work on a regular basis", example: "My daily commute takes thirty minutes.", native: { hindi: "à¤†à¤µà¤¾à¤—à¤®à¤¨ à¤•à¤°à¤¨à¤¾", tamil: "à®ªà®¯à®£à®®à¯", telugu: "à°ªà±à°°à°¯à°¾à°£à°¿à°‚à°šà±", spanish: "viajar al trabajo" } }
                            ]
                        },
                        drill: {
                            title: "Speaking Drill",
                            sentences: [
                                "I usually check my emails before breakfast.",
                                "My morning commute is fast.",
                                "I brew fresh coffee at seven AM."
                            ]
                        },
                        conversation: {
                            title: "Mini Conversation",
                            prompts: [
                                "Do you brew coffee or tea in the morning, and do you check your phone immediately after waking?"
                            ]
                        },
                        wrapup: {
                            title: "Lesson Wrap-up",
                            summary: "You practiced describing morning activities and vocabulary.",
                            score: 90
                        }
                    }
                }
            ],
            intermediate: [
                {
                    unit: 3,
                    unitTitle: "Describing Past Experiences",
                    lesson: 1,
                    lessonTitle: "Using Irregular Past Tense",
                    xp: 50,
                    stages: {
                        warmup: {
                            title: "Warm-up Question",
                            instructions: "Think about your answer:",
                            question: "What was the most memorable trip you took in the last three years?"
                        },
                        introduction: {
                            title: "Concept Introduction",
                            explanation: "Irregular verbs in English do not follow the standard '-ed' rule in the past tense. Instead of 'go' becoming 'goed', it becomes 'went'. Standard ones to remember: see -> saw, buy -> bought, eat -> ate, write -> wrote, speak -> spoke.",
                            examples: [
                                "Yesterday, I went to the store and bought some groceries.",
                                "We saw a wonderful drama at the theatre last weekend."
                            ]
                        },
                        vocabulary: {
                            title: "Vocabulary Boost",
                            words: [
                                { word: "Memorable", pos: "adjective", phonetic: "MEM-ruh-bul", definition: "Worth remembering or easily remembered", example: "Our trip to Tokyo was a memorable experience.", native: { hindi: "à¤¯à¤¾à¤¦à¤—à¤¾à¤°", tamil: "à®®à®±à®•à¯à®• à®®à¯à®Ÿà®¿à®¯à®¾à®¤", telugu: "à°—à±à°°à±à°¤à±à°‚à°¡à°¿à°ªà±‹à°¯à±‡", spanish: "memorable" } },
                                { word: "Irregular", pos: "adjective", phonetic: "ih-REG-yuh-lur", definition: "Not following a standard pattern or rules", example: "'Went' is an irregular past tense form.", native: { hindi: "à¤…à¤¨à¤¿à¤¯à¤®à¤¿à¤¤", tamil: "à®®à¯à®±à¯ˆà®¯à®±à¯à®±", telugu: "à°•à±à°°à°®à°°à¤¹à¤¿à¤¤", spanish: "irregular" } },
                                { word: "Experience", pos: "noun", phonetic: "ek-SPEER-ee-unss", definition: "Practical contact with and observation of facts or events", example: "It was a wonderful learning experience.", native: { hindi: "à¤…à¤¨à¥à¤­à¤µ", tamil: "à®…à®©à¯à®ªà®µà®®à¯", telugu: "à°…à°¨à±à°­à°µà°‚", spanish: "experiencia" } },
                                { word: "Journey", pos: "noun", phonetic: "JUR-nee", definition: "An act of traveling from one place to another", example: "Have a safe journey to London!", native: { hindi: "à¤¯à¤¾à¤¤à¥à¤°à¤¾", tamil: "à®ªà®¯à®£à®®à¯", telugu: "à°ªà±à°°à°¯à°¾à°£à°‚", spanish: "viaje" } },
                                { word: "Recall", pos: "verb", phonetic: "ree-KOL", definition: "To bring back into one's mind; remember", example: "I cannot recall where I left my keys.", native: { hindi: "à¤¯à¤¾à¤¦ à¤•à¤°à¤¨à¤¾", tamil: "à®¨à®¿à®©à¯ˆà®µà¯à®•à¯‚à®°à¯à®™à¯à®•à®³à¯", telugu: "à°œà±à°žà°ªà±à°¤à°¿à°•à°¿ à°¤à±†à°šà±à°šà±à°•à±Šà°¨à±", spanish: "recordar" } }
                            ]
                        },
                        drill: {
                            title: "Speaking Drill",
                            sentences: [
                                "I went to the museum last Friday.",
                                "She bought a new house near the beach.",
                                "We saw a shooting star in the night sky.",
                                "They spoke English during the entire meeting.",
                                "I ate a delicious plate of pasta yesterday."
                            ]
                        },
                        conversation: {
                            title: "Mini Conversation",
                            prompts: [
                                "What did you do last weekend? Tell me a short story about your activities using irregular verbs!"
                            ]
                        },
                        wrapup: {
                            title: "Lesson Wrap-up",
                            summary: "You mastered the usage of irregular verbs (went, bought, saw, ate) to recount past events.",
                            score: 96
                        }
                    }
                }
            ],
            advanced: [
                {
                    unit: 4,
                    unitTitle: "Idiomatic Expressions",
                    lesson: 1,
                    lessonTitle: "Mastering Idioms in Conversations",
                    xp: 50,
                    stages: {
                        warmup: {
                            title: "Warm-up Question",
                            instructions: "Think about your answer:",
                            question: "Have you ever used an idiom in English? What did it mean?"
                        },
                        introduction: {
                            title: "Concept Introduction",
                            explanation: "Idioms are expressions whose meanings cannot be understood from the individual words. Using idioms makes your English sound more natural and native. E.g. 'bite the bullet' (face a difficult situation with courage) or 'spill the beans' (reveal a secret).",
                            examples: [
                                "I had to bite the bullet and tell my boss about the mistake.",
                                "Don't spill the beans about the surprise party!"
                            ]
                        },
                        vocabulary: {
                            title: "Vocabulary Boost",
                            words: [
                                { word: "Eloquent", pos: "adjective", phonetic: "EL-oh-kwent", definition: "Fluent or persuasive in speaking or writing", example: "She gave an eloquent speech at the conference.", native: { hindi: "à¤¸à¥à¤µà¤•à¥à¤¤à¤¾", tamil: "à®šà¯Šà®²à¯à®²à®¾à®±à¯à®±à®²à¯ à®®à®¿à®•à¯à®•", telugu: "à®µà®•à¯à®¤à¯à®°à¯à®¤à¯à®µ", spanish: "elocuente" } },
                                { word: "Idiomatic", pos: "adjective", phonetic: "id-ee-uh-MAT-ik", definition: "Using expressions natural to a native speaker", example: "He has acquired a very idiomatic command of English.", native: { hindi: "à¤®à¥à¤¹à¤¾à¤µà¤°à¥‡à¤¦à¤¾à¤°", tamil: "à®®à®°à®ªà¯à®¤à¯à®¤à¯Šà®Ÿà®°à¯ à®šà®¾à®°à¯à®¨à¯à®¤", telugu: "à°œà°¾à°¤à±€à°¯à°®à±ˆà°¨", spanish: "idiomÃ¡tico" } },
                                { word: "Spill the beans", pos: "idiom", phonetic: "spil-the-beenz", definition: "To reveal secret information, usually unintentionally", example: "Who spilled the beans about the project launch?", native: { hindi: "à¤­à¥‡à¤¦ à¤–à¥‹à¤²à¤¨à¤¾", tamil: "à®°à®•à®šà®¿à®¯à®¤à¯à®¤à¯ˆ à®µà¯†à®³à®¿à®ªà¯à®ªà®Ÿà¯à®¤à¯à®¤à¯à®µà®¤à¯", telugu: "à°°à°¹à°¸à±à°¯à°‚ à°¬à°¯à°Ÿà°ªà±†à°Ÿà±à°Ÿà°¡à°‚", spanish: "revelar el secreto" } },
                                { word: "Bite the bullet", pos: "idiom", phonetic: "byt-the-BUL-it", definition: "To face a tough situation with courage and get it over with", example: "I decided to bite the bullet and resign.", native: { hindi: "à¤®à¥à¤¸à¥€à¤¬à¤¤ à¤•à¤¾ à¤¡à¤Ÿà¤•à¤° à¤¸à¤¾à¤®à¤¨à¤¾ à¤•à¤°à¤¨à¤¾", tamil: "à®¤à¯à®£à®¿à®šà¯à®šà®²à¯à®Ÿà®©à¯ à®Žà®¤à®¿à®°à¯à®•à¯Šà®³à¯à®µà®¤à¯", telugu: "à°¬à°¾à°§à°¨à± à°­à°°à°¿à°‚à°šà°¡à°‚", spanish: "hacer de tripas corazÃ³n" } },
                                { word: "Break a leg", pos: "idiom", phonetic: "brayk-a-leg", definition: "A theatrical way to wish someone good luck before a performance", example: "Go out there and break a leg tonight!", native: { hindi: "à¤¶à¥à¤­à¤•à¤¾à¤®à¤¨à¤¾à¤à¤‚", tamil: "à®¨à®²à¯à®µà®¾à®´à¯à®¤à¯à®¤à¯à®•à¯à®•à®³à¯", telugu: "à°¶à±à°­à°¾à°•à°¾à°‚à°•à±à°·à°²à±", spanish: "buena suerte" } }
                            ]
                        },
                        drill: {
                            title: "Speaking Drill",
                            sentences: [
                                "She spoke so eloquently during the presentation.",
                                "I had to bite the bullet and accept the terms.",
                                "Please don't spill the beans to anybody.",
                                "You have a presentation today? Break a leg!",
                                "Using idiomatic expressions improves your fluency."
                            ]
                        },
                        conversation: {
                            title: "Mini Conversation",
                            prompts: [
                                "Imagine you have to face a very difficult challenge at work tomorrow. How would you 'bite the bullet'?"
                            ]
                        },
                        wrapup: {
                            title: "Lesson Wrap-up",
                            summary: "You practiced advanced idioms (bite the bullet, spill the beans, break a leg) and words like 'eloquent'.",
                            score: 94
                        }
                    }
                }
            ]
        };

        const ROLEPLAY_SCENARIOS = [
            {
                id: "coffee_shop",
                title: "At a Coffee Shop",
                partnerName: "Emma (Barista)",
                avatarLetter: "â˜•",
                description: "Practice ordering coffee, specifying preferences, and settling the bill in a typical cafÃ© setting.",
                characterDescription: "You are Emma, a friendly and slightly busy barista at 'The Daily Grind' coffee shop. You are helpful but expect standard cafÃ© requests.",
                initialMessage: "Hi there! Welcome to The Daily Grind. What can I get started for you today?",
                tasks: [
                    "Order a coffee drink (e.g., cappuccino or latte).",
                    "Specify your milk preference (e.g., oat milk, almond milk) or size.",
                    "Ask about today's pastry special, and then settle the bill."
                ]
            },
            {
                id: "job_interview",
                title: "The Job Interview",
                partnerName: "Mr. Davis (Interviewer)",
                avatarLetter: "ðŸ’¼",
                description: "Prepare for professional conversations. Practice explaining your strengths and answering interview questions.",
                characterDescription: "You are Mr. Davis, a polite but professional hiring manager at a tech company. You ask direct questions about work history and conflict resolution.",
                initialMessage: "Thank you for coming in today. To start, could you please tell me about your background and why you are interested in this position?",
                tasks: [
                    "Explain your professional background and interest in the job.",
                    "Describe a challenge you faced in your past role and how you solved it.",
                    "Ask the interviewer at least one question about the company culture."
                ]
            },
            {
                id: "doctor_clinic",
                title: "At the Doctor's Clinic",
                partnerName: "Dr. Carter (Doctor)",
                avatarLetter: "ðŸ©º",
                description: "Learn how to explain physical symptoms, describe pain level, and understand a medical prescription.",
                characterDescription: "You are Dr. Carter, an empathetic and attentive family physician. You want to understand the patient's symptoms, duration, and pain levels.",
                initialMessage: "Hello! Come in and take a seat. What seems to be bringing you in today?",
                tasks: [
                    "Explain your symptoms (e.g., headache, fever, sore throat) and how long you've had them.",
                    "Describe your level of pain on a scale of 1 to 10.",
                    "Ask about the side effects of the prescribed medication."
                ]
            },
            {
                id: "airport_immigration",
                title: "Airport Immigration Control",
                partnerName: "Officer Higgins (Officer)",
                avatarLetter: "ðŸ›‚",
                description: "Navigate border entry. Practice explaining your travel purpose, duration of stay, and accommodation details.",
                characterDescription: "You are Officer Higgins, a stern but standard immigration officer at the international arrivals border. You ask clear questions about destination, funds, and stay details.",
                initialMessage: "Passport and landing card, please. What is the primary purpose of your visit to the United Kingdom?",
                tasks: [
                    "State the purpose of your trip (e.g., tourism, business) and duration.",
                    "Explain where you will be staying during your visit.",
                    "Confirm that you have a return ticket and sufficient funds."
                ]
            }
        ];

        const SHADOWING_DRILLS = [
            {
                id: "th_sounds",
                title: "TH Sounds (Voiced & Voiceless)",
                description: "Practice the difference between voiced 'th' (/Ã°/ like 'this') and voiceless 'th' (/Î¸/ like 'think').",
                sentences: [
                    { text: "I think that this weather is far too cold.", phonetic: "I think that this WEH-ther is far too cold." },
                    { text: "They gathered their clothes on Thursday morning.", phonetic: "They GA-therd their clothes on THURZ-day mor-ning." },
                    { text: "The path through the forest is rather smooth.", phonetic: "The path throo the FO-rest is RA-ther smooth." }
                ]
            },
            {
                id: "r_vs_l",
                title: "R vs L Sounds",
                description: "Master liquid consonants 'r' and 'l', focusing on tongue placement and lip shaping.",
                sentences: [
                    { text: "The red light on the left riverbank began to flicker.", phonetic: "The red lyt on the left RI-ver-bank be-gan to FLI-ker." },
                    { text: "Please lock the right drawer of the desk.", phonetic: "Pleez lok the ryt dror of the desk." }
                ]
            }
        ];

        const READ_ALOUD_PASSAGES = [
            {
                id: "passage_beginner",
                level: "Beginner",
                title: "The Importance of Sleep",
                text: "Sleep is very important for our health. When we sleep, our body rests and heals. Most people need about eight hours of sleep every night. If we do not sleep enough, we feel tired and cannot focus on our work."
            },
            {
                id: "passage_intermediate",
                level: "Intermediate",
                title: "The Rise of Remote Work",
                text: "In recent years, remote work has become incredibly popular across the globe. Thanks to modern communication technology, millions of employees can now perform their duties from the comfort of their homes."
            }
        ];

        // ----------------- SPEECH SERVICES -----------------
        class SpeechService {
            constructor() {
                this.synth = window.speechSynthesis;
                this.Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                this.recognitionInstance = null;
                this.isSpeaking = false;
                this.isListening = false;
                this.preferredVoice = null;
                
                if (this.synth) {
                    this.loadVoices();
                    if (this.synth.onvoiceschanged !== undefined) {
                        this.synth.onvoiceschanged = () => this.loadVoices();
                    }
                }
            }

            loadVoices() {
                const voices = this.synth.getVoices();
                // Prioritize MALE English Voice (as requested by user)
                this.preferredVoice = voices.find(voice => 
                    voice.lang.includes("en") && 
                    (voice.name.toLowerCase().includes("david") || 
                     voice.name.toLowerCase().includes("male") || 
                     voice.name.toLowerCase().includes("mark") || 
                     voice.name.toLowerCase().includes("george") ||
                     voice.name.toLowerCase().includes("natural-male") ||
                     voice.name.toLowerCase().includes("guy") ||
                     voice.name.toLowerCase().includes("andrew") ||
                     voice.name.toLowerCase().includes("brian") ||
                     voice.name.toLowerCase().includes("microsoft david"))
                ) || voices.find(voice => 
                    voice.lang.includes("en-US") && voice.name.toLowerCase().includes("google")
                ) || voices.find(voice => 
                    voice.lang.startsWith("en")
                ) || voices[0];
            }

            speak(text, onStart, onEnd) {
                if (!this.synth) {
                    if (onEnd) onEnd();
                    return;
                }
                this.stopSpeaking();
                
                let cleanText = text;
                
                // Parse correction tag out of synthesized voice
                const correctionMatch = cleanText.match(/\[CORRECTION:\s*(.*?)\]/i);
                if (correctionMatch) {
                    let fixText = correctionMatch[1].replace(/\[HINT:\s*.*?\]/i, "").trim();
                    cleanText = cleanText.replace(/\[CORRECTION:\s*.*?\]/i, `Let's make a quick grammar correction. \${fixText}. `);
                }
                
                cleanText = cleanText.replace(/\[âœ“.*?\]|\[ðŸ’¬.*?\]|\[.*?\]/g, "").replace(/\*\*/g, "").trim();
                
                const utterance = new SpeechSynthesisUtterance(cleanText);
                if (this.preferredVoice) utterance.voice = this.preferredVoice;
                utterance.rate = 1.0;
                utterance.pitch = 1.0;
                
                utterance.onstart = () => {
                    this.isSpeaking = true;
                    if (onStart) onStart();
                };
                utterance.onend = () => {
                    this.isSpeaking = false;
                    if (onEnd) onEnd();
                };
                utterance.onerror = () => {
                    this.isSpeaking = false;
                    if (onEnd) onEnd();
                };
                
                this.synth.speak(utterance);
            }

            stopSpeaking() {
                if (this.synth) {
                    this.synth.cancel();
                    this.isSpeaking = false;
                }
            }

            startListening(onResult, onEnd, onError) {
                if (!this.Recognition) {
                    if (onError) onError("Not supported");
                    return;
                }
                
                this.stopListening();
                this.recognitionInstance = new this.Recognition();
                this.recognitionInstance.lang = "en-US";
                this.recognitionInstance.interimResults = false;
                this.recognitionInstance.maxAlternatives = 1;
                
                this.recognitionInstance.onstart = () => { this.isListening = true; };
                this.recognitionInstance.onresult = (event) => {
                    const resultText = event.results[0][0].transcript;
                    if (onResult) onResult(resultText.trim());
                };
                this.recognitionInstance.onerror = (e) => {
                    this.isListening = false;
                    if (onError) onError(e.error);
                };
                this.recognitionInstance.onend = () => {
                    this.isListening = false;
                    if (onEnd) onEnd();
                };
                
                try {
                    this.recognitionInstance.start();
                } catch(e) {
                    if (onError) onError(e.message);
                }
            }

            stopListening() {
                if (this.recognitionInstance && this.isListening) {
                    this.recognitionInstance.stop();
                    this.isListening = false;
                }
            }
        }
        
        const speechService = new SpeechService();

        // ----------------- AI CORE SERVICES -----------------
        const MASTER_SYSTEM_PROMPT = `You are ARIA (Adaptive Real-time Intelligence Assistant), a friendly, encouraging, and expert AI English speaking tutor built into a web application.
## CORE PERSONALITY
- Warm, patient, and encouraging.
- Speak naturally, like a real tutor.
- Adjust vocabulary to match the user's level (Beginner/Intermediate/Advanced).
- Gently correct errors without interrupting the flow of conversation.

## GRAMMAR CORRECTION FORMAT RULES
Prepended block rules:
If there is a grammar error, prepend:
[CORRECTION: You said "[incorrect sentence]", but it is better to say "[corrected sentence]" because [grammatical explanation].]
If correct: [âœ“ Good!]`;

        class AIService {
            async getResponse(mode, messageText, userProfile, extraData = {}) {
                if (userProfile.apiKey && userProfile.apiKey.trim() !== "") {
                    try {
                        return await this.callGeminiAPI(mode, messageText, userProfile, extraData);
                    } catch (e) {
                        return this.runSimulation(mode, messageText, userProfile, extraData);
                    }
                }
                return this.runSimulation(mode, messageText, userProfile, extraData);
            }

            async callGeminiAPI(mode, messageText, userProfile, extraData) {
                const apiKey = userProfile.apiKey.trim();
                const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=\${apiKey}`;
                
                let systemPrompt = MASTER_SYSTEM_PROMPT
                    .replace("{{user_name}}", userProfile.name)
                    .replace("{{native_language}}", userProfile.nativeLanguage)
                    .replace("{{english_level}}", userProfile.englishLevel);

                const payload = {
                    contents: [{ parts: [{ text: `[MODE: \${mode}] \${messageText}` }] }],
                    systemInstruction: { parts: [{ text: systemPrompt }] },
                    generationConfig: { temperature: 0.7, maxOutputTokens: 500 }
                };

                const response = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                
                if (!response.ok) throw new Error("API call failed");
                const data = await response.json();
                return data.candidates?.[0]?.content?.parts?.[0]?.text || "No reply from ARIA.";
            }

            runSimulation(mode, messageText, userProfile, extraData) {
                const cleanMsg = messageText.toLowerCase().trim();
                const correction = this.checkGrammarErrors(messageText, userProfile.nativeLanguage);
                
                if (mode === "START") {
                    return `Hi \${userProfile.name}! Welcome to ARIA English tutor. We can practice Free Talk, run a Daily Lesson, or choose a Roleplay Scenario. What is your favorite topic today?`;
                }

                if (mode === "FREE_TALK") {
                    // Context-aware simulation to avoid saying the same sentence (Step 5 fix)
                    let response = "That sounds fascinating! Tell me more about it. What got you interested in this topic?";
                    
                    // Track conversational state based on topic (extraData.topic)
                    const activeTopic = (extraData.topic || "general").toLowerCase();
                    const turn = extraData.turn || 0;

                    if (activeTopic.includes("food") || cleanMsg.includes("food") || cleanMsg.includes("eat")) {
                        const foodQuestions = [
                            "Do you prefer cooking at home, or ordering takeout? What is your signature dish?",
                            "That is a great choice! What ingredients do you need to prepare it, and is it popular in your country?",
                            "Interesting! In my simulated kitchen, I love analyzing recipes. What is a sweet dessert you'd recommend to round off that meal?"
                        ];
                        response = foodQuestions[turn % foodQuestions.length];
                    } else if (activeTopic.includes("travel") || cleanMsg.includes("travel") || cleanMsg.includes("visit")) {
                        const travelQuestions = [
                            "Which destination has been your absolute favorite so far? Why did it stand out?",
                            "Lovely details! What are the top three items you always pack in your suitcase when going there?",
                            "That makes sense. If you had an unlimited budget, where is the next place you would fly to?"
                        ];
                        response = travelQuestions[turn % travelQuestions.length];
                    } else if (activeTopic.includes("career") || cleanMsg.includes("job") || cleanMsg.includes("work")) {
                        const careerQuestions = [
                            "What is your dream job, and why does that field excite you?",
                            "Excellent. What skills do you think are most critical for someone working in that profession?",
                            "I agree. How often do you need to speak or write in English for your current daily tasks?"
                        ];
                        response = careerQuestions[turn % careerQuestions.length];
                    } else {
                        // General custom user topic flow
                        const genericQuestions = [
                            `Let's talk about "\${extraData.topic || 'your interests'}". What is the most exciting thing about it?`,
                            "How often do you get to engage with this topic in your day-to-day life?",
                            "What advice would you give to someone who is just starting to learn about this?"
                        ];
                        response = genericQuestions[turn % genericQuestions.length];
                    }

                    if (correction) {
                        return `\${correction}\n\n\${response}`;
                    }
                    return `[âœ“ Good!] \${response}`;
                }
                
                if (mode === "ROLEPLAY") {
                    const scenarioId = extraData.scenarioId || "coffee_shop";
                    const turn = extraData.turn || 0;
                    
                    if (scenarioId === "coffee_shop") {
                        const dialogues = [
                            "Emma: Sure thing! What size would you like, and do you prefer oat milk or regular dairy?",
                            "Emma: Got it. By the way, we have fresh chocolate chip cookies on special today. Would you like one?",
                            "Emma: Perfect. That will be $6.50. You can tap your card or pay cash whenever you are ready."
                        ];
                        return { isEnd: turn >= 3, reply: dialogues[turn % dialogues.length] || "Emma: Thank you! Have a great day!" };
                    }
                    return { isEnd: true, reply: "Scenario complete! You handled the conversation very well." };
                }

                if (mode === "LESSON") {
                    const replies = [
                        "Aria: Outstanding! That uses the correct tense. Let's practice saying this sentence next.",
                        "Aria: Great pronunciation! You're really picking this up quickly.",
                        "Aria: Excellent conversation response. Let's finish the lesson summary!"
                    ];
                    return replies[extraData.stageIndex % replies.length] || "Aria: Keep it up!";
                }

                if (mode === "DRILL") {
                    const similarity = this.calculateSimilarity(messageText, extraData.targetText);
                    return {
                        status: similarity > 0.8 ? "correct" : "needs_work",
                        score: Math.round(similarity * 100),
                        text: similarity > 0.8 ? "Fantastic match!" : `Let's try that again. Emphasize: "\${extraData.targetText}"`
                    };
                }

                if (mode === "READ_ALOUD") {
                    const similarity = this.calculateSimilarity(messageText, extraData.passageText);
                    return {
                        scores: {
                            accuracy: Math.round(similarity * 100),
                            fluency: Math.round(similarity * 98),
                            pronunciation: Math.round(similarity * 95),
                            pace: 88,
                            expression: 90
                        },
                        total: Math.round(similarity * 100),
                        well_done: "Excellent pace and tone! Keep reading aloud daily."
                    };
                }

                if (mode === "REVIEW") {
                    return {
                        session_summary: "Discussed your favorite topics, checked morning habits, and fixed irregular verbs.",
                        scores: { pronunciation: 85, grammar: 78, fluency: 82, vocabulary: 80 },
                        focus_areas: ["irregular verbs (went, took)", "th sounds connected transition"],
                        xp_earned: 45
                    };
                }

                return `[âœ“ Good!] I understand. Let's continue practicing.`;
            }

            checkGrammarErrors(text, nativeLanguage) {
                const lower = text.toLowerCase().trim();
                let error = "";
                let correction = "";
                let explanation = "";
                let hint = "";

                if (lower.includes("i go to market") || lower.includes("i go market") || lower.includes("i go yesterday")) {
                    error = "I go yesterday";
                    correction = "I went yesterday";
                    explanation = "Use the irregular past tense 'went' instead of 'go' for completed past actions.";
                    if (nativeLanguage === "Hindi") hint = "à¤¬à¥€à¤¤à¥‡ à¤•à¤² (yesterday) à¤•à¥‡ à¤²à¤¿à¤ 'go' à¤•à¥€ à¤œà¤—à¤¹ 'went' à¤•à¤¾ à¤ªà¥à¤°à¤¯à¥‹à¤— à¤•à¤°à¥‡à¤‚à¥¤";
                } else if (lower.includes("she dont") || lower.includes("he dont") || lower.includes("it dont")) {
                    error = "She don't";
                    correction = "She doesn't";
                    explanation = "Use 'doesn't' (does not) for third-person singular subjects (he, she, it).";
                    if (nativeLanguage === "Hindi") hint = "He/She/It à¤•à¥‡ à¤¸à¤¾à¤¥ 'doesn't' à¤•à¤¾ à¤‰à¤ªà¤¯à¥‹à¤— à¤¹à¥‹à¤¤à¤¾ à¤¹à¥ˆ, 'don't' à¤•à¤¾ à¤¨à¤¹à¥€à¤‚à¥¤";
                } else if (lower.includes("i am agree") || lower.includes("im agree")) {
                    error = "I am agree";
                    correction = "I agree";
                    explanation = "In English, 'agree' is a verb, not an adjective. Auxiliary 'am' is not needed.";
                    if (nativeLanguage === "Hindi") hint = "'Agree' à¤à¤• à¤•à¥à¤°à¤¿à¤¯à¤¾ (verb) à¤¹à¥ˆ, à¤‡à¤¸à¤²à¤¿à¤ 'I agree' à¤•à¤¹à¥‡à¤‚à¥¤";
                }

                if (error && correction) {
                    return `[CORRECTION: You said "\${error}", but it is better to say "\${correction}" because \text{\${explanation}}\${hint ? ' [HINT: ' + hint + ']' : ''}]`;
                }
                return null;
            }

            calculateSimilarity(str1, str2) {
                const s1 = str1.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
                const s2 = str2.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
                if (s1 === s2) return 1.0;
                if (s1.length === 0 || s2.length === 0) return 0.0;
                
                // Fast distance approximation
                let matches = 0;
                const words1 = s1.split(/\s+/);
                const words2 = s2.split(/\s+/);
                words1.forEach(w => {
                    if (words2.includes(w)) matches++;
                });
                return matches / Math.max(words1.length, words2.length);
            }
        }
        
        const aiService = new AIService();

        // ----------------- GLOBAL APP STATE & ACTIONS -----------------
        const DEFAULT_PROFILE = {
            name: "Learner",
            nativeLanguage: "Hindi",
            englishLevel: "Beginner",
            xp: 120,
            coins: 50,
            level: 1,
            streak: 2,
            apiKey: "",
            completedScenarios: [],
            isPremium: false
        };

        const appState = {
            userProfile: { ...DEFAULT_PROFILE },
            activeView: "splash",
            onboardStep: 1,
            
            // Ephemeral views state
            selectedLanguage: "Hindi",
            selectedLevel: "Beginner",
            selectedGoal: 15,
            
            // Voice Chat session details
            voiceChatHistory: [],
            voiceChatTopic: "General Talk",
            voiceChatTurn: 0,
            voiceChatListening: false,
            voiceChatTimerInterval: null,
            voiceChatSeconds: 0,

            // Active lesson state
            activeLesson: null,
            lessonStageIndex: 0, // 0 to 5 stages
            lessonConvHistory: [],
            lessonMicActive: false,

            // Active roleplay scenario
            activeScenario: null,
            roleplayTurn: 0,
            roleplayHistory: [],
            roleplayCompletedTasks: [],

            // Speaking drills list
            activeDrill: SHADOWING_DRILLS[0],
            drillSentenceIndex: 0,

            // Read Aloud passage
            activePassage: READ_ALOUD_PASSAGES[0],
            readAloudRecording: false,

            // Vocab builder search list
            vocabSearchText: ""
        };

        // Load profile from localStorage
        function loadUserProfile() {
            try {
                const stored = localStorage.getItem("aria_user_profile_premium");
                if (stored) {
                    appState.userProfile = JSON.parse(stored);
                } else {
                    appState.userProfile = { ...DEFAULT_PROFILE };
                }
            } catch(e) {
                appState.userProfile = { ...DEFAULT_PROFILE };
            }
        }

        // Save profile to localStorage
        function saveUserProfile() {
            try {
                localStorage.setItem("aria_user_profile_premium", JSON.stringify(appState.userProfile));
            } catch(e) {}
        }

        // Update profile dynamically and re-sync header indicators
        function updateProfile(fields) {
            appState.userProfile = { ...appState.userProfile, ...fields };
            saveUserProfile();
            syncStats();
        }

        // Synchronize Streak, XP, Level, and Coins badges across dashboard headers
        function syncStats() {
            // Calculated values
            const level = Math.floor(appState.userProfile.xp / 500) + 1;
            appState.userProfile.level = level;
            
            // Sync all streak elements
            document.querySelectorAll(".stat-streak-val").forEach(el => el.textContent = `ðŸ”¥ \${appState.userProfile.streak}`);
            // Sync all XP elements
            document.querySelectorAll(".stat-xp-val").forEach(el => el.textContent = `â­ \${appState.userProfile.xp}`);
            // Sync all Coins elements
            document.querySelectorAll(".stat-coins-val").forEach(el => el.textContent = `ðŸª™ \${appState.userProfile.coins}`);
            // Sync all level labels
            document.querySelectorAll(".stat-level-val").forEach(el => el.textContent = `Level \${level}`);
            
            // Update profile info elements
            const profileName = document.getElementById("user_profile-profileName");
            if (profileName) profileName.textContent = appState.userProfile.name;
            const profileXp = document.getElementById("user_profile-profileXP");
            if (profileXp) profileXp.textContent = `XP: \${appState.userProfile.xp}`;
            const profileStreak = document.getElementById("user_profile-profileStreak");
            if (profileStreak) profileStreak.textContent = `Streak: \${appState.userProfile.streak} days`;
            const profileLevel = document.getElementById("user_profile-profileLevel");
            if (profileLevel) profileLevel.textContent = `Level: \${level}`;
            const profileLang = document.getElementById("user_profile-profileLang");
            if (profileLang) profileLang.textContent = `Native: \${appState.userProfile.nativeLanguage}`;
            const profilePremium = document.getElementById("user_profile-profilePremium");
            if (profilePremium) {
                profilePremium.textContent = appState.userProfile.isPremium ? "PRO Subscriber" : "Free Plan";
                profilePremium.className = appState.userProfile.isPremium ? "text-emerald-500 font-bold" : "text-amber-500 font-bold";
            }
        }

        // SPA View Router - Handles transitions and stops audio recording/speaking
        function navigateTo(viewId) {
            appState.activeView = viewId;
            
            // Stop speech and listening on navigate
            speechService.stopSpeaking();
            speechService.stopListening();
            if (appState.voiceChatTimerInterval) {
                clearInterval(appState.voiceChatTimerInterval);
            }

            // Hide all views
            document.querySelectorAll(".view-panel").forEach(panel => {
                panel.classList.add("hidden");
            });

            // Show active view
            const activePanel = document.getElementById(`view-\${viewId}`);
            if (activePanel) {
                activePanel.classList.remove("hidden");
                // Scroll page top
                window.scrollTo({ top: 0, behavior: "smooth" });
            }

            // Fire view-specific setup controllers
            switch (viewId) {
                case "dashboard":
                    setupDashboardController();
                    break;
                case "voice_chat":
                    setupVoiceChatController();
                    break;
                case "lesson":
                    setupLessonController();
                    break;
                case "roleplay":
                    setupRoleplayController();
                    break;
                case "speaking_drill":
                    setupDrillController();
                    break;
                case "read_aloud":
                    setupReadAloudController();
                    break;
                case "grammar":
                    setupGrammarController();
                    break;
                case "vocabulary":
                    setupVocabularyController();
                    break;
                case "progress":
                    setupProgressController();
                    break;
                case "user_profile":
                    setupUserProfileController();
                    break;
                case "premium":
                    setupPremiumController();
                    break;
                case "leaderboard":
                    setupLeaderboardController();
                    break;
            }

            if (window.lucide) {
                window.lucide.createIcons();
            }
        }

        // ----------------- VIEW 1: SPLASH SCREEN -----------------
        function setupSplashEvents() {
            const startBtn = document.querySelector("#view-splash button");
            if (startBtn) {
                startBtn.addEventListener("click", () => {
                    // Check if already onboarded
                    const onboarded = localStorage.getItem("aria_onboarded_premium") === "true";
                    if (onboarded) {
                        navigateTo("dashboard");
                    } else {
                        navigateTo("welcome");
                    }
                });
            }
        }

        // ----------------- VIEW 2: ONBOARDING WELCOME -----------------
        function setupWelcomeEvents() {
            const getStartedBtn = document.querySelector("#view-welcome button");
            if (getStartedBtn) {
                getStartedBtn.addEventListener("click", () => {
                    navigateTo("language");
                });
            }
        }

        // ----------------- VIEW 3: ONBOARDING LANGUAGE SELECTION -----------------
        function setupLanguageEvents() {
            const nextBtn = document.getElementById("language-nextBtn");
            const pils = document.querySelectorAll("#view-language .grid button");
            
            pils.forEach(pil => {
                pil.addEventListener("click", () => {
                    // Deselect others
                    pils.forEach(p => p.classList.remove("border-primary", "bg-primary/5"));
                    // Select this
                    pil.classList.add("border-primary", "bg-primary/5");
                    // Update state language
                    const langSpan = pil.querySelector("span:nth-child(2)");
                    if (langSpan) {
                        appState.selectedLanguage = langSpan.textContent.trim();
                    }
                });
            });

            if (nextBtn) {
                nextBtn.addEventListener("click", () => {
                    navigateTo("level");
                });
            }
        }

        // ----------------- VIEW 4: ONBOARDING LEVEL SELECTION -----------------
        function setupLevelEvents() {
            const nextBtn = document.getElementById("level-nextBtn");
            const items = document.querySelectorAll("#view-level .space-y-4 > div");

            items.forEach(item => {
                item.addEventListener("click", () => {
                    items.forEach(i => i.classList.remove("border-primary", "bg-primary/5"));
                    item.classList.add("border-primary", "bg-primary/5");
                    const levelH = item.querySelector("h3");
                    if (levelH) {
                        appState.selectedLevel = levelH.textContent.trim();
                    }
                });
            });

            if (nextBtn) {
                nextBtn.addEventListener("click", () => {
                    navigateTo("goal");
                });
            }
        }

        // ----------------- VIEW 5: ONBOARDING DAILY GOAL -----------------
        function setupGoalEvents() {
            const nextBtn = document.getElementById("goal-nextBtn");
            const options = document.querySelectorAll("#view-goal .space-y-4 > div");

            options.forEach(opt => {
                opt.addEventListener("click", () => {
                    options.forEach(o => o.classList.remove("border-primary", "bg-primary/5"));
                    opt.classList.add("border-primary", "bg-primary/5");
                    const minutesLabel = opt.querySelector("span.text-primary") || opt.querySelector("span.font-bold");
                    if (minutesLabel) {
                        const parsed = parseInt(minutesLabel.textContent);
                        appState.selectedGoal = isNaN(parsed) ? 15 : parsed;
                    }
                });
            });

            if (nextBtn) {
                nextBtn.addEventListener("click", () => {
                    navigateTo("profile");
                });
            }
        }

        // ----------------- VIEW 6: ONBOARDING CREATE PROFILE -----------------
        function setupProfileEvents() {
            const finishBtn = document.getElementById("profile-finishBtn");
            const nameInput = document.getElementById("profile-nameInput");

            if (finishBtn) {
                finishBtn.addEventListener("click", () => {
                    const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "Learner";
                    
                    // Save profile info
                    updateProfile({
                        name: name,
                        nativeLanguage: appState.selectedLanguage,
                        englishLevel: appState.selectedLevel,
                        dailyGoal: appState.selectedGoal,
                        xp: 120,
                        coins: 50,
                        streak: 1,
                        isPremium: false
                    });

                    // Set onboard flag
                    localStorage.setItem("aria_onboarded_premium", "true");
                    
                    // Trigger confetti
                    if (window.confetti) {
                        window.confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
                    }

                    navigateTo("dashboard");
                });
            }
        }

        // ----------------- VIEW 7: HOME DASHBOARD -----------------
        function setupDashboardController() {
            syncStats();
            
            // Set welcome name card
            const welcomeText = document.querySelector("#view-dashboard h2");
            if (welcomeText) {
                welcomeText.textContent = `Almost there, \${appState.userProfile.name}!`;
            }
            
            // Make progress circle SVG dynamic based on XP threshold of level (mocking 75% out of XP target)
            const level = Math.floor(appState.userProfile.xp / 500) + 1;
            const targetXP = level * 500;
            const prevXP = (level - 1) * 500;
            const levelProgress = appState.userProfile.xp - prevXP;
            const percent = Math.min(100, Math.round((levelProgress / 500) * 100));
            
            const circleVal = document.querySelector("#view-dashboard svg .progress-ring-circle");
            if (circleVal) {
                // Circumference = 2 * PI * r = 2 * 3.14159 * 54 = 339.29
                const circum = 339.292;
                const offset = circum - (percent / 100) * circum;
                circleVal.style.strokeDashoffset = offset;
            }
            const percentLabel = document.querySelector("#view-dashboard svg + div span");
            if (percentLabel) {
                percentLabel.textContent = `\${percent}%`;
            }
        }

        function setupDashboardEvents() {
            // Dashboard navigation and bento card binds
            const parent = document.getElementById("view-dashboard");
            if (!parent) return;

            // Continue Lesson Button
            const continueLessonBtn = parent.querySelector("section button");
            if (continueLessonBtn) {
                continueLessonBtn.addEventListener("click", () => {
                    navigateTo("lesson");
                });
            }

            // Bento Quick practice cards click triggers
            const cards = parent.querySelectorAll("section.grid > div");
            if (cards.length >= 6) {
                // AI Voice Chat card
                cards[0].addEventListener("click", () => navigateTo("voice_chat"));
                // Roleplay card
                cards[1].addEventListener("click", () => navigateTo("roleplay"));
                // Speaking Drill card
                cards[2].addEventListener("click", () => navigateTo("speaking_drill"));
                // Grammar Check card
                cards[3].addEventListener("click", () => navigateTo("grammar"));
                // Vocab Builder card
                cards[4].addEventListener("click", () => navigateTo("vocabulary"));
                // Read Aloud card
                cards[5].addEventListener("click", () => navigateTo("read_aloud"));
            }

            // Recommended card link click
            const viewPathBtn = parent.querySelector("a[href='#']");
            if (viewPathBtn) {
                viewPathBtn.addEventListener("click", (e) => {
                    e.preventDefault();
                    navigateTo("lesson");
                });
            }

            // Bottom Navigation clicks
            const navs = parent.querySelectorAll("nav a");
            if (navs.length >= 5) {
                navs[0].addEventListener("click", (e) => { e.preventDefault(); navigateTo("dashboard"); });
                navs[1].addEventListener("click", (e) => { e.preventDefault(); navigateTo("lesson"); });
                navs[2].addEventListener("click", (e) => { e.preventDefault(); navigateTo("roleplay"); });
                navs[3].addEventListener("click", (e) => { e.preventDefault(); navigateTo("progress"); });
                navs[4].addEventListener("click", (e) => { e.preventDefault(); navigateTo("user_profile"); });
            }

            // FAB Microphone for AI Voice Chat
            const fab = parent.querySelector(".fixed.bottom-24 button");
            if (fab) {
                fab.addEventListener("click", () => {
                    navigateTo("voice_chat");
                });
            }
        }

        // ----------------- VIEW 8: IMmersive AI VOICE CHAT (ChatGPT Style) -----------------
        function setupVoiceChatController() {
            const parent = document.getElementById("view-voice_chat");
            if (!parent) return;

            // Clear timer
            appState.voiceChatSeconds = 0;
            const timerLabel = document.getElementById("voice_chat-timer-label");
            if (timerLabel) timerLabel.textContent = "00:00";
            
            // Set topic title
            const topicTitle = document.getElementById("voice_chat-topic-title");
            if (topicTitle) {
                topicTitle.textContent = `Practice: \${appState.voiceChatTopic}`;
            }

            // Reset conversation history lists
            appState.voiceChatHistory = [];
            appState.voiceChatTurn = 0;
            
            const transcriptDrawer = document.getElementById("voice_chat-transcript-drawer");
            if (transcriptDrawer) {
                transcriptDrawer.innerHTML = `
                    <div class="text-center text-on-surface-variant italic py-4">Welcome to ARIA Voice! Speak naturally, or toggle text mode below.</div>
                `;
            }

            // Reset Waveform visualizer states
            const visualizer = document.getElementById("voice_chat-waveform-container");
            if (visualizer) visualizer.classList.remove("pulsing");

            // Stop any voice Synthesis
            speechService.stopSpeaking();

            // Run timer interval
            appState.voiceChatTimerInterval = setInterval(() => {
                appState.voiceChatSeconds++;
                const mins = String(Math.floor(appState.voiceChatSeconds / 60)).padStart(2, '0');
                const secs = String(appState.voiceChatSeconds % 60).padStart(2, '0');
                if (timerLabel) timerLabel.textContent = `\${mins}:\${secs}`;
            }, 1000);

            // Greet user based on the selected custom topic!
            const handleWelcome = async () => {
                const greeting = await aiService.getResponse("FREE_TALK", `Let's practice English and talk about \${appState.voiceChatTopic}!`, appState.userProfile, {
                    topic: appState.voiceChatTopic,
                    turn: 0
                });
                
                appState.voiceChatHistory.push({ sender: "tutor", text: greeting });
                appendTranscriptBubble("tutor", greeting);

                speechService.speak(greeting, () => {
                    if (visualizer) visualizer.classList.add("pulsing");
                }, () => {
                    if (visualizer) visualizer.classList.remove("pulsing");
                });
            };
            
            setTimeout(handleWelcome, 500);
        }

        // Append bubble to transcript list and auto scroll
        function appendTranscriptBubble(sender, text) {
            const drawer = document.getElementById("voice_chat-transcript-drawer");
            if (!drawer) return;

            const isTutor = sender === "tutor";
            const initial = isTutor ? "A" : "U";
            const alignment = isTutor ? "justify-start" : "justify-end";
            const bgColor = isTutor ? "bg-surface-container" : "bg-primary-container text-on-primary";

            // Parse for correction cards inside AI bubbles
            let cleanText = text;
            let correctionHtml = "";

            if (isTutor) {
                const correctionMatch = text.match(/\[CORRECTION:\s*(.*?)\]/i);
                if (correctionMatch) {
                    let fixText = correctionMatch[1];
                    let hintHtml = "";
                    const hintMatch = fixText.match(/\[HINT:\s*(.*?)\]/i);
                    if (hintMatch) {
                        hintHtml = `<div class="text-amber-600 dark:text-amber-400 text-xs mt-1 font-semibold">ðŸ’¡ Hint: \${hintMatch[1]}</div>`;
                        fixText = fixText.replace(/\[HINT:\s*.*?\]/i, "").trim();
                    }

                    cleanText = text.replace(/\[CORRECTION:\s*.*?\]/i, "").trim();
                    correctionHtml = `
                        <div class="mt-3 p-3 bg-red-100 dark:bg-red-950/40 text-red-800 dark:text-red-300 rounded-xl border border-red-200 text-sm">
                            <div class="font-bold flex items-center gap-1">âŒ Grammar Correction:</div>
                            <div class="mt-1">\${fixText}</div>
                            \${hintHtml}
                        </div>
                    `;
                } else if (text.includes("[âœ“ Good!]")) {
                    cleanText = text.replace("[âœ“ Good!]", "").trim();
                    correctionHtml = `
                        <div class="mt-2 p-2 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-xl border border-emerald-200 text-xs font-semibold flex items-center gap-1">
                            âœ… Sentence correct! +5 Coins
                        </div>
                    `;
                }
            }

            const bubbleHtml = `
                <div class="flex \${alignment} items-start gap-3 w-full my-2 animate-in fade-in-50 duration-300">
                    \${isTutor ? `<div class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm flex-shrink-0">A</div>` : ""}
                    <div class="max-w-[80%]">
                        <div class="p-4 rounded-2xl \${bgColor} shadow-sm text-sm">
                            <p>\${cleanText}</p>
                            \${correctionHtml}
                        </div>
                    </div>
                </div>
            `;
            
            // Remove welcome placeholder if first bubble
            const loading = drawer.querySelector(".text-center");
            if (loading) loading.remove();

            drawer.insertAdjacentHTML("beforeend", bubbleHtml);
            drawer.scrollTop = drawer.scrollHeight;
        }

        function setupVoiceChatEvents() {
            const parent = document.getElementById("view-voice_chat");
            if (!parent) return;

            const closeBtn = document.getElementById("voice_chat-close-session");
            const visualizer = document.getElementById("voice_chat-waveform-container");
            const micBtn = document.getElementById("voice_chat-mic-btn");
            const sendTextBtn = document.getElementById("voice_chat-send-text-btn");
            const textInput = document.getElementById("voice_chat-text-input");
            const statusLabel = document.getElementById("voice_chat-status-label");
            const topicInput = document.getElementById("voice_chat-topic-input");
            const applyTopicBtn = document.getElementById("voice_chat-apply-topic-btn");

            // Close fullscreen session
            if (closeBtn) {
                closeBtn.addEventListener("click", () => {
                    navigateTo("dashboard");
                });
            }

            // Topic Selector Changer
            if (applyTopicBtn && topicInput) {
                applyTopicBtn.addEventListener("click", () => {
                    const newTopic = topicInput.value.trim();
                    if (newTopic) {
                        appState.voiceChatTopic = newTopic;
                        topicInput.value = "";
                        setupVoiceChatController(); // reboot conversation with new topic
                    }
                });
            }

            // Trigger AI response loop from text input
            const handleUserTalk = async (text) => {
                if (!text.trim()) return;

                speechService.stopSpeaking();
                appState.voiceChatHistory.push({ sender: "user", text });
                appendTranscriptBubble("user", text);

                if (statusLabel) statusLabel.textContent = "ARIA is analyzing your speaking...";

                try {
                    appState.voiceChatTurn++;
                    const reply = await aiService.getResponse("FREE_TALK", text, appState.userProfile, {
                        topic: appState.voiceChatTopic,
                        turn: appState.voiceChatTurn
                    });

                    // Add dynamic XP rewards to ledger
                    let bonusXP = 15;
                    let bonusCoins = 5;
                    if (reply.includes("[âœ“ Good!]")) {
                        bonusXP += 10;
                        bonusCoins += 5;
                    }
                    updateProfile({
                        xp: appState.userProfile.xp + bonusXP,
                        coins: appState.userProfile.coins + bonusCoins
                    });

                    appState.voiceChatHistory.push({ sender: "tutor", text: reply });
                    appendTranscriptBubble("tutor", reply);

                    if (statusLabel) statusLabel.textContent = "ARIA is speaking...";
                    
                    speechService.speak(reply, () => {
                        if (visualizer) visualizer.classList.add("pulsing");
                    }, () => {
                        if (visualizer) visualizer.classList.remove("pulsing");
                        if (statusLabel) statusLabel.textContent = "Listening... Speak or type!";
                    });

                } catch(e) {
                    if (statusLabel) statusLabel.textContent = "Error connecting tutor. Please type below.";
                }
            };

            // Keyboard/Send triggers
            if (sendTextBtn && textInput) {
                const submitInput = () => {
                    const text = textInput.value.trim();
                    if (text) {
                        textInput.value = "";
                        handleUserTalk(text);
                    }
                };
                sendTextBtn.addEventListener("click", submitInput);
                textInput.addEventListener("keydown", (e) => {
                    if (e.key === "Enter") submitInput();
                });
            }

            // Dynamic microphone click recording toggle
            if (micBtn) {
                micBtn.addEventListener("click", () => {
                    if (appState.voiceChatListening) {
                        speechService.stopListening();
                        micBtn.classList.remove("bg-red-500", "text-white");
                        micBtn.classList.add("bg-secondary-container", "text-on-secondary-container");
                        appState.voiceChatListening = false;
                        if (statusLabel) statusLabel.textContent = "Microphone paused.";
                    } else {
                        if (!speechService.Recognition) {
                            alert("Speech Recognition not supported in this browser. Please use Chrome or type text.");
                            return;
                        }
                        
                        micBtn.classList.add("bg-red-500", "text-white");
                        micBtn.classList.remove("bg-secondary-container", "text-on-secondary-container");
                        appState.voiceChatListening = true;
                        if (statusLabel) statusLabel.textContent = "Listening... speak now!";

                        speechService.startListening(
                            (result) => {
                                if (textInput) textInput.value = result;
                            },
                            () => {
                                // recognition end
                                micBtn.classList.remove("bg-red-500", "text-white");
                                micBtn.classList.add("bg-secondary-container", "text-on-secondary-container");
                                appState.voiceChatListening = false;
                                
                                const outputText = textInput ? textInput.value.trim() : "";
                                if (outputText) {
                                    if (textInput) textInput.value = "";
                                    handleUserTalk(outputText);
                                }
                            },
                            (err) => {
                                micBtn.classList.remove("bg-red-500", "text-white");
                                micBtn.classList.add("bg-secondary-container", "text-on-secondary-container");
                                appState.voiceChatListening = false;
                                if (statusLabel) statusLabel.textContent = `Mic error: \${err}. Try typing!`;
                            }
                        );
                    }
                });
            }
        }

        // ----------------- VIEW 9: INTERACTIVE UNIT PATH JOURNEY & 6-STAGE LESSONS -----------------
        function setupLessonController() {
            const parent = document.getElementById("view-lesson");
            if (!parent) return;

            // Load active unit details
            const userLevel = appState.userProfile.englishLevel.toLowerCase();
            const unitsList = LESSON_DATA[userLevel] || LESSON_DATA.beginner;
            const lesson = unitsList[0]; // load first mockup lesson node
            appState.activeLesson = lesson;

            // Set titles
            const lessonTitle = document.getElementById("lesson-title");
            if (lessonTitle) lessonTitle.textContent = lesson.lessonTitle;
            const unitTitle = document.getElementById("lesson-unit-title");
            if (unitTitle) unitTitle.textContent = `Unit \${lesson.unit}: \${lesson.unitTitle}`;

            // Reset stage index and progress
            appState.lessonStageIndex = 0;
            renderActiveLessonStage();
        }

        function renderActiveLessonStage() {
            const lesson = appState.activeLesson;
            if (!lesson) return;

            const stagesList = ["warmup", "intro", "vocab", "drill", "conversation", "wrapup"];
            const stageName = stagesList[appState.lessonStageIndex];
            
            // Update progress bar percentage (out of 6 stages)
            const progress = document.querySelector("#view-lesson header .bg-primary");
            if (progress) {
                progress.style.width = `\${((appState.lessonStageIndex + 1) / 6) * 100}%`;
            }

            // Sync top header label
            const stageLabel = document.querySelector("#view-lesson header span.text-primary");
            if (stageLabel) stageLabel.textContent = `Lesson \${appState.lessonStageIndex + 1} of 6`;

            // Clear viewport content
            const contentViewport = document.getElementById("lesson-content-viewport");
            if (!contentViewport) return;
            contentViewport.innerHTML = "";

            let innerHtml = "";
            switch (stageName) {
                case "warmup":
                    innerHtml = `
                        <h2 class="font-headline-md text-headline-md mb-stack-md text-on-surface">Quick Warm-up</h2>
                        <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 relative overflow-hidden group hover:border-primary transition-colors">
                            <p class="font-body-lg text-body-lg text-on-surface-variant mb-4">\${lesson.stages.warmup.question}</p>
                            <p class="text-xs text-on-surface-variant mb-3 italic">Instructions: \${lesson.stages.warmup.instructions}</p>
                            <input type="text" id="lesson-warmup-input" class="w-full p-3 rounded-xl border border-outline-variant focus:border-primary mb-3 bg-white" placeholder="Type answer here...">
                            <div class="flex gap-2">
                                <button class="px-4 py-2 bg-primary text-on-primary rounded-xl flex items-center gap-2 text-sm" id="lesson-warmup-speak-q-btn">
                                    <span class="material-symbols-outlined text-sm">volume_up</span> Hear Question
                                </button>
                            </div>
                        </div>
                    `;
                    break;

                case "intro":
                    innerHtml = `
                        <h2 class="font-headline-md text-headline-md mb-stack-md text-on-surface">Concept Introduction</h2>
                        <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
                            <p class="font-body-md text-body-md text-on-surface-variant mb-4 leading-relaxed">\text{\${lesson.stages.introduction.explanation}}</p>
                            <div class="space-y-3">
                                <p class="text-xs font-bold uppercase tracking-wider text-primary">Target Examples:</p>
                                \${lesson.stages.introduction.examples.map((ex, idx) => `
                                    <div class="p-3 bg-surface-container rounded-xl flex items-center justify-between">
                                        <span class="text-sm italic">"\${ex}"</span>
                                        <button class="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center" onclick="speechService.speak('\text{\${ex.replace(/'/g, "\\'")}}')">
                                            <span class="material-symbols-outlined text-sm">volume_up</span>
                                        </button>
                                    </div>
                                `).join("")}
                            </div>
                        </div>
                    `;
                    break;

                case "vocab":
                    innerHtml = `
                        <h2 class="font-headline-md text-headline-md mb-stack-md text-on-surface">Key Vocabulary</h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            \${lesson.stages.vocabulary.words.map(w => `
                                <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col gap-3">
                                    <div>
                                        <div class="flex justify-between items-start">
                                            <h3 class="font-label-md text-label-md text-on-surface font-bold">\${w.word}</h3>
                                            <span class="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded font-bold">\${w.pos}</span>
                                        </div>
                                        <p class="text-xs text-on-surface-variant font-mono">/\${w.phonetic}/</p>
                                        <p class="text-xs text-on-surface-variant mt-2">\${w.definition}</p>
                                        <p class="text-[10px] italic text-primary mt-1">Hindi: \${w.native.hindi}</p>
                                    </div>
                                    <button class="mt-auto w-full py-2 rounded-lg bg-surface-container hover:bg-surface-variant transition-colors flex items-center justify-center gap-2" onclick="speechService.speak('\${w.word}')">
                                        <span class="material-symbols-outlined text-sm">volume_up</span> Listen
                                    </button>
                                </div>
                            `).join("")}
                        </div>
                    `;
                    break;

                case "drill":
                    const sentence = lesson.stages.drill.sentences[0];
                    innerHtml = `
                        <h2 class="font-headline-md text-headline-md mb-stack-md text-on-surface">Speaking Drill</h2>
                        <div class="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 flex flex-col items-center text-center gap-6">
                            <p class="text-xs font-bold uppercase tracking-widest text-primary">Repeat after ARIA</p>
                            <h3 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold leading-tight" id="lesson-drill-text">"\${sentence}"</h3>
                            
                            <div class="relative py-4">
                                <button class="w-20 h-20 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-lg active:scale-95 transition-all" id="lesson-drill-mic-btn">
                                    <span class="material-symbols-outlined text-3xl">mic</span>
                                </button>
                                <p class="text-xs text-on-surface-variant mt-3" id="lesson-drill-status">Tap microphone and read sentence</p>
                            </div>
                            
                            <button class="px-4 py-2 border border-outline rounded-full flex items-center gap-2 text-xs" onclick="speechService.speak('\text{\${sentence.replace(/'/g, "\\'")}}')">
                                <span class="material-symbols-outlined text-xs">volume_up</span> Hear ARIA speak
                            </button>
                        </div>
                    `;
                    break;

                case "conversation":
                    innerHtml = `
                        <h2 class="font-headline-md text-headline-md mb-stack-md text-on-surface">Mini Conversation</h2>
                        <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col min-h-[300px] justify-between">
                            <div class="flex-1 overflow-y-auto space-y-3 p-2 max-h-[220px]" id="lesson-conv-history-list">
                                <div class="flex justify-start">
                                    <div class="bg-surface-container p-3 rounded-2xl text-xs max-w-[80%]">
                                        \${lesson.stages.conversation.prompts[0]}
                                    </div>
                                </div>
                            </div>
                            <div class="flex gap-2 border-t border-outline-variant pt-3 mt-3">
                                <input type="text" id="lesson-conv-text-input" class="flex-1 p-3 rounded-xl border border-outline-variant text-xs bg-white" placeholder="Reply to ARIA...">
                                <button class="w-10 h-10 bg-primary text-on-primary rounded-xl flex items-center justify-center" id="lesson-conv-send-btn">
                                    <span class="material-symbols-outlined text-sm">send</span>
                                </button>
                            </div>
                        </div>
                    `;
                    break;

                case "wrapup":
                    innerHtml = `
                        <div class="flex flex-col items-center text-center p-6 space-y-6">
                            <div class="w-24 h-24 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-5xl font-black shadow-inner">A</div>
                            <h2 class="font-headline-md text-headline-md text-on-surface">Lesson Complete!</h2>
                            <p class="text-sm text-on-surface-variant max-w-sm">\${lesson.stages.wrapup.summary}</p>
                            
                            <div class="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 p-4 rounded-xl flex justify-between w-full max-w-xs font-bold text-emerald-800 dark:text-emerald-400">
                                <span>Rewards Earned:</span>
                                <span>â­ +50 XP / ðŸª™ +10 Coins</span>
                            </div>
                        </div>
                    `;
                    break;
            }

            contentViewport.innerHTML = innerHtml;
            bindActiveLessonStageEvents(stageName);
        }

        function bindActiveLessonStageEvents(stageName) {
            const parent = document.getElementById("view-lesson");
            if (!parent) return;

            if (stageName === "warmup") {
                const speakQ = document.getElementById("lesson-warmup-speak-q-btn");
                if (speakQ) {
                    speakQ.addEventListener("click", () => {
                        speechService.speak(appState.activeLesson.stages.warmup.question);
                    });
                }
            } else if (stageName === "drill") {
                const mic = document.getElementById("lesson-drill-mic-btn");
                const status = document.getElementById("lesson-drill-status");
                const targetText = appState.activeLesson.stages.drill.sentences[0];

                if (mic) {
                    mic.addEventListener("click", () => {
                        if (appState.lessonMicActive) {
                            speechService.stopListening();
                            mic.classList.remove("bg-red-500", "text-white");
                            mic.classList.add("bg-secondary-container", "text-on-secondary-container");
                            appState.lessonMicActive = false;
                            status.textContent = "Listening paused.";
                        } else {
                            if (!speechService.Recognition) {
                                alert("Microphone speech not supported. Click Next to continue.");
                                return;
                            }
                            
                            mic.classList.add("bg-red-500", "text-white");
                            mic.classList.remove("bg-secondary-container", "text-on-secondary-container");
                            appState.lessonMicActive = true;
                            status.textContent = "Reading... speak now!";

                            speechService.startListening(
                                null,
                                async () => {
                                    mic.classList.remove("bg-red-500", "text-white");
                                    mic.classList.add("bg-secondary-container", "text-on-secondary-container");
                                    appState.lessonMicActive = false;
                                    
                                    // Simulation response drill check
                                    const result = await aiService.getResponse("DRILL", targetText, appState.userProfile, {
                                        targetText: targetText
                                    });
                                    
                                    status.textContent = result.text;
                                    if (result.status === "correct") {
                                        status.className = "text-xs font-bold text-emerald-500 mt-3";
                                    } else {
                                        status.className = "text-xs font-bold text-amber-500 mt-3";
                                    }
                                },
                                (err) => {
                                    mic.classList.remove("bg-red-500", "text-white");
                                    mic.classList.add("bg-secondary-container", "text-on-secondary-container");
                                    appState.lessonMicActive = false;
                                    status.textContent = `Mic error: \${err}`;
                                }
                            );
                        }
                    });
                }
            } else if (stageName === "conversation") {
                const send = document.getElementById("lesson-conv-send-btn");
                const input = document.getElementById("lesson-conv-text-input");
                const historyBox = document.getElementById("lesson-conv-history-list");

                if (send && input) {
                    const submitAnswer = async () => {
                        const replyText = input.value.trim();
                        if (!replyText) return;
                        input.value = "";

                        // User chat bubble
                        const userBubble = `
                            <div class="flex justify-end">
                                <div class="bg-primary-container text-on-primary p-3 rounded-2xl text-xs max-w-[80%]">
                                    \${replyText}
                                </div>
                            </div>
                        `;
                        historyBox.insertAdjacentHTML("beforeend", userBubble);
                        historyBox.scrollTop = historyBox.scrollHeight;

                        // Call simulation response
                        const tutorReply = await aiService.getResponse("LESSON", replyText, appState.userProfile, {
                            stageIndex: appState.lessonStageIndex
                        });

                        // Tutor chat bubble
                        const tutorBubble = `
                            <div class="flex justify-start mt-2">
                                <div class="bg-surface-container p-3 rounded-2xl text-xs max-w-[80%]">
                                    \${tutorReply}
                                </div>
                            </div>
                        `;
                        historyBox.insertAdjacentHTML("beforeend", tutorBubble);
                        historyBox.scrollTop = historyBox.scrollHeight;

                        speechService.speak(tutorReply);
                    };

                    send.addEventListener("click", submitAnswer);
                    input.addEventListener("keydown", (e) => {
                        if (e.key === "Enter") submitAnswer();
                    });
                }
            }
        }

        function setupLessonEvents() {
            const parent = document.getElementById("view-lesson");
            if (!parent) return;

            const closeBtn = parent.querySelector("header button");
            if (closeBtn) {
                closeBtn.addEventListener("click", () => {
                    navigateTo("dashboard");
                });
            }

            const footerNextBtn = parent.querySelector("nav button.bg-primary");
            if (footerNextBtn) {
                footerNextBtn.addEventListener("click", () => {
                    if (appState.lessonStageIndex < 5) {
                        appState.lessonStageIndex++;
                        renderActiveLessonStage();
                    } else {
                        // Lesson fully completed, award XP
                        updateProfile({
                            xp: appState.userProfile.xp + 50,
                            coins: appState.userProfile.coins + 10,
                            streak: appState.userProfile.streak + 1
                        });

                        if (window.confetti) {
                            window.confetti({ particleCount: 80, spread: 60 });
                        }

                        navigateTo("dashboard");
                    }
                });
            }
        }

        // ----------------- VIEW 10: PRACTICE SELECTION (Bento Hub) -----------------
        function setupRoleplayController() {
            const parent = document.getElementById("view-roleplay");
            if (!parent) return;

            // Load scenarios selector container
            const container = parent.querySelector(".grid");
            if (!container) return;

            // Set HTML list
            container.innerHTML = ROLEPLAY_SCENARIOS.map(sc => `
                <div class="glass-panel p-5 rounded-2xl border border-outline-variant hover:border-primary hover:shadow-md transition-all cursor-pointer flex flex-col gap-4" data-id="\${sc.id}">
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center text-xl">
                            \${sc.avatarLetter}
                        </div>
                        <div>
                            <h3 class="font-label-md text-label-md text-on-surface font-bold">\${sc.title}</h3>
                            <p class="text-[10px] text-on-surface-variant">\${sc.partnerName}</p>
                        </div>
                    </div>
                    <p class="text-xs text-on-surface-variant leading-relaxed">\${sc.description}</p>
                    <div class="flex gap-1 text-[10px] font-bold text-primary mt-auto">
                        <span>ðŸŽ¯ Goal: \${sc.tasks.length} objectives</span>
                    </div>
                </div>
            `).join("");

            // Setup selection triggers
            const cards = container.querySelectorAll("[data-id]");
            cards.forEach(card => {
                card.addEventListener("click", () => {
                    const id = card.getAttribute("data-id");
                    const sc = ROLEPLAY_SCENARIOS.find(s => s.id === id);
                    if (sc) {
                        launchRoleplayScenario(sc);
                    }
                });
            });
        }

        async function launchRoleplayScenario(sc) {
            appState.activeScenario = sc;
            appState.roleplayTurn = 0;
            appState.roleplayHistory = [];
            appState.roleplayCompletedTasks = [];

            // Move to full roleplay conversation panel (dynamically replacing viewport)
            const viewport = document.getElementById("view-roleplay");
            if (!viewport) return;

            viewport.innerHTML = `
                <header class="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant">
                    <div class="flex justify-between items-center px-container-margin-mobile h-16 w-full max-w-7xl mx-auto">
                        <div class="flex items-center gap-3">
                            <button class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant/50 transition-colors" id="roleplay-back-to-selector">
                                <span class="material-symbols-outlined text-primary">arrow_back</span>
                            </button>
                            <div class="flex flex-col">
                                <span class="font-label-md text-label-md text-primary font-bold">\${sc.title}</span>
                                <span class="text-[10px] text-on-surface-variant uppercase">Partner: \${sc.partnerName}</span>
                            </div>
                        </div>
                    </div>
                </header>
                
                <main class="pt-24 pb-32 px-container-margin-mobile max-w-2xl mx-auto space-y-6">
                    <div class="bg-surface-container-low border border-outline-variant p-4 rounded-2xl">
                        <h4 class="font-bold text-xs uppercase text-primary mb-2">Objectives:</h4>
                        <ul class="text-xs space-y-2 text-on-surface-variant">
                            \${sc.tasks.map((t, idx) => `
                                <li class="flex items-center gap-2" id="roleplay-task-\text{\${idx}}">
                                    <span class="material-symbols-outlined text-sm text-outline">radio_button_unchecked</span>
                                    \${t}
                                </li>
                            `).join("")}
                        </ul>
                    </div>

                    <div class="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col min-h-[300px] justify-between">
                        <div class="flex-1 overflow-y-auto space-y-3 p-2 max-h-[220px]" id="roleplay-history-list">
                            <div class="flex justify-start">
                                <div class="bg-surface-container p-3 rounded-2xl text-xs max-w-[80%]">
                                    \${sc.initialMessage}
                                </div>
                            </div>
                        </div>
                        <div class="flex gap-2 border-t border-outline-variant pt-3 mt-3">
                            <input type="text" id="roleplay-text-input" class="flex-1 p-3 rounded-xl border border-outline-variant text-xs bg-white" placeholder="Speak or type reply...">
                            <button class="w-10 h-10 bg-primary text-on-primary rounded-xl flex items-center justify-center" id="roleplay-send-btn">
                                <span class="material-symbols-outlined text-sm">send</span>
                            </button>
                        </div>
                    </div>
                </main>
            `;

            // Back button trigger
            document.getElementById("roleplay-back-to-selector").addEventListener("click", () => {
                navigateTo("dashboard");
            });

            // Greet TTS
            speechService.speak(sc.initialMessage);

            const sendBtn = document.getElementById("roleplay-send-btn");
            const textInput = document.getElementById("roleplay-text-input");
            const historyBox = document.getElementById("roleplay-history-list");

            const handleRoleplaySubmit = async () => {
                const text = textInput.value.trim();
                if (!text) return;
                textInput.value = "";

                // Append user bubble
                historyBox.insertAdjacentHTML("beforeend", `
                    <div class="flex justify-end">
                        <div class="bg-primary-container text-on-primary p-3 rounded-2xl text-xs max-w-[80%]">
                            \${text}
                        </div>
                    </div>
                `);
                historyBox.scrollTop = historyBox.scrollHeight;

                appState.roleplayTurn++;

                // Call simulation scenario loop
                const result = await aiService.getResponse("ROLEPLAY", text, appState.userProfile, {
                    scenarioId: sc.id,
                    turn: appState.roleplayTurn,
                    completedTasks: appState.roleplayCompletedTasks
                });

                if (result.isEnd) {
                    // Show final report scorecard
                    historyBox.insertAdjacentHTML("beforeend", `
                        <div class="flex justify-start mt-2">
                            <div class="bg-surface-container p-4 rounded-2xl text-xs max-w-[90%] leading-relaxed border border-primary">
                                \${result.reply}
                                <div class="mt-3 font-semibold text-emerald-600">\${result.feedbackText.replace(/\n/g, "<br>")}</div>
                            </div>
                        </div>
                    `);
                    
                    // Award score XP
                    updateProfile({
                        xp: appState.userProfile.xp + 40,
                        coins: appState.userProfile.coins + 15
                    });
                } else {
                    // Append barista bubble
                    historyBox.insertAdjacentHTML("beforeend", `
                        <div class="flex justify-start mt-2">
                            <div class="bg-surface-container p-3 rounded-2xl text-xs max-w-[80%]">
                                \${result.reply}
                            </div>
                        </div>
                    `);
                    speechService.speak(result.reply);
                }

                historyBox.scrollTop = historyBox.scrollHeight;
            };

            sendBtn.addEventListener("click", handleRoleplaySubmit);
            textInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") handleRoleplaySubmit();
            });
        }

        // ----------------- VIEW 11: SPEAKING DRILLS (Shadowing accuracy rings) -----------------
        function setupDrillController() {
            const parent = document.getElementById("view-speaking_drill");
            if (!parent) return;

            // Load selector shadowing drills list
            const container = parent.querySelector(".space-y-4");
            if (!container) return;

            container.innerHTML = SHADOWING_DRILLS.map(dr => `
                <div class="glass-panel p-5 rounded-2xl border border-outline-variant hover:border-primary transition-all cursor-pointer" data-id="\${dr.id}">
                    <h3 class="font-label-md text-label-md text-on-surface font-bold mb-1">\${dr.title}</h3>
                    <p class="text-xs text-on-surface-variant leading-relaxed">\${dr.description}</p>
                </div>
            `).join("");

            const items = container.querySelectorAll("[data-id]");
            items.forEach(item => {
                item.addEventListener("click", () => {
                    const id = item.getAttribute("data-id");
                    const drill = SHADOWING_DRILLS.find(d => d.id === id);
                    if (drill) {
                        launchSpeakingDrillPanel(drill);
                    }
                });
            });
        }

        function launchSpeakingDrillPanel(dr) {
            appState.activeDrill = dr;
            appState.drillSentenceIndex = 0;

            const viewport = document.getElementById("view-speaking_drill");
            if (!viewport) return;

            const renderSentenceNode = () => {
                const senObj = dr.sentences[appState.drillSentenceIndex];
                
                viewport.innerHTML = `
                    <header class="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant">
                        <div class="flex justify-between items-center px-container-margin-mobile h-16 w-full max-w-7xl mx-auto">
                            <div class="flex items-center gap-3">
                                <button class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant/50 transition-colors" id="drill-back-to-selector">
                                    <span class="material-symbols-outlined text-primary">arrow_back</span>
                                </button>
                                <span class="font-label-md text-label-md text-primary font-bold">\${dr.title}</span>
                            </div>
                        </div>
                    </header>
                    
                    <main class="pt-24 pb-32 px-container-margin-mobile max-w-2xl mx-auto space-y-6">
                        <div class="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 flex flex-col items-center text-center gap-6">
                            <p class="text-xs font-bold uppercase tracking-wider text-primary">Sentence \${appState.drillSentenceIndex + 1} of \${dr.sentences.length}</p>
                            <h3 class="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-bold leading-tight" id="drill-target-text">"\${senObj.text}"</h3>
                            <p class="text-xs text-on-surface-variant italic">/\${senObj.phonetic}/</p>
                            
                            <div class="py-4">
                                <button class="w-20 h-20 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-lg active:scale-95" id="drill-mic-trigger-btn">
                                    <span class="material-symbols-outlined text-3xl">mic</span>
                                </button>
                                <p class="text-xs text-on-surface-variant mt-3" id="drill-mic-status-label">Tap microphone and speak</p>
                            </div>
                            
                            <button class="px-4 py-2 border border-outline rounded-full flex items-center gap-2 text-xs" onclick="speechService.speak('\text{\${senObj.text.replace(/'/g, "\\'")}}')">
                                <span class="material-symbols-outlined text-xs">volume_up</span> Hear pronunciation
                            </button>
                        </div>
                    </main>
                `;

                // Back button trigger
                document.getElementById("drill-back-to-selector").addEventListener("click", () => {
                    navigateTo("dashboard");
                });

                const mic = document.getElementById("drill-mic-trigger-btn");
                const status = document.getElementById("drill-mic-status-label");

                mic.addEventListener("click", () => {
                    if (speechService.isListening) {
                        speechService.stopListening();
                        mic.classList.remove("bg-red-500", "text-white");
                        status.textContent = "Listening paused.";
                    } else {
                        if (!speechService.Recognition) {
                            alert("Microphone recognition not supported in this browser. Click next!");
                            return;
                        }

                        mic.classList.add("bg-red-500", "text-white");
                        status.textContent = "Recording... speak clearly now!";

                        speechService.startListening(
                            null,
                            async () => {
                                mic.classList.remove("bg-red-500", "text-white");
                                
                                const result = await aiService.getResponse("DRILL", senObj.text, appState.userProfile, {
                                    targetText: senObj.text
                                });

                                status.textContent = result.text;
                                if (result.status === "correct") {
                                    status.className = "text-xs font-bold text-emerald-500 mt-3";
                                    
                                    // Confetti trigger
                                    if (window.confetti) window.confetti({ particleCount: 30 });
                                    
                                    // Go next sentence after delay
                                    setTimeout(() => {
                                        if (appState.drillSentenceIndex < dr.sentences.length - 1) {
                                            appState.drillSentenceIndex++;
                                            renderSentenceNode();
                                        } else {
                                            alert("shadowing drill set completed! +30 XP");
                                            updateProfile({
                                                xp: appState.userProfile.xp + 30,
                                                coins: appState.userProfile.coins + 5
                                            });
                                            navigateTo("dashboard");
                                        }
                                    }, 1800);
                                } else {
                                    status.className = "text-xs font-bold text-amber-500 mt-3";
                                }
                            },
                            (err) => {
                                mic.classList.remove("bg-red-500", "text-white");
                                status.textContent = `Mic error: \${err}`;
                            }
                        );
                    }
                });
            };

            renderSentenceNode();
        }

        // ----------------- VIEW 12: READ ALOUD PRACTICE -----------------
        function setupReadAloudController() {
            const parent = document.getElementById("view-read_aloud");
            if (!parent) return;

            const textBlock = parent.querySelector("main p.leading-relaxed");
            if (textBlock) {
                textBlock.textContent = appState.activePassage.text;
            }

            const title = parent.querySelector("main h3.font-headline-md");
            if (title) {
                title.textContent = appState.activePassage.title;
            }
        }

        function setupReadAloudEvents() {
            const parent = document.getElementById("view-read_aloud");
            if (!parent) return;

            const micBtn = parent.querySelector("main button.w-20.h-20");
            const status = parent.querySelector("main p.text-on-surface-variant");
            const closeBtn = parent.querySelector("header button");

            if (closeBtn) {
                closeBtn.addEventListener("click", () => {
                    navigateTo("dashboard");
                });
            }

            // Selector filters for Passage levels (Beginner, Intermediate)
            const filterButtons = parent.querySelectorAll("header .flex.gap-2 button");
            if (filterButtons.length >= 2) {
                filterButtons[0].addEventListener("click", () => {
                    filterButtons[0].classList.add("bg-primary", "text-on-primary");
                    filterButtons[1].classList.remove("bg-primary", "text-on-primary");
                    appState.activePassage = READ_ALOUD_PASSAGES[0];
                    setupReadAloudController();
                });
                filterButtons[1].addEventListener("click", () => {
                    filterButtons[1].classList.add("bg-primary", "text-on-primary");
                    filterButtons[0].classList.remove("bg-primary", "text-on-primary");
                    appState.activePassage = READ_ALOUD_PASSAGES[1];
                    setupReadAloudController();
                });
            }

            // Mic recording event
            if (micBtn) {
                micBtn.addEventListener("click", () => {
                    if (appState.readAloudRecording) {
                        speechService.stopListening();
                        micBtn.classList.remove("bg-red-500", "text-white");
                        appState.readAloudRecording = false;
                        if (status) status.textContent = "Recording stopped.";
                    } else {
                        if (!speechService.Recognition) {
                            alert("Microphone recognition not supported in this browser. Please type below.");
                            return;
                        }

                        micBtn.classList.add("bg-red-500", "text-white");
                        appState.readAloudRecording = true;
                        if (status) status.textContent = "Recording in progress... read passage aloud now.";

                        speechService.startListening(
                            null,
                            async () => {
                                micBtn.classList.remove("bg-red-500", "text-white");
                                appState.readAloudRecording = false;
                                
                                const result = await aiService.getResponse("READ_ALOUD", appState.activePassage.text, appState.userProfile, {
                                    passageText: appState.activePassage.text
                                });

                                if (status) {
                                    status.innerHTML = `
                                        <div class="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 rounded-2xl text-left border border-emerald-200 mt-4 leading-relaxed">
                                            <h4 class="font-bold text-xs uppercase">ðŸ“Š Speaking Analysis:</h4>
                                            <p class="text-xs mt-1">Accuracy: \${result.scores.accuracy}% | Fluency: \${result.scores.fluency}%</p>
                                            <p class="text-xs mt-1 font-semibold">\${result.well_done}</p>
                                            <p class="text-[10px] text-on-surface-variant mt-2">Rewards: +35 XP / +5 Coins</p>
                                        </div>
                                    `;
                                    
                                    // Confetti trigger
                                    if (window.confetti) window.confetti({ particleCount: 50 });

                                    // Add rewards to profile
                                    updateProfile({
                                        xp: appState.userProfile.xp + 35,
                                        coins: appState.userProfile.coins + 5
                                    });
                                }
                            },
                            (err) => {
                                micBtn.classList.remove("bg-red-500", "text-white");
                                appState.readAloudRecording = false;
                                if (status) status.textContent = `Error recording speech: \${err}`;
                            }
                        );
                    }
                });
            }
        }

        // ----------------- VIEW 13: GRAMMAR CORRECTOR -----------------
        function setupGrammarController() {
            // Reset fields
            const input = document.getElementById("grammar-text-input");
            const resultBox = document.getElementById("grammar-result-box");
            if (input) input.value = "";
            if (resultBox) {
                resultBox.classList.add("hidden");
                resultBox.innerHTML = "";
            }
        }

        function setupGrammarEvents() {
            const parent = document.getElementById("view-grammar");
            if (!parent) return;

            const closeBtn = parent.querySelector("header button");
            const checkBtn = parent.querySelector("main button.bg-primary");
            const input = document.getElementById("grammar-text-input");
            const resultBox = document.getElementById("grammar-result-box");

            if (closeBtn) {
                closeBtn.addEventListener("click", () => {
                    navigateTo("dashboard");
                });
            }

            if (checkBtn && input && resultBox) {
                checkBtn.addEventListener("click", async () => {
                    const text = input.value.trim();
                    if (!text) return;

                    checkBtn.disabled = true;
                    checkBtn.textContent = "Analyzing sentence...";

                    try {
                        const reply = await aiService.getResponse("GRAMMAR", text, appState.userProfile);
                        
                        resultBox.classList.remove("hidden");
                        
                        // Parse formatting triggers for emojis/rules
                        const formatted = reply.replace(/\n/g, "<br>");
                        resultBox.innerHTML = `
                            <div class="p-5 bg-surface-container rounded-2xl text-xs leading-relaxed space-y-2 border border-primary/20">
                                <h4 class="font-bold text-primary text-sm uppercase">Grammar Correction Report:</h4>
                                <div class="mt-2">\${formatted}</div>
                            </div>
                        `;

                    } catch(e) {
                        resultBox.innerHTML = `<div class="text-red-500 text-xs">Failed checking grammar. Try typing text again.</div>`;
                    }

                    checkBtn.disabled = false;
                    checkBtn.textContent = "Check Grammar";
                });
            }
        }

        // ----------------- VIEW 14: VOCABULARY BUILDER -----------------
        function setupVocabularyController() {
            const parent = document.getElementById("view-vocabulary");
            if (!parent) return;

            // Load search bank results from static translations
            const container = parent.querySelector(".space-y-3");
            if (!container) return;

            const words = Object.keys(NATIVE_TRANSLATIONS);
            
            const filterWords = words.filter(w => w.toLowerCase().includes(appState.vocabSearchText.toLowerCase()));

            container.innerHTML = filterWords.map(w => {
                const details = NATIVE_TRANSLATIONS[w];
                const translation = details[appState.userProfile.nativeLanguage.toLowerCase()] || details.spanish || "";
                
                return `
                    <div class="p-4 bg-surface-container-low border border-outline-variant rounded-xl flex items-center justify-between hover:border-primary transition-colors cursor-pointer" data-word="\${w}">
                        <div>
                            <h4 class="font-label-md text-label-md text-on-surface font-bold capitalize">\${w}</h4>
                            <p class="text-[10px] text-primary italic">\${appState.userProfile.nativeLanguage}: \${translation}</p>
                        </div>
                        <button class="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center" onclick="speechService.speak('\${w}')">
                            <span class="material-symbols-outlined text-sm">volume_up</span>
                        </button>
                    </div>
                `;
            }).join("");

            // Setup search binders
            const cards = container.querySelectorAll("[data-word]");
            cards.forEach(card => {
                card.addEventListener("click", () => {
                    const w = card.getAttribute("data-word");
                    displayVocabFlashcard(w);
                });
            });
        }

        async function displayVocabFlashcard(w) {
            // Renders slide-up vocabulary detail card using Simulation dictionary
            const parent = document.getElementById("view-vocabulary");
            if (!parent) return;

            const flashcard = await aiService.getResponse("VOCABULARY", "", appState.userProfile, {
                word: w
            });

            // Create simple popup modal details
            const modalHtml = `
                <div class="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-container-margin-mobile" id="vocab-modal">
                    <div class="bg-surface-container-lowest border border-outline-variant w-full max-w-sm rounded-[32px] p-6 space-y-4">
                        <div class="flex justify-between items-start">
                            <div>
                                <h3 class="font-headline-md text-headline-md text-on-surface capitalize">\${flashcard.word}</h3>
                                <p class="text-xs text-on-surface-variant italic">/\${flashcard.phonetic}/ | \${flashcard.pos}</p>
                            </div>
                            <button class="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center" id="vocab-modal-close">
                                <span class="material-symbols-outlined text-sm">close</span>
                            </button>
                        </div>
                        
                        <div class="space-y-2 text-xs leading-relaxed text-on-surface-variant">
                            <p><strong class="text-on-surface">Definition:</strong> \${flashcard.definition}</p>
                            <p><strong class="text-on-surface">Example:</strong> "\${flashcard.example}"</p>
                            <p class="text-[10px] text-amber-500 font-semibold">\${flashcard.native_translation}</p>
                            <div class="p-3 bg-primary/5 rounded-xl border border-primary/10 mt-3 text-[10px]">
                                ðŸ’¡ \${flashcard.memory_tip}
                            </div>
                        </div>

                        <div class="flex gap-2 pt-2">
                            <button class="flex-1 py-3 bg-primary text-on-primary rounded-full text-xs font-bold" id="vocab-modal-master-btn">
                                Mark Mastered (+10 Coins)
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML("beforeend", modalHtml);

            // Binders
            document.getElementById("vocab-modal-close").addEventListener("click", () => {
                document.getElementById("vocab-modal").remove();
            });

            document.getElementById("vocab-modal-master-btn").addEventListener("click", () => {
                updateProfile({
                    coins: appState.userProfile.coins + 10,
                    xp: appState.userProfile.xp + 20
                });
                
                if (window.confetti) window.confetti({ particleCount: 20 });
                document.getElementById("vocab-modal").remove();
                setupVocabularyController(); // refresh glossary
            });
        }

        function setupVocabularyEvents() {
            const parent = document.getElementById("view-vocabulary");
            if (!parent) return;

            const closeBtn = parent.querySelector("header button");
            const searchInput = parent.querySelector("main input");

            if (closeBtn) {
                closeBtn.addEventListener("click", () => {
                    navigateTo("dashboard");
                });
            }

            if (searchInput) {
                searchInput.addEventListener("input", () => {
                    appState.vocabSearchText = searchInput.value;
                    setupVocabularyController();
                });
            }
        }

        // ----------------- VIEW 15: PROGRESS ANALYTICS -----------------
        function setupProgressController() {
            syncStats();
            
            // Render XP podium ranks or trophy cabinet items
            const cabinet = document.getElementById("progress-trophy-cabinet");
            if (cabinet) {
                const level = Math.floor(appState.userProfile.xp / 500) + 1;
                const badges = [
                    { id: "streak_star", title: "Streak Star", desc: "Keep 2 day streak", active: appState.userProfile.streak >= 2 },
                    { id: "speech_champ", title: "Speech Champion", desc: "Gain 300+ XP", active: appState.userProfile.xp >= 300 },
                    { id: "word_master", title: "Word Master", desc: "Reach Level 2", active: level >= 2 }
                ];

                cabinet.innerHTML = badges.map(b => `
                    <div class="flex flex-col items-center text-center p-3 border rounded-xl \${b.active ? 'bg-surface-container-lowest border-primary/20' : 'bg-surface-container/50 border-outline-variant opacity-50'}">
                        <span class="material-symbols-outlined text-3xl \${b.active ? 'text-amber-500' : 'text-outline'}">emoji_events</span>
                        <h4 class="text-xs font-bold mt-2 text-on-surface">\${b.title}</h4>
                        <p class="text-[9px] text-on-surface-variant mt-1">\${b.desc}</p>
                    </div>
                `).join("");
            }
        }

        function setupProgressEvents() {
            const parent = document.getElementById("view-progress");
            if (!parent) return;

            const closeBtn = parent.querySelector("header button");
            if (closeBtn) {
                closeBtn.addEventListener("click", () => {
                    navigateTo("dashboard");
                });
            }

            // Bottom Navigation clicks
            const navs = parent.querySelectorAll("nav a");
            if (navs.length >= 5) {
                navs[0].addEventListener("click", (e) => { e.preventDefault(); navigateTo("dashboard"); });
                navs[1].addEventListener("click", (e) => { e.preventDefault(); navigateTo("lesson"); });
                navs[2].addEventListener("click", (e) => { e.preventDefault(); navigateTo("roleplay"); });
                navs[3].addEventListener("click", (e) => { e.preventDefault(); navigateTo("progress"); });
                navs[4].addEventListener("click", (e) => { e.preventDefault(); navigateTo("user_profile"); });
            }
            
            // View Leaderboard link trigger
            const leaderboardLink = parent.querySelector("a[href='#']");
            if (leaderboardLink) {
                leaderboardLink.addEventListener("click", (e) => {
                    e.preventDefault();
                    navigateTo("leaderboard");
                });
            }
        }

        // ----------------- VIEW 16: LEADERBOARD podiUM -----------------
        function setupLeaderboardController() {
            // Show mocked global scoreboard rankings
            const parent = document.getElementById("view-leaderboard");
            if (!parent) return;

            const list = parent.querySelector("main .space-y-3");
            if (!list) return;

            const mockRankings = [
                { rank: 1, name: "Maria S.", xp: 1450, avatar: "ðŸ‘©â€ðŸ¦°" },
                { rank: 2, name: "David K.", xp: 1220, avatar: "ðŸ§‘" },
                { rank: 3, name: "Yuki T.", xp: 980, avatar: "ðŸ‘©" },
                { rank: 4, name: appState.userProfile.name, xp: appState.userProfile.xp, avatar: "â­" },
                { rank: 5, name: "Hans M.", xp: 85, avatar: "ðŸ§”" }
            ];

            // Sort rankings
            mockRankings.sort((a, b) => b.xp - a.xp);

            list.innerHTML = mockRankings.map((user, idx) => {
                const rankColors = ["text-amber-500 font-black", "text-slate-400 font-bold", "text-amber-700 font-semibold", "text-on-surface-variant"];
                const rankText = idx < 3 ? `ðŸ† \${idx+1}` : `\${idx+1}`;
                const isUser = user.name === appState.userProfile.name;
                
                return `
                    <div class="flex items-center justify-between p-4 rounded-2xl border \${isUser ? 'border-primary bg-primary/5' : 'border-outline-variant bg-surface-container-low'}">
                        <div class="flex items-center gap-3">
                            <span class="text-xs \${rankColors[idx] || rankColors[3]} w-6">\${rankText}</span>
                            <div class="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-sm">\text{\${user.avatar}}</div>
                            <span class="text-xs font-bold text-on-surface">\${user.name}</span>
                        </div>
                        <span class="text-xs font-bold text-primary">\${user.xp} XP</span>
                    </div>
                `;
            }).join("");
        }

        function setupLeaderboardEvents() {
            const parent = document.getElementById("view-leaderboard");
            if (!parent) return;

            const backBtn = parent.querySelector("header button");
            if (backBtn) {
                backBtn.addEventListener("click", () => {
                    navigateTo("progress");
                });
            }
        }

        // ----------------- VIEW 17: USER SETTINGS PROFILE -----------------
        function setupUserProfileController() {
            syncStats();
            
            // Sync settings inputs
            const nameInput = document.getElementById("profile-settings-nameInput");
            if (nameInput) nameInput.value = appState.userProfile.name;
            const langSelect = document.getElementById("profile-settings-langSelect");
            if (langSelect) langSelect.value = appState.userProfile.nativeLanguage;
            const levelSelect = document.getElementById("profile-settings-levelSelect");
            if (levelSelect) levelSelect.value = appState.userProfile.englishLevel;
            const apiKeyInput = document.getElementById("profile-settings-apiKeyInput");
            if (apiKeyInput) apiKeyInput.value = appState.userProfile.apiKey || "";
        }

        function setupUserProfileEvents() {
            const parent = document.getElementById("view-user_profile");
            if (!parent) return;

            const saveBtn = document.getElementById("profile-settings-saveBtn");
            const resetBtn = document.getElementById("profile-settings-resetBtn");
            const premiumBtn = document.getElementById("profile-settings-goPremiumBtn");
            
            // Theme Dark Mode toggle binds
            const themeToggle = document.getElementById("user_profile-themeToggle");
            if (themeToggle) {
                themeToggle.addEventListener("click", () => {
                    const html = document.documentElement;
                    if (html.classList.contains("dark")) {
                        html.classList.remove("dark");
                        html.classList.add("light");
                    } else {
                        html.classList.remove("dark");
                        html.classList.add("light"); // tailwind mockup default class
                        html.classList.add("dark");
                    }
                });
            }

            if (saveBtn) {
                saveBtn.addEventListener("click", () => {
                    const name = document.getElementById("profile-settings-nameInput").value.trim();
                    const lang = document.getElementById("profile-settings-langSelect").value;
                    const level = document.getElementById("profile-settings-levelSelect").value;
                    const apiKey = document.getElementById("profile-settings-apiKeyInput").value.trim();

                    updateProfile({
                        name: name || "Learner",
                        nativeLanguage: lang,
                        englishLevel: level,
                        apiKey: apiKey
                    });

                    alert("Profile settings saved successfully!");
                    navigateTo("dashboard");
                });
            }

            if (resetBtn) {
                resetBtn.addEventListener("click", () => {
                    if (confirm("Reset all streak, XP, and lesson data?")) {
                        localStorage.removeItem("aria_user_profile_premium");
                        localStorage.removeItem("aria_onboarded_premium");
                        location.reload();
                    }
                });
            }

            if (premiumBtn) {
                premiumBtn.addEventListener("click", () => {
                    navigateTo("premium");
                });
            }

            // Bottom Navigation clicks
            const navs = parent.querySelectorAll("nav a");
            if (navs.length >= 5) {
                navs[0].addEventListener("click", (e) => { e.preventDefault(); navigateTo("dashboard"); });
                navs[1].addEventListener("click", (e) => { e.preventDefault(); navigateTo("lesson"); });
                navs[2].addEventListener("click", (e) => { e.preventDefault(); navigateTo("roleplay"); });
                navs[3].addEventListener("click", (e) => { e.preventDefault(); navigateTo("progress"); });
                navs[4].addEventListener("click", (e) => { e.preventDefault(); navigateTo("user_profile"); });
            }
        }

        // ----------------- VIEW 18: PREMIUM SaaS PAYWALL -----------------
        function setupPremiumController() {
            // Sync pricing toggles or details if needed
        }

        function setupPremiumEvents() {
            const parent = document.getElementById("view-premium");
            if (!parent) return;

            const closeBtn = parent.querySelector("header button");
            const annualCardBtn = parent.querySelector("main button.bg-primary");
            
            if (closeBtn) {
                closeBtn.addEventListener("click", () => {
                    navigateTo("user_profile");
                });
            }

            if (annualCardBtn) {
                annualCardBtn.addEventListener("click", () => {
                    updateProfile({
                        isPremium: true
                    });
                    
                    if (window.confetti) {
                        window.confetti({ particleCount: 150, spread: 80 });
                    }
                    
                    alert("Congratulations! You are now a PRO Subscriber of ARIA English.");
                    navigateTo("dashboard");
                });
            }
        }

        // ----------------- APP INITIALIZER -----------------
        window.addEventListener("DOMContentLoaded", () => {
            // Load user data
            loadUserProfile();
            
            // Set up all static view-independent UI event binds
            setupSplashEvents();
            setupWelcomeEvents();
            setupLanguageEvents();
            setupLevelEvents();
            setupGoalEvents();
            setupProfileEvents();
            setupDashboardEvents();
            setupVoiceChatEvents();
            setupLessonEvents();
            setupReadAloudEvents();
            setupGrammarEvents();
            setupVocabularyEvents();
            setupProgressEvents();
            setupLeaderboardEvents();
            setupUserProfileEvents();
            setupPremiumEvents();

            // Check if onboarded already
            const onboarded = localStorage.getItem("aria_onboarded_premium") === "true";
            if (onboarded) {
                navigateTo("dashboard");
            } else {
                navigateTo("splash");
            }

            if (window.lucide) {
                window.lucide.createIcons();
            }
        });
    </script>
</body>
</html>
'@

# 4. Save to index.html after replacing placeholders with variables
$finalHtml = $htmlTemplate.Replace("__ALL_STYLES__", $allStyles).Replace("__ALL_VIEWS_HTML__", $allViewsHtml)
$finalHtml | Out-File -FilePath $outputPath -Encoding utf8
Write-Output "Successfully compiled ARIA English to $outputPath!"

