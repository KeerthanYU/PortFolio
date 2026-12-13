import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { EnergyEffects } from '@/components/intro/EnergyEffects';
import { HeartbeatAnimation } from '@/components/intro/HeartbeatAnimation';
import type { DeviceCapabilities } from '@/hooks/useDeviceCapabilities';
import { INTRO_SESSION_KEY } from '@/components/intro/introConstants';
import '@/components/intro/IntroStyles.css';

export { INTRO_SESSION_KEY };
const TOTAL_INTRO_SECONDS = 8.0;

interface PortfolioIntroProps {
  capabilities: DeviceCapabilities;
  onComplete: () => void;
  showDebugHud?: boolean;
}

class IntroSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;

  start(): void {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.droneOsc = this.ctx.createOscillator();
      const droneGain = this.ctx.createGain();
      this.droneOsc.type = 'sine';
      this.droneOsc.frequency.setValueAtTime(46, this.ctx.currentTime);
      droneGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      droneGain.gain.exponentialRampToValueAtTime(0.18, this.ctx.currentTime + 0.6);
      this.droneOsc.connect(droneGain);
      droneGain.connect(this.masterGain);
      this.droneOsc.start();
    } catch {
      this.stop();
    }
  }

  triggerHeartbeat(): void {
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const pulse = (offset: number, startFreq: number, peakGain: number) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.16);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(peakGain, now + offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.22);
      };
      pulse(0, 74, 0.55);
      pulse(0.16, 60, 0.36);
    } catch {
      // Ignore audio errors
    }
  }

  triggerIgnition(): void {
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.38);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.42);
    } catch {
      // Ignore audio errors
    }
  }

  stop(): void {
    try {
      this.droneOsc?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore teardown errors
    }
    this.droneOsc = null;
    this.masterGain = null;
    this.ctx = null;
  }
}

