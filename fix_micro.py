import sys
content = open('/Users/vedamsh/dev/VocabGrab/src/lib/prompts.ts').read()
content = content.replace('"native_hack": "A better, more natural phrase (Target Language)",\n        "native_hack_explanation": "Why this hack is better. In ${sourceLanguage}."', '"native_hack": "A better, more natural phrase (Target Language)",\n        "native_hack_explanation": "Why this hack is better. In ${sourceLanguage}.",\n        "grammar_hack": "A short grammar insight explaining the construction of the corrected or native phrase. In ${sourceLanguage}."')
open('/Users/vedamsh/dev/VocabGrab/src/lib/prompts.ts', 'w').write(content)
