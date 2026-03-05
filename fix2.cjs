const fs = require('fs');

let text = fs.readFileSync('src/lib/prompts.ts', 'utf8');

const s2 = "    \"ask_director\": {\n      \"description\": \"User asks a free-text question about what to say in a situation. Generate a few possible scenarios of what the situation means, and tactics to respond. ALWAYS wrap it exactly as the schema.\",\n      \"output_schema\": {\n        \"question\": \"The question the user asked\",\n        \"micro_situations\": [\n          {\n            \"scenario_setup\": \"A brief setup of what specific angle of the question this situation tackles\",\n            \"way_to_respond\": \"A stylistic description of the approach (e.g. 'The direct polite way', 'The street-smart way')\",\n            \"tactics\": [\n              {\n                \"approach_name\": \"Tactic name (e.g. 'The Blunt Honest Way')\",\n                \"target_phrase\": \"The phrase to use in Target Language (CEFR-appropriate)\",\n                \"literal_translation\": \"Literal translation of the phrase in \\${sourceLanguage}\",\n                \"native_perception\": \"How a native perceives someone saying this. In \\${sourceLanguage}.\",\n                \"grammar_hack\": \"A small grammar tip making it sound natural\",\n                \"intensity\": 5\n              }\n            ]\n          }\n        ]\n      }\n    },";

const regex2 = /"ask_director"[\s\S]*?intensity": 5\n\s*\}\n\s*\},/g;
if (regex2.test(text)) {
    text = text.replace(regex2, s2.trim().replace(/^    /, '') + '');
    fs.writeFileSync('src/lib/prompts.ts', text);
    console.log('Success - replaced with regex2');
} else {
    console.log('Could not find match');
}
