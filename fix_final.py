import sys

with open('src/lib/prompts.ts', 'r') as f:
    text = f.read()

s2 = '''"ask_director": {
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
    },'''

idx1 = text.find('"ask_director": {')
idx2 = text.find('"micro_situation": {')

if idx1 != -1 and idx2 != -1:
    text = text[:idx1] + s2 + '\n    ' + text[idx2:]
    with open('src/lib/prompts.ts', 'w') as f:
        f.write(text)
    print("Success")
else:
    print("Could not find bounds")
