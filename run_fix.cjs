// helper script
const fs = require('fs');
let text = fs.readFileSync('src/lib/prompts.ts', 'utf8');
const old = `   "ask_director": {
      "description": "User asks a free-text question about what to say in a situation. Generate a useful phrase.",
      "output_schema": {
        "target_phrase": "The phrase in Target Language (CEFR-appropriate)",
        "pragmatic_translation": "What it actually means/conveys in ${sourceLanguage}",
        "native_perception": "How a native perceives someone saying this. In ${sourceLanguage}.",
        "intensity": 5
      }
    },`;
const newStr = `   "ask_director": {
      "description": "User asks a free-text question about what to say in a situation. Generate a few possible scenarios of what the situation means, and tactics to respond. ALWAYS wrap it exactly as the schema.",
      "output_schema": {
        "question": "The question the user asked",
        "micro_situations": [
          {
            "scenario_setup": "A brief setup of what specific angle of the question this situation tackles",
            "way_to_respond": "A stylistic description of the approach (e.g. 'The direct polite way', 'The street-smart way')",
            "tactics": [
              {
                "approach_name": "Tactic name (e.g. 'The Blunt Honest Way')",
                "target_phrase": "The phrase to use in Target Language (CEFR-appropriate)",
                "literal_translation": "Literal translation of the phrase in ${sourceLanguage}",
                "native_perception": "How a native perceives someone saying this. In ${sourceLanguage}.",
                "grammar_hack": "A small grammar tip making it sound natural",
                "intensity": 5
              }
            ]
          }
        ]
      }
    },`;

text = text.replace(old, newStr);
fs.writeFileSync('src/lib/prompts.ts', text);
console.log('Done');