import sys
content = open('/Users/vedamsh/dev/VocabGrab/src/components/Lessons/AskDirectorModal.tsx').read()
content = content.replace('Pragmatic Meaning', 'Grammar Hack')
content = content.replace('tactic.pragmatic_translation', 'tactic.grammar_hack')
content = content.replace('result.pragmatic_translation', 'result.grammar_hack')
open('/Users/vedamsh/dev/VocabGrab/src/components/Lessons/AskDirectorModal.tsx', 'w').write(content)
