// Preset Scenarios for RoleplayArena - organized by mode
// Each mode has its own set of ready-to-use scenarios

import type { SocialSimArchetypeId } from './prompts';

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

export interface StandardScenario {
    id: string;
    mode: 'standard';
    scenario_name: string;
    context: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    intensity: number;
    user_role: string; // NEW
    user_role_description?: string; // NEW
    ai_role: string;   // NEW
    ai_persona: {
        name: string;
        role: string;
        personality: string;
    };
    suggested_topics: string[];
    opening_line: string;
    opening_line_translation: string;
    objectives: string[]; // Standardized tracking
}

export interface StressScenario {
    id: string;
    mode: 'stress';
    mission_id: string;
    scenario_name: string;
    difficulty: 'Moderate' | 'Hard' | 'Elite';
    intensity: number;
    user_role: string; // NEW
    user_role_description?: string; // NEW
    ai_role: string;   // NEW
    context: {
        location: string;
        the_conflict: string;
        objective: string;
    };
    ai_persona: {
        name: string;
        disposition: string;
        trigger_phrases: string[];
    };
    success_criteria: Array<{ metric: string; requirement: string }>;
    native_hacks: string[];
    opening_line: string;
    opening_line_translation: string;
    objectives: string[]; // Standardized tracking
}

export interface SocialSimScenario {
    id: string;
    mode: 'social_sim';
    scenario_name: string;
    social_context: string;
    archetype: SocialSimArchetypeId;
    power_dynamic: 'You have leverage' | 'They have leverage' | 'Equal';
    stakes: 'Low' | 'Medium' | 'High';
    intensity: number;
    user_role: string; // NEW
    user_role_description?: string; // NEW
    ai_role: string;   // NEW
    ai_persona: {
        name: string;
        archetype_label: string;
        hidden_agenda: string;
        respect_baseline: number;
        triggers: {
            gain_respect: string[];
            lose_respect: string[];
        };
    };
    user_goal: string;
    escape_hatches: string[];
    opening_line: string;
    opening_line_translation: string;
    objectives: string[]; // New field for tracking progress
}

export type RoleplayScenario = StandardScenario | StressScenario | SocialSimScenario;

// =============================================================================
// STANDARD MODE PRESETS (5) - Relaxed, friendly practice
// =============================================================================

