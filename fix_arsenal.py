import sys
content = open('/Users/vedamsh/dev/VocabGrab/src/components/Lessons/TacticalArsenal.tsx').read()
content = content.replace('Pragmatic Meaning (The Vibe)', 'Grammar Hack')
content = content.replace('tactic.pragmatic_translation', 'tactic.grammar_hack')
content = content.replace('tactic.native_perception || (tactic as any).literal_translation', 'tactic.native_perception')
# We need to add the literal translation right below target phrase in Target Phrase card
new_target = '''<div className="relative z-10 flex items-start gap-3">
                            <div className="flex-1">
                              <h3 className="text-xl font-black text-text-primary mb-1">
                                {tactic.target_phrase}
                              </h3>
                              <p className="text-text-muted text-sm italic mb-1">
                                "{tactic.literal_translation}"
                              </p>
                              <p className="text-purple-400 font-mono text-xs tracking-widest opacity-80 select-all">
                                /{tactic.phonetic}/
                              </p>
                            </div>'''
old_target = '''<div className="relative z-10 flex items-start gap-3">
                            <div className="flex-1">
                              <h3 className="text-xl font-black text-text-primary mb-1">
                                {tactic.target_phrase}
                              </h3>
                              <p className="text-purple-400 font-mono text-xs tracking-widest opacity-80 select-all">
                                /{tactic.phonetic}/
                              </p>
                            </div>'''
content = content.replace(old_target, new_target)
open('/Users/vedamsh/dev/VocabGrab/src/components/Lessons/TacticalArsenal.tsx', 'w').write(content)
