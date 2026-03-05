import re
content = open('/Users/vedamsh/dev/VocabGrab/src/components/Lessons/MicroSituationsModal.tsx').read()
content = content.replace('''            <div className="p-2 bg-primary/10 rounded-xl text-primary font-black">
              {currentIdx + 1}/{situations.length}
            </div>
            <div>
              <h2 className="text-xl font-bold text-text-primary">Micro-Situation Drill</h2>
              <p className="text-sm text-text-muted">Rapid-fire tactical decisions</p>
            </div>''', '''            <div>
              <h2 className="text-xl font-bold text-text-primary">Micro-Situations</h2>
              <p className="text-sm text-text-muted">Rapid-fire tactical decisions</p>
            </div>''')

content = content.replace('''          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-bg-base rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: `${(currentIdx / situations.length) * 100}%` }}
              animate={{
                width: `${((currentIdx + (isLocked ? 1 : 0)) / situations.length) * 100}%`,
              }}
              transition={{ duration: 0.3 }}
            />
          </div>''', '''          {/* Tabs */}
          <div className="flex gap-2 bg-bg-elevated p-1.5 rounded-xl">
            {situations.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIdx(idx)}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${
                  currentIdx === idx
                    ? 'bg-bg-surface text-primary shadow-sm border border-border-default'
                    : 'text-text-muted hover:text-text-primary hover:bg-bg-surface/50'
                }`}
              >
                Situation {idx + 1}
              </button>
            ))}
          </div>''')

content = content.replace('''                  {/* Action Buttons inside the sequence */}
                  {isLocked && !isComplete && (
                    <AppButton
                      onClick={handleNext}
                      className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                      variant="unstyled"
                    >
                      Next Situation <Sparkles size={16} />
                    </AppButton>
                  )}
                  {isComplete && (
                    <div className="bg-success/10 border border-success/30 rounded-xl p-6 text-center space-y-3">
                      <div className="w-12 h-12 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto mb-2">
                        <CheckCircle size={24} />
                      </div>
                      <h3 className="text-xl font-bold text-text-primary">Drill Complete!</h3>
                      <p className="text-sm text-text-secondary">
                        You handled {situations.length} high-pressure micro-situations.
                      </p>
                      <AppButton
                        onClick={onClose}
                        className="btn-primary mt-4 w-full sm:w-auto px-8 mx-auto flex items-center justify-center"
                        variant="unstyled"
                      >
                        Return to Arsenal
                      </AppButton>
                    </div>
                  )}''', '')

content = content.replace('''                          {attempt.native_hack && (
                            <div className="pt-3 border-t border-border-subtle">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-success block mb-1">
                                Native Hack
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="text-base font-bold text-text-primary">
                                  {attempt.native_hack}
                                </span>
                                <TTSButton text={attempt.native_hack} language={targetLanguage} />
                              </div>
                              {attempt.native_hack_explanation && (
                                <p className="text-[11px] text-text-secondary mt-1">
                                  {attempt.native_hack_explanation}
                                </p>
                              )}
                            </div>
                          )}''', '''                          {attempt.native_hack && (
                            <div className="pt-3 border-t border-border-subtle">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-success block mb-1">
                                Native Hack
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="text-base font-bold text-text-primary">
                                  {attempt.native_hack}
                                </span>
                                <TTSButton text={attempt.native_hack} language={targetLanguage} />
                              </div>
                              {attempt.native_hack_explanation && (
                                <p className="text-[11px] text-text-secondary mt-1">
                                  {attempt.native_hack_explanation}
                                </p>
                              )}
                            </div>
                          )}
                          
                          {attempt.grammar_hack && (
                            <div className="pt-3 border-t border-border-subtle">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-info block mb-1">
                                Grammar Hack
                              </span>
                              <p className="text-[12px] text-text-primary font-medium">
                                {attempt.grammar_hack}
                              </p>
                            </div>
                          )}''')

open('/Users/vedamsh/dev/VocabGrab/src/components/Lessons/MicroSituationsModal.tsx', 'w').write(content)
