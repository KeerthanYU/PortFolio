import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { EnergyEffects } from '@/components/intro/EnergyEffects';
import { HeartbeatAnimation } from '@/components/intro/HeartbeatAnimation';
import type { DeviceCapabilities } from '@/hooks/useDeviceCapabilities';
import { INTRO_SESSION_KEY } from '@/components/intro/introConstants';
import '@/components/intro/IntroStyles.css';

export { INTRO_SESSION_KEY };
const TOTAL_INTRO_SECONDS = 7.6;

interface PortfolioIntroProps {
  capabilities: DeviceCapabilities;
  onTransitionStart?: () => void;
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
      this.masterGain.gain.setValueAtTime(0.16, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.droneOsc = this.ctx.createOscillator();
      const droneGain = this.ctx.createGain();
      this.droneOsc.type = 'sine';
      this.droneOsc.frequency.setValueAtTime(52, this.ctx.currentTime);
      droneGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      droneGain.gain.exponentialRampToValueAtTime(0.16, this.ctx.currentTime + 0.6);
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
        osc.frequency.exponentialRampToValueAtTime(36, now + offset + 0.16);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(peakGain, now + offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.22);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.24);
      };
      pulse(0, 82, 0.48);
      pulse(0.16, 66, 0.32);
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
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.4);
      gain.gain.setValueAtTime(0.38, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.44);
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
  onTransitionStart,
  onComplete,
  showDebugHud = false,
}) => {
  const timelineRef = useRef<number>(0);
  const soundEngineRef = useRef<IntroSoundEngine | null>(null);
  const finishedRef = useRef<boolean>(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onTransitionStartRef = useRef(onTransitionStart);
  onTransitionStartRef.current = onTransitionStart;

  const reducedMotionRef = useRef(capabilities.prefersReducedMotion);
  reducedMotionRef.current = capabilities.prefersReducedMotion;
  const supportsWebGLRef = useRef(capabilities.supportsWebGL);
  supportsWebGLRef.current = capabilities.supportsWebGL;
  const showDebugHudRef = useRef(showDebugHud);
  showDebugHudRef.current = showDebugHud;

  const canvasReadyRef = useRef(false);
  const webglReadyRef = useRef(!capabilities.supportsWebGL);

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [stage, setStage] = useState<
    'darkness' | 'ignition' | 'heartbeat' | 'reveal' | 'transition'
  >('darkness');
  const [flashActive, setFlashActive] = useState<'none' | 'ignition' | 'reveal'>('none');
  const [debugInfo, setDebugInfo] = useState({
    elapsed: 0,
    webglStatus: capabilities.supportsWebGL ? 'Initializing WebGL...' : 'Canvas2D Gold Fallback',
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
    document.documentElement.classList.remove('intro-pending');
    onTransitionStartRef.current?.();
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
    document.documentElement.classList.remove('intro-pending');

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

  // Cold-load resilient, delta-clamped timeline loop isolated from re-renders
  useEffect(() => {
    let rafId = 0;
    const timeouts: number[] = [];
    const mountTs = performance.now();
    let started = false;
    let firstPaintSeen = false;
    let prevTs = 0;
    let elapsed = 0;
    timelineRef.current = 0;

    let firedIgnitionFlash = false;
    let firedHeartbeat1 = false;
    let firedHeartbeat2 = false;
    let firedRevealFlash = false;
    let firedFinalPulse = false;
    let firedTransitionStart = false;
    let currentStage: 'darkness' | 'ignition' | 'heartbeat' | 'reveal' | 'transition' =
      'darkness';
    let lastDebugUpdate = 0;

    const tick = (nowTs: number) => {
      if (finishedRef.current) return;

      if (!started) {
        if (!firstPaintSeen) {
          firstPaintSeen = true;
          rafId = requestAnimationFrame(tick);
          return;
        }
        const waitedMs = nowTs - mountTs;
        const visualReady =
          (canvasReadyRef.current || waitedMs >= 140) &&
          (webglReadyRef.current || !supportsWebGLRef.current || waitedMs >= 280);

        if (!visualReady) {
          rafId = requestAnimationFrame(tick);
          return;
        }

        started = true;
        prevTs = nowTs;
      }

      // Clamp delta time so cold hydration/shader compilation cannot skip scenes
      const dt = Math.min(0.05, Math.max(0, (nowTs - prevTs) / 1000));
      prevTs = nowTs;
      elapsed += dt;
      timelineRef.current = elapsed;

      if (elapsed >= 6.6 && currentStage !== 'transition') {
        currentStage = 'transition';
        setStage('transition');
      } else if (elapsed >= 4.8 && elapsed < 6.6 && currentStage !== 'reveal') {
        currentStage = 'reveal';
        setStage('reveal');
      } else if (elapsed >= 2.85 && elapsed < 4.8 && currentStage !== 'heartbeat') {
        currentStage = 'heartbeat';
        setStage('heartbeat');
      } else if (elapsed >= 1.4 && elapsed < 2.85 && currentStage !== 'ignition') {
        currentStage = 'ignition';
        setStage('ignition');
      }

      if (!firedIgnitionFlash && elapsed >= 1.95) {
        firedIgnitionFlash = true;
        if (!reducedMotionRef.current) {
          setFlashActive('ignition');
          timeouts.push(
            window.setTimeout(
              () => setFlashActive((prev) => (prev === 'ignition' ? 'none' : prev)),
              240
            )
          );
        }
        soundEngineRef.current?.triggerIgnition();
      }

      if (!firedHeartbeat1 && elapsed >= 3.22) {
        firedHeartbeat1 = true;
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (!firedHeartbeat2 && elapsed >= 3.68) {
        firedHeartbeat2 = true;
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (!firedRevealFlash && elapsed >= 4.78) {
        firedRevealFlash = true;
        if (!reducedMotionRef.current) {
          setFlashActive('reveal');
          timeouts.push(
            window.setTimeout(
              () => setFlashActive((prev) => (prev === 'reveal' ? 'none' : prev)),
              260
            )
          );
        }
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (!firedTransitionStart && elapsed >= 6.5) {
        firedTransitionStart = true;
        onTransitionStartRef.current?.();
      }

      if (!firedFinalPulse && elapsed >= 6.62) {
        firedFinalPulse = true;
        soundEngineRef.current?.triggerHeartbeat();
      }

      if (showDebugHudRef.current && nowTs - lastDebugUpdate > 80) {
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
      for (const id of timeouts) clearTimeout(id);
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
          ? { opacity: 0, scale: capabilities.prefersReducedMotion ? 1 : 1.03 }
          : { opacity: 1, scale: 1 }
      }
      transition={{
        duration: 0.85,
        delay: isTransitioningOut ? 0.15 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#030303',
      }}
      className="intro-stage"
    >
      {/* Layer 0: 3D Obsidian Reflective Studio & Champagne-Gold Core */}
      {capabilities.supportsWebGL && (
        <EnergyEffects
          timelineRef={timelineRef}
          isMobile={capabilities.isMobile}
          reducedMotion={capabilities.prefersReducedMotion}
          onStatusChange={(status) => {
            webglReadyRef.current = true;
            setDebugInfo((prev) => ({ ...prev, webglStatus: status }));
          }}
        />
      )}

      {/* Layer 10: Warm Volumetric Gold Beams, Studio Floor Sheen & Smoke Fallback */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'darkness' ? 0.72 : 0.96 }}
        transition={{ duration: 1.15 }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <div className="intro-studio-floor-sheen absolute inset-0" />
        <div className="intro-gold-crown absolute top-0 right-0 left-0 h-1/2" />
        <div className="intro-gold-ray-left absolute top-0 bottom-0 left-0 w-2/5" />
        <div className="intro-gold-ray-right absolute top-0 right-0 bottom-0 w-2/5" />
        <div className="intro-volumetric-haze absolute inset-0" />
      </motion.div>

      {/* Layer 20: 60 FPS Canvas Golden ECG, Sparks, Shockwaves & Floor Sheen */}
      <HeartbeatAnimation
        timelineRef={timelineRef}
        isMobile={capabilities.isMobile}
        reducedMotion={capabilities.prefersReducedMotion}
        onCanvasReady={() => {
          canvasReadyRef.current = true;
        }}
      />

      {/* Layer 20: Controlled Warm Champagne Ignition Flash & Horizontal Anamorphic Streak */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{
          opacity: flashActive === 'none' ? 0 : flashActive === 'ignition' ? 0.78 : 0.54,
        }}
        transition={{ duration: 0.16 }}
        className="intro-ignition-flash pointer-events-none absolute inset-0 z-20"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scaleX: 0.2 }}
        animate={
          flashActive === 'ignition'
            ? { opacity: 0.85, scaleX: 1 }
            : { opacity: 0, scaleX: 1.2 }
        }
        transition={{ duration: 0.26, ease: 'easeOut' }}
        className="intro-light-streak pointer-events-none absolute top-[47%] right-0 left-0 z-20 mx-auto h-[2px] w-[74vw] -translate-y-1/2"
      />

      {/* Temporary Debug HUD (enabled only via explicit prop) */}
      {showDebugHud && (
        <div
          data-testid="intro-debug-hud"
          className="fixed top-5 left-5 z-40 rounded-[4px] border border-[#C5A46D]/50 bg-[#080808]/90 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[#F5F1E8] backdrop-blur-md"
        >
          <p className="text-[#C5A46D]">INTRO DEBUG HUD</p>
          <p>Mounted: YES</p>
          <p>Scene: {stage.toUpperCase()}</p>
          <p>
            Timeline: {debugInfo.elapsed.toFixed(2)}s / {TOTAL_INTRO_SECONDS.toFixed(2)}s
          </p>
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
          className="inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(245,241,232,0.16)] bg-[#080808]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8B3AA] backdrop-blur-md transition-colors hover:border-[#C5A46D] hover:text-[#F5F1E8]"
        >
          {audioEnabled ? <Volume2 size={12} className="text-[#C5A46D]" /> : <VolumeX size={12} />}
          <span>{audioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>

        <button
          type="button"
          data-testid="skip-intro-btn"
          onClick={() => completeIntro(true)}
          className="group inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(197,164,109,0.28)] bg-[#080808]/85 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8] backdrop-blur-md transition-colors hover:border-[#E6C98A] hover:text-[#E6C98A]"
        >
          <span>Skip Intro</span>
          <ArrowRight
            size={12}
            className="text-[#C5A46D] transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </button>
      </div>

      {/* Layer 30: Centered Editorial Golden Name Reveal */}
      <div className="pointer-events-none relative z-30 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        {showNameReveal && (
          <motion.div
            initial={{ opacity: 0, scale: capabilities.prefersReducedMotion ? 1 : 0.97 }}
            animate={
              isTransitioningOut
                ? { opacity: 0, scale: capabilities.prefersReducedMotion ? 1 : 1.04 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.85 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="intro-gold-rule mb-5 h-px w-28 sm:w-44"
            />

            <motion.h1
              initial={{
                opacity: 0,
                letterSpacing: capabilities.prefersReducedMotion ? '0.24em' : '0.36em',
                y: capabilities.prefersReducedMotion ? 0 : 12,
              }}
              animate={{ opacity: 1, letterSpacing: '0.24em', y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className={`${
                capabilities.prefersReducedMotion
                  ? 'intro-name-typography-reduced'
                  : 'intro-name-typography'
              } font-display text-3xl font-medium uppercase sm:text-5xl md:text-6xl lg:text-[4.25rem]`}
            >
              KEERTHAN Y U
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: capabilities.prefersReducedMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 font-mono text-[11px] uppercase tracking-[0.26em] text-[#C5A46D] sm:text-xs"
            >
              SOFTWARE ENGINEER | AI/ML DEVELOPER
            </motion.p>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.65 }}
              transition={{ duration: 0.55, delay: 0.38 }}
              className="intro-gold-rule mt-5 h-px w-20 sm:w-28"
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
