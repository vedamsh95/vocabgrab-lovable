import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Activity,
  Volume2,
  AlertCircle,
  Play,
  RefreshCw,
  Sparkles,
  Wand2,
  Gauge,
} from 'lucide-react';
import { clsx } from 'clsx';
import {
  AudioStatus,
  type FeedbackResult,
  type PracticePhrase,
  type WordMetric,
  type Language,
  type Difficulty,
  type Topic,
  type SpeakingPace,
  type AppSettings,
} from './types';
import { GeminiService } from '../../../services/geminiService';
import { GroqService } from '../../../services/groqService';
import { EdgeAIService } from '../../../services/edgeAIService';
import { supabase } from '../../../lib/auth';
import type { AIService } from '../../../services/aiService';
import * as AudioUtils from '../../../utils/audioUtils';

import Visualizer from './Visualizer';
import AnalysisPanel from './AnalysisPanel';
import WaveformComparison from './WaveformComparison';
import { Logo } from '../../Common/Logo';
import { PageHeader } from '../../Layout/PageHeader';
import { MobileTopBar } from '../../Layout/MobileTopBar';
import { HeaderBackButton } from '../../Layout/HeaderBackButton';
import StandardAppShell from '../../Layout/StandardAppShell';
import { AppCard } from '../../Common/AppCard';
import { AppSection } from '../../Common/AppSection';
import AppSelectableTile from '../../Common/AppSelectableTile';
import AppSegmentedPills from '../../Common/AppSegmentedPills';
import { useUsageStore } from '../../../store/useUsageStore';
import { UsageBadge } from '../../Common/UsageBadge';
import { LimitModal } from '../../Common/LimitModal';
import { AppButton } from '../../Common/AppButton';
import { compareAudioBuffers } from '../../../utils/audioAnalysis';

const DEFAULT_SETTINGS: AppSettings = {
  provider: 'Gemini',
  geminiKey: import.meta.env.VITE_GOOGLE_API_KEY || '',
  groqKey: import.meta.env.VITE_GROQ_API_KEY || '',
};

