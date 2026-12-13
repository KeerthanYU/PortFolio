import React, { useEffect, useRef } from 'react';

interface HeartbeatAnimationProps {
  timelineRef: React.MutableRefObject<number>;
  isMobile: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  isGold: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

// Realistic P-Q-R-S-T ECG waveform displacement at normalized position u in [0, 1]
function evaluateEcgWave(u: number, pulseGain = 1): number {
  const complexA = evaluateSingleHeartbeat((u - 0.34) / 0.24);
  const complexB = evaluateSingleHeartbeat((u - 0.66) / 0.24) * 0.88;
  return (complexA + complexB) * pulseGain;
}

function evaluateSingleHeartbeat(local: number): number {
  if (local < -0.5 || local > 0.65) return 0;
  // P wave
  const p = 0.14 * Math.exp(-Math.pow((local + 0.28) / 0.055, 2));
  // Q dip
  const q = -0.22 * Math.exp(-Math.pow((local + 0.075) / 0.022, 2));
  // Sharp R spike
  const r = 1.0 * Math.exp(-Math.pow(local / 0.024, 2));
  // S dip
  const s = -0.34 * Math.exp(-Math.pow((local - 0.065) / 0.024, 2));
  // T wave
  const tw = 0.2 * Math.exp(-Math.pow((local - 0.28) / 0.075, 2));
  return p + q + r + s + tw;
}

export const HeartbeatAnimation: React.FC<HeartbeatAnimationProps> = ({
  timelineRef,
  isMobile,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const sparks: SparkParticle[] = [];
    let peak1Triggered = false;
    let peak2Triggered = false;
    let ignitionTriggered = false;
    let finalBurstTriggered = false;
    let lastTime = timelineRef.current;
    let rafId = 0;

    const spawnBurst = (cx: number, cy: number, count: number, speedScale: number, goldChance = 0.18) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (65 + Math.random() * 240) * speedScale;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.5,
          size: 1.1 + Math.random() * 1.9,
          isGold: Math.random() < goldChance,
        });
      }
    };

    const drawElectricalArc = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      segments: number,
      jitter: number,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < segments; i++) {
        const frac = i / segments;
        const px = x1 + (x2 - x1) * frac + (Math.random() - 0.5) * jitter;
        const py = y1 + (y2 - y1) * frac + (Math.random() - 0.5) * jitter;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `rgba(255, 42, 60, ${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = '#FF1E2D';
      ctx.shadowBlur = 12;
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 225, 225, ${alpha * 0.75})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.restore();
    };

    const drawCircumferentialArc = (
      cx: number,
      cy: number,
      radius: number,
      startAngle: number,
      arcLen: number,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      const steps = 10;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = startAngle + (i / steps) * arcLen;
        const rJitter = i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 14;
        const px = cx + Math.cos(a) * (radius + rJitter);
        const py = cy + Math.sin(a) * (radius + rJitter);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(255, 58, 74, ${alpha})`;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = '#FF1E2D';
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();
    };

    const renderFrame = () => {
      const t = timelineRef.current;
      const dt = Math.min(0.05, Math.max(0.001, t - lastTime));
      lastTime = t;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.48;
      const spanWidth = Math.min(width * 0.82, 1020);
      const ecgAmp = Math.min(height * 0.16, isMobile ? 76 : 115);
      const baseRadius = Math.min(width, height) * (isMobile ? 0.28 : 0.245);

      // Scene 2: Electrical arcs during ignition (1.6s -> 2.8s)
      if (t >= 1.6 && t <= 2.85) {
        const arcAlpha =
          smoothstep(1.6, 2.15, t) * (1 - smoothstep(2.35, 2.85, t)) * 0.8;
        const arcCount = isMobile ? 3 : 5;
        for (let i = 0; i < arcCount; i++) {
          if (Math.random() < 0.55) {
            const ang = (i / arcCount) * Math.PI * 2 + Math.random() * 0.9;
            const len = 55 + Math.random() * 145;
            drawElectricalArc(
              cx,
              cy,
              cx + Math.cos(ang) * len,
              cy + Math.sin(ang) * len,
              7,
              18,
              arcAlpha
            );
          }
        }
      }

      if (!ignitionTriggered && t >= 2.13) {
        ignitionTriggered = true;
        spawnBurst(cx, cy, isMobile ? 16 : 32, 1.0, 0.12);
      }

      // Scene 3 -> Scene 5: Heartbeat waveform firing & morphing to ring
      if (t >= 3.0 && t <= 7.85) {
        const drawProgress = smoothstep(3.0, 3.85, t);
        const morph = smoothstep(3.95, 4.95, t);
        const expandFactor = 1 + smoothstep(5.0, 5.5, t) * 0.14;
        const finalPulse = 1 + Math.exp(-Math.pow((t - 7.05) / 0.15, 2)) * 0.12;
        const ringAlpha =
          smoothstep(3.0, 3.12, t) *
          (1 - smoothstep(5.15, 5.65, t) * 0.58 + smoothstep(6.9, 7.08, t) * 0.45) *
          (1 - smoothstep(7.15, 7.65, t));

        const beatPulse =
          1 +
          Math.exp(-Math.pow((t - 3.38) / 0.1, 2)) * 0.25 +
          Math.exp(-Math.pow((t - 3.88) / 0.1, 2)) * 0.25 +
          Math.exp(-Math.pow((t - 5.02) / 0.14, 2)) * 0.28 +
          Math.exp(-Math.pow((t - 7.05) / 0.14, 2)) * 0.32;

        // Spawn peak sparks as horizontal ECG sweeps over R peaks
        if (!peak1Triggered && drawProgress >= 0.66) {
          peak1Triggered = true;
          const peakX = cx + (0.34 - 0.5) * spanWidth;
          const peakY = cy - ecgAmp * 0.95;
          spawnBurst(peakX, peakY, isMobile ? 10 : 18, 0.6, 0.15);
        }
        if (!peak2Triggered && drawProgress >= 0.94) {
          peak2Triggered = true;
          const peakX = cx + (0.66 - 0.5) * spanWidth;
          const peakY = cy - ecgAmp * 0.85;
          spawnBurst(peakX, peakY, isMobile ? 10 : 18, 0.6, 0.15);
        }

        // Sample & draw ECG-to-Circle morphed path
        const sampleCount = isMobile ? 180 : 280;
        const points: Array<{ x: number; y: number }> = [];
        const startU = 0.5 - drawProgress * 0.5;
        const endU = 0.5 + drawProgress * 0.5;
        const ringRadius = baseRadius * expandFactor * finalPulse;
        const ringRot = t * 0.28;

        for (let i = 0; i <= sampleCount; i++) {
          const frac = i / sampleCount;
          const u = startU + frac * (endU - startU);
          const ecgValue = evaluateEcgWave(u, beatPulse);

          // Horizontal ECG coordinates (centered firing outwards)
          const flatX = cx + (u - 0.5) * spanWidth;
          const flatY = cy - ecgValue * ecgAmp;

          // Circular polar coordinates (aligned cleanly at bottom -> full loop)
          const theta = (u - 0.5) * Math.PI * 2 - Math.PI / 2 + ringRot;
          const radialPulse =
            ringRadius + ecgValue * ecgAmp * (1 - morph * 0.78) * 0.42;
          const circX = cx + Math.cos(theta) * radialPulse;
          const circY = cy + Math.sin(theta) * radialPulse;

          points.push({
            x: flatX + (circX - flatX) * morph,
            y: flatY + (circY - flatY) * morph,
          });
        }

        if (points.length > 1 && ringAlpha > 0.01) {
          // Outer soft crimson motion-blur aura pass
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
          }
          ctx.strokeStyle = `rgba(255, 30, 45, ${ringAlpha * 0.35})`;
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 24;
          ctx.stroke();

          // Crisp primary neon-red energy core
          ctx.strokeStyle = `rgba(255, 38, 56, ${ringAlpha * 0.95})`;
          ctx.lineWidth = 2.4;
          ctx.shadowBlur = 14;
          ctx.stroke();

          // Hot inner filament
          ctx.strokeStyle = `rgba(255, 224, 224, ${ringAlpha * (0.7 - morph * 0.35)})`;
          ctx.lineWidth = 0.9;
          ctx.shadowBlur = 4;
          ctx.stroke();
          ctx.restore();
        }

        // Circumferential red electrical arcs around formed circle (4.5s -> 7.1s)
        if (t >= 4.5 && t <= 7.15) {
          const arcStrength =
            smoothstep(4.5, 4.95, t) *
            (1 - smoothstep(5.2, 5.7, t) * 0.62) *
            (1 - smoothstep(6.95, 7.15, t));

          if (Math.random() < 0.45) {
            const a1 = Math.random() * Math.PI * 2;
            drawCircumferentialArc(cx, cy, ringRadius, a1, 0.35 + Math.random() * 0.45, arcStrength * 0.85);
          }
          if (!isMobile && Math.random() < 0.35) {
            const a2 = Math.random() * Math.PI * 2;
            drawCircumferentialArc(cx, cy, ringRadius * 1.03, a2, 0.28 + Math.random() * 0.35, arcStrength * 0.65);
          }
        }

        // Scene 5 final ring breakup burst
        if (!finalBurstTriggered && t >= 7.1) {
          finalBurstTriggered = true;
          const burstPts = isMobile ? 28 : 54;
          for (let i = 0; i < burstPts; i++) {
            const a = (i / burstPts) * Math.PI * 2;
            const px = cx + Math.cos(a) * ringRadius;
            const py = cy + Math.sin(a) * ringRadius;
            const speed = 75 + Math.random() * 190;
            sparks.push({
              x: px,
              y: py,
              vx: Math.cos(a) * speed,
              vy: Math.sin(a) * speed,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.45,
              size: 1.2 + Math.random() * 1.8,
              isGold: Math.random() < 0.28,
            });
          }
        }
      }

      // Update and render spark embers cleanly
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
        sp.vy = sp.vy * 0.96 + 42 * dt;

        const alpha = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.fillStyle = sp.isGold
          ? `rgba(197, 164, 109, ${alpha})`
          : `rgba(255, 65, 80, ${alpha})`;
        ctx.shadowColor = sp.isGold ? '#C5A46D' : '#FF1E2D';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [timelineRef, isMobile]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};