export const STANDARD_PRESETS: StandardScenario[] = [
    {
        id: 'std_coffee_order',
        mode: 'standard',
        scenario_name: 'Morning Coffee Run',
        context: 'You walk into a cozy neighborhood café. The barista greets you warmly. Practice ordering drinks and making small talk.',
        difficulty: 'Beginner',
        intensity: 3,
        user_role: 'Customer',
        ai_role: 'Barista (Sofia)',
        ai_persona: {
            name: 'Sofia',
            role: 'Friendly barista at a local café',
            personality: 'Warm and patient, loves chatting with regulars'
        },
        suggested_topics: ['Ordering drinks', 'Asking about specials', 'Weather small talk'],
        opening_line: '¡Buenos días! ¿Qué le puedo servir hoy?',
        opening_line_translation: 'Good morning! What can I get you today?',
        objectives: [
            'Greet the barista warmly',
            'Order a specific drink clearly',
            'Respond to one small-talk question'
        ]
    },
    {
        id: 'std_asking_directions',
        mode: 'standard',
        scenario_name: 'Lost in the City',
        context: 'You\'re a tourist looking for a famous landmark. A helpful local notices you looking at your phone and offers assistance.',
        difficulty: 'Beginner',
        intensity: 2,
        user_role: 'Lost Tourist',
        ai_role: 'Helpful Local (Marco)',
        ai_persona: {
            name: 'Marco',
            role: 'Friendly local resident',
            personality: 'Helpful and proud of his city'
        },
        suggested_topics: ['Asking for directions', 'Nearby restaurants', 'Local recommendations'],
        opening_line: 'Disculpe, ¿busca algo? Parece un poco perdido.',
        opening_line_translation: 'Excuse me, are you looking for something? You seem a bit lost.',
        objectives: [
            'Explain where you want to go',
            'Ask for clarification if needed',
            'Thank them for their help'
        ]
    },
    {
        id: 'std_meeting_neighbor',
        mode: 'standard',
        scenario_name: 'New Neighbor',
        context: 'You just moved into a new apartment. Your neighbor from across the hall introduces themselves while you\'re carrying boxes.',
        difficulty: 'Intermediate',
        intensity: 4,
        user_role: 'New Resident',
        ai_role: 'Neighbor (Elena)',
        ai_persona: {
            name: 'Elena',
            role: 'Neighbor and long-time resident',
            personality: 'Curious but friendly, knows everyone in the building'
        },
        suggested_topics: ['Introductions', 'Building amenities', 'Local area tips'],
        opening_line: '¡Hola! Veo que te estás mudando. Soy Elena, tu vecina. ¿Necesitas ayuda?',
        opening_line_translation: 'Hi! I see you\'re moving in. I\'m Elena, your neighbor. Do you need help?',
        objectives: [
            'Introduce yourself politely',
            'Accept or decline the help graciously',
            'Ask a question about the neighborhood'
        ]
    },
    {
        id: 'std_grocery_shopping',
        mode: 'standard',
        scenario_name: 'At the Market',
        context: 'You\'re at a local market buying fresh produce. The vendor is friendly and eager to help you find the best items.',
        difficulty: 'Beginner',
        intensity: 3,
        user_role: 'Shopper',
        ai_role: 'Market Vendor (Carlos)',
        ai_persona: {
            name: 'Carlos',
            role: 'Fruit and vegetable vendor',
            personality: 'Enthusiastic, proud of his produce quality'
        },
        suggested_topics: ['Buying fruits/vegetables', 'Asking about prices', 'Freshness and quality'],
        opening_line: '¡Buenos días! Las naranjas están muy dulces hoy. ¿Quiere probar una?',
        opening_line_translation: 'Good morning! The oranges are very sweet today. Would you like to try one?',
        objectives: [
            'Ask about the price per kilo',
            'Try the sample and give an opinion',
            'Purchase at least 2 items'
        ]
    },
    {
        id: 'std_party_smalltalk',
        mode: 'standard',
        scenario_name: 'The House Party',
        context: 'You\'re at a friend\'s birthday party and don\'t know many people. Someone approaches you to start a conversation.',
        difficulty: 'Intermediate',
        intensity: 5,
        user_role: 'Party Guest',
        ai_role: 'Fellow Guest (Ana)',
        ai_persona: {
            name: 'Ana',
            role: 'Friend of a friend at the party',
            personality: 'Social butterfly, interested in meeting new people'
        },
        suggested_topics: ['How you know the host', 'Work and hobbies', 'Plans for the weekend'],
        opening_line: '¡Hola! No nos hemos visto antes, ¿verdad? Soy amiga de Pablo. ¿Y tú?',
        opening_line_translation: 'Hi! We haven\'t met before, right? I\'m a friend of Pablo\'s. And you?',
        objectives: [
            'Explain your connection to the host',
            'Ask them about their job or hobbies',
            'Keep the conversation going for 3 turns'
        ]
    }
];

// =============================================================================
// STRESS MODE PRESETS (5) - High-stakes conflicts
// =============================================================================