const ProsodyLab: React.FC = () => {
  // Persistent Settings
  const [settings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('prosody_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });
  // const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  // const [useCustomKey, setUseCustomKey] = useState(false);

  // Mobile Navigation State

  // AI Service Instance
  const [aiService, setAiService] = useState<AIService | null>(null);

  // Session State
  const [language, setLanguage] = useState<Language>('English');
  const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate');
  const [speakingPace, setSpeakingPace] = useState<SpeakingPace>('Moderate');
  const [topic, setTopic] = useState<Topic>('General');
  const [customText, setCustomText] = useState<string>('');

  // App State
  const [status, setStatus] = useState<AudioStatus>(AudioStatus.IDLE);
  const [phrase, setPhrase] = useState<PracticePhrase | null>(null);
  const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
  const [referenceAudioBuffer, setReferenceAudioBuffer] = useState<AudioBuffer | null>(null);
  const [userAudioBuffer, setUserAudioBuffer] = useState<AudioBuffer | null>(null);
  const [waveformAnalysis, setWaveformAnalysis] = useState<
    FeedbackResult['waveformAnalysis'] | null
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<WordMetric | null>(null);
  const [isSettingsCollapsed, setIsSettingsCollapsed] = useState(false);

  // Playback config
  // const [slowPlayback, setSlowPlayback] = useState(false);

  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // Admin Check
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session?.user?.user_metadata?.is_admin);
    });
    useUsageStore.getState().fetchUsage();
  }, []);

  const { isLimitReached } = useUsageStore();
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [limitFeature, setLimitFeature] = useState<string>('prosody_generations');

  // Initialize Audio & AI Service
  useEffect(() => {
    const initAudio = () => {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.8;
      audioContextRef.current = ctx;
      analyserRef.current = analyser;
    };
    initAudio();

    initService(settings);

    // Load initial content if keys exist
    if (
      (settings.provider === 'Gemini' && settings.geminiKey) ||
      (settings.provider === 'Groq' && settings.groqKey)
    ) {
      if (topic !== 'Custom') {
        // Defer slightly to ensure service is set
        setTimeout(() => handleGeneratePhrase(), 500);
      }
    }

    return () => {
      stopAllAudio();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-init service when settings change
  // Re-init service when settings or mode change
  useEffect(() => {
    initService(settings);
  }, [settings, isAdmin]);

  const initService = (cfg: AppSettings) => {
    setErrorMsg(null);
    try {
      // DUAL MODE: Prefer direct provider key if available, otherwise fallback to Edge Function
      if (!isAdmin) {
        if (cfg.provider === 'Gemini' && cfg.geminiKey) {
          setAiService(new GeminiService(cfg.geminiKey));
          return;
        }
        if (cfg.provider === 'Groq' && cfg.groqKey) {
          setAiService(new GroqService(cfg.groqKey));
          return;
        }
        setAiService(new EdgeAIService());
        return;
      }

      if (cfg.provider === 'Gemini' && cfg.geminiKey) {
        setAiService(new GeminiService(cfg.geminiKey));
      } else if (cfg.provider === 'Groq' && cfg.groqKey) {
        setAiService(new GroqService(cfg.groqKey));
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Failed to initialize AI service');
    }
  };

  // ... (rest of methods)

  // Helper: Stop all playing audio
  const stopAllAudio = () => {
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop();
        source.disconnect();
      } catch {
        /* ignore */
      }
    });
    activeSourcesRef.current = [];
    window.speechSynthesis?.cancel();
    if (status === AudioStatus.PLAYING_TTS) {
      setStatus(AudioStatus.IDLE);
    }
  };

  // ------------------------------------------------------------
  // 1. GENERATE
  // ------------------------------------------------------------
  const handleGeneratePhrase = async () => {
    if (isLimitReached('prosody_generations') && !isAdmin) {
      setLimitFeature('prosody_generations');
      setShowLimitModal(true);
      return;
    }

    if (!aiService) {
      setErrorMsg('AI Service not initialized. Please check settings.');
      return;
    }

    setStatus(AudioStatus.GENERATING_TTS);
    setErrorMsg(null);
    setFeedback(null);
    setWaveformAnalysis(null);
    setUserAudioBuffer(null);
    setReferenceAudioBuffer(null);
    useUsageStore.getState().incrementUsage('prosody_generations');

    try {
      let result: PracticePhrase;
      if (topic === 'Custom') {
        if (!customText.trim()) throw new Error('Please enter text');
        result = {
          text: customText,
          difficulty: difficulty,
          category: 'Custom',
          language: language,
        };
      } else {
        result = await aiService.generatePracticePhrase(language, difficulty, topic);
      }

      setPhrase(result);
      await synthesizeReferenceAudio(result.text, language);
      setIsSettingsCollapsed(true);

      setStatus(AudioStatus.IDLE);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || 'Failed to generate phrase');
      setStatus(AudioStatus.IDLE); // Reset to IDLE on error so user can retry
    }
  };

  const synthesizeReferenceAudio = async (text: string, lang: string) => {
    if (!aiService || !audioContextRef.current) {
      setReferenceAudioBuffer(null);
      return;
    }

    try {
      const base64Audio = await aiService.generateReferenceAudio(
        text,
        lang as Language,
        speakingPace,
      );

      if (!base64Audio) {
        setReferenceAudioBuffer(null);
        return;
      }

      const decoded = await AudioUtils.decodeAudioDataWithFallback(
        base64Audio,
        audioContextRef.current,
      );
      setReferenceAudioBuffer(decoded);
    } catch (e) {
      console.warn('Reference audio synthesis failed, using browser speech fallback.', e);
      setReferenceAudioBuffer(null);
    }
  };

  // ------------------------------------------------------------
  // 2. RECORD
  // ------------------------------------------------------------
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      if (audioContextRef.current && analyserRef.current) {
        mediaStreamSourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
        mediaStreamSourceRef.current.connect(analyserRef.current);
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const recorderMimeType =
          recorder.mimeType || audioChunksRef.current[0]?.type || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: recorderMimeType });
        let localWaveform: FeedbackResult['waveformAnalysis'] | null = null;

        if (audioContextRef.current) {
          try {
            const arrayBuffer = await audioBlob.arrayBuffer();
            const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
            setUserAudioBuffer(audioBuffer);

            if (referenceAudioBuffer) {
              try {
                localWaveform = compareAudioBuffers(referenceAudioBuffer, audioBuffer);
                setWaveformAnalysis(localWaveform);
              } catch (waveErr) {
                console.warn('Waveform comparison failed.', waveErr);
                setWaveformAnalysis(null);
              }
            }
          } catch (decodeError) {
            console.warn('Could not decode recorded audio for local playback.', decodeError);
            setUserAudioBuffer(null);
            setWaveformAnalysis(null);
          }
        }

        setStatus(AudioStatus.ANALYZING);
        await analyzeRecording(audioBlob, recorderMimeType, localWaveform); // Auto-analyze on stop

        if (mediaStreamSourceRef.current) {
          try {
            mediaStreamSourceRef.current.disconnect();
          } catch {
            /* ignore */
          }
          mediaStreamSourceRef.current = null;
        }
      };

      recorder.start();
      setStatus(AudioStatus.RECORDING);
    } catch {
      setErrorMsg('Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      // Stop tracks
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }
  };

  // ------------------------------------------------------------
  // 3. ANALYZE
  // ------------------------------------------------------------
  const analyzeRecording = async (
    userAudio: Blob,
    userAudioMimeType?: string,
    localWaveform?: FeedbackResult['waveformAnalysis'] | null,
  ) => {
    if (!aiService || !phrase) return;

    try {
      // Calculate basic audio metrics locally
      // We need the buffer for pitch tracking...
      // Let's wait for userAudioBuffer to be set? No, we have the blob.

      const result = await aiService.analyzePronunciation(
        phrase.text,
        await AudioUtils.blobToBase64(userAudio),
        phrase.language || 'English',
        userAudioMimeType,
      );
      if (!result.waveformAnalysis && localWaveform) {
        result.waveformAnalysis = localWaveform;
      } else if (!result.waveformAnalysis && waveformAnalysis) {
        result.waveformAnalysis = waveformAnalysis;
      }
      setFeedback(result);
      setStatus(AudioStatus.IDLE);
    } catch (e: any) {
      setErrorMsg(e.message || 'Analysis failed');
      setStatus(AudioStatus.ERROR);
    }
  };

  // ------------------------------------------------------------
  // PLAYBACK
  // ------------------------------------------------------------
  const playSingleWord = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    window.speechSynthesis?.cancel();
    window.speechSynthesis?.speak(utterance);
  };

  const playReference = () => {
    if (!phrase) return;

    stopAllAudio();

    if (referenceAudioBuffer && audioContextRef.current) {
      const source = audioContextRef.current.createBufferSource();
      source.buffer = referenceAudioBuffer;

      if (analyserRef.current) {
        source.connect(analyserRef.current);
      }
      source.connect(audioContextRef.current.destination);

      setStatus(AudioStatus.PLAYING_TTS);
      source.start(0);
      source.onended = () => setStatus(AudioStatus.IDLE);
      activeSourcesRef.current.push(source);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(phrase.text);
    // Map language
    const langMap: Record<string, string> = {
      English: 'en-US',
      Spanish: 'es-ES',
      French: 'fr-FR',
      German: 'de-DE',
      Italian: 'it-IT',
      Japanese: 'ja-JP',
      Korean: 'ko-KR',
      // ...
    };
    const targetLang = langMap[language] || 'en-US';
    utterance.lang = targetLang;

    // Try to pick a decent voice
    const voices = window.speechSynthesis?.getVoices() || [];
    const matchingVoice = voices.find(
      (v) => v.lang.startsWith(targetLang) || v.lang.startsWith(targetLang.split('-')[0]),
    );
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.rate = 0.8;
    utterance.onstart = () => setStatus(AudioStatus.PLAYING_TTS);
    utterance.onend = () => setStatus(AudioStatus.IDLE);
    utterance.onerror = () => setStatus(AudioStatus.IDLE);
    window.speechSynthesis?.speak(utterance);
  };

  /*
    const playOverlayComparison = async () => {
        if (!userAudioBuffer || !referenceAudioBuffer || !audioContextRef.current) return;
        stopAllAudio();
        try {
            if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
            const t = audioContextRef.current.currentTime + 0.1;

            const userSource = audioContextRef.current.createBufferSource();
            userSource.buffer = userAudioBuffer;
            userSource.connect(audioContextRef.current.destination);
            userSource.start(t);

            const refSource = audioContextRef.current.createBufferSource();
            refSource.buffer = referenceAudioBuffer;
            
            // Pan ref to left, user to right? OR just mix.
            refSource.connect(audioContextRef.current.destination);
            refSource.start(t);

            activeSourcesRef.current.push(userSource, refSource);

            userSource.onended = () => {
                // remove from active
            };
        } catch (e) {
            console.error(e);
        }
    }; 
    */

  const playUserAudio = async () => {
    if (!userAudioBuffer || !audioContextRef.current) return;
    stopAllAudio();

    const source = audioContextRef.current.createBufferSource();
    source.buffer = userAudioBuffer;
    if (analyserRef.current) {
      source.connect(analyserRef.current);
    }
    source.connect(audioContextRef.current.destination);
    setStatus(AudioStatus.PLAYING_TTS);
    source.start(0);
    source.onended = () => setStatus(AudioStatus.IDLE);
    activeSourcesRef.current.push(source);
  };

  const backendLabel =
    aiService instanceof GeminiService
      ? 'Gemini Direct'
      : aiService instanceof GroqService
        ? 'Groq Direct'
        : 'Edge AI';

  const languageOptions: { value: Language; label: string }[] = [
    { value: 'English', label: 'English' },
    { value: 'Spanish', label: 'Spanish' },
    { value: 'French', label: 'French' },
    { value: 'German', label: 'German' },
    { value: 'Japanese', label: 'Japanese' },
    { value: 'Hindi', label: 'Hindi' },
  ];

  const difficultyOptions: { value: Difficulty; label: string }[] = [
    { value: 'Rookie', label: 'Rookie' },
    { value: 'Intermediate', label: 'Intermediate' },
    { value: 'Advanced', label: 'Advanced' },
    { value: 'Native', label: 'Native' },
  ];

  const topicOptions: { value: Topic; label: string }[] = [
    { value: 'General', label: 'General' },
    { value: 'Business', label: 'Business' },
    { value: 'Travel', label: 'Travel' },
    { value: 'Tongue Twister', label: 'Twister' },
    { value: 'Custom', label: 'Custom' },
  ];

  return (
    <StandardAppShell
      hasTabBar={true}
      header={
        <>
          <MobileTopBar
            leading={
              <>
                <HeaderBackButton to="/dashboard" />
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              </>
            }
            title="Prosody Lab"
            meta="Real-time pronunciation and intonation analysis"
            actions={<UsageBadge feature="prosody_generations" />}
          />
          <PageHeader
            leading={
              <>
                <HeaderBackButton to="/dashboard" />
                <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
              </>
            }
            title="Prosody Lab"
            meta="Real-time pronunciation and intonation analysis"
            actions={<UsageBadge feature="prosody_generations" />}
          />
        </>
      }
    >
      <div className="flex flex-col max-w-3xl mx-auto w-full pb-32 gap-6 p-4">
        {/* STEP 1: SETUP */}
        <AppCard
          variant="prosody"
          title="Session Briefing"
          subtitle="Tune your mission before shadowing"
          badge={backendLabel}
          collapsible={true}
          collapsed={isSettingsCollapsed}
          onToggleCollapse={() => setIsSettingsCollapsed((prev) => !prev)}
        >
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <AppSelectableTile
                icon={<Activity size={16} />}
                title="Slow"
                description="Careful syllable control"
                tone="info"
                selected={speakingPace === 'Slow'}
                onClick={() => setSpeakingPace('Slow')}
              />
              <AppSelectableTile
                icon={<Wand2 size={16} />}
                title="Moderate"
                description="Balanced natural speech"
                tone="primary"
                selected={speakingPace === 'Moderate'}
                onClick={() => setSpeakingPace('Moderate')}
              />
              <AppSelectableTile
                icon={<Gauge size={16} />}
                title="Fast"
                description="Native speed challenge"
                tone="warning"
                selected={speakingPace === 'Fast'}
                onClick={() => setSpeakingPace('Fast')}
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Language
              </label>
              <AppSegmentedPills
                options={languageOptions}
                value={language}
                onChange={setLanguage}
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Difficulty
              </label>
              <AppSegmentedPills
                options={difficultyOptions}
                value={difficulty}
                onChange={setDifficulty}
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Topic
              </label>
              <AppSegmentedPills options={topicOptions} value={topic} onChange={setTopic} />
            </div>

            {topic === 'Custom' && (
              <div className="animate-in fade-in slide-in-from-top-2 pt-1">
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Paste text here to practice..."
                  className="w-full bg-bg-surface border border-border-default rounded-xl p-4 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus:border-primary resize-none min-h-[100px]"
                />
              </div>
            )}

            <AppButton
              variant="secondary"
              size="lg"
              className="w-full mt-1"
              disabled={
                status !== AudioStatus.IDLE ||
                (topic === 'Custom' && !customText.trim()) ||
                !aiService
              }
              onClick={handleGeneratePhrase}
            >
              {status === AudioStatus.GENERATING_TTS ? (
                <>
                  <RefreshCw className="animate-spin mr-2 w-5 h-5 inline-block" />
                  Designing Target...
                </>
              ) : (
                <>
                  <Sparkles size={16} className="mr-2 inline-block" />
                  {topic === 'Custom' ? 'Load Custom Text' : 'Generate Target Phrase'}
                </>
              )}
            </AppButton>
          </div>
        </AppCard>

        {isSettingsCollapsed && phrase && (
          <AppCard size="sm" className="p-3 bg-bg-elevated/60 border border-border-default">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-text-secondary truncate">
                <span className="font-semibold text-text-primary">Active:</span> {language} •{' '}
                {difficulty} • {topic}
              </p>
              <AppButton
                variant="ghost"
                className="h-8 px-3 rounded-lg border border-border-default bg-bg-surface"
                onClick={() => setIsSettingsCollapsed(false)}
              >
                Expand Setup
              </AppButton>
            </div>
          </AppCard>
        )}

        {/* STEP 2: STAGE (Only visible if phrase is loaded or generating) */}
        {(phrase || status === AudioStatus.GENERATING_TTS) && (
          <AppSection className="animate-in fade-in slide-in-from-bottom-4">
            <AppCard
              variant="prosody"
              title="Shadow Stage"
              subtitle="Listen, mimic, and record in one flow"
              className="w-full m-0"
              bodyClassName="relative overflow-hidden min-h-[300px] flex flex-col items-center justify-center p-8"
            >
              {/* Visualizer Background */}
              <div className="absolute inset-0 opacity-20 pointer-events-none flex items-center justify-center">
                <Visualizer
                  analyserRef={analyserRef}
                  isRecording={status === AudioStatus.RECORDING}
                  isPlaying={status === AudioStatus.PLAYING_TTS}
                />
              </div>

              {/* Status Overlay */}
              {status === AudioStatus.GENERATING_TTS && (
                <div className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-primary font-bold animate-pulse">Designing Phrase...</p>
                </div>
              )}

              {/* Error Overlay */}
              {errorMsg && (
                <div className="absolute top-4 left-4 right-4 z-20 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-center gap-2 text-red-500 text-sm font-semibold">
                  <AlertCircle size={16} />
                  {errorMsg}
                </div>
              )}

              {/* Center Content */}
              {phrase && (
                <div className="z-10 flex flex-col items-center w-full">
                  <h2 className="text-3xl lg:text-4xl font-black text-text-primary text-center mb-2 leading-tight">
                    {phrase.text}
                  </h2>
                  {phrase.translation && (
                    <p className="text-text-muted italic text-center mb-10 text-lg">
                      "{phrase.translation}"
                    </p>
                  )}

                  <div className="flex items-center justify-center gap-8 w-full mt-8">
                    {/* Reference Audio */}
                    <div className="flex flex-col items-center gap-2">
                      <AppButton
                        variant="chip"
                        onClick={playReference}
                        className="w-14 h-14 rounded-full flex items-center justify-center border border-border-default hover:border-text-primary hover:text-text-primary transition-all text-text-muted"
                      >
                        <Volume2 size={24} />
                      </AppButton>
                      <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
                        Listen
                      </span>
                    </div>

                    {/* Main Action (Record) */}
                    <div className="flex flex-col items-center gap-2">
                      {status === AudioStatus.RECORDING ? (
                        <button
                          onClick={stopRecording}
                          className="w-24 h-24 rounded-full bg-red-500 shadow-lg shadow-red-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all animate-pulse"
                        >
                          <div className="w-8 h-8 bg-white rounded-lg" />
                        </button>
                      ) : (
                        <button
                          onClick={startRecording}
                          className="w-24 h-24 rounded-full bg-text-primary text-bg-base flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl shadow-text-primary/10"
                        >
                          <Mic size={36} />
                        </button>
                      )}
                      <span className="text-xs uppercase font-black tracking-widest text-text-primary">
                        {status === AudioStatus.RECORDING ? 'Recording...' : 'Record'}
                      </span>
                    </div>

                    {/* Play Own Attempt */}
                    <div className="flex flex-col items-center gap-2">
                      <AppButton
                        variant="chip"
                        onClick={playUserAudio}
                        disabled={!userAudioBuffer}
                        className={clsx(
                          'w-14 h-14 rounded-full flex items-center justify-center transition-all',
                          userAudioBuffer
                            ? 'border border-primary text-primary hover:bg-primary/10'
                            : 'border border-border-default text-border-default opacity-50',
                        )}
                      >
                        <Play size={24} className={userAudioBuffer ? 'ml-1' : ''} />
                      </AppButton>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted hidden md:block">
                        Playback
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </AppCard>
          </AppSection>
        )}

        {/* STEP 3: ANALYSIS / RESULTS */}
        {(phrase || status === AudioStatus.ANALYZING || feedback) && (
          <AppSection className="animate-in slide-in-from-bottom-8 duration-500 fill-mode-both">
            <AppCard
              variant="prosody"
              title="Shadow Analysis"
              subtitle="Word-by-word feedback, IPA insight, and pronunciation scoring"
              className="space-y-0"
            >
              {feedback || status === AudioStatus.ANALYZING ? (
                <div className="space-y-4">
                  <AnalysisPanel
                    status={status}
                    feedback={feedback}
                    selectedWord={selectedWord}
                    setSelectedWord={setSelectedWord}
                    playSingleWord={playSingleWord}
                  />

                  {feedback &&
                    userAudioBuffer &&
                    (referenceAudioBuffer || feedback.waveformAnalysis) && (
                      <WaveformComparison
                        referenceBuffer={referenceAudioBuffer}
                        userBuffer={userAudioBuffer}
                        analysis={feedback.waveformAnalysis}
                        targetPace={speakingPace}
                      />
                    )}
                </div>
              ) : (
                <div className="rounded-2xl border border-border-default bg-bg-elevated p-6 text-center">
                  <p className="text-text-secondary text-sm">
                    Record your attempt to unlock waveform-driven pronunciation analysis.
                  </p>
                </div>
              )}
            </AppCard>
          </AppSection>
        )}
      </div>

      <LimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        feature={limitFeature}
      />
    </StandardAppShell>
  );
};

export default ProsodyLab;