export const PortfolioIntro: React.FC<PortfolioIntroProps> = ({
  capabilities,
  onComplete,
  showDebugHud = false,
}) => {
  const timelineRef = useRef<number>(0);
  const soundEngineRef = useRef<IntroSoundEngine | null>(null);
  const finishedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [stage, setStage] = useState<
    'darkness' | 'ignition' | 'heartbeat' | 'reveal' | 'transition'
  >('darkness');
  const [flashActive, setFlashActive] = useState<'none' | 'ignition' | 'reveal'>('none');
  const [debugInfo, setDebugInfo] = useState({
    elapsed: 0,
    webglStatus: capabilities.supportsWebGL ? 'Initializing WebGL...' : 'Canvas2D Fallback',
    skipped: false,
  });

  const completeIntro = useCallback((wasSkipped = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (wasSkipped) {
      setDebugInfo((prev) => ({ ...prev, skipped: true }));
    }
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    soundEngineRef.current?.stop();
    document.body.style.overflow = '';
    onCompleteRef.current();
  }, []);

  const handleToggleAudio = () => {
    if (!audioEnabled) {
      const engine = new IntroSoundEngine();
      engine.start();
      soundEngineRef.current = engine;
      setAudioEnabled(true);
    } else {
      soundEngineRef.current?.stop();
      soundEngineRef.current = null;
      setAudioEnabled(false);
    }
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        completeIntro(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [completeIntro]);

  // Deterministic timeline loop independent of React re-renders
  useEffect(() => {
    let rafId = 0;
    const startTs = performance.now();

    let firedIgnitionFlash = false;
    let firedHeartbeat1 = false;
    let firedHeartbeat2 = false;
    let firedRevealFlash = false;
    let firedFinalPulse = false;
    let currentStage: 'darkness' | 'ignition' | 'heartbeat' | 'reveal' | 'transition' =
      'darkness';
    let lastDebugUpdate = 0;

    const tick = (nowTs: number) => {
      if (finishedRef.current) return;
      const elapsed = (nowTs - startTs) / 1000;
      timelineRef.current = elapsed;

      if (elapsed >= 7.0 && currentStage !== 'transition') {
        currentStage = 'transition';
        setStage('transition');
      } else if (elapsed >= 5.0 && elapsed < 7.0 && currentStage !== 'reveal') {
        currentStage = 'reveal';
        setStage('reveal');
      } else if (elapsed >= 3.0 && elapsed < 5.0 && currentStage !== 'heartbeat') {
        currentStage = 'heartbeat';
        setStage('heartbeat');
      } else if (elapsed >= 1.5 && elapsed < 3.0 && currentStage !== 'ignition') {
        currentStage = 'ignition';
        setStage('ignition');
      }

      if (!firedIgnitionFlash && elapsed >= 2.13) {
        firedIgnitionFlash = true;
        if (!capabilities.prefersReducedMotion) {
          setFlashActive('ignition');
          window.setTimeout(
            () => setFlashActive((prev) => (prev === 'ignition' ? 'none' : prev)),
            260
          );
        }
        soundEngineRef.current?.triggerIgnition();
      }

      if (!firedHeartbeat1 && elapsed >= 3.35) {
        firedHeartbeat1 = true;
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (!firedHeartbeat2 && elapsed >= 3.88) {
        firedHeartbeat2 = true;
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (!firedRevealFlash && elapsed >= 5.02) {
        firedRevealFlash = true;
        if (!capabilities.prefersReducedMotion) {
          setFlashActive('reveal');
          window.setTimeout(
            () => setFlashActive((prev) => (prev === 'reveal' ? 'none' : prev)),
            280
          );
        }
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (!firedFinalPulse && elapsed >= 7.02) {
        firedFinalPulse = true;
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (showDebugHud && nowTs - lastDebugUpdate > 80) {
        lastDebugUpdate = nowTs;
        setDebugInfo((prev) => ({ ...prev, elapsed }));
      }

      if (elapsed >= TOTAL_INTRO_SECONDS) {
        completeIntro(false);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      soundEngineRef.current?.stop();
    };
  }, [completeIntro, capabilities.prefersReducedMotion, showDebugHud]);

  const showNameReveal = stage === 'reveal' || stage === 'transition';
  const isTransitioningOut = stage === 'transition';

  return (
    <motion.div
      role="region"
      aria-label="Portfolio cinematic opening sequence"
      initial={{ opacity: 1 }}
      animate={
        isTransitioningOut
          ? { opacity: 0, scale: capabilities.prefersReducedMotion ? 1 : 1.03 }
          : { opacity: 1, scale: 1 }
      }
      transition={{
        duration: 0.75,
        delay: isTransitioningOut ? 0.25 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="intro-stage"
    >
      {/* Layer 0: 3D Reflective Obsidian Studio & Energy Core */}
      {capabilities.supportsWebGL && (
        <EnergyEffects
          timelineRef={timelineRef}
          isMobile={capabilities.isMobile}
          reducedMotion={capabilities.prefersReducedMotion}
          onStatusChange={(status) =>
            setDebugInfo((prev) => ({ ...prev, webglStatus: status }))
          }
        />
      )}

      {/* Layer 10: Edge Cool Electric-Blue Rim Light & Volumetric Smoke */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'darkness' ? 0.65 : 0.92 }}
        transition={{ duration: 1.2 }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <div className="intro-blue-rim-left absolute top-0 bottom-0 left-0 w-1/3" />
        <div className="intro-blue-rim-right absolute top-0 right-0 bottom-0 w-1/3" />
        <div className="intro-volumetric-haze absolute inset-0" />
      </motion.div>

      {/* Layer 20: 60 FPS Canvas ECG Waveform, Sparks, Shockwaves & Floor Reflection */}
      <HeartbeatAnimation
        timelineRef={timelineRef}
        isMobile={capabilities.isMobile}
        reducedMotion={capabilities.prefersReducedMotion}
      />

      {/* Layer 20: Brief Controlled Ignition / Name-Reveal Flash & Directional Streak */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{
          opacity: flashActive === 'none' ? 0 : flashActive === 'ignition' ? 0.85 : 0.65,
        }}
        transition={{ duration: 0.14 }}
        className="intro-ignition-flash pointer-events-none absolute inset-0 z-20"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scaleX: 0.2 }}
        animate={
          flashActive === 'ignition'
            ? { opacity: 0.9, scaleX: 1 }
            : { opacity: 0, scaleX: 1.25 }
        }
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="intro-light-streak pointer-events-none absolute top-[47%] right-0 left-0 z-20 mx-auto h-[2px] w-[76vw] -translate-y-1/2"
      />

      {/* Temporary Debug HUD (visible only when showDebugHud is enabled during verification) */}
      {showDebugHud && (
        <div
          data-testid="intro-debug-hud"
          className="fixed top-5 left-5 z-40 rounded-[4px] border border-[#C5A46D]/50 bg-[#080808]/90 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[#F5F1E8] backdrop-blur-md"
        >
          <p className="text-[#C5A46D]">INTRO DEBUG HUD</p>
          <p>Mounted: YES</p>
          <p>Scene: {stage.toUpperCase()}</p>
          <p>Timeline: {debugInfo.elapsed.toFixed(2)}s / {TOTAL_INTRO_SECONDS.toFixed(2)}s</p>
          <p>Renderer: {debugInfo.webglStatus}</p>
          <p>Motion: {capabilities.prefersReducedMotion ? 'REDUCED' : 'FULL'}</p>
          <p>Skipped: {debugInfo.skipped ? 'YES' : 'NO'}</p>
        </div>
      )}

      {/* Layer 40: Top-Right Minimal Controls */}
      <div className="absolute top-5 right-5 z-40 flex items-center gap-3 sm:top-7 sm:right-8">
        <button
          type="button"
          onClick={handleToggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Mute intro audio' : 'Enable intro audio'}
          className="inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(245,241,232,0.16)] bg-[#080808]/75 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8B3AA] backdrop-blur-md transition-colors hover:border-[#C5A46D] hover:text-[#F5F1E8]"
        >
          {audioEnabled ? <Volume2 size={12} className="text-[#C5A46D]" /> : <VolumeX size={12} />}
          <span>{audioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>

        <button
          type="button"
          data-testid="skip-intro-btn"
          onClick={() => completeIntro(true)}
          className="group inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(245,241,232,0.22)] bg-[#080808]/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8] backdrop-blur-md transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
        >
          <span>Skip Intro</span>
          <ArrowRight
            size={12}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </button>
      </div>

      {/* Layer 30: Centered Editorial Name Reveal */}
      <div className="pointer-events-none relative z-30 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        {showNameReveal && (
          <motion.div
            initial={{ opacity: 0, scale: capabilities.prefersReducedMotion ? 1 : 0.96 }}
            animate={
              isTransitioningOut
                ? { opacity: 0, scale: capabilities.prefersReducedMotion ? 1 : 1.05 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.75 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="intro-gold-rule mb-5 h-px w-28 sm:w-40"
            />

            <motion.h1
              initial={{
                opacity: 0,
                letterSpacing: capabilities.prefersReducedMotion ? '0.24em' : '0.38em',
                y: capabilities.prefersReducedMotion ? 0 : 8,
              }}
              animate={{ opacity: 1, letterSpacing: '0.24em', y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="intro-name-typography font-display text-3xl font-medium uppercase sm:text-5xl md:text-6xl lg:text-[4.25rem]"
            >
              KEERTHAN Y U
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: capabilities.prefersReducedMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 font-mono text-[11px] uppercase tracking-[0.26em] text-[#C5A46D] sm:text-xs"
            >
              SOFTWARE ENGINEER | AI/ML DEVELOPER
            </motion.p>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.6 }}
              transition={{ duration: 0.55, delay: 0.42 }}
              className="intro-gold-rule mt-5 h-px w-20 sm:w-28"
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