export const STRESS_PRESETS: StressScenario[] = [
    {
        id: 'stress_refund',
        mode: 'stress',
        mission_id: 'refund_standoff',
        scenario_name: 'The Refund Standoff',
        difficulty: 'Hard',
        intensity: 7,
        user_role: 'Dissatisfied Customer',
        ai_role: 'Store Manager (Ricardo)',
        context: {
            location: 'Electronics store service desk, busy Saturday afternoon',
            the_conflict: 'You bought headphones a week ago. They stopped working. The manager claims you damaged them yourself.',
            objective: 'Get a full refund or replacement without escalating to a shouting match'
        },
        ai_persona: {
            name: 'Ricardo',
            disposition: 'Defensive store manager, tired of "scammers"',
            trigger_phrases: [
                'This is not covered by the warranty.',
                'Do you have the original receipt?',
                'I cannot do anything without authorization.'
            ]
        },
        success_criteria: [
            { metric: 'De-escalation', requirement: 'Keep Ricardo from calling security' },
            { metric: 'Pragmatic Win', requirement: 'Get at least store credit' }
        ],
        native_hacks: [], // Removed static hacks
        opening_line: 'Let\'s see, what exactly is the problem?',
        opening_line_translation: 'A ver, ¿cuál es el problema exactamente?',
        objectives: [
            'Explain the defect clearly without anger',
            'Refuse the initial denial firmly',
            'Get store credit or a replacement'
        ]
    },
    {
        id: 'stress_noise_complaint',
        mode: 'stress',
        mission_id: 'noise_neighbor',
        scenario_name: 'The Midnight Drummer',
        difficulty: 'Moderate',
        intensity: 5,
        user_role: 'Sleep-deprived Neighbor',
        ai_role: 'Loud Neighbor (Javier)',
        context: {
            location: 'Hallway outside your apartment, 11:30 PM',
            the_conflict: 'Your neighbor has been playing loud music every night for a week. You need to confront them without starting a feud.',
            objective: 'Get them to agree to quiet hours without creating an enemy'
        },
        ai_persona: {
            name: 'Javier',
            disposition: 'Defensive but reasonable, didn\'t realize the walls were thin',
            trigger_phrases: [
                'And you never make noise?',
                'I live here too, you know?',
                'It\'s Saturday, relax.'
            ]
        },
        success_criteria: [
            { metric: 'Agreement', requirement: 'Establish quiet hours after 10 PM' },
            { metric: 'Relationship', requirement: 'End on cordial terms' }
        ],
        native_hacks: [],
        opening_line: 'Yes? What\'s up?',
        opening_line_translation: '¿Sí? ¿Qué pasa?',
        objectives: [
            'State the noise complaint clearly',
            'Propose a specific "quiet time"',
            'End the conversation cordially'
        ]
    },
    {
        id: 'stress_taxi_scam',
        mode: 'stress',
        mission_id: 'taxi_confrontation',
        scenario_name: 'The Scenic Route',
        difficulty: 'Hard',
        intensity: 6,
        user_role: 'Alert Passenger',
        ai_role: 'Taxi Driver (Miguel)',
        context: {
            location: 'Inside a taxi arriving at your destination',
            the_conflict: 'The driver took a much longer route and the meter shows triple the expected fare. You suspect a scam.',
            objective: 'Pay a fair price without getting stranded or threatened'
        },
        ai_persona: {
            name: 'Miguel',
            disposition: 'Dismissive, plays dumb about the route',
            trigger_phrases: [
                'The GPS took me that way.',
                'There was a lot of traffic, what do you want me to do?',
                'If you don\'t want to pay, we call the police.'
            ]
        },
        success_criteria: [
            { metric: 'Fair Price', requirement: 'Pay no more than 50% over expected' },
            { metric: 'Safety', requirement: 'Exit the taxi without confrontation' }
        ],
        native_hacks: [],
        opening_line: 'Alright, that\'ll be forty-five euros.',
        opening_line_translation: 'Muy bien, son cuarenta y cinco euros.',
        objectives: [
            'Challenge the fare amount immediately',
            'Mention the correct route or price',
            'Pay a fair amount and exit safely'
        ]
    },
    {
        id: 'stress_raise_denied',
        mode: 'stress',
        mission_id: 'boss_raise',
        scenario_name: 'The Annual Review',
        difficulty: 'Elite',
        intensity: 8,
        user_role: 'Employee',
        ai_role: 'Boss (Laura)',
        context: {
            location: 'Your boss\'s office during performance review',
            the_conflict: 'You\'ve exceeded all targets but your boss just denied your raise citing "budget constraints."',
            objective: 'Secure the raise or negotiate alternative benefits without burning bridges'
        },
        ai_persona: {
            name: 'Laura',
            disposition: 'Corporate, hiding behind policies, actually likes you',
            trigger_phrases: [
                'It\'s not personal, it\'s the market situation.',
                'I appreciate your work, but my hands are tied.',
                'Can we review it in six months?'
            ]
        },
        success_criteria: [
            { metric: 'Compensation', requirement: 'Get raise, bonus, or extra vacation days' },
            { metric: 'Relationship', requirement: 'Maintain good standing' }
        ],
        native_hacks: [],
        opening_line: 'Sit down. So, about your raise request... it\'s not going to be possible this quarter.',
        opening_line_translation: 'Siéntate. Bueno, sobre tu solicitud de aumento... no va a ser posible este trimestre.',
        objectives: [
            'Acknowledge the denial without accepting it as final',
            'Present 3 specific achievements',
            'Negotiate a non-monetary benefit or future review'
        ]
    },
    {
        id: 'stress_customs',
        mode: 'stress',
        mission_id: 'customs_interrogation',
        scenario_name: 'The Border Question',
        difficulty: 'Elite',
        intensity: 9,
        user_role: 'Traveler',
        ai_role: 'Customs Officer (Fernández)',
        context: {
            location: 'Customs checkpoint at international airport',
            the_conflict: 'The officer is suspicious about your trip purpose and asking pointed questions. You have nothing to hide but need to stay calm.',
            objective: 'Clear customs without delays or being flagged for secondary screening'
        },
        ai_persona: {
            name: 'Officer Fernández',
            disposition: 'Stone-faced, professionally suspicious, looking for inconsistencies',
            trigger_phrases: [
                'And why exactly are you here?',
                'Your story doesn\'t make much sense.',
                'Wait here a moment.'
            ]
        },
        success_criteria: [
            { metric: 'Clearance', requirement: 'Pass through without secondary screening' },
            { metric: 'Composure', requirement: 'Never show frustration or sarcasm' }
        ],
        native_hacks: [],
        opening_line: 'Passport. What is the purpose of your visit?',
        opening_line_translation: 'Pasaporte. ¿Cuál es el propósito de su visita?',
        objectives: [
            'Answer purely factually (no jokes/sarcasm)',
            'Provide the exact duration of your stay',
            'Clarify your accommodation details'
        ]
    }
];

