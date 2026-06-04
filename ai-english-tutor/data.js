// data.js — Curricular Lessons, Roleplays, Drills, Passages & Native Translations

export const LESSON_DATA = {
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
                        { word: "Greet", pos: "verb", phonetic: "greet", definition: "To welcome someone with words or actions", example: "It is polite to greet people with a smile.", native: { hindi: "अभिवादन करना", tamil: "வரவேற்பது", telugu: "అభినందించడం", spanish: "saludar" } },
                        { word: "Introduction", pos: "noun", phonetic: "in-truh-DUK-shun", definition: "The act of presenting someone or yourself for the first time", example: "Let's start the meeting with a brief introduction.", native: { hindi: "परिचय", tamil: "அறிமுகம்", telugu: "పరిచయం", spanish: "presentación" } },
                        { word: "Hobby", pos: "noun", phonetic: "HOB-ee", definition: "An activity done regularly in one's leisure time for pleasure", example: "Gardening is my favorite hobby.", native: { hindi: "शौक", tamil: "பொழுதுபோக்கு", telugu: "వ్యాపకం", spanish: "pasatiempo" } },
                        { word: "Pleasure", pos: "noun", phonetic: "PLEH-zhur", definition: "A feeling of happy satisfaction and enjoyment", example: "It is a pleasure to meet you today.", native: { hindi: "प्रसन्नता", tamil: "மகிழ்ச்சி", telugu: "సంతోషం", spanish: "placer" } },
                        { word: "Acquaintance", pos: "noun", phonetic: "uh-KWAYN-tunss", definition: "A person one knows slightly, but who is not a close friend", example: "She is a business acquaintance of mine.", native: { hindi: "परिचित", tamil: "அறிமுகம் உள்ளவர்", telugu: "పరిచయస్తుడు", spanish: "conocido" } }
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
            unit: 4,
            unitTitle: "Food and Ordering Meals",
            lesson: 1,
            lessonTitle: "At a Restaurant",
            xp: 50,
            stages: {
                warmup: {
                    title: "Warm-up Question",
                    instructions: "Think about your answer:",
                    question: "What is your favorite meal to order when you eat out?"
                },
                introduction: {
                    title: "Concept Introduction",
                    explanation: "When ordering food, we often use polite modal verbs like 'would like' or 'can I have'. Avoid saying 'I want' as it can sound impolite. Use 'May I have the menu?', 'I would like to order...', or 'Could I get the bill, please?'.",
                    examples: [
                        "Could I please get a glass of water?",
                        "I would like to order the grilled salmon with veggies."
                    ]
                },
                vocabulary: {
                    title: "Vocabulary Boost",
                    words: [
                        { word: "Appetizer", pos: "noun", phonetic: "AP-ih-ty-zur", definition: "A small dish of food served before the main course", example: "We ordered garlic bread as an appetizer.", native: { hindi: "क्षुधावर्धक", tamil: "தொடக்க உணவு", telugu: "అల్పాహారం", spanish: "aperitivo" } },
                        { word: "Beverage", pos: "noun", phonetic: "BEV-rij", definition: "A drink of any type, especially other than water", example: "The waiter asked if we wanted any beverages.", native: { hindi: "पेय पदार्थ", tamil: "பானம்", telugu: "పానీయం", spanish: "bebida" } },
                        { word: "Bill", pos: "noun", phonetic: "bil", definition: "A printed statement of the money owed for goods or services", example: "Excuse me, could we get the bill, please?", native: { hindi: "बिल", tamil: "ரசீது / பில்", telugu: "బిల్లు", spanish: "cuenta" } },
                        { word: "Recommend", pos: "verb", phonetic: "reh-kuh-MEND", definition: "To advise or suggest something as a good choice", example: "What dish do you recommend?", native: { hindi: "सिफ़ारिश करना", tamil: "பரிந்துரைக்க", telugu: "సిఫార్సు", spanish: "recomendar" } },
                        { word: "Delicious", pos: "adjective", phonetic: "dih-LISH-us", definition: "Highly pleasing to the senses, especially taste", example: "The chocolate lava cake was delicious.", native: { hindi: "स्वादिष्ट", tamil: "சுவையான", telugu: "రుచికరమైన", spanish: "delicioso" } }
                    ]
                },
                drill: {
                    title: "Speaking Drill",
                    sentences: [
                        "Could I please see the menu?",
                        "I would like to order a chicken sandwich.",
                        "What do you recommend for dessert?",
                        "Excuse me, could we get the bill?",
                        "The food was absolutely delicious, thank you."
                    ]
                },
                conversation: {
                    title: "Mini Conversation",
                    prompts: [
                        "Hello, I will be your server today. Are you ready to order, or do you need a few more minutes with the menu?"
                    ]
                },
                wrapup: {
                    title: "Lesson Wrap-up",
                    summary: "You practiced polite ways to order meals, ask for the bill, and express food preferences.",
                    score: 92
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
                        { word: "Memorable", pos: "adjective", phonetic: "MEM-ruh-bul", definition: "Worth remembering or easily remembered", example: "Our trip to Tokyo was a memorable experience.", native: { hindi: "यादगार", tamil: "மறக்க முடியாத", telugu: "గుర్తుండిపోయే", spanish: "memorable" } },
                        { word: "Irregular", pos: "adjective", phonetic: "ih-REG-yuh-lur", definition: "Not following a standard pattern or rules", example: "'Went' is an irregular past tense form.", native: { hindi: "अनियमित", tamil: "முறையற்ற", telugu: "క్రమరహిత", spanish: "irregular" } },
                        { word: "Experience", pos: "noun", phonetic: "ek-SPEER-ee-unss", definition: "Practical contact with and observation of facts or events", example: "It was a wonderful learning experience.", native: { hindi: "अनुभव", tamil: "அனுபவம்", telugu: "అనుభవం", spanish: "experiencia" } },
                        { word: "Journey", pos: "noun", phonetic: "JUR-nee", definition: "An act of traveling from one place to another", example: "Have a safe journey to London!", native: { hindi: "यात्रा", tamil: "பயணம்", telugu: "ప్రయాణం", spanish: "viaje" } },
                        { word: "Recall", pos: "verb", phonetic: "ree-KOL", definition: "To bring back into one's mind; remember", example: "I cannot recall where I left my keys.", native: { hindi: "याद करना", tamil: "நினைவுகூருங்கள்", telugu: "జ్ఞప్తికి తెచ్చుకొను", spanish: "recordar" } }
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
                        { word: "Eloquent", pos: "adjective", phonetic: "EL-oh-kwent", definition: "Fluent or persuasive in speaking or writing", example: "She gave an eloquent speech at the conference.", native: { hindi: "सुवक्ता", tamil: "சொல்லாற்றல் மிக்க", telugu: "వక్తృత్వ", spanish: "elocuente" } },
                        { word: "Idiomatic", pos: "adjective", phonetic: "id-ee-uh-MAT-ik", definition: "Using expressions natural to a native speaker", example: "He has acquired a very idiomatic command of English.", native: { hindi: "मुहावरेदार", tamil: "மரபுத்தொடர் சார்ந்த", telugu: "జాతీయమైన", spanish: "idiomático" } },
                        { word: "Spill the beans", pos: "idiom", phonetic: "spil-the-beenz", definition: "To reveal secret information, usually unintentionally", example: "Who spilled the beans about the project launch?", native: { hindi: "भेद खोलना", tamil: "ரகசியத்தை வெளிப்படுத்துவது", telugu: "రహస్యం బయటపెట్టడం", spanish: "revelar el secreto" } },
                        { word: "Bite the bullet", pos: "idiom", phonetic: "byt-the-BUL-it", definition: "To face a tough situation with courage and get it over with", example: "I decided to bite the bullet and resign.", native: { hindi: "मुसीबत का डटकर सामना करना", tamil: "துணிச்சலுடன் எதிர்கொள்வது", telugu: "బాధను భరించడం", spanish: "hacer de tripas corazón" } },
                        { word: "Break a leg", pos: "idiom", phonetic: "brayk-a-leg", definition: "A theatrical way to wish someone good luck before a performance", example: "Go out there and break a leg tonight!", native: { hindi: "शुभकामनाएं", tamil: "நல்வாழ்த்துக்கள்", telugu: "శుభాకాంక్షలు", spanish: "buena suerte" } }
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

export const ROLEPLAY_SCENARIOS = [
    {
        id: "coffee_shop",
        title: "At a Coffee Shop",
        partnerName: "Emma (Barista)",
        avatarLetter: "☕",
        description: "Practice ordering coffee, specifying preferences, and settling the bill in a typical café setting.",
        characterDescription: "You are Emma, a friendly and slightly busy barista at 'The Daily Grind' coffee shop. You are helpful but expect standard café requests.",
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
        avatarLetter: "💼",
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
        avatarLetter: "🩺",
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
        avatarLetter: "🛂",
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

export const SHADOWING_DRILLS = [
    {
        id: "th_sounds",
        title: "TH Sounds (Voiced & Voiceless)",
        description: "Practice the difference between voiced 'th' (/ð/ like 'this') and voiceless 'th' (/θ/ like 'think').",
        weakIndicator: "th sounds",
        sentences: [
            { text: "I think that this weather is far too cold.", phonetic: "I think that this WEH-ther is far too cold." },
            { text: "They gathered their clothes on Thursday morning.", phonetic: "They GA-therd their clothes on THURZ-day mor-ning." },
            { text: "The path through the forest is rather smooth.", phonetic: "The path throo the FO-rest is RA-ther smooth." },
            { text: "Thirty three feathers were floating in the river.", phonetic: "THUR-tee three FEH-therz were FLO-ting in the RI-ver." }
        ]
    },
    {
        id: "r_vs_l",
        title: "R vs L Sounds",
        description: "Master liquid consonants 'r' and 'l', focusing on tongue placement and lip shaping.",
        weakIndicator: "r vs l",
        sentences: [
            { text: "The red light on the left riverbank began to flicker.", phonetic: "The red lyt on the left RI-ver-bank be-gan to FLI-ker." },
            { text: "Please lock the right drawer of the desk.", phonetic: "Pleez lok the ryt dror of the desk." },
            { text: "Larry wrote a long letter about his travel routes.", phonetic: "LA-ree rote a long LE-ter a-bowt his TRA-vel roots." },
            { text: "A glass of fresh green grass juice is very raw.", phonetic: "A glass of fresh green grass jooss is VE-ree raw." }
        ]
    },
    {
        id: "connected_speech",
        title: "Connected Speech & Reductions",
        description: "Practice smoothing out your sentences using standard reductions like 'gonna', 'wanna', 'kinda', and 'hafta'.",
        weakIndicator: "filler words",
        sentences: [
            { text: "I am going to check out what we have to do.", phonetic: "I'm gonna check out watcha hafta do." },
            { text: "Do you want to go grab a bite to eat?", phonetic: "D'ya wanna go grab a byt t' eat?" },
            { text: "It is kind of late, so I have to go now.", phonetic: "It's kinda late, so I hafta go now." },
            { text: "What are you going to do about the issue?", phonetic: "Whatcha gonna do 'bout the ish-oo?" }
        ]
    }
];

export const READ_ALOUD_PASSAGES = [
    {
        id: "passage_beginner",
        level: "Beginner",
        title: "The Importance of Sleep",
        text: "Sleep is very important for our health. When we sleep, our body rests and heals. Most people need about eight hours of sleep every night. If we do not sleep enough, we feel tired and cannot focus on our work. Going to bed at the same time helps us sleep better."
    },
    {
        id: "passage_intermediate",
        level: "Intermediate",
        title: "The Rise of Remote Work",
        text: "In recent years, remote work has become incredibly popular across the globe. Thanks to modern communication technology, millions of employees can now perform their duties from the comfort of their homes. While this arrangement offers flexible schedules and eliminates long commutes, it also requires high self-discipline to separate personal life from professional responsibilities."
    },
    {
        id: "passage_advanced",
        level: "Advanced",
        title: "Bioluminescence in Nature",
        text: "Bioluminescence is the remarkable chemical process by which living organisms produce and emit light. This phenomenon is predominantly observed in marine creatures, ranging from microscopic plankton to deep-sea anglerfish. Organisms employ bioluminescence for various ecological functions, including attracting prey, deterring potential predators, and communicating with mates in the abyssal darkness."
    }
];

export const NATIVE_TRANSLATIONS = {
    "greet": {
        tamil: "வரவேற்பது", hindi: "अभिवादन करना", telugu: "అభినందించడం", spanish: "saludar", french: "saluer"
    },
    "introduction": {
        tamil: "அறிமுகம்", hindi: "परिचय", telugu: "పరిచయం", spanish: "presentación", french: "présentation"
    },
    "hobby": {
        tamil: "பொழுதுபோக்கு", hindi: "शौक", telugu: "వ్యాపకం", spanish: "pasatiempo", french: "loisir"
    },
    "pleasure": {
        tamil: "மகிழ்ச்சி / இன்பம்", hindi: "प्रसन्नता / खुशी", telugu: "సంతోషం", spanish: "placer", french: "plaisir"
    },
    "acquaintance": {
        tamil: "அறிமுகம் உள்ளவர்", hindi: "परिचित", telugu: "పరిచయస్తుడు", spanish: "conocido", french: "connaissance"
    },
    "appetizer": {
        tamil: "தொடக்க உணவு", hindi: "क्षुधावर्धक", telugu: "అల్పాహారం", spanish: "aperitivo", french: "hors-d'œuvre"
    },
    "beverage": {
        tamil: "பானம்", hindi: "पेय पदार्थ", telugu: "పానీయం", spanish: "bebida", french: "boisson"
    },
    "bill": {
        tamil: "ரசீது / பில்", hindi: "बिल", telugu: "బిల్లు", spanish: "cuenta", french: "addition"
    },
    "recommend": {
        tamil: "பரிந்துரைக்க", hindi: "सिफ़ारिश करना", telugu: "సిఫార్సు చేయు", spanish: "recomendar", french: "recommander"
    },
    "delicious": {
        tamil: "சுவையான", hindi: "स्वादिष्ट", telugu: "రుచికरమైన", spanish: "delicioso", french: "délicieux"
    },
    "memorable": {
        tamil: "மறக்க முடியாத", hindi: "यादगार", telugu: "గుర్तुండిపోయే", spanish: "memorable", french: "mémorable"
    },
    "irregular": {
        tamil: "முறையற்ற", hindi: "अनियमित", telugu: "క్రమరహిత", spanish: "irregular", french: "irrégulier"
    },
    "experience": {
        tamil: "அனுபவம்", hindi: "अनुभव", telugu: "అనుభవం", spanish: "experiencia", french: "expérience"
    },
    "journey": {
        tamil: "பயணம்", hindi: "यात्रा", telugu: "ప్రయాణం", spanish: "viaje", french: "voyage"
    },
    "recall": {
        tamil: "நினைவுகூருங்கள்", hindi: "याद करना", telugu: "జ్ఞప్తికి తెచ్చుకొను", spanish: "recordar", french: "se rappeler"
    },
    "eloquent": {
        tamil: "சொல்லாற்றல் மிக்க", hindi: "सुवक्ता", telugu: "వక్తృత్వ", spanish: "elocuente", french: "éloquent"
    },
    "idiomatic": {
        tamil: "மரபுத்தொடர் சார்ந்த", hindi: "मुहावरेदार", telugu: "జాతీయమైన", spanish: "idiomático", french: "idiomatique"
    },
    "spill the beans": {
        tamil: "ரகசியத்தை வெளிப்படுத்துவது", hindi: "भेद खोलना", telugu: "రహస్யம் బయటపెట్టడం", spanish: "revelar el secreto", french: "vendre la mèche"
    },
    "bite the bullet": {
        tamil: "துணிச்சலுடன் எதிர்கொள்வது", hindi: "मुसीबत का सामना करना", telugu: "బాధను భరించడం", spanish: "hacer de tripas corazón", french: "sangler le ceinturon"
    },
    "break a leg": {
        tamil: "நல்வாழ்த்துக்கள் (மேடை)", hindi: "शुभकामनाएं", telugu: "శుభాకాంక్షలు", spanish: "buena suerte", french: "bonne chance"
    }
};
