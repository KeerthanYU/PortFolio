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

      // Subtle low-frequency atmospheric rumble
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
      // Lub-dub impact
      pulse(0, 74, 0.55);
      pulse(0.16, 60, 0.36);
    } catch {
      // Ignore audio scheduling errors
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
}) => {
  const timelineRef = useRef<number>(0);
  const soundEngineRef = useRef<IntroSoundEngine | null>(null);
  const finishedRef = useRef<boolean>(false);

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [stage, setStage] = useState<
    'darkness' | 'ignition' | 'heartbeat' | 'reveal' | 'transition'
  >('darkness');
  const [flashActive, setFlashActive] = useState<'none' | 'ignition' | 'reveal'>('none');

  const completeIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    soundEngineRef.current?.stop();
    document.body.style.overflow = '';
    onComplete();
  }, [onComplete]);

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
        completeIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [completeIntro]);

  useEffect(() => {
    let rafId = 0;
    const startTs = performance.now();

    let firedIgnitionFlash = false;
    let firedHeartbeat1 = false;
    let firedHeartbeat2 = false;
    let firedRevealFlash = false;
    let firedFinalPulse = false;
    let currentStage: typeof stage = 'darkness';

    const tick = (nowTs: number) => {
      const elapsed = (nowTs - startTs) / 1000;
      timelineRef.current = elapsed;

      if (elapsed >= 7.0 && currentStage !== 'transition') {
        currentStage = 'transition';
        setStage('transition');
      } else if (elapsed >= 5.05 && elapsed < 7.0 && currentStage !== 'reveal') {
        currentStage = 'reveal';
        setStage('reveal');
      } else if (elapsed >= 3.0 && elapsed < 5.05 && currentStage !== 'heartbeat') {
        currentStage = 'heartbeat';
        setStage('heartbeat');
      } else if (elapsed >= 1.5 && elapsed < 3.0 && currentStage !== 'ignition') {
        currentStage = 'ignition';
        setStage('ignition');
      }

      if (!firedIgnitionFlash && elapsed >= 2.13) {
        firedIgnitionFlash = true;
        setFlashActive('ignition');
        soundEngineRef.current?.triggerIgnition();
        window.setTimeout(() => setFlashActive((prev) => (prev === 'ignition' ? 'none' : prev)), 260);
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
        setFlashActive('reveal');
        soundEngineRef.current?.triggerHeartbeat();
        window.setTimeout(() => setFlashActive((prev) => (prev === 'reveal' ? 'none' : prev)), 280);
      }

      if (!firedFinalPulse && elapsed >= 7.02) {
        firedFinalPulse = true;
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (elapsed >= TOTAL_INTRO_SECONDS) {
        completeIntro();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      soundEngineRef.current?.stop();
    };
  }, [completeIntro]);

  const showNameReveal = stage === 'reveal' || stage === 'transition';
  const isTransitioningOut = stage === 'transition';

  return (
    <motion.div
      role="region"
      aria-label="Portfolio cinematic opening sequence"
      initial={{ opacity: 1 }}
      animate={
        isTransitioningOut
          ? { opacity: 0, scale: 1.03 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.75, delay: isTransitioningOut ? 0.25 : 0, ease: [0.22, 1, 0.36, 1] }}
      className="intro-stage"
    >
      {/* 3D Reflective Obsidian Studio & Energy Core (with clean fallback if WebGL unavailable) */}
      {capabilities.supportsWebGL && (
        <EnergyEffects
          timelineRef={timelineRef}
          isMobile={capabilities.isMobile}
        />
      )}

      {/* Scene 1: Edge Cool Electric-Blue Rim Light & Volumetric Smoke */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'darkness' ? 0.55 : 0.85 }}
        transition={{ duration: 1.4 }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="intro-blue-rim-left absolute top-0 bottom-0 left-0 w-1/3" />
        <div className="intro-blue-rim-right absolute top-0 right-0 bottom-0 w-1/3" />
        <div className="intro-volumetric-haze absolute inset-0" />
      </motion.div>

      {/* Scene 2 -> 5: 60 FPS ECG Heartbeat Firing -> Circular Energy Ring -> Dissolve */}
      <HeartbeatAnimation
        timelineRef={timelineRef}
        isMobile={capabilities.isMobile}
      />

      {/* Brief Controlled Ignition / Name-Reveal Flash & Directional Streak */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: flashActive === 'none' ? 0 : flashActive === 'ignition' ? 0.75 : 0.6 }}
        transition={{ duration: 0.14 }}
        className="intro-ignition-flash pointer-events-none absolute inset-0"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scaleX: 0.2 }}
        animate={
          flashActive === 'ignition'
            ? { opacity: 0.85, scaleX: 1 }
            : { opacity: 0, scaleX: 1.25 }
        }
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="intro-light-streak pointer-events-none absolute top-[48%] right-0 left-0 mx-auto h-[2px] w-[72vw] -translate-y-1/2"
      />

      {/* Top-Right Minimal Controls: Optional Sound Toggle + Skip Intro */}
      <div className="absolute top-5 right-5 z-30 flex items-center gap-3 sm:top-7 sm:right-8">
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
          onClick={completeIntro}
          className="group inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(245,241,232,0.22)] bg-[#080808]/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8] backdrop-blur-md transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
        >
          <span>Skip Intro</span>
          <ArrowRight
            size={12}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </button>
      </div>

      {/* Scene 4: Centered Editorial Name Reveal (Framing Clear of Sparks/Glare) */}
      <div className="pointer-events-none relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        {showNameReveal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={
              isTransitioningOut
                ? { opacity: 0, scale: 1.05 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            {/* Upper champagne-gold rule */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.7 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="intro-gold-rule mb-5 h-px w-28 sm:w-40"
            />

            <motion.h1
              initial={{ opacity: 0, letterSpacing: '0.38em', y: 8 }}
              animate={{ opacity: 1, letterSpacing: '0.24em', y: 0 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="intro-name-typography font-display text-3xl font-medium uppercase sm:text-5xl md:text-6xl lg:text-[4.25rem]"
            >
              KEERTHAN Y U
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 font-mono text-[11px] uppercase tracking-[0.26em] text-[#C5A46D] sm:text-xs"
            >
              SOFTWARE ENGINEER | AI/ML DEVELOPER
            </motion.p>

            {/* Lower champagne-gold rule */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.55 }}
              transition={{ duration: 0.65, delay: 0.5 }}
              className="intro-gold-rule mt-5 h-px w-20 sm:w-28"
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