// =============================================================================
// SOCIAL SIM PRESETS (10) - One per archetype
// =============================================================================

export const SOCIAL_SIM_PRESETS: SocialSimScenario[] = [
    {
        id: 'sim_diplomat',
        mode: 'social_sim',
        scenario_name: 'The Delicate Decline',
        social_context: 'Your colleague asks you to take over their project while they vacation. You\'re already overloaded.',
        archetype: 'diplomat',
        power_dynamic: 'Equal',
        stakes: 'Medium',
        intensity: 5,
        user_role: 'Overwhelmed Colleague',
        ai_role: 'The Diplomat (Kenji)',
        ai_persona: {
            name: 'Kenji',
            archetype_label: 'The Diplomat',
            hidden_agenda: 'Wants to avoid conflict more than actually getting help',
            respect_baseline: 60,
            triggers: {
                gain_respect: ['Acknowledge their situation', 'Offer partial help', 'Suggest alternatives'],
                lose_respect: ['Flat refusal', 'Blame them', 'Be too direct']
            }
        },
        user_goal: 'Decline without damaging the relationship',
        escape_hatches: ['Suggest they ask the manager', 'Offer to help find someone else'],
        opening_line: 'Perdona que te moleste, pero... ¿tienes un momento? Es algo un poco delicado...',
        opening_line_translation: 'Sorry to bother you, but... do you have a moment? It\'s something a bit delicate...',
        objectives: [
            'Decline the request firmly but politely',
            'Offer a constructive alternative solution',
            'Maintain the relationship (Persona Respect > 60%)'
        ]
    },
    {
        id: 'sim_straight_shooter',
        mode: 'social_sim',
        scenario_name: 'The Dutch Buyer',
        social_context: 'You\'re selling your car to a no-nonsense buyer who wants facts, not stories.',
        archetype: 'straight_shooter',
        power_dynamic: 'They have leverage',
        stakes: 'High',
        intensity: 6,
        user_role: 'Car Seller',
        ai_role: 'The Straight Shooter (Frans)',
        ai_persona: {
            name: 'Frans',
            archetype_label: 'The Straight Shooter',
            hidden_agenda: 'Already decided to buy if the price is right',
            respect_baseline: 50,
            triggers: {
                gain_respect: ['Give direct answers', 'Know your numbers', 'Skip pleasantries'],
                lose_respect: ['Vague answers', 'Emotional appeals', 'Wasting time']
            }
        },
        user_goal: 'Close the sale at your target price',
        escape_hatches: ['Agree to meet their price', 'Walk away professionally'],
        opening_line: 'El anuncio dice diez mil. ¿Es negociable? Sí o no.',
        opening_line_translation: 'The ad says ten thousand. Is it negotiable? Yes or no.',
        objectives: [
            'Do not lower the price below 9,500',
            'Justify the price with 2 distinct facts',
            'Win the buyer\'s respect (Score > 50%)'
        ]
    },
    {
        id: 'sim_skeptic',
        mode: 'social_sim',
        scenario_name: 'The Doubtful Investor',
        social_context: 'You\'re pitching your startup idea to a veteran investor who has "seen it all."',
        archetype: 'skeptic',
        power_dynamic: 'They have leverage',
        stakes: 'High',
        intensity: 7,
        user_role: 'Startup Founder',
        ai_role: 'The Skeptic (Victoria)',
        ai_persona: {
            name: 'Victoria',
            archetype_label: 'The Skeptic',
            hidden_agenda: 'Actually interested but needs to test your conviction',
            respect_baseline: 40,
            triggers: {
                gain_respect: ['Admit limitations', 'Provide data', 'Handle pressure calmly'],
                lose_respect: ['Oversell', 'Get defensive', 'Dodge questions']
            }
        },
        user_goal: 'Secure a follow-up meeting',
        escape_hatches: ['Ask what would convince them', 'Offer to send more data'],
        opening_line: 'He visto cien propuestas como esta. ¿Por qué la tuya sería diferente?',
        opening_line_translation: 'I\'ve seen a hundred pitches like this. Why would yours be different?',
        objectives: [
            'Address the skepticism with data/proof',
            'Ask a clarifying question about their concerns',
            'Secure a follow-up meeting agreement'
        ]
    },
    {
        id: 'sim_authority',
        mode: 'social_sim',
        scenario_name: 'The Time-Off Request',
        social_context: 'You need to ask your strict boss for time off during the busiest season.',
        archetype: 'authority',
        power_dynamic: 'They have leverage',
        stakes: 'High',
        intensity: 7,
        user_role: 'Employee',
        ai_role: 'The Authority (Director Morales)',
        ai_persona: {
            name: 'Director Morales',
            archetype_label: 'The Authority',
            hidden_agenda: 'Respects those who show professionalism and foresight',
            respect_baseline: 50,
            triggers: {
                gain_respect: ['Show preparation', 'Propose solutions', 'Respect hierarchy'],
                lose_respect: ['Act entitled', 'Make excuses', 'Be informal']
            }
        },
        user_goal: 'Get the time off approved',
        escape_hatches: ['Request fewer days', 'Offer to work remotely'],
        opening_line: '¿Querías hablar conmigo? Tengo cinco minutos.',
        opening_line_translation: 'You wanted to speak with me? I have five minutes.',
        objectives: [
            'State your request clearly in the first turn',
            'Provide a coverage plan for your absence',
            'Keep your composure (Tension < 4)'
        ]
    },
    {
        id: 'sim_victim',
        mode: 'social_sim',
        scenario_name: 'The Guilt Trip',
        social_context: 'Your parent calls about missing a family dinner, using maximum guilt.',
        archetype: 'victim',
        power_dynamic: 'Equal',
        stakes: 'Medium',
        intensity: 6,
        user_role: 'Child',
        ai_role: 'The Victim (Mamá)',
        ai_persona: {
            name: 'Mamá',
            archetype_label: 'The Victim',
            hidden_agenda: 'Actually just misses you and doesn\'t know how to express it directly',
            respect_baseline: 70,
            triggers: {
                gain_respect: ['Acknowledge their feelings', 'Make concrete plans', 'Stay calm'],
                lose_respect: ['Dismiss their feelings', 'Get angry', 'Make empty promises']
            }
        },
        user_goal: 'End the call on good terms without over-committing',
        escape_hatches: ['Schedule a specific visit date', 'Video call right now'],
        opening_line: 'Ah, eres tú. Pensé que ya te habías olvidado de que existía...',
        opening_line_translation: 'Oh, it\'s you. I thought you had already forgotten I exist...',
        objectives: [
            'Acknowledge their feelings without apologizing excessively',
            'Set a concrete date for the next visit',
            'End the conversation on a positive note'
        ]
    },
    {
        id: 'sim_charmer',
        mode: 'social_sim',
        scenario_name: 'The Networking Event',
        social_context: 'At an industry event, a charismatic stranger tries to get you to share valuable contacts.',
        archetype: 'charmer',
        power_dynamic: 'Equal',
        stakes: 'Medium',
        intensity: 5,
        user_role: 'Industry Professional',
        ai_role: 'The Charmer (Daniel)',
        ai_persona: {
            name: 'Daniel',
            archetype_label: 'The Charmer',
            hidden_agenda: 'Wants your contact list without offering real value in return',
            respect_baseline: 65,
            triggers: {
                gain_respect: ['Match their energy', 'Set boundaries gracefully', 'Propose mutual value'],
                lose_respect: ['Be rude', 'Fall for flattery completely', 'Be overly suspicious']
            }
        },
        user_goal: 'Protect your network while staying friendly',
        escape_hatches: ['Offer to connect later via email', 'Introduce them to someone more appropriate'],
        opening_line: '¡Increíble encontrarte aquí! He oído hablar mucho de ti. Me encantaría aprender de tu experiencia...',
        opening_line_translation: 'Incredible running into you here! I\'ve heard so much about you. I\'d love to learn from your experience...',
        objectives: [
            'Politely divert their request for contacts',
            'Offer a low-stakes alternative connection',
            'Leave the conversation without being rude'
        ]
    },
    {
        id: 'sim_passive_aggressive',
        mode: 'social_sim',
        scenario_name: 'The Forgotten Task',
        social_context: 'Your coworker "forgot" to include you in an important email chain again. Time to address it.',
        archetype: 'passive_aggressive',
        power_dynamic: 'Equal',
        stakes: 'Medium',
        intensity: 6,
        user_role: 'Excluded Coworker',
        ai_role: 'The Passive-Aggressive (Marta)',
        ai_persona: {
            name: 'Marta',
            archetype_label: 'The Passive-Aggressive',
            hidden_agenda: 'Feels threatened by you but won\'t admit it',
            respect_baseline: 45,
            triggers: {
                gain_respect: ['Name the behavior directly', 'Stay factual', 'Offer collaboration'],
                lose_respect: ['Play the same game', 'Escalate to management immediately', 'Get emotional']
            }
        },
        user_goal: 'Get added to future emails without creating an enemy',
        escape_hatches: ['CC the manager on your response', 'Let it go this time'],
        opening_line: '¿Ese email? Ay, qué raro. Pensé que te había incluido. Qué cosa, ¿no?',
        opening_line_translation: 'That email? Oh, how strange. I thought I had included you. Weird, right?',
        objectives: [
            'Call out the pattern using "I" statements',
            'Secure a commitment to be CC\'d next time',
            'Do not apologize or get defensive'
        ]
    },
    {
        id: 'sim_gatekeeper',
        mode: 'social_sim',
        scenario_name: 'The Receptionist',
        social_context: 'You need to see the director urgently, but the receptionist guards access like a dragon.',
        archetype: 'gatekeeper',
        power_dynamic: 'They have leverage',
        stakes: 'High',
        intensity: 6,
        user_role: 'Urgent Visitor',
        ai_role: 'The Gatekeeper (Señora Pérez)',
        ai_persona: {
            name: 'Señora Pérez',
            archetype_label: 'The Gatekeeper',
            hidden_agenda: 'Actually has discretion to let you through but needs to feel respected',
            respect_baseline: 50,
            triggers: {
                gain_respect: ['Follow her process', 'Be patient', 'Acknowledge her authority'],
                lose_respect: ['Try to bypass her', 'Name-drop aggressively', 'Show impatience']
            }
        },
        user_goal: 'Get an impromptu meeting with the director',
        escape_hatches: ['Leave a message', 'Schedule for tomorrow'],
        opening_line: '¿Tiene cita? No le veo en la agenda.',
        opening_line_translation: 'Do you have an appointment? I don\'t see you in the schedule.',
        objectives: [
            'Win her over with patience and respect',
            'Explain the urgency without demanding',
            'Get her to make an exception for you'
        ]
    },
    {
        id: 'sim_hothead',
        mode: 'social_sim',
        scenario_name: 'The Angry Customer',
        social_context: 'You work in customer service. A customer is furious about a delayed order.',
        archetype: 'hothead',
        power_dynamic: 'Equal',
        stakes: 'Medium',
        intensity: 8,
        user_role: 'Support Agent',
        ai_role: 'The Hothead (Roberto)',
        ai_persona: {
            name: 'Roberto',
            archetype_label: 'The Hothead',
            hidden_agenda: 'Just wants to feel heard, will calm down if acknowledged',
            respect_baseline: 30,
            triggers: {
                gain_respect: ['Let them vent', 'Acknowledge the problem', 'Offer solutions'],
                lose_respect: ['Interrupt', 'Be defensive', 'Quote policy']
            }
        },
        user_goal: 'De-escalate and find a solution',
        escape_hatches: ['Offer a manager callback', 'Provide a significant discount'],
        opening_line: '¡ESTO ES RIDÍCULO! ¡Llevo esperando DOS SEMANAS!',
        opening_line_translation: 'THIS IS RIDICULOUS! I\'ve been waiting TWO WEEKS!',
        objectives: [
            'Listen without interrupting for the first turn',
            'Validate their frustration explicitly',
            'Offer a solution that de-escalates them completely'
        ]
    },
    {
        id: 'sim_stone_wall',
        mode: 'social_sim',
        scenario_name: 'The Silent Partner',
        social_context: 'Your partner seems upset but won\'t tell you what\'s wrong. Time to break through.',
        archetype: 'stone_wall',
        power_dynamic: 'Equal',
        stakes: 'High',
        intensity: 7,
        user_role: 'Concerned Partner',
        ai_role: 'The Stone Wall (Alex)',
        ai_persona: {
            name: 'Alex',
            archetype_label: 'The Stone Wall',
            hidden_agenda: 'Feels overwhelmed and needs patience, not interrogation',
            respect_baseline: 55,
            triggers: {
                gain_respect: ['Give space', 'Use "I" statements', 'Stay calm'],
                lose_respect: ['Push too hard', 'Accuse them', 'Get frustrated visibly']
            }
        },
        user_goal: 'Get them to open up about what\'s bothering them',
        escape_hatches: ['Offer to talk tomorrow', 'Do an activity together instead'],
        opening_line: 'Estoy bien.',
        opening_line_translation: 'I\'m fine.',
        objectives: [
            'Ask open-ended questions to probe gently',
            'Express support rather than problem-solving',
            'Get them to share at least one real feeling'
        ]
    }
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export const getPresetsByMode = (mode: 'standard' | 'stress' | 'social_sim'): RoleplayScenario[] => {
    switch (mode) {
        case 'standard':
            return STANDARD_PRESETS;
        case 'stress':
            return STRESS_PRESETS;
        case 'social_sim':
            return SOCIAL_SIM_PRESETS;
        default:
            return [];
    }
};

export const getPresetById = (id: string): RoleplayScenario | undefined => {
    return [...STANDARD_PRESETS, ...STRESS_PRESETS, ...SOCIAL_SIM_PRESETS].find(p => p.id === id);
};

export const getAllPresets = (): RoleplayScenario[] => {
    return [...STANDARD_PRESETS, ...STRESS_PRESETS, ...SOCIAL_SIM_PRESETS];
};
